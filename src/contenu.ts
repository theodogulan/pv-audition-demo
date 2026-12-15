// Textes de la visite. Repris du brief, sauf mention contraire.
export const NB_ECRANS = 6;
export const TITRE_SITE = 'Du compte rendu au procès-verbal';

export const FAITS = {
  acte: 'PV d’audition complémentaire',
  victime: 'Camille Moreau',
  qualite: 'victime',
  date: '17 juin',
  lieu: 'Place des Tilleuls',
} as const;

export const SOURCES = {
  A1: { ref: 'A1', nature: 'Déclaration initiale', avant: 'Vol de mon vélo vers ', heure: '18 h 30', apres: '.' },
  A2: { ref: 'A2', nature: 'Audition du jour', avant: 'Je suis sortie du travail à ', heure: '19 h', apres: ', le vélo n’était plus là.' },
} as const;

export const DEBUT_JET = 'Le 17 juin, la victime constate le vol de son vélo, stationné Place des Tilleuls. ';
export const HEURE_A_PRECISER = 'Heure des faits : à préciser.';
export const PREMIER_JET = DEBUT_JET + HEURE_A_PRECISER;

export type Choix = 'A1' | 'A2' | 'A1A2';
// Formulations des phrases mises à jour : rédigées pour la démo, à valider.
export const DECISIONS: Record<Choix, { libelle: string; segment: string; trace: string }> = {
  A1: {
    libelle: 'Retenir la déclaration initiale',
    segment: 'Heure des faits : vers 18 h 30, selon la déclaration initiale.',
    trace: 'Décision de l’enquêteur · source A1',
  },
  A2: {
    libelle: 'Retenir l’audition du jour',
    segment: 'Heure des faits : avant 19 h, heure du constat à la sortie du travail, selon l’audition du jour.',
    trace: 'Décision de l’enquêteur · source A2',
  },
  A1A2: {
    libelle: 'Consigner les deux et faire préciser',
    segment: 'Heure des faits : vers 18 h 30 selon la déclaration initiale, avant 19 h selon l’audition du jour. À faire préciser par la victime.',
    trace: 'Décision de l’enquêteur · sources A1 et A2',
  },
};
export const ORDRE_CHOIX: Choix[] = ['A1', 'A2', 'A1A2'];
export const MENTION_SIGNATURE = 'À relire et signer par l’enquêteur';

export const ACCUEIL = {
  surtitre: 'Simulation didactique · Données fictives',
  titre: TITRE_SITE,
  sousTitre: 'Ce que MIrAI Compte Rendu nous a appris, et ce que cela change pour l’enquêteur.',
  texte:
    'Rédiger un compte rendu de réunion et rédiger un procès-verbal d’audition reposent sur le même geste : transformer une parole en un écrit fidèle, traçable et validé par un agent. Theodo a construit MIrAI Compte Rendu au sein du ministère de l’Intérieur, sur son infrastructure souveraine.',
  chiffreTexte: 'De 4 % à 40 % des 50 000 agents cibles l’utilisent chaque mois.',
  pastilles: 'Une pastille, mille agents.',
  bouton: 'Commencer la visite (3 minutes)',
};

export interface Enseignement {
  n: 1 | 2 | 3 | 4;
  titre: string;
  mcr: string;
  porteeTitre: string;
  portee: string;
  fenetre: string;
  avant: string;
  apres: string;
}

