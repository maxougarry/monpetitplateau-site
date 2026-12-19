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
  'Suivi des prêts, historique des parties, livrets de règles et mode sombre',
  'Collection partagée à 2 (couple ou coloc) + 1 partie en direct offerte pour essayer',
];

export const DELUXE_PERKS = [
  {
    title: 'Arbitre de règles',
    badge: 'Nouveau',
    featured: true,
    detail:
      'Un doute en pleine partie ? Importe le livret de règles (PDF ou photos) et pose ta question à l’écrit, au micro ou avec une photo du plateau : l’arbitre tranche en citant la page du livret.',
    chips: ['Au micro', 'Photo du plateau', 'Livret PDF / photos'],
  },
  {
    title: 'Partie en direct',
    detail: 'Scores, chrono et tirage partagés en temps réel autour de la table, même avec des invités sans l’app.',
  },
  {
    title: 'Ludothèques partagées',
    badge: 'Nouveau',
    detail: 'Crée l’espace de ton association, club ou entreprise : inventaire partagé, prêts entre membres et invitation par QR.',
  },
  {
    title: 'Partagé en famille (jusqu’à 10)',
    detail: 'Un seul abonnement débloque toute l’Édition Deluxe (arbitre de règles, parties en direct, couleurs, stats, étagères…) pour toute ta collection partagée.',
  },
  {
    title: 'Stats avancées & valeur',
    detail: 'Séries de semaines, jours favoris, bilan année contre année, valeur de ta ludothèque et coût par partie.',
  },
  {
    title: 'Étagères perso',
    detail: 'Classe tes boîtes comme chez toi (« Apéro », « Enfants », « À vendre »…) dès le scan.',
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
    trialBadge: '14 jours offerts',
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
    title: 'Arbitre de règles, ludothèques & 14 jours d’essai',
    summary:
      'Importe le livret d’un jeu (PDF ou photos) et demande à l’arbitre à l’écrit, au micro ou avec une photo du plateau en partie en direct. Crée aussi la ludothèque de ton club ou asso, et essaie l’Édition Deluxe gratuitement pendant 14 jours.',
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
