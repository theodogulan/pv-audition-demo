// Toutes les données fictives et tous les textes affichés. Source : docs/parcours-guide.md.
// Les textes qui révèlent la réponse complémentaire de Camille Moreau sont masqués dans secret.ts.

export const NB_ETAPES = 6;
export const TITRE_SITE = 'De l’audition au procès-verbal';
export const EDITEUR = 'LRPPN · Simulation';

// ---- Le dossier de Camille Moreau ----
/** D1 : identité, date et lieu de la plainte. A1 : déclaration de la plainte. A2 : notes d'audition. A3 : réponse complémentaire. */
export type SourceId = 'D1' | 'A1' | 'A2' | 'A3';
export const NOM_SOURCE: Record<SourceId, string> = {
  D1: 'Plainte en ligne',
  A1: 'Plainte en ligne',
  A2: 'Vos notes d’audition',
  A3: 'Réponse complémentaire de Camille Moreau',
};
export const PLAINTE = {
  identite: 'Camille Moreau, victime',
  date: '17 juin',
  lieu: 'Place des Tilleuls',
  D1: 'Camille Moreau, victime. Le 17 juin, place des Tilleuls.',
  A1: 'Vol de mon vélo vers 18 h 30.',
};
export const A2 = 'Je suis sortie du travail à 19 h, le vélo n’était plus là.';

// ---- Cadre commun ----
export const NAV = { nom: 'Parcourir la démonstration', retour: 'Retour', retourAccessible: 'Revenir à l’étape précédente' };
export const ETAPES_NOMS = ['La plainte', 'L’audition', 'Le point à préciser', 'La réponse', 'La rédaction', 'Le bilan'];
export const LIENS = { mcr: 'Le lien avec MIrAI Compte Rendu', fonctionnement: 'Comprendre le fonctionnement', mesure: 'Quels bénéfices pour le policier et la victime ?' };

// ---- La feuille du PV ----
export const FEUILLE = {
  titre: 'PV d’audition complémentaire',
  nomAccessible: 'Procès-verbal d’audition en cours de rédaction',
  repere: 'Repris de la plainte',
  rubrique: 'Circonstances',
  rubriqueVide: 'À rédiger',
  mentionBas: 'Brouillon à relire avant signature',
  signature: 'Signature de l’enquêteur',
};

// ---- 1. La plainte ----
export const ECRAN0 = {
  titre: 'De l’audition au procès-verbal',
  texte: [
    [
      { t: 'Vous menez l’audition de ' }, { t: 'Camille Moreau', fort: true }, { t: ', un personnage fictif. Elle a déposé plainte en ligne pour ' },
      { t: 'le vol de son vélo', fort: true }, { t: '.' },
    ],
    [{ t: 'Votre tâche consiste à rédiger le passage sur les circonstances du vol. Vous allez voir comment l’IA vous aide à préciser les horaires et à préparer ce texte.' }],
  ] as { t: string; fort?: boolean }[][],
  feuilleTitre: 'Plainte en ligne · Extrait',
  sousExtrait: 'Camille Moreau · 17 juin · Place des Tilleuls',
  action: 'Ouvrir le dossier d’audition',
};

// ---- 2. L'audition ----
export const ECRAN1 = {
  titre: 'Deux horaires figurent au dossier',
  texte: [
    'Le logiciel a repris le nom, la date et le lieu depuis la plainte. Ce remplissage automatique ne nécessite pas d’IA.',
    'Vous venez de noter la réponse de Camille. Demandez à l’IA de comparer ses propos avec sa plainte pour repérer ce qu’il reste à préciser.',
  ],
  action: 'Comparer les deux extraits avec l’IA',
  annonce: 'L’IA a comparé les deux extraits.',
};

// ---- 3. Le point à préciser ----
export const ECRAN2 = {
  titre: 'Que représente chaque horaire ?',
  texte: 'L’IA relève que Camille donne une estimation dans sa plainte et décrit un constat en audition. Les deux horaires sont compatibles.',
  legendeA1: 'Heure estimée du vol',
  legendeA2: 'Heure du constat',
  manquanteTitre: 'Information manquante',
  manquante: 'Quand Camille a-t-elle vu son vélo pour la dernière fois ?',
  questionTitre: 'Question suggérée par l’IA',
  question: 'Quand avez-vous vu votre vélo pour la dernière fois ?',
  action: 'Poser cette question à Camille',
};

// ---- 4. La réponse ----
export const ECRAN3 = {
  texte: 'La nouvelle déclaration précise le déroulement des faits sans modifier la première.',
  conserverTitre: 'À conserver dans le PV',
  conserver: 'Distinguez le dernier moment où Camille a vu son vélo de celui où elle a constaté sa disparition.',
  vous: 'Votre question',
  camille: 'Camille Moreau',
  reponseFictive: 'Réplique fictive du scénario',
  action: 'Demander un brouillon à l’IA',
};

