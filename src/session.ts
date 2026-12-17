// L'état unique de la session, partagé par les onze étapes. En mémoire seulement.
import { E9 } from './donnees';
import { reveler } from './secret';

export interface Session {
  /** 1 : le dossier est ouvert. */
  dossier: boolean;
  /** 2 : le PV est prérempli. */
  prerempli: boolean;
  /** 3 : l'IA a comparé les extraits. */
  compare: boolean;
  /** 4 : la question sur la chronologie est posée ; puis la facture est ouverte. */
  question: boolean;
  factureOuverte: boolean;
  /** 5 : la facture est lue par l'IA ; la précision sur les 950 € est demandée ; le brouillon est demandé. */
  factureLue: boolean;
  precision: boolean;
  brouillon: boolean;
  /** 6 : les sources de la proposition sont ouvertes. */
  sourcesVues: boolean;
  /** 7 : texte préparé (proposition ou version de l'enquêteur), champ ouvert, texte réellement inséré. */
  texte: string;
  edition: boolean;
  insere: string | null;
  /** 8 : la facture est jointe ; la synthèse est demandée. */
  factureJointe: boolean;
  syntheseOuverte: boolean;
  /** 9 : synthèse préparée (proposition ou version de l'enquêteur), champ ouvert, synthèse retenue et passage du PV au moment de la retenir. */
  synthese: string;
  syntheseEdition: boolean;
  syntheseRetenue: string | null;
  synthesePourPv: string | null;
  /** 10 : réception simulée au parquet, avec le passage du PV transmis ; puis le bilan est ouvert. */
  transmis: string | null;
  bilan: boolean;
  /** Mode capture : parcours type, signalé comme exemple. */
  exemple: boolean;
}

export const sessionInitiale = (): Session => ({
  dossier: false,
  prerempli: false,
  compare: false,
  question: false,
  factureOuverte: false,
  factureLue: false,
  precision: false,
  brouillon: false,
  sourcesVues: false,
  texte: '',
  edition: false,
  insere: null,
  factureJointe: false,
  syntheseOuverte: false,
  synthese: '',
  syntheseEdition: false,
  syntheseRetenue: null,
  synthesePourPv: null,
  transmis: null,
  bilan: false,
  exemple: false,
});

/** La proposition de l'IA pour le PV. Elle n'est lisible qu'une fois les deux questions posées. */
export const proposition = (): string => `${reveler('proposition1')}\n\n${reveler('proposition2')}`;

/** Les rubriques de la synthèse proposée, en texte. */
export const rubriquesSynthese = () =>
  E9.rubriques.map((r) => ({
    ...r,
    valeur: r.cle === 'chronologie' ? reveler('syntheseChronologie') : r.cle === 'prejudice' ? reveler('synthesePrejudice') : r.valeur,
  }));
export const syntheseProposee = (): string => rubriquesSynthese().map((r) => `${r.label} : ${r.valeur.replace(/\.$/, '')}.`).join('\n');

/** La synthèse retenue doit être relue si le passage du PV a changé depuis. */
export const syntheseARevoir = (s: Session): boolean => s.syntheseRetenue !== null && s.synthesePourPv !== s.insere;

/** Le passage retenu mentionne-t-il la facture ? */
export const pvMentionneFacture = (s: Session): boolean => /factur/i.test(s.insere ?? '');

/** Premier écran dont l'action reste à faire : on ne peut pas aller au-delà. */
export const atteignable = (s: Session): number => {
  if (!s.dossier) return 0;
  if (!s.prerempli) return 1;
  if (!s.compare) return 2;
  if (!s.question || !s.factureOuverte) return 3;
  if (!s.factureLue || !s.precision || !s.brouillon) return 4;
  if (!s.sourcesVues) return 5;
  if (s.insere === null) return 6;
  if (!s.factureJointe || !s.syntheseOuverte) return 7;
  if (s.syntheseRetenue === null || syntheseARevoir(s)) return 8;
  if (s.transmis === null || !s.bilan) return 9;
  return 10;
};

/**
 * Ajoute le texte affiché au PV. Une seule insertion : la suivante remplace la précédente.
 * Si le texte change, la réception simulée est annulée ; la synthèse retenue devient à revoir.
 */
export const inserer = (s: Session): Session => {
  const texte = s.texte.trim();
  if (!texte) return s;
  if (texte === s.insere) return { ...s, edition: false };
  return { ...s, insere: texte, edition: false, transmis: null, bilan: false };
};

/** Retient la synthèse affichée, comme document de travail séparé du PV. */
export const retenirSynthese = (s: Session): Session => {
  const texte = s.synthese.trim();
  if (!texte) return s;
  const change = texte !== s.syntheseRetenue || s.synthesePourPv !== s.insere;
  return { ...s, syntheseRetenue: texte, synthesePourPv: s.insere, syntheseEdition: false, ...(change ? { transmis: null, bilan: false } : {}) };
};

/** Le texte du PV diffère-t-il de la proposition de l'IA ? */
export const pvModifie = (s: Session): boolean => s.insere !== null && s.insere !== proposition();
export const texteModifie = (s: Session): boolean => s.brouillon && s.texte.trim() !== proposition();
export const syntheseModifiee = (s: Session): boolean => s.syntheseOuverte && s.synthese.trim() !== syntheseProposee();

/** Mode capture : l'état d'un parcours type à l'arrivée sur l'étape demandée. */
export function parcoursType(etape: number): Session {
  const s = sessionInitiale();
  s.exemple = true;
  if (etape >= 1) s.dossier = true;
  if (etape >= 2) s.prerempli = true;
  if (etape >= 3) s.compare = true;
  if (etape >= 4) { s.question = true; s.factureOuverte = true; }
  if (etape >= 5) { s.factureLue = true; s.precision = true; s.brouillon = true; s.texte = proposition(); }
  if (etape >= 6) s.sourcesVues = true;
  if (etape >= 7) s.insere = proposition();
  if (etape >= 8) { s.factureJointe = true; s.syntheseOuverte = true; s.synthese = syntheseProposee(); }
  if (etape >= 9) { s.syntheseRetenue = s.synthese; s.synthesePourPv = s.insere; }
  if (etape >= 10) { s.transmis = s.insere; s.bilan = true; }
  return s;
}
