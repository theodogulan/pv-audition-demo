// Toutes les données fictives et tous les textes affichés. Source : docs/evolution-audition-v2.md.
// Les noms de logiciels (LRPPN, XPN, Parole) et les textes du volet « fonctionnement » sont regroupés ici.

export const NB_ETAPES = 6;
export const TITRE_SITE = 'Une audition en trois minutes';
export const BANDEAU = 'Ce site n’est pas un service de l’État.';

/** Réglage unique : passer à false retire le sélecteur d'éditeur et la ligne XPN, sans autre modification. */
export const AFFICHER_XPN = true;
export const EDITEURS = { LRPPN: 'LRPPN · Simulation', XPN: 'XPN · Simulation' } as const;
export type Editeur = keyof typeof EDITEURS;

// ---- Le dossier de Camille Moreau ----
export type SourceId = 'D1' | 'A1' | 'A2' | 'A3';
export type Origine = SourceId | 'saisie';
export const NOM_SOURCE: Record<Origine, string> = {
  D1: 'Plainte en ligne',
  A1: 'Plainte en ligne',
  A2: 'Notes d’audition',
  A3: 'Réponse à votre question',
  saisie: 'Saisie de l’enquêteur',
};
/** D1 et A1 sont deux extraits de la même plainte : ils comptent pour une seule source consultée. */
export type Document = 'plainte' | 'A2' | 'A3';
export const documentDe = (s: SourceId): Document => (s === 'D1' || s === 'A1' ? 'plainte' : s);

export const PLAINTE = {
  identite: 'Camille Moreau, victime',
  date: '17 juin',
  lieu: 'Place des Tilleuls',
  D1: 'Camille Moreau, victime. Le 17 juin, place des Tilleuls.',
  A1: 'Vol de mon vélo vers 18 h 30.',
};
export const A2 = 'Je suis sortie du travail à 19 h, le vélo n’était plus là.';

// ---- Cadre commun ----
export const NAV = { nom: 'Parcourir la démonstration', precedent: 'Précédent', suivant: 'Suivant', precedentAccessible: 'Étape précédente', suivantAccessible: 'Étape suivante' };
export const LIENS = { pourquoi: 'Pourquoi cette démonstration ?', mcr: 'Ce que nous avons appris avec MCR', fonctionnement: 'Comprendre le fonctionnement', mesure: 'Comment mesurer le temps gagné ?', enSavoirPlus: 'En savoir plus' };
export const ENSEIGNEMENT_LIBELLE = 'Ce que nous avons appris avec MCR';

// ---- Étape 1 ----
export const PROLOGUE = {
  titre: 'De l’audition au procès-verbal',
  intro: [
    'Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Ce service transcrit les réunions et facilite la rédaction des comptes rendus.',
    'Cette démonstration illustre comment nous pourrions appliquer cette expérience à la rédaction des procès-verbaux d’audition de la Police nationale.',
  ],
  /** Le cas pratique ; les segments en valeur sont marqués. */
  cas: [
    [
      { t: 'Vous prenez le rôle d’un enquêteur chargé de recueillir les déclarations de ' },
      { t: 'Camille Moreau', fort: true },
      { t: ', un personnage fictif qui a déposé plainte en ligne pour ' },
      { t: 'le vol de son vélo', fort: true },
      { t: '.' },
    ],
    [{ t: 'Au cours de cette simulation, vous découvrirez comment un assistant peut vous aider à exploiter les informations du dossier, à préparer l’audition et à rédiger le procès-verbal.' }],
  ] as { t: string; fort?: boolean }[][],
  bouton: 'Découvrir le prototype',
  feuilleTitre: 'Procès-verbal',
  signature: 'Signature de l’enquêteur',
};
export const ETAPE1 = {
  titre: 'Vous recevez Camille Moreau en audition',
  intro: [
    'Camille Moreau a déposé plainte en ligne pour le vol de son vélo. Vous la recevez aujourd’hui pour préciser le déroulement des faits.',
    'Dans sa plainte, elle écrit « vers 18 h 30 ». Au cours de l’audition, cherchez à savoir ce qu’elle a vu à cette heure-là.',
  ],
  feuilleTitre: 'Plainte en ligne · Extrait',
  sousExtrait: 'Camille Moreau · 17 juin · Place des Tilleuls',
  bouton: 'Commencer l’audition',
};

