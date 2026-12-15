// Contrat local asynchrone entre le volet et l'hôte. Aucune notion propre à un hôte ne doit apparaître ici.
import type { DossierId, PointId, Rubrique, SourceRef } from '../data/fixtures';
import type { Proposition } from '../matching/regles';

export interface Capacites {
  consultation: boolean;
  insertion: boolean;
}
export interface Plage {
  start: number;
  end: number;
}
export interface ActeVu {
  id: string;
  titre: string;
  rubriques: { circonstances: string; montants: string };
}
export interface Contexte {
  session: string;
  dossierId: DossierId;
  acte: ActeVu;
  /** Jeton opaque de version. */
  version: string;
  rubrique: Rubrique;
  plage: Plage;
  capacites: Capacites;
}
export interface Extrait {
  ref: SourceRef;
  nature: string;
  texte: string;
  ordre: number;
  date?: string;
}
export interface ReferenceActe {
  session: string;
  dossierId: DossierId;
  acteId: string;
}
export interface DemandeProposition extends ReferenceActe {
  point: PointId;
  /** Ensemble exact des sources cochées. */
  extraits: SourceRef[];
}
export interface Changement extends ReferenceActe {
  /** Identifiant unique de l'opération : une répétition n'insère qu'une fois. */
  operationId: string;
  versionAttendue: string;
  rubrique: Rubrique;
  plage: Plage;
  texte: string;
  reperes: SourceRef[];
  point: PointId;
  retouche: boolean;
}
export type ResultatInsertion =
  | { statut: 'ok'; version: string; operation: string; curseur: number; dejaApplique: boolean }
  | { statut: 'conflit'; versionCourante: string }
  | { statut: 'refus'; raison: 'consultation_seule' | 'acces_retire' | 'contexte_invalide' | 'rubrique_invalide' }
  | { statut: 'indisponible' };
export type ResultatAnnulation =
  | { statut: 'ok'; version: string; rubrique: Rubrique; plage: Plage }
  | { statut: 'refus'; raison: 'plus_dernier_changement' | 'inconnue' }
  | { statut: 'indisponible' };

export type EvenementHote =
  | { type: 'acces_retire' }
  | { type: 'sources_changees' }
  | { type: 'capacites_changees' };

export type CodeErreur = 'session_perimee' | 'ferme' | 'acces_retire' | 'indisponible';
export class HostError extends Error {
  constructor(public readonly code: CodeErreur) {
    super(code);
    this.name = 'HostError';
  }
}

export interface HostPort {
  ouvrirContexte(): Promise<Contexte>;
  lireSources(acte: ReferenceActe): Promise<Extrait[]>;
  proposer(demande: DemandeProposition): Promise<Proposition | null>;
  inserer(changement: Changement): Promise<ResultatInsertion>;
  annuler(operation: string): Promise<ResultatAnnulation>;
  fermer(): Promise<void>;
  /** Notifications émises par l'hôte (retrait d'accès, source coupée, capacités). */
  abonner(ecouteur: (e: EvenementHote) => void): () => void;
}
