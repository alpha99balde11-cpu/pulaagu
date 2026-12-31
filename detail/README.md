# PULAAGU — boutique en ligne

- **Boutique :** <https://alpha99balde11-cpu.github.io/pulaagu/detail/index.html>
- **Administration :** <https://alpha99balde11-cpu.github.io/pulaagu/detail/admin/>
- **Dépôt :** <https://github.com/alpha99balde11-cpu/pulaagu>

Boutique de **PULAAGU** (Conakry, Guinée) : montres homme, coffrets & écrins, parfums & flacons, soins de l'homme.

Le site est une **page unique qui défile**, au même design que la vitrine (noir profond et or, ivoire et sable, héros plein écran, typographie serif, boutons pilule, pensée d'abord pour le téléphone). Le catalogue, les stocks et les commandes sont désormais enregistrés dans une **base en ligne (Neon)** et gérés depuis un **espace d'administration protégé**.

---

## 1. Ce que la boutique sait faire

- **Catalogue en base** : les 36 pièces (prix, prix barré, badge, photo, description, détails, catégorie, ordre, mise en avant) sont stockées dans Neon et modifiables depuis l'administration. Les anciennes URL (`boutique.html`, `produit.html`, etc.) redirigent toujours vers la page unique.
- **Stock géré** : par produit pour les articles simples, **par coloris** pour les montres et le Coffret Prestige. La boutique n'affiche que **« En stock »** ou **« Rupture de stock »** (aucune quantité visible). Le stock est décompté automatiquement à la commande et remis en stock automatiquement si la commande est annulée.
- **Commande invité** : le client donne son nom, son téléphone, sa zone, son adresse et une note éventuelle, sans créer de compte. Chaque commande reçoit un numéro (`CMD-2026-0001`, `CMD-2026-0002`, …). Un écran de confirmation s'affiche, avec un bouton WhatsApp facultatif.
- **Paiement** :
  - **Espèces à la livraison** ;
  - **Orange Money** : le client envoie le montant au numéro marchand affiché et saisit la **référence** de sa transaction. La commande passe alors en paiement **« À vérifier »** ; vous la passez en **« Payé »** (ou « Refusé ») après vérification dans votre application Orange Money. Aucun paiement automatique n'est encaissé par le site.
- **Administration** : tableau de bord, commandes (statut, paiement, recherche, filtre), produits & stocks (création, modification, activation/désactivation, suppression, coloris et stocks), réglages (coordonnées, numéro Orange Money, zones et frais de livraison), comptes administrateurs. Une **cloche d'alertes** dans la barre de l'admin prévient (message à l'écran, son et notification du navigateur si autorisée) dès qu'une nouvelle commande arrive, avec actualisation automatique toutes les 30 secondes.
- **Négociation / remise** : sur chaque commande non annulée, le bouton **« Ajuster la facture »** permet de modifier les prix unitaires, d'accorder une **remise** (avec motif), d'ajuster les frais de livraison, puis d'envoyer au client une **facture WhatsApp** mise à jour. Voir la section 4.
- **Robustesse** : si la connexion à la base échoue (ou si la page est ouverte directement en `file://`), la boutique bascule sur le catalogue de secours local et prépare la commande par WhatsApp. Le design et les textes restent identiques.

---

## 2. Voir / tester localement

Depuis le dossier `detail/` :

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Puis ouvrir :

- boutique : <http://localhost:8765/index.html>
- administration : <http://localhost:8765/admin/>

L'administration et les commandes fonctionnent aussi en local (les origines `localhost` sont autorisées côté Neon ; le code appelle la base en ligne). Ouvrir `detail/index.html` par double-clic fonctionne toujours pour consulter la vitrine hors ligne, avec repli statique et commande WhatsApp.

---

## 3. Architecture (Neon)

Tout le backend est chez **Neon** (PostgreSQL 18, région Francfort `aws-eu-central-1`), projet **`pulaagu`** (`weathered-shape-50098048`), branche `main` (`br-raspy-silence-bgkx3nvb`), base `neondb`.

| Service | Adresse / configuration |
| --- | --- |
| **Data API** (REST, PostgREST) | `https://ep-polished-queen-bg0kzygg.apirest.c-9.eu-central-1.aws.neon.tech/neondb/rest/v1` |
| **Neon Auth** (connexion admin) | `https://ep-polished-queen-bg0kzygg.neonauth.c-9.eu-central-1.aws.neon.tech/neondb/auth` |
| **Stockage photos** (bucket public `produits`, 36 visuels du catalogue) | `https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/<clé>` |
| **Code serveur** | fonctions SQL directement dans PostgreSQL (aucun serveur à héberger) |
| **Site** | fichiers statiques publiés par GitHub Pages (`main`, racine du dépôt) |

Les trois adresses publiques (Data API, Auth, stockage) sont dans **`detail/js/backend.js`** (`window.PULAAGU_BACKEND`). Ce fichier ne contient **aucun secret** : seules les URL publiques y figurent.

### Schéma de la base

Fichiers SQL de référence (à exécuter dans l'ordre) :

- `neon/sql/001_schema.sql` : tables, index, triggers, RLS, fonctions de commande.
- `neon/sql/002_facture.sql` : colonnes de remise et fonction d'ajustement de facture.
- `neon/sql/003_comptes.sql` : gestion des comptes administrateurs (`promouvoir_admin`, `retirer_admin`).

| Élément | Rôle |
| --- | --- |
| `public.produits` | Catalogue : `id` (slug), nom, sous-titre, catégorie, prix, prix barré, badge, vedette, image, description, détails, stock (articles sans coloris), actif, ordre, horodatages |
| `public.variantes` | Coloris : `produit_id`, `nom`, `stock`, `ordre` |
| `public.reglages` | Réglages clé/valeur JSON : `contact` (WhatsApp, WhatsApp affiché, Orange Money, e-mail, ville, horaires) et `zones` (`id`, `label`, `frais`, `delai`) |
| `public.commandes` | Commandes : `numero` (`CMD-AAAA-NNNN`), client, zone, adresse, note, paiement, statut, paiement_statut, référence Orange Money, sous-total, frais, **remise**, **remise_note**, **total**, **total_initial**, **facture_modifiee_le**, date |
| `public.lignes_commande` | Lignes d'une commande : nom du produit et coloris (snapshot), quantité, prix unitaire, sous-total. Si un produit est supprimé, la ligne garde le nom/prix et `produit_id` devient nul |
| `public.administrateurs` | Comptes autorisés dans l'administration (`user_id` Neon Auth + e-mail) |
| `public.creer_commande(p_commande, p_lignes)` | Fonction publique : valide le stock, calcule prix et frais **côté serveur**, crée la commande et décrémente le stock |
| `public.changer_statut_commande(p_id, p_statut)` | Fonction admin : change le statut ; annuler remet le stock, réactiver le reprend si disponible |
| `public.changer_paiement_commande(p_id, p_statut)` | Fonction admin : change uniquement le statut de paiement |
| `public.modifier_facture_commande(p_id, p_lignes, p_frais_livraison, p_remise, p_remise_note)` | Fonction admin : ajuste prix unitaires, remise, motif et frais ; recalcule sous-total et total |
| `public.promouvoir_admin(p_email)` | Fonction admin : inscrit un compte Neon Auth existant comme administrateur (row + rôle Neon Auth `admin`) |
| `public.retirer_admin(p_user_id)` | Fonction admin : retire les droits d'administrateur d'un autre compte (le compte Neon Auth est conservé, rôle repassé à `user`) |

**Statuts de commande :** `nouvelle`, `confirmee`, `expediee`, `livree`, `annulee`.
**Statuts de paiement :** `non_paye`, `a_verifier`, `paye`, `refuse`.

### Sécurité

- La Data API expose le rôle `anonymous` (lecture du catalogue et des réglages, appel de `creer_commande` uniquement). Toute modification du catalogue, des réglages ou des commandes exige un jeton `authenticated`.
- L'administration ne se fie pas au seul rôle `authenticated` : **RLS** et fonctions vérifient `public.est_admin()` (présence de l'utilisateur dans `public.administrateurs`). Un compte créé via l'inscription publique de Neon Auth n'a donc **aucun droit** sur la boutique.
- Les comptes administrateurs sont gérés depuis l'onglet **Comptes** de l'admin : créer un compte (Neon Auth + row), donner les droits à un compte existant, réinitialiser un mot de passe, retirer les droits, supprimer un compte. Le rôle Neon Auth `admin` (requis pour les opérations `/admin/*`) est synchronisé par les fonctions `promouvoir_admin` / `retirer_admin` ; `npm run admin -- create|promote|demote` fait la même chose côté ligne de commande.
- On ne peut pas retirer ses propres droits ni supprimer son propre compte depuis l'interface : demandez à un autre administrateur.
- La page d'administration (`detail/admin/`) n'est pas secrète en soi : elle n'affiche rien sans connexion. Les mots de passe et le fichier `.env.local` ne sont **jamais** dans le dépôt (`.gitignore`).
- L'admin se connecte avec e-mail + mot de passe (Neon Auth, session par cookie `HttpOnly`). Le jeton d'accès à la Data API est renouvelé automatiquement toutes les 12 minutes environ.

### Comportement côté client

- Panier : `localStorage` (`pulaagu_panier_v1`), coordonnées client (`pulaagu_client_v1`), dernière commande (`pulaagu_derniere_commande_v1`).
- La commande est envoyée à `POST /rpc/creer_commande` avec le jeton anonyme de Neon Auth (`sessionStorage`, clé `pulaagu_jeton_anon_v1`). Le serveur recalcule tous les montants : un prix modifié dans le navigateur est ignoré.
- En cas d'échec réseau, la boutique le signale et propose la commande par WhatsApp.

---

## 4. Espace d'administration

**Adresse :** <https://alpha99balde11-cpu.github.io/pulaagu/detail/admin/>

**Compte :** un seul administrateur pour l'instant (`alpha99.balde11@gmail.com`). Le mot de passe est dans **`ADMIN-LOGIN.local.txt`** à la racine du projet (fichier privé, ignoré par git) — ne le publiez pas.

| Onglet | Ce que vous pouvez faire |
| --- | --- |
| **Tableau de bord** | Nouvelles commandes, paiements à vérifier, commandes en cours, chiffre d'affaires livré, dernières commandes, alerte sur les produits actifs ayant 2 exemplaires ou moins |
| **Commandes** | Filtrer par statut, rechercher (numéro, client, téléphone, article), voir les lignes et les totaux, changer le statut, changer le paiement, « Marquer payé », **Ajuster la facture**, **Envoyer la facture** par WhatsApp, appeler le client |
| **Produits & stocks** | Rechercher, créer (`+ Nouveau produit`), modifier, désactiver/réactiver, supprimer ; gérer les coloris et leur stock ; champ Photo par URL avec aperçu |
| **Réglages** | Coordonnées (WhatsApp, WhatsApp affiché, Orange Money, e-mail, ville, horaires) et zones de livraison (identifiant, libellé, frais en GNF, délai) |
| **Comptes** | Créer un compte administrateur, donner/retraiter les droits à un compte existant, réinitialiser un mot de passe (autre compte), supprimer un compte, changer son propre mot de passe |

### Alertes de nouvelles commandes

- Dans la barre supérieure de l'admin, une **cloche** (à droite du logo) permet d'**activer les notifications de ce navigateur** (ordinateur ou téléphone). Le navigateur demande l'autorisation ; une fois accordée, la cloche devient dorée.
- Tant que la page d'administration est ouverte, l'application vérifie les nouvelles commandes **toutes les 30 secondes** et à chaque retour sur l'onglet. Une nouvelle commande déclenche un **message en bas de l'écran**, un **signal sonore** et une **notification du navigateur** (si autorisée), puis le tableau de bord et la liste se mettent à jour automatiquement (sans interrompre une saisie en cours).
- Aucune configuration n'est nécessaire. En revanche, il n'y a **pas d'alerte e-mail automatique** : cela demanderait un compte chez un service d'envoi (Brevo, Resend, etc.) et une clé à protéger côté serveur. Les notifications du navigateur peuvent être limitées sur certains téléphones ; le message à l'écran s'affiche dès que la page admin est ouverte.

### Comptes administrateurs (onglet Comptes)

Le compte administrateur actuel peut créer de nouveaux comptes, donner les droits à un compte Neon Auth existant, réinitialiser le mot de passe d'un autre administrateur (ses sessions sont fermées), retirer les droits d'un autre compte, supprimer un compte, et changer son propre mot de passe. Seul l'administrateur actuel voit les boutons « Retirer les droits » / « Supprimer le compte » sur les autres comptes.

### Ajuster la facture (négociation)

Les clients négocient souvent le prix : sur une commande **non annulée**, cliquez sur **« Ajuster la facture »**.

- Vous pouvez modifier le **prix unitaire** de chaque ligne, accorder une **remise** en GNF (ou utiliser les boutons rapides `−5 %`, `−10 %`, `−10 000`, `Supprimer la remise`), changer les **frais de livraison** et saisir un **motif** (repris sur la facture WhatsApp).
- Le sous-total, la remise et le **total à payer** sont recalculés en direct puis **recalculés côté serveur** à l'enregistrement (rien n'est accepté tel quel depuis le navigateur).
- La carte de la commande affiche alors le badge **« Facture ajustée »**, le détail de la remise, le nouveau total et l'ancien **total initial** barré.
- Le bouton **« Envoyer la facture »** ouvre WhatsApp avec un message prêt à envoyer : articles, prix négociés, sous-total, remise et motif, livraison, **TOTAL À PAYER**, mode de paiement.
- **Si le montant change alors que la commande était marquée « Payé »**, son paiement repasse automatiquement à **« Non payé »** (espèces) ou **« À vérifier »** (Orange Money), pour éviter d'encaisser un montant obsolète. Pensez à ajuster aussi la référence Orange Money dans le message si besoin.
- Le stock n'est pas modifié par une remise (seuls les prix et totaux changent).
- Une commande annulée doit d'abord être réactivée avant de pouvoir ajuster sa facture.

### Stock initial (provisoire)

Aucune quantité réelle n'a encore été fournie : la base a été remplie avec **10 exemplaires par produit simple** et **5 exemplaires par coloris** (56 coloris). **À ajuster dès que possible dans « Produits & stocks »** : il suffit de cliquer sur « Modifier » pour saisir les vraies quantités. Un produit passe automatiquement en « Rupture de stock » quand la somme de ses coloris (ou son stock simple) atteint 0.

### Photos

- **Méthode simple** : collez dans le champ Photo l'adresse d'une image déjà en ligne (une image du stockage Neon, ou un fichier du dossier local `detail/images/produits/`).
- **Téléverser une photo depuis l'ordinateur** : `npm run image -- "<fichier>" [nom-sur-le-site.jpg]` (voir section 6). La commande renvoie une adresse publique à coller dans le champ Photo de l'admin. Formats : jpg, jpeg, png, webp, avif, gif (100 Mio maximum).
- **Les 36 visuels du catalogue sont hébergés dans le stockage Neon** (bucket public `produits`) : les produits et les catégories pointent vers `https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits/<nom>.jpg`. Les originaux restent dans `detail/images/produits/` (copie de secours et images décoratives de la page) et les photos sont uniquement remplacées quand de nouvelles photos sont fournies.

---

## 5. Commandes, stock et paiements : mode d'emploi

1. Le client ajoute des pièces au panier (ajout rapide ou fiche produit avec coloris et quantité), choisit sa zone et son paiement, remplit nom, téléphone et adresse, puis valide.
2. La commande est enregistrée dans la base : le stock est décompté immédiatement (par coloris s'il y en a), le numéro est attribué, l'écran de confirmation s'affiche avec le récapitulatif et un bouton WhatsApp facultatif.
3. Dans l'admin → **Commandes**, la nouvelle commande apparaît avec le badge **Nouvelle**. Vous l'appelez ou lui écrivez sur WhatsApp pour confirmer, puis vous faites évoluer le statut : **Confirmée → Expédiée → Livrée**.
4. **Espèces** : le paiement reste « Non payé » jusqu'à la livraison ; vous le passez en « Payé » ensuite.
5. **Orange Money** : la commande arrive avec le paiement « À vérifier » et la référence saisie par le client. Vérifiez la réception sur votre compte Orange Money, puis choisissez **Payé** (ou **Refusé**).
6. **Annulation** : passer une commande en « Annulée » remet les articles en stock. La réactiver (autre statut) reprend le stock si disponible. Annuler deux fois ne double pas la remise en stock.
7. **Négociation** : voir « Ajuster la facture » (section 4) — puis « Envoyer la facture » par WhatsApp.

---

## 6. Outils de la base Neon (ligne de commande)

Prérequis : Node.js 20+ et la CLI Neon (`neon`, version 9.x), connectée avec le compte qui possède le projet (`neon auth`). Le projet est lié par le fichier `.neon` ; `neon link` a aussi généré **`.env.local`** (connexion PostgreSQL `DATABASE_URL`, URL Auth, URL Data API). Ces deux fichiers sont **privés et ignorés par git**.

```powershell
npm install

# Exécuter un fichier SQL (ou du SQL envoyé sur l'entrée standard)
npm run sql -- neon/sql/001_schema.sql
npm run sql -- neon/sql/002_facture.sql
npm run sql -- neon/sql/003_comptes.sql

# Remplir / mettre à jour le catalogue et les réglages depuis neon/seed/*.json
npm run seed
npm run seed -- --reset-catalogue   # ATTENTION : supprime puis recrée produits et coloris

# Comptes administrateurs
npm run admin -- list
npm run admin -- create [email] [mot-de-passe]   # crée le compte + ADMIN-LOGIN.local.txt
npm run admin -- promote <email>                 # ajoute un compte Neon Auth existant comme admin
npm run admin -- demote <email>                  # retire les droits admin

# Photos (bucket public « produits »)
npm run image -- "<fichier>" [nom-sur-le-site.jpg]
npm run image -- list
npm run image -- delete <nom-sur-le-site.jpg>

# Après une modification du schéma SQL
neon data-api refresh-schema
```

Notes :

- `npm run seed` sans option **ne touche pas au stock** des produits déjà présents ni à leur statut actif ; il met à jour le contenu (nom, prix, description, photo…) et crée les produits manquants. `--reset-catalogue` repart de zéro (les commandes passées gardent leurs lignes). Le bucket `produits` contient déjà les 36 visuels du catalogue ; `npm run image -- list` les affiche.
- `neon/seed/produits.json` et `neon/seed/reglages.json` sont générés à partir de `detail/js/produits.js` (catalogue de secours). En fonctionnement normal, **passez par l'administration** pour toute modification : la base fait foi.
- Requête SQL directe possible : `neon psql` (puis `select count(*) from public.commandes;`). Pour une sauvegarde, utilisez la console Neon (restauration à un instant donné / branches) ou `pg_dump` avec `DATABASE_URL`.
- `neon link`/`.env.local` : ne jamais committer `.env.local`, `.neon`, `ADMIN-LOGIN.local.txt` (déjà dans `.gitignore`).
- Après modification du schéma, **rafraîchir le cache** de la Data API (`neon data-api refresh-schema`), sinon les nouvelles fonctions/colonnes ne sont pas visibles.
- CORS de la Data API : `Access-Control-Allow-Origin: *` (aucun réglage par domaine nécessaire). Pour l'**authentification** Neon Auth, seuls les domaines de confiance listés sont acceptés (`neon neon-auth domain list`).

---

## 7. Contenu de secours et réglages par défaut

- `detail/js/produits.js` contient `CONFIG`, `CATEGORIES` et `PRODUITS` (36 pièces). Il sert de **catalogue de secours hors ligne** (si la base est injoignable) et de **source du seed**. Les valeurs qui y figurent encore ne sont plus la référence une fois la base en place : les réglages vivants sont dans l'admin.
- Les zones par défaut : `conakry` (15 000 GNF, 24 h), `regions` (45 000 GNF, 2 à 4 jours), `retrait` (0 GNF, le jour même). **Frais et délais provisoires, à valider** dans l'admin → Réglages.
- Coordonnées par défaut : WhatsApp `224620515293` (affiché `+224 620 51 52 93`), Orange Money `620 51 52 93`, e-mail **`alpha99.balde11@gmail.com`** (adresse réelle du compte administrateur, publiée sur la boutique en attendant une adresse professionnelle ; à modifier dans l'admin → Réglages), Conakry, lundi–samedi 9h–20h.
- Les textes de la page (accueil, maison, engagements, FAQ, livraison) restent dans `detail/index.html`. Les compteurs de catégories et le nombre de pièces affichés viennent du catalogue chargé ; en cas de changement du nombre de produits, vérifiez les textes fixes (« 36 pièces »).
- Catégories gérées par l'admin : `montres`, `parfums`, `coffrets`, `soins`.

---

## 8. Structure du dossier

```text
proje boutique/
├─ index.html                 Redirection vers detail/index.html (conserve ? et #)
├─ package.json               Scripts npm : sql, seed, admin, image
├─ neon/
│  ├─ sql/
│  │  ├─ 001_schema.sql       Schéma complet (tables, RLS, fonctions commande/stock/paiement)
│  │  ├─ 002_facture.sql      Remise et modification de facture (fonction modifier_facture_commande)
│  │  └─ 003_comptes.sql      Gestion des comptes administrateurs (promouvoir_admin / retirer_admin)
│  ├─ scripts/
│  │  ├─ sql.mjs              Exécute un fichier SQL sur la base
│  │  ├─ seed.mjs             Remplit le catalogue et les réglages
│  │  ├─ admin.mjs            Gère les comptes administrateurs
│  │  └─ image.mjs            Envoie / liste / supprime des photos (stockage Neon)
│  └─ seed/
│     ├─ produits.json        Catalogue de départ (36 produits, 56 coloris)
│     └─ reglages.json        Contact + zones de départ
├─ detail/
│  ├─ index.html              ⭐ Boutique — page unique complète
│  ├─ admin/
│  │  ├─ index.html           ⭐ Administration (connexion + application)
│  │  ├─ admin.css            Styles de l'administration
│  │  └─ admin.js             Logique : auth, commandes, factures, comptes, produits, réglages
│  ├─ css/
│  │  ├─ style.css            Styles de base (thème noir, or, ivoire, sable)
│  │  ├─ boutique.css         Ajouts : stock/rupture, confirmation, alerte, panier
│  │  └─ one-page.css         Couche page unique (ancrages, héros, modale, barre mobile)
│  ├─ js/
│  │  ├─ produits.js          Catalogue de secours + CONFIG (source du seed)
│  │  ├─ backend.js           URL Neon publiques + couche d'appel API (PulaaguAPI)
│  │  └─ app.js               Logique de la boutique (catalogue, panier, commande, confirmation)
│  ├─ images/produits/        Les 36 visuels produits actuels
│  ├─ favicon.svg             Icône d'onglet
│  ├─ README.md               Ce fichier
│  ├─ boutique.html, produit.html, panier.html, livraison.html, apropos.html, contact.html
│  │                          Anciennes pages : redirections lean vers la page unique
│  ├─ WhatsApp Image 2026-12-28…   Captures clients d'origine (exclues de git, ne pas publier)
│  └─ produit/                     Captures clients d'origine (exclues de git, ne pas publier)
└─ (privés, ignorés par git : .neon, .env.local, ADMIN-LOGIN.local.txt)
```

---

## 9. Mise en ligne et nom de domaine personnalisé

- **Publication actuelle** : GitHub Pages sert la branche `main` à la racine du dépôt. Après un `git push`, le site est mis à jour à l'adresse <https://alpha99balde11-cpu.github.io/pulaagu/detail/index.html> (compter une minute).
- **Nom de domaine personnalisé** : aucun domaine n'est encore acheté ni raccordé. Vérifié le 31/12/2026 : `pulaagu.com`, `pulaagu.fr` et `pulaagu.org` sont déjà pris (revendus ou stationnés) ; `pulaagu.gn`, `pulaagu.shop`, `pulaagu.store`, `pulaagu.net` et `pulaagu.boutique` ne répondent pas encore (probablement libres, à confirmer chez le registrar). Pour la Guinée, **`pulaagu.gn`** est le choix naturel (NIC Guinée / registraire local) ; sinon `.shop` ou `.store` s'achètent en ligne. Étapes quand le domaine est acheté (exemple `pulaagu.gn`, remplacer si autre domaine) :
  1. **DNS chez le registrar** : pour `@` (domaine nu), quatre enregistrements `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (et optionnellement `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`) ; pour `www`, un `CNAME` → `alpha99balde11-cpu.github.io`. Ne mettez pas de `CNAME` sur `@`.
  2. **GitHub** : dépôt `pulaagu` → Settings → Pages → Custom domain : `pulaagu.gn`, puis activez **Enforce HTTPS** (certificat délivré en quelques minutes ; GitHub crée le fichier `CNAME` dans le dépôt). Le site reste à `/detail/index.html` et `/detail/admin/` : `https://pulaagu.gn/detail/index.html`.
  3. **Ajoutez le domaine comme domaine de confiance Neon Auth**, sinon la connexion admin sera refusée depuis ce domaine :
     ```powershell
     neon neon-auth domain add https://pulaagu.gn
     neon neon-auth domain add https://www.pulaagu.gn
     neon neon-auth domain list
     ```
     (Gardez `https://alpha99balde11-cpu.github.io` dans la liste pour l'ancienne adresse et pour les scripts.)
  4. La Data API accepte déjà toutes les origines (`*`) ; le stockage est public. Mettez à jour les liens de ce README et, si vous le souhaitez, la ligne `ORIGINE` de `neon/scripts/admin.mjs` (utilisée seulement par les scripts en ligne de commande).
  5. Testez depuis le domaine : affichage de la boutique, passage d'une commande test, connexion à l'admin, ajustement d'une facture.
- **Sauvegarde avant mise à jour importante** : créez une branche de sauvegarde dans la console Neon.

---

## 10. Points à finaliser / valider

- [ ] **Stock réel** : saisir les vraies quantités dans l'admin (actuellement 10 par produit simple et 5 par coloris, à titre provisoire — seules les personnes qui gèrent la marchandise connaissent les quantités).
- [ ] **Nom de domaine** : aucun acheté pour l'instant ; voir la section 9 (`pulaagu.gn` semble disponible). L'achat et le paiement se font chez le registrar.
- [x] **E-mail public** : `alpha99.balde11@gmail.com` (adresse réelle, publiée sur la boutique) — remplaçable dans l'admin → Réglages dès qu'une adresse professionnelle existe.
- [ ] **Frais et délais de livraison** : Conakry 15 000 GNF / 24 h, régions 45 000 GNF / 2 à 4 jours, retrait gratuit / le jour même — valeurs par défaut à valider dans l'admin → Réglages.
- [ ] **Prix et prix barrés** : à vérifier dans l'admin.
- [x] **Alerte de nouvelle commande** : cloche dans l'admin → notifications du navigateur, son et message à l'écran, vérification toutes les 30 secondes (voir section 4). Pas d'alerte e-mail automatique : il faudrait un compte chez un service d'envoi (Brevo, Resend…) et une clé côté serveur.
- [ ] **Paiement Orange Money** : vérification manuelle uniquement (pas de paiement automatique). Ne marquez « Payé » qu'après vérification sur votre compte.
- [ ] **Textes** : relire Maison, FAQ, livraison, conditions de vente (mentions légales / CGV non incluses).
- [x] **Visuels** : les 36 photos du catalogue sont hébergées dans le stockage Neon (bucket `produits`) et servies depuis son adresse publique ; les remplacer par de nouvelles photos quand elles sont disponibles, via l'admin et `npm run image`.
- [ ] Ne jamais publier `ADMIN-LOGIN.local.txt`, `.env.local`, `.neon`, ni les captures clients (`detail/WhatsApp Image…`, `detail/produit/`).

---

## 11. Notes techniques

- **Aucune dépendance externe côté visiteur** : pas de Google Fonts, pas de CDN, pas de script tiers, pas de cookie publicitaire. Les seules requêtes sortantes sont les appels à Neon (boutique et admin) et l'ouverture de `wa.me/…` quand on clique sur un lien WhatsApp.
- **Mobile d'abord** : barre d'action fixe sous 760 px, menu burger sous 1120 px, modales en feuille glissante sur téléphone ; l'administration tient sur 390 px de large.
- **Accessibilité** : contrastes élevés, libellés de formulaires, textes alternatifs, boîtes de dialogue (`role="dialog"`, `aria-modal`), fermeture par Échap, respect de `prefers-reduced-motion`.
- **Navigateurs** : Chrome, Safari, Firefox et Edge récents (ordinateur, Android, iPhone).
- **Limites connues** : pas de compte client (commande invité uniquement) ; pas de paiement automatique ; pas d'envoi d'e-mails (les alertes de nouvelles commandes sont des notifications du navigateur dans l'admin) ; une seule langue (français) ; une seule monnaie (GNF).
- **Anomalie Neon corrigée côté client** : la toute première lecture authentifiée qui suit l'émission d'un jeton peut, rarement, revenir vide un court instant ; l'admin réessaie automatiquement (`verifierAdmin`, `chargerCommandes`, `apiListe`).
- **Coordonnées de la base** (utiles en cas d'intervention) : projet `weathered-shape-50098048`, branche `main` = `br-raspy-silence-bgkx3nvb`, endpoint `ep-polished-queen-bg0kzygg`, base `neondb`.
