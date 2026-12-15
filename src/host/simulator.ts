// Hôte simulé : état du brouillon, incidents, capacités. Aucune persistance, aucun réseau.
import { DOSSIERS, NOTE_INITIALE, autreDossier, type DossierId, type Rubrique, type SourceRef, type Source } from '../data/fixtures';
import { decalerReperes, diffEdition, remplacer, type Repere } from './draft';
import type { Capacites, EvenementHote, HostPort, Plage } from './contract';
import { nouvelId } from '../util/id';
import { creerAdaptateur, type HoteId } from './adapters';

export type Aide = 'sans_aide' | 'sources_seules' | 'sources_reformulation';
export type EvenementJournal = 'consultation' | 'insertion' | 'refus' | 'annulation' | 'conflit';

export interface Selection {
  rubrique: Rubrique;
  start: number;
  end: number;
}
export interface DernierChangement {
  operationId: string;
  rubrique: Rubrique;
  avant: { texte: string; reperes: Repere[]; selection: Selection };
}
export interface Brouillon {
  version: number;
  textes: Record<Rubrique, string>;
  reperes: Repere[];
  dernier: DernierChangement | null;
}
export interface EtatSimulation {
  session: string;
  dossierId: DossierId;
  hote: HoteId;
  capacites: Capacites;
  aide: Aide;
  delaiMs: number;
  b3: boolean;
  desactivees: SourceRef[];
  accesRetire: boolean;
  brouillon: Brouillon;
}
export interface OptionsSimulateur {
  /** Attente simulée, injectable pour des tests à délais contrôlés. */
  attendre?: (ms: number) => Promise<void>;
  dossier?: DossierId;
  hote?: HoteId;
}

export { nouvelId };

const brouillonInitial = (): Brouillon => ({
  version: 1,
  textes: { circonstances: '', montants: '', note: NOTE_INITIALE },
  reperes: [],
  dernier: null,
});

export class Simulateur {
  private etat: EtatSimulation;
  private ecouteurs = new Set<() => void>();
  private ecouteursHote = new Set<{ session: string; fn: (e: EvenementHote) => void }>();
  private attendreFn: (ms: number) => Promise<void>;
  private journalFn: ((e: EvenementJournal) => void) | null = null;
  private selectionCourante: Selection = { rubrique: 'circonstances', start: 0, end: 0 };
  private operations = new Map<string, unknown>();
  private port: (HostPort & { invalider(): void }) | null = null;

  constructor(opts: OptionsSimulateur = {}) {
    this.attendreFn = opts.attendre ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.etat = this.etatNeuf(opts.dossier ?? 'DEMO-A', opts.hote ?? 'LRPPN', {
      capacites: { consultation: true, insertion: true },
      aide: 'sources_reformulation',
      delaiMs: 0,
      b3: true,
    });
  }

  // ---- abonnement React ----
  subscribe = (fn: () => void) => {
    this.ecouteurs.add(fn);
    return () => this.ecouteurs.delete(fn);
  };
  getSnapshot = (): EtatSimulation => this.etat;
  private notifier() {
    this.ecouteurs.forEach((f) => f());
  }
  private maj(patch: Partial<EtatSimulation>) {
    this.etat = { ...this.etat, ...patch };
    this.notifier();
  }

  private etatNeuf(
    dossierId: DossierId,
    hote: HoteId,
    r: Pick<EtatSimulation, 'capacites' | 'aide' | 'delaiMs' | 'b3'>,
  ): EtatSimulation {
    return {
      session: nouvelId('session'),
      dossierId,
      hote,
      ...r,
      desactivees: [],
      accesRetire: false,
      brouillon: brouillonInitial(),
    };
  }

  // ---- accès interne pour les adaptateurs ----
  get etatCourant() {
    return this.etat;
  }
  get selection(): Selection {
    return { ...this.selectionCourante };
  }
  attendre(): Promise<void> {
    return this.attendreFn(this.etat.delaiMs);
  }
  journal(e: EvenementJournal) {
    this.journalFn?.(e);
  }
  setJournal(fn: ((e: EvenementJournal) => void) | null) {
    this.journalFn = fn;
  }
  emettre(e: EvenementHote) {
    this.ecouteursHote.forEach((l) => {
      if (l.session === this.etat.session) l.fn(e);
    });
  }
  abonnerHote(session: string, fn: (e: EvenementHote) => void) {
    const l = { session, fn };
    this.ecouteursHote.add(l);
    return () => this.ecouteursHote.delete(l);
  }
  /** Port du contrat pour la session active. Un port d'une session périmée ne peut plus rien lire ni écrire. */
  getPort(): HostPort {
    if (!this.port) this.port = creerAdaptateur(this, this.etat.hote, this.etat.session);
    return this.port;
  }
  operationsAppliquees() {
    return this.operations;
  }

