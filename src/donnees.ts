// Toutes les données fictives et tous les textes affichés. Source : docs/plainte-au-parquet.md.
// Les textes qui révèlent les réponses de Camille Moreau sont masqués dans secret.ts.

export const TITRE_SITE = 'De la plainte au parquet';
export const EDITEUR = 'LRPPN · Simulation';

// ---- Les onze étapes : numéro affiché, identifiant d'adresse stable, partie ----
export const ETAPES = [
  { id: 'plainte', nom: 'La plainte de Camille' },
  { id: 'preremplissage', nom: 'Les informations administratives' },
  { id: 'comparaison', nom: 'Les deux déclarations' },
  { id: 'question', nom: 'La chronologie du vol' },
  { id: 'facture', nom: 'La facture du vélo' },
  { id: 'redaction', nom: 'La rédaction du PV' },
  { id: 'relecture', nom: 'La relecture' },
  { id: 'pieces', nom: 'Les pièces du dossier' },
  { id: 'synthese', nom: 'La synthèse' },
  { id: 'parquet', nom: 'La transmission au parquet' },
  { id: 'bilan', nom: 'Le bilan' },
] as const;
export const NB_ETAPES = ETAPES.length;
export const PARTIES = [
  { nom: 'Préparer et conduire l’audition', de: 0, a: 4 },
  { nom: 'Rédiger et vérifier le PV', de: 5, a: 7 },
  { nom: 'Préparer la transmission au parquet', de: 8, a: 10 },
];
/** Anciennes adresses déjà partagées : elles mènent vers l'étape correspondante du nouveau parcours. */
export const ANCIENNES_ADRESSES: Record<string, number> = { 'ecran-0': 0, 'ecran-1': 1, 'ecran-2': 3, 'ecran-3': 3, 'ecran-4': 5, 'ecran-5': 10 };

// ---- Le dossier fictif ----
export const DOSSIER = { reference: 'DEMO-017', acte: 'PV d’audition complémentaire', service: 'Service enquêteur · Commissariat de démonstration' };
export const PLAINTE = {
  identite: 'Camille Moreau, victime',
  date: '17 juin',
  lieu: 'Place des Tilleuls',
  declaration: 'Vol de mon vélo vers 18 h 30. J’estime mon préjudice à 950 €.',
  horaire: 'Vol de mon vélo vers 18 h 30.',
  prejudice: 'J’estime mon préjudice à 950 €.',
};
export const NOTES = 'Je suis sortie du travail à 19 h, le vélo n’était plus là.';
export const FACTURE = {
  titre: 'Facture',
  reference: 'FAC-DEMO-042',
  vendeur: 'Cycles de démonstration',
  fictif: 'Document fictif',
  champs: [
    { cle: 'date', label: 'Date d’achat', valeur: '12 mars 2024' },
    { cle: 'modele', label: 'Vélo', valeur: 'Horizon Urban 500' },
    { cle: 'couleur', label: 'Couleur', valeur: 'Bleu nuit' },
    { cle: 'serie', label: 'Numéro de série', valeur: 'VH2024-008721' },
    { cle: 'prix', label: 'Prix du vélo', valeur: '890 €' },
  ],
};

// ---- Cadre commun ----
export const NAV = { nom: 'Parcourir la démonstration', retour: 'Retour', retourAccessible: 'Revenir à l’étape précédente' };
export const LIENS = { mcr: 'Le lien avec MIrAI Compte Rendu', fonctionnement: 'Comprendre le fonctionnement', benefices: 'Quels bénéfices pour le policier et la victime ?' };
export const LIBELLES = {
  repriseDossier: 'Repris du dossier',
  reprisePlainte: 'Repris de la plainte',
  propositionIA: 'Proposition de l’IA · À relire',
  modifie: 'Modifié par l’enquêteur',
  ia: 'Analyse de l’IA',
  fictif: 'Personnage fictif',
};

// ---- La feuille du PV ----
export const FEUILLE = {
  titre: 'PV d’audition complémentaire',
  nomAccessible: 'Procès-verbal d’audition complémentaire, brouillon',
  champs: [
    { label: 'Référence', valeur: DOSSIER.reference, origine: 'dossier' },
    { label: 'Service', valeur: 'Commissariat de démonstration', origine: 'dossier' },
    { label: 'Victime', valeur: 'Camille Moreau', origine: 'plainte' },
    { label: 'Faits', valeur: '17 juin · Place des Tilleuls', origine: 'plainte' },
  ] as { label: string; valeur: string; origine: 'dossier' | 'plainte' }[],
  aRenseigner: 'À renseigner',
  rubrique: 'Circonstances',
  rubriqueVide: 'À rédiger',
  description: 'Description du vélo',
  descriptionSource: 'Lien avec la facture FAC-DEMO-042',
  mentionBas: 'Brouillon à relire avant signature',
  signature: 'Signature de l’enquêteur',
};