// ---- Étape 2 ----
export const ETAPE2 = {
  titre: 'Que faut-il encore saisir ?',
  texte: 'L’identité de Camille Moreau, la date et le lieu figurent déjà dans sa plainte. Regardez comment ces informations arrivent dans le procès-verbal.',
  selecteur: 'Emplacement de l’assistant',
  separe: 'Outil séparé',
  dansPv: 'Dans le PV',
  ficheTitre: 'Informations de la plainte',
  simulation: 'Comparaison simulée',
  champVide: 'À recopier',
  repere: 'Repris de la plainte',
  compteurSepare: '3 champs à recopier',
  compteurPv: '3 champs repris de la plainte',
  avant: 'Sélectionnez « Dans le PV » et regardez les trois premières lignes du document.',
  apres: 'Vérifiez le nom, la date et le lieu. Vous pouvez maintenant compléter la rubrique « Circonstances ».',
  enseignement: 'Quand MIrAI Compte Rendu a rejoint la visioconférence, son usage mensuel est passé de 4 % à 40 % des 50 000 agents visés.',
};

// ---- La feuille du PV ----
export const FEUILLE = {
  titre: 'PV d’audition complémentaire',
  nomAccessible: 'Procès-verbal d’audition en cours de rédaction. Dossier fictif.',
  rubrique: 'Circonstances',
  rubriqueVide: 'Circonstances à compléter',
  mentionBas: 'Brouillon à relire avant signature',
  signature: 'Signature de l’enquêteur',
  modifie: 'Modifié par l’enquêteur',
  retour: 'Retour au PV',
};

// ---- Étape 3 ----
export const P1 = 'Le 17 juin, Camille Moreau a constaté la disparition de son vélo, place des Tilleuls.';
export const MOTS_P1 = P1.split(' ');
/** Fragments de la phrase et passage justificatif dans chaque source. */
export const FRAGMENTS_P1: { fragment: string; source: SourceId; passage: string }[] = [
  { fragment: 'Le 17 juin', source: 'D1', passage: 'Le 17 juin, place des Tilleuls.' },
  { fragment: 'a constaté la disparition de son vélo', source: 'A2', passage: 'le vélo n’était plus là' },
  { fragment: 'place des Tilleuls', source: 'D1', passage: 'Le 17 juin, place des Tilleuls.' },
];
export const ETAPE3 = {
  titre: 'Comment commencer le procès-verbal ?',
  texte: 'Camille Moreau vous explique ce qu’elle a constaté en sortant du travail. Vous disposez de sa plainte et de vos notes d’audition.',
  consigne: 'Dans la rubrique « Circonstances », demandez un premier texte.',
  bouton: 'Proposer un texte',
  etat: 'Texte proposé · À relire',
  aide: 'Sélectionnez la phrase pour voir d’où viennent la date, le lieu et le récit de la disparition.',
  phraseAccessible: 'Voir les sources de la phrase proposée',
  garder: 'Garder',
  modifier: 'Modifier',
  ecarter: 'Écarter',
  garderModifs: 'Garder mes modifications',
  ajouter: 'Ajouter au brouillon',
  redigerMoiMeme: 'Rédiger moi-même',
  revoir: 'Revoir la proposition',
  msgGarde: 'Passage ajouté au brouillon.',
  msgModifs: 'Vos modifications figurent dans le brouillon.',
  msgEcart: 'Proposition écartée. Vous pouvez écrire votre propre texte.',
  transition: 'Reste à préciser l’heure. Relisez la plainte et vos notes d’audition.',
  enseignement: 'Avec MIrAI Compte Rendu, beaucoup d’agents s’arrêtaient avant la première transcription.',
};

