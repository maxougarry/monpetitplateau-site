/**
 * Liste des pages de contenu, dans l'ordre des menus. Ajouter une page : créer src/pages/<slug>.js
 * (voir src/seo/pages.js pour le format) et l'importer ici. Elle est servie à /<slug>/ et entre au sitemap.
 */
import collection from './application-collection-jeux-de-societe.js';
import choisir from './quel-jeu-de-societe-choisir.js';
import soiree from './organiser-une-soiree-jeux.js';
import prets from './preter-ses-jeux-de-societe.js';
import presse from './presse.js';

export const PAGES = [collection, choisir, soiree, prets, presse];
