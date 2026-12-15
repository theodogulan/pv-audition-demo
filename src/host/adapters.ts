// Deux adaptateurs fictifs vers le contrat commun. Chaque hôte simulé a son propre vocabulaire natif.
// Le volet ne voit que le contrat : jamais ces noms, jamais ces champs.
import type { Rubrique } from '../data/fixtures';
import { chercherReformulation, type Proposition } from '../matching/regles';
import {
  HostError,
  type Changement,
  type Contexte,
  type DemandeProposition,
  type EvenementHote,
  type Extrait,
  type HostPort,
  type ReferenceActe,
  type ResultatAnnulation,
  type ResultatInsertion,
} from './contract';
import type { Simulateur } from './simulator';

export type HoteId = 'LRPPN' | 'XPN';
export const HOTES: readonly HoteId[] = ['LRPPN', 'XPN'];
export const NOM_HOTE: Record<HoteId, string> = {
  LRPPN: 'Hôte simulé LRPPN (hypothèse 1)',
  XPN: 'Hôte simulé XPN (hypothèse 2)',
};

/** Vocabulaire natif d'un hôte simulé. */
interface Natif {
  rubriqueVersNatif(r: 'circonstances' | 'montants'): string;
  rubriqueDepuisNatif(code: string): 'circonstances' | 'montants' | null;
  versionVersContrat(n: number): string;
  versionDepuisContrat(v: string): number | null;
}

const lrppn: Natif = {
  rubriqueVersNatif: (r) => (r === 'circonstances' ? 'SECT_CIRC' : 'SECT_MONT'),
  rubriqueDepuisNatif: (c) => (c === 'SECT_CIRC' ? 'circonstances' : c === 'SECT_MONT' ? 'montants' : null),
  versionVersContrat: (n) => `rev${n}`,
  versionDepuisContrat: (v) => (/^rev\d+$/.test(v) ? Number(v.slice(3)) : null),
};
const xpn: Natif = {
  rubriqueVersNatif: (r) => (r === 'circonstances' ? 'faits/circonstances' : 'prejudice/montants'),
  rubriqueDepuisNatif: (c) => (c === 'faits/circonstances' ? 'circonstances' : c === 'prejudice/montants' ? 'montants' : null),
  versionVersContrat: (n) => `jeton:${(n * 7919).toString(36)}`,
  versionDepuisContrat: (v) => {
    const m = /^jeton:([0-9a-z]+)$/.exec(v);
    if (!m) return null;
    const n = parseInt(m[1], 36);
    return n % 7919 === 0 ? n / 7919 : null;
  },
};

class Adaptateur implements HostPort {
  private epoch = 0;
  constructor(
    private readonly sim: Simulateur,
    private readonly natif: Natif,
    private readonly session: string,
  ) {}

  invalider() {
    this.epoch += 1;
  }

  private async attendre(): Promise<void> {
    const e = this.epoch;
    this.garde(e);
    await this.sim.attendre();
    this.garde(e);
  }
  /** Contrôle fait à l'écriture comme à la lecture : session et volet toujours valides. */
  private garde(epoch: number) {
    if (this.sim.etatCourant.session !== this.session) throw new HostError('session_perimee');
    if (epoch !== this.epoch) throw new HostError('ferme');
  }
  private verifierLecture() {
    const s = this.sim.etatCourant;
    if (s.accesRetire) throw new HostError('acces_retire');
    if (!s.capacites.consultation) throw new HostError('indisponible');
  }

  async ouvrirContexte(): Promise<Contexte> {
    this.epoch += 1; // une nouvelle ouverture invalide les demandes de la précédente
    await this.attendre();
    const s = this.sim.etatCourant;
    const sel = this.sim.selection;
    return {
      session: s.session,
      dossierId: s.dossierId,
      acte: {
        id: `${s.dossierId}/acte-1`,
        titre: 'PV d’audition complémentaire',
        rubriques: { circonstances: s.brouillon.textes.circonstances, montants: s.brouillon.textes.montants },
      },
      version: this.natif.versionVersContrat(s.brouillon.version),
      rubrique: sel.rubrique,
      plage: { start: sel.start, end: sel.end },
      capacites: { ...s.capacites },
    };
  }