export const ENSEIGNEMENTS: Enseignement[] = [
  {
    n: 1,
    titre: 'L’outil va à l’agent, pas l’inverse',
    mcr: 'Le premier prototype était techniquement réussi, mais peu adopté. L’usage a décollé quand MCR s’est intégré aux outils de visioconférence et au navigateur des agents.',
    porteeTitre: 'Ce que cela change pour l’enquêteur',
    portee: 'L’assistant s’ouvre dans l’acte en cours de rédaction. Pas de second écran, pas de copier-coller, pas de ressaisie de ce qui figure déjà au dossier.',
    fenetre: 'Outil de rédaction de procédure · PV d’audition complémentaire',
    avant: 'Basculez entre les deux situations.',
    // Légende « après » ajoutée : le brief n'en donne pas pour cet écran.
    apres: 'Dans l’acte, l’identité, la date et le lieu sont repris du dossier. Plus aucune ressaisie.',
  },
  {
    n: 2,
    titre: 'La première utilisation décide de tout',
    mcr: 'L’outil était connu et essayé, mais peu d’agents y revenaient. La mesure a montré que le frein se situait à la première utilisation, pas dans la notoriété. Nous avons travaillé cette première expérience plutôt que la communication.',
    porteeTitre: 'Ce que cela change pour l’enquêteur',
    portee: 'Dès la première audition, l’assistant doit rendre un service visible en quelques secondes, sans formation préalable.',
    fenetre: 'Outil de rédaction de procédure · PV d’audition complémentaire',
    avant: 'Demandez un premier jet.',
    apres: 'Un texte exploitable en quelques secondes, que l’enquêteur garde, modifie ou écarte.',
  },
  {
    n: 3,
    titre: 'L’IA propose, l’agent décide et signe',
    mcr: 'Un compte rendu n’a de valeur que si son auteur peut s’y fier et l’assumer. L’agent relit, corrige et valide chaque compte rendu.',
    porteeTitre: 'Ce que cela change pour l’enquêteur',
    portee: 'Le procès-verbal reste l’acte de l’enquêteur. Chaque phrase proposée renvoie à sa source. Quand deux sources divergent, l’assistant le signale et ne tranche pas.',
    fenetre: 'Outil de rédaction de procédure · PV d’audition complémentaire',
    avant: 'Deux sources se contredisent. À vous de trancher.',
    apres: 'La décision et sa source restent attachées à la phrase.',
  },
  {
    n: 4,
    titre: 'On mesure pour savoir où agir',
    mcr: 'C’est la mesure qui a localisé le frein à la première utilisation. Sans elle, nous aurions investi dans la communication, sans effet.',
    porteeTitre: 'Ce que cela change pour la Police nationale',
    portee: 'Dès le premier mois, nous suivons le parcours d’usage de l’assistant étape par étape, et nous concentrons l’effort là où il se rompt.',
    fenetre: 'Suivi d’usage de l’assistant',
    avant: 'Repérez l’étape où l’usage se rompt.',
    // Légende « après » ajoutée : le brief n'en donne pas pour cet écran.
    apres: 'La mesure désigne l’étape à retravailler.',
  },
];

export const ENTONNOIR = [
  { libelle: 'Enquêteurs équipés', valeur: 100 },
  { libelle: 'Ont ouvert l’assistant', valeur: 72 },
  { libelle: 'Ont gardé un premier jet', valeur: 31 },
  { libelle: 'L’utilisent chaque semaine', valeur: 24 },
];
export const MESSAGE_RUPTURE =
  'Le parcours se rompt entre l’ouverture et le premier jet gardé. Décision : retravailler la première proposition, pas relancer une campagne d’information.';

export const CLOTURE = {
  titre: 'Trois minutes, quatre enseignements',
  blocTitre: 'Nos premières semaines à la Police nationale',
  engagements: [
    'Observer des auditions avec les enquêteurs, en commissariat.',
    'Livrer une première version dans l’outil de rédaction existant, sur l’infrastructure du ministère.',
    'Mesurer l’usage dès la première semaine et ajuster.',
  ],
  bouton: 'Revoir la visite',
};

export const BANDEAU = 'Simulation, données fictives. Ce site n’est pas un service de l’État.';
export const BANDEAU_THEODO = 'Une visite proposée par Theodo';
// Légende de clôture : ajoutée, le brief n'en prévoit pas pour l'écran 5.
export const LEGENDE_CLOTURE = 'La ligne de signature reste vide : l’enquêteur signe, pas l’outil.';
export const MOTS_JET = PREMIER_JET.split(' ');
/** Durée nominale du premier jet, affichée quand le mouvement est réduit ou pour les captures. */
export const DUREE_JET_MS = 1800;
export const ENTONNOIR_LEGENDE = 'Une feuille, un enquêteur.';
