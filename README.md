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
npm run lint      # relit le code avec Biome (à la main, pas sur les PR)
npm run build     # version prête à héberger, dans dist/
```

Le dossier `dist/` fonctionne sur n'importe quel hébergement statique (chemins relatifs).
Sur tablette, « Ajouter à l'écran d'accueil » l'ouvre en plein écran.

## Les jeux

**Les lettres et les sons**

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🔍 Trouve la lettre | Reconnaître une lettre à partir de son nom, puis une syllabe (« ma »), puis un petit mot |
| Aa Les jumelles | Associer majuscule et minuscule (b, d, p, q), puis des mots entiers (MOTO → moto) |
| 👂 Le premier son | Trouver la lettre du début d'un mot, puis sa première syllabe (sans l'image aux derniers niveaux) |
| 🧩 La lettre cachée | L'ordre de l'alphabet : à l'envers, « juste avant », « juste après », une lettre sur deux |
| 👏 Tape les syllabes | Découper un mot en syllabes orales, trouver le mot le plus long, compter deux mots |
| 👂 Écoute l’histoire | Comprendre une histoire lue : qui, où, ce que ressent le personnage, pourquoi, et la suite |
| 🪄 Syllabes magiques | Coller, enlever, ajouter, inverser et mélanger les syllabes d'un mot entendu |
| 📖 Je lis | Lire une syllabe, un mot simple, puis une petite phrase (la voix ne donne pas la réponse) |
| ↕️ Les contraires | Vingt paires de mots contraires, puis sans image |
| 🧺 La famille des mots | Nommer une famille (des fruits, des outils…), trouver l'intrus, le petit mot caché dans le grand (dentiste → dent) |
| 👂 Presque pareil | Distinguer des mots qui ne changent que d'un son (pain, bain, main), pareil ou pas pareil |
| 📰 À quoi ça sert, un écrit ? | Reconnaître une liste, une recette, une lettre, une affiche… et savoir à quoi elles servent |
| 📖 L'abécédaire | Découverte libre : nom des lettres, un mot par lettre, comptine |

**Les nombres et les formes**

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🍎 Combien ? | Dénombrer jusqu'à 30 (par paquets de dix), deux sortes mélangées, en un clin d'œil |
| 🧺 Le panier | Constituer une collection d'une quantité donnée (jusqu'à 20), puis de deux sortes de fruits |
| ⚖️ Le plus, le moins | Comparer des collections (même en vrac), puis des nombres écrits jusqu'à 99 |
| 🚂 Le train des nombres | La suite des nombres jusqu'à 100, à rebours, de 2 en 2, de 5 en 5, de 10 en 10 |
| ➕ Les additions | Ajouter deux quantités, puis calculer « 2 + 3 », les doubles, trois nombres, « 5 + ? = 9 », les dizaines |
| ➖ Les soustractions | Enlever (les objets enlevés sont barrés), puis « 5 − 2 » dans sa tête, « 9 − ? = 5 », les dizaines |
| 📦 Les paquets | Des paquets pareils : « 3 paquets de 2 », c'est 2 + 2 + 2, puis les dizaines et les unités |
| 🍬 Le partage | Distribuer pour que chacun en ait autant, avec un reste, puis deviner la part de chacun |
| 🎈 Petits problèmes | Ajouter et enlever, comparer (« 3 de plus »), retrouver ce qu'on a donné, deux étapes |
| 🔺 Les formes | Carré, rectangle, triangle, cercle… jusqu'au pentagone ; compter les côtés, l'intrus, des devinettes |
| 🎲 Les solides | Cube, boule, cylindre, pyramide, puis pavé et cône ; ce qui roule, le carré n'est pas un cube, les objets du quotidien, compter les faces, tracer le tour d'une face |
| 🎨 Les suites logiques | Continuer un algorithme, le compléter au milieu, des suites de nombres et qui grandissent |
| 📏 Petit, moyen, grand | Comparer et ranger des tailles, des longueurs, des contenances ; mesurer un crayon avec des cubes |
| 🔢 Compter jusqu'à 30 | Découverte libre de la file numérique |

**Le monde** (repères de temps, vivant, matière, prudence)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🐧 Qui habite où ? · 🍂 Les saisons · 🧍 Mon corps · 😊 Les émotions · 👃 Les cinq sens | Associer une scène à un milieu, une saison, une partie du corps, un sentiment, un sens |
| 🌱 La petite graine · 🦋 Les transformations · 🌅 Ma journée · 📅 Ma semaine | Ranger des étapes, dire ce qui vient avant et après, hier et demain |
| 🗓️ Les mois | Relier un mois à une fête, juste avant, juste après, ranger les mois |
| 🛟 L’eau et les matières | Ce qui flotte ou coule, ce qui disparaît dans l'eau, liquide ou solide, bois, métal, tissu… |
| 🦜 Le corps des animaux | Poils, plumes, écailles ; ailes, pattes, nageoires ; ce qu'ils mangent |
| 🏙️ En ville et ailleurs | Les lieux du quartier, puis la ville, la campagne, la mer et la montagne |
| 🦺 Attention, prudence ! | Reconnaître un danger, se protéger, prendre soin de la planète |
| 🌍 Le tour du monde | Les sept continents sur une planisphère, puis où trouver un animal ou un monument |
| 🥛 D’où ça vient ? | L'animal ou la plante derrière un aliment, un objet ; ce qui pousse sur un arbre ou sous la terre |
| 👷 Les métiers | Reconnaître un métier à ce qu'on y fait, puis à ses outils |
| ⏳ Vite ou longtemps ? | Comparer et ranger des durées, d'éternuer à devenir un grand arbre |

**La logique** : loto sonore, différences, tangram, tours, miroir, robot, tri… et trois jeux pour raisonner sur ce
qu'on voit : 👥 les ombres, 🧩 le petit sudoku (3 × 3 puis 4 × 4, jamais besoin de deviner) et le tableau magique
(une forme en haut, une couleur à gauche).

**Les méthodes**

Sur l'accueil, la carte « Je manipule » range leurs 28 jeux par ce qu'on y fait : je compte, je calcule,
je compare, j'écris et je cherche, quatre onglets d'un même écran (`THEMES`, `src/games/index.js`). Le nom des sept méthodes reste dans
l'espace parents. Chacune reprend l'esprit d'une
pédagogie (ce sont des jeux *inspirés de* ces méthodes, pas leur matériel officiel) et suit le
programme de grande section de 2026 (BO n°19 du 7 mai 2026) : niveaux 1 à 5 pour l'attendu de GS,
niveaux 6 à 10 pour aller plus loin.

**La méthode de Singapour** (du concret à l'imagé, puis aux nombres)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🔴 Le cadre à 10 | Voir une quantité d'un coup d'œil, les compléments à 10 et à 20, passer par 10 (8 + 5) |
| 🔗 Le tout et les parties | Composer et décomposer les nombres jusqu'à 20 : 7, c'est 4 et 3 (le « lien des nombres ») |
| 📊 Les barres | Le modèle en barres jusqu'à 20 : le tout, une partie, « de plus », « de moins », deux étapes |
| 🧮 Le boulier | Lire et faire un nombre jusqu'à 20 avec des perles rangées par 5 et par 10 |

**Montessori** (apprendre avec les mains)

| Activité | Ce que l'enfant fait |
| --- | --- |
| ✍️ Les lettres rugueuses | Suivre une lettre, un chiffre, un nombre, une syllabe puis un petit mot avec le doigt |
| 📏 Les barres rouges et bleues | Associer un nombre à une longueur, comparer, assembler deux barres, de 11 à 19 |
| 📿 Les perles dorées | Dizaines et unités jusqu'à 99, avec les perles et les cartes des nombres (20 et 5 = 25) |
| 🎨 Les nuances de couleur | Retrouver deux nuances pareilles, ranger de la plus claire à la plus foncée |

**Kumon** (de petits pas, une seule nouveauté à la fois)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| ➕ Plus 1, plus 2 | Surcompter : garder le grand nombre dans sa tête et compter encore, +1, +2, +3, les doubles, jusqu'à 20 |
| ➖ Moins 1, moins 2 | Reculer sur la bande : −1, −2, −3, les doubles à l'envers, 10 − 4, jusqu'à 20 |
| 🔢 Le tableau des nombres | Le nombre qui manque sur la bande, à rebours, de 2 en 2, puis les tableaux de 30, 50 et 100 |
| 🌀 Les labyrinthes | Tracer un chemin avec le doigt, de 6 à 60 cases |

**Cuisenaire** (des réglettes de couleur : chaque longueur est un nombre)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🟨 Les réglettes de couleur | Associer une couleur, une longueur et un nombre, comparer, ranger de la plus courte à la plus longue |
| 🚃 Les trains de réglettes | Composer un nombre avec deux ou trois wagons (5, c'est 2 et 3), les doubles, les amis de 10 |
| 🪜 L'escalier | La réglette qui manque, un cube de plus ou de moins, la 3e réglette du train, l'escalier de 2 en 2 |
| 🔁 Combien de fois ? | Recouvrir une grande réglette avec des petites toutes pareilles : 3 rouges font une vert foncé |

**Numicon** (des plaques à trous : on voit le nombre par paires)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🟠 Les plaques à trous | Reconnaître une plaque d'un coup d'œil, un de plus, un de moins, 10 et encore |
| 🧩 Deux plaques ensemble | Deux plaques font une plaque : additions jusqu'à 10, compléter une forme, les doubles, faire 10 |
| 👝 Le sac à toucher | Reconnaître une plaque grise, tournée, sans trous : la forme suffit à dire le nombre |
| 👯 Deux par deux | Les nombres pairs et impairs, avec les trous des plaques puis avec les chiffres |

**Freinet** (le tâtonnement, l'imprimerie, l'expression de l'enfant)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 🔤 L'imprimerie | Composer un mot avec les lettres de l'imprimerie : copier, son prénom, de mémoire, puis un mot entendu |
| ⚖️ La balance | Comparer des masses : le plus lourd, le plus léger, pareil, puis ranger trois ou quatre boules en raisonnant |
| 🎞️ Raconte l'histoire | Remettre 3 à 5 images dans l'ordre du temps : d'abord, ensuite, puis, enfin |
| 🧪 Le petit laboratoire | Deviner puis vérifier : l'aimant, la lumière, les mélanges de couleurs, ce qui fond ou gèle |

**MHM** (la méthode heuristique de maths : manipuler, représenter, raisonner)

| Jeu | Ce que l'enfant travaille |
| --- | --- |
| 📅 Le nombre du jour | Un nombre sous plusieurs formes : dés, dominos, doigts, cadre à 10 ; la boîte cachée, l'intrus |
| 🖐️ Les doigts | Montrer un nombre avec ses doigts, les doigts baissés pour faire 10, les doubles, jusqu'à 20 |
| 🎲 La piste | Avancer et reculer sur une piste : la case d'arrivée, de départ, de combien on a avancé, une course |
| 🎁 Le nombre mystère | Trouver un nombre avec des indices : plus grand que, le double de, dizaines et unités |

**L'atelier**

| Activité | Ce que l'enfant fait |
| --- | --- |
| 🖍️ Coloriage | Colorier plus de 100 dessins rangés en 8 familles (ferme, animaux sauvages, mer, véhicules, nature, miam, contes et fêtes, jouets), la couleur est dite à voix haute |
| 🪄 Coloriage magique | Colorier selon les nombres, puis des additions, des soustractions, « 10 + 3 » et les doubles |
| 🧩 Puzzle | Reconstituer un dessin parmi plus de 100, de 4 à 25 pièces, puis avec le dessin pâle ou caché |
| 🃏 Mémory | Retrouver les paires (animaux, fruits, véhicules, mer), de 3 à 20 paires |
| ✏️ Relie les points | 62 figures : jusqu'à 20, de 2, 5 ou 10 en 10, à rebours, de A à T, de a à t, de 11 à 30 |
| 🖌️ Dessin libre | Dessiner au doigt, avec un pinceau arc-en-ciel et des tampons |
| 🌸 La rosace magique | Chaque trait se répète tout autour : premiers pas vers la symétrie |
| 🏞️ Mon décor | Poser des personnages dans un paysage, puis raconter son histoire |
| 🎹 Mon piano | Inventer une musique, ou suivre les touches qui brillent pour jouer trois airs connus |

**L’anglais**

Onze thèmes de dix mots (animaux, fruits, couleurs, nombres, corps, vêtements, maison, repas, transports,
nature, actions), et « Combien ? » pour comprendre un nombre et un nom ensemble : « three cats ».
Chaque jeu propose dix niveaux, des premiers mots aux phrases courtes. Le haut-parleur
répète le mot ou la phrase, avec une voix anglaise enregistrée. Si l'espace parents remet la voix
de l'appareil et qu'il n'a pas de voix anglaise, Pirouette donne un indice en français.

**Le chinois** (mandarin)

| Activité | Ce que l'enfant fait |
| --- | --- |
| 一二三 Compter en chinois | Écouter et répéter les nombres de 1 à 20 |
| 🌈 Les couleurs en chinois | Écouter et répéter dix couleurs |
| 👂 Écoute le nombre | Retrouver le nombre entendu, son caractère chinois, puis les dizaines jusqu'à 99 (三十五) |
| 🎨 Écoute la couleur | Retrouver la couleur entendue, un objet, son caractère, puis « 三 红色 » (trois taches rouges) |
| 🖍️ Colorie en chinois | Colorier en entendant le nom des couleurs en chinois |

## Comment ça marche

- Une partie = **5 questions**. Une étoile pour chaque réponse trouvée du premier coup,
  et **un autocollant** à chaque partie terminée (240 à collectionner, en 12 pages de 20).
- **Un Pokémon** à chaque sans-faute (les 5 étoiles), une fois tous les autocollants gagnés :
  jamais un autocollant et un Pokémon dans la même partie. Il y a les 251 des générations 1 et 2,
  la génération 1 d'abord. Dans l'album, on touche un Pokémon pour entendre son nom.
  Les noms français viennent de [PokéAPI](https://pokeapi.co) (`node scripts/pokemon-names.mjs`
  les récupère) ; les images viennent du dépôt d'images de PokéAPI. Dès qu'elle a internet, la
  tablette garde à l'avance celles des 20 prochains Pokémon (environ 3 Mo) : on les gagne avec leur
  image même sans connexion (`src/lib/pokemon-cache.js`). Pokémon et leurs images appartiennent à Nintendo, Game Freak et
  The Pokémon Company : usage familial, non commercial.
- La voix marque **un petit silence** (0,6 seconde) avant le mot important : « Par quelle
  lettre commence le mot… tortue ? ».
- Chaque jeu a **10 niveaux**, affichés en étoiles (deux rangées de 5) : les cinq premiers
  suivent le programme de grande section, les cinq suivants sont classés « Avancé »,
  pour aller plus loin. Rien n'est bloqué : un enfant qui réussit y passe tout seul.
  Le niveau monte après deux parties de suite à 4 bonnes réponses sur 5 du premier coup, et redescend discrètement
  si l'enfant peine. Dans l'atelier, il monte toutes les deux activités terminées.
  Les parents peuvent aussi choisir le niveau de chaque jeu.
- Pas d'échec : après deux erreurs, la bonne réponse se met à clignoter.
- **Espace parents** : rester appuyé 2 secondes sur ⚙️ (accueil). On y trouve la réussite
  par compétence, le choix du niveau, la voix, la vitesse de parole et la remise à zéro.
- La progression est enregistrée dans le navigateur (`localStorage`), sans compte. Si la tablette ne
  peut plus l'enregistrer, l'espace parents le dit.

Une consigne est une seule phrase, avec au plus un petit silence avant le mot important, et les
comptines sont dites d'un seul souffle, l'écran suivant la voix mot à mot.

**Pirouette parle avec une voix enregistrée**, « Maîtresse », faite avec Qwen3-TTS. L'appli
enchaîne des morceaux enregistrés (`src/lib/clips.js`), rangés en paquets dans `src/data/voix` :
`accueil` pour les premiers écrans, `partout` pour l'atelier, les histoires et les albums, `album` pour les descriptions des autocollants, un paquet
par monde, `lettres` pour six jeux de lettres, `en` et `zh` pour les mots anglais et chinois. Un paquet se charge quand on en a besoin, puis
reste sur l'appareil. S'il manque un seul morceau pour une phrase, ou si le son ne se charge pas, la
voix de l'appareil dit la phrase entière. L'anglais et le chinois ont chacun une voix de leur pays
(Aiden et Serena, de Qwen3-TTS). L'accueil ne dit pas le prénom de l'enfant avec la voix
enregistrée. L'espace parents permet de remettre la voix de l'appareil partout.

Quand le texte d'un jeu ou d'un écran change, `tests/voix-enregistree.test.js` signale les phrases
que la voix ne sait plus dire. Il faut alors refaire le paquet (exemple avec le monde `monde`) :

```bash
node scripts/voix/morceaux.mjs monde > morceaux.json            # la liste des morceaux
python scripts/voix/enregistrer.py morceaux.json reference.wav sons/   # ceux qui manquent dans sons/
python scripts/voix/paquet.py morceaux.json sons/ src/data/voix/monde
```

Pour `en` et `zh`, la deuxième commande est `python scripts/voix/enregistrer-langues.py en morceaux.json sons/`.

La voix de l'appareil utilise la synthèse vocale du navigateur. Pirouette choisit d'elle-même la
voix française la plus fluide : d'abord une voix « naturelle » (neuronale), puis une voix standard.

Les meilleures voix de l'appareil dépendent du navigateur :

- **Windows** : Microsoft Edge propose des voix naturelles (Denise, Henri…), bien plus fluides
  que les voix intégrées à Windows (Hortense, Julie, Paul). Il faut une connexion internet.
- **iPad, Mac** : Réglages › Accessibilité › Contenu énoncé › Voix › Français, puis télécharger
  une voix « améliorée ».
- **Android** : moteur de synthèse Google, avec la voix française en qualité élevée.

L'espace parents classe les voix (✨ = naturelle), permet d'en choisir une et donne ce conseil
quand l'appareil n'a que des voix standard.

Sans la voix enregistrée, pour le monde du chinois, Pirouette cherche une voix **mandarin** (jamais cantonaise). Microsoft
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

L'icône et les images d'ouverture (`public/demarrage`, une par taille d'iPhone et d'iPad) sont photographiées dans
l'appli compilée par `scripts/dessins/icones.py`, à relancer après une retouche de la chouette ou du paysage.

## Mise en ligne

Pirouette est en ligne sur GitHub Pages : https://yunight.github.io/pirouette/

Chaque envoi sur la branche `main` la remet en ligne tout seul (action
`.github/workflows/deploy.yml`) : les tests doivent passer, puis l'appli est compilée et publiée.
On peut aussi relancer la mise en ligne à la main depuis l'onglet « Actions » du dépôt.

## Ajouter un jeu

1. Créer un fichier dans le dossier de son monde (`src/games/lettres/`, `nombres/`, `chinois/`, ou une
   méthode : `singapour/`, `montessori/`, `kumon/`, `cuisenaire/`, `numicon/`, `freinet/`, `mhm/`) qui exporte
   `{ id, world, title, icon, tile, levels, levelInfo, skill, intro, makeQuestion(level, ctx) }`.
   `world` est une clé de `WORLDS` (`src/games/index.js`) ; `levelInfo` a une ligne par niveau, pour les parents.
2. `makeQuestion` renvoie `{ key, kind, prompt, speech, again, visual, choices: [{ value, label, aria }], answer, success }` :
   - `key` reconnaît la question : `ctx.recent` garde les 4 dernières, pour ne pas les reposer ;
   - `kind` donne le style des réponses (`emoji`, `clap`…) ; `speech` est la consigne dite (« | » = un petit
     silence), `again` ce qui est redit après une erreur ;
   - pour une interaction sur mesure, `{ type: 'custom', mount(zones, api) }` remplace `choices` et `answer` :
     le jeu dessine dans `zones.visual` et `zones.choices`, puis appelle `api.correct(el)` ou `api.wrong(el)`.

   Voir `src/games/lettres/trouve-lettre.js` pour un exemple simple, `src/games/nombres/panier.js` pour une
   interaction sur mesure.
3. L'ajouter à la liste dans `src/games/index.js`. Les tests le vérifient automatiquement.
4. Regarder chaque niveau comme l'enfant le voit : `CAPTURES=dossier python tests/lisible.py` garde une image de
   chaque écran. Trois questions pour chaque dessin : un enfant de 5 ans dit-il tout de suite ce que c'est ? S'il faut
   compter, compte-t-on juste ? Deux réponses se ressemblent-elles ? Un dessin fait de traits de code (SVG) doit
   passer la même épreuve qu'une image de Codex, sinon il est à redessiner.

Les activités de l'atelier (sans questions ni score) sont des écrans à part, dans `src/views/studio/`.
Pour ajouter un dessin à colorier (il sert aussi au puzzle et au coloriage magique), le mettre dans
sa famille, `src/data/dessins/` (les petites formes toutes prêtes sont dans `src/data/drawing-kit.js`).
Pour une figure à relier, compléter `src/data/drawings.js`. Les tests vérifient les couleurs, la place
des numéros et l'écart entre les points ; à l'écran, un numéro caché sous une autre forme est déplacé
là où on le voit (`src/lib/label-fit.js`).

## Structure

```
src/
  main.js            écran de démarrage et routes
  style.css          thème DaisyUI « pirouette » et animations
  monde.css          le décor de chaque monde (une palette par monde), le relief des cartes, des plateaux et des outils
  paysage.css        le paysage de l'ouverture et de la récompense, selon l'heure (components/landscape.js)
  games/             un fichier par jeu + registre (un dossier par méthode)
  views/             accueil, méthodes, monde, moteur de jeu, album, parents…
    studio/          activités de l'atelier et découverte du chinois
  lib/               voix (dont le chinois), sons, sauvegarde, navigation, réglages tablette, émojis dessinés
  data/              lettres, mots illustrés, objets, autocollants, dessins, chinois