// ---- Étape 4 ----
export const ETAPE4 = {
  titre: 'Quelle heure inscrire dans le PV ?',
  texte: 'Camille Moreau mentionne deux horaires. Relisez ses propos. Parle-t-elle du même moment ?',
  comparer: 'Comparer les extraits',
  question: 'Quand avez-vous vu votre vélo pour la dernière fois ?',
  poser: 'Poser la question',
  continuer: 'Continuer sans poser la question',
  relireReponse: 'Relire la réponse',
  explicationPassee: 'Dans sa plainte, Camille Moreau situe le vol vers 18 h 30. À 19 h, elle constate la disparition. Vous ignorez encore quand elle a vu son vélo pour la dernière fois.',
  avancer: 'Relire le passage proposé',
  enseignement: 'Pour relire un compte rendu, l’agent doit pouvoir vérifier ce qui a été dit.',
  nouvellePrecision: 'Une nouvelle précision est disponible. Relisez votre passage.',
  camille: 'Camille Moreau',
};
export const FRISE = {
  nom: 'Frise des deux horaires',
  estime: 'Heure estimée du vol',
  constate: 'Disparition constatée',
  disparu: 'Le vélo avait disparu.',
  intervalle: 'Heure exacte du vol non précisée',
  descriptionAvant: 'Frise. 18 h 30 : heure estimée du vol, d’après la plainte en ligne. 19 h : disparition constatée, d’après les notes d’audition.',
};

// ---- Étape 5 ----
export const ERREUR = 'Le vélo de Camille Moreau a été volé à 18 h 30.';
export const ETAPE5 = {
  titre: 'Pouvez-vous reprendre cette phrase dans le PV ?',
  texte: 'Comparez la phrase proposée avec les propos de Camille Moreau. Sélectionnez l’horaire pour retrouver les extraits utiles.',
  carteTitre: 'Exercice de relecture · Proposition à vérifier',
  fidele: 'La phrase est fidèle aux déclarations',
  tropPrecise: 'L’heure du vol est trop précise',
  corrigerMoiMeme: 'Corriger moi-même',
  changerReponse: 'Changer ma réponse',
  retourPassee: 'Dans la plainte, le mot « vers » indique une estimation. L’audition précise l’heure du constat. Aucun des deux extraits ne permet d’affirmer que le vol a eu lieu à 18 h 30 exactement.',
  reformulationPassee: 'Dans sa plainte, Camille Moreau situe le vol vers 18 h 30. En audition, elle précise qu’à 19 h, à la sortie du travail, son vélo n’était plus là.',
  // Rédaction de Theodo, à valider : le brief ne donne pas de paragraphe complet pour la variante sans question.
  paragraphePassee: 'Le 17 juin, place des Tilleuls, Camille Moreau situe dans sa plainte le vol vers 18 h 30. En audition, elle précise qu’à 19 h, à la sortie du travail, son vélo n’était plus là.',
  ajouter: 'Ajouter au brouillon',
  modifier: 'Modifier',
  ecarter: 'Écarter',
  remplacer: 'Remplacer le passage',
  avant: 'Ajouter avant mon texte',
  apres: 'Ajouter après mon texte',
  confirmation: 'Le brouillon a été mis à jour. Sélectionnez un horaire pour relire les propos de Camille Moreau.',
  annuler: 'Annuler l’ajout',
  annule: 'Ajout annulé. Le brouillon est revenu à son état précédent.',
  avancer: 'Relire mon PV',
  enseignement: 'Avec MIrAI Compte Rendu, le suivi des usages nous a aidés à repérer l’étape qui freinait les agents.',
  horaireAccessible: 'Relire les propos de Camille Moreau sur 18 h 30',
};

// ---- Étape 6 ----
export const ETAPE6 = {
  titre: 'Votre procès-verbal est-il fidèle à l’audition ?',
  vide: 'La rubrique « Circonstances » reste à compléter.',
  revenir: 'Revenir à la rédaction',
  passee: 'Vous pouvez encore demander à Camille Moreau quand elle a vu son vélo pour la dernière fois.',
  conclusion: 'L’enquêteur reste l’auteur du procès-verbal. Il vérifie le texte, le complète si nécessaire et le signe.',
  enseignements: ['Éviter les ressaisies', 'Faciliter le premier essai', 'Retrouver les propos d’origine', 'Mesurer le travail de correction'],
  revoirSources: 'Revoir les sources',
  recommencer: 'Recommencer la démonstration',
  aucuneAction: 'Vous pouvez reprendre la visite pour essayer les outils de rédaction.',
  exemple: 'Exemple de parcours',
};
const accorde = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;
export const BILAN = {
  champs: (n: number) => accorde(n, 'champ repris de la plainte', 'champs repris de la plainte'),
  comparees: (n: number) => accorde(n, 'déclaration comparée', 'déclarations comparées'),
  precision: (n: number) => accorde(n, 'précision obtenue', 'précisions obtenues'),
  sources: (n: number) => accorde(n, 'source consultée', 'sources consultées'),
  corriges: (n: number) => accorde(n, 'passage corrigé', 'passages corrigés'),
};

