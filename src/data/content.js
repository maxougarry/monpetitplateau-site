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
  'Scan de code-barres en rafale & ajout rapide dès l’arrivée',
  'Collection illimitée, coups de cœur et liste d’envies secrète',
  'Partage entre amis, « On joue à quoi ? » et soirées avec vote',
  'Suivi des prêts, historique des parties, face-à-face et mode sombre',
  'Collection partagée à 2 (en couple ou en coloc)',
];

export const DELUXE_PERKS = [
  {
    title: 'Partie en direct',
    detail: 'Scores, chrono et tirage partagés en temps réel autour de la table, même avec des invités sans l’app.',
  },
  {
    title: 'Partagé en famille (jusqu’à 10)',
    detail: 'Un seul abonnement débloque toute l’Édition Deluxe (parties en direct, couleurs, stats, étagères…) pour toute ta collection partagée.',
  },
  {
    title: 'Stats avancées',
    detail: 'Séries de semaines, jours de jeu favoris et bilan année contre année.',
  },
  {
    title: 'Étagères perso',
    detail: 'Classe tes boîtes comme chez toi : « Apéro », « Enfants », « À vendre »…',
  },
  {
    title: 'Valeur & coût par partie',
    detail: 'Note le prix payé (visible uniquement par toi) et suis la valeur de ta ludothèque.',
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
    version: '1.1',
    tag: 'Nouveau',
    title: 'Édition Deluxe & partie en direct',
    summary:
      'Suivez vos scores et le chrono en temps réel sur chaque téléphone autour de la table, rangez vos boîtes par étagères perso et suivez la valeur de votre collection.',
  },
  {
    version: '1.1',
    tag: 'Collection',
    title: 'Ajout rapide dès l’arrivée',
    summary:
      'Coche en quelques secondes les classiques que tu as déjà ou ceux de l’ami qui t’a invité, avant même ton premier scan.',
  },
  {
    version: '1.0',
    tag: 'Partage',
    title: 'Collection partagée & soirées avec vote',
    summary:
      'Réunis tes boîtes avec celles de ton foyer, propose une date et laisse le groupe voter pour le jeu de la soirée.',
  },
];