  async lireSources(acte: ReferenceActe): Promise<Extrait[]> {
    await this.attendre();
    this.verifierLecture();
    const s = this.sim.etatCourant;
    if (acte.session !== s.session || acte.dossierId !== s.dossierId) throw new HostError('session_perimee');
    this.sim.journal('consultation');
    return this.sim
      .sourcesDisponibles()
      .map((x) => ({ ref: x.ref, nature: x.nature, texte: x.texte, ordre: x.ordre }));
  }

  async proposer(demande: DemandeProposition): Promise<Proposition | null> {
    await this.attendre();
    this.verifierLecture();
    const s = this.sim.etatCourant;
    if (demande.session !== s.session || demande.dossierId !== s.dossierId) throw new HostError('session_perimee');
    return chercherReformulation(
      s.dossierId,
      demande.point,
      demande.extraits,
      this.sim.sourcesDisponibles().map((x) => x.ref),
    );
  }

  async inserer(c: Changement): Promise<ResultatInsertion> {
    await this.attendre();
    const s = this.sim.etatCourant;
    if (s.accesRetire) {
      this.sim.journal('refus');
      return { statut: 'refus', raison: 'acces_retire' };
    }
    if (!s.capacites.insertion) {
      this.sim.journal('refus');
      return { statut: 'refus', raison: 'consultation_seule' };
    }
    if (c.session !== s.session || c.dossierId !== s.dossierId || c.acteId !== `${s.dossierId}/acte-1`) {
      this.sim.journal('refus');
      return { statut: 'refus', raison: 'contexte_invalide' };
    }
    const deja = this.sim.operationsAppliquees().get(c.operationId) as ResultatInsertion | undefined;
    if (deja && deja.statut === 'ok') return { ...deja, dejaApplique: true };
    // Les rubriques d'insertion sont reconnues dans le vocabulaire de l'hôte.
    const rub = this.natif.rubriqueDepuisNatif(this.natif.rubriqueVersNatif(c.rubrique as 'circonstances' | 'montants'));
    if (c.rubrique === 'note' || !rub) {
      this.sim.journal('refus');
      return { statut: 'refus', raison: 'rubrique_invalide' };
    }
    const versionActuelle = s.brouillon.version;
    const attendue = this.natif.versionDepuisContrat(c.versionAttendue);
    const texteRub = s.brouillon.textes[rub as Rubrique];
    const plageOk = c.plage.start >= 0 && c.plage.start <= c.plage.end && c.plage.end <= texteRub.length;
    if (attendue !== versionActuelle || !plageOk) {
      this.sim.journal('conflit');
      return { statut: 'conflit', versionCourante: this.natif.versionVersContrat(versionActuelle) };
    }
    const v = this.sim.ecrireInsertion({
      operationId: c.operationId,
      rubrique: rub,
      plage: c.plage,
      texte: c.texte,
      refs: c.reperes,
      point: c.point,
      retouche: c.retouche,
    });
    const res: ResultatInsertion = {
      statut: 'ok',
      version: this.natif.versionVersContrat(v),
      operation: c.operationId,
      curseur: c.plage.start + c.texte.length,
      dejaApplique: false,
    };
    this.sim.operationsAppliquees().set(c.operationId, res);
    this.sim.journal('insertion');
    return res;
  }

  async annuler(operation: string): Promise<ResultatAnnulation> {
    await this.attendre();
    const s = this.sim.etatCourant;
    if (!s.capacites.insertion) {
      this.sim.journal('refus');
      return { statut: 'indisponible' };
    }
    const dernier = s.brouillon.dernier;
    if (!this.sim.operationsAppliquees().has(operation)) return { statut: 'refus', raison: 'inconnue' };
    if (!dernier || dernier.operationId !== operation) return { statut: 'refus', raison: 'plus_dernier_changement' };
    const r = this.sim.ecrireAnnulation();
    if (!r) return { statut: 'refus', raison: 'plus_dernier_changement' };
    this.sim.operationsAppliquees().delete(operation);
    this.sim.journal('annulation');
    return { statut: 'ok', version: this.natif.versionVersContrat(r.version), rubrique: r.rubrique, plage: r.plage };
  }

  async fermer(): Promise<void> {
    this.epoch += 1; // invalide les demandes en attente ; le brouillon reste en mémoire dans l'hôte
  }

  abonner(fn: (e: EvenementHote) => void): () => void {
    return this.sim.abonnerHote(this.session, fn);
  }
}

export function creerAdaptateur(sim: Simulateur, hote: HoteId, session: string): HostPort & { invalider(): void } {
  return new Adaptateur(sim, hote === 'LRPPN' ? lrppn : xpn, session);
}