type Segment = { t: string; fort?: boolean };

// ---- 1. La plainte ----
export const E1 = {
  titre: 'De la plainte au parquet',
  texte: [
    [{ t: 'Vous recevez ' }, { t: 'Camille Moreau', fort: true }, { t: ', un personnage fictif. Elle a déposé plainte en ligne pour ' }, { t: 'le vol de son vélo', fort: true }, { t: '.' }],
    [{ t: 'Vous allez préciser les circonstances du vol avec elle, rédiger un passage du procès-verbal et suivre le dossier jusqu’au parquet.' }],
  ] as Segment[][],
  feuilleTitre: 'Plainte en ligne · Extrait',
  sousExtrait: 'Camille Moreau · 17 juin · Place des Tilleuls',
  action: 'Ouvrir le dossier',
};

// ---- 2. Préremplissage ----
export const E2 = {
  titre: 'Retrouver les informations déjà saisies',
  texte: ['Le nom de Camille, la date et le lieu figurent déjà dans sa plainte. Le logiciel peut les reprendre dans le procès-verbal avec les références du dossier.'],
  fichePlainte: 'Plainte en ligne · Déjà versée au dossier',
  ficheDossier: 'Dossier de procédure · LRPPN',
  exemple: 'Exemple de reprise de données. Le détail des champs reste à confirmer avec les équipes métier.',
  action: 'Préremplir le PV',
  annonce: 'Les champs du PV sont renseignés à partir de la plainte et du dossier.',
};

// ---- 3. Comparaison ----
export const E3 = {
  titre: 'Comparer la plainte et les notes d’audition',
  texte: ['Dans sa plainte, Camille situe le vol vers 18 h 30. Pendant l’audition, elle évoque 19 h. Demandez à l’IA de comparer les deux extraits pour repérer ce qu’il reste à préciser.'],
  action: 'Comparer les extraits avec l’IA',
  annonce: 'L’IA a comparé les deux extraits et suggère une question.',
};

// ---- 4. Question et réponse ----
export const E4 = {
  titre: 'L’IA vous suggère une question',
  texte: ['L’IA distingue l’heure estimée du vol et celle du constat. Camille n’a pas encore précisé quand elle a vu son vélo pour la dernière fois.'],
  legendeA1: 'Heure estimée du vol',
  legendeA2: 'Heure du constat',
  questionTitre: 'Question suggérée par l’IA',
  question: 'Quand avez-vous vu votre vélo pour la dernière fois ?',
  action: 'Poser la question à Camille',
  titre2: 'Camille précise la chronologie',
  reponseTitre: 'Réponse de Camille Moreau',
  facture: 'Camille vous présente aussi la facture de son vélo.',
  action2: 'Examiner la facture',
};

// ---- 5. La facture ----
export const E5 = {
  titre: 'L’IA rapproche la facture et la plainte',
  texte: ['Camille a déclaré un préjudice de 950 €. Vous allez vérifier ce que couvre la facture qu’elle vous présente.'],
  action: 'Lire la facture avec l’IA',
  extraitesTitre: 'Valeurs extraites par l’IA',
  consultee: 'Facture consultée, pas encore jointe au dossier.',
  analyse: 'La facture indique un prix d’achat de 890 € pour le vélo. Camille estime son préjudice à 950 €. Les deux montants couvrent-ils les mêmes biens ?',
  questionTitre: 'Question suggérée par l’IA',
  question: 'Que comprend votre estimation de 950 € ?',
  action2: 'Demander cette précision à Camille',
  reponseTitre: 'Réponse de Camille Moreau',
  action3: 'Demander un brouillon à l’IA',
  annonceLue: 'L’IA a extrait le modèle, le numéro de série et le prix de la facture.',
};

// ---- 6. La rédaction ----
export const E6 = {
  titre: 'L’IA prépare un passage du procès-verbal',
  texte: ['L’IA reprend les réponses de Camille et les informations de la facture. Elle présente les faits dans l’ordre et distingue les montants selon leur origine.'],
  action: 'Vérifier le texte avec les sources',
};

