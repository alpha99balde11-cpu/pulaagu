/* =========================================================
   PULAAGU — Administration
   Connexion : Neon Auth (e-mail + mot de passe, session par cookie)
   Données : Neon Data API (PostgREST) avec RLS — seul un compte
   présent dans public.administrateurs peut lire/modifier.

   Aucune donnée secrète n'est stockée dans ce fichier : les URL
   publiques viennent de ../js/backend.js.
   ========================================================= */
(function () {
  "use strict";

  const B = window.PULAAGU_BACKEND || {};
  const AUTH = String(B.authUrl || "").replace(/\/+$/, "");
  const API = String(B.dataUrl || "").replace(/\/+$/, "");

  /* ---------- Raccourcis & utilitaires ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function echapper(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nombre(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function formatPrix(n) {
    return nombre(n) + " GNF";
  }
  function normaliser(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  /* Les chemins relatifs du catalogue (images/produits/…) sont relatifs à detail/. */
  function urlImage(src) {
    const s = String(src || "").trim();
    if (!s) return "";
    if (/^(https?:|data:|\/)/i.test(s)) return s;
    return "../" + s.replace(/^\.\//, "");
  }
  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) +
      " · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function entier(v, defaut) {
    const n = parseInt(String(v == null ? "" : v).replace(/\s/g, ""), 10);
    return isNaN(n) ? (defaut === undefined ? 0 : defaut) : n;
  }
  function decoderJwt(jwt) {
    try {
      const p = String(jwt).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(p);
      let pct = "";
      for (let i = 0; i < bin.length; i++) pct += "%" + ("00" + bin.charCodeAt(i).toString(16)).slice(-2);
      return JSON.parse(decodeURIComponent(pct));
    } catch (e) {
      return {};
    }
  }
  function toast(message, duree) {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    requestAnimationFrame(function () { el.classList.add("visible"); });
    clearTimeout(toast._t);
    const ms = Number(duree) > 0 ? Number(duree) : 3000;
    toast._t = setTimeout(function () { el.classList.remove("visible"); }, ms);
  }

  const ICONES = {
    recherche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="width:14px;height:14px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>'
  };

  const STATUTS = {
    nouvelle: "Nouvelle",
    confirmee: "Confirmée",
    expediee: "Expédiée",
    livree: "Livrée",
    annulee: "Annulée"
  };
  const PAIEMENTS = {
    non_paye: "Non payé",
    a_verifier: "À vérifier",
    paye: "Payé",
    refuse: "Refusé"
  };
  const CATEGORIES = [
    { id: "montres", nom: "Montres" },
    { id: "parfums", nom: "Parfums & flacons" },
    { id: "coffrets", nom: "Coffrets & écrins" },
    { id: "soins", nom: "Soins de l'homme" }
  ];

  /* ---------- État ---------- */
  let jeton = null;
  let expirationJeton = 0;
  let utilisateur = null;
  let minuteurJeton = null;
  let minuteurCommandes = null;
  let idsCommandes = {};
  let idsSignalees = {};
  let contexteAudio = null;
  let surveillanceEnCours = false;
  let editionProduit = null; /* { mode: "creation"|"edition", id, variantesInitiales: [{id}] } */
  let editionFacture = null; /* { id } : commande dont la facture est en cours d'ajustement */
  let reinitialisationMdp = null; /* { id, email } : admin dont le mot de passe est réinitialisé */

  const etat = {
    onglet: "tableau",
    commandes: [],
    lignes: [],
    produits: [],
    variantes: [],
    reglages: {},
    administrateurs: [],
    filtreStatut: "tous",
    rechercheCommande: "",
    rechercheProduit: "",
    pret: false
  };

  function attendre(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  /* Le premier appel authentifié juste après l'émission du JWT peut, rarement,
     renvoyer une réponse vide ou false de façon transitoire. On retente. */
  async function verifierAdmin() {
    for (let essai = 0; essai < 5; essai++) {
      if (essai > 0) await attendre(400 * essai);
      const reponse = await api("/rpc/est_admin", { methode: "POST", corps: {} });
      if (reponse === true) return true;
    }
    return false;
  }

  /* ---------- Authentification ---------- */
  function decoderErreur(json, defaut) {
    if (!json) return defaut;
    return json.message || json.error_description || json.error || defaut;
  }

  async function rafraichirJeton() {
    const r = await fetch(AUTH + "/token", {
      method: "GET",
      credentials: "include",
      headers: { accept: "application/json" }
    });
    if (!r.ok) throw new Error("session");
    const d = await r.json();
    if (!d || !d.token) throw new Error("session");
    jeton = d.token;
    expirationJeton = Number(decoderJwt(jeton).exp) || (Math.floor(Date.now() / 1000) + 900);
    return jeton;
  }

  async function jetonValide() {
    if (!jeton || expirationJeton - 60 <= Math.floor(Date.now() / 1000)) {
      await rafraichirJeton();
    }
    return jeton;
  }

  async function lireErreur(reponse) {
    let message = "";
    try {
      const json = await reponse.json();
      message = decoderErreur(json, "");
    } catch (e) {}
    return message || ("Erreur " + reponse.status);
  }

  /* Appel Data API en tant qu'administrateur (JWT rafraîchi si besoin). */
  async function api(chemin, options) {
    options = options || {};
    for (let essai = 0; essai < 2; essai++) {
      let t;
      try {
        t = await jetonValide();
      } catch (e) {
        sessionExpiree();
        throw new Error("Votre session a expiré. Merci de vous reconnecter.");
      }
      const entetes = { accept: "application/json", authorization: "Bearer " + t };
      if (options.corps !== undefined) entetes["content-type"] = "application/json";
      if (options.prefer) entetes.Prefer = options.prefer;
      const reponse = await fetch(API + chemin, {
        method: options.methode || "GET",
        headers: entetes,
        body: options.corps !== undefined ? JSON.stringify(options.corps) : undefined
      });
      if (reponse.status === 401 && essai === 0) {
        try {
          await rafraichirJeton();
        } catch (e) {
          sessionExpiree();
          throw new Error("Votre session a expiré. Merci de vous reconnecter.");
        }
        continue;
      }
      if (!reponse.ok) {
        const msg = await lireErreur(reponse);
        if (reponse.status === 401 || reponse.status === 403) {
          throw new Error(msg || "Accès refusé.");
        }
        throw new Error(msg);
      }
      if (reponse.status === 204) return null;
      const texte = await reponse.text();
      return texte ? JSON.parse(texte) : null;
    }
    throw new Error("Connexion au serveur impossible.");
  }

  async function appelerSignOut() {
    try {
      await fetch(AUTH + "/sign-out", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: "{}"
      });
    } catch (e) {}
  }

  function arreterMinuteurJeton() {
    clearInterval(minuteurJeton);
    minuteurJeton = null;
  }

  /* ---------- Alertes de nouvelles commandes ---------- */
  function arreterSurveillanceCommandes() {
    if (minuteurCommandes) {
      clearInterval(minuteurCommandes);
      minuteurCommandes = null;
    }
  }

  function jouerAlerte() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!contexteAudio) contexteAudio = new AC();
      if (contexteAudio.state === "suspended") contexteAudio.resume();
      const t0 = contexteAudio.currentTime;
      [880, 1174.66].forEach(function (f, i) {
        const o = contexteAudio.createOscillator();
        const g = contexteAudio.createGain();
        o.type = "sine";
        o.frequency.value = f;
        const debut = t0 + i * 0.18;
        g.gain.setValueAtTime(0.0001, debut);
        g.gain.exponentialRampToValueAtTime(0.16, debut + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, debut + 0.17);
        o.connect(g);
        g.connect(contexteAudio.destination);
        o.start(debut);
        o.stop(debut + 0.18);
      });
    } catch (e) {}
  }

  function signalerNouvelleCommande(c) {
    const mode = c.paiement === "orange_money" ? "Orange Money" : "espèces à la livraison";
    toast("Nouvelle commande " + c.numero + " — " + c.client_nom + " · " + formatPrix(c.total) + " · " + mode, 9000);
    jouerAlerte();
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        const n = new Notification("PULAAGU — Nouvelle commande " + c.numero, {
          body: c.client_nom + " · " + formatPrix(c.total) + " · " + mode,
          tag: "pulaagu-commande-" + c.id,
          icon: "../favicon.svg"
        });
        n.onclick = function () {
          try { window.focus(); } catch (e) {}
          n.close();
        };
      } catch (e) {}
    }
  }

  function majBoutonAlertes() {
    const b = $("[data-action='alertes']");
    if (!b) return;
    if (!("Notification" in window)) {
      b.hidden = true;
      return;
    }
    b.hidden = false;
    const p = Notification.permission;
    const actif = p === "granted";
    b.classList.toggle("est-active", actif);
    b.setAttribute("aria-pressed", actif ? "true" : "false");
    const titre = actif
      ? "Alertes de nouvelles commandes activées (cliquer pour tester)"
      : p === "denied"
        ? "Notifications bloquées dans ce navigateur : autorisez-les dans les réglages du site"
        : "Activer les alertes de nouvelles commandes";
    b.title = titre;
    b.setAttribute("aria-label", titre);
  }

  async function activerAlertes() {
    if (!("Notification" in window)) {
      toast("Ce navigateur ne prend pas en charge les notifications.");
      return;
    }
    if (Notification.permission === "granted") {
      toast("Alertes de nouvelles commandes déjà activées sur cet appareil.");
      try {
        new Notification("PULAAGU — Alertes activées", { body: "Vous serez prévenu ici à chaque nouvelle commande.", tag: "pulaagu-alertes", icon: "../favicon.svg" });
      } catch (e) {}
      return;
    }
    if (Notification.permission === "denied") {
      toast("Notifications bloquées : autorisez-les dans les réglages du site de votre navigateur.");
      return;
    }
    try {
      const p = await Notification.requestPermission();
      majBoutonAlertes();
      if (p === "granted") {
        toast("Alertes activées : vous serez prévenu à chaque nouvelle commande.");
        try {
          new Notification("PULAAGU — Alertes activées", { body: "Vous serez prévenu ici à chaque nouvelle commande.", tag: "pulaagu-alertes", icon: "../favicon.svg" });
        } catch (e) {}
      } else {
        toast("Alertes non activées. Les nouvelles commandes restent visibles dans l'admin.");
      }
    } catch (e) {
      toast("Impossible d'activer les alertes sur ce navigateur.");
    }
  }

  function estEnSaisie() {
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    const modale = $("#admin-modale");
    return !!(modale && !modale.hidden);
  }

  async function verifierNouvellesCommandes() {
    if (surveillanceEnCours || !jeton || !utilisateur || !etat.pret) return;
    surveillanceEnCours = true;
    try {
      let liste;
      try {
        liste = await api("/commandes?select=id,numero,client_nom,total,paiement,paiement_statut,statut,cree_le&order=cree_le.desc&limit=20");
      } catch (e) {
        return;
      }
      if (!Array.isArray(liste)) return;
      const nouvelles = [];
      liste.slice().reverse().forEach(function (c) {
        if (c && c.id && !idsCommandes[c.id] && !idsSignalees[c.id]) {
          idsSignalees[c.id] = true;
          nouvelles.push(c);
        }
      });
      nouvelles.forEach(signalerNouvelleCommande);
      const attente = liste.some(function (c) { return c && c.id && !idsCommandes[c.id]; });
      if (attente && !estEnSaisie()) {
        try { await rechargerEtRendre(); } catch (e) {}
      }
    } finally {
      surveillanceEnCours = false;
    }
  }

  function demarrerSurveillanceCommandes() {
    arreterSurveillanceCommandes();
    minuteurCommandes = setInterval(function () { verifierNouvellesCommandes(); }, 30000);
  }

  function sessionExpiree() {
    arreterMinuteurJeton();
    arreterSurveillanceCommandes();
    jeton = null;
    expirationJeton = 0;
    utilisateur = null;
    etat.pret = false;
    fermerModale();
    afficherConnexion("Votre session a expiré. Merci de vous reconnecter.");
  }

  function afficherConnexion(message) {
    arreterSurveillanceCommandes();
    $("#admin-top").hidden = true;
    $("#vue-admin").hidden = true;
    $("#vue-connexion").hidden = false;
    const alerte = $("[data-login-erreur]");
    if (alerte) {
      alerte.hidden = !message;
      alerte.textContent = message || "";
    }
    const champ = $("#admin-email");
    if (champ) setTimeout(function () { try { champ.focus(); } catch (e) {} }, 60);
  }

  function entrerAdmin() {
    const infos = decoderJwt(jeton || "");
    utilisateur = { email: infos.email || "", id: infos.sub || infos.id || "" };
    $$("[data-admin-email]").forEach(function (el) { el.textContent = utilisateur.email; });
    $("#vue-connexion").hidden = true;
    $("#admin-top").hidden = false;
    $("#vue-admin").hidden = false;
    etat.pret = false;
    idsCommandes = {};
    idsSignalees = {};
    majBoutonAlertes();
    rendreOnglets();
    $("#admin-contenu").innerHTML = '<div class="admin-chargement"><span class="attente" aria-hidden="true"></span> Chargement de l\'administration…</div>';
    arreterMinuteurJeton();
    minuteurJeton = setInterval(async function () {
      try { await rafraichirJeton(); } catch (e) { /* géré au prochain appel */ }
    }, 12 * 60 * 1000);
    chargerDonnees().then(function () {
      rendreTout();
      majBoutonAlertes();
      demarrerSurveillanceCommandes();
    }).catch(function (err) {
      if (jeton) {
        $("#admin-contenu").innerHTML = '<div class="alerte">' + echapper(err.message || "Chargement impossible.") +
          '</div><button type="button" class="btn btn--or btn--admin" data-action="recharger">Réessayer</button>';
      }
    });
  }

  async function soumettreConnexion(e) {
    if (e) e.preventDefault();
    const email = ($("#admin-email").value || "").trim();
    const motDePasse = $("#admin-mdp").value || "";
    const alerte = $("[data-login-erreur]");
    const bouton = $("[data-connexion-btn]");
    const erreur = function (msg) {
      alerte.hidden = !msg;
      alerte.textContent = msg || "";
    };
    erreur("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !motDePasse) {
      erreur("Merci d'indiquer votre e-mail et votre mot de passe.");
      return;
    }
    if (bouton) {
      bouton.disabled = true;
      bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Connexion…';
    }
    try {
      const reponse = await fetch(AUTH + "/sign-in/email", {
        method: "POST",
        credentials: "include",
        headers: { accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({ email: email, password: motDePasse, rememberMe: true })
      });
      if (!reponse.ok) {
        let msg = "";
        try { msg = decoderErreur(await reponse.json(), ""); } catch (e2) {}
        if (reponse.status === 401 || reponse.status === 400 || reponse.status === 403) {
          throw new Error("E-mail ou mot de passe incorrect.");
        }
        throw new Error(msg || "Connexion impossible pour le moment. Réessayez.");
      }
      await rafraichirJeton();
      const estAdmin = await verifierAdmin();
      if (!estAdmin) {
        await appelerSignOut();
        jeton = null;
        throw new Error("Ce compte n'a pas accès à l'administration.");
      }
      $("#admin-mdp").value = "";
      entrerAdmin();
    } catch (err) {
      jeton = null;
      let message = err && err.message ? String(err.message) : "";
      if (!message || /failed to fetch|network|load failed/i.test(message)) {
        message = "Connexion au serveur impossible. Vérifiez votre connexion Internet puis réessayez.";
      }
      erreur(message);
    } finally {
      if (bouton) {
        bouton.disabled = false;
        bouton.textContent = "Se connecter";
      }
    }
  }

  async function deconnexion() {
    if (!window.confirm("Se déconnecter de l'espace administrateur ?")) return;
    arreterMinuteurJeton();
    arreterSurveillanceCommandes();
    idsCommandes = {};
    idsSignalees = {};
    await appelerSignOut();
    jeton = null;
    expirationJeton = 0;
    utilisateur = null;
    etat.pret = false;
    etat.commandes = [];
    etat.lignes = [];
    etat.produits = [];
    etat.variantes = [];
    etat.reglages = {};
    etat.administrateurs = [];
    afficherConnexion("");
  }

  /* ---------- Chargement des données ---------- */
  async function chargerCommandes() {
    let liste = await api("/commandes?select=*&order=cree_le.desc");
    liste = Array.isArray(liste) ? liste : [];
    /* Rare côté Data API : la toute première lecture après émission du JWT peut
       revenir vide à tort. On retente deux fois avant de conclure. */
    for (let essai = 1; essai <= 4 && liste.length === 0; essai++) {
      await attendre(400 * essai);
      const relance = await api("/commandes?select=*&order=cree_le.desc");
      if (Array.isArray(relance) && relance.length) { liste = relance; break; }
    }
    return liste;
  }

  /* Lecture d'une liste avec nouvelle tentative si la réponse paraît anormalement vide. */
  async function apiListe(chemin, minimum) {
    const mini = minimum === undefined ? 1 : minimum;
    let res = await api(chemin);
    for (let essai = 1; essai <= 4 && (!Array.isArray(res) || res.length < mini); essai++) {
      await attendre(350 * essai);
      res = await api(chemin);
    }
    return Array.isArray(res) ? res : [];
  }

  async function chargerDonnees() {
    const resultats = await Promise.all([
      chargerCommandes(),
      apiListe("/lignes_commande?select=*&order=id.asc", 0),
      apiListe("/produits?select=*&order=ordre.asc", 1),
      apiListe("/variantes?select=*&order=ordre.asc,id.asc", 1),
      apiListe("/reglages?select=*", 1),
      apiListe("/administrateurs?select=*&order=cree_le.asc", 1)
    ]);
    etat.commandes = Array.isArray(resultats[0]) ? resultats[0] : [];
    etat.lignes = Array.isArray(resultats[1]) ? resultats[1] : [];
    if (etat.commandes.length && !etat.lignes.length) {
      for (let essai = 1; essai <= 3 && !etat.lignes.length; essai++) {
        await attendre(350 * essai);
        const relance = await api("/lignes_commande?select=*&order=id.asc");
        if (Array.isArray(relance) && relance.length) etat.lignes = relance;
      }
    }
    etat.produits = Array.isArray(resultats[2]) ? resultats[2] : [];
    etat.variantes = Array.isArray(resultats[3]) ? resultats[3] : [];
    etat.reglages = {};
    (Array.isArray(resultats[4]) ? resultats[4] : []).forEach(function (r) {
      etat.reglages[r.cle] = r.valeur;
    });
    etat.administrateurs = Array.isArray(resultats[5]) ? resultats[5] : [];
    etat.pret = true;
  }

  /* ---------- Aides données ---------- */
  function variantesDe(produitId) {
    return etat.variantes
      .filter(function (v) { return v.produit_id === produitId; })
      .sort(function (a, b) { return (a.ordre || 0) - (b.ordre || 0) || (a.id || 0) - (b.id || 0); });
  }
  function stockProduit(p) {
    const vs = variantesDe(p.id);
    if (vs.length) return vs.reduce(function (s, v) { return s + Math.max(0, Number(v.stock) || 0); }, 0);
    return Math.max(0, Number(p.stock) || 0);
  }
  function lignesDe(commandeId) {
    return etat.lignes
      .filter(function (l) { return l.commande_id === commandeId; })
      .sort(function (a, b) { return (a.id || 0) - (b.id || 0); });
  }
  function zones() {
    return Array.isArray(etat.reglages.zones) ? etat.reglages.zones : [];
  }
  function libelleZone(id) {
    const z = zones().find(function (x) { return x && x.id === id; });
    return z ? (z.label || id) : id;
  }
  function categorieNom(id) {
    const c = CATEGORIES.find(function (x) { return x.id === id; });
    return c ? c.nom : id;
  }
  function numeroInternational(tel) {
    let d = String(tel || "").replace(/[^0-9]/g, "");
    if (d.length === 9 && d.charAt(0) === "6") d = "224" + d;
    else if (d.length === 10 && d.charAt(0) === "0") d = "224" + d.slice(1);
    return d;
  }

  /* ---------- Onglets ---------- */
  const ONGLETS = [
    { id: "tableau", nom: "Tableau de bord" },
    { id: "commandes", nom: "Commandes" },
    { id: "produits", nom: "Produits & stocks" },
    { id: "reglages", nom: "Réglages" },
    { id: "comptes", nom: "Comptes" }
  ];

  function rendreOnglets() {
    const nav = $("#admin-onglets");
    if (!nav) return;
    const nouvelles = etat.commandes.filter(function (c) { return c.statut === "nouvelle"; }).length;
    nav.innerHTML = ONGLETS.map(function (o) {
      const actif = etat.onglet === o.id;
      const pastille = o.id === "commandes" && nouvelles > 0
        ? '<span class="admin-onglet__pastille" aria-label="' + nouvelles + ' nouvelle(s)">' + nouvelles + "</span>"
        : "";
      return '<button type="button" class="admin-onglet' + (actif ? " est-actif" : "") + '" data-onglet="' + o.id + '" aria-pressed="' + actif + '">' +
        echapper(o.nom) + pastille + "</button>";
    }).join("");
  }

  function rendreTout() {
    if (etat.pret) {
      idsCommandes = {};
      etat.commandes.forEach(function (c) { idsCommandes[c.id] = true; });
    }
    rendreOnglets();
    const cible = $("#admin-contenu");
    if (!cible) return;
    if (!etat.pret) {
      cible.innerHTML = '<div class="admin-chargement"><span class="attente" aria-hidden="true"></span> Chargement…</div>';
      return;
    }
    if (etat.onglet === "tableau") rendreTableau();
    else if (etat.onglet === "commandes") rendreCommandes();
    else if (etat.onglet === "produits") rendreProduits();
    else if (etat.onglet === "comptes") rendreComptes();
    else rendreReglages();
  }

  async function rechargerEtRendre() {
    await chargerDonnees();
    rendreTout();
  }

  /* ---------- Badges ---------- */
  function badgeStatut(statut) {
    const classe = STATUTS[statut] ? statut : "nouvelle";
    return '<span class="badge badge--' + classe + '">' + echapper(STATUTS[statut] || statut || "—") + "</span>";
  }
  function badgePaiement(c) {
    const libelle = PAIEMENTS[c.paiement_statut] || c.paiement_statut || "—";
    const classe = c.paiement_statut === "paye" ? "paiement-ok"
      : c.paiement_statut === "refuse" ? "paiement-refuse"
      : c.paiement_statut === "a_verifier" ? "paiement-attente" : "inactif";
    return '<span class="badge badge--' + classe + '">' + echapper(libelle) + "</span>";
  }

  /* ---------- Tableau de bord ---------- */
  function rendreTableau() {
    const cible = $("#admin-contenu");
    const commandes = etat.commandes;
    const nouvelles = commandes.filter(function (c) { return c.statut === "nouvelle"; });
    const aVerifier = commandes.filter(function (c) { return c.paiement === "orange_money" && c.paiement_statut === "a_verifier"; });
    const enCours = commandes.filter(function (c) { return c.statut === "confirmee" || c.statut === "expediee"; });
    const caLivre = commandes.filter(function (c) { return c.statut === "livree"; })
      .reduce(function (s, c) { return s + (Number(c.total) || 0); }, 0);
    const dernieres = commandes.slice(0, 5);
    const alertes = etat.produits
      .filter(function (p) { return p.actif && stockProduit(p) <= 2; })
      .sort(function (a, b) { return stockProduit(a) - stockProduit(b); });
    const actifs = etat.produits.filter(function (p) { return p.actif; }).length;

    cible.innerHTML =
      '<div class="admin-section__entete">' +
        "<div><h1>Bonjour" + (utilisateur && utilisateur.email ? "" : "") + ", <em>vue d'ensemble.</em></h1>" +
        "<p>Les commandes en ligne arrivent ici dès qu'un client valide son panier. Les stocks sont décomptés automatiquement.</p></div>" +
        '<div class="admin-actions"><button type="button" class="btn btn--contour-sombre btn--admin" data-action="recharger">Actualiser</button></div>' +
      "</div>" +
      '<div class="admin-cartes">' +
        '<div class="admin-carte admin-carte--or"><span class="admin-carte__label">Nouvelles commandes</span><span class="admin-carte__valeur">' + nouvelles.length + '</span><p class="admin-carte__note">À confirmer avec le client</p></div>' +
        '<div class="admin-carte"><span class="admin-carte__label">Paiements à vérifier</span><span class="admin-carte__valeur">' + aVerifier.length + '</span><p class="admin-carte__note">Orange Money en attente</p></div>' +
        '<div class="admin-carte"><span class="admin-carte__label">Commandes en cours</span><span class="admin-carte__valeur">' + enCours.length + '</span><p class="admin-carte__note">Confirmées ou expédiées</p></div>' +
        '<div class="admin-carte"><span class="admin-carte__label">Chiffre d\'affaires livré</span><span class="admin-carte__valeur">' + nombre(caLivre) + '</span><p class="admin-carte__note">GNF · commandes livrées</p></div>' +
      "</div>" +
      '<div class="admin-deux-colonnes">' +
        '<section class="admin-bloc">' +
          '<div class="admin-bloc__titre"><h2>Dernières commandes</h2>' +
            '<button type="button" class="btn-admin-petit" data-onglet="commandes">Tout voir</button></div>' +
          (dernieres.length
            ? '<ul class="admin-mini-liste">' + dernieres.map(function (c) {
                return "<li><span><b>" + echapper(c.numero) + "</b> · " + echapper(c.client_nom) + "<small>" + echapper(formatDate(c.cree_le)) + " · " + echapper(libelleZone(c.zone)) + "</small></span>" +
                  '<span style="text-align:right;white-space:nowrap">' + badgeStatut(c.statut) + "<br><small>" + formatPrix(c.total) + "</small></span></li>";
              }).join("") + "</ul>"
            : '<p class="admin-vide">Aucune commande pour le moment. Dès qu\'un client valide son panier sur la boutique, la commande apparaît ici.</p>') +
        "</section>" +
        '<section class="admin-bloc">' +
          '<div class="admin-bloc__titre"><h2>Stocks à surveiller</h2><span class="badge">' + actifs + " produits actifs</span></div>" +
          (alertes.length
            ? '<ul class="admin-mini-liste">' + alertes.slice(0, 8).map(function (p) {
                const st = stockProduit(p);
                return "<li><span><b>" + echapper(p.nom) + "</b><small>" + echapper(categorieNom(p.categorie)) + "</small></span>" +
                  '<span class="badge ' + (st === 0 ? "badge--rupture" : "") + '">' + (st === 0 ? "Rupture" : st + " restant" + (st > 1 ? "s" : "")) + "</span></li>";
              }).join("") + "</ul>"
            : '<p class="admin-vide">Aucune alerte : tous les produits actifs ont plus de 2 exemplaires en stock.</p>') +
        "</section>" +
      "</div>";
  }

  /* ---------- Commandes ---------- */
  function rendreCommandes() {
    const cible = $("#admin-contenu");
    const tous = etat.commandes;
    const compte = function (statut) {
      return statut === "tous" ? tous.length : tous.filter(function (c) { return c.statut === statut; }).length;
    };
    const filtres = [{ id: "tous", nom: "Toutes" }].concat(Object.keys(STATUTS).map(function (id) {
      return { id: id, nom: STATUTS[id] };
    }));
    const q = normaliser(etat.rechercheCommande.trim());
    let liste = tous.filter(function (c) { return etat.filtreStatut === "tous" || c.statut === etat.filtreStatut; });
    if (q) {
      liste = liste.filter(function (c) {
        const lignes = lignesDe(c.id).map(function (l) { return l.nom_produit; }).join(" ");
        return normaliser([c.numero, c.client_nom, c.client_telephone, c.zone, c.adresse, c.reference_paiement, lignes].join(" ")).indexOf(q) !== -1;
      });
    }

    cible.innerHTML =
      '<div class="admin-section__entete">' +
        "<div><h1>Commandes <em>clients.</em></h1>" +
        "<p>Changez le statut au fil de la livraison. Annuler une commande remet automatiquement les articles en stock. Les paiements Orange Money sont à vérifier manuellement avant d'être marqués payés.</p></div>" +
        '<div class="admin-actions"><button type="button" class="btn btn--contour-sombre btn--admin" data-action="recharger">Actualiser</button></div>' +
      "</div>" +
      '<div class="commandes-outils">' +
        '<div class="commandes-filtres" role="group" aria-label="Filtrer par statut">' +
          filtres.map(function (f) {
            const actif = etat.filtreStatut === f.id;
            return '<button type="button" class="filtre-statut' + (actif ? " est-actif" : "") + '" data-filtre-commande="' + f.id + '" aria-pressed="' + actif + '">' +
              echapper(f.nom) + " <small>" + compte(f.id) + "</small></button>";
          }).join("") +
        "</div>" +
        '<label class="admin-recherche">' + ICONES.recherche +
          '<input type="search" placeholder="Numéro, client, téléphone, article…" data-recherche-commande value="' + echapper(etat.rechercheCommande) + '" autocomplete="off" aria-label="Rechercher une commande">' +
        "</label>" +
      "</div>" +
      (liste.length ? liste.map(carteCommande).join("") :
        '<div class="admin-bloc"><p class="admin-vide">' + (tous.length
          ? "Aucune commande ne correspond à ce filtre ou à cette recherche."
          : "Aucune commande pour le moment. Les commandes passées sur la boutique apparaîtront ici automatiquement.") + "</p></div>");
  }

  /* Message WhatsApp prêt à envoyer au client : la facture complète, remise comprise. */
  function texteFactureWhatsApp(c, lignes) {
    const l = [];
    l.push("Bonjour " + c.client_nom + ", ici PULAAGU. Voici votre facture pour la commande " + c.numero + " :");
    l.push("");
    (lignes || []).forEach(function (ligne, i) {
      l.push((i + 1) + ". " + ligne.nom_produit + (ligne.variante ? " (" + ligne.variante + ")" : "") +
        " × " + ligne.quantite + " — " + formatPrix(ligne.sous_total));
    });
    if ((lignes || []).length) l.push("");
    l.push("Sous-total : " + formatPrix(c.sous_total));
    if (Number(c.remise) > 0) {
      l.push("Remise" + (c.remise_note ? " (" + c.remise_note + ")" : "") + " : -" + formatPrix(c.remise));
    }
    l.push("Livraison (" + libelleZone(c.zone) + ") : " + (Number(c.frais_livraison) ? formatPrix(c.frais_livraison) : "offerte"));
    l.push("TOTAL À PAYER : " + formatPrix(c.total));
    l.push("Paiement : " + (c.paiement === "orange_money" ? "Orange Money" : "espèces à la livraison"));
    l.push("");
    l.push("Merci pour votre confiance — PULAAGU");
    return l.join("\n");
  }

  function carteCommande(c) {
    const lignes = lignesDe(c.id);
    const telInt = numeroInternational(c.client_telephone);
    const waLien = telInt ? "https://wa.me/" + telInt + "?text=" + encodeURIComponent(texteFactureWhatsApp(c, lignes)) : "";
    const zoneTxt = libelleZone(c.zone);
    const estOm = c.paiement === "orange_money";
    const remise = Math.max(0, Number(c.remise) || 0);
    const totalInitial = c.total_initial == null ? null : Number(c.total_initial);
    const optionsStatut = Object.keys(STATUTS).map(function (s) {
      return '<option value="' + s + '"' + (c.statut === s ? " selected" : "") + ">" + echapper(STATUTS[s]) + "</option>";
    }).join("");
    const optionsPaiement = Object.keys(PAIEMENTS).map(function (s) {
      return '<option value="' + s + '"' + (c.paiement_statut === s ? " selected" : "") + ">" + echapper(PAIEMENTS[s]) + "</option>";
    }).join("");

    return (
      '<article class="commande' + (c.statut === "nouvelle" ? " commande--nouvelle" : "") + (estOm && c.paiement_statut === "a_verifier" ? " commande--a-verifier" : "") + '" data-commande="' + echapper(c.id) + '">' +
        '<div class="commande__entete">' +
          "<div><span class=\"commande__numero\">" + echapper(c.numero) + '</span><span class="commande__date">' + echapper(formatDate(c.cree_le)) + "</span></div>" +
          '<div class="commande__badges">' + badgeStatut(c.statut) + badgePaiement(c) +
            '<span class="badge">' + (estOm ? "Orange Money" : "Espèces à la livraison") + "</span>" +
            (c.facture_modifiee_le ? '<span class="badge badge--facture">Facture ajustée</span>' : "") +
          "</div>" +
        "</div>" +
        '<div class="commande__grille">' +
          '<div class="commande__client">' +
            "<b>" + echapper(c.client_nom) + "</b>" +
            "<p>Tél. : " + echapper(c.client_telephone) + "</p>" +
            '<div class="commande__liens">' +
              (telInt ? '<a class="commande__lien commande__lien--wa" href="' + echapper(waLien) + '" target="_blank" rel="noopener">' + ICONES.whatsapp + " Envoyer la facture</a>" : "") +
              (telInt ? '<a class="commande__lien" href="tel:+' + echapper(telInt) + '">Appeler</a>' : "") +
            "</div>" +
            '<p><small style="display:inline;margin:0">Livraison</small> ' + echapper(zoneTxt) + "</p>" +
            (c.adresse ? "<p><small style=\"display:inline;margin:0\">Adresse</small> " + echapper(c.adresse) + "</p>" : "") +
            (c.note ? "<p><small style=\"display:inline;margin:0\">Note</small> " + echapper(c.note) + "</p>" : "") +
            (estOm && c.reference_paiement ? "<p><small style=\"display:inline;margin:0\">Réf. Orange Money</small> <b>" + echapper(c.reference_paiement) + "</b></p>" : "") +
            (c.facture_modifiee_le ? "<p><small style=\"display:inline;margin:0\">Facture ajustée le</small> " + echapper(formatDate(c.facture_modifiee_le)) + "</p>" : "") +
          "</div>" +
          "<div>" +
            '<div class="commande__lignes">' +
              (lignes.length ? lignes.map(function (l) {
                return '<div class="commande__ligne"><span><b>' + echapper(l.nom_produit) + "</b>" +
                  (l.variante ? " · " + echapper(l.variante) : "") +
                  "<small>" + l.quantite + " × " + formatPrix(l.prix_unitaire) + "</small></span>" +
                  "<strong>" + formatPrix(l.sous_total) + "</strong></div>";
              }).join("") : '<div class="commande__ligne"><span>Détail des articles indisponible</span></div>') +
            "</div>" +
            '<div class="commande__totaux">' +
              "<div><span>Sous-total</span><span>" + formatPrix(c.sous_total) + "</span></div>" +
              (remise > 0 ? '<div class="commande__remise"><span>Remise' + (c.remise_note ? " · " + echapper(c.remise_note) : "") + "</span><span>−" + formatPrix(remise) + "</span></div>" : "") +
              "<div><span>Livraison</span><span>" + (Number(c.frais_livraison) ? formatPrix(c.frais_livraison) : "Offerte") + "</span></div>" +
              '<div class="commande__total"><span>Total</span><span>' + formatPrix(c.total) + "</span></div>" +
              (totalInitial !== null && totalInitial !== Number(c.total)
                ? '<p class="commande__initial">Total initial : <s>' + formatPrix(totalInitial) + "</s></p>"
                : "") +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="commande__pied">' +
          '<div class="commande__actions">' +
            '<div class="commande__action"><label for="statut-' + echapper(c.id) + '">Statut de la commande</label>' +
              '<select id="statut-' + echapper(c.id) + '" data-statut-commande="' + echapper(c.id) + '">' + optionsStatut + "</select></div>" +
            '<div class="commande__action"><label for="paiement-' + echapper(c.id) + '">Paiement (' + (estOm ? "Orange Money" : "espèces") + ")</label>" +
              '<select id="paiement-' + echapper(c.id) + '" data-paiement-commande="' + echapper(c.id) + '">' + optionsPaiement + "</select></div>" +
            (estOm && c.paiement_statut !== "paye"
              ? '<button type="button" class="btn btn--or btn--petit" data-action="paiement-rapide" data-id="' + echapper(c.id) + '" data-valeur="paye">Marquer payé</button>'
              : "") +
            '<button type="button" class="btn-admin-petit commande__ajuster" data-action="modifier-facture" data-id="' + echapper(c.id) + '"' +
              (c.statut === "annulee" ? ' disabled title="Commande annulée : réactivez-la pour ajuster la facture"' : "") + ">Ajuster la facture</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function commandeParId(id) {
    return etat.commandes.find(function (c) { return c.id === id; });
  }

  async function changerStatut(id, statut, select) {
    const cmd = commandeParId(id);
    if (!cmd) return;
    if (statut === "annulee" && cmd.statut !== "annulee") {
      const ok = window.confirm("Annuler la commande " + cmd.numero + " ?\n\nLes articles seront remis en stock. Vous pourrez réactiver la commande plus tard si besoin.");
      if (!ok) { if (select) select.value = cmd.statut; return; }
    }
    if (select) select.disabled = true;
    try {
      await api("/rpc/changer_statut_commande", { methode: "POST", corps: { p_id: id, p_statut: statut } });
      toast("Commande " + cmd.numero + " : " + (STATUTS[statut] || statut).toLowerCase());
      await rechargerEtRendre();
    } catch (err) {
      toast(err.message || "Modification impossible.");
      if (select) { select.disabled = false; select.value = cmd.statut; }
    }
  }

  async function changerPaiement(id, statut, select) {
    const cmd = commandeParId(id);
    if (!cmd) return;
    if (select) select.disabled = true;
    try {
      await api("/rpc/changer_paiement_commande", { methode: "POST", corps: { p_id: id, p_paiement_statut: statut } });
      toast("Paiement de " + cmd.numero + " : " + (PAIEMENTS[statut] || statut).toLowerCase());
      await rechargerEtRendre();
    } catch (err) {
      toast(err.message || "Modification impossible.");
      if (select) { select.disabled = false; select.value = cmd.paiement_statut; }
    }
  }

  /* ---------- Modale « Ajuster la facture » (négociation) ---------- */
  function factureLigneHtml(l) {
    const q = Math.max(0, Number(l.quantite) || 0);
    return (
      '<div class="facture-ligne" data-facture-ligne="' + echapper(l.id) + '" data-quantite="' + q + '" data-nom="' + echapper(l.nom_produit) + '">' +
        '<div class="facture-ligne__nom"><b>' + echapper(l.nom_produit) + "</b>" +
          (l.variante ? ' <span class="facture-ligne__variante">' + echapper(l.variante) + "</span>" : "") +
          "<small>Quantité : " + q + "</small></div>" +
        '<label class="facture-ligne__prix"><span>Prix unitaire (GNF)</span>' +
          '<input type="number" min="0" max="100000000" step="1" inputmode="numeric" data-facture-prix value="' + Math.max(0, Number(l.prix_unitaire) || 0) + '" aria-label="Prix unitaire de ' + echapper(l.nom_produit) + '"></label>' +
        '<div class="facture-ligne__total"><span>Sous-total</span><strong data-facture-sous-total>' + formatPrix(l.sous_total) + "</strong></div>" +
      "</div>"
    );
  }

  function formulaireFacture(c, lignes) {
    const remise = Math.max(0, Number(c.remise) || 0);
    const totalInitial = c.total_initial == null ? null : Number(c.total_initial);
    return (
      '<form id="form-facture" class="admin-form" novalidate>' +
        '<div class="admin-form__entete">' +
          '<h2 id="admin-modale-titre">Ajuster la facture <em>' + echapper(c.numero) + "</em></h2>" +
          "<p>" + echapper(c.client_nom) + " · " + echapper(c.client_telephone) + " · " + echapper(libelleZone(c.zone)) + "</p>" +
        "</div>" +
        '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
        '<div class="facture-lignes">' + lignes.map(factureLigneHtml).join("") + "</div>" +
        '<div class="facture-reglages">' +
          '<div class="champ facture-champ--remise"><label for="f-remise">Remise sur les articles (GNF)</label>' +
            '<input id="f-remise" type="number" min="0" step="1" inputmode="numeric" value="' + remise + '" aria-describedby="f-remise-aide">' +
            '<p class="admin-aide" id="f-remise-aide">Montant négocié à déduire du sous-total (0 = aucune remise).</p>' +
            '<div class="facture-raccourcis">' +
              '<button type="button" class="btn-admin-petit" data-action="facture-remise-pct" data-pct="5">−5 %</button>' +
              '<button type="button" class="btn-admin-petit" data-action="facture-remise-pct" data-pct="10">−10 %</button>' +
              '<button type="button" class="btn-admin-petit" data-action="facture-remise-montant" data-montant="10000">−10 000</button>' +
              '<button type="button" class="btn-admin-petit" data-action="facture-remise-zero">Supprimer la remise</button>' +
            "</div></div>" +
          '<div class="champ"><label for="f-frais">Frais de livraison (GNF)</label>' +
            '<input id="f-frais" type="number" min="0" step="1" inputmode="numeric" value="' + Math.max(0, Number(c.frais_livraison) || 0) + '">' +
            '<p class="admin-aide">0 = livraison offerte.</p></div>' +
        "</div>" +
        '<div class="champ"><label for="f-note">Motif de la remise (facultatif, repris sur la facture WhatsApp)</label>' +
          '<input id="f-note" type="text" maxlength="200" value="' + echapper(c.remise_note || "") + '" placeholder="Ex. : geste commercial, fidélité, négociation…"></div>' +
        '<div class="facture-resume" aria-live="polite">' +
          "<div><span>Sous-total articles</span><span data-facture-resume-sous-total>" + formatPrix(c.sous_total) + "</span></div>" +
          '<div class="facture-resume__remise"' + (remise > 0 ? "" : " hidden") + '><span>Remise</span><span data-facture-resume-remise>−' + formatPrix(remise) + "</span></div>" +
          '<div class="facture-resume__total"><span>Total à payer</span><span data-facture-resume-total>' + formatPrix(c.total) + "</span></div>" +
          (totalInitial !== null && totalInitial !== Number(c.total)
            ? '<p class="commande__initial">Total initial : <s>' + formatPrix(totalInitial) + "</s></p>"
            : "") +
        "</div>" +
        '<p class="admin-aide">Après enregistrement, le bouton « Envoyer la facture » de la commande prépare un message WhatsApp avec ce nouveau total. Si la commande était marquée payée et que le montant change, elle repasse « non payé » (espèces) ou « à vérifier » (Orange Money).</p>' +
        '<div class="admin-form__pied">' +
          '<div class="admin-form__pied-gauche">' +
            '<button type="button" class="btn btn--contour-sombre btn--admin" data-fermer-admin-modale>Annuler</button>' +
          "</div>" +
          '<div class="admin-form__pied-droite">' +
            '<button type="submit" class="btn btn--or btn--admin" data-enregistrer-facture>Enregistrer la facture</button>' +
          "</div>" +
        "</div>" +
      "</form>"
    );
  }

  function ouvrirModalFacture(id) {
    const c = commandeParId(id);
    if (!c) { toast("Commande introuvable."); return; }
    if (c.statut === "annulee") { toast("Commande annulée : réactivez-la avant d'ajuster la facture."); return; }
    const lignes = lignesDe(id);
    if (!lignes.length) { toast("Aucune ligne à modifier pour cette commande."); return; }
    editionFacture = { id: id };
    $("#admin-modale-contenu").innerHTML = formulaireFacture(c, lignes);
    ouvrirModale();
    majResumeFacture();
    const premier = $("#admin-modale-contenu [data-facture-prix]");
    if (premier) setTimeout(function () { try { premier.focus(); premier.select(); } catch (e) {} }, 60);
  }

  function valeurEntiere(champ) {
    const n = parseInt(String(champ && champ.value != null ? champ.value : "").replace(/\s/g, ""), 10);
    return isNaN(n) ? NaN : n;
  }

  function totalArticlesFacture(form) {
    let sousTotal = 0;
    $$("[data-facture-ligne]", form).forEach(function (row) {
      const q = Math.max(0, Number(row.dataset.quantite) || 0);
      const champ = row.querySelector("[data-facture-prix]");
      const n = valeurEntiere(champ);
      const prix = isNaN(n) || n < 0 ? 0 : n;
      const st = prix * q;
      sousTotal += st;
      const cell = row.querySelector("[data-facture-sous-total]");
      if (cell) cell.textContent = formatPrix(st);
    });
    return sousTotal;
  }

  function majResumeFacture() {
    const form = $("#form-facture");
    if (!form) return;
    const sousTotal = totalArticlesFacture(form);
    const champRemise = $("#f-remise", form);
    const champFrais = $("#f-frais", form);
    const r = valeurEntiere(champRemise);
    const fr = valeurEntiere(champFrais);
    const remise = isNaN(r) || r < 0 ? 0 : r;
    const frais = isNaN(fr) || fr < 0 ? 0 : fr;
    const remiseTrop = remise > sousTotal;
    if (champRemise) champRemise.classList.toggle("est-invalide", remiseTrop);
    const cs = $("[data-facture-resume-sous-total]", form);
    if (cs) cs.textContent = formatPrix(sousTotal);
    const lr = $("[data-facture-resume-remise]", form);
    if (lr) {
      lr.textContent = "−" + formatPrix(remise);
      const ligne = lr.parentElement;
      if (ligne) ligne.hidden = !(remise > 0);
    }
    const ct = $("[data-facture-resume-total]", form);
    if (ct) ct.textContent = remiseTrop ? "Remise trop élevée" : formatPrix(Math.max(0, sousTotal - remise + frais));
  }

  function appliquerRemiseRapide(action) {
    const form = $("#form-facture");
    if (!form) return;
    const champRemise = $("#f-remise", form);
    const note = $("#f-note", form);
    const sousTotal = totalArticlesFacture(form);
    const nom = action.dataset.action;
    if (nom === "facture-remise-zero") {
      if (champRemise) champRemise.value = 0;
      majResumeFacture();
      return;
    }
    let remise = 0;
    if (nom === "facture-remise-pct") {
      const pct = Number(action.dataset.pct) || 0;
      remise = Math.round(sousTotal * pct / 100);
      if (note && !note.value.trim()) note.value = "Remise " + pct + " %";
    } else {
      remise = Math.min(sousTotal, Math.max(0, Number(action.dataset.montant) || 0));
      if (note && !note.value.trim()) note.value = "Geste commercial";
    }
    if (champRemise) champRemise.value = remise;
    majResumeFacture();
  }

  async function enregistrerFacture(e) {
    if (e) e.preventDefault();
    if (!editionFacture) return;
    const id = editionFacture.id;
    const cmd = commandeParId(id);
    const form = $("#form-facture");
    if (!cmd || !form) return;
    const alerte = $("[data-form-erreur]", form);
    const bouton = $("[data-enregistrer-facture]", form);
    const erreur = function (msg) {
      if (alerte) { alerte.hidden = !msg; alerte.textContent = msg || ""; }
      if (msg && alerte && alerte.scrollIntoView) alerte.scrollIntoView({ block: "nearest" });
    };
    erreur("");

    const lignes = [];
    const rows = $$("[data-facture-ligne]", form);
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const champ = row.querySelector("[data-facture-prix]");
      const brut = String(champ.value == null ? "" : champ.value).trim();
      if (!/^\d+$/.test(brut)) {
        erreur("Le prix unitaire de « " + row.dataset.nom + " » doit être un nombre entier de GNF (sans espace ni virgule).");
        champ.focus();
        return;
      }
      const prix = parseInt(brut, 10);
      if (prix > 100000000) { erreur("Prix unitaire trop élevé (maximum 100 000 000 GNF)."); champ.focus(); return; }
      lignes.push({ id: Number(row.dataset.factureLigne), prix_unitaire: prix });
    }
    if (!lignes.length) { erreur("Aucune ligne à enregistrer."); return; }

    const remiseBrut = String($("#f-remise", form).value == null ? "" : $("#f-remise", form).value).trim();
    const fraisBrut = String($("#f-frais", form).value == null ? "" : $("#f-frais", form).value).trim();
    if (!/^\d+$/.test(remiseBrut)) { erreur("La remise doit être un montant entier de GNF (0 = aucune remise)."); $("#f-remise", form).focus(); return; }
    if (!/^\d+$/.test(fraisBrut)) { erreur("Les frais de livraison doivent être un montant entier de GNF (0 = livraison offerte)."); $("#f-frais", form).focus(); return; }
    const remise = parseInt(remiseBrut, 10);
    const frais = parseInt(fraisBrut, 10);
    const note = String($("#f-note", form).value || "").trim();
    if (note.length > 200) { erreur("Le motif est trop long (200 caractères maximum)."); $("#f-note", form).focus(); return; }
    const sousTotal = totalArticlesFacture(form);
    if (remise > sousTotal) {
      erreur("La remise (" + formatPrix(remise) + ") dépasse le sous-total des articles (" + formatPrix(sousTotal) + ").");
      $("#f-remise", form).focus();
      return;
    }

    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Enregistrement…'; }
    try {
      const maj = await api("/rpc/modifier_facture_commande", {
        methode: "POST",
        corps: {
          p_id: id,
          p_lignes: lignes,
          p_frais_livraison: frais,
          p_remise: remise,
          p_remise_note: note
        }
      });
      const total = maj && maj.total != null ? Number(maj.total) : null;
      const bascule = maj && maj.paiement_statut && maj.paiement_statut !== cmd.paiement_statut;
      fermerModale();
      await rechargerEtRendre();
      toast((total !== null ? "Facture ajustée — total : " + formatPrix(total) : "Facture ajustée") +
        (bascule ? " · paiement repassé à « " + (PAIEMENTS[maj.paiement_statut] || maj.paiement_statut).toLowerCase() + " »" : ""));
    } catch (err) {
      let message = err && err.message ? String(err.message) : "";
      if (/failed to fetch|network|load failed/i.test(message)) message = "Connexion impossible. Vérifiez votre réseau puis réessayez.";
      erreur(message || "Modification impossible.");
      if (bouton) { bouton.disabled = false; bouton.textContent = "Enregistrer la facture"; }
    }
  }

  /* ---------- Produits ---------- */
  function rendreProduits() {
    const cible = $("#admin-contenu");
    const q = normaliser(etat.rechercheProduit.trim());
    const liste = etat.produits.filter(function (p) {
      if (!q) return true;
      return normaliser([p.nom, p.id, categorieNom(p.categorie), p.badge || ""].join(" ")).indexOf(q) !== -1;
    });
    const actifs = etat.produits.filter(function (p) { return p.actif; }).length;
    const ruptures = etat.produits.filter(function (p) { return p.actif && stockProduit(p) === 0; }).length;

    cible.innerHTML =
      '<div class="admin-section__entete">' +
        "<div><h1>Produits <em>&amp; stocks.</em></h1>" +
        "<p>" + etat.produits.length + " produits dont " + actifs + " actifs · " + ruptures + " en rupture. Seuls les produits actifs sont visibles sur la boutique. Pour les montres et articles à coloris, le stock se gère coloris par coloris.</p></div>" +
        '<div class="admin-actions">' +
          '<button type="button" class="btn btn--or btn--admin" data-action="nouveau-produit">+ Nouveau produit</button>' +
        "</div>" +
      "</div>" +
      '<div class="commandes-outils">' +
        '<label class="admin-recherche">' + ICONES.recherche +
          '<input type="search" placeholder="Rechercher un produit (nom, identifiant, catégorie…)" data-recherche-produit value="' + echapper(etat.rechercheProduit) + '" autocomplete="off" aria-label="Rechercher un produit">' +
        "</label>" +
      "</div>" +
      (liste.length
        ? '<div class="produits-liste">' + liste.map(ligneProduit).join("") + "</div>"
        : '<div class="admin-bloc"><p class="admin-vide">Aucun produit ne correspond à cette recherche.</p></div>');
  }

  function ligneProduit(p) {
    const vs = variantesDe(p.id);
    const stock = stockProduit(p);
    const vide = stock <= 0;
    const badgeStock = '<span class="etat-stock ' + (vide ? "etat-stock--non" : "etat-stock--ok") + '"><i aria-hidden="true"></i>' + (vide ? "Rupture de stock" : "En stock") + "</span>";
    const detailStock = vs.length
      ? vs.map(function (v) { return echapper(v.nom) + " : " + (Number(v.stock) || 0); }).join(" · ")
      : "Stock : " + (Number(p.stock) || 0);
    return (
      '<article class="prod-ligne' + (p.actif ? "" : " prod-ligne--inactif") + '" data-produit="' + echapper(p.id) + '">' +
        '<div class="prod-ligne__img"><img src="' + echapper(urlImage(p.image)) + '" alt="" loading="lazy"></div>' +
        '<div class="prod-ligne__infos">' +
          "<b>" + echapper(p.nom) + "</b> " +
          (p.actif ? "" : '<span class="badge badge--inactif">Inactif</span>') +
          '<div class="prod-ligne__meta">' + echapper(categorieNom(p.categorie)) + " · " + formatPrix(p.prix) +
            (p.badge ? " · " + echapper(p.badge) : "") + " · <code style=\"font-size:11px\">" + echapper(p.id) + "</code></div>" +
          '<div class="prod-ligne__etat">' + badgeStock + "<span>" + detailStock + "</span></div>" +
        "</div>" +
        '<div class="prod-ligne__actions">' +
          '<button type="button" class="btn-admin-petit" data-action="modifier-produit" data-id="' + echapper(p.id) + '">Modifier</button>' +
          '<button type="button" class="btn-admin-petit" data-action="basculer-actif" data-id="' + echapper(p.id) + '">' + (p.actif ? "Désactiver" : "Activer") + "</button>" +
        "</div>" +
      "</article>"
    );
  }

  function producerParId(id) {
    return etat.produits.find(function (p) { return p.id === id; });
  }

  async function basculerActif(id) {
    const p = producerParId(id);
    if (!p) return;
    try {
      await api("/produits?id=eq." + encodeURIComponent(id), {
        methode: "PATCH",
        corps: { actif: !p.actif },
        prefer: "return=representation"
      });
      toast(p.nom + (p.actif ? " masqué de la boutique" : " remis en vente"));
      await rechargerEtRendre();
    } catch (err) {
      toast(err.message || "Modification impossible.");
    }
  }

  async function rafraichirProduitsSilencieux() {
    try {
      const res = await Promise.all([
        api("/produits?select=*&order=ordre.asc"),
        api("/variantes?select=*&order=ordre.asc,id.asc")
      ]);
      etat.produits = Array.isArray(res[0]) ? res[0] : etat.produits;
      etat.variantes = Array.isArray(res[1]) ? res[1] : etat.variantes;
    } catch (e) {}
  }

  /* ---------- Modale produit ---------- */
  function ouvrirModale() {
    const modale = $("#admin-modale");
    if (!modale) return;
    modale.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function fermerModale() {
    const modale = $("#admin-modale");
    if (!modale || modale.hidden) return;
    modale.hidden = true;
    document.body.style.overflow = "";
    const contenu = $("#admin-modale-contenu");
    if (contenu) contenu.innerHTML = "";
    editionProduit = null;
    editionFacture = null;
    reinitialisationMdp = null;
  }

  function ligneVarianteHtml(v) {
    return (
      '<div class="var-ligne" data-variante-ligne' + (v && v.id ? ' data-id="' + echapper(v.id) + '"' : "") + ">" +
        '<input type="text" maxlength="60" placeholder="Nom du coloris (ex. : Marron)" data-var-nom value="' + echapper(v ? v.nom : "") + '" aria-label="Nom du coloris">' +
        '<input type="number" min="0" step="1" inputmode="numeric" placeholder="Stock" data-var-stock value="' + (v ? Math.max(0, Number(v.stock) || 0) : 0) + '" aria-label="Stock du coloris">' +
        '<button type="button" class="var-ligne__suppr" data-action="supprimer-variante" title="Retirer ce coloris" aria-label="Retirer ce coloris">×</button>' +
      "</div>"
    );
  }

  function ouvrirModalProduit(id) {
    if (!id) {
      editionProduit = { mode: "creation", id: "", variantesInitiales: [] };
      $("#admin-modale-contenu").innerHTML = formulaireProduit(null);
    } else {
      const p = producerParId(id);
      if (!p) { toast("Produit introuvable."); return; }
      const vs = variantesDe(id);
      editionProduit = {
        mode: "edition",
        id: id,
        variantesInitiales: vs.map(function (v) { return v.id; })
      };
      $("#admin-modale-contenu").innerHTML = formulaireProduit(p);
    }
    ouvrirModale();
    const premier = $("#admin-modale-contenu [name='nom']");
    if (premier) setTimeout(function () { try { premier.focus(); } catch (e) {} }, 60);
    majApercuProduit();
  }

  function formulaireProduit(p) {
    const creation = !p;
    const v = p || {
      id: "", nom: "", sous_titre: "", categorie: "montres", prix: "", prix_barre: null,
      badge: "", vedette: false, image: "", description: "", details: [], stock: 0, actif: true, ordre: 0
    };
    const vs = creation ? [] : variantesDe(v.id);
    const aVariantes = vs.length > 0;
    const detailsTxt = Array.isArray(v.details) ? v.details.join("\n") : "";
    const optionsCat = CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (v.categorie === c.id ? " selected" : "") + ">" + echapper(c.nom) + "</option>";
    }).join("");

    return (
      '<form id="form-produit" class="admin-form" novalidate>' +
        '<div class="admin-form__entete">' +
          '<h2 id="admin-modale-titre">' + (creation ? "Nouveau produit" : "Modifier « " + echapper(v.nom) + " »") + "</h2>" +
          "<p>" + (creation
            ? "Le produit sera créé dans la base. Vous pourrez ajouter ses coloris juste après l'enregistrement."
            : "Les modifications sont visibles immédiatement sur la boutique.") + "</p>" +
        "</div>" +
        '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
        '<div class="admin-grille-2">' +
          '<div class="champ"><label for="p-nom">Nom du produit <span class="req">*</span></label>' +
            '<input id="p-nom" name="nom" type="text" maxlength="120" value="' + echapper(v.nom) + '" required></div>' +
          '<div class="champ"><label for="p-id">Identifiant (lien) <span class="req">*</span></label>' +
            '<input id="p-id" name="identifiant" type="text" maxlength="70" value="' + echapper(v.id) + '" placeholder="ex. : montre-or-rose" autocomplete="off" ' + (creation ? "" : "readonly") + ">" +
            '<p class="admin-aide">' + (creation ? "Lettres minuscules, chiffres et tirets uniquement. Non modifiable ensuite." : "Identifiant utilisé dans les liens (non modifiable).") + "</p></div>" +
        "</div>" +
        '<div class="champ"><label for="p-soustitre">Sous-titre</label>' +
          '<input id="p-soustitre" name="sous_titre" type="text" maxlength="160" value="' + echapper(v.sous_titre || "") + '" placeholder="Ex. : Chronographe cuir brun & or rose"></div>' +
        '<div class="admin-grille-3">' +
          '<div class="champ"><label for="p-categorie">Catégorie <span class="req">*</span></label>' +
            '<select id="p-categorie" name="categorie">' + optionsCat + "</select></div>" +
          '<div class="champ"><label for="p-prix">Prix (GNF) <span class="req">*</span></label>' +
            '<input id="p-prix" name="prix" type="number" min="0" step="1" inputmode="numeric" value="' + echapper(v.prix) + '" required></div>' +
          '<div class="champ"><label for="p-prix-barre">Prix barré (GNF)</label>' +
            '<input id="p-prix-barre" name="prix_barre" type="number" min="0" step="1" inputmode="numeric" value="' + echapper(v.prix_barre == null ? "" : v.prix_barre) + '" placeholder="Facultatif"></div>' +
        "</div>" +
        '<div class="admin-grille-3">' +
          '<div class="champ"><label for="p-badge">Badge</label>' +
            '<input id="p-badge" name="badge" type="text" maxlength="40" value="' + echapper(v.badge || "") + '" placeholder="Best-seller, Nouveauté…"></div>' +
          '<div class="champ"><label for="p-stock">Stock global</label>' +
            '<input id="p-stock" name="stock" type="number" min="0" step="1" inputmode="numeric" value="' + Math.max(0, Number(v.stock) || 0) + '"' + (aVariantes ? " disabled" : "") + ">" +
            '<p class="admin-aide" data-aide-stock>' + (aVariantes ? "Géré par coloris ci-dessous." : "Pour les produits sans coloris.") + "</p></div>" +
          '<div class="champ"><label for="p-ordre">Ordre d\'affichage</label>' +
            '<input id="p-ordre" name="ordre" type="number" min="0" step="1" inputmode="numeric" value="' + valeurOrdre(v.ordre) + '">' +
            '<p class="admin-aide">0 = à la fin de la liste.</p></div>' +
        "</div>" +
        '<div class="champ"><label for="p-image">Photo — adresse de l\'image (URL)</label>' +
          '<input id="p-image" name="image" type="text" maxlength="500" value="' + echapper(v.image || "") + '" placeholder="https://… ou images/produits/montre-or-rose.jpg" autocomplete="off">' +
          '<p class="admin-aide">Collez l\'adresse d\'une image hébergée (Neon Storage, par exemple <code>…/produits/montre-or-rose.jpg</code>). Pour téléverser des fichiers depuis l\'ordinateur, voir <code>npm run image -- &lt;fichier&gt; &lt;nom.jpg&gt;</code> dans le README.</p></div>' +
        '<div class="admin-apercu"><img data-apercu-produit alt="" src="' + echapper(urlImage(v.image)) + '"><span data-apercu-texte>Aperçu de la photo</span></div>' +
        '<div class="champ"><label for="p-description">Description</label>' +
          '<textarea id="p-description" name="description" rows="4" maxlength="2000">' + echapper(v.description || "") + "</textarea></div>" +
        '<div class="champ"><label for="p-details">Détails — un point par ligne</label>' +
          '<textarea id="p-details" name="details" rows="4">' + echapper(detailsTxt) + "</textarea></div>" +
        '<div class="admin-form__cases">' +
          '<label class="admin-case"><input type="checkbox" id="p-actif" name="actif"' + (v.actif ? " checked" : "") + "> Visible sur la boutique (actif)</label>" +
          '<label class="admin-case"><input type="checkbox" id="p-vedette" name="vedette"' + (v.vedette ? " checked" : "") + "> Mise en avant (« Nos préférées »)</label>" +
        "</div>" +
        '<div class="admin-sous-bloc">' +
          "<h3>Coloris / options</h3>" +
          "<p>Ajoutez un coloris avec son propre stock (par exemple Marron : 5, Noir : 3). Dès qu'un produit a des coloris, le stock global est ignoré et chaque coloris est décompté séparément.</p>" +
          (creation
            ? '<p class="admin-aide">Enregistrez d\'abord le produit : vous pourrez ajouter ses coloris dans un second temps.</p>'
            : '<div id="var-liste">' + vs.map(ligneVarianteHtml).join("") + "</div>" +
              '<button type="button" class="btn-admin-petit" data-action="ajouter-variante">+ Ajouter un coloris</button>') +
        "</div>" +
        '<div class="admin-form__pied">' +
          '<div class="admin-form__pied-gauche">' +
            (creation ? "" : '<button type="button" class="btn btn--danger btn--admin" data-action="supprimer-produit" data-id="' + echapper(v.id) + '">Supprimer</button>') +
          "</div>" +
          '<div class="admin-form__pied-droite">' +
            '<button type="button" class="btn btn--contour-sombre btn--admin" data-fermer-admin-modale>Annuler</button>' +
            '<button type="submit" class="btn btn--or btn--admin" data-enregistrer-produit>Enregistrer</button>' +
          "</div>" +
        "</div>" +
      "</form>"
    );
  }

  function valeurOrdre(n) {
    return String(Math.max(0, Number(n) || 0));
  }

  function majApercuProduit() {
    const champ = $("#p-image");
    const img = $("[data-apercu-produit]");
    const txt = $("[data-apercu-texte]");
    if (!champ || !img) return;
    const url = champ.value.trim();
    if (url) {
      img.src = urlImage(url);
      img.style.display = "";
      if (txt) txt.textContent = url;
    } else {
      img.removeAttribute("src");
      img.style.display = "none";
      if (txt) txt.textContent = "Aucune photo : collez l'adresse d'une image ci-dessus.";
    }
  }

  async function enregistrerProduit(e) {
    if (e) e.preventDefault();
    if (!editionProduit) return;
    const form = $("#form-produit");
    if (!form) return;
    const alerte = $("[data-form-erreur]", form);
    const bouton = $("[data-enregistrer-produit]", form);
    const erreur = function (msg) {
      if (alerte) { alerte.hidden = !msg; alerte.textContent = msg || ""; }
      if (msg && alerte && alerte.scrollIntoView) alerte.scrollIntoView({ block: "nearest" });
    };
    erreur("");

    const creation = editionProduit.mode === "creation";
    const nom = ($("#p-nom").value || "").trim();
    const id = ($("#p-id").value || "").trim().toLowerCase();
    const sousTitre = ($("#p-soustitre").value || "").trim();
    const categorie = $("#p-categorie").value;
    const prixBrut = ($("#p-prix").value || "").trim();
    const prixBarreBrut = ($("#p-prix-barre").value || "").trim();
    const badge = ($("#p-badge").value || "").trim();
    const stockBrut = ($("#p-stock").value || "0").trim();
    const ordreBrut = ($("#p-ordre").value || "0").trim();
    const image = ($("#p-image").value || "").trim();
    const description = ($("#p-description").value || "").trim();
    const details = ($("#p-details").value || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    const actif = $("#p-actif").checked;
    const vedette = $("#p-vedette").checked;

    if (nom.length < 1) { erreur("Merci d'indiquer le nom du produit."); $("#p-nom").focus(); return; }
    if (creation && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
      erreur("L'identifiant doit contenir uniquement des lettres minuscules, des chiffres et des tirets (ex. : montre-or-rose).");
      $("#p-id").focus();
      return;
    }
    if (["montres", "parfums", "coffrets", "soins"].indexOf(categorie) === -1) {
      erreur("Merci de choisir une catégorie.");
      return;
    }
    if (!/^\d+$/.test(prixBrut)) { erreur("Le prix doit être un nombre entier en GNF (sans espace ni virgule)."); $("#p-prix").focus(); return; }
    const prix = parseInt(prixBrut, 10);
    let prixBarre = null;
    if (prixBarreBrut !== "") {
      if (!/^\d+$/.test(prixBarreBrut)) { erreur("Le prix barré doit être un nombre entier en GNF, ou rester vide."); $("#p-prix-barre").focus(); return; }
      prixBarre = parseInt(prixBarreBrut, 10);
      if (prixBarre <= prix) { erreur("Le prix barré doit être supérieur au prix de vente."); $("#p-prix-barre").focus(); return; }
    }
    if (!/^\d+$/.test(ordreBrut)) { erreur("L'ordre d'affichage doit être un nombre entier (0 = à la fin)."); $("#p-ordre").focus(); return; }

    /* Coloris */
    const lignesVar = $$("[data-variante-ligne]", form);
    const variantes = [];
    const nomsVus = {};
    for (let i = 0; i < lignesVar.length; i++) {
      const row = lignesVar[i];
      const nomVar = (row.querySelector("[data-var-nom]").value || "").trim();
      const stockVar = (row.querySelector("[data-var-stock]").value || "0").trim();
      if (!nomVar) { erreur("Chaque coloris doit avoir un nom (ou supprimez la ligne vide)."); row.querySelector("[data-var-nom]").focus(); return; }
      const cle = normaliser(nomVar);
      if (nomsVus[cle]) { erreur("Le coloris « " + nomVar + " » est présent deux fois."); row.querySelector("[data-var-nom]").focus(); return; }
      nomsVus[cle] = true;
      if (!/^\d+$/.test(stockVar)) { erreur("Le stock du coloris « " + nomVar + " » doit être un nombre entier positif."); row.querySelector("[data-var-stock]").focus(); return; }
      variantes.push({ id: row.dataset.id ? parseInt(row.dataset.id, 10) : null, nom: nomVar, stock: parseInt(stockVar, 10) });
    }

    let stock = 0;
    if (!lignesVar.length) {
      if (!/^\d+$/.test(stockBrut)) { erreur("Le stock doit être un nombre entier positif."); $("#p-stock").focus(); return; }
      stock = parseInt(stockBrut, 10);
    }

    const corps = {
      nom: nom,
      sous_titre: sousTitre,
      categorie: categorie,
      prix: prix,
      prix_barre: prixBarre,
      badge: badge || null,
      vedette: vedette,
      image: image,
      description: description,
      details: details,
      stock: variantes.length ? 0 : stock,
      actif: actif,
      ordre: parseInt(ordreBrut, 10)
    };

    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Enregistrement…'; }
    try {
      let idProduit = editionProduit.id;
      if (creation) {
        corps.id = id;
        const cree = await api("/produits", { methode: "POST", corps: corps, prefer: "return=representation" });
        if (!Array.isArray(cree) || !cree.length) throw new Error("Création impossible.");
        idProduit = cree[0].id;
        fermerModale();
        await rechargerEtRendre();
        toast("Produit « " + nom + " » créé");
        ouvrirModalProduit(idProduit);
        return;
      }

      await api("/produits?id=eq." + encodeURIComponent(idProduit), { methode: "PATCH", corps: corps, prefer: "return=representation" });

      /* Synchronisation des coloris : suppressions, modifications, ajouts. */
      const idsActuels = variantes.map(function (v) { return v.id; }).filter(function (x) { return x !== null; });
      const idsSupprimes = editionProduit.variantesInitiales.filter(function (x) { return idsActuels.indexOf(x) === -1; });
      for (let s = 0; s < idsSupprimes.length; s++) {
        await api("/variantes?id=eq." + encodeURIComponent(idsSupprimes[s]), { methode: "DELETE" });
      }
      for (let k = 0; k < variantes.length; k++) {
        const v = variantes[k];
        if (v.id !== null) {
          await api("/variantes?id=eq." + encodeURIComponent(v.id), {
            methode: "PATCH",
            corps: { nom: v.nom, stock: v.stock, ordre: k + 1 }
          });
        } else {
          await api("/variantes", {
            methode: "POST",
            corps: { produit_id: idProduit, nom: v.nom, stock: v.stock, ordre: k + 1 }
          });
        }
      }
      fermerModale();
      await rechargerEtRendre();
      toast("Produit « " + nom + " » enregistré");
    } catch (err) {
      let message = err && err.message ? String(err.message) : "";
      if (/duplicate key|unique/i.test(message)) message = "Un produit ou un coloris porte déjà ce nom / identifiant. Vérifiez la saisie.";
      if (/failed to fetch|network|load failed/i.test(message)) message = "Connexion impossible. Vérifiez votre réseau puis réessayez.";
      erreur(message || "Enregistrement impossible.");
      await rafraichirProduitsSilencieux();
      if (bouton) { bouton.disabled = false; bouton.textContent = "Enregistrer"; }
    }
  }

  async function supprimerProduit(id) {
    const p = producerParId(id);
    if (!p) return;
    const ok = window.confirm("Supprimer définitivement « " + p.nom + " » ?\n\nSes coloris seront aussi supprimés. Les commandes déjà passées conservent le nom et le prix des articles. Cette action est irréversible.");
    if (!ok) return;
    try {
      await api("/produits?id=eq." + encodeURIComponent(id), { methode: "DELETE" });
      fermerModale();
      await rechargerEtRendre();
      toast("Produit supprimé");
    } catch (err) {
      const alerte = $("[data-form-erreur]");
      if (alerte) { alerte.hidden = false; alerte.textContent = err.message || "Suppression impossible."; }
    }
  }

  /* ---------- Réglages ---------- */
  function rendreReglages() {
    const cible = $("#admin-contenu");
    const c = etat.reglages.contact || {};
    const zs = zones();

    cible.innerHTML =
      '<div class="admin-section__entete">' +
        "<div><h1>Réglages <em>de la boutique.</em></h1>" +
        "<p>Coordonnées affichées sur le site, numéro Orange Money et zones de livraison avec leurs frais. Les frais de livraison sont recalculés côté serveur à chaque commande : une modification s'applique immédiatement aux nouvelles commandes.</p></div>" +
        '<div class="admin-actions"><button type="button" class="btn btn--contour-sombre btn--admin" data-action="recharger">Actualiser</button></div>' +
      "</div>" +
      '<div class="reglages-grille">' +
        '<form class="admin-bloc admin-form" id="form-contact" novalidate>' +
          "<h2 class=\"admin-bloc__titre\" style=\"justify-content:flex-start;font-family:var(--serif);font-size:1.45rem;font-weight:600\">Coordonnées &amp; contact</h2>" +
          '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
          '<div class="admin-grille-2">' +
            '<div class="champ"><label for="c-whatsapp">WhatsApp (format international, sans + ni espaces) <span class="req">*</span></label>' +
              '<input id="c-whatsapp" type="text" inputmode="tel" maxlength="20" value="' + echapper(c.whatsapp || "") + '" placeholder="224620515293"></div>' +
            '<div class="champ"><label for="c-whatsapp-affiche">WhatsApp affiché</label>' +
              '<input id="c-whatsapp-affiche" type="text" maxlength="40" value="' + echapper(c.whatsapp_affiche || "") + '" placeholder="+224 620 51 52 93"></div>' +
          "</div>" +
          '<div class="admin-grille-2">' +
            '<div class="champ"><label for="c-om">Numéro Orange Money <span class="req">*</span></label>' +
              '<input id="c-om" type="text" maxlength="40" value="' + echapper(c.orange_money || "") + '" placeholder="620 51 52 93"></div>' +
            '<div class="champ"><label for="c-email">E-mail public</label>' +
              '<input id="c-email" type="email" maxlength="120" value="' + echapper(c.email || "") + '"></div>' +
          "</div>" +
          '<div class="admin-grille-2">' +
            '<div class="champ"><label for="c-ville">Ville</label>' +
              '<input id="c-ville" type="text" maxlength="80" value="' + echapper(c.ville || "") + '"></div>' +
            '<div class="champ"><label for="c-horaires">Horaires</label>' +
              '<input id="c-horaires" type="text" maxlength="120" value="' + echapper(c.horaires || "") + '"></div>' +
          "</div>" +
          '<div class="admin-form__pied" style="border-top:0;padding-top:0;justify-content:flex-end">' +
            '<button type="submit" class="btn btn--or btn--admin" data-enregistrer-contact>Enregistrer les coordonnées</button>' +
          "</div>" +
        "</form>" +
        '<form class="admin-bloc admin-form" id="form-zones" novalidate>' +
          '<div class="admin-bloc__titre"><h2 style="font-family:var(--serif);font-size:1.45rem;font-weight:600">Zones de livraison</h2>' +
            '<button type="button" class="btn-admin-petit" data-action="ajouter-zone">+ Ajouter une zone</button></div>' +
          '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
          '<div class="zone-legende"><span>Identifiant</span><span>Libellé affiché au client</span><span>Frais (GNF)</span><span>Délai indicatif</span><span></span></div>' +
          '<div id="zones-liste">' + (zs.length ? zs.map(ligneZoneHtml).join("") : "") + "</div>" +
          '<p class="admin-aide">Frais en nombre entier de GNF (0 = offert). L\'identifiant « retrait » est reconnu spécialement (retrait sur rendez-vous, adresse facultative). Ne supprimez pas toutes les zones.</p>' +
          '<div class="admin-form__pied" style="border-top:0;padding-top:10px;justify-content:flex-end">' +
            '<button type="submit" class="btn btn--or btn--admin" data-enregistrer-zones>Enregistrer les zones</button>' +
          "</div>" +
        "</form>" +
      "</div>";
  }

  function ligneZoneHtml(z) {
    z = z || { id: "", label: "", frais: 0, delai: "" };
    return (
      '<div class="zone-ligne">' +
        '<input type="text" maxlength="30" data-zone-id value="' + echapper(z.id) + '" placeholder="ex. : kindia" aria-label="Identifiant de la zone (lettres minuscules, chiffres, tirets)">' +
        '<input type="text" maxlength="90" data-zone-label value="' + echapper(z.label) + '" placeholder="Libellé affiché" aria-label="Libellé de la zone">' +
        '<input type="number" min="0" step="1" inputmode="numeric" data-zone-frais value="' + Math.max(0, Number(z.frais) || 0) + '" aria-label="Frais de livraison en GNF">' +
        '<input type="text" maxlength="40" data-zone-delai value="' + echapper(z.delai || "") + '" placeholder="ex. : 24 h" aria-label="Délai indicatif">' +
        '<button type="button" class="var-ligne__suppr" data-action="supprimer-zone" title="Retirer cette zone" aria-label="Retirer cette zone">×</button>' +
      "</div>"
    );
  }

  async function enregistrerContact(e) {
    if (e) e.preventDefault();
    const form = $("#form-contact");
    if (!form) return;
    const alerte = $("[data-form-erreur]", form);
    const bouton = $("[data-enregistrer-contact]", form);
    const erreur = function (msg) { if (alerte) { alerte.hidden = !msg; alerte.textContent = msg || ""; } };
    erreur("");
    const valeur = {
      whatsapp: ($("#c-whatsapp").value || "").replace(/[^0-9]/g, ""),
      whatsapp_affiche: ($("#c-whatsapp-affiche").value || "").trim(),
      orange_money: ($("#c-om").value || "").trim(),
      email: ($("#c-email").value || "").trim(),
      ville: ($("#c-ville").value || "").trim(),
      horaires: ($("#c-horaires").value || "").trim()
    };
    if (valeur.whatsapp.length < 8) { erreur("Le numéro WhatsApp doit contenir au moins 8 chiffres (format international, ex. 224620515293)."); $("#c-whatsapp").focus(); return; }
    if (valeur.orange_money.length < 4) { erreur("Merci d'indiquer le numéro Orange Money."); $("#c-om").focus(); return; }
    if (valeur.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur.email)) { erreur("L'adresse e-mail n'est pas valide."); $("#c-email").focus(); return; }
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Enregistrement…'; }
    try {
      await api("/reglages?cle=eq.contact", { methode: "PATCH", corps: { valeur: valeur }, prefer: "return=representation" });
      etat.reglages.contact = valeur;
      toast("Coordonnées enregistrées");
    } catch (err) {
      erreur(err.message || "Enregistrement impossible.");
    } finally {
      if (bouton) { bouton.disabled = false; bouton.textContent = "Enregistrer les coordonnées"; }
    }
  }

  async function enregistrerZones(e) {
    if (e) e.preventDefault();
    const form = $("#form-zones");
    if (!form) return;
    const alerte = $("[data-form-erreur]", form);
    const bouton = $("[data-enregistrer-zones]", form);
    const erreur = function (msg) {
      if (alerte) { alerte.hidden = !msg; alerte.textContent = msg || ""; }
      if (msg && alerte && alerte.scrollIntoView) alerte.scrollIntoView({ block: "nearest" });
    };
    erreur("");
    const lignes = $$(".zone-ligne", form);
    if (!lignes.length) { erreur("La boutique a besoin d'au moins une zone de livraison."); return; }
    const zs = [];
    const ids = {};
    for (let i = 0; i < lignes.length; i++) {
      const row = lignes[i];
      const id = (row.querySelector("[data-zone-id]").value || "").trim().toLowerCase();
      const label = (row.querySelector("[data-zone-label]").value || "").trim();
      const fraisBrut = (row.querySelector("[data-zone-frais]").value || "0").trim();
      const delai = (row.querySelector("[data-zone-delai]").value || "").trim();
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { erreur("Identifiant de zone invalide (« " + (id || "vide") + " ») : lettres minuscules, chiffres et tirets uniquement."); row.querySelector("[data-zone-id]").focus(); return; }
      if (ids[id]) { erreur("La zone « " + id + " » est présente deux fois."); row.querySelector("[data-zone-id]").focus(); return; }
      ids[id] = true;
      if (!label) { erreur("Merci d'indiquer un libellé pour la zone « " + id + " »."); row.querySelector("[data-zone-label]").focus(); return; }
      if (!/^\d+$/.test(fraisBrut)) { erreur("Les frais de la zone « " + id + " » doivent être un nombre entier de GNF (0 = offert)."); row.querySelector("[data-zone-frais]").focus(); return; }
      zs.push({ id: id, label: label, frais: parseInt(fraisBrut, 10), delai: delai });
    }
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Enregistrement…'; }
    try {
      await api("/reglages?cle=eq.zones", { methode: "PATCH", corps: { valeur: zs }, prefer: "return=representation" });
      etat.reglages.zones = zs;
      toast("Zones de livraison enregistrées");
      rendreReglages();
    } catch (err) {
      erreur(err.message || "Enregistrement impossible.");
      if (bouton) { bouton.disabled = false; bouton.textContent = "Enregistrer les zones"; }
    }
  }

  /* ---------- Comptes administrateurs ---------- */
  function afficherErreurFormulaire(form, message) {
    const alerte = form ? $("[data-form-erreur]", form) : null;
    if (!alerte) return;
    alerte.hidden = !message;
    alerte.textContent = message || "";
    if (message && alerte.scrollIntoView) alerte.scrollIntoView({ block: "nearest" });
  }

  /* Appel aux opérations de compte Neon Auth (/admin/*), avec la session en cours. */
  async function appelAdminAuth(chemin, corps) {
    const reponse = await fetch(AUTH + chemin, {
      method: "POST",
      credentials: "include",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify(corps || {})
    });
    let json = null;
    try { json = await reponse.json(); } catch (e) {}
    if (!reponse.ok) {
      const code = (json && (json.code || json.error && json.error.code)) || "";
      let message = decoderErreur(json, "");
      if (reponse.status === 401 || reponse.status === 403) {
        message = "Action réservée aux administrateurs. Si votre session a expiré, reconnectez-vous.";
      }
      const err = new Error(message || "Action impossible.");
      err.code = code;
      err.statut = reponse.status;
      throw err;
    }
    return json;
  }

  function traduireErreurCompte(err) {
    const code = String((err && err.code) || "");
    const msg = String((err && err.message) || "");
    const tout = code + " " + msg;
    if (/USER_ALREADY_EXISTS|already exists/i.test(tout)) {
      return "Un compte existe déjà avec cet e-mail. Utilisez « Donner les droits à un compte existant » pour l'ajouter comme administrateur, ou réinitialisez son mot de passe.";
    }
    if (/PASSWORD_TOO_SHORT|too short/i.test(tout)) {
      return "Le mot de passe doit contenir au moins 8 caractères.";
    }
    if (/INVALID_PASSWORD|Invalid password/i.test(tout)) {
      return "Mot de passe actuel incorrect.";
    }
    if (/INVALID_EMAIL|invalid email/i.test(tout)) {
      return "L'adresse e-mail n'est pas valide.";
    }
    if (/failed to fetch|network|load failed/i.test(msg)) {
      return "Connexion impossible. Vérifiez votre réseau puis réessayez.";
    }
    return msg || "Action impossible.";
  }

  function genererMotDePasse(cible) {
    const champ = cible ? document.getElementById(cible) : null;
    if (!champ) return;
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const octets = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(octets);
    } else {
      for (let i = 0; i < octets.length; i++) octets[i] = Math.floor(Math.random() * 256);
    }
    let mdp = "";
    for (let i = 0; i < octets.length; i++) {
      if (i === 4 || i === 9 || i === 14) mdp += "-";
      mdp += alphabet.charAt(octets[i] % alphabet.length);
    }
    champ.value = mdp;
    try { champ.focus(); champ.select(); } catch (e) {}
  }

  /* Recharge uniquement la liste des administrateurs (plus rapide qu'un rechargement complet). */
  async function rechargerComptes() {
    const liste = await apiListe("/administrateurs?select=*&order=cree_le.asc", 1);
    etat.administrateurs = Array.isArray(liste) ? liste : [];
    if (etat.onglet === "comptes") rendreComptes();
  }

  function rendreComptes() {
    const cible = $("#admin-contenu");
    const moi = (utilisateur && utilisateur.id) || "";
    const liste = etat.administrateurs.slice().sort(function (a, b) {
      if (a.user_id === moi) return -1;
      if (b.user_id === moi) return 1;
      return String(a.email || "").localeCompare(String(b.email || ""));
    });
    const cartes = liste.map(function (a) {
      const estMoi = a.user_id === moi;
      const email = a.email || "(e-mail inconnu)";
      return (
        '<article class="compte' + (estMoi ? " compte--moi" : "") + '" data-compte="' + echapper(a.user_id) + '">' +
          '<div class="compte__identite">' +
            '<div class="compte__nom"><b>' + echapper(email) + "</b>" +
              (estMoi ? '<span class="badge badge--compte">Vous</span>' : "") +
            "</div>" +
            "<small>Administrateur depuis le " + echapper(formatDate(a.cree_le)) + "</small>" +
          "</div>" +
          '<div class="compte__actions">' +
            (estMoi
              ? '<button type="button" class="btn-admin-petit" data-action="aller-mdp">Changer mon mot de passe</button>'
              : '<button type="button" class="btn-admin-petit" data-action="reset-mdp-admin" data-id="' + echapper(a.user_id) + '" data-email="' + echapper(email) + '">Nouveau mot de passe</button>' +
                '<button type="button" class="btn-admin-petit" data-action="retirer-admin" data-id="' + echapper(a.user_id) + '" data-email="' + echapper(email) + '">Retirer les droits</button>' +
                '<button type="button" class="btn-admin-petit compte__danger" data-action="supprimer-admin" data-id="' + echapper(a.user_id) + '" data-email="' + echapper(email) + '">Supprimer le compte</button>') +
          "</div>" +
        "</article>"
      );
    }).join("");

    cible.innerHTML =
      '<div class="admin-section__entete">' +
        "<div><h1>Comptes <em>administrateurs.</em></h1>" +
        "<p>Créez les comptes des personnes qui vous aident, donnez ou retirez les droits d'administration, et réinitialisez un mot de passe. Tous les administrateurs ont les mêmes droits sur la boutique.</p></div>" +
        '<div class="admin-actions"><button type="button" class="btn btn--contour-sombre btn--admin" data-action="recharger">Actualiser</button></div>' +
      "</div>" +
      '<div class="comptes-grille">' +
        '<section class="admin-bloc">' +
          '<div class="admin-bloc__titre"><h2>Administrateurs</h2><span class="badge">' + liste.length + " compte" + (liste.length > 1 ? "s" : "") + "</span></div>" +
          '<p class="admin-aide">Un administrateur peut gérer les commandes, les factures, les produits, les stocks, les réglages et les comptes. Les clients, eux, commandent sans créer de compte.</p>' +
          '<div class="comptes-liste">' + (cartes || '<p class="admin-vide">Aucun administrateur trouvé.</p>') + "</div>" +
          '<p class="admin-aide">« Retirer les droits » laisse le compte exister (la personne ne peut plus entrer dans l\'administration). « Supprimer le compte » efface aussi son accès Neon Auth : elle ne pourra plus se connecter. Vous ne pouvez pas retirer vos propres droits : demandez à un autre administrateur.</p>' +
        "</section>" +
        '<div class="comptes-colonne">' +
          '<form class="admin-bloc admin-form" id="form-creer-compte" novalidate>' +
            '<div class="admin-bloc__titre"><h2 class="compte-form__titre">Créer un compte administrateur</h2></div>' +
            '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
            '<div class="champ"><label for="cc-nom">Nom affiché (facultatif)</label>' +
              '<input id="cc-nom" type="text" maxlength="80" autocomplete="off" placeholder="Ex. : Aïssatou Diallo"></div>' +
            '<div class="champ"><label for="cc-email">Adresse e-mail <span class="req">*</span></label>' +
              '<input id="cc-email" type="email" maxlength="120" autocomplete="off" inputmode="email" placeholder="personne@exemple.com"></div>' +
            '<div class="champ"><label for="cc-mdp">Mot de passe initial <span class="req">*</span></label>' +
              '<div class="compte-mdp"><input id="cc-mdp" type="text" minlength="8" maxlength="72" autocomplete="new-password" spellcheck="false" placeholder="8 caractères minimum">' +
                '<button type="button" class="btn-admin-petit" data-action="generer-mdp" data-cible="cc-mdp">Générer</button></div>' +
              '<p class="admin-aide">Communiquez l\'e-mail et ce mot de passe à la personne : elle pourra le changer dans « Changer mon mot de passe ».</p></div>' +
            '<div class="admin-form__pied" style="border-top:0;padding-top:4px;justify-content:flex-end">' +
              '<button type="submit" class="btn btn--or btn--admin" data-creer-compte>Créer le compte</button>' +
            "</div>" +
          "</form>" +
          '<form class="admin-bloc admin-form" id="form-promouvoir-compte" novalidate>' +
            '<div class="admin-bloc__titre"><h2 class="compte-form__titre">Donner les droits à un compte existant</h2></div>' +
            '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
            '<div class="champ"><label for="pc-email">E-mail du compte Neon Auth <span class="req">*</span></label>' +
              '<input id="pc-email" type="email" maxlength="120" autocomplete="off" inputmode="email" placeholder="personne@exemple.com"></div>' +
            '<p class="admin-aide">Pour un compte déjà créé (par exemple quelqu\'un qui s\'est inscrit lui-même) : saisissez son e-mail pour lui donner accès à l\'administration.</p>' +
            '<div class="admin-form__pied" style="border-top:0;padding-top:4px;justify-content:flex-end">' +
              '<button type="submit" class="btn btn--contour-sombre btn--admin" data-promouvoir-compte>Donner les droits d\'administrateur</button>' +
            "</div>" +
          "</form>" +
          '<form class="admin-bloc admin-form" id="form-mon-mdp" novalidate>' +
            '<div class="admin-bloc__titre"><h2 class="compte-form__titre" id="titre-mon-mdp">Changer mon mot de passe</h2></div>' +
            '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
            '<div class="champ"><label for="mm-actuel">Mot de passe actuel <span class="req">*</span></label>' +
              '<input id="mm-actuel" type="password" autocomplete="current-password" required></div>' +
            '<div class="admin-grille-2">' +
              '<div class="champ"><label for="mm-nouveau">Nouveau mot de passe <span class="req">*</span></label>' +
                '<input id="mm-nouveau" type="password" autocomplete="new-password" minlength="8" required placeholder="8 caractères minimum"></div>' +
              '<div class="champ"><label for="mm-confirmer">Confirmer <span class="req">*</span></label>' +
                '<input id="mm-confirmer" type="password" autocomplete="new-password" minlength="8" required></div>' +
            "</div>" +
            '<div class="admin-form__pied" style="border-top:0;padding-top:4px;justify-content:flex-end">' +
              '<button type="submit" class="btn btn--contour-sombre btn--admin" data-changer-mon-mdp>Changer mon mot de passe</button>' +
            "</div>" +
          "</form>" +
        "</div>" +
      "</div>";
  }

  async function creerCompteAdmin(e) {
    if (e) e.preventDefault();
    const form = $("#form-creer-compte");
    if (!form) return;
    const bouton = $("[data-creer-compte]", form);
    afficherErreurFormulaire(form, "");
    const nom = ($("#cc-nom", form).value || "").trim();
    const email = ($("#cc-email", form).value || "").trim().toLowerCase();
    const mdp = $("#cc-mdp", form).value || "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      afficherErreurFormulaire(form, "Merci d'indiquer une adresse e-mail valide.");
      $("#cc-email", form).focus();
      return;
    }
    if (mdp.length < 8) {
      afficherErreurFormulaire(form, "Le mot de passe doit contenir au moins 8 caractères.");
      $("#cc-mdp", form).focus();
      return;
    }
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Création…'; }
    let aAnnuler = null;
    try {
      const cree = await appelAdminAuth("/admin/create-user", {
        email: email,
        password: mdp,
        name: nom || email,
        role: "user"
      });
      const userId = cree && cree.user && cree.user.id;
      if (!userId) throw new Error("Création du compte impossible.");
      aAnnuler = userId;
      /* Ajoute à public.administrateurs et donne le rôle technique « admin ». */
      await api("/rpc/promouvoir_admin", { methode: "POST", corps: { p_email: email } });
      aAnnuler = null;
      toast("Compte administrateur créé : " + email);
      await rechargerComptes();
    } catch (err) {
      if (aAnnuler) {
        try { await appelAdminAuth("/admin/remove-user", { userId: aAnnuler }); } catch (e2) {}
      }
      afficherErreurFormulaire(form, traduireErreurCompte(err));
    } finally {
      if (bouton) { bouton.disabled = false; bouton.textContent = "Créer le compte"; }
    }
  }

  async function promouvoirCompteAdmin(e) {
    if (e) e.preventDefault();
    const form = $("#form-promouvoir-compte");
    if (!form) return;
    const bouton = $("[data-promouvoir-compte]", form);
    afficherErreurFormulaire(form, "");
    const email = ($("#pc-email", form).value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      afficherErreurFormulaire(form, "Merci d'indiquer une adresse e-mail valide.");
      $("#pc-email", form).focus();
      return;
    }
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Ajout…'; }
    try {
      const r = await api("/rpc/promouvoir_admin", { methode: "POST", corps: { p_email: email } });
      $("#pc-email", form).value = "";
      toast("Droits d'administrateur accordés à " + (r && r.email ? r.email : email));
      await rechargerComptes();
    } catch (err) {
      afficherErreurFormulaire(form, traduireErreurCompte(err));
    } finally {
      if (bouton) { bouton.disabled = false; bouton.textContent = "Donner les droits d'administrateur"; }
    }
  }

  async function retirerAdmin(id, email) {
    if (!id || id === (utilisateur && utilisateur.id)) {
      toast("Vous ne pouvez pas retirer vos propres droits d'administrateur.");
      return;
    }
    const ok = window.confirm("Retirer les droits d'administrateur de " + email + " ?\n\nLe compte est conservé, mais cette personne n'aura plus accès à l'administration ni aux données de la boutique.");
    if (!ok) return;
    try {
      await api("/rpc/retirer_admin", { methode: "POST", corps: { p_user_id: id } });
      toast("Droits d'administrateur retirés : " + email);
      await rechargerComptes();
    } catch (err) {
      toast(traduireErreurCompte(err));
    }
  }

  async function supprimerAdmin(id, email) {
    if (!id || id === (utilisateur && utilisateur.id)) {
      toast("Vous ne pouvez pas supprimer votre propre compte.");
      return;
    }
    const ok = window.confirm("Supprimer définitivement le compte de " + email + " ?\n\nCette personne ne pourra plus se connecter ni accéder à l'administration. Cette action est irréversible.");
    if (!ok) return;
    try {
      await api("/rpc/retirer_admin", { methode: "POST", corps: { p_user_id: id } });
      let supprime = true;
      try {
        await appelAdminAuth("/admin/remove-user", { userId: id });
      } catch (e2) {
        supprime = false;
      }
      await rechargerComptes();
      toast(supprime
        ? "Compte supprimé : " + email
        : "Droits retirés, mais le compte Neon Auth de " + email + " n'a pas pu être supprimé. Réessayez.");
    } catch (err) {
      toast(traduireErreurCompte(err));
    }
  }

  function formulaireResetMdp(email) {
    return (
      '<form id="form-reset-mdp" class="admin-form" novalidate>' +
        '<div class="admin-form__entete">' +
          '<h2 id="admin-modale-titre">Nouveau mot de passe <em>' + echapper(email) + "</em></h2>" +
          "<p>Choisissez un nouveau mot de passe pour ce compte. Ses sessions ouvertes seront fermées : la personne devra se reconnecter avec le nouveau mot de passe.</p>" +
        "</div>" +
        '<div class="alerte" data-form-erreur role="alert" hidden></div>' +
        '<div class="champ"><label for="rm-mdp">Nouveau mot de passe</label>' +
          '<div class="compte-mdp"><input id="rm-mdp" type="text" minlength="8" maxlength="72" autocomplete="new-password" spellcheck="false" placeholder="8 caractères minimum" aria-describedby="rm-mdp-aide">' +
            '<button type="button" class="btn-admin-petit" data-action="generer-mdp" data-cible="rm-mdp">Générer</button></div>' +
          '<p class="admin-aide" id="rm-mdp-aide">8 caractères minimum. Communiquez-le à la personne concernée par un canal sûr (de vive voix ou WhatsApp).</p></div>' +
        '<div class="champ"><label for="rm-confirmer">Confirmer le mot de passe</label>' +
          '<input id="rm-confirmer" type="text" maxlength="72" autocomplete="new-password" spellcheck="false"></div>' +
        '<div class="admin-form__pied">' +
          '<div class="admin-form__pied-gauche">' +
            '<button type="button" class="btn btn--contour-sombre btn--admin" data-fermer-admin-modale>Annuler</button>' +
          "</div>" +
          '<div class="admin-form__pied-droite">' +
            '<button type="submit" class="btn btn--or btn--admin" data-enregistrer-reset-mdp>Enregistrer le mot de passe</button>' +
          "</div>" +
        "</div>" +
      "</form>"
    );
  }

  function ouvrirModalResetMdp(id, email) {
    if (!id || !email) return;
    reinitialisationMdp = { id: id, email: email };
    $("#admin-modale-contenu").innerHTML = formulaireResetMdp(email);
    ouvrirModale();
    const champ = $("#rm-mdp");
    if (champ) setTimeout(function () { try { champ.focus(); } catch (e) {} }, 60);
  }

  async function enregistrerResetMdp(e) {
    if (e) e.preventDefault();
    if (!reinitialisationMdp) return;
    const form = $("#form-reset-mdp");
    if (!form) return;
    const bouton = $("[data-enregistrer-reset-mdp]", form);
    afficherErreurFormulaire(form, "");
    const mdp = $("#rm-mdp", form).value || "";
    const confirmation = $("#rm-confirmer", form).value || "";
    if (mdp.length < 8) {
      afficherErreurFormulaire(form, "Le mot de passe doit contenir au moins 8 caractères.");
      $("#rm-mdp", form).focus();
      return;
    }
    if (mdp !== confirmation) {
      afficherErreurFormulaire(form, "Les deux mots de passe ne correspondent pas.");
      $("#rm-confirmer", form).focus();
      return;
    }
    const cible = reinitialisationMdp;
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Enregistrement…'; }
    try {
      await appelAdminAuth("/admin/set-user-password", { userId: cible.id, newPassword: mdp });
      try { await appelAdminAuth("/admin/revoke-user-sessions", { userId: cible.id }); } catch (e2) {}
      fermerModale();
      toast("Mot de passe réinitialisé pour " + cible.email + " — communiquez-le-lui");
    } catch (err) {
      afficherErreurFormulaire(form, traduireErreurCompte(err));
      if (bouton) { bouton.disabled = false; bouton.textContent = "Enregistrer le mot de passe"; }
    }
  }

  async function changerMonMotDePasse(e) {
    if (e) e.preventDefault();
    const form = $("#form-mon-mdp");
    if (!form) return;
    const bouton = $("[data-changer-mon-mdp]", form);
    afficherErreurFormulaire(form, "");
    const actuel = $("#mm-actuel", form).value || "";
    const nouveau = $("#mm-nouveau", form).value || "";
    const confirmation = $("#mm-confirmer", form).value || "";
    if (!actuel) {
      afficherErreurFormulaire(form, "Merci de saisir votre mot de passe actuel.");
      $("#mm-actuel", form).focus();
      return;
    }
    if (nouveau.length < 8) {
      afficherErreurFormulaire(form, "Le nouveau mot de passe doit contenir au moins 8 caractères.");
      $("#mm-nouveau", form).focus();
      return;
    }
    if (nouveau !== confirmation) {
      afficherErreurFormulaire(form, "Les deux nouveaux mots de passe ne correspondent pas.");
      $("#mm-confirmer", form).focus();
      return;
    }
    if (nouveau === actuel) {
      afficherErreurFormulaire(form, "Le nouveau mot de passe doit être différent de l'actuel.");
      $("#mm-nouveau", form).focus();
      return;
    }
    if (bouton) { bouton.disabled = true; bouton.innerHTML = '<span class="attente" aria-hidden="true"></span> Modification…'; }
    try {
      await appelAdminAuth("/change-password", {
        currentPassword: actuel,
        newPassword: nouveau,
        revokeOtherSessions: true
      });
      $("#mm-actuel", form).value = "";
      $("#mm-nouveau", form).value = "";
      $("#mm-confirmer", form).value = "";
      /* Le jeton d'accès boutique peut avoir changé avec la session : on le rafraîchit. */
      try { await rafraichirJeton(); } catch (e2) {}
      toast("Mot de passe modifié — les autres sessions ont été déconnectées");
    } catch (err) {
      afficherErreurFormulaire(form, traduireErreurCompte(err));
    } finally {
      if (bouton) { bouton.disabled = false; bouton.textContent = "Changer mon mot de passe"; }
    }
  }

  /* ---------- Événements ---------- */
  function lierEvenements() {
    document.addEventListener("submit", function (e) {
      const form = e.target;
      /* getAttribute : un champ nommé « id » masquerait form.id (HTMLFormElement). */
      const formId = form && form.getAttribute ? form.getAttribute("id") : "";
      if (formId === "form-connexion") soumettreConnexion(e);
      else if (formId === "form-produit") enregistrerProduit(e);
      else if (formId === "form-facture") enregistrerFacture(e);
      else if (formId === "form-contact") enregistrerContact(e);
      else if (formId === "form-zones") enregistrerZones(e);
      else if (formId === "form-creer-compte") creerCompteAdmin(e);
      else if (formId === "form-promouvoir-compte") promouvoirCompteAdmin(e);
      else if (formId === "form-mon-mdp") changerMonMotDePasse(e);
      else if (formId === "form-reset-mdp") enregistrerResetMdp(e);
    });

    document.addEventListener("click", function (e) {
      const fermer = e.target.closest("[data-fermer-admin-modale]");
      if (fermer) { fermerModale(); return; }

      const onglet = e.target.closest("[data-onglet]");
      if (onglet) {
        etat.onglet = onglet.dataset.onglet;
        rendreTout();
        const cible = $("#admin-contenu");
        if (cible && cible.scrollIntoView) window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const filtre = e.target.closest("[data-filtre-commande]");
      if (filtre) {
        etat.filtreStatut = filtre.dataset.filtreCommande;
        rendreCommandes();
        return;
      }

      const action = e.target.closest("[data-action]");
      if (!action) return;
      const nom = action.dataset.action;
      const id = action.dataset.id;
      if (nom === "deconnexion") { deconnexion(); return; }
      if (nom === "alertes") { activerAlertes(); return; }
      if (nom === "recharger") {
        rechargerEtRendre().then(function () { toast("Données actualisées"); }).catch(function (err) { toast(err.message || "Actualisation impossible."); });
        return;
      }
      if (nom === "nouveau-produit") { ouvrirModalProduit(null); return; }
      if (nom === "modifier-produit") { ouvrirModalProduit(id); return; }
      if (nom === "modifier-facture") { ouvrirModalFacture(id); return; }
      if (nom === "facture-remise-pct" || nom === "facture-remise-montant" || nom === "facture-remise-zero") {
        appliquerRemiseRapide(action);
        return;
      }
      if (nom === "basculer-actif") { basculerActif(id); return; }
      if (nom === "supprimer-produit") { supprimerProduit(id); return; }
      if (nom === "ajouter-variante") {
        const liste = $("#var-liste");
        if (liste) {
          liste.insertAdjacentHTML("beforeend", ligneVarianteHtml(null));
          const lignes = $$("[data-variante-ligne]", liste);
          const derniere = lignes[lignes.length - 1];
          if (derniere) derniere.querySelector("[data-var-nom]").focus();
        }
        const stockChamp = $("#p-stock");
        if (stockChamp) {
          stockChamp.disabled = true;
          const aide = $("[data-aide-stock]");
          if (aide) aide.textContent = "Géré par coloris ci-dessous.";
        }
        return;
      }
      if (nom === "supprimer-variante") {
        const ligne = action.closest("[data-variante-ligne]");
        if (ligne) ligne.remove();
        return;
      }
      if (nom === "ajouter-zone") {
        const liste = $("#zones-liste");
        if (liste) {
          liste.insertAdjacentHTML("beforeend", ligneZoneHtml(null));
          const lignes = $$(".zone-ligne", liste);
          const derniere = lignes[lignes.length - 1];
          if (derniere) derniere.querySelector("[data-zone-id]").focus();
        }
        return;
      }
      if (nom === "supprimer-zone") {
        const ligne = action.closest(".zone-ligne");
        if (ligne) ligne.remove();
        return;
      }
      if (nom === "paiement-rapide") {
        changerPaiement(id, action.dataset.valeur || "paye", null);
        return;
      }
      if (nom === "generer-mdp") {
        genererMotDePasse(action.dataset.cible);
        return;
      }
      if (nom === "aller-mdp") {
        const titre = $("#titre-mon-mdp");
        if (titre && titre.scrollIntoView) titre.scrollIntoView({ behavior: "smooth", block: "center" });
        const champ = $("#mm-actuel");
        if (champ) setTimeout(function () { try { champ.focus(); } catch (e) {} }, 300);
        return;
      }
      if (nom === "reset-mdp-admin") {
        ouvrirModalResetMdp(action.dataset.id, action.dataset.email);
        return;
      }
      if (nom === "retirer-admin") {
        retirerAdmin(action.dataset.id, action.dataset.email);
        return;
      }
      if (nom === "supprimer-admin") {
        supprimerAdmin(action.dataset.id, action.dataset.email);
        return;
      }
    });

    document.addEventListener("change", function (e) {
      const t = e.target;
      if (!t) return;
      if (t.matches("[data-statut-commande]")) {
        changerStatut(t.dataset.statutCommande, t.value, t);
        return;
      }
      if (t.matches("[data-paiement-commande]")) {
        changerPaiement(t.dataset.paiementCommande, t.value, t);
        return;
      }
      if (t.id === "p-image") majApercuProduit();
    });

    document.addEventListener("input", function (e) {
      const t = e.target;
      if (!t) return;
      if (t.matches("[data-recherche-commande]")) {
        etat.rechercheCommande = t.value;
        const pos = t.selectionStart;
        rendreCommandes();
        const champ = $("[data-recherche-commande]");
        if (champ) {
          champ.focus();
          try { champ.setSelectionRange(pos, pos); } catch (e2) {}
        }
        return;
      }
      if (t.matches("[data-recherche-produit]")) {
        etat.rechercheProduit = t.value;
        const pos = t.selectionStart;
        rendreProduits();
        const champ = $("[data-recherche-produit]");
        if (champ) {
          champ.focus();
          try { champ.setSelectionRange(pos, pos); } catch (e2) {}
        }
        return;
      }
      if (t.id === "p-image") majApercuProduit();
      if (t.closest && t.closest("#form-facture")) majResumeFacture();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        const modale = $("#admin-modale");
        if (modale && !modale.hidden) fermerModale();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && jeton && utilisateur) {
        if (expirationJeton - 120 <= Math.floor(Date.now() / 1000)) {
          rafraichirJeton().catch(function () {});
        }
        verifierNouvellesCommandes();
      }
    });
  }

  /* ---------- Démarrage ---------- */
  async function demarrer() {
    lierEvenements();
    if (!AUTH || !API) {
      afficherConnexion("Configuration manquante : impossible de joindre la boutique en ligne.");
      return;
    }
    if (!window.fetch) {
      afficherConnexion("Navigateur trop ancien : merci d'utiliser un navigateur récent.");
      return;
    }
    try {
      await rafraichirJeton();
      const estAdmin = await verifierAdmin();
      if (estAdmin) {
        entrerAdmin();
        return;
      }
      await appelerSignOut();
    } catch (e) {}
    jeton = null;
    expirationJeton = 0;
    afficherConnexion("");
  }

  demarrer();
})();
