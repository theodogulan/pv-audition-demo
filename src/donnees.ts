// Toutes les données fictives et tous les textes affichés. Source : docs/parcours-guide.md.
// Les textes qui révèlent la réponse complémentaire de Camille Moreau sont masqués dans secret.ts.

export const NB_ETAPES = 6;
export const TITRE_SITE = 'De l’audition au procès-verbal';
export const EDITEUR = 'LRPPN · Simulation';

// ---- Le dossier de Camille Moreau ----
/** D1 : identité, date et lieu de la plainte. A1 : déclaration de la plainte. A2 : notes d'audition. A3 : réponse complémentaire. */
export type SourceId = 'D1' | 'A1' | 'A2' | 'A3';
export const NOM_SOURCE: Record<SourceId, string> = {
  D1: 'Informations de la plainte',
  A1: 'Plainte en ligne',
  A2: 'Notes d’audition',
  A3: 'Réponse complémentaire de Camille',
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
  repere: 'Identité, date et lieu repris de la plainte',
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
      { t: 'Vous êtes chargé de l’audition de ' }, { t: 'Camille Moreau', fort: true }, { t: ', un personnage fictif. Elle a déposé plainte en ligne pour ' },
      { t: 'le vol de son vélo', fort: true }, { t: '.' },
    ],
    [{ t: 'Avec l’aide de l’IA, vous allez préciser la chronologie des faits et rédiger le passage du procès-verbal qui décrit les circonstances du vol.' }],
  ] as { t: string; fort?: boolean }[][],
  feuilleTitre: 'Plainte en ligne · Extrait',
  sousExtrait: 'Camille Moreau · 17 juin · Place des Tilleuls',
  action: 'Ouvrir le dossier d’audition',
};

// ---- 2. L'audition ----
export const ECRAN1 = {
  titre: 'Comparer la plainte et les notes d’audition',
  texte: [
    'Dans sa plainte, Camille situe le vol vers 18 h 30. En audition, elle vous parle de 19 h.',
    'Demandez à l’IA de comparer les deux extraits pour repérer ce qu’il reste à éclaircir.',
  ],
  action: 'Comparer les extraits avec l’IA',
  annonce: 'L’IA a comparé les deux extraits et suggère une question.',
};

// ---- 3. Le point à préciser ----
export const ECRAN2 = {
  titre: 'L’IA vous suggère une question',
  texte: [
    'L’IA compare la plainte et vos notes. Elle repère un point à éclaircir. Camille n’a pas encore précisé quand elle a vu son vélo pour la dernière fois.',
    'La question proposée vous aide à préciser la chronologie pendant l’audition.',
  ],
  legendeA1: 'Heure estimée du vol',
  legendeA2: 'Heure du constat',
  questionTitre: 'Question suggérée par l’IA',
  question: 'Quand avez-vous vu votre vélo pour la dernière fois ?',
  action: 'Poser cette question à Camille',
};

// ---- 4. La réponse ----
export const ECRAN3 = {
  titre: 'Camille précise la chronologie',
  texte: 'Dans sa plainte, Camille situait le vol vers 18 h 30. Grâce à votre question, vous savez maintenant ce qu’elle a vu à cette heure-là. L’IA peut s’appuyer sur sa réponse pour préparer le récit des faits.',
  reponseTitre: 'Réponse de Camille Moreau',
  fictif: 'Personnage fictif',
  constatTitre: 'Ce que Camille a constaté',
  constat19: 'Le vélo avait disparu.',
  inconnue: 'L’heure exacte du vol reste inconnue.',
  relirePlainte: 'Relire la plainte',
  masquerPlainte: 'Masquer la plainte',
  action: 'Demander à l’IA de rédiger le passage',
};

