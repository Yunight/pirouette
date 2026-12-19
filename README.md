# Pirouette 🦉

Des jeux pour apprendre les lettres et les nombres en **grande section de maternelle** (5 ans),
avec Pirouette la petite chouette, un atelier créatif (coloriage, puzzle, mémory…) et un monde pour
découvrir le chinois. Toutes les consignes sont dites à voix haute : l'enfant n'a pas besoin de
savoir lire.

Fait avec **Vite**, **Tailwind CSS 4** et **DaisyUI 5**, en JavaScript sans framework.

## Lancer l'appli

```bash
npm install
npm run dev       # puis ouvrir http://localhost:5173
npm test          # vérifie que tous les jeux fabriquent des questions valides
npm run build     # version prête à héberger, dans dist/
```

Le dossier `dist/` fonctionne sur n'importe quel hébergement statique (chemins relatifs).
Sur tablette, « Ajouter à l'écran d'accueil » l'ouvre en plein écran.

## Les jeux

**Les lettres et les sons**

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🔍 Trouve la lettre | Reconnaître une lettre à partir de son nom (capitales, script, puis les deux mélangées) |
| Aa Les jumelles | Associer majuscule et minuscule (b, d, p, q aux derniers niveaux) |
| 👂 Le premier son | Trouver la lettre du début d'un mot (au niveau 5, sans l'image : à l'oreille) |
| 🧩 La lettre cachée | L'ordre de l'alphabet (au niveau 5, à l'envers) |
| 👏 Tape les syllabes | Découper un mot en syllabes orales (jusqu'à « hip-po-po-ta-me ») |
| 📖 L'abécédaire | Découverte libre : nom des lettres, un mot par lettre, comptine |

**Les nombres et les formes**

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🍎 Combien ? | Dénombrer jusqu'à 20 (on peut toucher les objets pour compter) |
| 🧺 Le panier | Constituer une collection d'une quantité donnée (jusqu'à 15) |
| ⚖️ Le plus, le moins | Comparer deux collections, sans se fier à la taille ni au désordre |
| 🚂 Le train des nombres | La suite des nombres jusqu'à 50, puis à rebours |
| ➕ Les additions | Ajouter deux petites quantités, puis lire et calculer « 2 + 3 » (jusqu'à 15) |
| ➖ Les soustractions | Enlever (les objets enlevés sont barrés), puis calculer « 5 − 2 » dans sa tête |
| 📦 Les paquets | Des paquets pareils : « 3 paquets de 2 », c'est 2 + 2 + 2 (vers la multiplication) |
| 🍬 Le partage | Distribuer à 2, 3, 4 ou 5 amis pour que chacun en ait autant (vers la division) |
| 🎈 Petits problèmes | Ajouter et enlever, jusqu'à calculer « dans sa tête » |
| 🔺 Les formes | Carré, rectangle, triangle, cercle, puis losange, ovale, hexagone, même tournés |
| 🎨 Les suites logiques | Continuer un algorithme (jusqu'à AABBCC, ABCCBA) |
| 🔢 Compter jusqu'à 30 | Découverte libre de la file numérique |

**La méthode de Singapour** (du concret à l'imagé, puis aux nombres)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🔴 Le cadre à 10 | Voir une quantité d'un coup d'œil, les compléments à 10, puis jusqu'à 20 |
| 🔗 Le tout et les parties | Composer et décomposer les nombres : 7, c'est 4 et 3 (le « lien des nombres ») |
| 📊 Les barres | Le modèle en barres : trouver le tout, une partie, puis comparer (« combien de plus ? ») |

**Montessori** (apprendre avec les mains)

| Activité | Ce que l'enfant fait |
| --- | --- |
| ✍️ Les lettres rugueuses | Suivre une lettre (puis un chiffre) avec le doigt en entendant son nom |
| 📏 Les barres rouges et bleues | Associer un nombre à une longueur, puis deux barres pour faire 10 |
| 📿 Les perles dorées | Dizaines et unités jusqu'à 30, puis les cartes des nombres (20 et 5 = 25) |

**L'atelier**

| Activité | Ce que l'enfant fait |
| --- | --- |
| 🖍️ Coloriage | Colorier 24 dessins (chat, dinosaure, château, robot…), la couleur est dite à voix haute |
| 🪄 Coloriage magique | Colorier selon les nombres, puis selon de petites additions et soustractions |
| 🧩 Puzzle | Reconstituer un dessin, de 4 à 16 pièces |
| 🃏 Mémory | Retrouver les paires (animaux, fruits, véhicules, mer), de 3 à 10 paires |
| ✏️ Relie les points | 25 figures : jusqu'à 8, 12, 20, puis de 2 en 2, puis de A à Z |
| 🖌️ Dessin libre | Dessiner au doigt, avec un pinceau arc-en-ciel et des tampons |

**Le chinois** (mandarin)

| Activité | Ce que l'enfant fait |
| --- | --- |
| 一二三 Compter en chinois | Écouter et répéter les nombres de 1 à 20 |
| 🌈 Les couleurs en chinois | Écouter et répéter dix couleurs |
| 👂 Écoute le nombre | Retrouver le nombre entendu (puis son caractère chinois, puis de 11 à 20) |
| 🎨 Écoute la couleur | Retrouver la couleur entendue (puis un objet de cette couleur) |
| 🖍️ Colorie en chinois | Colorier en entendant le nom des couleurs en chinois |

## Comment ça marche

- Une partie = **5 questions**. Une étoile pour chaque réponse trouvée du premier coup,
  et **un autocollant** à chaque partie terminée (40 à collectionner).
- **Un Pokémon** à chaque sans-faute (les 5 étoiles) : les 251 des générations 1 et 2,
  la génération 1 d'abord. Dans l'album, on touche un Pokémon pour entendre son nom.
  Les noms français viennent de [PokéAPI](https://pokeapi.co) (`node scripts/pokemon-names.mjs`
  les récupère) ; les images sont chargées depuis le dépôt d'images de PokéAPI, puis gardées
  pour jouer sans internet. Pokémon et leurs images appartiennent à Nintendo, Game Freak et
  The Pokémon Company : usage familial, non commercial.
- La voix marque **un petit silence** (1 seconde) avant le mot important : « Par quelle
  lettre commence le mot… tortue ? ».
- Chaque jeu a **5 niveaux** (les deux derniers sont des défis). Le niveau monte après
  4 bonnes réponses sur 5 du premier coup, et redescend discrètement si l'enfant peine.
  Dans l'atelier, il monte toutes les deux activités terminées (le coloriage magique a 3 niveaux).
  Les parents peuvent aussi choisir le niveau de chaque jeu.
- Pas d'échec : après deux erreurs, la bonne réponse se met à clignoter.
- **Espace parents** : rester appuyé 2 secondes sur ⚙️ (accueil). On y trouve la réussite
  par compétence, le choix du niveau, la voix, la vitesse de parole et la remise à zéro.
- La progression est enregistrée dans le navigateur (`localStorage`), sans compte.

La voix utilise la synthèse vocale du navigateur. Pirouette choisit d'elle-même la voix
française la plus fluide : d'abord une voix « naturelle » (neuronale), puis une voix standard.
Les consignes sont dites en une seule phrase et les comptines d'un seul souffle, l'écran suivant
la voix mot à mot.

Les meilleures voix dépendent du navigateur :

- **Windows** : Microsoft Edge propose des voix naturelles (Denise, Henri…), bien plus fluides
  que les voix intégrées à Windows (Hortense, Julie, Paul). Il faut une connexion internet.
- **iPad, Mac** : Réglages › Accessibilité › Contenu énoncé › Voix › Français, puis télécharger
  une voix « améliorée ».
- **Android** : moteur de synthèse Google, avec la voix française en qualité élevée.

L'espace parents classe les voix (✨ = naturelle), permet d'en choisir une et donne ce conseil
quand l'appareil n'a que des voix standard.

Pour le monde du chinois, Pirouette cherche une voix **mandarin** (jamais cantonaise). Microsoft
Edge en propose une naturelle (Xiaoxiao) ; sur iPad ou Android, on peut ajouter une voix chinoise
dans les réglages de synthèse vocale. Sans voix chinoise, Pirouette lit une prononciation approchée
avec la voix française, et l'espace parents l'indique.

## Sur une tablette

Pirouette est pensée pour la tablette (iPad, tablette Android), en portrait comme en paysage :
grosses cartes à toucher, pas de zoom au pincement ni au double-toucher, pas de menu sur appui long,
pas de « tirer pour rafraîchir », et la voix se tait quand on quitte l'appli.

- **Essayer sur la tablette** (même Wi-Fi que l'ordinateur) : `npm run tablette`, puis ouvrir sur la
  tablette l'adresse « Network » affichée (par exemple `http://192.168.1.20:5173`).
- **Pour tous les jours** : ouvrir https://yunight.github.io/pirouette/ sur la tablette et l'ajouter
  à l'écran d'accueil
  (Safari : Partager › Sur l'écran d'accueil ; Chrome : ⋮ › Installer l'application). Elle s'ouvre
  alors en plein écran, avec l'icône de la chouette, et marche même sans internet (copie gardée par
  `sw.js`, généré à la compilation).
- **Garder l'enfant dans l'appli** : sur iPad, Réglages › Accessibilité › Accès guidé ; sur Android,
  « Épinglage d'application ».

Les icônes se régénèrent avec `npm run icons`.

## Mise en ligne

Pirouette est en ligne sur GitHub Pages : https://yunight.github.io/pirouette/

Chaque envoi sur la branche `main` la remet en ligne tout seul (action
`.github/workflows/deploy.yml`) : les tests doivent passer, puis l'appli est compilée et publiée.
On peut aussi relancer la mise en ligne à la main depuis l'onglet « Actions » du dépôt.

## Ajouter un jeu

1. Créer un fichier dans `src/games/lettres/`, `src/games/nombres/` ou `src/games/chinois/` qui exporte
   `{ id, world, title, icon, tile, levels, levelInfo, skill, intro, makeQuestion(level, ctx) }`.
2. `makeQuestion` renvoie `{ prompt, speech, choices: [{ value, label }], answer, success }`
   (voir `src/games/lettres/trouve-lettre.js` pour un exemple simple,
   `src/games/nombres/panier.js` pour une interaction sur mesure).
3. L'ajouter à la liste dans `src/games/index.js`. Les tests le vérifient automatiquement.

Les activités de l'atelier (sans questions ni score) sont des écrans à part, dans `src/views/studio/`.
Pour ajouter un dessin à colorier (il sert aussi au puzzle et au coloriage magique), ou une figure
à relier, compléter `src/data/drawings.js` : les tests vérifient les couleurs, la place des numéros
et l'écart entre les points.

## Structure

```
src/
  main.js            écran de démarrage et routes
  style.css          thème DaisyUI « pirouette » et animations
  games/             un fichier par jeu + registre
  views/             accueil, monde, moteur de jeu, album, parents…
    studio/          activités de l'atelier et découverte du chinois
  lib/               voix (dont le chinois), sons, sauvegarde, navigation, réglages tablette
  data/              lettres, mots illustrés, objets, autocollants, dessins, chinois
public/              icônes de l'écran d'accueil, manifeste d'installation
scripts/             fabrication des icônes, copie hors ligne (sw.js)
tests/               questions de chaque jeu à chaque niveau, dessins, figures, choix des voix
```
