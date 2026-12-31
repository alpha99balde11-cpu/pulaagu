/* =========================================================
   PULAAGU — Catalogue de secours hors ligne (et source du seed).
   En ligne, les prix, textes et produits se modifient dans l'admin.

   Coordonnées de la boutique : WhatsApp et Orange Money sont renseignés
   ci-dessous ; l'e-mail public est celui du compte administrateur (modifiable dans l'admin → Réglages).
   ========================================================= */

const CONFIG = {
  nom: "PULAAGU",
  baseline: "L'élégance discrète, la fierté tranquille.",
  slogan: "Maison d'élégance et d'accessoires pour homme — Conakry, Guinée.",

  /* Numéro WhatsApp de la boutique (format international sans + ni espaces) */
  whatsapp: "224620515293",
  whatsappAffiche: "+224 620 51 52 93",

  /* Numéro marchand Orange Money de la boutique */
  orangeMoney: "620 51 52 93",

  email: "alpha99.balde11@gmail.com",
  ville: "Conakry, Guinée",
  horaires: "Lundi – Samedi · 9h – 20h",

  /* Zones de livraison : frais en GNF */
  zones: {
    conakry: { label: "Conakry — livraison à domicile", frais: 15000, delai: "24 h" },
    regions: { label: "Autres régions de Guinée", frais: 45000, delai: "2 à 4 jours" },
    retrait: { label: "Retrait à Conakry (sur rendez-vous)", frais: 0, delai: "le jour même" }
  }
};

const CATEGORIES = [
  {
    id: "montres",
    nom: "Montres",
    tagline: "Le temps, avec caractère",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-or-rose.jpg"
  },
  {
    id: "parfums",
    nom: "Parfums & flacons",
    tagline: "La signature invisible",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-smoon.jpg"
  },
  {
    id: "coffrets",
    nom: "Coffrets & écrins",
    tagline: "L'élégance bien rangée",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/boite-montres-24.jpg"
  },
  {
    id: "soins",
    nom: "Soins de l'homme",
    tagline: "Le rituel du matin",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/gel-douche-exfoliant.jpg"
  }
];

