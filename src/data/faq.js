/**
 * Questions fréquentes, affichées sur la page d'accueil ET reprises telles quelles dans les données
 * structurées (FAQPage) que lisent Google et les moteurs de réponse (ChatGPT, Perplexity, Gemini…).
 *
 * Règles :
 * - une réponse = une phrase d'ouverture qui répond seule à la question (c'est elle que les IA citent),
 *   puis le détail ;
 * - ne décrire que ce qui est disponible dans la version publiée sur les stores ;
 * - texte brut uniquement (pas de HTML) : il est échappé à l'affichage et dans le JSON-LD.
 */
export const FAQ = [
  {
    q: 'Qu’est-ce que Mon Petit Plateau ?',
    a: 'Mon Petit Plateau est une application mobile gratuite, pour iPhone et Android, qui sert à lister sa collection de jeux de société et à la partager avec ses amis. On ajoute ses boîtes en scannant leur code-barres, on voit les collections de ses amis, on suit ses prêts et on choisit en quelques secondes à quoi jouer ce soir.',
  },
  {
    q: 'Comment ajouter mes jeux de société dans l’application ?',
    a: 'Il suffit de scanner le code-barres au dos de la boîte avec l’appareil photo du téléphone : le jeu rejoint ta collection avec son nombre de joueurs, sa durée et sa complexité. Pour ranger toute une étagère, le mode « Plusieurs jeux » enchaîne les scans. Sans code-barres, tu cherches le jeu par son nom, à l’inscription tu peux cocher d’un coup les classiques que tu possèdes déjà, et si un jeu manque au catalogue tu peux le proposer avec une photo de la boîte.',
  },
  {
    q: 'Mon Petit Plateau est-il gratuit ?',
    a: 'Oui : le scan, la collection sans limite de boîtes, les amis, les prêts, les soirées jeux et l’historique des parties sont gratuits, pour toujours et sans publicité. L’Édition Deluxe, en option (2,99 € par mois, 24,99 € par an avec 14 jours d’essai gratuit, ou 39,99 € à vie), ajoute l’arbitre de règles, la partie en direct, les ludothèques partagées (asso, club, entreprise), le partage familial jusqu’à 10, des statistiques avancées, des étagères perso et des couleurs exclusives.',
  },
  {
    q: 'Comment fonctionne l’arbitre de règles pendant une partie ?',
    a: 'Avec l’Édition Deluxe, tu importes le livret de règles d’un jeu (en PDF ou en photo) puis tu poses tes questions à l’écrit, à voix haute ou avec une photo du plateau directement dans une partie en direct. L’arbitre répond en s’appuyant sur le livret et en citant la page pour trancher sans quitter la table, et l’audio est effacé aussitôt après la réponse.',
  },
  {
    q: 'Comment choisir à quoi jouer ce soir ?',
    a: 'L’écran « On joue à quoi ? » propose les jeux qui collent à la situation : tu indiques qui est là, le temps dont vous disposez et la difficulté souhaitée, et l’app te suggère trois idées ou tire une boîte au sort, dans ta collection comme dans celles de tes amis.',
  },
  {
    q: 'Comment savoir quel ami possède un jeu ?',
    a: 'Ajoute tes amis par pseudo, par lien d’invitation ou en scannant leur QR code : la fiche de chaque jeu indique alors lesquels de tes amis l’ont dans leur collection, et tu peux parcourir leurs étagères pour trouver le jeu à tester.',
  },
  {
    q: 'Peut-on prêter un jeu à quelqu’un qui n’a pas l’application ?',
    a: 'Oui. Tu notes le nom de l’emprunteur, même sans compte, et une date de retour : l’app garde la liste de qui a quoi, et tu marques le jeu comme rendu quand il revient. Entre amis inscrits, on peut aussi demander à emprunter un jeu directement depuis la collection de l’autre.',
  },
  {
    q: 'Peut-on partager une collection en couple ou en famille ?',
    a: 'Oui : deux personnes peuvent réunir leurs boîtes dans une seule collection partagée, gratuitement. Avec l’Édition Deluxe, la collection partagée accueille jusqu’à 10 personnes, qui profitent toutes de l’abonnement.',
  },
  {
    q: 'Qui peut voir ma collection ?',
    a: 'Tu choisis. Avec un profil ouvert, les autres joueurs peuvent consulter ta collection et ta liste d’envies ; avec un profil privé, seuls tes amis acceptés la voient. Tu peux bloquer ou signaler un compte, et tes données ne sont ni revendues ni utilisées pour de la publicité.',
  },
  {
    q: 'D’où viennent les fiches des jeux ?',
    a: 'Les informations des jeux (nombre de joueurs, durée, complexité, genres et mécaniques) viennent de BoardGameGeek, la grande base de données mondiale des jeux de société. Mon Petit Plateau n’est affilié à aucun éditeur.',
  },
  {
    q: 'Sur quels téléphones fonctionne l’application ?',
    a: 'Mon Petit Plateau est disponible sur iPhone (App Store) et sur Android (Google Play), en français. On s’inscrit avec Apple, Google ou une adresse e-mail, et on peut supprimer son compte et ses données à tout moment depuis l’app.',
  },
];
