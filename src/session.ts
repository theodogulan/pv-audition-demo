// L'état unique de la session, partagé par les six écrans. En mémoire seulement.
import { reveler } from './secret';

export interface Session {
  /** Écran 1 : le dossier d'audition est ouvert. */
  dossier: boolean;
  /** Écran 2 : l'IA a comparé les deux extraits. */
  compare: boolean;
  /** Écran 3 : le visiteur a posé la question à Camille. */
  question: boolean;
  /** Écran 4 : le visiteur a demandé un brouillon à l'IA. */
  brouillon: boolean;
  /** Écran 5, second état : les propos de Camille sont affichés à côté de la proposition. */
  sourcesVues: boolean;
  /** Le champ de saisie est ouvert. */
  edition: boolean;
  /** Texte préparé pour le PV : la proposition, ou la version du visiteur. Conservé lors des retours. */
  texte: string;
  /** Texte réellement inséré dans le PV. Une seule insertion : la suivante le remplace. */
  insere: string | null;
  /** Bilan : les trois extraits sont affichés à la place des contributions. */
  relireSources: boolean;
  /** Écran 4 : la plainte initiale est affichée sous la réponse. */
  plainteVisible: boolean;
  /** Mode capture : parcours type, signalé comme exemple. */
  exemple: boolean;
}

export const sessionInitiale = (): Session => ({
  dossier: false,
  compare: false,
  question: false,
  brouillon: false,
  sourcesVues: false,
  edition: false,
  texte: '',
  insere: null,
  relireSources: false,
  plainteVisible: false,
  exemple: false,
});

/** La proposition de l'IA. Elle n'est lisible qu'une fois la question posée. */
export const proposition = (): string => reveler('proposition');

/** Premier écran dont l'action reste à faire : on ne peut pas aller au-delà. */
export const atteignable = (s: Session): number =>
  !s.dossier ? 0 : !s.compare ? 1 : !s.question ? 2 : !s.brouillon ? 3 : s.insere === null ? 4 : 5;

/** Ajoute le texte affiché au PV, une seule fois : une nouvelle insertion remplace la précédente. */
export const inserer = (s: Session): Session => {
  const texte = s.texte.trim();
  if (!texte) return s;
  return { ...s, insere: texte, edition: false, relireSources: false };
};

/** Le texte préparé a-t-il été modifié par l'enquêteur ? */
export const texteModifie = (s: Session): boolean => s.brouillon && s.texte.trim() !== proposition();
/** Le texte inséré diffère-t-il de la proposition de l'IA ? */
export const versionPropre = (s: Session): boolean => s.insere !== null && s.insere !== proposition();

/** Mode capture : l'état d'un parcours type à l'arrivée sur l'écran demandé. */
export function parcoursType(ecran: number): Session {
  const s = sessionInitiale();
  s.exemple = true;
  if (ecran >= 1) s.dossier = true;
  if (ecran >= 2) s.compare = true;
  if (ecran >= 3) s.question = true;
  if (ecran >= 4) { s.brouillon = true; s.texte = proposition(); }
  if (ecran >= 5) { s.sourcesVues = true; s.insere = proposition(); }
  return s;
}
