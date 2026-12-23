// Les histoires à écouter de « Écoute l'histoire ». Chaque histoire a cinq questions, de la plus simple
// (qui ? où ?) à la plus difficile (les émotions, les raisons, la suite), comme le demande le programme
// de grande section. Une question : [ce qu'on demande, la bonne réponse, deux mauvaises réponses],
// une réponse : [dessin, mots]. Les mauvaises réponses ne sont jamais vraies dans l'histoire.
export const QUESTION_KINDS = ['who', 'where', 'feeling', 'why', 'next']

const JOY = ['😊', 'la joie']
const SAD = ['😢', 'la tristesse']
const ANGER = ['😠', 'la colère']
const FEAR = ['😨', 'la peur']
const SURPRISE = ['😮', 'la surprise']

export const LISTENING = [
  {
    id: 'ballon',
    image: '🐰 🎈',
    text: 'Au parc, un lapin joue avec un ballon rouge. Le vent souffle très fort. Le ballon s’envole, et le lapin se met à pleurer.',
    who: ['Qui joue avec le ballon ?', ['🐰', 'un lapin'], ['🐻', 'un ours'], ['🐱', 'un chat']],
    where: ['Où joue le lapin ?', ['🌳', 'au parc'], ['🏖️', 'à la plage'], ['🏠', 'à la maison']],
    feeling: ['Que ressent le lapin à la fin ?', SAD, JOY, ANGER],
    why: ['Pourquoi le ballon s’envole-t-il ?', ['💨', 'à cause du vent'], ['🌧️', 'à cause de la pluie'], ['🐦', 'à cause d’un oiseau']],
    next: ['Un ami veut le consoler. Que peut-il faire ?', ['🫂', 'lui faire un câlin'], ['😂', 'se moquer de lui'], ['🙈', 'se cacher']],
  },
  {
    id: 'orage',
    image: '👧 🛏️',
    text: 'Zoé est dans son lit. Dehors, le tonnerre gronde. Zoé se cache sous sa couverture et serre très fort son ours en peluche.',
    who: ['Qui est dans le lit ?', ['👧', 'Zoé'], ['👵', 'une mamie'], ['🐶', 'un chien']],
    where: ['Où est Zoé ?', ['🛏️', 'dans son lit'], ['🛁', 'dans son bain'], ['🚗', 'dans une voiture']],
    feeling: ['Que ressent Zoé ?', FEAR, ANGER, JOY],
    why: ['Pourquoi Zoé se cache-t-elle ?', ['🌩️', 'à cause du tonnerre'], ['🎁', 'pour préparer une surprise'], ['🎲', 'pour jouer à cache-cache']],
    next: ['Zoé veut être rassurée. Que peut-elle faire ?', ['👩', 'appeler sa maman'], ['☂️', 'sortir sous l’orage'], ['🍽️', 'mettre la table']],
  },
  {
    id: 'renard',
    image: '🦊 🧀',
    text: 'Dans la forêt, un corbeau tient un fromage dans son bec. Le renard a faim. Il lui dit : chante pour moi ! Le corbeau ouvre le bec, et le fromage tombe.',
    who: ['Qui veut le fromage ?', ['🦊', 'le renard'], ['🐺', 'le loup'], ['🐭', 'la souris']],
    where: ['Où se passe l’histoire ?', ['🌲', 'dans la forêt'], ['🏫', 'à l’école'], ['🌊', 'dans la mer']],
    feeling: ['Que ressent le renard quand le fromage tombe ?', JOY, SAD, FEAR],
    why: ['Pourquoi le renard demande-t-il une chanson ?', ['🧀', 'pour avoir le fromage'], ['😴', 'pour s’endormir'], ['💃', 'pour danser']],
    next: ['Que va faire le renard maintenant ?', ['😋', 'manger le fromage'], ['🧹', 'balayer la forêt'], ['🚲', 'faire du vélo']],
  },
  {
    id: 'gateau',
    image: '👦 🎂',
    text: 'Dans la cuisine, Tom a préparé un gâteau pour sa mamie. Mais pendant qu’il met ses chaussures, le chien mange tout le gâteau. Tom crie : oh non, vilain chien !',
    who: ['Qui a mangé le gâteau ?', ['🐶', 'le chien'], ['👵', 'la mamie'], ['👦', 'Tom']],
    where: ['Où Tom a-t-il préparé le gâteau ?', ['🍳', 'dans la cuisine'], ['🌳', 'dans le jardin'], ['🛁', 'dans la salle de bain']],
    feeling: ['Que ressent Tom contre le chien ?', ANGER, JOY, FEAR],
    why: ['Pourquoi Tom a-t-il préparé un gâteau ?', ['👵', 'pour sa mamie'], ['🐶', 'pour le chien'], ['👩‍🏫', 'pour la maîtresse']],
    next: ['Tom veut quand même offrir un gâteau. Que peut-il faire ?', ['🥣', 'en préparer un autre'], ['🗑️', 'offrir l’assiette vide'], ['😴', 'aller dormir']],
  },
  {
    id: 'anniversaire',
    image: '🐸 🚪',
    text: 'Aujourd’hui, la grenouille rentre chez elle. Il fait tout noir. Elle allume la lumière, et tous ses amis crient : joyeux anniversaire ! La grenouille ne s’y attendait pas du tout.',
    who: ['Qui rentre à la maison ?', ['🐸', 'la grenouille'], ['🐢', 'la tortue'], ['🦆', 'le canard']],
    where: ['Où sont cachés les amis ?', ['🏠', 'dans la maison'], ['🏊', 'à la piscine'], ['🏰', 'dans un château']],
    feeling: ['Que ressent la grenouille en voyant ses amis ?', SURPRISE, ANGER, SAD],
    why: ['Pourquoi les amis sont-ils venus ?', ['🎂', 'pour son anniversaire'], ['🧹', 'pour faire le ménage'], ['🩺', 'pour la soigner']],
    next: ['Que vont faire les amis ensuite ?', ['🕯️', 'souffler les bougies'], ['🎒', 'partir à l’école'], ['🌙', 'éteindre et partir']],
  },
  {
    id: 'neige',
    image: '🐧 ⛄',
    text: 'Sur la banquise, un petit manchot a perdu sa maman dans la tempête de neige. Il l’appelle très fort. Une voix lui répond : c’est elle ! Il court se blottir contre sa maman.',
    who: ['Qui a perdu sa maman ?', ['🐧', 'le petit manchot'], ['🐻‍❄️', 'l’ours polaire'], ['🐋', 'la baleine']],
    where: ['Où vit le petit manchot ?', ['🧊', 'sur la banquise'], ['🏜️', 'dans le désert'], ['🐄', 'à la ferme']],
    feeling: ['Que ressent le petit manchot à la fin ?', JOY, ANGER, SAD],
    why: ['Pourquoi le petit manchot crie-t-il ?', ['📢', 'pour appeler sa maman'], ['🎤', 'pour chanter'], ['😠', 'pour se disputer']],
    next: ['Que vont faire le petit et sa maman ?', ['🤗', 'rester bien au chaud ensemble'], ['🏖️', 'partir à la plage'], ['🙈', 'se perdre exprès']],
  },
  {
    id: 'graine',
    image: '👧 🌱',
    text: 'Dans le jardin, Inès a planté une graine. Chaque matin, elle l’arrose. Un jour, une petite tige verte sort de la terre. Inès saute partout !',
    who: ['Qui a planté la graine ?', ['👧', 'Inès'], ['🧙', 'un magicien'], ['🐦', 'un oiseau']],
    where: ['Où Inès a-t-elle planté la graine ?', ['🌳', 'dans le jardin'], ['🏖️', 'sur la plage'], ['🛁', 'dans la baignoire']],
    feeling: ['Que ressent Inès en voyant la tige ?', JOY, SAD, FEAR],
    why: ['Pourquoi Inès arrose-t-elle la graine ?', ['🌱', 'pour la faire pousser'], ['🧼', 'pour la laver'], ['🐟', 'pour nourrir un poisson']],
    next: ['Si Inès continue à l’arroser, que va faire la plante ?', ['🌻', 'grandir et fleurir'], ['🐛', 'devenir une chenille'], ['🧊', 'se changer en glace']],
  },
  {
    id: 'tortue',
    image: '🐢 🏁',
    text: 'Le lièvre se moque de la tortue, car elle marche lentement. Ils font une course sur le chemin. Le lièvre s’arrête pour dormir. La tortue avance sans s’arrêter, et elle gagne !',
    who: ['Qui a gagné la course ?', ['🐢', 'la tortue'], ['🐰', 'le lièvre'], ['🐌', 'l’escargot']],
    where: ['Où font-ils la course ?', ['🛤️', 'sur le chemin'], ['🌊', 'dans la mer'], ['☁️', 'dans les nuages']],
    feeling: ['Que ressent la tortue à la fin ?', JOY, SAD, FEAR],
    why: ['Pourquoi le lièvre a-t-il perdu ?', ['😴', 'car il a dormi'], ['🤕', 'car il est tombé'], ['🍽️', 'car il a mangé']],
    next: ['Que fera le lièvre à la prochaine course ?', ['🏃', 'courir sans dormir'], ['🛏️', 'apporter son lit'], ['😂', 'se moquer encore']],
  },
  {
    id: 'doudou',
    image: '👦 🧸',
    text: 'Ce soir, Malo ne trouve pas son doudou. Il a cherché partout dans sa chambre. Sa grande sœur regarde dans le sac d’école. Le doudou est là ! Malo lui dit merci.',
    who: ['Qui retrouve le doudou ?', ['👧', 'la grande sœur'], ['👴', 'le papi'], ['🐱', 'le chat']],
    where: ['Où était le doudou ?', ['🎒', 'dans le sac d’école'], ['🛏️', 'sous le lit'], ['🧺', 'dans le panier à linge']],
    feeling: ['Que ressent Malo quand le doudou est perdu ?', SAD, JOY, SURPRISE],
    why: ['Pourquoi Malo dit-il merci ?', ['🤝', 'car sa sœur l’a aidé'], ['🎁', 'car il a eu un cadeau'], ['🍭', 'car il a eu un bonbon']],
    next: ['Que va faire Malo maintenant ?', ['😴', 'dormir avec son doudou'], ['🎒', 'partir à l’école'], ['🏊', 'aller à la piscine']],
  },
  {
    id: 'oiseau',
    image: '👧 🐦',
    text: 'À l’école, Lina trouve un petit oiseau tombé du nid. Il tremble, car il a une aile blessée. Lina ne le touche pas. Elle court prévenir la maîtresse.',
    who: ['Qui est tombé du nid ?', ['🐦', 'un petit oiseau'], ['🐿️', 'un écureuil'], ['👧', 'Lina']],
    where: ['Où Lina trouve-t-elle l’oiseau ?', ['🏫', 'à l’école'], ['🏖️', 'à la plage'], ['🏪', 'au magasin']],
    feeling: ['Que ressent l’oiseau qui tremble ?', FEAR, JOY, ANGER],
    why: ['Pourquoi Lina court-elle vers la maîtresse ?', ['🆘', 'pour demander de l’aide'], ['⚽', 'pour jouer au ballon'], ['🍎', 'pour goûter']],
    next: ['Que va faire la maîtresse ?', ['🩹', 'aider l’oiseau blessé'], ['🎨', 'peindre l’oiseau'], ['🧹', 'balayer la cour']],
  },
]
