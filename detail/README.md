# PULAAGU — boutique en ligne (page unique)

**En ligne :** <https://alpha99balde11-cpu.github.io/pulaagu/> · **Dépôt :** <https://github.com/alpha99balde11-cpu/pulaagu>

Site vitrine de la boutique **PULAAGU** : montres homme, coffrets & écrins, parfums & flacons, soins de l'homme — Conakry, Guinée.

- **Une seule page qui défile** : tout est visible sans changer de page (accueil, univers, collection, maison, engagements, livraison & paiement, étapes, panier, contact).
- **36 pièces** : 7 montres, 19 parfums & flacons, 4 coffrets & écrins, 6 soins de l'homme.
- Site **100 % statique** (HTML, CSS, JavaScript) : aucun serveur, aucune base de données, aucun paiement en ligne.
- La commande se fait **par WhatsApp** : le panier prépare un message pré-rempli, le client l'envoie, vous confirmez.
- Paiement proposé : **espèces à la livraison** ou **Orange Money**.
- Prix en **GNF**, en français, pensé d'abord pour le téléphone.
- **Aucune dépendance externe** : pas de Google Fonts, pas de CDN, pas de script tiers. Le site fonctionne même hors ligne.

---

## 1. Voir le site tout de suite

- **Le plus simple** : double-cliquer sur `detail/index.html` (ou sur `index.html` au premier niveau du projet, qui redirige vers `detail/index.html`). Tout fonctionne sans installation, y compris en `file://`.
- **Avec un petit serveur local** (plus proche des conditions réelles) :

  ```powershell
  python -m http.server 8000
  ```

  puis ouvrir <http://localhost:8000> dans le navigateur (l'adresse principale redirige vers `detail/index.html`).

> **Polices** : le site n'appelle aucun service de polices en ligne. Il utilise des polices système de secours (une serif type Georgia pour les titres, une sans-serif type Segoe UI / système pour les textes) : rendu immédiat, même avec une connexion mobile lente.

## 2. La page unique

| Ancre | Contenu |
| --- | --- |
| `#accueil` | Héros plein écran (3 visuels qui défilent automatiquement), 2 boutons d'action, 3 atouts |
| — | Bandeau de confiance (4 engagements) |
| `#univers` | Les 4 univers avec compteurs de pièces et liens vers la collection filtrée |
| `#collection` | Les 36 pièces : filtres par univers, recherche, tri, compteur, grille de cartes |
| — | Bandeau d'appel à l'action (vers la collection et WhatsApp) |
| `#maison` | Notre maison : présentation, signification du nom, projet familial Guinée–France, fabrication en Chine |
| `#promesse` | Nos engagements : sélection exigeante, prix justes, service humain |
| `#livraison` | Zones, frais, délais, moyens de paiement, questions fréquentes |
| `#etapes` | Les 3 étapes pour commander |
| `#panier` | Panier en ligne : lignes, quantités, zone de livraison, mode de paiement, formulaire client, message WhatsApp |
| `#contact` | Coordonnées (WhatsApp, e-mail, retrait) et formulaire qui ouvre WhatsApp |
| — | Pied de page (liens, coordonnées, mentions) |

