/**
 * Contenu éditorial évolutif de Mon Petit Plateau.
 * Modifier ce fichier (et src/data/features.js pour les 8 cases du plateau)
 * suffit pour garder le site à jour à chaque nouvelle version de l'app.
 */

export const DELUXE_COLORS = [
  { key: 'violet', label: 'Violet (par défaut)', hex: '#6A4FE0', rimHex: '#4A379C', isDefault: true },
  { key: 'indigo', label: 'Indigo', hex: '#5662CA' },
  { key: 'grenat', label: 'Grenat', hex: '#C33852' },
  { key: 'ocre', label: 'Ocre', hex: '#926300' },
  { key: 'sapin', label: 'Sapin', hex: '#1F7A5C' },
  { key: 'ardoise', label: 'Ardoise', hex: '#5F6C83' },
  { key: 'cacao', label: 'Cacao', hex: '#965F40' },
];

export const FREE_PERKS = [
  'Scan de code-barres en rafale, ajout rapide dès l’arrivée & proposition de jeu manquant',
  'Collection illimitée, coups de cœur et liste d’envies secrète',
  'Partage entre amis, « On joue à quoi ? » et soirées avec vote',
  'Suivi des prêts, historique des parties, face-à-face et mode sombre',
  'Collection partagée à 2 (en couple ou en coloc)',
];

export const DELUXE_PERKS = [
  {
    title: 'Assistant règles IA',
    badge: 'Nouveau',
    featured: true,
    detail:
      'Un doute en pleine partie ? Importe le livret de règles (PDF ou photos) et pose ta question à l’écrit, au micro ou avec une photo du plateau : l’app tranche sans quitter la table.',
    chips: ['Au micro', 'Photo du plateau', 'Livret PDF / photos'],
  },
  {
    title: 'Partie en direct',
    detail: 'Scores, chrono et tirage partagés en temps réel autour de la table, même avec des invités sans l’app.',
  },
  {
    title: 'Partagé en famille (jusqu’à 10)',
    detail: 'Un seul abonnement débloque toute l’Édition Deluxe (assistant IA, parties en direct, couleurs, stats, étagères…) pour toute ta collection partagée.',
  },
  {
    title: 'Stats avancées',
    detail: 'Séries de semaines, jours de jeu favoris et bilan année contre année.',
  },
  {
    title: 'Étagères perso',
    detail: 'Classe tes boîtes comme chez toi (« Apéro », « Enfants », « À vendre »…) dès le scan.',
  },
  {
    title: 'Valeur & coût par partie',
    detail: 'Note le prix payé (visible uniquement par toi) et suis la valeur de ta ludothèque et ton coût par partie.',
  },
  {
    title: '6 couleurs exclusives & badge Deluxe',
    detail: 'Habille ton pion, ton badge et toute ton app, avec accès aux nouveautés en avant-première.',
  },
];

export const DELUXE_PLANS = [
  {
    id: 'monthly',
    label: 'Mensuel',
    price: '2,99 €',
    unit: '/ mois',
    note: 'Sans engagement',
    featured: false,
  },
  {
    id: 'annual',
    label: 'Annuel',
    price: '24,99 €',
    unit: '/ an',
    note: 'Soit 2,08 €/mois · −30 %',
    featured: true,
  },
  {
    id: 'lifetime',
    label: 'À vie',
    price: '39,99 €',
    unit: 'une fois',
    note: 'Tout Deluxe pour toujours',
    featured: false,
  },
];

/**
 * Journal des évolutions affiché sur la page d'accueil.
 * Ajouter une nouvelle entrée en tête de liste à chaque grosse mise à jour de l'app.
 */
export const APP_UPDATES = [
  {
    version: '1.2',
    tag: 'Nouveau',
    title: 'Assistant règles IA & soirées repensées',
    summary:
      'Importe le livret d’un jeu (PDF ou photos) et pose tes questions à l’écrit, au micro ou avec une photo du plateau en partie en direct. Tu peux aussi proposer un jeu manquant et parcourir les étagères de tes amis.',
  },
  {
    version: '1.1',
    tag: 'Deluxe',
    title: 'Édition Deluxe, partie en direct & partage famille',
    summary:
      'Suis tes scores et le chrono en temps réel sur chaque téléphone autour de la table, partage un seul abonnement Deluxe jusqu’à 10 dans ton foyer et range tes boîtes par étagères perso.',
  },
  {
    version: '1.0',
    tag: 'Partage',
    title: 'Collection partagée & soirées avec vote',
    summary:
      'Réunis tes boîtes avec celles de ton foyer, coche tes classiques dès l’arrivée, propose une date et laisse le groupe voter pour le jeu de la soirée.',
  },
];