// ---- 7. La relecture ----
export const E7 = {
  titre: 'Vous choisissez le texte du PV',
  texte: ['Vérifiez d’abord ce que Camille a vu à 18 h 30. Assurez-vous ensuite que le prix du vélo et le montant qu’elle déclare sont correctement attribués.'],
  groupeHoraires: 'Horaires',
  groupeMontants: 'Montants',
  modifier: 'Modifier le texte',
  reprendre: 'Reprendre la proposition d’origine',
  champ: 'Passage à ajouter au PV',
  vide: 'Le passage est vide. Saisissez un texte pour l’ajouter au PV.',
  libre: 'Une correction libre n’est pas vérifiée automatiquement par l’application.',
  action: 'Ajouter ce passage au PV',
  remplacer: 'Remplacer le passage du PV',
  dejaInsere: 'Le PV contient déjà un passage. Le bouton le remplace par ce texte.',
  annonce: 'Les sources sont affichées à côté du passage. Chaque valeur porte un repère numéroté.',
  annonceInsere: 'Passage ajouté au procès-verbal.',
  repereAccessible: (n: number, source: string) => `repère ${n} : ${source}`,
};

// ---- 8. Les pièces ----
export const E8 = {
  titre: 'Vérifier les pièces du dossier',
  texte: ['L’assistant compare les documents mentionnés dans le PV avec les pièces jointes au dossier. Vous pouvez ainsi repérer un justificatif qui reste à rattacher.'],
  dossierTitre: `Dossier ${DOSSIER.reference}`,
  jointes: 'Pièces jointes',
  enCours: 'En cours',
  plainte: ['Plainte initiale', 'Présente'],
  pv: ['PV d’audition complémentaire', 'Brouillon à relire'],
  factureAJoindre: ['Facture FAC-DEMO-042', 'Consultée, à joindre'],
  factureJointe: ['Facture FAC-DEMO-042', 'Jointe au dossier'],
  signature: ['Signature du PV', 'En attente'],
  messageMention: 'Le PV mentionne la facture du vélo. Vous l’avez consultée, mais elle ne figure pas encore parmi les pièces jointes.',
  messageSansMention: 'La facture présentée par Camille est disponible. Vous pouvez la joindre au dossier.',
  jointe: 'Facture jointe au dossier DEMO-017',
  action: 'Rattacher la facture',
  action2: 'Préparer une synthèse avec l’IA',
};

// ---- 9. La synthèse ----
export const E9 = {
  titre: 'Préparer une synthèse pour le parquet',
  texte: ['L’IA rassemble les éléments de plusieurs pièces dans une synthèse courte. Vous pouvez retrouver chaque information dans le dossier et corriger le texte avant de le retenir.'],
  projet: 'Projet de synthèse · À relire',
  aide: 'Aide proposée pour la démonstration, distincte du PV.',
  rubriques: [
    { cle: 'faits', label: 'Faits déclarés', valeur: 'Vol d’un vélo le 17 juin, place des Tilleuls', source: 'Plainte' },
    { cle: 'chronologie', label: 'Chronologie', valeur: '', source: 'Audition' },
    { cle: 'velo', label: 'Vélo', valeur: 'Horizon Urban 500, bleu nuit, série VH2024-008721', source: 'Facture' },
    { cle: 'prejudice', label: 'Préjudice déclaré', valeur: '', source: 'Déclarations de Camille' },
    { cle: 'prix', label: 'Prix d’achat du vélo', valeur: '890 €', source: 'Facture FAC-DEMO-042' },
  ],
  voirSource: (s: string) => `Voir la source : ${s}`,
  ecartPv: 'Votre passage du PV diffère de la proposition de l’IA. La synthèse reprend les sources d’origine. Vérifiez les différences avant de la retenir.',
  aRevoir: 'Le passage du PV a changé depuis que vous avez retenu la synthèse. Relisez-la avant de la retenir de nouveau.',
  modifier: 'Modifier la synthèse',
  reprendre: 'Reprendre la synthèse proposée',
  champ: 'Synthèse à retenir',
  vide: 'La synthèse est vide. Saisissez un texte pour la retenir.',
  action: 'Retenir cette synthèse',
  retenue: 'Synthèse retenue comme document de travail. Elle ne modifie pas le PV.',
  annonce: 'Synthèse retenue.',
};

