/* =========================================================
   PULAAGU — Logique de la page unique
   Site 100 % statique : fonctionne aussi en ouvrant index.html
   directement (file://) ou via un hébergement classique.

   Tout se passe sur une seule page :
   - en-tête, menu mobile et pied de page injectés ici
   - univers (catégories) + collection filtrable / recherche / tri
   - fiche produit dans une modale (au lieu d'une page)
   - panier et commande WhatsApp dans la section #panier
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Icônes (SVG inline) ---------- */
  const ICONES = {
    fleche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    flecheGauche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    sac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1.2 12.5H4.8L6 8z"/><path d="M9 8V6.3a3 3 0 016 0V8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    moins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    corbeille: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    fermer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
    camion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg>',
    bouclier: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-2.9 7.9-7 9.5-4.1-1.6-7-5.1-7-9.5V6l7-3z"/><path d="M9 12l2.2 2.2L15.3 10"/></svg>',
    epingle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    courriel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>'
  };

  const LOGO = '<svg class="logo__mark" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="1.1"/><path d="M24 8.5l3.6 11.9 11.9 3.6-11.9 3.6L24 39.5l-3.6-11.9L8.5 24l11.9-3.6z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg>';

  const CLE_PANIER = "pulaagu_panier_v1";
  const PARAMS_INIT = new URLSearchParams(location.search);

  /* ---------- Raccourcis DOM ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Utilitaires ---------- */
  function nombre(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function formatPrix(n) {
    return nombre(n) + " GNF";
  }
  function normaliser(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function echapper(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function trouverProduit(id) {
    return PRODUITS.find(function (p) { return p.id === id; });
  }
  function categorieDe(id) {
    return CATEGORIES.find(function (c) { return c.id === id; });
  }
  function lienWhatsApp(message) {
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(message);
  }
  function ouvrirWhatsApp(message) {
    /* Un lien temporaire est plus fiable que window.open (jamais bloqué par les
       bloqueurs de fenêtres, et la page de la boutique reste ouverte). */
    const a = document.createElement("a");
    a.href = lienWhatsApp(message);
    a.target = "_blank";
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 200);
  }

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(message) {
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
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(function () { el.classList.remove("visible"); }, 2800);
  }

  /* ---------- Panier (localStorage) ---------- */
  function lirePanier() {
    try {
      const brut = JSON.parse(localStorage.getItem(CLE_PANIER) || "[]");
      if (!Array.isArray(brut)) return [];
      return brut
        .filter(function (l) { return l && trouverProduit(l.id) && Number(l.qte) > 0; })
        .map(function (l) {
          return {
            id: l.id,
            variante: typeof l.variante === "string" ? l.variante : "",
            qte: Math.min(99, Math.max(1, parseInt(l.qte, 10) || 1))
          };
        });
    } catch (e) {
      return [];
    }
  }
  function ecrirePanier(panier) {
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(panier)); } catch (e) {}
    majCompteur();
    if (typeof window.__rafraichirPanier === "function") window.__rafraichirPanier();
  }
  function totalPanier(panier) {
    return panier.reduce(function (s, l) {
      const p = trouverProduit(l.id);
      return s + (p ? p.prix * l.qte : 0);
    }, 0);
  }
  function ajouterAuPanier(id, variante, qte) {
    const produit = trouverProduit(id);
    if (!produit) return;
    const panier = lirePanier();
    const v = variante || (produit.variantes ? produit.variantes.options[0] : "");
    const q = Math.min(99, Math.max(1, parseInt(qte, 10) || 1));
    const ligne = panier.find(function (l) { return l.id === id && l.variante === v; });
    if (ligne) ligne.qte = Math.min(99, ligne.qte + q);
    else panier.push({ id: id, variante: v, qte: q });
    ecrirePanier(panier);
    toast(produit.nom + " ajouté au panier");
  }
  function modifierQte(index, delta) {
    const panier = lirePanier();
    if (!panier[index]) return;
    panier[index].qte += delta;
    if (panier[index].qte < 1) panier.splice(index, 1);
    else if (panier[index].qte > 99) panier[index].qte = 99;
    ecrirePanier(panier);
  }
  function supprimerLigne(index) {
    const panier = lirePanier();
    panier.splice(index, 1);
    ecrirePanier(panier);
  }
  function majCompteur() {
    const panier = lirePanier();
    const n = panier.reduce(function (s, l) { return s + l.qte; }, 0);
    $$(".panier-compteur").forEach(function (el) {
      const avant = el.textContent;
      el.textContent = n > 99 ? "99+" : String(n);
      el.classList.toggle("visible", n > 0);
      if (n > 0 && avant !== el.textContent) {
        el.classList.remove("est-pop");
        void el.offsetWidth;
        el.classList.add("est-pop");
      }
    });
    $$("[data-barre-total]").forEach(function (el) {
      el.textContent = panier.length ? formatPrix(totalPanier(panier)) : "Vide";
    });
  }

  /* ---------- Messages WhatsApp ---------- */
  function messageProduit(p, variante, qte) {
    const lignes = [
      "Bonjour " + CONFIG.nom + " 👋",
      "Je souhaite commander la pièce suivante :",
      "",
      "• " + p.nom + (variante && p.variantes ? " — " + p.variantes.nom + " : " + variante : ""),
      "   Quantité : " + qte,
      "   Prix unitaire : " + formatPrix(p.prix),
      "   Sous-total : " + formatPrix(p.prix * qte),
      "",
      "Merci de me confirmer la disponibilité et les frais de livraison."
    ];
    return lignes.join("\n");
  }
  function messageCommande(panier, client) {
    const lignes = ["Bonjour " + CONFIG.nom + " 👋", "Je souhaite passer commande :", ""];
    let total = 0;
    panier.forEach(function (l, i) {
      const p = trouverProduit(l.id);
      if (!p) return;
      const st = p.prix * l.qte;
      total += st;
      lignes.push(i + 1 + ". " + p.nom + (l.variante ? " (" + l.variante + ")" : ""));
      lignes.push("   " + l.qte + " × " + formatPrix(p.prix) + " = " + formatPrix(st));
    });
    const zone = CONFIG.zones[client.zone] || { label: client.zone, frais: 0 };
    lignes.push("");
    lignes.push("Sous-total : " + formatPrix(total));
    lignes.push("Livraison (" + zone.label + ") : " + (zone.frais ? formatPrix(zone.frais) : "offerte"));
    lignes.push("TOTAL : " + formatPrix(total + (zone.frais || 0)));
    lignes.push("");
    lignes.push("Paiement : " + (client.paiement === "orange" ? "Orange Money" : "Espèces à la livraison"));
    lignes.push("Nom : " + client.nom);
    lignes.push("Téléphone : " + client.telephone);
    lignes.push("Zone : " + zone.label);
    if (client.adresse) lignes.push("Adresse / repère : " + client.adresse);
    if (client.note) lignes.push("Note : " + client.note);
    lignes.push("");
    lignes.push("Merci !");
    return lignes.join("\n");
  }

  /* ---------- En-tête, menu mobile, pied de page ---------- */
  function rendreEntete() {
    const cible = $("#site-header");
    if (!cible) return;
    cible.innerHTML =
      '<div class="topbar">' +
        "<span>Livraison à Conakry &amp; partout en Guinée</span>" +
        '<span class="sep"></span><span>Paiement à la livraison ou Orange Money</span>' +
        '<span class="masquer-mobile"><span class="sep"></span>Commande par WhatsApp</span>' +
      "</div>" +
      '<header class="header" id="entete">' +
        '<div class="container header__inner">' +
          '<a class="logo" href="#accueil" aria-label="' + echapper(CONFIG.nom) + ' — accueil">' + LOGO +
            '<span class="logo__texte"><span class="logo__nom">' + CONFIG.nom + '</span><span class="logo__sous">Maison d\'élégance</span></span>' +
          "</a>" +
          '<nav class="nav" aria-label="Navigation principale">' +
            '<a href="#collection" data-nav="collection">Collection</a>' +
            '<a href="#maison" data-nav="maison">La maison</a>' +
            '<a href="#livraison" data-nav="livraison">Livraison</a>' +
            '<a href="#contact" data-nav="contact">Contact</a>' +
          "</nav>" +
          '<div class="header__actions">' +
            '<a class="icon-btn" href="#" data-lien-wa="Bonjour ' + CONFIG.nom + ' 👋 J\'aimerais un conseil pour choisir une pièce." target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp">' + ICONES.whatsapp + "</a>" +
            '<a class="icon-btn" href="#panier" aria-label="Voir mon panier">' + ICONES.sac + '<span class="panier-compteur" aria-hidden="true">0</span></a>' +
            '<button class="icon-btn burger" type="button" id="btn-menu" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu-mobile">' + ICONES.menu + "</button>" +
          "</div>" +
        "</div>" +
      "</header>";
  }

  function rendreMenuMobile() {
    const liens = [
      ["#accueil", "Accueil", "01"],
      ["#collection", "Collection", "02"],
      ["#maison", "La maison", "03"],
      ["#livraison", "Livraison & paiement", "04"],
      ["#panier", "Mon panier", "05"],
      ["#contact", "Contact", "06"]
    ];
    const menu = document.createElement("div");
    menu.className = "menu-mobile";
    menu.id = "menu-mobile";
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.setAttribute("aria-label", "Menu");
    menu.innerHTML =
      '<div class="menu-mobile__haut">' +
        '<a class="logo" href="#accueil">' + LOGO +
          '<span class="logo__texte"><span class="logo__nom">' + CONFIG.nom + '</span><span class="logo__sous">Maison d\'élégance</span></span>' +
        "</a>" +
        '<button class="icon-btn" type="button" id="btn-fermer-menu" aria-label="Fermer le menu">' + ICONES.fermer + "</button>" +
      "</div>" +
      '<nav class="menu-mobile__liens" aria-label="Menu mobile">' +
        liens.map(function (l) {
          return '<a href="' + l[0] + '"><small>' + l[2] + "</small>" + l[1] + "</a>";
        }).join("") +
      "</nav>" +
      '<div class="menu-mobile__pied">' +
        "<span>Conakry, Guinée · " + echapper(CONFIG.horaires) + "</span>" +
        '<a href="#" data-lien-wa="Bonjour ' + CONFIG.nom + ' 👋" target="_blank" rel="noopener">' + echapper(CONFIG.whatsappAffiche) + "</a>" +
        "<span>" + echapper(CONFIG.email) + "</span>" +
      "</div>";
    document.body.appendChild(menu);

    const bouton = document.getElementById("btn-menu");
    function ouvrir(etat) {
      menu.classList.toggle("ouvert", etat);
      document.body.classList.toggle("menu-ouvert", etat);
      if (bouton) bouton.setAttribute("aria-expanded", String(etat));
      if (etat) {
        const fermer = menu.querySelector("#btn-fermer-menu");
        if (fermer) fermer.focus();
      } else if (bouton && menu.contains(document.activeElement)) {
        bouton.focus();
      }
    }
    if (bouton) bouton.addEventListener("click", function () { ouvrir(true); });
    menu.querySelector("#btn-fermer-menu").addEventListener("click", function () { ouvrir(false); });
    menu.addEventListener("click", function (e) {
      const a = e.target.closest("a");
      if (!a) return;
      const versAncre = a.getAttribute("href").charAt(0) === "#";
      ouvrir(false);
      if (versAncre) {
        /* Laisse le navigateur défiler après avoir rendu la main au document */
        e.preventDefault();
        const cible = a.getAttribute("href");
        setTimeout(function () {
          const el = cible === "#accueil" ? null : document.querySelector(cible);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          else window.scrollTo({ top: 0, behavior: "smooth" });
          try { history.replaceState(null, "", cible === "#accueil" ? location.pathname + location.search : cible); } catch (err) {}
        }, 30);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("ouvert")) ouvrir(false);
    });
  }

  function rendrePied() {
    const cible = $("#site-footer");
    if (!cible) return;
    cible.innerHTML =
      '<footer class="footer">' +
        '<div class="container">' +
          '<div class="footer__grille">' +
            "<div>" +
              '<a class="logo" href="#accueil">' + LOGO +
                '<span class="logo__texte"><span class="logo__nom">' + CONFIG.nom + '</span><span class="logo__sous">Maison d\'élégance</span></span>' +
              "</a>" +
              '<p class="footer__texte">' + echapper(CONFIG.slogan) + " Un projet familial entre la Guinée et la France, pensé pour l'homme qui aime les belles choses sans ostentation.</p>" +
            "</div>" +
            "<div>" +
              '<h3 class="footer__titre">Boutique</h3>' +
              '<ul class="footer__liens">' +
                CATEGORIES.map(function (c) {
                  return '<li><a href="#collection" data-filtre="' + c.id + '">' + echapper(c.nom) + "</a></li>";
                }).join("") +
                '<li><a href="#collection" data-filtre="tous">Toute la collection</a></li>' +
              "</ul>" +
            "</div>" +
            "<div>" +
              '<h3 class="footer__titre">La maison</h3>' +
              '<ul class="footer__liens">' +
                '<li><a href="#maison">Notre histoire</a></li>' +
                '<li><a href="#livraison">Livraison &amp; paiement</a></li>' +
                '<li><a href="#contact">Contact</a></li>' +
                '<li><a href="#panier">Mon panier</a></li>' +
              "</ul>" +
            "</div>" +
            "<div>" +
              '<h3 class="footer__titre">Nous joindre</h3>' +
              '<ul class="footer__contact">' +
                "<li>" + ICONES.whatsapp + '<span><a href="#" data-lien-wa="Bonjour ' + CONFIG.nom + ' 👋" target="_blank" rel="noopener">' + echapper(CONFIG.whatsappAffiche) + "</a><br><small>WhatsApp — commandes &amp; conseils</small></span></li>" +
                "<li>" + ICONES.epingle + "<span>" + echapper(CONFIG.ville) + "<br><small>" + echapper(CONFIG.horaires) + "</small></span></li>" +
                "<li>" + ICONES.courriel + '<span><a href="mailto:' + echapper(CONFIG.email) + '">' + echapper(CONFIG.email) + "</a></span></li>" +
              "</ul>" +
            "</div>" +
          "</div>" +
          '<div class="footer__bas">' +
            "<span>© " + new Date().getFullYear() + " " + echapper(CONFIG.nom) + ". Tous droits réservés.</span>" +
            "<em>« La noblesse se tient dans la retenue. »</em>" +
            "<span>Paiement à la livraison · Orange Money</span>" +
          "</div>" +
        "</div>" +
      "</footer>";
  }

  /* ---------- Apparition au défilement ---------- */
  let observateur = null;
  function initReveal() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          observateur.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    observerReveal();
  }
  function observerReveal() {
    /* Avant l'initialisation de l'observateur, on ne force rien : initReveal
       observera l'ensemble des éléments déjà présents dans la page. */
    if (!observateur) return;
    $$(".reveal:not(.in-view)").forEach(function (el) {
      observateur.observe(el);
    });
  }

  function initEnteteCollante() {
    function maj() {
      const entete = document.getElementById("entete");
      if (entete) entete.classList.toggle("est-colle", window.scrollY > 8);
    }
    window.addEventListener("scroll", maj, { passive: true });
    maj();
  }

  /* ---------- Hero ---------- */
  function initHero() {
    const hero = $("[data-hero]");
    if (!hero) return;
    const slides = $$(".hero__slide", hero);
    const points = $$("[data-hero-point]", hero);
    if (slides.length < 2) return;
    let actif = 0;
    let minuteur = null;
    function aller(i) {
      actif = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("est-active", k === actif); });
      points.forEach(function (p, k) {
        p.classList.toggle("est-actif", k === actif);
        p.setAttribute("aria-current", k === actif ? "true" : "false");
      });
    }
    function lancer() {
      clearInterval(minuteur);
      minuteur = setInterval(function () { aller(actif + 1); }, 6000);
    }
    points.forEach(function (p, k) {
      p.addEventListener("click", function () { aller(k); lancer(); });
    });
    lancer();
  }

  /* ---------- Univers (catégories) ---------- */
  function initCategories() {
    const zone = $("[data-categories]");
    if (!zone) return;
    zone.innerHTML = CATEGORIES.map(function (c, i) {
      const n = PRODUITS.filter(function (p) { return p.categorie === c.id; }).length;
      return (
        '<a class="cat-carte reveal" href="#collection" data-filtre="' + c.id + '">' +
          '<img src="' + c.image + '" alt="' + echapper(c.nom) + '" loading="lazy" width="1000" height="1000">' +
          '<div class="cat-carte__corps">' +
            '<span class="cat-carte__num">0' + (i + 1) + " · " + n + " pièce" + (n > 1 ? "s" : "") + "</span>" +
            '<h3 class="cat-carte__nom">' + echapper(c.nom) + "</h3>" +
            '<p class="cat-carte__tag">' + echapper(c.tagline) + "</p>" +
            '<span class="cat-carte__lien">Explorer ' + ICONES.fleche + "</span>" +
          "</div>" +
        "</a>"
      );
    }).join("");
  }

  /* ---------- Collection (filtres, recherche, tri) ---------- */
  const etatCollection = { cat: "tous", q: "", tri: "reco" };
  let filtreCollection = null;

  function etatVersParams() {
    const p = new URLSearchParams();
    if (etatCollection.cat !== "tous") p.set("cat", etatCollection.cat);
    if (etatCollection.q.trim()) p.set("q", etatCollection.q.trim());
    if (etatCollection.tri !== "reco") p.set("tri", etatCollection.tri);
    return p;
  }

  function carteProduit(p) {
    const cat = categorieDe(p.categorie);
    return (
      '<article class="carte reveal" data-carte="' + p.id + '">' +
        '<div class="carte__media">' +
          '<a href="#collection" data-ouvrir="' + p.id + '" aria-label="Voir la fiche : ' + echapper(p.nom) + '">' +
            '<img src="' + p.image + '" alt="' + echapper(p.nom) + " — " + echapper(p.sousTitre) + '" loading="lazy" width="1000" height="1000">' +
          "</a>" +
          (p.badge ? '<span class="carte__badge">' + echapper(p.badge) + "</span>" : "") +
          '<button class="carte__ajout" type="button" data-add="' + p.id + '" aria-label="Ajouter ' + echapper(p.nom) + ' au panier">' + ICONES.plus + "</button>" +
        "</div>" +
        '<div class="carte__corps">' +
          '<a href="#collection" data-ouvrir="' + p.id + '" tabindex="-1">' +
            '<span class="carte__cat">' + echapper(cat ? cat.nom : "") + "</span>" +
            '<h3 class="carte__nom">' + echapper(p.nom) + "</h3>" +
            '<p class="carte__sous">' + echapper(p.sousTitre) + "</p>" +
            '<p class="carte__prix"><span class="prix">' + formatPrix(p.prix) + "</span>" +
              (p.prixBarre ? '<span class="prix-barre">' + formatPrix(p.prixBarre) + "</span>" : "") +
            "</p>" +
          "</a>" +
        "</div>" +
      "</article>"
    );
  }

  function initCollection() {
    const grille = $("[data-grille-collection]");
    if (!grille) return;
    const zoneFiltres = $("[data-filtres]");
    const champRecherche = $("[data-recherche]");
    const selectTri = $("[data-tri]");
    const compteur = $("[data-compteur]");

    etatCollection.cat = PARAMS_INIT.get("cat") || "tous";
    etatCollection.q = PARAMS_INIT.get("q") || "";
    etatCollection.tri = PARAMS_INIT.get("tri") || "reco";
    if (!CATEGORIES.some(function (c) { return c.id === etatCollection.cat; })) etatCollection.cat = "tous";
    if (["reco", "prix-asc", "prix-desc", "nom"].indexOf(etatCollection.tri) === -1) etatCollection.tri = "reco";
    if (champRecherche) champRecherche.value = etatCollection.q;
    if (selectTri) selectTri.value = etatCollection.tri;

    function rendreFiltres() {
      if (!zoneFiltres) return;
      const boutons = [{ id: "tous", nom: "Tout voir" }].concat(CATEGORIES.map(function (c) { return { id: c.id, nom: c.nom }; }));
      zoneFiltres.innerHTML = boutons.map(function (b) {
        const n = b.id === "tous" ? PRODUITS.length : PRODUITS.filter(function (p) { return p.categorie === b.id; }).length;
        const actif = etatCollection.cat === b.id;
        return '<button type="button" class="filtre' + (actif ? " est-actif" : "") + '" data-cat="' + b.id + '" aria-pressed="' + actif + '">' + echapper(b.nom) + " <small>" + n + "</small></button>";
      }).join("");
    }

    function appliquer() {
      let liste = PRODUITS.slice();
      if (etatCollection.cat !== "tous") {
        liste = liste.filter(function (p) { return p.categorie === etatCollection.cat; });
      }
      const q = etatCollection.q.trim();
      if (q) {
        const mot = normaliser(q);
        liste = liste.filter(function (p) {
          const cat = categorieDe(p.categorie);
          const variantes = p.variantes ? p.variantes.options.join(" ") : "";
          return normaliser([p.nom, p.sousTitre, p.description, p.badge || "", cat ? cat.nom : "", variantes].join(" ")).indexOf(mot) !== -1;
        });
      }
      if (etatCollection.tri === "prix-asc") liste.sort(function (a, b) { return a.prix - b.prix; });
      else if (etatCollection.tri === "prix-desc") liste.sort(function (a, b) { return b.prix - a.prix; });
      else if (etatCollection.tri === "nom") liste.sort(function (a, b) { return a.nom.localeCompare(b.nom, "fr"); });
      else liste.sort(function (a, b) { return (b.vedette ? 1 : 0) - (a.vedette ? 1 : 0); });

      grille.innerHTML = liste.length
        ? liste.map(carteProduit).join("")
        : '<div class="aucun-resultat"><strong>Aucune pièce trouvée</strong><p>Essayez un autre mot-clé ou explorez toutes nos catégories.</p></div>';

      if (compteur) {
        let texte = "<b>" + liste.length + "</b> pièce" + (liste.length > 1 ? "s" : "");
        if (etatCollection.cat !== "tous") {
          const c = categorieDe(etatCollection.cat);
          texte += " · " + echapper(c ? c.nom : "");
        }
        if (q) texte += " · recherche « " + echapper(q) + " »";
        compteur.innerHTML = texte;
      }
      observerReveal();
      try {
        const p = etatVersParams();
        const s = p.toString();
        history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
      } catch (e) {}
    }

    if (zoneFiltres) {
      zoneFiltres.addEventListener("click", function (e) {
        const b = e.target.closest("[data-cat]");
        if (!b) return;
        etatCollection.cat = b.dataset.cat;
        rendreFiltres();
        appliquer();
      });
    }
    if (champRecherche) {
      let minuteur;
      champRecherche.addEventListener("input", function () {
        clearTimeout(minuteur);
        minuteur = setTimeout(function () { etatCollection.q = champRecherche.value; appliquer(); }, 150);
      });
    }
    if (selectTri) {
      selectTri.addEventListener("change", function () { etatCollection.tri = selectTri.value; appliquer(); });
    }

    filtreCollection = function (id, defiler) {
      if (id !== "tous" && !CATEGORIES.some(function (c) { return c.id === id; })) id = "tous";
      etatCollection.cat = id;
      if (champRecherche) { champRecherche.value = ""; etatCollection.q = ""; }
      rendreFiltres();
      appliquer();
      if (defiler) {
        const cible = document.getElementById("collection");
        if (cible) cible.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    rendreFiltres();
    appliquer();
  }

  /* ---------- Fiche produit (modale) ---------- */
  let modale = null;
  let modaleContenu = null;
  let modaleDefile = null;
  let modaleJeton = 0;
  let produitModal = null;
  let varianteModal = "";
  let qteModal = 1;
  let dernierFocus = null;

  function contenuFiche(p) {
    const cat = categorieDe(p.categorie);
    const remise = p.prixBarre ? Math.round((1 - p.prix / p.prixBarre) * 100) : 0;
    return (
      '<div class="fiche__galerie">' +
        (p.badge ? '<span class="fiche__badge">' + echapper(p.badge) + "</span>" : "") +
        '<img src="' + p.image + '" alt="' + echapper(p.nom) + " — " + echapper(p.sousTitre) + '" width="1000" height="1000">' +
      "</div>" +
      '<div class="fiche__infos">' +
        '<p class="eyebrow">' + echapper(cat ? cat.nom : "") + "</p>" +
        '<h2 class="fiche__nom" id="modale-titre">' + echapper(p.nom) + "</h2>" +
        '<p class="fiche__sous">' + echapper(p.sousTitre) + "</p>" +
        '<div class="fiche__prix">' +
          '<span class="prix" data-prix>' + formatPrix(p.prix) + "</span>" +
          (p.prixBarre ? '<span class="prix-barre">' + formatPrix(p.prixBarre) + '</span><span class="fiche__remise">−' + remise + " %</span>" : "") +
        "</div>" +
        '<p class="fiche__desc">' + echapper(p.description) + "</p>" +
        (p.variantes
          ? '<div class="variantes"><span class="variante__label">' + echapper(p.variantes.nom) + '</span><div class="variante__options">' +
            p.variantes.options.map(function (o, i) {
              return '<button type="button" class="variante' + (i === 0 ? " est-active" : "") + '" data-variante="' + echapper(o) + '" aria-pressed="' + (i === 0) + '">' + echapper(o) + "</button>";
            }).join("") +
            "</div></div>"
          : "") +
        '<div class="fiche__achat">' +
          '<div class="qte">' +
            '<button type="button" data-qte="-1" aria-label="Diminuer la quantité">' + ICONES.moins + "</button>" +
            '<input type="number" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantité" data-qte-champ>' +
            '<button type="button" data-qte="1" aria-label="Augmenter la quantité">' + ICONES.plus + "</button>" +
          "</div>" +
          '<button type="button" class="btn btn--or" data-ajouter-fiche>' + ICONES.sac + " Ajouter au panier</button>" +
        "</div>" +
        '<button type="button" class="btn btn--whatsapp btn--large" data-commander-wa style="margin-top:12px">' + ICONES.whatsapp + " Commander sur WhatsApp</button>" +
        '<ul class="fiche__confiance">' +
          "<li>" + ICONES.camion + "<span>Livraison à Conakry et partout en Guinée</span></li>" +
          "<li>" + ICONES.bouclier + "<span>Paiement à la livraison ou par Orange Money</span></li>" +
          "<li>" + ICONES.whatsapp + "<span>Commande et conseils par WhatsApp, du lundi au samedi</span></li>" +
        "</ul>" +
        '<div class="fiche__details accordeon">' +
          "<details open><summary>Détails de la pièce</summary><div class=\"accordeon__contenu\"><ul>" +
            p.details.map(function (d) { return "<li>" + echapper(d) + "</li>"; }).join("") +
          "</ul></div></details>" +
          '<details><summary>Livraison &amp; paiement</summary><div class="accordeon__contenu"><p>Livraison à domicile à Conakry ou par transporteur en régions. Paiement en espèces à la réception ou par Orange Money. <a href="#livraison" data-fermer-modale>Voir tous les détails</a>.</p></div></details>' +
          '<details><summary>Une question ?</summary><div class="accordeon__contenu"><p>Écrivez-nous sur <a href="' + lienWhatsApp("Bonjour " + CONFIG.nom + " 👋 J'aimerais des informations sur : " + p.nom + ".") + '" target="_blank" rel="noopener">WhatsApp</a> : nous répondons en général en quelques minutes.</p></div></details>' +
        "</div>" +
      "</div>"
    );
  }

  function majQteModal(v) {
    qteModal = Math.min(99, Math.max(1, parseInt(v, 10) || 1));
    const champ = modale ? modale.querySelector("[data-qte-champ]") : null;
    if (champ) champ.value = qteModal;
  }

  function urlAvecProduit(id) {
    const p = etatVersParams();
    if (id) p.set("produit", id);
    const s = p.toString();
    return location.pathname + (s ? "?" + s : "") + location.hash;
  }

  function ouvrirProduit(id) {
    if (!modale || !modaleContenu) return;
    const p = trouverProduit(id);
    if (!p) return;
    produitModal = p;
    varianteModal = p.variantes ? p.variantes.options[0] : "";
    qteModal = 1;
    modaleJeton++;
    modaleContenu.innerHTML = contenuFiche(p);
    dernierFocus = document.activeElement;
    modale.hidden = false;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw > 0 ? sbw + "px" : "";
    document.body.classList.add("modale-ouverte");
    if (modaleDefile) modaleDefile.scrollTop = 0;
    requestAnimationFrame(function () { modale.classList.add("est-ouverte"); });
    try { history.replaceState(null, "", urlAvecProduit(p.id)); } catch (e) {}
    const fermer = modale.querySelector(".modale__fermer");
    if (fermer) setTimeout(function () { try { fermer.focus({ preventScroll: true }); } catch (e) { fermer.focus(); } }, 50);
  }

  function fermerModale() {
    if (!modale || modale.hidden) return;
    const jeton = ++modaleJeton;
    modale.classList.remove("est-ouverte");
    document.body.classList.remove("modale-ouverte");
    setTimeout(function () {
      if (jeton !== modaleJeton) return;
      modale.hidden = true;
      document.body.style.paddingRight = "";
      if (modaleContenu) modaleContenu.innerHTML = "";
      produitModal = null;
    }, 280);
    try {
      const p = etatVersParams();
      const s = p.toString();
      history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
    } catch (e) {}
    if (dernierFocus && typeof dernierFocus.focus === "function") {
      try { dernierFocus.focus({ preventScroll: true }); } catch (e) { dernierFocus.focus(); }
    }
    dernierFocus = null;
  }

  function piegerFocus(e) {
    if (!modale) return;
    const boite = modale.querySelector(".modale__boite");
    if (!boite) return;
    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])', boite)
      .filter(function (el) {
        /* getClientRects() écarte les éléments non rendus ; on exclut aussi
           explicitement les liens cachés dans un <details> fermé. */
        const detailsFerme = el.closest("details:not([open])");
        if (detailsFerme && !el.closest("summary")) return false;
        return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      });
    if (!focusables.length) return;
    const premier = focusables[0];
    const dernier = focusables[focusables.length - 1];
    const actif = document.activeElement;
    if (!boite.contains(actif)) {
      e.preventDefault();
      (e.shiftKey ? dernier : premier).focus();
      return;
    }
    if (e.shiftKey && actif === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && actif === dernier) {
      e.preventDefault();
      premier.focus();
    }
  }

  function initModale() {
    modale = document.getElementById("modale-produit");
    if (!modale) return;
    modaleContenu = modale.querySelector("[data-modale-contenu]");
    modaleDefile = modale.querySelector("[data-modale-defile]");

    modale.addEventListener("click", function (e) {
      if (e.target.closest("[data-fermer-modale]")) {
        fermerModale();
        return;
      }
      const v = e.target.closest("[data-variante]");
      if (v) {
        varianteModal = v.dataset.variante;
        $$("[data-variante]", modaleContenu).forEach(function (b) {
          const actif = b === v;
          b.classList.toggle("est-active", actif);
          b.setAttribute("aria-pressed", String(actif));
        });
        return;
      }
      const q = e.target.closest("[data-qte]");
      if (q) {
        majQteModal(qteModal + parseInt(q.dataset.qte, 10));
        return;
      }
      if (e.target.closest("[data-ajouter-fiche]")) {
        if (produitModal) ajouterAuPanier(produitModal.id, varianteModal, qteModal);
        return;
      }
      if (e.target.closest("[data-commander-wa]")) {
        if (produitModal) {
          ouvrirWhatsApp(messageProduit(produitModal, varianteModal, qteModal));
          toast("WhatsApp s'ouvre avec votre demande…");
        }
      }
    });
    modale.addEventListener("change", function (e) {
      if (e.target && e.target.matches("[data-qte-champ]")) majQteModal(e.target.value);
    });

    document.addEventListener("keydown", function (e) {
      if (!modale || modale.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        fermerModale();
        return;
      }
      if (e.key === "Tab") piegerFocus(e);
    });
  }

  function initDeepLink() {
    const id = PARAMS_INIT.get("produit");
    if (!id) return;
    if (!trouverProduit(id)) return;
    setTimeout(function () { ouvrirProduit(id); }, 80);
  }

  /* ---------- Panier (section en ligne) ---------- */
  function initPanier() {
    const zonePanier = $("[data-panier]");
    if (!zonePanier) return;
    const etat = { zone: Object.keys(CONFIG.zones)[0] || "conakry", paiement: "especes" };
    const champs = { nom: "", telephone: "", adresse: "", note: "" };

    function rendre() {
      const panier = lirePanier();
      if (!panier.length) {
        zonePanier.innerHTML =
          '<div class="panier__vide">' + ICONES.sac +
            "<h2>Votre panier est encore vide</h2>" +
            "<p>Découvrez nos montres, parfums et coffrets : chaque pièce est choisie pour durer.</p>" +
            '<a class="btn btn--nuit" href="#collection">Découvrir la collection</a>' +
          "</div>";
        return;
      }
      const sousTotal = totalPanier(panier);
      const nbArticles = panier.reduce(function (s, l) { return s + l.qte; }, 0);
      const zoneActuelle = CONFIG.zones[etat.zone] || { label: "", frais: 0 };
      const frais = zoneActuelle.frais || 0;
      const optionsZones = Object.keys(CONFIG.zones).map(function (k) {
        const z = CONFIG.zones[k];
        return '<option value="' + k + '"' + (k === etat.zone ? " selected" : "") + ">" + echapper(z.label) + (z.frais ? " — " + formatPrix(z.frais) : " — offert") + "</option>";
      }).join("");

      const lignes = panier.map(function (l, i) {
        const p = trouverProduit(l.id);
        const libelleVar = l.variante
          ? (p.variantes ? echapper(p.variantes.nom) : "Option") + " : " + echapper(l.variante)
          : echapper(p.sousTitre);
        return (
          '<div class="ligne-panier">' +
            '<button type="button" class="ligne-panier__img" data-ouvrir="' + p.id + '" aria-label="Voir la fiche : ' + echapper(p.nom) + '"><img src="' + p.image + '" alt="' + echapper(p.nom) + '" loading="lazy"></button>' +
            "<div>" +
              '<button type="button" class="ligne-panier__nom" data-ouvrir="' + p.id + '">' + echapper(p.nom) + "</button>" +
              '<p class="ligne-panier__var">' + libelleVar + "</p>" +
              '<div class="qte">' +
                '<button type="button" data-ligne="' + i + '" data-delta="-1" aria-label="Diminuer la quantité">' + ICONES.moins + "</button>" +
                '<input type="number" value="' + l.qte + '" readonly aria-label="Quantité">' +
                '<button type="button" data-ligne="' + i + '" data-delta="1" aria-label="Augmenter la quantité">' + ICONES.plus + "</button>" +
              "</div>" +
            "</div>" +
            '<div class="ligne-panier__droite">' +
              '<span class="ligne-panier__total">' + formatPrix(p.prix * l.qte) + "</span>" +
              '<button type="button" class="ligne-panier__suppr" data-suppr="' + i + '">' + ICONES.corbeille + " Retirer</button>" +
            "</div>" +
          "</div>"
        );
      }).join("");

      zonePanier.innerHTML =
        '<div class="panier__gauche">' +
          "<h2>Votre sélection</h2>" +
          '<p style="color:var(--texte-doux);font-size:14.5px">' + nbArticles + " article" + (nbArticles > 1 ? "s" : "") + " · Vérifiez les quantités puis indiquez vos coordonnées. Nous vous répondons sur WhatsApp pour confirmer.</p>" +
          '<div class="lignes-panier">' + lignes + "</div>" +
          '<div class="panier__actions">' +
            '<a class="lien-fleche" href="#collection">' + ICONES.flecheGauche + " Continuer mes achats</a>" +
            '<button type="button" class="ligne-panier__suppr" data-vider>Vider le panier</button>' +
          "</div>" +
        "</div>" +
        '<aside class="resume">' +
          '<h2 class="resume__titre">Récapitulatif</h2>' +
          '<p class="resume__sous">Commande par WhatsApp — sans paiement en ligne.</p>' +
          '<div class="resume__ligne"><span>Sous-total</span><span>' + formatPrix(sousTotal) + "</span></div>" +
          '<div class="resume__ligne"><span>Livraison <small data-zone-label style="color:var(--texte-doux);font-weight:400"> · ' + echapper(zoneActuelle.label) + "</small></span><span data-frais>" + (frais ? formatPrix(frais) : "Offerte") + "</span></div>" +
          '<div class="resume__total"><span>Total</span><strong data-total>' + formatPrix(sousTotal + frais) + "</strong></div>" +
          '<form id="form-commande" novalidate>' +
            '<div class="champ"><label for="nom">Nom complet <span class="req">*</span></label><input id="nom" name="nom" type="text" autocomplete="name" placeholder="Ex. : Mamadou Diallo" required></div>' +
            '<div class="champ"><label for="telephone">Téléphone / WhatsApp <span class="req">*</span></label><input id="telephone" name="telephone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+224 6XX XX XX XX" required></div>' +
            '<div class="champ"><label for="zone">Zone de livraison <span class="req">*</span></label><select id="zone" name="zone">' + optionsZones + "</select></div>" +
            '<div class="champ"><label for="adresse">Adresse ou point de repère</label><textarea id="adresse" name="adresse" placeholder="Quartier, rue, repère… (utile pour la livraison)"></textarea></div>' +
            '<span class="variante__label" style="display:block;margin-bottom:8px">Mode de paiement</span>' +
            '<div class="paiements">' +
              '<label class="paiement"><input type="radio" name="paiement" value="especes"' + (etat.paiement === "especes" ? " checked" : "") + '><span class="paiement__puce"></span><span><b>Espèces à la livraison</b><small>Vous payez au livreur</small></span></label>' +
              '<label class="paiement"><input type="radio" name="paiement" value="orange"' + (etat.paiement === "orange" ? " checked" : "") + '><span class="paiement__puce"></span><span><b>Orange Money</b><small>Paiement mobile</small></span></label>' +
            "</div>" +
            '<div class="info-orange' + (etat.paiement === "orange" ? " visible" : "") + '" data-info-orange>Après validation, vous recevrez sur WhatsApp le numéro marchand Orange Money (<b>' + echapper(CONFIG.orangeMoney) + "</b>) et les instructions. Envoyez la capture du paiement pour confirmer la commande.</div>" +
            '<div class="champ"><label for="note">Note (optionnel)</label><textarea id="note" name="note" placeholder="Emballage cadeau, heure de livraison souhaitée…"></textarea></div>' +
            '<button type="submit" class="btn btn--whatsapp btn--large">' + ICONES.whatsapp + " Envoyer ma commande sur WhatsApp</button>" +
            '<p class="note-whatsapp">En cliquant, WhatsApp s\'ouvre avec votre message prêt à envoyer. Aucun paiement n\'est effectué sur ce site.</p>' +
          "</form>" +
        "</aside>";

      // Restauration des champs saisis
      Object.keys(champs).forEach(function (k) {
        const el = zonePanier.querySelector("#" + k);
        if (el) el.value = champs[k];
      });

      const selectZone = zonePanier.querySelector("#zone");
      if (selectZone) {
        selectZone.addEventListener("change", function () {
          etat.zone = selectZone.value;
          majTotaux();
        });
      }
      $$('input[name="paiement"]', zonePanier).forEach(function (radio) {
        radio.addEventListener("change", function () {
          if (radio.checked) {
            etat.paiement = radio.value;
            majTotaux();
          }
        });
      });
      const form = zonePanier.querySelector("#form-commande");
      if (form) form.addEventListener("submit", soumettre);
    }

    function majTotaux() {
      const panier = lirePanier();
      const sousTotal = totalPanier(panier);
      const zone = CONFIG.zones[etat.zone] || { label: "", frais: 0 };
      const frais = zone.frais || 0;
      const maj = function (sel, txt) {
        const el = zonePanier.querySelector(sel);
        if (el) el.textContent = txt;
      };
      maj("[data-frais]", frais ? formatPrix(frais) : "Offerte");
      maj("[data-zone-label]", " · " + zone.label);
      maj("[data-total]", formatPrix(sousTotal + frais));
      const info = zonePanier.querySelector("[data-info-orange]");
      if (info) info.classList.toggle("visible", etat.paiement === "orange");
    }

    function soumettre(e) {
      e.preventDefault();
      const panier = lirePanier();
      if (!panier.length) { rendre(); return; }
      const nom = (champs.nom || "").trim();
      const telephone = (champs.telephone || "").trim();
      const adresse = (champs.adresse || "").trim();
      const note = (champs.note || "").trim();
      const zone = etat.zone;
      let premier = null;
      [
        ["#nom", nom.length >= 2],
        ["#telephone", telephone.replace(/[^0-9]/g, "").length >= 8]
      ].forEach(function (test) {
        const el = zonePanier.querySelector(test[0]);
        if (!el) return;
        el.classList.toggle("erreur", !test[1]);
        if (!test[1] && !premier) premier = el;
      });
      if (premier) {
        premier.focus();
        toast("Merci de compléter votre nom et votre téléphone.");
        return;
      }
      ouvrirWhatsApp(messageCommande(panier, { nom: nom, telephone: telephone, zone: zone, paiement: etat.paiement, adresse: adresse, note: note }));
      toast("WhatsApp s'ouvre avec votre commande…");
    }

    zonePanier.addEventListener("click", function (e) {
      const d = e.target.closest("[data-delta]");
      if (d) {
        modifierQte(parseInt(d.dataset.ligne, 10), parseInt(d.dataset.delta, 10));
        return;
      }
      const s = e.target.closest("[data-suppr]");
      if (s) {
        supprimerLigne(parseInt(s.dataset.suppr, 10));
        toast("Article retiré du panier");
        return;
      }
      if (e.target.closest("[data-vider]")) {
        ecrirePanier([]);
        toast("Panier vidé");
      }
    });
    zonePanier.addEventListener("input", function (e) {
      const t = e.target;
      if (t && t.id && Object.prototype.hasOwnProperty.call(champs, t.id)) {
        champs[t.id] = t.value;
        t.classList.remove("erreur");
      }
    });

    window.__rafraichirPanier = rendre;
    rendre();
  }

  /* ---------- Contact ---------- */
  function initContact() {
    const form = $("[data-form-contact]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const nom = form.elements.nom.value.trim();
      const telephone = form.elements.telephone.value.trim();
      const sujet = form.elements.sujet.value;
      const message = form.elements.message.value.trim();
      let premier = null;
      [
        [form.elements.nom, nom.length >= 2],
        [form.elements.telephone, telephone.replace(/[^0-9]/g, "").length >= 8],
        [form.elements.message, message.length >= 5]
      ].forEach(function (test) {
        test[0].classList.toggle("erreur", !test[1]);
        if (!test[1] && !premier) premier = test[0];
      });
      if (premier) {
        premier.focus();
        toast("Merci de compléter les champs demandés.");
        return;
      }
      const texte = [
        "Bonjour " + CONFIG.nom + " 👋",
        "Sujet : " + sujet,
        "",
        message,
        "",
        "Nom : " + nom,
        "Téléphone : " + telephone
      ].join("\n");
      ouvrirWhatsApp(texte);
      toast("WhatsApp s'ouvre avec votre message…");
    });
    form.addEventListener("input", function (e) {
      if (e.target && e.target.classList) e.target.classList.remove("erreur");
    });
  }

  /* ---------- Textes reliés à la configuration ---------- */
  function initAffiches() {
    $$("[data-wa-affiche]").forEach(function (el) { el.textContent = CONFIG.whatsappAffiche; });
    $$("[data-om-affiche]").forEach(function (el) { el.textContent = CONFIG.orangeMoney; });
    $$("[data-email-affiche]").forEach(function (el) {
      el.textContent = CONFIG.email;
      if (el.tagName === "A") el.href = "mailto:" + CONFIG.email;
    });
    $$("[data-lien-wa]").forEach(function (a) {
      a.href = lienWhatsApp(a.dataset.lienWa || ("Bonjour " + CONFIG.nom + " 👋"));
    });
    $$("[data-nb-produits]").forEach(function (el) { el.textContent = PRODUITS.length; });
    $$("[data-zone-frais]").forEach(function (el) {
      const z = CONFIG.zones[el.dataset.zoneFrais];
      if (z) el.textContent = z.frais ? formatPrix(z.frais) : "Offert";
    });
    $$("[data-zone-delai]").forEach(function (el) {
      const z = CONFIG.zones[el.dataset.zoneDelai];
      if (z) el.textContent = z.delai;
    });
  }

  /* ---------- Navigation : lien actif au défilement ---------- */
  function initScrollSpy() {
    const liens = $$(".nav a[data-nav]");
    if (!liens.length || !("IntersectionObserver" in window)) return;
    const carte = {};
    liens.forEach(function (a) { carte[a.dataset.nav] = a; });
    const obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        liens.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        const l = carte[en.target.id];
        if (l) { l.classList.add("is-active"); l.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    /* On observe aussi les sections sans lien (héros, panier…) pour
       éteindre le lien actif lorsqu'on les traverse. */
    ["accueil", "univers", "collection", "maison", "promesse", "livraison", "etapes", "panier", "contact"].forEach(function (id) {
      const s = document.getElementById(id);
      if (s) obs.observe(s);
    });
  }

  /* ---------- Clics globaux (fiches, ajout rapide, filtres) ---------- */
  document.addEventListener("click", function (e) {
    const add = e.target.closest("[data-add]");
    if (add) {
      const p = trouverProduit(add.dataset.add);
      if (p) {
        ajouterAuPanier(p.id, p.variantes ? p.variantes.options[0] : "", 1);
        add.classList.remove("est-ajoute");
        void add.offsetWidth;
        add.classList.add("est-ajoute");
      }
      return;
    }
    const ouv = e.target.closest("[data-ouvrir]");
    if (ouv) {
      e.preventDefault();
      ouvrirProduit(ouv.dataset.ouvrir);
      return;
    }
    const fil = e.target.closest("[data-filtre]");
    if (fil) {
      e.preventDefault();
      if (typeof filtreCollection === "function") filtreCollection(fil.dataset.filtre, true);
    }
  });

  /* ---------- Démarrage ---------- */
  rendreEntete();
  rendreMenuMobile();
  rendrePied();
  initAffiches();
  initEnteteCollante();
  initHero();
  initCategories();
  initCollection();
  initModale();
  initPanier();
  initDeepLink();
  initContact();
  initReveal();
  initScrollSpy();
  majCompteur();
})();