// ---- Volets ----
export const VOLET = { fermer: 'Fermer' };
export const MCR = {
  titre: 'Ce que nous avons appris avec MCR',
  introTitre: 'Pourquoi cette démonstration ?',
  intro: 'Au ministère de l’Intérieur, Theodo a développé MIrAI Compte Rendu (MCR). Le service transcrit une réunion et prépare un compte rendu que l’agent relit et valide. Comment s’inspirer de cette expérience pour aider un enquêteur à rédiger un procès-verbal ?',
  pastilles: 'Usage mensuel de MCR : de 4 % à 40 % des 50 000 agents visés.',
  pastillesCle: 'Une pastille représente 1 000 agents.',
  paragraphes: [
    { titre: 'Éviter les ressaisies', texte: 'Pour utiliser MCR, les agents devaient quitter la visioconférence et importer leur enregistrement. Après l’intégration de MCR à la visioconférence, l’usage mensuel est passé de 4 % à 40 % des 50 000 agents visés. Ici, l’enquêteur retrouve les éléments de la plainte dans son éditeur.' },
    { titre: 'Faciliter le premier essai', texte: 'Avec MCR, beaucoup d’agents s’arrêtaient avant la première transcription. Pour cette audition, nous voulons vérifier qu’un enquêteur peut obtenir un premier passage utile dès l’ouverture du dossier.' },
    { titre: 'Retrouver les propos d’origine', texte: 'Pour relire un compte rendu, l’agent doit pouvoir vérifier ce qui a été dit. Dans ce PV, consulter les deux extraits aide l’enquêteur à repérer la question qui reste à poser.' },
    { titre: 'Mesurer le travail de correction', texte: 'Avec MCR, le suivi des usages nous a aidés à repérer l’étape qui freinait les agents. Pour le PV, nous voulons aussi savoir combien de temps prend la correction d’un passage et quelles erreurs subsistent après relecture.' },
  ],
};
export const FONCTIONNEMENT = {
  titre: 'D’où viennent les informations du dossier ?',
  intro: 'Dans cette simulation, l’assistant consulte les éléments que l’éditeur de procédure met à sa disposition. Les raccordements restent à étudier avec les équipes du ministère.',
  elements: [
    { nom: 'Plainte en ligne', texte: 'L’identité, la date et le lieu proviennent de la plainte déjà présente au dossier.' },
    { nom: 'Notes d’audition et Parole', texte: 'Ici, l’enquêteur utilise ses notes. Lorsqu’une transcription est disponible et que son usage est autorisé, elle pourrait aussi servir de source.' },
    { nom: 'LRPPN', texte: 'Dans le premier exemple, vous rédigez le PV dans une représentation simplifiée de l’éditeur actuel.' },
    { nom: 'Assistant de rédaction', texte: 'Il rapproche les extraits utiles et prépare un passage que vous pouvez modifier.' },
    { nom: 'XPN', texte: 'Le second exemple montre comment retrouver la même aide dans un futur éditeur.', xpn: true },
  ],
  selecteur: 'Éditeur simulé',
  mention: 'Les écrans et les échanges entre logiciels sont simulés.',
};
export const MESURE_TEMPS = {
  titre: 'Comment mesurer le temps gagné ?',
  texte: 'Pour le savoir, nous proposerions aux enquêteurs de rédiger deux actes comparables, l’un avec l’assistant et l’autre sans. Nous mesurerions le temps jusqu’à la fin de la relecture, corrections comprises. Un second lecteur vérifierait la fidélité des deux textes aux déclarations.',
};

/** Le titre et le récit de chaque étape, dans la colonne gauche. */
export const ETAPES = [ETAPE1, ETAPE2, ETAPE3, ETAPE4, ETAPE5, ETAPE6].map((e) => ({ titre: e.titre, texte: 'texte' in e ? e.texte : '' }));