// ---- 10. Le parquet ----
export const E10 = {
  titre: 'Du service enquêteur au parquet',
  texte: ['La procédure pénale numérique (PPN) organise les échanges dématérialisés entre les services d’enquête et la Justice. Vous allez suivre le dossier de Camille jusqu’à sa réception au parquet.'],
  hypothese: 'Pour la suite de cette simulation, supposons que les actes aient été relus et signés dans les outils métier.',
  zones: [
    { titre: 'Police nationale', detail: 'Dossier de procédure dans LRPPN' },
    { titre: 'Échange numérique', detail: 'Communication pénale numérique (CPN)' },
    { titre: 'Ministère de la Justice', detail: 'Réception au parquet' },
  ],
  pieces: ['Plainte initiale', 'PV d’audition complémentaire', 'Facture FAC-DEMO-042'],
  reception: 'Réception simulée au parquet · 3 pièces',
  action: 'Simuler la transmission au parquet',
  action2: 'Voir le bilan',
  annonce: 'Réception simulée au parquet : 3 pièces.',
};

// ---- 11. Le bilan ----
export const E11 = {
  titre: 'Plus de temps pour écouter la victime',
  texte: [
    'Deux questions ont permis de préciser quand Camille avait vu son vélo pour la dernière fois et ce que couvrait son estimation de 950 €.',
    'Le temps gagné sur la rédaction pourrait permettre au policier de mieux écouter la victime, de la rassurer et de lui expliquer la suite de la procédure.',
  ],
  quiTitre: 'Qui a fait quoi ?',
  logiciel: ['Le logiciel', 'a repris les informations de la plainte et du dossier.'],
  ia: ['L’IA simulée', 'a rapproché les déclarations, proposé deux questions, extrait des informations de la facture et préparé les textes.'],
  services: ['Les services de police et de justice', 'assurent la suite de la procédure dans leurs outils.'],
  vous: 'Vous',
  action: 'Recommencer la démonstration',
  exemple: 'Exemple de parcours',
};

// ---- Volets ----
export const VOLET = { fermer: 'Fermer' };
export const MCR = {
  titre: 'Le lien avec MIrAI Compte Rendu',
  paragraphes: [
    'Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Le service transcrit une réunion et prépare un compte rendu que l’agent relit et corrige.',
    'La visite reprend ce principe à deux moments : l’IA propose un passage du PV, puis une synthèse pour le parquet. Dans les deux cas, l’enquêteur relit, retrouve les sources et choisit le texte.',
  ],
  usageTitre: 'Usage de MIrAI Compte Rendu',
  usage: 'Après son intégration à la visioconférence, l’usage mensuel est passé de 4 % à 40 % des 50 000 agents visés.',
};
export const FONCTIONNEMENT = {
  titre: 'Comprendre le fonctionnement',
  avertissement: 'Cette simulation utilise des réponses, des documents et des propositions préécrits. Aucun logiciel du ministère n’est connecté.',
  groupes: [
    {
      titre: 'Reprise de données',
      elements: [
        { nom: 'Plainte et dossier', texte: 'Le nom, la date, le lieu et les références proviendraient de la plainte et du dossier de procédure. Cette reprise relève de l’intégration entre logiciels, sans IA.' },
        { nom: 'LRPPN, puis XPN', texte: 'L’assistant serait intégré à l’éditeur de procédure actuel, LRPPN, puis à son successeur, XPN. Ici, l’éditeur est représenté de façon simplifiée.' },
      ],
    },
    {
      titre: 'Analyse simulée',
      elements: [
        { nom: 'Notes et transcription', texte: 'Le parcours fonctionne avec les notes d’audition. Une transcription pourrait aussi servir de source si son usage était autorisé.' },
        { nom: 'Pièces', texte: 'L’IA lit une pièce et en extrait des valeurs que l’enquêteur vérifie. Lire une pièce et la joindre au dossier restent deux actions distinctes.' },
      ],
    },
    {
      titre: 'Circuit de transmission',
      elements: [
        { nom: 'PPN et CPN', texte: 'La procédure pénale numérique organise les échanges entre les services d’enquête et la Justice. La transmission suit le circuit métier : l’IA ne signe rien et ne transmet rien.' },
        { nom: 'Cassiopée', texte: 'Cassiopée fait partie des outils de gestion des affaires pénales côté Justice. La simulation ne représente aucune alimentation directe de Cassiopée par LRPPN ou par l’IA.' },
      ],
    },
  ],
};
export const BENEFICES = {
  titre: 'Pendant et après l’audition',
  paragraphes: [
    'Pendant l’audition, le policier doit écouter la victime tout en prenant des notes. Une aide à la rédaction peut lui permettre de moins interrompre l’échange pour saisir le récit.',
    'Dans le cas de Camille, deux questions ont permis de préciser les faits. En limitant les ressaisies et la recherche de pièces, l’enquêteur pourrait consacrer davantage de temps à l’échange, répondre à ses questions et lui expliquer la suite de la procédure.',
  ],
};