- **La fiche produit s'ouvre dans une fenêtre superposée (modale)** par-dessus la page : photo, prix, description, choix du coloris, quantité, « Ajouter au panier », « Commander sur WhatsApp », détails. Elle se ferme avec le bouton ×, la touche Échap ou un clic à côté.
- Toute la boutique tient dans `detail/index.html`. L'en-tête, le menu mobile, la barre d'action mobile (WhatsApp + Panier, visible sous 760 px) et le pied de page sont générés par `js/app.js`.
- Les styles de base sont dans `css/style.css` ; la couche propre à la page unique (ancrages sous l'en-tête, héros compact, modale, panier en ligne, barre mobile) est dans `css/one-page.css`.

### Anciennes pages : redirections

Les anciennes adresses restent valables et envoient vers la page unique :

| Ancienne adresse | Redirige vers |
| --- | --- |
| `index.html` (premier niveau du projet) | `detail/index.html` (en conservant `?…` et `#…`) |
| `detail/boutique.html?cat=…&q=…&tri=…` | `detail/index.html?…` puis `#collection` |
| `detail/produit.html?id=…` | `detail/index.html?produit=…` (ouvre la fiche) |
| `detail/panier.html` | `detail/index.html#panier` |
| `detail/livraison.html` | `detail/index.html#livraison` |
| `detail/apropos.html` | `detail/index.html#maison` |
| `detail/contact.html` | `detail/index.html#contact` |

## 3. À personnaliser en priorité

Tout se trouve dans **`js/produits.js`**, en haut du fichier, dans l'objet `CONFIG`.

| Réglage | Valeur actuelle | Où |
| --- | --- | --- |
| Numéro WhatsApp | `whatsapp: "224620515293"` — format international, sans `+` ni espaces | `CONFIG.whatsapp` |
| Numéro affiché | `whatsappAffiche: "+224 620 51 52 93"` | `CONFIG.whatsappAffiche` |
| Numéro Orange Money | `orangeMoney: "620 51 52 93"` | `CONFIG.orangeMoney` |
| E-mail | `contact@pulaagu.gn` (provisoire, à confirmer) | `CONFIG.email` |
| Ville, horaires | `Conakry, Guinée`, `Lundi – Samedi · 9h – 20h` | `CONFIG.ville`, `CONFIG.horaires` |
| Zones, frais, délais | Conakry 15 000 GNF / 24 h, Régions 45 000 GNF / 2 à 4 jours, Retrait offert / le jour même | `CONFIG.zones` |
| Prix de vente | Prix indicatifs (de 25 000 à 349 000 GNF) | `PRODUITS`, champs `prix` et `prixBarre` |

Ces valeurs alimentent automatiquement toute la page : liens WhatsApp, numéros affichés, cartes de livraison, menu des zones du panier, formulaires et messages envoyés.

**À savoir** : pour changer le numéro WhatsApp ou Orange Money plus tard, modifiez uniquement ces lignes dans `CONFIG` (le numéro WhatsApp international s'écrit sans `+` ni espaces, ex. `224620515293`).

### Les zones de livraison

```js
zones: {
  conakry: { label: "Conakry — livraison à domicile", frais: 15000, delai: "24 h" },
  regions: { label: "Autres régions de Guinée", frais: 45000, delai: "2 à 4 jours" },
  retrait: { label: "Retrait à Conakry (sur rendez-vous)", frais: 0, delai: "le jour même" }
}
```

- `frais` est en GNF (`0` affiche « Offert / offerte »).
- On peut ajouter, renommer ou supprimer une zone : le tableau de la section Livraison et le menu du panier se mettent à jour tout seuls.
- La clé (`conakry`, `regions`, `retrait`) sert uniquement en interne : ne pas mettre d'espaces ni d'accents.

### Produits, prix et variantes

Chaque produit est un bloc dans `PRODUITS` :

```js
{
  id: "montre-or-rose",              // unique, sans espace ni accent (sert dans ?produit=montre-or-rose)
  nom: "Montre Or Rose",
  sousTitre: "Chronographe cuir brun & or rose",
  categorie: "montres",              // doit correspondre à un id de CATEGORIES
  prix: 149000,                      // prix de vente en GNF
  prixBarre: 189000,                 // facultatif : prix barré + badge « −21 % » (supprimer la ligne pour masquer)
  badge: "Best-seller",              // facultatif : pastille sur la photo
  vedette: true,                     // facultatif : remonte la pièce en tête de collection (« Nos préférées d'abord »)
  image: "images/produits/montre-or-rose.jpg",
  description: "Texte de présentation…",
  details: ["Mouvement à quartz…", "Boîtier 41 mm…"],   // liste « Détails de la pièce » (une puce par entrée)
  variantes: { nom: "Coloris", options: ["Marron", "Noir"] }  // facultatif : choix du coloris dans la fiche
}
```

- **Catégories** (`CATEGORIES`) : `montres` (7 pièces), `parfums` (19), `coffrets` (4), `soins` (6). Chaque catégorie a un identifiant, un nom, une phrase d'accroche et une image d'univers.
- **8 pièces sont en vedette** (`vedette: true`) : Montre Or Rose, Montre Kun Cognac, Coffret Kun, Coffret Prestige, Wilderness Man, Oul Pack Émeraude, Double Saints, Flacon S Moon. Le tri par défaut « Nos préférées d'abord » les affiche en premier, puis les autres pièces dans l'ordre du fichier.
- **8 pièces ont des coloris au choix** : les 7 montres (de 2 à 20 coloris) et le Coffret Prestige (3 coloris). Le nom du choix est libre (`variantes.nom`, ex. « Coloris »).
- Pour retirer un produit, supprimer son bloc (ou le commenter). Pour en ajouter un, copier un bloc existant et adapter les champs.
- Le compteur de la section Collection (`data-nb-produits`), les compteurs des filtres et des univers, le compteur de pièces et le texte de la section se mettent à jour depuis `PRODUITS` (le total « 36 pièces » est écrit dans `index.html` : à ajuster si vous changez le nombre de produits).

### Textes et contenus à valider

- **Prix** : les montants actuels sont indicatifs. Vérifiez chaque prix, l'opportunité du prix barré et les remises affichées.
- **Délais de livraison** : 24 h à Conakry et 2 à 4 jours en régions supposent que le produit est en stock. Si une pièce doit être commandée en Chine, rallongez le délai dans `CONFIG.zones` et adaptez les textes (« délai indicatif, toujours reconfirmé sur WhatsApp »).
- **Section Notre maison (`#maison`)** : texte écrit à partir des éléments fournis (projet familial Guinée–France, fabrication en Chine par des fabricants partenaires, signification du nom). À relire et ajuster si besoin.
- **Questions fréquentes (`#livraison`)** : échanges sous 48 h, pièces neuves, suivi WhatsApp. Ce sont des engagements : validez-les ou modifiez-les.
- **Section Contact (`#contact`)** : adresse e-mail et modalités de retrait (sur rendez-vous).
- **Mentions légales / conditions de vente** : non incluses dans cette version (à ajouter si la boutique devient formelle ou si l'hébergeur les demande).

## 4. Adresses directes (deep links)

La page unique accepte plusieurs paramètres d'adresse, pratiques pour partager un lien précis (exemples donnés pour `detail/index.html` ; si vous publiez `detail/` seul, ils s'appliquent directement à l'adresse principale du site) :

| Adresse | Effet |
| --- | --- |
| `index.html#collection`, `#maison`, `#livraison`, `#panier`, `#contact`… | Défile jusqu'à la section, sous l'en-tête |
| `index.html?cat=montres` (ou `parfums`, `coffrets`, `soins`) | Ouvre la collection filtrée sur cet univers |
| `index.html?q=mot` | Pré-remplit la recherche (dans l'univers actif, ou partout) |
| `index.html?tri=prix-asc` (ou `prix-desc`, `nom`) | Applique le tri ; sans paramètre : « Nos préférées d'abord » |
| `index.html?produit=montre-or-rose` | Ouvre directement la fiche du produit |

Les paramètres se combinent (`?cat=parfums&q=oul&tri=prix-asc#collection`) et se mettent à jour dans la barre d'adresse quand le client filtre, cherche ou trie : un client peut copier le lien et l'envoyer sur WhatsApp.

## 5. Remplacer les visuels

Les **36 visuels** actuels sont des visuels provisoires découpés et nettoyés à partir des captures fournies. Ils sont dans `detail/images/produits/` (36 fichiers, environ 3,1 Mo au total) et chacun est utilisé par une seule pièce.

| Catégorie | Visuels |
| --- | --- |
| Montres (7) | `montre-or-rose.jpg`, `montre-kun-cognac.jpg`, `montre-acier-bicolore.jpg`, `montre-kun-noir.jpg`, `montre-classique-cuir.jpg` ★, `montre-chrono-prestige.jpg` ★, `montre-sport-acier.jpg` ★ |
| Parfums & flacons (19) | `parfum-veyesi.jpg`, `flacon-olu.jpg`, `double-saints.jpg`, `flacon-smoon.jpg`, `oul-pack-prestige.jpg`, `oul-pack-ambre.jpg`, `oul-pack-or.jpg`, `oul-pack-ivoire.jpg`, `oul-pack-noir.jpg`, `flacon-derun-noir.jpg`, `flacon-derun-carre.jpg`, `flacon-gabry.jpg`, `flacon-soleil.jpg`, `flacon-prestige.jpg`, `flacons-colores.jpg`, `collection-meryam.jpg`, `warmkiss.jpg`, `magnetic-blue.jpg`, `black-man.jpg` |
| Coffrets & écrins (4) | `coffret-kun.jpg`, `coffret-montre-set.jpg` (Coffret Prestige), `boite-montres-20.jpg` (Écrin 20 emplacements), `boite-montres-24.jpg` (Écrin 24 emplacements) |
| Soins de l'homme (6) | `gel-douche-exfoliant.jpg`, `gel-douche-3en1.jpg`, `deodorant-go-fresh.jpg`, `deodorant-chypre.jpg`, `deodorant-bois-sombre.jpg`, `deodorant-collection.jpg` |

★ Collage 2 × 2 (1200 × 1200 px) présentant plusieurs coloris d'une même montre sur un seul visuel. Les 5 visuels Oul Pack sont en 800 × 800 px ; les autres fichiers viennent des captures (formats variables, recadrés à l'affichage en carré).

Autres visuels utilisés par la page :

- **Héros** (`#accueil`, 3 diapositives dans `detail/index.html`, section `hero__slides`) : `montre-kun-cognac.jpg`, `parfum-veyesi.jpg`, `double-saints.jpg`.
- **Bandeau d'appel à l'action** (après la collection) : image de fond `coffret-montre-set.jpg` (règle de style directement dans `index.html`).
- **Section Notre maison** : `montre-or-rose.jpg`.
- **Images d'univers** (définies dans `CATEGORIES`) : `montre-or-rose.jpg`, `flacon-smoon.jpg`, `boite-montres-24.jpg`, `gel-douche-exfoliant.jpg`.

Pour les remplacer par vos vraies photos :

1. Garder **le même nom de fichier** (le plus simple) ou modifier le champ `image` du produit concerné.
2. Format conseillé : **carré**, 1000 × 1000 px minimum, JPEG, moins de 250 Ko si possible (les cartes et la fiche recadrent en carré).
3. Pour le héros, remplacer les `src` des 3 images dans `detail/index.html` (et leurs textes `alt`).

> **Captures d'origine** : les 20 captures `WhatsApp Image 2026-12-28…` au premier niveau de `detail/` et les 18 captures du dossier `detail/produit/` **ne servent pas au site**. Elles ont permis de créer les visuels ; pensez à les exclure (ou à les ranger ailleurs) avant de publier le dossier.

## 6. Comment fonctionne la commande

1. Le client ajoute des pièces au panier : bouton « + » sur les cartes (ajout rapide, 1 pièce) ou depuis la fiche produit (coloris et quantité au choix).
2. Le panier est mémorisé dans son navigateur (`localStorage`, clé `pulaagu_panier_v1`) : il le retrouve s'il ferme l'onglet. Le compteur de l'en-tête et la barre mobile affichent le nombre de pièces et le total.
3. Dans la section Panier (`#panier`), il vérifie les quantités, choisit sa zone de livraison et son mode de paiement (espèces à la livraison ou Orange Money), indique nom, téléphone, adresse / repère et une note éventuelle, puis clique sur **Envoyer ma commande sur WhatsApp**.
4. WhatsApp s'ouvre (nouvel onglet) avec un message complet : liste numérotée des articles (coloris et quantités), sous-total, frais de livraison, total, mode de paiement, coordonnées et note.
5. Vous répondez sur WhatsApp pour confirmer la disponibilité, le total et le rendez-vous ou l'expédition. Aucun paiement n'est encaissé par le site.

La fiche produit propose aussi **« Commander sur WhatsApp »** pour une pièce seule (avec coloris et quantité), sans passer par le panier. Le formulaire de contact fonctionne de la même façon (sujet, message, nom, téléphone).

## 7. Mettre en ligne

Le site est un simple dossier de fichiers : il peut être hébergé partout.

- **Netlify Drop** (le plus rapide) : glisser-déposer le dossier `detail/` sur <https://app.netlify.com/drop>. Un lien public est créé immédiatement ; on peut ensuite brancher un nom de domaine (ex. `pulaagu.gn`).
- **GitHub Pages**, **Vercel**, ou un hébergement classique (OVH, Infomaniak…) par envoi FTP du dossier `detail/`.
- Le dossier à publier est **`detail/`** (sans les captures d'origine). L'`index.html` au premier niveau du projet ne sert qu'à rediriger si vous publiez l'ensemble ; si vous déposez seulement `detail/`, la page d'accueil est directement `detail/index.html`.
- Aucune compilation ni installation n'est nécessaire. Le site doit être servi en **HTTPS** (tous les hébergeurs ci-dessus le font automatiquement).
- Après la mise en ligne, testez sur un vrai téléphone : ouverture, défilement, clic sur WhatsApp, ajout au panier, envoi d'une commande test.

## 8. Structure du dossier

```text
proje boutique/
├─ index.html                 Redirection vers detail/index.html (conserve ? et #)
└─ detail/
   ├─ index.html              ⭐ La page unique complète (à ouvrir en premier)
   ├─ css/
   │  ├─ style.css            Styles de base (thème noir, or, ivoire, sable ; composants, responsive)
   │  └─ one-page.css         Couche page unique (ancrages, héros compact, modale, panier, barre mobile)
   ├─ js/
   │  ├─ produits.js          ⚙️ CONFIG + CATEGORIES + PRODUITS (36 pièces) — le fichier à modifier
   │  └─ app.js               Logique : en-tête/pied, filtres, tri, fiche (modale), panier, messages WhatsApp
   ├─ images/produits/        Les 36 visuels produits
   ├─ favicon.svg             Icône d'onglet
   ├─ boutique.html           Redirection lean → index.html?cat=…&q=…&tri=…#collection
   ├─ produit.html            Redirection lean → index.html?produit=…
   ├─ panier.html             Redirection lean → index.html#panier
   ├─ livraison.html          Redirection lean → index.html#livraison
   ├─ apropos.html            Redirection lean → index.html#maison
   ├─ contact.html            Redirection lean → index.html#contact
   ├─ WhatsApp Image 2026-12-28…   20 captures clients (à exclure de la mise en ligne)
   └─ produit/                18 captures clients du 29/12 (à exclure de la mise en ligne)
```

## 9. Points de contrôle avant publication

- [x] Numéro WhatsApp (`224620515293`), numéro affiché (`+224 620 51 52 93`) et Orange Money (`620 51 52 93`) renseignés dans `detail/js/produits.js`.
- [ ] Vérifier les prix et supprimer les prix barrés qui ne s'appliquent pas.
- [ ] Valider les frais et délais de livraison (cohérence stock / provenance).
- [ ] Confirmer l'e-mail (`contact@pulaagu.gn` est provisoire) et préciser les modalités de retrait.
- [ ] Relire la section Notre maison, la FAQ, les descriptions produits et les messages WhatsApp.
- [ ] Remplacer les visuels provisoires par de vraies photos si disponibles (mêmes noms de fichiers).
- [ ] Retirer les captures d'origine (`detail/WhatsApp Image…` et `detail/produit/`) du dossier mis en ligne.
- [ ] Mettre à jour le total de pièces écrit dans `detail/index.html` si le nombre de produits change.
- [ ] Ouvrir le site sur téléphone et passer une commande test jusqu'à WhatsApp, en espèces et en Orange Money.

## 10. Notes techniques

- **Fonctionne aussi en `file://`** (ouverture directe du fichier) : les données produits sont dans un fichier JavaScript, les images en chemins relatifs, et le panier utilise `localStorage` (clé `pulaagu_panier_v1`). Les redirections d'entrée (adresse principale et anciennes pages) utilisent un script et une balise `meta refresh`.
- **Aucune requête externe au chargement** : pas de polices distantes, pas de bibliothèque, pas de carte ou d'outil de mesure d'audience. La seule requête sortante est l'ouverture de `wa.me/…?text=…` quand le client clique sur un bouton WhatsApp ou envoie un formulaire ; elle se fait dans un nouvel onglet via un lien classique, la page de la boutique reste ouverte et les bloqueurs de fenêtres ne gênent pas l'ouverture.
- **Pas de cookie publicitaire ni de suivi** : seuls les champs saisis servent à composer le message WhatsApp ; le panier reste dans le navigateur du client.
- **Accessibilité** : contrastes élevés, libellés de formulaires, textes alternatifs sur les images, noms accessibles sur les boutons et liens, fiche produit en boîte de dialogue (`role="dialog"`, `aria-modal`) avec focus piégé dans la modale et fermeture par Échap, choix de coloris annoncés (`aria-pressed`), respect de `prefers-reduced-motion` (animations d'apparition et défilement doux désactivés).
- **Navigateurs** : versions récentes de Chrome, Safari, Firefox et Edge, sur ordinateur comme sur Android / iPhone (mise en page mobile d'abord, barre d'action fixe sous 760 px, menu burger sous 1120 px).
- **Aperçu local** : `python -m http.server 8000` depuis le dossier du projet, puis <http://localhost:8000>.
