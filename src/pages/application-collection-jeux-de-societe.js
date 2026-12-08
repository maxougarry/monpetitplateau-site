export default {
  slug: 'application-collection-jeux-de-societe',
  type: 'guide',
  menu: 'Gérer sa collection de jeux',
  title: 'Application pour gérer sa collection de jeux de société · Mon Petit Plateau',
  description:
    'Lister ses jeux de société sans y passer la soirée : scan du code-barres, fiches complètes, partage avec les amis et suivi des prêts. Le guide pour tenir sa ludothèque à jour.',
  h1: 'Gérer sa collection de jeux de société avec une application',
  chapo:
    'Une ludothèque qui grandit finit toujours par poser les mêmes questions : qu’est-ce qu’on a déjà, à qui a-t-on prêté ce jeu, et lequel sortir ce soir ? Une application bien pensée y répond en quelques secondes, à condition de ne pas transformer l’inventaire en corvée.',
  published: '2026-12-04',
  updated: '2026-12-04',
  body: `
<h2>Pourquoi lister ses jeux de société</h2>
<p>Tant qu’on a une étagère, on s’en souvient. À partir de trente ou quarante boîtes, la mémoire flanche : on rachète un jeu qu’on possédait déjà, on oublie celui qui dort au fond du placard, on ne sait plus qui a emprunté l’extension. Une liste à jour sert à trois choses :</p>
<ul>
  <li><strong>Choisir plus vite</strong> : savoir d’un coup d’œil quels jeux conviennent à quatre joueurs pour une heure de partie.</li>
  <li><strong>Prêter sans perdre</strong> : garder la trace de chaque boîte qui sort de la maison.</li>
  <li><strong>Partager</strong> : laisser ses amis voir ce qu’on possède, pour qu’ils sachent quoi apporter ou quoi emprunter.</li>
</ul>

<h2>Ajouter ses jeux sans y passer la soirée</h2>
<p>C’est là que la plupart des tableurs et des carnets abandonnent : recopier titre, nombre de joueurs et durée pour chaque boîte décourage avant la vingtième. Avec Mon Petit Plateau, l’ajout est pensé pour aller vite :</p>
<ol>
  <li><strong>Le scan du code-barres.</strong> On vise le code au dos de la boîte avec l’appareil photo du téléphone, et le jeu rejoint la collection avec sa fiche complète.</li>
  <li><strong>Le scan en rafale.</strong> Le mode « Plusieurs jeux » enchaîne les boîtes sans repasser par un menu : une étagère entière se range en quelques minutes.</li>
  <li><strong>La recherche par nom</strong>, pour les jeux sans code-barres, les vieilles éditions ou les boîtes rangées trop haut.</li>
  <li><strong>Les classiques à cocher</strong> dès l’inscription : les jeux les plus répandus s’ajoutent d’un geste, avant même le premier scan.</li>
</ol>
<p>Si un jeu reste introuvable, on peut le proposer avec une photo de sa boîte pour qu’il rejoigne le catalogue.</p>

<h2>Ce que contient la fiche de chaque jeu</h2>
<p>Chaque jeu ajouté arrive avec les informations utiles pour décider à quoi jouer :</p>
<table>
  <thead><tr><th>Information</th><th>À quoi elle sert</th></tr></thead>
  <tbody>
    <tr><td>Nombre de joueurs</td><td>Savoir si le jeu tient la route à 2 comme à 6</td></tr>
    <tr><td>Durée</td><td>Distinguer le jeu d’apéro de la partie de l’après-midi</td></tr>
    <tr><td>Complexité</td><td>Éviter de sortir un jeu expert devant des débutants</td></tr>
    <tr><td>Genres et mécaniques</td><td>Coopératif, placement d’ouvriers, ambiance, déduction…</td></tr>
    <tr><td>Livret de règles</td><td>Photos ou PDF ajoutés par les joueurs, toujours sous la main</td></tr>
  </tbody>
</table>
<p>Les informations des jeux viennent de BoardGameGeek, la grande base de données mondiale des jeux de société.</p>

<h2>Partager sa ludothèque avec ses amis</h2>
<p>Une collection prend tout son intérêt quand les amis la voient aussi. Dans Mon Petit Plateau, on ajoute ses amis par pseudo, par lien d’invitation ou en scannant leur QR code. Ensuite :</p>
<ul>
  <li>la fiche de chaque jeu indique <strong>lesquels de tes amis l’ont</strong> : pratique pour essayer avant d’acheter ;</li>
  <li>on peut <strong>demander à emprunter</strong> un jeu directement depuis la collection d’un ami ;</li>
  <li>l’écran <strong>« On joue à quoi ? »</strong> cherche dans ta collection et dans celles de tes amis, selon qui est là et le temps disponible ;</li>
  <li>la <strong>liste d’envies</strong> permet d’offrir sans doublon : un ami réserve le jeu, les autres le voient, toi non.</li>
</ul>
<p>En couple ou en colocation, deux personnes peuvent aussi réunir leurs boîtes dans une seule collection partagée.</p>

<div class="encart">
  <p><strong>Et la vie privée ?</strong> Tu choisis qui voit ta collection : avec un profil ouvert, les autres joueurs peuvent la consulter ; avec un profil privé, seuls tes amis acceptés la voient. Pas de publicité, pas de revente de données.</p>
</div>

<h2>Ce qui est gratuit</h2>
<p>Le scan, la collection sans limite de boîtes, les amis, les prêts, les soirées jeux et l’historique des parties sont gratuits, sans publicité. L’Édition Deluxe, facultative, ajoute la partie en direct, des statistiques avancées, des étagères perso et des couleurs exclusives : elle n’enlève rien à la version gratuite.</p>
`,
  faq: [
    {
      q: 'Faut-il saisir ses jeux à la main ?',
      a: 'Non. Le plus rapide est de scanner le code-barres au dos de chaque boîte avec le téléphone : la fiche du jeu se remplit seule. La recherche par nom sert pour les boîtes sans code-barres.',
    },
    {
      q: 'Combien de jeux peut-on ajouter ?',
      a: 'Autant que tu veux : la collection n’a pas de limite de boîtes, y compris dans la version gratuite.',
    },
    {
      q: 'Mes amis doivent-ils avoir l’application pour voir ma collection ?',
      a: 'Pour parcourir ta collection et t’emprunter des jeux, oui : ils l’installent gratuitement et t’ajoutent en ami. En revanche, tu peux noter un prêt à quelqu’un qui n’a pas l’application.',
    },
  ],
};
