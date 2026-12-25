// Orbelle Live, le site que construit l'équipe : une seule page, avec un interrupteur par fonctionnalité publiée.
// Les réglages viennent de l'adresse, les mêmes que les builds de Star Squadron (game/plateau/js/jeu.js, optionsBuild) :
//   ?f=F10,F14        les fonctionnalités en ligne en plus des 5 Must      &neuf=F14   celles de ce cycle (interrupteur)
//   &crash=F07        publiées avec un bug bloquant                        &pasfun=F09 publiées « Pas clair »
//   &mineur=F06       avec un bug mineur ; &mineurConnu= : ceux que l'équipe connaissait (le panneau les nomme)
//   &regle=FB03,FB05  les demandes réglées par un correctif                &fin=F07    les finitions
//   &art=direction:b  le style d'ARTY (a, b, c)                            &vignette=1 le site seul, pour une image
//   &lang=en          le jeu en anglais (donnees-en.js, cartes-media-en.js)
//   &auto=1           Scarlett se promène toute seule (la soirée finale)   &partie=42  la partie, pour garder l'XP d'une version à l'autre
// « Jouer », ici, c'est aider les habitants, un par un : trouver leur événement sur le site de l'équipe, puis le bon
// lieu sur la carte du site, la seule (carte-jeu.js). Une erreur du site, et l'habitant trouve porte close.
(function () {
  const L = window.LANGUE, V = window.VILLE[L], AUTRE = window.VILLE[L === "en" ? "fr" : "en"], M = window.MEDIA[L], FN = M.fonctionnalites;
  document.documentElement.lang = L;
  const adresse = new URLSearchParams(window.REGLAGE || location.search);
  const liste = (k) => (adresse.get(k) || "").split(",").filter(Boolean);
  const MUSTS = ["F02", "F09", "F07", "F06", "F13"];
  const extra = liste("f").filter((f) => FN[f] && !MUSTS.includes(f));
  const neuves = adresse.get("neuf") === null ? extra : liste("neuf");
  const crash = liste("crash"), flou = liste("pasfun"), mineur = liste("mineur"), connus = liste("mineurConnu"), regle = liste("regle"), fin = liste("fin");
  const auto = adresse.get("auto") === "1", vignette = adresse.get("vignette") === "1";
  // Le cycle de cette version débloque les secrets de la ville. Sans lui, on le devine au nombre de fonctionnalités.
  const cycle = +adresse.get("cycle") || [0, 3, 7, 11, 99].findIndex((k) => extra.length <= k) + 1;
  const eteintes = new Set();
  // « vaisseaux:2:r » (le plateau) ou « direction:c » : le style, puis « r » (retouché) ou « 2 » (deuxième choix).
  const [, choixArt, soin] = /:(\d|[abc])(?::(r|2))?/.exec(adresse.get("art") || "") || [], style = choixArt && (/\d/.test(choixArt) ? "abc"[choixArt] : choixArt) + (choixArt !== "a" && soin && /[2c]/.test(choixArt) ? "2" : "");
  if (style) document.body.dataset.style = style;

  const on = (f) => MUSTS.includes(f) || (extra.includes(f) && !eteintes.has(f));
  const B = (f) => on(f) && crash.includes(f), C = (f) => on(f) && flou.includes(f), m = (f) => on(f) && mineur.includes(f);
  const $ = (id) => document.getElementById(id);
  const ech = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tr = (cle, v) => Object.entries(v).reduce((s, [k, x]) => s.split("{" + k + "}").join(x), T[cle]);
  const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase();

  // L'état de la visite.
  let vue = "agenda", fiche = null, cat = null, date = null, mot = "", gratuit = false, famille = false, pres = false, traduit = false, demande = "", message = "", lieu = null;
  const favoris = new Set();
  // « Vide-grenier rangé dans Musique » : si l'équipe a retiré les événements passés, il faut un vide-grenier à venir pour le voir.
  if (m("F01") && regle.includes("FB05")) V.evenements.find((e) => e.id === "vide").jour = 10;
  // F23, le site dans l'autre langue : l'anglais, ou le français quand on joue en anglais. « Pas clair » : seulement le menu.
  // Le mini-jeu, lui, garde la langue du jeu : seuls ces textes, ceux des pages du site, se traduisent.
  const PAGES = new Set(("accroche aujourdhui agenda commerces fete proposer apropos mentions contact favoris toutes weekend toutesDates chercher gratuit famille autour vous proches liste rien touteListe rienLieu retour quand ou prix verifie partager itineraire ajouter source "
    + "partage surPlace aPied ajoute ouvert ouvertLundi champs envoyer propMerci lettreTitre lettreTexte inscrire lettreOui lettreCase lettreMerci legal legalContact qui position positionFloue accepter refuser voirSite").split(" "));
  const enTraduit = () => traduit && on("F23") && !C("F23") && !B("F23");
  const D = () => (enTraduit() ? AUTRE : V), langue = () => (enTraduit() === (L === "fr") ? "en" : "fr");
  const T = new Proxy(V.t, { get: (o, k) => (PAGES.has(k) ? D().t[k] : o[k]) });
  const euros = (p) => (langue() === "en" ? "€" + p : p + " €");
  // « 20h00 » devient « 8pm » en anglais. Dans les données, l'heure reste celle du français.
  const heure = (h) => { if (langue() === "fr") return h; const [a, mn] = h.split("h"); return ((a % 12) || 12) + (+mn ? ":" + mn : "") + (a < 12 ? "am" : "pm"); };
  const autre = (e) => (enTraduit() && AUTRE.evenements.concat(AUTRE.copro).find((x) => x.id === e.id)) || e, titre = (e) => autre(e).titre, texte = (e) => autre(e).texte || "";
  const nomCat = (k) => D().categories[k].nom;
  // Jamais sur l'écran de Scarlett : elle guide les habitants, et rien ne doit masquer son direct.
  if (C("F05") && !auto) demande = "arrivee";

  // --- Les événements affichés ------------------------------------------------------------------------
  function dateDe(j) {
    const n = 3 + j;                                             // le 3 juin est un jeudi
    if (langue() === "en") return `${D().jours[((j % 7) + 7) % 7]} ${n > 0 ? n + " June" : n + 31 + " May"}`;
    return `${D().jours[((j % 7) + 7) % 7]} ${n > 0 ? n + " juin" : n + 31 + " mai"}`;
  }
  const weekend = (e) => e.jour === 2 || (e.jour === 3 && !m("F03"));
  const catDe = (e) => (m("F01") && e.id === "vide" ? "musique" : e.cat);
  // À pied depuis le Pont Vieux, où se trouve le joueur, sur la carte qu'on voit : le même chiffre dans la liste et sur la fiche.
  function distance(e) { const l = CarteJeu.LIEUX[e.lieu], p = CarteJeu.LIEUX.pont; return e.lieu === "pont" ? 0 : Math.round(Math.hypot(l[0] - p[0], l[1] - p[1]) * 4 / 10) * 10 + 40; }

  const metres = (e) => (m("F05") && e.id.length % 2 ? (distance(e) / 1609).toFixed(2) + " mi" : distance(e) + " m");

  function evenements() {
    if (B("F09") || B("F12")) return [];
    let l = V.evenements.filter((e) => e.base || on("F12") || (e.annule && B("F08")));      // le concert annulé, même sans robot
    // Une collecte automatique bien faite retire le concert annulé.
    l = l.filter((e) => !e.annule || B("F08"));
    if (C("F12")) l.push(V.copro);
    if (m("F12")) l = l.concat(V.doublons);          // trois sources, trois fois le même concert
    if (regle.includes("FB05")) l = l.filter((e) => e.jour >= 0);
    l = l.slice().sort((a, b) => a.jour - b.jour || parseInt(a.heure) - parseInt(b.heure));
    if (C("F09")) l = l.map((e, i) => [((i * 7) + 3) % 11, i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
    if (m("F09")) { const i = l.findIndex((e) => e.id === "course"); if (i >= 0) l.splice(i, 0, l[i]); }
    if (cat && on("F01")) l = l.filter((e) => catDe(e) === cat);
    if (date === "weekend" && on("F03")) l = l.filter(weekend);
    if (/^\d{4}-\d\d-\d\d$/.test(date || "") && on("F03")) l = l.filter((e) => new Date(Date.UTC(2027, 5, 3 + e.jour)).toISOString().slice(0, 10) === date);
    if (gratuit && on("F21")) l = l.filter((e) => !e.prix || (m("F21") && e.id === "marionnettes"));
    if (famille && on("F21")) l = l.filter((e) => e.famille);
    if (mot && on("F14")) l = l.filter((e) => {
      const ou = [e.titre, e.texte, V.lieux[e.lieu].nom, V.categories[e.cat].nom, titre(e), texte(e), nomCat(e.cat)].join(" ");
      if (m("F14")) return ou.toLowerCase().includes(mot.toLowerCase());
      // La recherche « intelligente » : elle comprend aussi une envie (« pour danser », « avec les petits »).
      const q = sansAccent(mot.trim()), envies = Object.entries(V.envies).filter(([k]) => k.split(" ").some((w) => q.includes(w))).map((x) => x[1]);
      return sansAccent(ou).includes(q) || envies.includes(e.cat);
    });
    return l;
  }
  // La carte montre les événements de la liste ; un clic sur un lieu ne garde que les siens. Elle répète les défauts de F10.
  const carteOk = () => on("F10") && !B("F10");
  const ici = (e) => (C("F10") ? lieu === "place" : e.lieu === lieu && !(m("F10") && e.id === "contes"));
  function affiches() {
    let l = evenements();
    if (lieu && carteOk()) l = l.filter(ici);
    if (pres && on("F05")) l.sort((a, b) => distance(a) - distance(b));
    return l;
  }

  // --- Les morceaux de la page --------------------------------------------------------------------------
  const menu = (k) => (traduit ? AUTRE.t[k] : T[k]);
  const b = (action, texte, classe = "", plus = "") => `<button class="${classe}" data-a="${action}" ${plus}>${texte}</button>`;

  function entete() {
    if (B("F02")) return "";
    const nom = m("F02") ? "Orbele Live" : M.site;
    const liens = [["agenda", true], ["commerces", on("F04")], ["fete", on("F20")], ["proposer", on("F16")], ["apropos", on("F19")], ["favoris", on("F24") && !C("F24")]]
      .filter((x) => x[1]).map(([k]) => b("vue:" + k, (k === "agenda" ? "▦ " : "") + menu(k), (k === "agenda" ? "onglet-agenda" : "lien") + (vue === k && !fiche ? " actif" : ""))).join("");
    return `<header class="tete"><div class="marque"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16"/><path d="M2 20c5-5 9 4 15-1s9 3 15-1M5 26c5-4 8 3 12-1s8 2 12-1"/><circle class="soleil" cx="17" cy="11" r="4.5"/></svg><b>${nom}</b></div><nav>${liens}</nav>${on("F23") ? b("traduire", traduit === (L === "fr") ? "FR" : "EN", "langue") : ""}<div class="profil" id="profil"></div></header>`;
  }
  function hero() {
    if (B("F02")) return "";
    const f = C("F02");
    return `<div class="hero"><p class="jour">${f ? "" : T.aujourdhui}</p><h1>${f ? T.accrocheFloue : enTraduit() && m("F23") ? AUTRE.t.accrocheMineur : T.accroche}</h1>${f ? `<p>${T.sousFloue}</p>` : ""}</div>`;
  }
  function filtres() {
    let h = on("F14") ? `<label class="recherche"><span>⌕</span><input id="mot" value="${ech(mot)}" placeholder="${T.chercher}" aria-label="${T.chercher}"></label>` : "";
    if (on("F03")) h += C("F03")
      ? `<label class="brut">${T.dateBrute} <input id="datebrute" value="${ech(date || "")}" size="11"></label>`
      : `<div class="puces">${b("date:", T.toutesDates, "puce" + (!date ? " actif" : ""))}${b("date:weekend", T.weekend, "puce" + (date ? " actif" : ""))}</div>`;
    if (on("F01")) h += `<div class="puces">${b("cat:", T.toutes, "puce" + (!cat ? " actif" : ""))}` + (C("F01")
      ? V.troisLangues.map((n, i) => b("cat:" + Object.keys(V.categories)[Math.min(4, Math.floor(i / 3))], n, "puce")).join("")
      : Object.keys(V.categories).map((k) => b("cat:" + k, nomCat(k), "puce" + (cat === k ? " actif" : ""))).join("")) + "</div>";
    if (on("F21")) h += `<div class="puces">${b("gratuit", C("F21") ? V.initiales[0] : T.gratuit, "puce" + (gratuit ? " actif" : ""))}${b("famille", C("F21") ? V.initiales[1] : T.famille, "puce" + (famille ? " actif" : ""))}</div>`;
    return h ? `<div class="filtres">${h}</div>` : "";
  }

  // F18 : une image par catégorie, dessinée (aucune photo empruntée). « Pas clair » : la mairie partout.
  function photo(e, grande) {
    if (!on("F18")) return "";
    const k = C("F18") ? "mairie" : e.cat, etire = m("F18") && e.id === "concert" ? ' preserveAspectRatio="none" viewBox="38 20 22 34"' : ' viewBox="0 0 100 64" preserveAspectRatio="xMidYMid slice"';
    const D = {
      musique: '<rect class="p1" width="100" height="64"/><circle class="p2" cx="50" cy="30" r="19"/><path class="p3" d="M0 50q12-6 25 0t25 0t25 0t25 0v14H0z"/><path class="p4" d="M44 38V20l14-4v18"/><circle class="p5" cx="40" cy="38" r="4.5"/><circle class="p5" cx="54" cy="34" r="4.5"/>',
      famille: '<rect class="p1" width="100" height="64"/><path class="p3" d="M0 48q50-16 100 0v16H0z"/><path class="p2" d="M62 8l14 14-14 18-12-18z"/><path class="p4" d="M62 40q-8 6-22 12"/><circle class="p5" cx="38" cy="46" r="4"/><path class="p5" d="M33 62l5-12 5 12z"/>',
      marche: '<rect class="p1" width="100" height="64"/><path class="p2" d="M18 14h64l6 14H12z"/><path class="p3" d="M18 40h64v16H18z"/><path class="p4" d="M20 28v28M80 28v28"/><circle class="p5" cx="34" cy="38" r="5"/><circle class="p5" cx="48" cy="38" r="5"/><circle class="p5" cx="62" cy="38" r="5"/>',
      sport: '<rect class="p1" width="100" height="64"/><path class="p3" d="M0 44l100-12v32H0z"/><path class="p4" d="M0 54l100-12"/><circle class="p2" cx="56" cy="16" r="6"/><path class="p4" d="M54 23l-6 13 9 6-3 12M48 36l-12 9M53 25l12 6M53 25l-12 2"/>',
      culture: '<rect class="p1" width="100" height="64"/><path class="p2" d="M24 10h52v34H24z"/><path class="p3" d="M28 38l12-14 9 9 8-11 15 16z"/><circle class="p5" cx="64" cy="18" r="3.5"/><path class="p4" d="M0 56h100"/>',
      mairie: '<rect class="p1" width="100" height="64"/><path class="p2" d="M22 26h56v30H22zM18 26l32-14 32 14z"/><path class="p3" d="M46 40h8v16h-8zM30 32h6v8h-6zM64 32h6v8h-6z"/><path class="p4" d="M50 12V4h8v4h-8"/>'
    };
    return `<svg class="photo ph-${k}${grande ? " grande" : ""}" aria-hidden="true"${etire}>${D[k]}</svg>`;
  }
  // F07, bug mineur : 8 h devient 20 h. Une erreur classique quand un robot lit une affiche.
  const heureDe = (e) => (m("F07") && parseInt(e.heure) < 12 ? e.heure.replace(/^\d+/, (h) => +h + 12) : e.heure);
  function ligne(e) {
    const c = V.categories[e.cat], ic = on("F15") ? (m("F15") && e.cat === "marche" ? "♪" : c.icone) : "";
    const et = on("F21") ? [[!e.prix || (m("F21") && e.id === "marionnettes"), T.gratuit, V.initiales[0]], [e.famille, T.famille, V.initiales[1]]].filter((x) => x[0]).map((x) => `<em>${C("F21") ? x[2] : x[1]}</em>`).join("") : "";
    const dist = pres && on("F05") ? `<em class="dist">${metres(e)}</em>` : "";
    return `<li class="${on("F15") ? "c-" + (C("F15") ? "vert" + (Object.keys(V.categories).indexOf(e.cat) + 1) : e.cat) : ""}"><button data-a="fiche:${e.id}">${photo(e)}${ic ? `<i class="icone">${ic}</i>` : ""}<span class="corps"><strong>${titre(e)}</strong><span>${C("F07") ? T.vagueQuand + " · " + T.vagueOu : dateDe(e.jour) + " · " + heure(heureDe(e)) + " · " + V.lieux[e.lieu].nom}</span><span class="ets">${e.src && on("F12") ? `<em class="src">${tr("source", { x: autre(e).src || e.src })}</em>` : ""}${et}${dist}${badge(e, true)}</span></span></button></li>`;
  }
  function badge(e, court) {
    if (!on("F08")) return "";
    if (C("F08")) return '<em class="ver gris">✓</em>';
    const jour = m("F08") && e.id === "marche" ? T.verifie.replace("2 ", "31 ") : T.verifie;
    return `<em class="ver">✓ ${court ? jour.split(/ auprès| with/)[0] : jour}</em>`;
  }

  function agenda() {
    const l = affiches(), seul = lieu && carteOk();
    // Un bloc qui n'arrive jamais (F15, F18) : la liste ne vient pas.
    const bloque = B("F15") || B("F18");
    const corps = mot && C("F14") ? `<p class="bavarde">${T.iaBavarde}</p>` : bloque ? `<div class="charge"><i></i></div>`
      : l.length ? `<ul class="liste">${l.map(ligne).join("")}</ul>`
        : B("F09") || B("F12") ? '<div class="vide"></div>' : `<p class="vide">${seul ? T.rienLieu : T.rien}</p>`;
    return hero() + `<section class="evenements"><h2>${seul ? V.lieux[lieu].nom : pres && on("F05") ? T.proches : T.liste}${seul ? b("lieu:", T.touteListe + " ✕", "puce") : ""}</h2>${corps}</section>` + lettre();
  }
  function lettre() {
    if (!on("F17")) return "";
    // Inscrit une fois, c'est pour toute la partie : une ligne de confirmation, puis plus rien.
    if (inscrit) return message === "lettre" ? `<p class="lettre-merci" role="status">✓ ${m("F17") ? T.lettreMineur : T.lettreMerci}</p>` : "";
    return `<section class="lettre"><div><h2>${T.lettreTitre}</h2><p>${T.lettreTexte}</p><p id="faccord" hidden>${T.lettreCase}</p></div><div>${b("inscrire", T.inscrire, "plein")}<label><input type="checkbox" id="accord" ${C("F17") ? "checked" : ""}> <small>${T.lettreOui}</small></label></div></section>`;
  }

  function laFiche(e) {
    // F07, bug bloquant : le mauvais jour, avec aplomb.
    const jour = dateDe(e.jour + (B("F07") ? 1 : 0)), prix = on("F07") && (regle.includes("FB03") || on("F21")) ? (e.prix ? euros(e.prix) : T.gratuit) : null;
    const cachee = C("F07");
    const orga = C("F06") ? T.cliquezIci : tr("voirSite", { x: window.ORGANISATEURS[langue()][e.org].qui || e.org });
    return `<article class="fiche">${b("vue:agenda", T.retour, "retour")}${photo(e, true)}<h1>${titre(e)} ${on("F24") ? b("favori:" + e.id, favoris.has(e.id) ? "♥" : "♡", "coeur", 'aria-label="' + FN.F24.nom + '"') : ""}</h1>${badge(e)}
      <p class="texte">${texte(e)}</p>${`<dl><div><dt>${T.quand}</dt><dd>${cachee ? T.vagueQuand : jour + ", " + heure(heureDe(e))}</dd></div><div><dt>${T.ou}</dt><dd>${cachee ? T.vagueOu : V.lieux[e.lieu].nom}${pres && on("F05") && !cachee ? ` <em class="dist">${metres(e)}</em>` : ""}</dd></div>${prix ? `<div><dt>${T.prix}</dt><dd>${prix}</dd></div>` : ""}</dl>`}
      ${!auto && etape === "ou" && choix === e ? `<p class="message consigne">${tr("cliquezLieu", { x: quetes[n].qui })}</p>${b("carte", T.versCarte, "plein vers-carte")}` : ""}
      <div class="actions">${b("orga:" + e.id, orga + " ↗", "vide-b")}${on("F22") ? b("agendaperso", C("F22") ? "▦" : T.ajouter, "vide-b") : ""}${fin.includes("F07") ? b("partager", T.partager, "vide-b") : ""}${fin.includes("F06") ? b("itineraire:" + e.id, T.itineraire, "vide-b") : ""}</div>
      ${message && message !== "lettre" ? `<p class="message">${ech(message)}</p>` : ""}</article>`;
  }

  function autrePage() {
    if (vue === "commerces") return `<section class="texte-page"><h1>${T.commerces}</h1><div class="commerces">${D().commerces.map((c, i) => `<div><strong>${c[0]}</strong>${C("F04") ? `<span>${langue() === "en" ? `“${c[3]}”` : `« ${c[3]} »`}</span>` : `<span>${c[1]}</span><span>${c[2]}</span><em>${i === 0 && m("F04") ? T.ouvertLundi : T.ouvert}</em>`}</div>`).join("")}</div></section>`;
    if (vue === "fete") return `<section class="fete"><p>${m("F20") ? T.compteFaux : T.compte}</p><h1>${T.fete}</h1>${C("F20") ? `<div class="affichette">${D().fete.map((x) => x.slice(0, 4).join(" ")).join(" · ")}</div>` : `<ul>${D().fete.map((x) => `<li><b>${x[0]} ${x[1]}</b><strong>${x[2]}</strong><span>${x[3]}</span></li>`).join("")}</ul>`}</section>`;
    if (vue === "apropos") return `<section class="texte-page"><h1>${T.apropos}</h1><p>${C("F19") ? T.quiFlou : T.qui}</p>${m("F19") ? `<p>${T.fauxLorem}</p>` : ""}</section>`;
    if (vue === "mentions") return `<section class="texte-page"><h1>${T.mentions}</h1>${B("F13") ? '<div class="vide"></div>' : `<p>${T.legal}</p><p class="${C("F13") ? "fantome" : ""}">${m("F13") ? T.legalFaute : T.legalContact}</p>`}</section>`;
    if (vue === "favoris") return `<section class="texte-page"><h1>${T.favoris}</h1><ul class="liste">${V.evenements.concat(V.copro).filter((e) => favoris.has(e.id)).map(ligne).join("") || `<p class="vide">♡</p>`}</ul></section>`;
    if (vue === "proposer") {
      const champs = T.champs.concat(C("F16") ? D().champsEnTrop : []);
      return `<section class="texte-page"><h1>${T.proposer}</h1><div class="champs">${champs.map((c, i) => `<label>${c}${C("F16") ? " *" : ""}<input value="${i === 0 ? D().exemple[0] : i === 1 && m("F16") ? D().exemple[1] : ""}"></label>`).join("")}</div>${message ? `<p class="message">${ech(message)}</p>` : ""}${b("envoyer", T.envoyer, "plein")}</section>`;
    }
    return agenda();
  }

  function pied() {
    return `<footer class="pied"><span>${M.site}</span>${b("vue:mentions", T.mentions, "lien")}${b("vue:mentions", T.contact, "lien" + (C("F13") ? " fantome" : ""))}</footer>`;
  }

  // --- L'affichage ------------------------------------------------------------------------------------------
  const fermerPages = () => $("site").querySelectorAll(".plante, .orga, .demande").forEach((x) => x.remove());
  // Deux clics, pas trois : ouvrir un événement, c'est le choisir ; le clic suivant, sur la carte, emmène l'habitant.
  function choisir() {
    if (auto || vignette || libre || !["cherche", "ou"].includes(etape)) return;
    choix = fiche ? evenement(fiche) : null; etape = choix ? "ou" : "cherche"; barre();
  }
  function dessiner(haut) {
    choisir();
    const page = $("page"), focus = document.activeElement && document.activeElement.id, y = page.scrollTop;
    const e = fiche && evenement(fiche);
    $("url").textContent = "live.orbelle" + (e ? "/evenement/" + e.id : vue === "agenda" ? "" : "/" + vue);
    fermerPages();
    $("entete").innerHTML = entete(); $("filtres").innerHTML = traduit && B("F23") ? "" : filtres();
    page.innerHTML = `<main>${traduit && B("F23") ? "" : e ? laFiche(e) : (vue === "agenda" ? "" : `<p class="haut-page">${b("vue:agenda", T.retour, "retour")}</p>`) + autrePage()}</main>` + pied();
    $("autour").innerHTML = on("F05") ? b("autour", "◎ " + T.autour + (pres ? " ✕" : ""), "autour" + (pres ? " actif" : "")) : "";
    if (demande) $("site").insertAdjacentHTML("beforeend", `<div class="demande"><p>${C("F05") ? T.positionFloue : T.position}</p>${b("position", T.accepter, "plein")}${b("refuser", T.refuser, "vide-b")}</div>`);
    page.scrollTop = haut ? 0 : y;
    if (ville) { ville.habiller(); ville.vous(pres && on("F05") && !B("F05") ? T.vous : ""); if (!auto) montrerFiche(); }
    profil();
    if (focus && $(focus)) { const c = $(focus); c.focus({ preventScroll: true }); if (c.setSelectionRange) c.setSelectionRange(c.value.length, c.value.length); }
  }
  // Le niveau, à la place du futur profil : en haut à droite du site.
  function profil() {
    const p = $("profil"), v = niveau(); if (!p) return;
    p.title = v.nom; p.innerHTML = `<b>${tr("niveau", { n: v.k + 1 })}</b><span>${tr("xp", { n: v.total })}</span><div class="jauge"><i style="width:${Math.round(v.part * 100)}%"></i></div>`;
  }
  // Un bug bloquant : le site ne répond plus, et on lit ce qui est écrit sur la carte.
  function planter(f) {
    const d = document.createElement("div");
    d.className = "plante";
    d.innerHTML = `<strong>${T.plante}</strong><p>${FN[f].b}</p>${b("recharger", T.recharger, "plein")}`;
    $("site").appendChild(d);
  }
  // Le faux site de l'organisateur (organisateurs.js). Sa page dit toujours la vérité : c'est là qu'on repère une erreur de l'agenda.
  function pageOrganisateur(e, direct = regle.includes("FB01")) {
    const O = window.ORGANISATEURS[L][e.org], page = $("site"); page.querySelectorAll(".orga").forEach((x) => x.remove());
    const retour = `<div class="o-retour">${b("fermerorga", regle.includes("FB02") ? T.orgaFermer : T.orgaRetour)}</div>`;
    const siens = V.evenements.concat(V.copro).filter((x) => x.org === e.org), quand = (x) => `${dateDe(x.jour)}, ${heure(x.heure)}`;
    const officiel = `${e.annule ? `<p class="o-annule">${T.orgaAnnule}</p>` : ""}<h1>${e.titre}</h1><div class="o-off"><small>${T.orgaOfficiel}</small><strong>${quand(e)}</strong><span>${V.lieux[e.lieu].nom} · ${e.prix ? euros(e.prix) : T.gratuit}</span></div><p>${e.texte}</p>`;
    const accueil = `<h1>${T.orgaBienvenue}</h1><p>${tr("orgaAccueil", { org: O.nom })}</p><ul>${siens.map((x) => `<li>${b("orgapage:" + x.id, `${x.titre}<span>${T.orgaVoir}</span>`)}</li>`).join("")}</ul>`;
    if (direct && !B("F06")) verifies.add(e.id);
    const contenu = B("F06") ? `${retour}<div class="o-404"><div><strong>404</strong><p>${T.orga404}</p></div></div>`
      : `${retour}<div class="o-tete"><b>${O.nom}</b><span>${O.devise}</span></div><div class="o-nav">${O.rubriques.map((x) => `<span>${x}</span>`).join("")}</div><div class="o-corps">${direct ? officiel : accueil}<p class="o-actu"><b>${T.orgaActu}</b> ${O.actu}</p></div>`;
    for (let k = 0; k < (m("F06") ? 2 : 1); k++) {
      const d = document.createElement("div"); d.className = `orga o-${O.style}${m("F06") ? (k ? " deuxieme" : " deux-fois") : ""}`; d.innerHTML = contenu;
      ["fort", "vif", "fond"].forEach((v, i) => d.style.setProperty("--o-" + v, O.c[i])); page.appendChild(d);
    }
    $("url").textContent = sansAccent(O.nom).replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") + ".orbelle" + (direct ? "/" + e.id : "");
  }

  // Un filtre porte toujours sur toute la ville : il annule le lieu cliqué sur la carte. Sinon, la liste reste coincée sur
  // les deux événements de ce lieu, même avec « Toutes les dates ».
  const versListe = () => { fiche = null; lieu = null; vue = "agenda"; dessiner(); };
  // La position : un seul accord pour toute la partie. (« Pas clair » : le site la redemande à chaque arrivée, sans raison.)
  let accord = false;
  const ACTIONS = {
    lieu(l) { aide = ""; lieu = l || null; fiche = null; vue = "agenda"; dessiner(true); },
    vue(k) { aide = ""; fiche = null; lieu = null; vue = k; message = ""; const f = { commerces: "F04", fete: "F20", apropos: "F19" }[k]; dessiner(true); if (f && B(f)) planter(f); if (k === "mentions" && B("F13")) $("page").scrollTop = 0; },
    fiche(id) { fiche = id; message = aide = ""; document.body.dataset.vue = "site"; dessiner(true); },
    cat(k) { cat = k || null; versListe(); if (k && B("F01")) planter("F01"); },
    date(k) { date = k || null; versListe(); if (k && B("F03")) planter("F03"); },
    gratuit() { gratuit = !gratuit; versListe(); if (B("F21")) planter("F21"); },
    famille() { famille = !famille; versListe(); },
    autour() { if (pres) { pres = false; versListe(); } else if (accord) ACTIONS.position(); else { demande = "clic"; dessiner(); } },
    position() { demande = ""; pres = accord = true; versListe(); $("page").scrollTop = 0;
      if (PARTIE !== "maquette" && !auto) try { const c = carnet(); c.position = 1; localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ }
      if (B("F05")) planter("F05"); },
    refuser() { demande = ""; dessiner(); },
    traduire() { traduit = !traduit; dessiner(); },
    favori(id) { if (B("F24")) return planter("F24"); favoris.has(id) ? favoris.delete(id) : favoris.add(id); dessiner(); if (m("F24")) setTimeout(() => favoris.delete(id), 1500); },
    agendaperso() { if (B("F22")) return planter("F22"); if (C("F22")) return; const e = evenement(fiche); message = tr("ajoute", { quand: `${dateDe(e.jour + (B("F07") ? 1 : 0))}, ${heure(heureDe(e).replace(/^\d+/, (h) => +h + (m("F22") ? 1 : 0)))}` }); dessiner(); },
    partager() { message = T.partage; dessiner(); },
    itineraire(id) { const e = evenement(id); message = C("F07") ? T.vagueOu : e.lieu === "pont" ? T.surPlace : tr("aPied", { n: Math.max(1, Math.round(distance(e) / 75)) }); dessiner(); },
    inscrire() { if (B("F17")) return planter("F17"); if (!$("accord").checked) { $("faccord").hidden = false; $("accord").focus(); return; }
      inscrit = true; message = "lettre"; dessiner(); message = "";
      if (PARTIE !== "maquette" && !auto) try { const c = carnet(); c.inscrit = 1; localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ }
    },
    envoyer() { message = B("F16") ? "" : m("F16") ? T.propPasse : T.propMerci; if (B("F16")) { document.querySelectorAll(".champs input").forEach((i) => (i.value = "")); return; } dessiner(); },
    orga(id) { pageOrganisateur(evenement(id)); },
    orgapage(id) { pageOrganisateur(evenement(id), true); },
    fermerorga() { const l = $("site").querySelectorAll(".orga"); if (l.length > 1) return l[l.length - 1].remove(); dessiner(true); },
    recharger() { cat = date = null; mot = ""; gratuit = famille = pres = traduit = false; fiche = lieu = null; vue = "agenda"; dessiner(true); },
    carte() { document.body.dataset.vue = "ville"; },
    // Le mini-jeu
    commencer() { fermerCarton(); etape = "cherche"; document.body.dataset.vue = "site"; dessiner(); barre(); },
    abandon() { abandon(); }, suivant() { suivant(); }, refaire() { recommencer(); },
    secrets() { lesSecrets(!$("secrets").classList.contains("ouvert")); },
    rester() { fermerCarton(); libre = true; ville.fiche(null); barre(); },
    explorer() { fermerCarton(); etape = "explore"; ville.fiche(null); if (cycle >= 5) ville.nuit(true); barre(); },
    // La nuit tombe quand on veut : deux secrets se cachent là.
    ciel() { ville.nuit(!ville.faitNuit()); ciel(); }
  };
  document.body.addEventListener("click", (ev) => {
    const x = ev.target.closest("[data-a]");
    if (!x) return;
    const i = x.dataset.a.indexOf(":"), a = i < 0 ? x.dataset.a : x.dataset.a.slice(0, i);
    ACTIONS[a](i < 0 ? undefined : x.dataset.a.slice(i + 1));
  });
  $("site").addEventListener("input", (ev) => {
    if (ev.target.id === "mot") { mot = ev.target.value; versListe(); if (B("F14") && mot) planter("F14"); }
    if (ev.target.id === "datebrute") { date = ev.target.value; versListe(); }
  });

  // --- Le mini-jeu : aider les habitants, un par un ------------------------------------------------------------------
  // Deux étapes, toujours affichées en bas : 1. trouver l'événement sur le site ; 2. cliquer son lieu sur la carte du site.
  // Une erreur du joueur se rejoue. Une erreur du site, non : l'habitant trouve porte close, et on dit pourquoi.
  let n = 0, etape = "but", xp = 0, choix = null, resultats = [], essais = 0, aide = "", nuitFinie = false, pas = 0, prevenu = false, verifies = new Set(), trouves = new Set(), libre = false, apres = "", enRoute = false, avant = 0;
  let ville = null, inscrit = false;
  // L'XP suit l'équipe d'une version à l'autre : la meilleure visite de chaque version compte.
  const PARTIE = adresse.get("partie") || "maquette", CLE = "media-local.quete", VERSION = extra.slice().sort().join("") || "mvp";
  function carnet() { try { const c = JSON.parse(localStorage.getItem(CLE)); if (c && c.partie === PARTIE) return c; } catch (e) { /* pas de mémoire ici : on joue sans */ } return { partie: PARTIE, xp: {} }; }
  function garder() { if (auto) return; try { const c = carnet(); c.xp[VERSION] = Math.max(c.xp[VERSION] || 0, xp); localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ } }
  // Les demandes déjà réussies, cycle par cycle : une demande réussie ne revient plus aux cycles suivants.
  function noter(id, ok) {
    if (auto) return;
    const c = carnet(), f = c.faits = c.faits || {}, k = f[cycle] = f[cycle] || {}; k[id] = k[id] || ok ? 1 : 0;
    try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ }
  }
  const DEMANDES = choisirDemandes();
  function choisirDemandes() {
    const c = carnet(), reussies = new Set(), ratees = new Set();
    // Une partie commencée avant ce carnet : les deux demandes du cycle 1 sont déjà passées.
    if (!auto && !c.faits && cycle > 1 && Object.keys(c.xp).some((v) => v !== VERSION)) {
      c.faits = { 1: { [V.missions[0].id]: 1, [V.missions[1].id]: 1 } };
      try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ }
    }
    const faits = c.faits || {};
    for (const k in faits) if (Number(k) < cycle) for (const id in faits[k]) (faits[k][id] ? reussies : ratees).add(id);
    const reste = V.missions.filter((x) => !x.si || (extra.includes(x.si) && !crash.includes(x.si)));
    if (auto) { const g = new Set(); return reste.slice().reverse().filter((x) => !g.has(x.qui) && g.add(x.qui)).reverse(); }
    if (cycle === 1) return reste.slice(0, 2);
    // Au plus une demande ratée revient ; ensuite les nouveautés du site, puis les événements pas encore vus.
    const vus = new Set(V.missions.filter((x) => reussies.has(x.id)).map((x) => x.cible)), liste = [];
    const note = (x) => (ratees.has(x.id) ? (liste.some((y) => ratees.has(y.id)) ? 9 : -9) : x.si ? 0 : 1) + (vus.has(x.cible) ? 3 : 0) + (liste.some((y) => y.cible === x.cible || y.qui === x.qui) ? 20 : 0);
    while (liste.length < 3) {
      const x = reste.filter((y) => !reussies.has(y.id) && !liste.includes(y)).sort((a, b) => note(a) - note(b))[0];
      if (!x) break;
      liste.push(x);
    }
    return liste.length ? liste : reste.slice(0, 3);
  }
  let quetes = DEMANDES;
  const niveau = () => { const total = avant + xp; let k = 0; V.niveaux.forEach((x, i) => { if (total >= x[0]) k = i; }); const suite = V.niveaux[k + 1]; return { k, total, nom: V.niveaux[k][1], part: suite ? (total - V.niveaux[k][0]) / (suite[0] - V.niveaux[k][0]) : 1 }; };
  function gagner(p) {
    const k = niveau().k; xp += p; const v = niveau();
    if (v.k > k && !auto) annoncer(tr("niveau", { n: v.k + 1 }) + " · " + v.nom + (L === "en" ? "!" : " !"));
    garder(); barre();
  }
  function annoncer(mot, ms = 2600) { const a = $("annonce"); a.textContent = mot; a.classList.add("la"); clearTimeout(annoncer.t); annoncer.t = setTimeout(() => a.classList.remove("la"), ms); }
  const evenement = (id) => V.evenements.concat(V.copro).find((x) => x.id === id);
  // L'événement cherché est-il vraiment sur le site ?
  function enLigne(id) { const e = evenement(id); return (e.base || on("F12") || (e.annule && B("F08"))) && !["F09", "F12", "F15", "F18"].some(B) && !(regle.includes("FB05") && e.jour < 0); }

  function barre() {
    ciel();
    const x = quetes[Math.min(n, quetes.length - 1)], c = auto ? V.scarlett : V.gens[x.qui];
    const nuit = etape === "nuit" || etape === "feu", joue = etape === "cherche" || etape === "ou" || etape === "marche", un = etape === "cherche" || etape === "but";
    const pastille = (k, texte, etat) => `<li class="${etat}"><b>${etat === "fait" ? "✓" : k}</b><span>${texte}</span></li>`;
    document.body.dataset.etape = etape;
    $("mission").innerHTML = `<div class="portrait" style="--p:${c.peau};--c:${c.cheveux};--h:${c.haut}"><i></i></div>
      <div class="m-texte"><small>${nuit ? T.nuitTitre : auto ? tr("demandeDe", { x: x.qui }) + ", " + x.age : x.qui + ", " + x.age + " · " + tr("habitantN", { n: Math.min(n + 1, quetes.length), total: quetes.length })}</small><strong>${nuit ? T.nuitBut : x.veut}</strong></div>
      <ol class="etapes">${nuit ? pastille(1, T.nuitEtape1, etape === "feu" ? "fait" : "ici") + pastille(2, tr("nuitEtape2", { n: pas, total: V.fete.length }), etape === "feu" ? "fait" : "ici")
        : pastille(1, T.etape1, un ? "ici" : "fait") + pastille(2, T.etape2, un ? "" : ["resultat", "fin", "explore"].includes(etape) ? "fait" : "ici")}</ol>`;
    profil();
    $("aide").innerHTML = nuit ? `<span>${etape === "feu" ? T.nuitFini : T.nuitAide}</span>` : libre ? `<span>${T.libre}</span>${b("suivant", apres, "m-b fort")}` : etape === "explore" ? `<span>${T.libre}</span>${b("refaire", T.refaire, "m-b")}` : etape === "cherche" || etape === "ou" ? b("abandon", T.abandon, "m-b") : "";
    // Une erreur : l'habitant le dit, dans une bulle au-dessus de sa demande.
    $("bulle").hidden = auto || !aide || !(joue || nuit); $("bulle").textContent = aide;
    ville.viser(etape === "ou" || etape === "nuit");
  }
  // Le carton, au milieu de la ville : le but au départ, le résultat de chaque habitant, le bilan.
  function carton(genre, titre, texte, bouton, plus = "") {
    $("carton").className = "carton " + genre; $("carton").hidden = false;
    $("carton").innerHTML = `<strong>${titre}</strong>${texte ? `<p>${texte}</p>` : ""}${plus}${bouton && !auto ? b(bouton[0], bouton[1], "m-b fort", 'id="suivant"') : ""}`;
    const f = $("suivant"); if (f) f.focus({ preventScroll: true });
  }
  const fermerCarton = () => { $("carton").hidden = true; };

  // Pendant le direct, le plateau joue un petit son à chaque geste de Scarlett (js/adaptation.js).
  const bruit = (x) => { if (auto && window.parent !== window) window.parent.postMessage({ orbelle: x }, "*"); };
  // Scarlett choisit son événement.
  function partir(id) {
    choix = evenement(id); etape = "ou"; aide = ""; dessiner();
    document.body.dataset.vue = "ville"; barre();
  }
  // Étape 2 : un clic sur un lieu de la carte.
  async function clicLieu(l) {
    if (etape === "nuit") return clicNuit(l);
    if (etape === "explore" || libre) {
      if (enRoute) return;
      enRoute = true; const la = await ville.aller(l); enRoute = false;
      if (la) ville.parole(V.secrets.lieux[l], 2600);
      return;
    }
    // Pas encore d'événement choisi : la vraie carte montre ceux du lieu ; le plan provisoire ne sait rien.
    if (etape === "cherche") {
      if (!carteOk()) { aide = T.planMuet; ville.parole(T.planBulle, 2200); return barre(); }
      document.body.dataset.vue = "site"; return ACTIONS.lieu(l);
    }
    if (etape !== "ou" || !choix) return;
    const e = choix;
    etape = "marche"; aide = ""; barre();
    if (!(await ville.aller(l))) return;
    if (l === e.lieu) return arrive(e);
    essais++; etape = "ou"; aide = C("F07") ? T.rienFlou : tr("rienIci", { ou: V.lieux[l].nom }); ville.parole("…"); dessiner();
  }
  function arrive(e) {
    const x = quetes[n], verifie = verifies.has(e.id), gain = Math.max(10, 50 - essais * 20);
    if (e.id !== x.cible) {
      if (e.annule) return finir(false, (x.rates || {})[e.id] || T.annuleAussi, 0, T.causeAnnule);
      // Le joueur s'est trompé d'événement : on dit pourquoi, et il recommence.
      if (auto) return finir(false, x.rate, 0);
      essais++; choix = null; etape = "cherche"; ville.retour(); ACTIONS.vue("agenda"); aide = ((x.rates || {})[e.id] || x.rate) + " " + T.encore; document.body.dataset.vue = "site"; barre(); return;
    }
    const faux = B("F07") ? T.fauxJour : heureDe(e) !== e.heure ? tr("fauxHeure", { faux: heure(heureDe(e)), vrai: heure(e.heure) }) : "";
    if (faux && !verifie) return finir(false, faux, 10, B("F07") ? T.causeJour : T.causeHeure);
    finir(true, (faux ? T.verifieAvant + " " : "") + x.ok, gain + (faux ? 30 : 0));
  }
  function finir(ok, mot, gain, cause) {
    const site = !!cause;
    if (resultats.length > n) return;
    resultats.push({ ok, texte: mot, gain, site, cause, qui: quetes[n].qui }); etape = "resultat"; aide = message = ""; noter(quetes[n].id, ok); bruit(ok ? "ok" : "non"); dessiner();
    if (ok) ville.fete();
    gagner(gain); document.body.dataset.vue = "ville";
    const suite = n < quetes.length - 1 ? T.suivant : nuitPossible() ? T.versNuit : T.versBilan;
    carton(ok ? "ok" : "non", ok ? "✓ " + T.trouve : "✗ " + (site ? T.fauteSite : T.rate), mot, ["suivant", suite], (gain && !auto ? `<em>+${gain} XP</em>` : "") + (auto ? "" : b("rester", T.rester, "m-b")));
    apres = suite;
  }
  function montrerFiche() { ville.fiche(fiche ? evenement(fiche) : choix); }
  function abandon() {
    const x = quetes[n];
    // L'événement est bien en ligne : on le dit une fois, avant de laisser partir l'habitant.
    if (enLigne(x.cible) && !prevenu) { prevenu = true; aide = T.elleYEst; barre(); return; }
    const la = enLigne(x.cible); finir(false, tr(la ? "pasTrouve" : "absente", { qui: x.qui }), la ? 0 : 10, la ? "" : T.causeAbsente);
  }

  // La finale (F20) : on ouvre la Nuit, lieu après lieu, dans l'ordre du programme publié sur le site.
  const nuitPossible = () => on("F20") && !B("F20") && !nuitFinie && !auto;
  function clicNuit(l) {
    const attendu = V.fete[pas][4];
    if (l !== attendu) { aide = V.fete.slice(0, pas).some((x) => x[4] === l) ? T.nuitDeja : T.nuitPasEncore; barre(); return; }
    aide = ""; pas++; ville.allumer(l); gagner(20);
    if (pas === V.fete.length) { gagner(50); etape = "feu"; barre(); ville.bouquet(); const moi = ville; setTimeout(() => moi === ville && bilan(), 4200); }
  }
  function bilan() {
    const bons = resultats.filter((r) => r.ok).length, site = resultats.filter((r) => r.site);
    etape = "fin"; barre();
    carton("bilan", tr(bons < 2 ? "bilanUn" : "bilan", { n: bons, total: quetes.length }), site.length ? T.bilanSite : bons === quetes.length ? T.bilanBien : T.bilanMoyen, ["refaire", T.refaire],
      (site.length ? `<ul>${site.map((r) => `<li><b>${r.qui}</b>${L === "en" ? ":" : " :"} ${r.cause}</li>`).join("")}</ul>` : "") + `<em>+${xp} XP</em>` + b("explorer", T.explorer, "m-b"));
  }
  // Les secrets de la ville : un carnet facultatif, gardé d'une version à l'autre.
  function secret(id) {
    const c = carnet(), S = V.secrets.liste; c.secrets = [...new Set([...(c.secrets || []), id])];
    try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* idem */ }
    trouves.add(id); const tous = trouves.size === S.length; gagner(tous ? 60 : 10); annoncer(tous ? T.secretsTous : T.secretTrouve); if (tous) ville.bouquet(true); lesSecrets();
  }
  // Le bouton de la lune : dès le cycle 3 sur la vraie carte, dès le cycle 5 sur le croquis. Pas pendant la finale : il y fait déjà nuit.
  function ciel() {
    const la = !auto && !vignette && ville && !["nuit", "feu"].includes(etape) && (cycle >= 5 || (cycle >= 3 && on("F10") && !B("F10")));
    $("ciel").innerHTML = la ? b("ciel", ville.faitNuit() ? T.lejour : T.lanuit, "autour") : "";
  }
  function lesSecrets(ouvrir) {
    const S = V.secrets.liste, belle = on("F10") && !B("F10"), l = $("secrets"); if (ouvrir !== undefined) l.classList.toggle("ouvert", ouvrir);
    l.innerHTML = (l.classList.contains("ouvert") ? `<div><strong>${T.secretsTitre}</strong><ul>${S.filter(([k, , des = 1]) => trouves.has(k) || des <= cycle).map(([k, t, , carte]) => `<li class="${trouves.has(k) ? "oui" : ""}">${trouves.has(k) ? t : carte && !belle ? `<i>${T.secretsCarte}</i>` : t}</li>`).join("")}</ul>${S.some(([k, , des = 1]) => !trouves.has(k) && des > cycle) ? `<b>${T.secretsSuite}</b>` : ""}<small>${T.secretsPied}</small></div>` : "")
      + b("secrets", tr("secretsBouton", { n: trouves.size, total: S.length }), "");
  }

  function suivant() {
    if (enRoute) return;
    fermerCarton(); libre = false; essais = 0; choix = null; aide = ""; prevenu = false; fiche = null;
    if (n < quetes.length - 1) { n++; etape = "cherche"; document.body.dataset.vue = "site"; ville.habitant(auto ? V.scarlett : V.gens[quetes[n].qui]); ACTIONS.recharger(); barre(); return; }
    if (nuitPossible()) { nuitFinie = true; etape = "nuit"; pas = 0; ville.nuit(true); ville.fiche(null); ACTIONS.vue("fete"); document.body.dataset.vue = "site"; barre(); return; }
    bilan();
  }
  // reprise : la page vient de s'ouvrir. On reprend aux demandes qui restent ; si tout est réussi, on peut tout rejouer.
  function recommencer(reprise) {
    if (ville) ville.arreter();
    n = 0; xp = 0; resultats = []; etape = auto ? "cherche" : "but"; nuitFinie = false; libre = enRoute = false; essais = 0; aide = ""; choix = null; prevenu = false; verifies = new Set();
    const c = carnet(); inscrit = inscrit || (!!c.inscrit && !auto); accord = accord || (!!c.position && !auto); trouves = new Set(c.secrets || []); const deja = (c.faits || {})[cycle] || {}, restent = DEMANDES.filter((x) => !deja[x.id]);
    quetes = !auto && reprise === true && restent.length ? restent : DEMANDES;
    if (quetes.length < DEMANDES.length) xp = c.xp[VERSION] || 0;
    avant = Object.entries(c.xp).reduce((s, [k, x]) => s + (k === VERSION ? 0 : x), 0);
    document.body.dataset.vue = "ville";
    ville = CarteJeu.creer($("plan"), { on, B, C, m, auto: auto || vignette, itineraire: fin.includes("F06"), clic: clicLieu, evenements, secrets: auto ? [] : carnet().secrets, secret, cycle });
    if (vignette) return ACTIONS.recharger();
    if (auto && on("F20") && !B("F20")) ville.nuit(true);
    ville.habitant(auto ? V.scarlett : V.gens[quetes[0].qui]);
    ACTIONS.recharger(); barre(); fermerCarton(); lesSecrets(false);
    if (auto) promener(); else carton("but", T.butTitre, tr("butTexte", { n: quetes.length }), ["commencer", T.commencer], `<ol><li><b>1</b>${T.etape1}</li><li><b>2</b>${T.etape2}</li></ol>`);
  }
  // La soirée finale : Scarlett joue seule avec le site de l'équipe, et tombe sur ses vrais défauts.
  function promener() {
    const moi = ville, attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
    (async () => {
      for (;;) {
        const x = quetes[n];
        await attendre(1300); if (moi !== ville) return;
        if (!enLigne(x.cible)) finir(false, tr("absente", { qui: x.qui }), 0, T.causeAbsente);
        else {
          const e = evenement(x.cible);
          ACTIONS.fiche(e.id); bruit("fiche"); await attendre(1700); if (moi !== ville) return;
          partir(e.id); await attendre(700); if (moi !== ville) return;
          bruit("marche"); await clicLieu(e.lieu);
        }
        await attendre(2800); if (moi !== ville) return;
        if (n >= quetes.length - 1) { recommencer(); return; }
        suivant();
      }
    })();
  }

  // --- Le panneau : ce qui est en ligne, avec un interrupteur pour les nouveautés du cycle -------------------------
  function panneau() {
    const defauts = [...new Set([...crash, ...flou, ...connus.filter((f) => mineur.includes(f))])].filter((f) => FN[f] && (MUSTS.includes(f) || extra.includes(f)));
    if (auto || vignette || (!extra.length && !defauts.length)) { $("panneau").hidden = $("version").hidden = true; return; }
    $("version").hidden = false; $("version").textContent = T.cetteVersion;
    const etat = (f) => (crash.includes(f) ? `<em class="b">${T.bloquant}</em>` : "") + (flou.includes(f) ? `<em class="c">${T.pasclair}</em>` : "") + (connus.includes(f) && mineur.includes(f) ? `<em class="m">${T.mineur}</em>` : "");
    const rang = (f, inter) => `<li><span>${FN[f].nom}${etat(f)}</span>${inter ? `<button role="switch" aria-checked="${!eteintes.has(f)}" aria-label="${FN[f].nom}" data-f="${f}"></button>` : ""}</li>`;
    const nv = extra.filter((f) => neuves.includes(f)), vieux = extra.filter((f) => !neuves.includes(f));
    $("panneau").innerHTML = (nv.length ? `<h3>${T.nouveau}</h3><ul>${nv.map((f) => rang(f, true)).join("")}</ul>` : "")
      + `<h3>${T.dejaEnLigne}</h3><ul>${vieux.map((f) => rang(f)).join("")}${MUSTS.map((f) => rang(f)).join("")}</ul>`;
  }
  $("version").addEventListener("click", () => { $("panneau").hidden = !$("panneau").hidden; $("version").setAttribute("aria-expanded", !$("panneau").hidden); });
  $("panneau").addEventListener("click", (ev) => {
    const f = ev.target.dataset.f; if (!f) return;
    eteintes.has(f) ? eteintes.delete(f) : eteintes.add(f);
    panneau(); dessiner(); lesSecrets();
  });

  // Le plateau pilote la page : « Rejouer » recommence, Échap ferme.
  window.addEventListener("message", (e) => { if (e.data && e.data.orbitBuild === "rejouer") recommencer(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && window.parent !== window) window.parent.postMessage({ orbitBuild: "fermer" }, "*");
    if (e.key === "Enter" && e.target.matches && e.target.matches("g[data-a]")) e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });

  document.body.classList.toggle("auto", auto); document.body.classList.toggle("vignette", vignette);
  document.querySelectorAll("[data-onglet]").forEach((x) => (x.textContent = x.dataset.onglet === "site" ? T.ongletListe : T.ongletCarte));
  document.querySelectorAll("[data-onglet]").forEach((x) => x.addEventListener("click", () => (document.body.dataset.vue = x.dataset.onglet)));
  panneau(); recommencer(true);
  const v = adresse.get("vue"); if (v) ACTIONS.vue(v);
})();