public/              icônes de l'écran d'accueil, images d'ouverture, manifeste d'installation
scripts/             fabrication des icônes, copie hors ligne (sw.js)
tests/               questions de chaque jeu à chaque niveau, dessins, figures, choix des voix
```

## Images et icônes

- Les images (animaux, fruits, objets…) sont les **dessins de Pirouette**, dans `src/dessins` (un WebP par
  émoji, nommé d'après son code), dessinés avec Codex dans le style de la chouette. Les jeux écrivent des
  émojis ordinaires ; `src/lib/emoji.js` les remplace à l'écran par leur dessin, et
  `scripts/emoji-plugin.mjs` n'embarque que les dessins utilisés. Un émoji sans dessin (carrés de
  couleur, ou un émoji tout neuf) garde celui de **Fluent Emoji** (Microsoft, version « plate », licence
  MIT, https://github.com/microsoft/fluentui-emoji). Pour en ajouter : une planche en grille, puis
  `scripts/dessins/decouper.py`.
  Les grandes images (chapitres de « Mes histoires », vignettes d'« Écoute l'histoire », carte de l'aventure)
  sont dans `src/scenes`, et s'affichent avec `sceneImage()` de `src/data/scenes.js`.
  Quand aucun émoji ne montre bien le mot (« la banquise », « des écailles »), on assemble deux émojis avec U+200D
  (🧊 + 🌊) et on donne à cet assemblage son propre dessin : l'émoji d'origine garde le sien dans les autres jeux.
  Un test vérifie que chaque émoji de l'appli a son dessin. La licence part avec l'appli (`licences.txt`).
- **Les images des jeux** (une par jeu, sur les cartes des mondes) sont dans `src/vignettes`, sous l’identifiant du
  jeu : `decouper.py --vignettes`. `src/data/vignettes.js` les affiche.
- **Les mains qui montrent un nombre** (0 à 5 doigts, et celles du deuxième ami) sont dans `src/mains`. Une planche de
  Codex, puis `scripts/dessins/mains.py`, qui compte les doigts levés et refuse une planche fausse.
- **La scène d’un jeu** (`src/scene.css`) prend la couleur de son monde ; `src/lib/fit.js` agrandit le matériel pour
  qu’il la remplisse sans dépasser.
- **Pirouette et ses habits** sont dessinés par Codex, en morceaux (`src/dessins/pirouette`) : corps, tête, ailes et bec
  se superposent pour qu'elle cligne des yeux, parle et batte des ailes. `scripts/dessins/mascotte.py` découpe les
  planches et décline les couleurs de plumes ; `src/data/tenues.js` dit où va chaque habit. Un nouvel habit s'ajoute à
  la fin de sa liste dans `src/data/maison.js` : le choix de l'enfant est enregistré par numéro.
- Les icônes des boutons sont les **Phosphor Icons** (licence MIT, https://phosphoricons.com).
- Les bruits du « Loto sonore » (`src/data/bruits/`) sont de vrais enregistrements du domaine public (CC0) :
  extraits de Freesound tirés du jeu de données ESC-50 (https://github.com/karoldvl/ESC-50), coupés à 2,6 s.

### Vérifier le parcours tactile

Après `npm run build`, lancer `npm run preview`. Dans un autre terminal, avec Python et
Playwright (`python -m pip install playwright`, puis `python -m playwright install chromium`),
exécuter `python tests/parcours.py`. Les variables `CHROMIUM` et `PIROUETTE_URL` permettent de
choisir un navigateur déjà installé et une autre URL de prévisualisation.

Le test utilise un profil temporaire. Il vérifie le premier lancement, les formats téléphone et
tablette, une partie hors connexion, la reprise après une veille simulée, les récompenses après
rechargement et la restauration d’un export après effacement.

`python tests/navigateur.py`, dans les mêmes conditions, lance tous les parcours du dossier `tests`
(environ deux minutes). Un parcours qui échoue est relancé une fois pour distinguer une vraie panne d'un
parcours instable. GitHub lance `npm test`, la compilation et ces parcours sur chaque pull request, puis
de nouveau sur `main` : si l'un échoue, la mise en ligne n'a pas lieu et le site garde sa version.

### Transférer la progression

Dans l’espace parents, choisir **Exporter**, puis **Restaurer un fichier** sur l’autre appareil.
La restauration remplace les résultats, les niveaux, les collections et les coloriages après
confirmation. Le prénom, l’avatar et les réglages de l’appareil de destination sont conservés.

### Parcours de grande section

Toucher les étoiles du niveau en cours pour choisir un entraînement de 1 à 10.
Le mode auto reprend le niveau enregistré. Changer de niveau recommence la série.
Les activités libres sans niveaux restent accessibles directement. Les deux derniers
paliers proposent des défis facultatifs, parfois au-delà de la grande section.

La mission, une petite barre en bas de l'accueil, propose un jeu de langage, un jeu mathématique et un jeu de logique par jour.
Le cœur « J'aime ce jeu » est à la fin d'une partie.
Les erreurs de phonologie, de lettres et de calcul alimentent des révisions ciblées
lorsque la notion revient au niveau en cours. Les intervalles après réussite sont
de 1, 3 puis 7 jours. Les statistiques restent locales et figurent dans les exports.
Le cahier repose sur la validation par l’enfant, sans reconnaissance de l’écriture.
Dans Mon aventure, chaque lieu complété décore le jardin. Les parties déjà terminées
comptent, y compris les entraînements. Tous les chemins restent ouverts.

Pour vérifier le robot, le tracé, le choix du niveau, la mission et la carte, lancer
`python tests/grande_section.py` dans les mêmes conditions que `tests/parcours.py`.

### Animations de Pirouette

Dans l’espace parents, **Voix, sons et animations** propose trois réglages enregistrés
sur l’appareil. Le mode normal anime les réactions de la chouette et les manipulations.
Le mode animé ajoute le suivi du pointeur, les rappels visuels et des célébrations.
Le mode calme garde les indications nécessaires au jeu, notamment la couleur des notes.
La préférence système de réduction des mouvements reste prioritaire.

Sur le serveur de prévisualisation, lancer `python tests/animations.py` avec la même
configuration que `tests/parcours.py`. Ce parcours vérifie les réglages, les réactions
au toucher et l’ouverture de la récompense après cinq bonnes réponses.

`python tests/fluidite.py`, dans les mêmes conditions, vérifie qu'aucune animation sans fin ne fait
redessiner l'écran (seulement `transform` et `opacity`, jamais sur un morceau de SVG) et que le
dessin libre reste juste après « annuler ».

`python tests/programme.py`, dans les mêmes conditions, vérifie que les jeux du programme de grande section
(histoires, syllabes, lecture, mois, matières…) tiennent entiers sur tablette et sur téléphone, à chaque niveau.

`python tests/textes.py`, dans les mêmes conditions, vérifie qu'aucun texte ne descend sous 16 px, qu'aucun nom n'est coupé
et que les jeux conseillés se voient sans défiler. Les tailles de texte sont les variables `--t-1` à `--t-8` de
`src/style.css`, et les espacements fixes vont de 4 en 4 px : `tests/mise-en-page.test.js` le vérifie.

`python tests/nouveaux_jeux.py`, dans les mêmes conditions, vérifie que les jeux ajoutés le 24/12/2026 tiennent à
l'écran, et joue vraiment du doigt : labyrinthe, sudoku, boulier, décor et piano.

`python tests/guide.py`, dans les mêmes conditions, vérifie que la carte brille quand la voix la nomme et que
« Montre-moi » joue un autre exemple, puis rend la question de l'enfant.

`python tests/toucher.py`, dans les mêmes conditions, vérifie que chaque bouton répond au toucher (un rond de
lumière et un petit bruit, un seul).

`python tests/tailles.py`, dans les mêmes conditions, vérifie que les réglettes à choisir sont à l'échelle
du modèle, que les barres sont entières et que les dessins d'anglais remplissent leur carte.

`python tests/tablette.py`, dans les mêmes conditions, vérifie que toutes les familles de coloriages et
les réponses de « Tape les syllabes » tiennent entières sur une tablette en paysage.

`python tests/lisible.py`, dans les mêmes conditions, vérifie dans tous les jeux et à tous les niveaux qu'aucun dessin
n'est minuscule, ne dépasse de sa carte, et qu'aucune réponse n'est coupée par le bord de l'écran.

`python tests/images.py`, dans les mêmes conditions, vérifie que les images sont prêtes avant l'écran qui les
montre (`src/lib/preload.js` les charge pendant l'écran « Jouer », l'accueil d'abord).

`python tests/telechargement.py`, après `npm run build` (il sert `dist/` lui-même, au ralenti), vérifie la barre
de téléchargement : elle avance jusqu'au bout pendant qu'on joue, et ne revient pas quand tout est gardé.