// ---- 5. La rédaction ----
export const ECRAN4 = {
  titre: 'Vérifiez les deux horaires',
  texte: 'L’IA a réuni les deux réponses de Camille dans un paragraphe. Vérifiez sur quoi elle s’appuie avant d’ajouter le texte au procès-verbal.',
  vigilanceTitre: 'Point de vigilance',
  vigilance: 'Écrire « Le vol a eu lieu à 18 h 30 » transformerait une estimation en certitude.',
  propositionTitre: 'Proposition de l’IA · À relire',
  action: 'Afficher les propos de Camille',
  titre2: 'Relisez le passage avant de l’ajouter',
  texte2: 'Comparez chaque phrase aux propos de Camille. Le passage doit indiquer quand elle a vu le vélo, puis quand elle a constaté sa disparition.',
  action2: 'Ajouter ce passage au PV',
  modifier: 'Modifier ou rédiger moi-même',
  reprendre: 'Reprendre la proposition d’origine',
  champ: 'Passage à ajouter au PV',
  vide: 'Le passage est vide. Saisissez un texte pour l’ajouter au PV.',
  libre: 'L’application ne certifie pas l’exactitude d’une saisie libre.',
  sourcesLiees: 'Les surlignages relient chaque horaire à sa source. La date et le lieu proviennent de la plainte.',
  annonce: 'Les propos de Camille sont affichés à côté de la proposition.',
};

// ---- 6. Le bilan ----
export const ECRAN5 = {
  titre: 'Votre passage figure dans le brouillon',
  texte: 'Le passage est dans la rubrique « Circonstances ». La ligne de signature reste vide.',
  contributionsTitre: 'Qui a fait quoi ?',
  logiciel: ['Logiciel', 'Il a repris les trois champs de la plainte.'],
  ia: ['IA', 'Elle a comparé les déclarations, suggéré une question et préparé un passage.'],
  vous: ['Vous', 'Vous avez posé la question, consulté les extraits et retenu la proposition.'],
  vousPropre: ['Vous', 'Vous avez posé la question, consulté les extraits et rédigé votre propre version.'],
  relire: 'Relire les sources',
  retourBilan: 'Revenir au bilan',
  revenir: 'Revenir au passage',
  recommencer: 'Recommencer la démonstration',
  exemple: 'Exemple de parcours',
  annonce: 'Passage ajouté au procès-verbal.',
};

// ---- Volets ----
export const VOLET = { fermer: 'Fermer' };
export const MCR = {
  titre: 'Le lien avec MIrAI Compte Rendu',
  texte: 'Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Le service transcrit une réunion et prépare un compte rendu que l’agent relit et corrige. Ici, l’enquêteur peut retrouver les propos de la victime au moment de relire le texte proposé.',
  usage: 'Usage mensuel de MIrAI Compte Rendu : de 4 % à 40 % des 50 000 agents visés.',
};
export const FONCTIONNEMENT = {
  titre: 'Comprendre le fonctionnement',
  elements: [
    { nom: 'Plainte en ligne', texte: 'Le nom, la date et le lieu proviennent de la plainte déjà présente au dossier. Ce remplissage ne nécessite pas d’IA.' },
    { nom: 'Notes d’audition et transcription', texte: 'Le parcours fonctionne avec les notes d’audition seules. Lorsqu’une transcription est disponible et que son usage est autorisé, elle pourrait aussi servir de source.' },
    { nom: 'LRPPN, puis XPN', texte: 'L’assistant serait intégré à l’éditeur de procédure actuel, LRPPN, puis à son successeur, XPN. Ici, l’éditeur est représenté de façon simplifiée.' },
    { nom: 'IA', texte: 'Elle compare les déclarations, suggère une question et prépare un passage. L’enquêteur choisit le texte du PV.' },
  ],
  mention: 'Ces raccordements sont simulés. Les propositions de l’IA sont préécrites.',
  comparaisonTitre: 'Comparer les deux modes de saisie',
  selecteur: 'Mode de saisie',
  manuel: 'Saisie manuelle',
  auto: 'Remplissage automatique',
  aRessaisir: 'À ressaisir',
  texteManuel: 'L’enquêteur consulte la plainte dans un autre outil et recopie l’identité de la victime, la date et le lieu dans le procès-verbal.',
  texteAuto: 'Le logiciel reprend ces trois informations directement depuis la plainte. L’enquêteur les vérifie avant de poursuivre la rédaction.',
};
/** Volet des bénéfices ; les segments mis en valeur sont marqués. */
export const MESURE_TEMPS = {
  titre: 'Plus de temps pour écouter et accompagner la victime',
  paragraphes: [
    [{ t: 'En facilitant la rédaction du procès-verbal, l’assistant permet au policier de consacrer ' }, { t: 'davantage de temps à l’échange avec la victime', fort: true }, { t: '.' }],
    [{ t: 'Il peut ainsi être plus attentif à son récit, approfondir certains éléments, répondre à ses questions, la rassurer et lui expliquer les prochaines étapes de la procédure.' }],
    [{ t: 'L’enjeu est à la fois de réduire le temps consacré aux tâches administratives et d’' }, { t: 'améliorer la qualité de l’accueil des citoyens', fort: true }, { t: '.' }],
  ] as { t: string; fort?: boolean }[][],
};
