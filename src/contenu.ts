// Textes de la visite, repris du fichier « Visite_PV_audition.md » (docs/textes-visite.md).
export const NB_ECRANS = 6;
export const TITRE_SITE = 'Du compte rendu au procès-verbal';

// ---- Éléments communs ----
export const BANDEAU = 'Dossier fictif. Ce site n’est pas un service de l’État.';
export const BANDEAU_THEODO = 'Une démonstration de Theodo';
export const NAVIGATION = { nom: 'Parcourir la démonstration', precedent: 'Précédent', suivant: 'Suivant', precedentAccessible: 'Écran précédent', suivantAccessible: 'Écran suivant' };
export const progressionAccessible = (n: number) => `Écran ${n} sur ${NB_ECRANS}`;
export const numeroAccessible = (n: number, titre: string) => `Enseignement ${n} sur 4. ${titre}`;

// ---- Écran 1 sur 6 : introduction ----
export const ACCUEIL = {
  surtitre: 'Cas pratique · Police nationale',
  titre: TITRE_SITE,
  accroche: 'Camille Moreau a porté plainte pour le vol de son vélo. Lors de son audition, elle mentionne une autre heure que celle de sa plainte. Que faut-il écrire dans le procès-verbal ?',
  presentation: 'Au ministère de l’Intérieur, Theodo a développé MIrAI Compte Rendu (MCR). Le service transcrit les réunions et prépare un compte rendu que l’agent relit et valide. Dans cette simulation, vous allez essayer une aide à la rédaction inspirée de MCR.',
  bouton: 'Commencer la démonstration · 3 min',
  graphTitre: 'Utilisation mensuelle de MIrAI Compte Rendu',
  chiffres: 'De 4 % à 40 %',
  legende: 'Après l’intégration de MCR à la visioconférence, le nombre d’utilisateurs mensuels est passé de 2 000 à 20 000 sur les 50 000 agents concernés.',
  cle: 'Une pastille représente 1 000 agents.',
  description: 'Sur 50 000 agents, la part de ceux qui utilisent MCR chaque mois passe de 4 % à 40 % après son intégration à la visioconférence.',
};

// ---- La feuille du procès-verbal, commune aux écrans 2, 3, 4 et 6 ----
export const FEUILLE = {
  titre: 'PV d’audition complémentaire',
  nomAccessible: 'Procès-verbal d’audition en cours de rédaction. Dossier fictif.',
  identite: 'Camille Moreau, victime',
  date: '17 juin',
  lieu: 'Place des Tilleuls',
  rubrique: 'Circonstances',
  rubriqueVide: 'Circonstances à compléter',
  mentionBas: 'Brouillon à relire avant signature',
  signature: 'Signature de l’enquêteur',
};

// ---- Écran 2 sur 6 : les deux vues ----
export const VUES = {
  selecteur: 'Emplacement de l’assistant',
  separe: 'Outil séparé',
  dansPv: 'Dans le PV',
  ficheTitre: 'Informations de la plainte',
  ficheIndication: 'Trois champs à recopier dans le PV.',
  champVide: 'À recopier',
  repereMarge: 'Repris de la plainte',
  assistantMarge: 'Assistant intégré',
  consigne: 'Sélectionnez « Dans le PV ». Regardez ce qui change dans les trois premiers champs.',
  resultatPv: 'L’identité, la date et le lieu sont déjà renseignés. Vous pouvez passer directement aux circonstances du vol.',
  resultatSepare: 'Les trois informations figurent dans la plainte. Il faut encore les recopier dans le PV.',
};