  sourcesDisponibles(): Source[] {
    const e = this.etat;
    return DOSSIERS[e.dossierId].sources.filter(
      (s) => !(s.facultative && !e.b3) && !e.desactivees.includes(s.ref),
    ) as Source[];
  }

  // ---- éditeur : saisie manuelle de l'enquêteur ----
  setSelection(sel: Selection) {
    this.selectionCourante = sel;
  }
  editer(rubrique: Rubrique, nouveau: string) {
    const b = this.etat.brouillon;
    const ancien = b.textes[rubrique];
    if (ancien === nouveau) return;
    const ed = diffEdition(ancien, nouveau);
    this.maj({
      brouillon: {
        version: b.version + 1,
        textes: { ...b.textes, [rubrique]: nouveau },
        reperes: decalerReperes(b.reperes, rubrique, ed),
        dernier: null, // une saisie plus récente interdit l'annulation
      },
    });
  }
  /** Écrit une insertion. Réservé aux adaptateurs. */
  ecrireInsertion(args: { operationId: string; rubrique: Rubrique; plage: Plage; texte: string; refs: SourceRef[]; point: Repere['point']; retouche: boolean }) {
    const b = this.etat.brouillon;
    const ancien = b.textes[args.rubrique];
    const nouveau = remplacer(ancien, args.plage.start, args.plage.end, args.texte);
    const decalés = decalerReperes(b.reperes, args.rubrique, {
      p: args.plage.start,
      oldEnd: args.plage.end,
      newLen: args.texte.length,
    });
    const repere: Repere = {
      id: nouvelId('repere'),
      rubrique: args.rubrique,
      start: args.plage.start,
      end: args.plage.start + args.texte.length,
      refs: args.refs,
      point: args.point,
      retouche: args.retouche,
      operationId: args.operationId,
    };
    const avant = { texte: ancien, reperes: b.reperes, selection: { rubrique: args.rubrique, start: args.plage.start, end: args.plage.end } };
    this.maj({
      brouillon: {
        version: b.version + 1,
        textes: { ...b.textes, [args.rubrique]: nouveau },
        reperes: [...decalés, repere],
        dernier: { operationId: args.operationId, rubrique: args.rubrique, avant },
      },
    });
    return this.etat.brouillon.version;
  }
  ecrireAnnulation(): { rubrique: Rubrique; plage: Plage; version: number } | null {
    const b = this.etat.brouillon;
    const d = b.dernier;
    if (!d) return null;
    this.maj({
      brouillon: {
        version: b.version + 1,
        textes: { ...b.textes, [d.rubrique]: d.avant.texte },
        reperes: d.avant.reperes,
        dernier: null,
      },
    });
    this.selectionCourante = d.avant.selection;
    return { rubrique: d.rubrique, plage: { start: d.avant.selection.start, end: d.avant.selection.end }, version: this.etat.brouillon.version };
  }

  // ---- réglages d'animation ----
  setCapacites(c: Partial<Capacites>) {
    this.maj({ capacites: { ...this.etat.capacites, ...c } });
    this.emettre({ type: 'capacites_changees' });
  }
  setAide(aide: Aide) {
    this.maj({ aide });
  }
  setDelai(ms: number) {
    this.maj({ delaiMs: ms });
  }

  /** Nouveau scénario : nouvelle session, brouillon vierge, anciennes réponses invalidées. */
  demarrer(opts: { dossier?: DossierId; hote?: HoteId; b3?: boolean } = {}) {
    const e = this.etat;
    this.port?.invalider();
    this.port = null;
    this.operations = new Map();
    this.selectionCourante = { rubrique: 'circonstances', start: 0, end: 0 };
    this.ecouteursHote.clear();
    this.etat = this.etatNeuf(opts.dossier ?? e.dossierId, opts.hote ?? e.hote, {
      capacites: e.capacites,
      aide: e.aide,
      delaiMs: e.delaiMs,
      b3: opts.b3 ?? e.b3,
    });
    this.notifier();
  }
  reinitialiser() {
    this.demarrer({});
  }
  changerDossier() {
    this.demarrer({ dossier: autreDossier(this.etat.dossierId) });
  }
  /** Simule une modification extérieure du brouillon : le jeton de version change. */
  modifierVersion() {
    const b = this.etat.brouillon;
    const t = b.textes.circonstances;
    const ajout = 'Complément saisi ailleurs dans l’éditeur.';
    this.maj({
      brouillon: {
        ...b,
        version: b.version + 1,
        textes: { ...b.textes, circonstances: t ? `${t} ${ajout}` : ajout },
        dernier: null,
      },
    });
  }
  retirerAcces() {
    this.port?.invalider();
    this.maj({ accesRetire: true });
    this.emettre({ type: 'acces_retire' });
  }
  couperSource(ref: SourceRef) {
    if (this.etat.desactivees.includes(ref)) return;
    this.maj({ desactivees: [...this.etat.desactivees, ref] });
    this.emettre({ type: 'sources_changees' });
  }
}