const PRODUITS = [
  /* =========================================================
     MONTRES
     ========================================================= */
  {
    id: "montre-or-rose",
    nom: "Montre Or Rose",
    sousTitre: "Chronographe cuir brun & or rose",
    categorie: "montres",
    prix: 149000,
    prixBarre: 189000,
    badge: "Best-seller",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-or-rose.jpg",
    description:
      "Un chronographe habillé d'or rose et de cuir brun : la Montre Or Rose captive par son cadran profond à trois compteurs et son bracelet façon crocodile. Une pièce pensée pour les grandes occasions comme pour le quotidien.",
    details: [
      "Mouvement à quartz, compteurs chronographe",
      "Boîtier 41 mm, verre minéral",
      "Bracelet cuir brun finition crocodile",
      "Étanche 30 m — résiste aux éclaboussures"
    ],
    variantes: { nom: "Coloris", options: ["Marron", "Noir"] }
  },
  {
    id: "montre-kun-cognac",
    nom: "Montre Kun Cognac",
    sousTitre: "Cadran carré noir, bracelet cuir cognac",
    categorie: "montres",
    prix: 119000,
    prixBarre: 145000,
    badge: "Nouveauté",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-kun-cognac.jpg",
    description:
      "Un boîtier carré noir, des index cuivrés et un bracelet en cuir cognac surpiqué de fils clairs : la Montre Kun Cognac impose un caractère affirmé sans jamais en faire trop. Son cadran travaille les volumes avec ses compteurs et sa date.",
    details: [
      "Boîtier carré noir à lunette facettée",
      "Cadran noir, index et aiguilles cuivrés, compteurs et date",
      "Bracelet en cuir cognac surpiqué de fils clairs",
      "Mouvement à quartz — résiste aux éclaboussures"
    ],
    variantes: { nom: "Coloris", options: ["Cognac", "Noir"] }
  },
  {
    id: "montre-acier-bicolore",
    nom: "Montre Acier Bicolore",
    sousTitre: "Or & argent, cadran noir à chiffres romains",
    categorie: "montres",
    prix: 89000,
    prixBarre: 110000,
    badge: "Élégance",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-acier-bicolore.jpg",
    description:
      "La Montre Acier Bicolore se distingue par son allure souveraine : son bracelet acier bicolore or et argent épouse le poignet, tandis que le cadran noir à chiffres romains affiche le jour et la date.",
    details: [
      "Mouvement à quartz, jour et date",
      "Bracelet acier inoxydable bicolore",
      "Boîtier 40 mm, verre minéral",
      "Étanche 30 m"
    ],
    variantes: { nom: "Finition", options: ["Bicolore or", "Argenté", "Doré"] }
  },
  {
    id: "montre-kun-noir",
    nom: "Montre Kun Noir",
    sousTitre: "Cadran carré noir, bracelet cuir noir",
    categorie: "montres",
    prix: 119000,
    prixBarre: 145000,
    badge: "Nouveauté",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-kun-noir.jpg",
    description:
      "Tout en contraste : un boîtier carré noir, un cadran sculpté et des accents cuivrés qui attirent le regard. La Montre Kun Noir se porte avec un costume comme avec une tenue plus décontractée.",
    details: [
      "Boîtier carré noir à lunette facettée",
      "Cadran noir travaillé, index et aiguilles cuivrés",
      "Bracelet en cuir noir surpiqué de fils clairs",
      "Mouvement à quartz — résiste aux éclaboussures"
    ],
    variantes: { nom: "Coloris", options: ["Noir", "Cognac"] }
  },
  {
    id: "montre-classique-cuir",
    nom: "Montre Classique Cuir",
    sousTitre: "Boîtier rond, bracelet cuir — 8 coloris",
    categorie: "montres",
    prix: 79000,
    prixBarre: 95000,
    badge: "8 coloris",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-classique-cuir.jpg",
    description:
      "Un boîtier rond, un bracelet en cuir souple et un cadran épuré : la Montre Classique Cuir se glisse sous une chemise comme sous un polo. Huit coloris, du brun intemporel au bleu profond, pour trouver celui qui vous ressemble.",
    details: [
      "Boîtier rond en acier, verre minéral",
      "Cadran à index et aiguilles fines",
      "Bracelet en cuir avec boucle ardillon",
      "Mouvement à quartz — 8 coloris au choix"
    ],
    variantes: {
      nom: "Coloris",
      options: ["Brun & argenté", "Noir", "Noir & argenté", "Bleu & argenté", "Blanc & argenté", "Argenté & noir", "Bleu profond", "Noir & bleu"]
    }
  },
  {
    id: "montre-chrono-prestige",
    nom: "Montre Chrono Prestige",
    sousTitre: "Bracelet acier, cadran chrono — 16 coloris",
    categorie: "montres",
    prix: 95000,
    prixBarre: 119000,
    badge: "16 coloris",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-chrono-prestige.jpg",
    description:
      "Bracelet en acier à maillons, cadran chronographe à trois compteurs : la Montre Chrono Prestige a l'allure des grandes montres sportives. Seize combinaisons de boîtier et de cadran, du tout doré au noir intégral.",
    details: [
      "Boîtier acier, verre minéral",
      "Cadran chronographe à trois compteurs",
      "Bracelet acier à maillons",
      "Mouvement à quartz — 16 coloris au choix"
    ],
    variantes: {
      nom: "Coloris",
      options: [
        "Doré & doré", "Doré & bleu clair", "Doré & bleu profond", "Doré & blanc", "Doré & noir",
        "Bicolore & blanc", "Bicolore & noir", "Bicolore & bleu clair", "Bicolore & bleu profond", "Bicolore & doré",
        "Argenté & blanc", "Argenté & noir", "Argenté & bleu clair", "Argenté & bleu profond",
        "Noir & blanc", "Noir & bleu clair"
      ]
    }
  },
  {
    id: "montre-sport-acier",
    nom: "Montre Sport Acier",
    sousTitre: "Bracelet acier ou silicone — 20 coloris",
    categorie: "montres",
    prix: 89000,
    prixBarre: 109000,
    badge: "20 coloris",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/montre-sport-acier.jpg",
    description:
      "Un boîtier rond au cadran travaillé, un bracelet acier : la Montre Sport Acier passe du bureau à la salle de sport sans changer d'allure. Vingt coloris, du vert émeraude à l'or rose, pour assortir montre et tenue.",
    details: [
      "Boîtier rond en acier, verre minéral",
      "Cadran à index et compteurs",
      "Bracelet acier à maillons",
      "Mouvement à quartz — 20 coloris au choix"
    ],
    variantes: {
      nom: "Coloris",
      options: [
        "Vert", "Bleu", "Noir", "Blanc & argenté", "Argenté", "Or rose",
        "Or rose & bleu", "Or rose & vert", "Or rose & noir", "Or rose & blanc",
        "Noir & argenté", "Vert & argenté", "Bleu & argenté", "Or", "Noir & or",
        "Or & noir", "Argenté & bleu", "Argenté & noir", "Or rose & argenté", "Noir & bleu"
      ]
    }
  },

  /* =========================================================
     COFFRETS & ÉCRINS
     ========================================================= */
  {
    id: "coffret-kun",
    nom: "Coffret Kun",
    sousTitre: "Montre carrée & deux bracelets, écrin clair",
    categorie: "coffrets",
    prix: 139000,
    prixBarre: 169000,
    badge: "Coffret cadeau",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/coffret-kun.jpg",
    description:
      "La Montre Kun Noir, un bracelet de perles noires et un bracelet en cuir tressé orné d'un signe infini : trois pièces réunies dans un écrin clair, prêtes à offrir. Un ensemble coordonné qui se porte au quotidien comme le soir.",
    details: [
      "Montre carrée noire à compteurs et index cuivrés",
      "Bracelet de perles noires et bracelet tressé à motif infini",
      "Écrin de présentation clair inclus",
      "Idéal anniversaire, mariage ou réussite"
    ]
  },
  {
    id: "coffret-prestige",
    nom: "Coffret Prestige",
    sousTitre: "Montre & deux bracelets, écrin noir",
    categorie: "coffrets",
    prix: 79000,
    prixBarre: 95000,
    badge: "Coffret cadeau",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/coffret-montre-set.jpg",
    description:
      "Le cadeau qui parle pour vous. Ce coffret réunit une montre à cadran noir, un bracelet de perles noires et un bracelet tressé, présentés dans un écrin noir mat.",
    details: [
      "Montre à quartz, bracelet en cuir noir",
      "Bracelet de perles et bracelet tressé assortis",
      "Écrin de présentation noir inclus",
      "Idéal anniversaire, mariage ou réussite"
    ],
    variantes: { nom: "Finition", options: ["Noir", "Noir & bleu", "Argenté"] }
  },
  {
    id: "boite-20",
    nom: "Écrin à montres — 20 emplacements",
    sousTitre: "3 niveaux, cuir PU noir, serrure",
    categorie: "coffrets",
    prix: 349000,
    prixBarre: 399000,
    badge: "Collection",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/boite-montres-20.jpg",
    description:
      "Une collection de montres mérite mieux qu'un tiroir. Cet écrin en cuir PU noir, avec fenêtre transparente et serrure, range jusqu'à 20 montres sur trois niveaux : présentoir, tiroir supérieur et compartiments pour boutons de manchette ou bagues.",
    details: [
      "20 emplacements sur 3 niveaux",
      "Cuir PU noir, intérieur gris clair",
      "Fenêtre vitrée et fermeture à serrure",
      "Tiroirs coulissants pour accessoires"
    ]
  },
  {
    id: "boite-24",
    nom: "Écrin à montres — 24 emplacements",
    sousTitre: "Cuir noir, intérieur velours, façade vitrée",
    categorie: "coffrets",
    prix: 289000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/boite-montres-24.jpg",
    description:
      "24 montres, 24 histoires. Cet écrin à l'allure de coffret de collectionneur présente chaque pièce sur un coussin clair, à l'abri de la poussière grâce à sa façade vitrée.",
    details: [
      "24 emplacements avec coussins",
      "Cuir noir résistant à l'humidité et à la poussière",
      "Façade vitrée, charnières renforcées",
      "Fermeture métallique élégante"
    ]
  },

  /* =========================================================
     PARFUMS & FLACONS
     ========================================================= */
  {
    id: "parfum-veyesi",
    nom: "Wilderness Man",
    sousTitre: "Eau de parfum homme — bois, miel & coco",
    categorie: "parfums",
    prix: 42000,
    prixBarre: 52000,
    badge: "Best-seller",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/parfum-veyesi.jpg",
    description:
      "Un boisé chaud et magnétique. Wilderness Man ouvre sur la fraîcheur de la lavande et de l'aloé, puis révèle un cœur de noix de coco et de miel avant de se poser sur un fond boisé, séduisant et tenace.",
    details: [
      "Eau de parfum pour homme",
      "Notes : lavande, aloé, noix de coco, miel, bois",
      "Flacon 100 ml — vaporisateur pratique",
      "Tenue longue durée, idéal soirées et grandes journées"
    ]
  },
  {
    id: "flacon-olu",
    nom: "Oul Pack Émeraude",
    sousTitre: "Eau de parfum 50 ml — écrin vert forêt",
    categorie: "parfums",
    prix: 39000,
    prixBarre: 49000,
    badge: "Best-seller",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-olu.jpg",
    description:
      "Le flacon Oul Pack dans son écrin vert émeraude : un parfum de caractère, présenté dans un coffret octogonal capitonné de blanc et frappé du sceau de la maison. Une allure précieuse, à offrir ou à s'offrir.",
    details: [
      "Eau de parfum 50 ml",
      "Flacon en verre vert et bouchon doré",
      "Écrin émeraude capitonné",
      "Présentation soignée, idéale cadeau"
    ]
  },
  {
    id: "double-saints",
    nom: "Double Saints 50 ml",
    sousTitre: "Eau de parfum — flacon sphère noire, écrin ivoire",
    categorie: "parfums",
    prix: 45000,
    prixBarre: 55000,
    badge: "Nouveauté",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/double-saints.jpg",
    description:
      "Sur un velours violet, un flacon à la sphère noire et son écrin ivoire : Double Saints cultive le mystère. Un parfum d'exception, à offrir ou à s'offrir pour les soirées qui comptent.",
    details: [
      "Eau de parfum 50 ml",
      "Flacon en verre ambré, bouchon sphère noire",
      "Écrin ivoire empilable",
      "Présentation soignée, idéal cadeau"
    ]
  },
  {
    id: "flacon-smoon",
    nom: "Flacon S Moon",
    sousTitre: "50 ml — coffret cadeau en cuir",
    categorie: "parfums",
    prix: 38000,
    prixBarre: 45000,
    badge: "Édition cadeau",
    vedette: true,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-smoon.jpg",
    description:
      "Ambre, or et cuir : le Flacon S Moon est un bijou de verre facetté, posé dans son coffret cadeau marron à doublure noire. Un objet de collection, à offrir ou à s'offrir.",
    details: [
      "Flacon 50 ml en verre facetté",
      "Bouchon doré tressé",
      "Coffret cadeau marron",
      "Design luxueux, finition soignée"
    ]
  },
  {
    id: "coffret-oul-pack-prestige",
    nom: "Coffret Prestige Oul Pack",
    sousTitre: "Parfum 50 ml, sac, boîte et format voyage",
    categorie: "parfums",
    prix: 55000,
    prixBarre: 65000,
    badge: "Coffret",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/oul-pack-prestige.jpg",
    description:
      "Le coffret le plus complet de la gamme Oul Pack : le parfum 50 ml, son sac cadeau noir et or, sa boîte et un vaporisateur de voyage assorti. Une présentation prête à offrir.",
    details: [
      "Eau de parfum 50 ml",
      "Sac cadeau, boîte et vaporisateur de voyage",
      "Présentation noire et dorée",
      "Prêt à offrir"
    ]
  },
  {
    id: "oul-pack-ambre",
    nom: "Oul Pack Ambre",
    sousTitre: "Eau de parfum 50 ml — écrin architectural",
    categorie: "parfums",
    prix: 45000,
    prixBarre: 55000,
    badge: "Écrin collector",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/oul-pack-ambre.jpg",
    description:
      "Un écrin à la façade architecturale qui s'ouvre sur un flacon ambré à facettes. Oul Pack Ambre est une pièce de collection autant qu'un parfum.",
    details: [
      "Eau de parfum 50 ml",
      "Flacon en verre ambré facetté",
      "Écrin à façade graphique",
      "Bouchon noir et or"
    ]
  },
  {
    id: "oul-pack-or",
    nom: "Oul Pack Or",
    sousTitre: "Eau de parfum 50 ml — écrin satin doré",
    categorie: "parfums",
    prix: 45000,
    prixBarre: 55000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/oul-pack-or.jpg",
    description:
      "Un flacon noir posé dans un écrin de satin doré, coiffé d'un bouchon cristal : Oul Pack Or est le plus précieux de la ligne.",
    details: [
      "Eau de parfum 50 ml",
      "Flacon noir et bouchon cristal doré",
      "Écrin satiné doré",
      "Finition précieuse, idée cadeau"
    ]
  },
  {
    id: "oul-pack-ivoire",
    nom: "Oul Pack Ivoire",
    sousTitre: "Eau de parfum 50 ml — coffret ivoire & or",
    categorie: "parfums",
    prix: 39000,
    prixBarre: 49000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/oul-pack-ivoire.jpg",
    description:
      "Un écrin ivoire à médaillon, un flacon aux reflets ambrés et un bouchon noir et or : Oul Pack Ivoire joue la douceur et la lumière.",
    details: [
      "Eau de parfum 50 ml",
      "Écrin ivoire à médaillon doré",
      "Flacon ambré, bouchon noir et or",
      "Présentation sobre et raffinée"
    ]
  },
  {
    id: "oul-pack-noir",
    nom: "Oul Pack Noir",
    sousTitre: "Eau de parfum 50 ml — coffret noir & or",
    categorie: "parfums",
    prix: 39000,
    prixBarre: 49000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/oul-pack-noir.jpg",
    description:
      "Tout en sobriété : un étui noir mat, un flacon noir et or et une assise cylindrique. Oul Pack Noir est l'accord parfait entre discrétion et présence.",
    details: [
      "Eau de parfum 50 ml",
      "Étui et flacon noirs à lettres dorées",
      "Bouchon doré",
      "Présentation minimaliste"
    ]
  },
  {
    id: "flacon-derun-noir",
    nom: "Flacon Derun Noir",
    sousTitre: "50 ml — coffret noir & or",
    categorie: "parfums",
    prix: 34000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-derun-noir.jpg",
    description:
      "Un coffret noir et or qui ne passe pas inaperçu. Le flacon Derun 50 ml, son écrin cylindrique et son sac assorti forment un ensemble complet, pensé pour offrir et pour impressionner.",
    details: [
      "Flacon 50 ml avec vaporisateur",
      "Écrin cylindrique noir à liseré doré",
      "Sac cadeau assorti",
      "Finition élégante, idéal coffret"
    ]
  },
  {
    id: "flacon-derun-carre",
    nom: "Flacon Derun Carré",
    sousTitre: "50 ml — verre doré, bouchon en bois",
    categorie: "parfums",
    prix: 32000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-derun-carre.jpg",
    description:
      "Un flacon carré au verre doré translucide et au bouchon en bois : la signature Derun. Sa silhouette architecturale en fait une pièce de collection autant qu'un écrin à parfum.",
    details: [
      "Flacon carré 50 ml en verre épais",
      "Bouchon en bois profilé",
      "Vaporisateur intégré",
      "Finition dorée très raffinée"
    ]
  },
  {
    id: "flacon-gabry",
    nom: "Flacon Gabry",
    sousTitre: "50 ml — verre carré, bouchon doré, écrin beige",
    categorie: "parfums",
    prix: 35000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-gabry.jpg",
    description:
      "Un flacon carré en verre transparent, un bouchon doré massif et un écrin beige minimaliste : Gabry est l'écrin idéal pour votre parfum, ou une belle pièce à collectionner.",
    details: [
      "Flacon en verre 50 ml",
      "Bouchon rectangulaire doré",
      "Écrin beige inclus",
      "Vaporisateur intégré"
    ]
  },
  {
    id: "flacon-soleil",
    nom: "Flacon Soleil",
    sousTitre: "Verre ambré & bouchon doré — personnalisable",
    categorie: "parfums",
    prix: 32000,
    badge: "Personnalisable",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-soleil.jpg",
    description:
      "Un flacon carré au verre ambré, coiffé d'un bouchon doré, présenté sur un plateau de laiton. Sa zone d'étiquette peut être personnalisée à votre marque ou à votre prénom.",
    details: [
      "Flacon en verre 50 ml environ",
      "Bouchon et plateau dorés",
      "Étiquette personnalisable sur demande",
      "Idéal marque, souvenir ou cadeau"
    ]
  },
  {
    id: "flacon-prestige",
    nom: "Flacon Prestige",
    sousTitre: "Flacon cylindrique en verre — personnalisable",
    categorie: "parfums",
    prix: 29000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacon-prestige.jpg",
    description:
      "Un flacon cylindrique en verre transparent, proposé en 30, 50 ou 100 ml et personnalisable. Présenté dans son écrin clair, il fait aussi son effet comme objet de décoration.",
    details: [
      "Flacon cylindrique en verre transparent",
      "Contenances 30, 50 ou 100 ml (au choix)",
      "Bouchon sphère noir",
      "Personnalisation sur demande"
    ]
  },
  {
    id: "flacons-colores",
    nom: "Flacons Colorés — lot de 6",
    sousTitre: "Verre coloré, bouchons boule noirs",
    categorie: "parfums",
    prix: 45000,
    prixBarre: 55000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/flacons-colores.jpg",
    description:
      "Six flacons en verre coloré — vert, rouge, jaune, ambre, violet et turquoise — avec leurs bouchons boule noirs. Un lot joyeux pour créer vos propres parfums ou décorer une coiffeuse.",
    details: [
      "Lot de 6 flacons en verre coloré",
      "Bouchons boule noirs",
      "Contenance 30 ml environ",
      "Idéal création, décoration ou cadeau"
    ]
  },
  {
    id: "collection-meryam",
    nom: "Collection Meryam — 12 flacons",
    sousTitre: "Douze silhouettes de collection, bouchons dorés",
    categorie: "parfums",
    prix: 95000,
    prixBarre: 115000,
    badge: "Collection",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/collection-meryam.jpg",
    description:
      "Douze flacons aux formes et aux teintes différentes, réunis sur un présentoir en bois : la Collection Meryam est une vitrine à elle seule. Pour les amateurs de beaux flacons comme pour les créateurs de parfums.",
    details: [
      "12 flacons en verre aux formes variées",
      "Teintes rose, ambre, or et noir",
      "Bouchons dorés et noirs",
      "Idéal collection, décor ou création"
    ]
  },
  {
    id: "warmkiss",
    nom: "Warmkiss",
    sousTitre: "Eau de toilette 50 ml — fraîcheur du quotidien",
    categorie: "parfums",
    prix: 25000,
    prixBarre: 32000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/warmkiss.jpg",
    description:
      "Une eau de toilette légère et lumineuse, à porter chaque jour sans y penser. Son flacon carré en verre transparent et son vaporisateur argenté lui donnent une allure simple et élégante.",
    details: [
      "Eau de toilette 50 ml",
      "Senteur fraîche, légère au quotidien",
      "Flacon en verre transparent, vaporisateur argenté",
      "Bouchon protecteur inclus"
    ]
  },
  {
    id: "magnetic-blue",
    nom: "Magnetic Blue 100 ml",
    sousTitre: "Eau de parfum homme — Hanna's Secret",
    categorie: "parfums",
    prix: 39000,
    prixBarre: 49000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/magnetic-blue.jpg",
    description:
      "Un flacon bleu profond à bouchon sphère argenté, un étui bleu et turquoise : Magnetic Blue s'adresse à l'homme qui aime les sillages frais et affirmés. 100 ml pour durer.",
    details: [
      "Eau de parfum homme 100 ml",
      "Flacon bleu profond, vaporisateur",
      "Bouchon sphère argenté",
      "Étui bleu et turquoise"
    ]
  },
  {
    id: "black-man",
    nom: "Black Man 100 ml",
    sousTitre: "Eau de parfum homme — Hanna's Secret",
    categorie: "parfums",
    prix: 39000,
    prixBarre: 49000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/black-man.jpg",
    description:
      "Noir de bout en bout, rehaussé d'un cadre rouge : Black Man assume un caractère intense. Une eau de parfum homme de 100 ml, pour les soirées et les grandes occasions.",
    details: [
      "Eau de parfum homme 100 ml",
      "Flacon noir, bouchon sphère noir",
      "Étui noir à cadre rouge",
      "Sillage intense"
    ]
  },

  /* =========================================================
     SOINS DE L'HOMME
     ========================================================= */
  {
    id: "gel-exfoliant",
    nom: "Gel douche exfoliant Homme",
    sousTitre: "Grains purifiants — corps & visage, 350 ml",
    categorie: "soins",
    prix: 69000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/gel-douche-exfoliant.jpg",
    description:
      "Un nettoyant 2-en-1 pour le corps et le visage. Ses grains purifiants éliminent les cellules mortes et laissent la peau lisse, nette et revigorée — le rituel idéal après le sport.",
    details: [
      "Corps + visage",
      "Grains exfoliants purifiants",
      "Pour une routine simple et efficace",
      "Flacon 350 ml"
    ]
  },
  {
    id: "gel-3en1",
    nom: "Gel douche 3-en-1 Sport Blast",
    sousTitre: "Corps, cheveux & visage — 400 ml",
    categorie: "soins",
    prix: 79000,
    badge: "Nouveau",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/gel-douche-3en1.jpg",
    description:
      "Un seul geste pour le corps, les cheveux et le visage. Sa formule énergisante nettoie en douceur, rafraîchit et régule l'excès de sébum — pour une sensation de propreté et de fraîcheur qui dure toute la journée.",
    details: [
      "3-en-1 : corps, cheveux, visage",
      "Formule rafraîchissante et énergisante",
      "Régule l'excès de sébum",
      "Flacon 400 ml"
    ]
  },
  {
    id: "deodorant-go-fresh",
    nom: "Déodorant Go Fresh",
    sousTitre: "Anti-transpirant 24 h — 150 ml",
    categorie: "soins",
    prix: 29000,
    prixBarre: 35000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/deodorant-go-fresh.jpg",
    description:
      "Un déodorant à la senteur fraîche et verte, pensé pour tenir toute la journée. Sa formule anti-transpirante protège efficacement sans lourdeur, avec une sensation de peau hydratée.",
    details: [
      "Anti-transpirant déodorant 24 h",
      "Senteur fraîche et végétale",
      "Formule avec crème hydratante",
      "Flacon 150 ml"
    ]
  },
  {
    id: "deodorant-chypre",
    nom: "Déodorant Chypre",
    sousTitre: "Spray corps anti-sueur — 150 ml",
    categorie: "soins",
    prix: 29000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/deodorant-chypre.jpg",
    description:
      "Un spray corps « body stop sweat » au parfum frais et boisé. Sans alcool, il convainc par sa tenue jusqu'à 24 heures et ne laisse ni traces ni voiles blancs sur les vêtements.",
    details: [
      "Spray déodorant corps 150 ml",
      "Tenue jusqu'à 24 h",
      "Sans alcool, convient à tous types de peaux",
      "Ne tache pas, ne laisse pas de traces blanches"
    ]
  },
  {
    id: "deodorant-bois-sombre",
    nom: "Déodorant Bois Sombre",
    sousTitre: "Spray corps sans traces — 150 ml",
    categorie: "soins",
    prix: 29000,
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/deodorant-bois-sombre.jpg",
    description:
      "Un flacon sombre à l'effet bois et un parfum boisé affirmé. Le Déodorant Bois Sombre ne laisse ni résidus, ni salissures, ni taches sur les vêtements.",
    details: [
      "Spray déodorant corps",
      "Parfum boisé affirmé",
      "Ne laisse ni résidus ni taches",
      "Flacon 150 ml"
    ]
  },
  {
    id: "deodorant-collection",
    nom: "Collection Déodorants — 6 parfums",
    sousTitre: "Six sprays corps, intensité au choix",
    categorie: "soins",
    prix: 129000,
    prixBarre: 169000,
    badge: "Coffret",
    image: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/deodorant-collection.jpg",
    description:
      "Six sprays déodorants aux senteurs différentes : fraîcheur glacée, note dorée, exotique, tentation sombre, noire et épicée. Une collection à partager ou à alterner selon l'humeur et les occasions.",
    details: [
      "Lot de 6 déodorants spray",
      "Six senteurs variées, de la fraîcheur à l'épicé",
      "Format 150 ml par flacon",
      "Parfums longue tenue"
    ]
  }
];