// ---- Écran 3 sur 6 : la proposition ----
export const DEBUT_JET = 'Le 17 juin, Camille Moreau a constaté la disparition de son vélo, place des Tilleuls. ';
export const HEURE_A_PRECISER = 'L’heure du vol reste à préciser.';
export const PREMIER_JET = DEBUT_JET + HEURE_A_PRECISER;
export const MOTS_JET = PREMIER_JET.split(' ');
/** Durée nominale de l’animation, affichée quand le mouvement est réduit ou pour les captures. */
export const DUREE_JET_MS = 1800;
export const JET = {
  consigne: 'Dans « Circonstances », sélectionnez « Proposer un texte ».',
  apresAffichage: 'Vous pouvez garder ce passage, le modifier ou l’écarter. À l’étape suivante, vous comparerez les deux horaires mentionnés par Camille Moreau.',
  apresGarde: 'Sélectionnez « Suivant » pour comparer la plainte et les propos de Camille Moreau en audition.',
  apresEcart: 'La rubrique est vide. Vous pouvez revoir la proposition ou passer à la comparaison des horaires.',
  bouton: 'Proposer un texte',
  duree: 'Affiché en',
  etat: 'Texte proposé · À relire',
  garder: 'Garder',
  modifier: 'Modifier',
  ecarter: 'Écarter',
  enModification: 'Modification en cours',
  finModification: 'Garder mes modifications',
  conserve: 'Texte conservé',
  annonceAffichage: (texte: string) => `Proposition à relire. ${texte}`,
  annonceGarde: 'Le passage est conservé dans le brouillon.',
  annonceModification: 'Vos modifications figurent dans le brouillon.',
  annonceEcart: 'Proposition écartée. La rubrique « Circonstances » est vide.',
};

// ---- Écran 4 sur 6 : les deux sources ----
export const SOURCES = {
  A1: { ref: 'A1', nature: 'Déclaration initiale', avant: 'Vol de mon vélo vers ', heure: '18 h 30', apres: '.' },
  A2: { ref: 'A2', nature: 'Audition du jour', avant: 'Je suis sortie du travail à ', heure: '19 h', apres: ', le vélo n’était plus là.' },
} as const;
export const COMPARAISON = {
  titreVolet: 'Que dit Camille Moreau ?',
  sousExtraits: 'Sélectionnez les propos à reprendre dans le PV.',
  consigne: 'Choisissez une formulation, puis essayez les deux autres. Observez ce qui change dans le PV.',
  groupe: 'Quelles informations souhaitez-vous consigner ?',
  repartir: 'Pour cet exercice, vous repartez du brouillon d’exemple.',
};
export type Choix = 'A1' | 'A2' | 'A1A2';
export const DECISIONS: Record<Choix, { libelle: string; segment: string; trace: string; explication: string }> = {
  A1: {
    libelle: 'Reprendre la plainte',
    segment: 'Dans sa plainte, elle situe le vol vers 18 h 30.',
    trace: 'Source A1 · Plainte',
    explication: 'Le mot « vers » indique une estimation. Sur quoi Camille Moreau s’appuie-t-elle pour situer le vol à 18 h 30 ?',
  },
  A2: {
    libelle: 'Reprendre l’audition',
    segment: 'Elle indique qu’à 19 h, à la sortie du travail, son vélo n’était plus là.',
    trace: 'Source A2 · Audition',
    explication: 'À 19 h, Camille Moreau a constaté que son vélo avait disparu. Elle ne précise pas dans cet extrait à quelle heure le vol a eu lieu.',
  },
  A1A2: {
    libelle: 'Mentionner les deux horaires',
    segment: 'Dans sa plainte, elle situe le vol vers 18 h 30. En audition, elle précise qu’à 19 h, à la sortie du travail, son vélo n’était plus là.',
    trace: 'Sources A1 et A2',
    explication: 'Le vol a pu avoir lieu vers 18 h 30 sans que Camille Moreau s’en aperçoive avant 19 h. L’heure exacte reste à préciser.',
  },
};
export const ORDRE_CHOIX: Choix[] = ['A1', 'A2', 'A1A2'];
export const annonceChoix = (c: Choix) => `Passage mis à jour. ${DECISIONS[c].segment} ${DECISIONS[c].trace}`;

