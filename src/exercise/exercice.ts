// Mode Exercice : mesure du temps et compteurs. Mémoire seule, aucun texte, aucun export, aucune console.
import type { DossierId } from '../data/fixtures';
import type { Aide, EvenementJournal } from '../host/simulator';

export type EtatExercice = 'inactif' | 'preparation' | 'en_cours' | 'termine' | 'abandonne';
export type TypeEvenement = EvenementJournal | 'demande_aide' | 'abandon' | 'fin' | 'depart';

export interface Compteurs {
  consultations: number;
  insertions: number;
  refus: number;
  annulations: number;
  conflits: number;
  demandesAide: number;
  abandons: number;
  fins: number;
}
export interface EvenementMesure {
  type: TypeEvenement;
  /** Millisecondes écoulées depuis le départ. */
  t: number;
}
export interface InstantaneExercice {
  etat: EtatExercice;
  sessionId: string;
  scenario: DossierId | null;
  aide: Aide | null;
  debut: number | null;
  fin: number | null;
  compteurs: Compteurs;
  evenements: EvenementMesure[];
}

const compteursVides = (): Compteurs => ({
  consultations: 0, insertions: 0, refus: 0, annulations: 0, conflits: 0, demandesAide: 0, abandons: 0, fins: 0,
});
const CLE: Record<EvenementJournal, keyof Compteurs> = {
  consultation: 'consultations', insertion: 'insertions', refus: 'refus', annulation: 'annulations', conflit: 'conflits',
};
const idSession = () =>
  typeof crypto !== 'undefined' && 'getRandomValues' in crypto
    ? Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('')
    : Math.random().toString(16).slice(2, 18);

export class Exercice {
  private s: InstantaneExercice;
  private ecouteurs = new Set<() => void>();
  constructor(private readonly horloge: () => number = () => Date.now()) {
    this.s = this.neuf('inactif');
  }
  private neuf(etat: EtatExercice): InstantaneExercice {
    return { etat, sessionId: idSession(), scenario: null, aide: null, debut: null, fin: null, compteurs: compteursVides(), evenements: [] };
  }
  subscribe = (fn: () => void) => {
    this.ecouteurs.add(fn);
    return () => this.ecouteurs.delete(fn);
  };
  getSnapshot = (): InstantaneExercice => this.s;
  private set(p: Partial<InstantaneExercice>) {
    this.s = { ...this.s, ...p };
    this.ecouteurs.forEach((f) => f());
  }

  activer() {
    if (this.s.etat === 'inactif') this.set({ ...this.neuf('preparation') });
  }
  desactiver() {
    this.set({ ...this.neuf('inactif') });
  }
  /** Remise à zéro : efface le bilan, attribue une nouvelle session de mesure. */
  reinitialiser() {
    this.set({ ...this.neuf(this.s.etat === 'inactif' ? 'inactif' : 'preparation') });
  }
  /** Ouverture effective de l'acte : le chronomètre démarre ici et nulle part ailleurs. */
  lancer(scenario: DossierId, aide: Aide) {
    if (this.s.etat !== 'preparation') return;
    this.set({ etat: 'en_cours', scenario, aide, debut: this.horloge(), evenements: [{ type: 'depart', t: 0 }] });
  }
  private ajouter(type: TypeEvenement, cle: keyof Compteurs) {
    if (this.s.etat !== 'en_cours') return; // les réglages initiaux et les événements hors mesure ne comptent pas
    const t = this.horloge() - (this.s.debut as number);
    this.set({
      compteurs: { ...this.s.compteurs, [cle]: this.s.compteurs[cle] + 1 },
      evenements: [...this.s.evenements, { type, t }],
    });
  }
  enregistrer(e: EvenementJournal) {
    this.ajouter(e, CLE[e]);
  }
  demanderAide() {
    this.ajouter('demande_aide', 'demandesAide');
  }
  /** Arrête le temps une seule fois. Ne valide ni ne transmet rien. */
  terminer() {
    if (this.s.etat !== 'en_cours') return;
    const t = this.horloge();
    this.set({
      etat: 'termine',
      fin: t,
      compteurs: { ...this.s.compteurs, fins: this.s.compteurs.fins + 1 },
      evenements: [...this.s.evenements, { type: 'fin', t: t - (this.s.debut as number) }],
    });
  }
  abandonner() {
    if (this.s.etat !== 'en_cours') return;
    const t = this.horloge();
    this.set({
      etat: 'abandonne',
      fin: t,
      compteurs: { ...this.s.compteurs, abandons: this.s.compteurs.abandons + 1 },
      evenements: [...this.s.evenements, { type: 'abandon', t: t - (this.s.debut as number) }],
    });
  }
  /** Durée écoulée en millisecondes, attentes et relecture comprises. */
  duree(): number {
    if (this.s.debut === null) return 0;
    return (this.s.fin ?? this.horloge()) - this.s.debut;
  }
}

export const formaterDuree = (ms: number): string => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};
