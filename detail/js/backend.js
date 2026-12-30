/* =========================================================
   PULAAGU — Accès à la boutique en ligne (Neon)
   - catalogue, réglages : lecture publique via la Data API
   - commande : fonction serveur creer_commande (prix et stock
     calculés côté serveur)
   Les URL ci-dessous sont publiques (elles sont de toute façon
   visibles dans le navigateur). Aucun secret n'est stocké ici.
   ========================================================= */
window.PULAAGU_BACKEND = {
  dataUrl: "https://ep-polished-queen-bg0kzygg.apirest.c-9.eu-central-1.aws.neon.tech/neondb/rest/v1",
  authUrl: "https://ep-polished-queen-bg0kzygg.neonauth.c-9.eu-central-1.aws.neon.tech/neondb/auth",
  stockageUrl: "https://br-raspy-silence-bgkx3nvb.storage.c-9.eu-central-1.aws.neon.tech/produits",
  delai: 12000
};

window.PulaaguAPI = (function () {
  "use strict";

  const B = window.PULAAGU_BACKEND;
  const CLE_JETON = "pulaagu_jeton_anon_v1";

  function lireExp(jwt) {
    try {
      const p = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = JSON.parse(decodeURIComponent(escape(atob(p))));
      return Number(json.exp) || 0;
    } catch (e) {
      return 0;
    }
  }

  async function avecDelai(promesse) {
    let minuteur;
    const delai = new Promise(function (_, rejeter) {
      minuteur = setTimeout(function () { rejeter(new Error("delai")); }, B.delai);
    });
    try {
      return await Promise.race([promesse, delai]);
    } finally {
      clearTimeout(minuteur);
    }
  }

  /* Jeton anonyme (lecture du catalogue + création de commande), valable ~1 h. */
  async function jetonAnonyme(forcer) {
    if (!forcer) {
      try {
        const cache = JSON.parse(sessionStorage.getItem(CLE_JETON) || "null");
        if (cache && cache.token && cache.exp - 120 > Date.now() / 1000) return cache.token;
      } catch (e) {}
    }
    const reponse = await avecDelai(fetch(B.authUrl + "/token/anonymous", {
      method: "GET",
      headers: { accept: "application/json" }
    }));
    if (!reponse.ok) throw new Error("Connexion à la boutique impossible.");
    const donnees = await reponse.json();
    if (!donnees || !donnees.token) throw new Error("Connexion à la boutique impossible.");
    try {
      sessionStorage.setItem(CLE_JETON, JSON.stringify({ token: donnees.token, exp: lireExp(donnees.token) }));
    } catch (e) {}
    return donnees.token;
  }

  async function lireErreur(reponse) {
    let message = "";
    try {
      const json = await reponse.json();
      message = json && (json.message || json.error_description || json.error);
    } catch (e) {}
    return message || ("Erreur " + reponse.status);
  }

  /* Appel public à la Data API (jeton anonyme, nouvelle tentative si expiré). */
  async function public_(chemin, options) {
    options = options || {};
    let jeton = await jetonAnonyme(false);
    for (let essai = 0; essai < 2; essai++) {
      const entetes = { accept: "application/json", authorization: "Bearer " + jeton };
      if (options.corps !== undefined) entetes["content-type"] = "application/json";
      const reponse = await avecDelai(fetch(B.dataUrl + chemin, {
        method: options.methode || "GET",
        headers: entetes,
        body: options.corps !== undefined ? JSON.stringify(options.corps) : undefined
      }));
      if (reponse.status === 401 && essai === 0) {
        jeton = await jetonAnonyme(true);
        continue;
      }
      if (!reponse.ok) throw new Error(await lireErreur(reponse));
      if (reponse.status === 204) return null;
      const texte = await reponse.text();
      return texte ? JSON.parse(texte) : null;
    }
    throw new Error("Connexion à la boutique impossible.");
  }

  /* Charge le catalogue actif et les réglages, et les met au format de l'application. */
  async function chargerBoutique() {
    const resultats = await Promise.all([
      public_("/produits?select=id,nom,sous_titre,categorie,prix,prix_barre,badge,vedette,image,description,details,stock,ordre&actif=eq.true&order=ordre.asc"),
      public_("/variantes?select=produit_id,nom,stock,ordre&order=ordre.asc"),
      public_("/reglages?select=cle,valeur")
    ]);
    const bruts = Array.isArray(resultats[0]) ? resultats[0] : [];
    const variantes = Array.isArray(resultats[1]) ? resultats[1] : [];
    const reglages = {};
    (Array.isArray(resultats[2]) ? resultats[2] : []).forEach(function (r) { reglages[r.cle] = r.valeur; });

    const parProduit = {};
    variantes.forEach(function (v) {
      (parProduit[v.produit_id] = parProduit[v.produit_id] || []).push(v);
    });

    const produits = bruts.map(function (p) {
      const vars = (parProduit[p.id] || []).slice().sort(function (a, b) { return (a.ordre || 0) - (b.ordre || 0); });
      const stocks = {};
      vars.forEach(function (v) { stocks[v.nom] = Math.max(0, Number(v.stock) || 0); });
      const stock = vars.length
        ? vars.reduce(function (s, v) { return s + Math.max(0, Number(v.stock) || 0); }, 0)
        : Math.max(0, Number(p.stock) || 0);
      return {
        id: p.id,
        nom: p.nom,
        sousTitre: p.sous_titre || "",
        categorie: p.categorie,
        prix: Number(p.prix) || 0,
        prixBarre: p.prix_barre ? Number(p.prix_barre) : null,
        badge: p.badge || "",
        vedette: !!p.vedette,
        image: p.image || "",
        description: p.description || "",
        details: Array.isArray(p.details) ? p.details : [],
        stock: stock,
        enStock: stock > 0,
        variantes: vars.length ? { nom: "Coloris", options: vars.map(function (v) { return v.nom; }), stocks: stocks } : null
      };
    });

    const contact = reglages.contact || {};
    const zones = {};
    (Array.isArray(reglages.zones) ? reglages.zones : []).forEach(function (z) {
      if (z && z.id) zones[z.id] = { label: z.label || z.id, frais: Math.max(0, Number(z.frais) || 0), delai: z.delai || "" };
    });

    return { produits: produits, contact: contact, zones: zones };
  }

  /* Crée la commande côté serveur. Renvoie le récapitulatif (numéro, totaux, lignes). */
  async function creerCommande(commande, lignes) {
    return public_("/rpc/creer_commande", {
      methode: "POST",
      corps: { p_commande: commande, p_lignes: lignes }
    });
  }

  return {
    jetonAnonyme: jetonAnonyme,
    chargerBoutique: chargerBoutique,
    creerCommande: creerCommande,
    requetePublique: public_
  };
})();