// ---- Écran 5 sur 6 : la mesure ----
export const MESURE = {
  mention: 'Exemple fictif',
  legende: 'Chaque feuille représente un enquêteur.',
  zone: 'Examiner l’écart entre les 72 enquêteurs qui ont ouvert l’assistant et les 31 qui ont gardé un texte',
  description: 'Sur 100 enquêteurs équipés, 72 ont ouvert l’assistant. Parmi eux, 31 ont gardé au moins une proposition et 24 utilisent l’assistant chaque semaine.',
  consigne: 'Repérez le plus grand écart entre deux étapes. Sélectionnez le groupe de feuilles entouré en bleu.',
  explication: 'Sur les 72 enquêteurs qui ont ouvert l’assistant, 41 n’ont gardé aucun texte. Combien de ces 41 enquêteurs ont demandé une proposition ?',
  apres: 'Observons une première utilisation. La commande est-elle facile à trouver ? Le texte demande-t-il trop de corrections ?',
};
export const ENTONNOIR = [
  { libelle: 'ont accès à l’assistant', valeur: 100 },
  { libelle: 'l’ont ouvert', valeur: 72 },
  { libelle: 'ont gardé au moins une proposition', valeur: 31 },
  { libelle: 'l’utilisent chaque semaine', valeur: 24 },
];
export const ecart = (n: number) => `${n} de moins`;

// ---- Écran 6 sur 6 : conclusion ----
export const CLOTURE = {
  titre: 'Du brouillon à la signature',
  pointsTitre: 'Quatre points à retenir',
  points: [
    'Les champs préremplis évitent trois ressaisies.',
    'L’enquêteur peut corriger ou écarter chaque proposition.',
    'La victime situe le vol vers 18 h 30 et constate la disparition à 19 h.',
    'Pour évaluer l’aide, il faut aussi chronométrer la relecture et les corrections.',
  ],
  sousPv: '« Quand avez-vous vu votre vélo pour la dernière fois ? » La réponse peut préciser la chronologie. L’enquêteur reste l’auteur du PV. Il le relit et le signe.',
  bouton: 'Recommencer la démonstration',
};

// ---- Les quatre enseignements (écrans 2 à 5) ----
export interface Enseignement {
  n: 1 | 2 | 3 | 4;
  titre: string;
  mcrTitre: string;
  mcr: string;
  porteeTitre: string;
  portee: string;
}
export const ENSEIGNEMENTS: Enseignement[] = [
  {
    n: 1,
    titre: 'Reprendre les informations de la plainte',
    mcrTitre: 'Avec MIrAI Compte Rendu',
    mcr: 'Quitter la visioconférence pour importer un enregistrement dans MCR décourageait de nombreux agents. Nous avons intégré le service à leurs outils de visioconférence et à leur navigateur.',
    porteeTitre: 'Dans le procès-verbal',
    portee: 'L’identité de Camille Moreau, la date et le lieu figurent déjà dans sa plainte. Dans cette simulation, l’enquêteur retrouve ces trois informations dans le procès-verbal et peut les vérifier avant de poursuivre.',
  },
  {
    n: 2,
    titre: 'Rédiger les premières lignes',
    mcrTitre: 'Avec MIrAI Compte Rendu',
    mcr: 'Certains agents essayaient MCR une fois, puis n’y revenaient plus. Nous avons donc regardé ce qu’ils devaient faire entre la fin de la réunion et la lecture de leur premier compte rendu.',
    porteeTitre: 'Dans le procès-verbal',
    portee: 'L’assistant s’appuie sur les informations du dossier pour commencer le récit des faits. En lisant sa proposition, cherchez ce qu’il reste à préciser.',
  },
  {
    n: 3,
    titre: 'Quelle heure inscrire dans le PV ?',
    mcrTitre: 'Avec MIrAI Compte Rendu',
    mcr: 'Avant de valider son compte rendu, l’agent vérifie que le texte reprend fidèlement les propos tenus en réunion. Il corrige les passages qui en changent le sens.',
    porteeTitre: 'Dans le procès-verbal',
    portee: 'Camille Moreau évoque 18 h 30 dans sa plainte et 19 h pendant l’audition. Lisez les deux extraits. Parle-t-elle du même moment ?',
  },
  {
    n: 4,
    titre: 'Quelle étape faut-il améliorer ?',
    mcrTitre: 'Avec MIrAI Compte Rendu',
    mcr: 'Combien d’agents ouvraient MCR ? Combien lançaient une transcription ? En comparant ces deux chiffres, nous avons compris qu’il fallait examiner ce qui se passait avant la première transcription.',
    porteeTitre: 'Pour la Police nationale',
    portee: 'Dès le premier mois d’essai, nous chercherions à savoir combien d’enquêteurs ouvrent l’assistant, gardent un texte, puis reviennent chaque semaine. Voici un exemple fictif sur 100 enquêteurs.',
  },
];