// ---- 5. La rédaction ----
export const ECRAN4 = {
  titre: 'L’IA prépare un passage du PV',
  texte: [
    'L’IA reprend la date et le lieu de la plainte, puis organise les réponses de Camille dans l’ordre des faits.',
    'Avant de conserver le texte, vérifiez ce qu’il indique pour 18 h 30 et pour 19 h.',
  ],
  propositionTitre: 'Proposition de l’IA · À relire',
  action: 'Vérifier le texte avec les sources',
  titre2: 'Vous choisissez le texte du PV',
  texte2: 'Comparez le passage aux extraits. Vous pouvez le modifier avant de l’ajouter au procès-verbal.',
  action2: 'Ajouter ce passage au PV',
  modifier: 'Modifier le texte',
  reprendre: 'Reprendre la proposition d’origine',
  modifie: 'Modifié par l’enquêteur',
  champ: 'Passage à ajouter au PV',
  vide: 'Le passage est vide. Saisissez un texte pour l’ajouter au PV.',
  libre: 'L’application ne certifie pas l’exactitude d’une saisie libre.',
  annonce: 'Les sources sont affichées à côté du passage. Chaque horaire porte un repère numéroté.',
  repereAccessible: (n: number, source: string) => `repère ${n} : ${source}`,
};

// ---- 6. Le bilan ----
export const ECRAN5 = {
  titre: 'Plus de temps pour écouter la victime',
  texte: [
    'L’assistant a préparé un passage à partir des réponses de Camille. Vous avez choisi les mots qui figurent dans le procès-verbal.',
    'Le temps gagné sur la rédaction pourrait vous permettre de mieux écouter la victime, de répondre à ses questions et de lui expliquer la suite de la procédure.',
  ],
  contributionsTitre: 'Comment ce passage a été rédigé',
  logiciel: ['Logiciel', 'Il a repris l’identité, la date et le lieu.'],
  ia: ['IA', 'Elle a rapproché les déclarations, suggéré une question et proposé un texte.'],
  vous: ['Enquêteur', 'Vous avez interrogé Camille et retenu la proposition après consultation des sources.'],
  vousPropre: ['Enquêteur', 'Vous avez interrogé Camille et corrigé le passage avant de l’ajouter au PV.'],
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
  paragraphes: [
    'Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Le service transcrit une réunion et prépare un compte rendu que l’agent relit et corrige.',
    'Dans cette simulation, l’enquêteur retrouve cette aide dans son éditeur de procédure. Il peut aussi revenir aux propos de la victime au moment de vérifier une phrase.',
  ],
  usageTitre: 'Usage de MIrAI Compte Rendu',
  usage: 'Après son intégration à la visioconférence, l’usage mensuel est passé de 4 % à 40 % des 50 000 agents visés.',
};
export const FONCTIONNEMENT = {
  titre: 'Comprendre le fonctionnement',
  avertissement: 'Cette simulation utilise des réponses et des propositions préécrites. Aucun logiciel du ministère n’est connecté.',
  elements: [
    { nom: 'Plainte en ligne', texte: 'Le nom, la date et le lieu proviendraient de la plainte déjà présente au dossier. Cette reprise automatique peut fonctionner sans IA.' },
    { nom: 'Notes d’audition', texte: 'Le parcours fonctionne avec les notes d’audition seules.' },
    { nom: 'Transcription', texte: 'Lorsqu’une transcription serait disponible et que son usage serait autorisé, elle pourrait aussi servir de source.' },
    { nom: 'LRPPN, puis XPN', texte: 'L’assistant serait intégré à l’éditeur de procédure actuel, LRPPN, puis à son successeur, XPN. Ici, l’éditeur est représenté de façon simplifiée.' },
  ],
  comparaisonTitre: 'Comparer les deux modes de saisie',
  selecteur: 'Mode de saisie',
  manuel: 'Saisie manuelle',
  auto: 'Remplissage automatique',
  aRessaisir: 'À ressaisir',
  texteManuel: 'L’enquêteur consulte la plainte dans un autre outil et recopie l’identité de la victime, la date et le lieu dans le procès-verbal.',
  texteAuto: 'Le logiciel reprend ces trois informations directement depuis la plainte. L’enquêteur les vérifie avant de poursuivre la rédaction.',
};
/** Volet des bénéfices, ouvert depuis le bilan. */
export const MESURE_TEMPS = {
  titre: 'Pendant et après l’audition',
  paragraphes: [
    'Pendant l’audition, le policier doit écouter la victime tout en prenant des notes. Une aide à la rédaction peut lui permettre de moins interrompre l’échange pour saisir le récit.',
    'Dans le cas de Camille, une question complémentaire a permis de préciser les faits. Le policier peut aussi prendre le temps de répondre à ses inquiétudes, de la rassurer et de lui expliquer comment transmettre un justificatif si elle le retrouve.',
  ],
};
