// Corrige l'archive de SpacePlan après sa copie (B12) : pages légales, contact, tarifs, achats et Google Analytics.
// Appelé par preparer-hlc.js. Le dépôt HLC n'est pas modifié. Chaque correction compte ses remplacements et arrête
// tout si elle ne trouve pas ce qu'elle attend : l'archive n'est alors pas à publier.
const fs = require('fs');
const path = require('path');

const CORRECTIONS = path.join(__dirname, 'hlc-corrections');
const DATE = { fr: '23 décembre 2026', en: '23 December 2026' }; // à changer avec les textes
const MENTIONS = 'https://www.helioso.com/mentions-legales';

module.exports = function corriger(archive) {
  const fichier = (nom) => path.join(archive, nom);

  function remplacer(nom, avant, apres, attendu = 1) {
    const texte = fs.readFileSync(fichier(nom), 'utf8');
    const morceaux = texte.split(avant);
    if (morceaux.length - 1 !== attendu) {
      throw new Error(`${nom} : ${morceaux.length - 1} fois au lieu de ${attendu} : ${avant.slice(0, 80)}`);
    }
    fs.writeFileSync(fichier(nom), morceaux.join(apres));
  }

  // 1. Conditions et confidentialité : de nouvelles pages, en français et en anglais, sans les anciennes traductions.
  const gabarit = fs.readFileSync(path.join(CORRECTIONS, 'gabarit.html'), 'utf8');
  for (const [page, titre] of [['TermsofUse', 'SpacePlan : conditions / terms'], ['PrivacyPolicy', 'SpacePlan : confidentialité / privacy']]) {
    const contenu = fs.readFileSync(path.join(CORRECTIONS, page, 'contenu.html'), 'utf8');
    const html = gabarit.replace('{{TITRE}}', () => titre).replace('{{CONTENU}}', () => contenu)
      .replaceAll('{{DATE_FR}}', DATE.fr).replaceAll('{{DATE_EN}}', DATE.en);
    fs.writeFileSync(fichier(`${page}/index.html`), html);
    fs.rmSync(fichier(`js/${page}`), { recursive: true, force: true });
  }

  // 2. Tarifs : la page disparaît (firebase.json redirige son adresse) ; le lien est caché, pas retiré, car les
  // traductions écrivent dedans.
  fs.rmSync(fichier('Pricing'), { recursive: true, force: true });
  fs.rmSync(fichier('js/Pricing'), { recursive: true, force: true });
  remplacer('index.html', '<a href="./Pricing/index.html" class="nav-link text-white d-flex flex-column align-items-center">',
    '<a href="#" hidden style="display: none">');

  // 3. Contact et textes périmés.
  remplacer('About/index.html', 'heliosoconsulting@gmail.com', 'contact@helioso.com', 2);
  remplacer('Account/index.html', 'heliosoconsulting@gmail.com', 'contact@helioso.com', 2);
  remplacer('About/index.html', ' Spanish coming soon.', '');
  remplacer('js/About/index.js', ' Spanish coming soon.', '');
  remplacer('js/About/index.js', ' Espagnol bientôt disponible.', '');

  // La page À propos restait en anglais : le script s'arrêtait sur deux boutons de menu qui n'existent plus.
  remplacer('js/About/index.js', 'btnpricing.textContent = language.fr.Btnpricing;', '');
  remplacer('js/About/index.js', 'btnabout.textContent = language.fr.Btnabout;', '');

  // 4. Google Analytics : plus d'appel. YouTube : le mode de confidentialité avancé.
  remplacer('dist/bundle.js', 'getAnalytics(firebaseApp); ', '/* Google Analytics retire */ ');
  remplacer('index.html', 'https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');

  // 5. Achats : plus de paiement Stripe possible. Dans la boutique, un bouton offre des crédits à la place des packs.
  // 1 000 par clic : les règles de la base
  // refusent un ajout de plus de 1 200 crédits à la fois. Les anciens packs restent cachés, le jeu écrit dedans.
  // Le code ajouté reprend les noms du code compilé (src_db, runTransaction), sans apostrophe : il est dans un eval('…').
  const cadeau = 'function offrirCredits() { const user = getAuth().currentUser; if (!user) return; '
    + 'runTransaction(ref(src_db, "users/" + user.uid), (u) => { if (u) u.Credits = (u.Credits || 0) + 1000; return u; })'
    + '.catch((e) => console.error("Credits offerts :", e)); } '
    + 'document.getElementById("creditsOffertsBtn")?.addEventListener("click", offrirCredits);';
  remplacer('dist/bundle.js', '\\nasync function executeStripeRedirect(priceId) {',
    `\\n${cadeau}\\nasync function executeStripeRedirect(priceId) { return;`);
  const boutique = 'SpacePlan/SP-5-Shop/index.html';
  let html = fs.readFileSync(fichier(boutique), 'utf8');
  const offre = fs.readFileSync(path.join(CORRECTIONS, 'boutique-credits-offerts.html'), 'utf8');
  for (const bloc of ['<div class="containerK6Top">', '<div class="containerK6">']) {
    const place = html.indexOf(bloc);
    if (place < 0 || place > html.indexOf('buyCreditsPack8btn')) throw new Error(`${boutique} : packs introuvables`);
    const ajout = bloc.includes('Top') ? offre : '';
    html = html.slice(0, place) + ajout + bloc.replace('>', ' style="display: none">') + html.slice(place + bloc.length);
  }
  fs.writeFileSync(fichier(boutique), html);
  remplacer(boutique, 'Please play more chapters or buy credits', 'Play more chapters to earn stars, or take free credits above');
  remplacer(boutique, 'style="--clr:#ff6200; font-size: 18px; text-decoration: none;"><span><span id="string9">',
    'style="display: none"><span><span id="string9">');
  const traductions = 'js/SpacePlan/SP-5-Shop/main.js';
  remplacer(traductions, 'Please play more chapters or buy credits', 'Play more chapters to earn stars, or take free credits above');
  remplacer(traductions, 'Veuillez jouer à plus de chapitres ou acheter des crédits.', 'Jouez d\'autres chapitres pour gagner des étoiles, ou prenez des crédits offerts ci-dessus.');

  // 6. Pieds de page : des liens légaux qui marchent (« ../public/ » n'existe pas en ligne) et les mentions légales.
  let pages = 0;
  (function parcourir(dossier) {
    for (const f of fs.readdirSync(dossier, { withFileTypes: true })) {
      const chemin = path.join(dossier, f.name);
      if (f.isDirectory()) { parcourir(chemin); continue; }
      if (!f.name.endsWith('.html')) continue;
      const relatif = path.relative(archive, chemin).split(path.sep).join('/');
      if (/^(TermsofUse|PrivacyPolicy|dist|assets)\//.test(relatif)) continue;
      const racine = '../'.repeat(relatif.split('/').length - 1) || './';
      const avant = fs.readFileSync(chemin, 'utf8');
      let apres = avant.replace(/href="[./]*(?:public\/)?(TermsofUse|PrivacyPolicy)\/index\.html"/g, `href="${racine}$1/index.html"`);
      apres = apres.replace(/<a href="[^"]*PrivacyPolicy\/index\.html"([^>]*)>[\s\S]*?<\/a>/g, (lien, attributs) =>
        `${lien} &nbsp; <a href="${MENTIONS}"${attributs.replace(/ id="[^"]*"/, '')}>Mentions légales</a>`);
      if (apres !== avant) { fs.writeFileSync(chemin, apres); pages++; }
    }
  })(archive);
  if (pages < 90) throw new Error(`Pieds de page : ${pages} pages corrigées seulement`);

  return pages;
};
