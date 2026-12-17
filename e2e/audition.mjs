// Recette dans Chrome, sur la version compilée : les points de docs/parcours-guide.md, captures de chaque état, vidéo.
// Usage : npm run build && npm run test:e2e   (CHROME_PATH pour indiquer le navigateur, VIDEO=0 pour se passer de la vidéo)
import { chromium } from 'playwright-core';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const PORT = 4174;
const RACINE = `http://127.0.0.1:${PORT}/`;
const chemin = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find((c) => existsSync(c));
if (!chemin) { console.log('NON EXÉCUTÉ : aucun Chrome trouvé (définir CHROME_PATH).'); process.exit(2); }
const serveur = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) { try { if ((await fetch(RACINE)).ok) break; } catch { /* démarrage */ } await pause(250); }

const res = [];
const verifie = (nom, ok, detail = '') => { res.push({ nom, ok }); console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom}${detail ? ' : ' + detail : ''}`); };
rmSync('captures', { recursive: true, force: true });
mkdirSync('captures/etats', { recursive: true });

const REPONSE_1 = ['sortie téléphoner', 'encore là'];
const REPONSE_2 = ['panier', 'antivol', 'accessoires'];
const externes = [];
const consoles = [];
const textesVus = [];
const surveiller = (page) => {
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(RACINE) && !u.startsWith('data:')) externes.push(u); });
  page.on('console', (m) => consoles.push(m.text()));
  page.on('pageerror', (e) => consoles.push('erreur : ' + e.message));
};
// Les attentes passent par evaluate : la politique de sécurité de la page interdit l'évaluation de chaînes.
const attendre = async (page, f, arg, ms = 4000) => {
  for (let t = 0; t < ms; t += 100) { if (await page.evaluate(f, arg)) return true; await pause(100); }
  return false;
};


/** Contrôle sur l'état courant : pas de défilement, aucune commande coupée, contenu de la scène entièrement visible ; puis capture. */
const etats = [];
async function etat(page, nom) {
  await pause(300);
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const scene = document.querySelector('.scene')?.getBoundingClientRect();
    const coupes = [...document.querySelectorAll('button:not([disabled]), textarea')].filter((b) => {
      if (b.closest('[aria-hidden="true"], .volet, .fondu-sortant')) return false;
      const r = b.getBoundingClientRect();
      return r.width && (r.bottom > window.innerHeight + 1 || r.right > window.innerWidth + 1);
    }).map((b) => b.textContent?.trim().slice(0, 30));
    // Les contenus de la scène qui comptent : colonne du dossier, rubrique du PV, circuit vers le parquet.
    const caches = [...document.querySelectorAll('.colonne-sources > *, .brouillon, .description-velo, .circuit')].filter((e) => {
      const r = e.getBoundingClientRect();
      return scene && r.height && r.bottom > scene.bottom + 2;
    }).map((e) => e.className || e.tagName);
    return { page: d.scrollHeight - window.innerHeight, largeur: d.scrollWidth - window.innerWidth, coupes, caches, texte: document.body.innerText };
  });
  textesVus.push({ nom, texte: m.texte });
  etats.push({ nom, ok: m.page <= 1 && m.largeur <= 1 && m.coupes.length === 0 && m.caches.length === 0, detail: JSON.stringify({ page: m.page, largeur: m.largeur, coupes: m.coupes, caches: m.caches }) });
  await page.screenshot({ path: `captures/etats/${String(etats.length).padStart(2, '0')}-${nom}.png` });
}
const ACTIONS = ['Ouvrir le dossier', 'Préremplir le PV', 'Comparer les extraits avec l’IA', 'Poser la question à Camille', 'Examiner la facture',
  'Lire la facture avec l’IA', 'Demander cette précision à Camille', 'Demander un brouillon à l’IA', 'Vérifier le texte avec les sources',
  'Ajouter ce passage au PV', 'Rattacher la facture', 'Préparer une synthèse avec l’IA', 'Retenir cette synthèse', 'Simuler la transmission au parquet', 'Voir le bilan'];
const NOMS = ['01-plainte', '02-preremplissage', '03-comparaison', '04a-question', '04b-reponse', '05a-facture', '05b-extraction', '05c-precision',
  '06-redaction', '07-relecture', '08a-pieces', '08b-facture-jointe', '09-synthese', '10a-parquet', '10b-reception', '11-bilan'];
const bouton = (page, nom) => page.getByRole('button', { name: nom, exact: true });
const hash = (page) => page.evaluate(() => location.hash);
const contient = (page, mots) => page.evaluate((x) => x.some((t) => document.documentElement.outerHTML.replace(/\u00a0/g, ' ').includes(t)), mots);
const texteVisible = (page) => page.evaluate(() => document.body.innerText.replace(/\u00a0/g, ' '));
const parcourir = async (page, n, attente = 700) => { for (const a of ACTIONS.slice(0, n)) { await bouton(page, a).click(); await pause(attente); } };

const nav = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
try {
  // ===== Le parcours principal, à la souris, à 1366 x 768 =====
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  surveiller(page);
  await page.goto(RACINE);
  await pause(1900);
  verifie('Aucun bouton générique « Suivant »', !(await page.getByRole('button', { name: /^Suivant$|Étape suivante/ }).count()));
  let rep1Avant = false;
  let rep2Avant = false;
  let heureCertaine = false;
  for (let i = 0; i <= ACTIONS.length; i++) {
    await etat(page, NOMS[i]);
    if (i <= 3) rep1Avant ||= await contient(page, REPONSE_1);
    if (i <= 6) rep2Avant ||= await contient(page, REPONSE_2);
    const t = await texteVisible(page);
    heureCertaine ||= /vol (a eu lieu )?(exactement )?à 18 h 30/i.test(t) || t.includes('60 €');
    if (i === ACTIONS.length) break;
    await bouton(page, ACTIONS[i]).click();
    await pause(i === 0 ? 900 : 1500);
  }
  const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8')).join('');
  verifie('Les seules actions principales mènent au bilan, après la réception simulée', (await hash(page)) === '#bilan');
  verifie('Réponses de Camille absentes avant leurs questions, dans la page et dans le code publié',
    !rep1Avant && !rep2Avant && [...REPONSE_1, ...REPONSE_2].every((m) => !js.includes(m)), JSON.stringify({ rep1Avant, rep2Avant }));
  verifie('Ni le PV ni la synthèse n’affirment l’heure du vol ou un prix pour les accessoires', !heureCertaine);

  // ===== Facture consultée, puis jointe une seule fois =====
  await page.goto(`${RACINE}?etat=final#pieces`);
  await page.goto(RACINE); await pause(300);
  await parcourir(page, 10, 500);
  const avant = await page.getByTestId('pieces-en-cours').innerText();
  await bouton(page, 'Rattacher la facture').dblclick().catch(() => {});
  await pause(500);
  const facturesJointes = await page.locator('[data-piece="facture"]').count();
  verifie('Facture consultée avant d’être jointe ; un second clic ne crée pas de doublon',
    avant.includes('Consultée, à joindre') && facturesJointes === 1 && (await page.getByTestId('message-pieces').innerText()).includes('Facture jointe au dossier DEMO-017')
    && !(await page.getByText(/Dossier complet/).count()));

  // ===== Variante : le PV ne mentionne plus la facture =====
  await page.reload(); await pause(400);
  await parcourir(page, 9, 450);
  await bouton(page, 'Modifier le texte').click();
  await page.getByTestId('champ-passage').fill('');
  await etat(page, '07b-saisie-vide');
  const bloque = await bouton(page, 'Ajouter ce passage au PV').isDisabled();
  await page.getByTestId('champ-passage').fill('Camille Moreau a vu son vélo à 18 h 30, place des Tilleuls. Elle a constaté sa disparition à 19 h. Elle estime son préjudice à 950 €.');
  await bouton(page, 'Ajouter ce passage au PV').dblclick();
  await pause(600);
  const passages = await page.getByTestId('passage-insere').count();
  const message = await page.getByTestId('message-pieces').innerText();
  await etat(page, '08c-pv-sans-facture');
  await bouton(page, 'Rattacher la facture').click(); await pause(300);
  await bouton(page, 'Préparer une synthèse avec l’IA').click(); await pause(700);
  await etat(page, '09b-synthese-pv-modifie');
  const ecart = await page.getByTestId('ecart-pv').count();
  verifie('PV modifié sans la facture : saisie vide bloquée, une seule insertion, message adapté, synthèse à relire',
    bloque && passages === 1 && message.startsWith('La facture présentée par Camille est disponible') && ecart === 1, message);

  // ===== Retour sur un passage déjà retenu =====
  await bouton(page, 'Retenir cette synthèse').click(); await pause(400);
  await bouton(page, 'Simuler la transmission au parquet').click(); await pause(500);
  await page.evaluate(() => { location.hash = '#relecture'; }); await pause(500);
  const garde = (await page.getByTestId('passage-insere').count()) === 0 && (await page.getByText('Camille Moreau a vu son vélo à 18').count()) > 0;
  await bouton(page, 'Modifier le texte').click();
  await page.getByTestId('champ-passage').press('End');
  await page.keyboard.type(' Ajout.');
  const libelle = await page.locator('.navigation .action').innerText();
  await bouton(page, 'Remplacer le passage du PV').click(); await pause(500);
  await page.evaluate(() => { location.hash = '#bilan'; }); await pause(400);
  const redirige = await hash(page);
  const aRevoir = await page.getByText('Le passage du PV a changé depuis que vous avez retenu la synthèse.').count();
  await bouton(page, 'Retenir cette synthèse').click(); await pause(400);
  const reinit = !(await page.getByTestId('reception').count());
  verifie('Retour sur le passage : saisie conservée, remplacement explicite, synthèse à revoir, réception réinitialisée',
    garde && libelle === 'Remplacer le passage du PV' && redirige === '#synthese' && aRevoir === 1 && reinit, JSON.stringify({ garde, libelle, redirige, aRevoir, reinit }));
  await bouton(page, 'Simuler la transmission au parquet').click(); await pause(600);
  const recues = await page.getByTestId('reception').locator('li').count();
  const pvRecu = await page.getByTestId('pv-recu').innerText();
  verifie('Trois pièces reçues ; le PV reçu reprend le passage retenu ; aucune signature ni décision',
    recues === 3 && pvRecu.includes('Camille Moreau a vu son vélo') && !(await contient(page, ['Signé par', 'décision du parquet', 'classement sans suite'])));

  // ===== Recommencer =====
  await bouton(page, 'Voir le bilan').click(); await pause(400);
  await bouton(page, 'Recommencer la démonstration').click(); await pause(500);
  await page.evaluate(() => { location.hash = '#bilan'; }); await pause(300);
  verifie('Recommencer : session revenue à l’état initial', (await hash(page)) === '#plainte' && !(await contient(page, [...REPONSE_1, ...REPONSE_2])));

  // ===== Anciennes adresses =====
  await page.goto(`${RACINE}#ecran-5`); await pause(300);
  const h1 = await hash(page);
  await page.goto(`${RACINE}#ecran-0`); await pause(300);
  verifie('Anciennes adresses : #ecran-5 ramène à la première action manquante, #ecran-0 ouvre la plainte', h1 === '#plainte' && (await hash(page)) === '#plainte');

  // ===== Volet des bénéfices, au bilan =====
  await page.goto(`${RACINE}?etat=final#bilan`); await pause(400);
  verifie('Haut de page sans liens', !(await page.getByRole('button', { name: /MIrAI Compte Rendu|Comprendre le fonctionnement/ }).count()));
  await page.getByRole('button', { name: 'Quels bénéfices pour le policier et la victime ?' }).click(); await pause(300);
  await etat(page, 'volet-benefices');
  await page.keyboard.press('Escape'); await pause(200);
  await ctx.close();

  // ===== Mode capture : chaque étape, et la hauteur 657 =====
  const pc = await nav.newContext({ viewport: { width: 1366, height: 657 } });
  const cp = await pc.newPage();
  const hauteurs = {};
  for (const n of ['plainte', 'preremplissage', 'comparaison', 'question', 'facture', 'redaction', 'relecture', 'pieces', 'synthese', 'parquet', 'bilan']) {
    await cp.goto(`${RACINE}?etat=final#${n}`); await pause(350);
    hauteurs[n] = await cp.evaluate(() => {
      const sc = document.querySelector('.scene').getBoundingClientRect();
      const cache = [...document.querySelectorAll('.colonne-sources > *, .brouillon, .circuit')].some((e) => { const r = e.getBoundingClientRect(); return r.height && r.bottom > sc.bottom + 2; });
      return { defil: document.documentElement.scrollHeight - window.innerHeight, cache };
    });
  }
  const ko657 = Object.entries(hauteurs).filter(([, v]) => v.defil > 1 || v.cache).map(([k]) => k);
  console.log(`   1366 x 657 : ${ko657.length ? `contenu coupé ou défilement sur ${ko657.join(', ')}` : 'tout tient'}`);
  await pc.close();

  // ===== Clavier seul =====
  const kc = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const k = await kc.newPage();
  surveiller(k);
  await k.goto(RACINE); await pause(400);
  const allerA = async (texte) => {
    for (let i = 0; i < 40; i++) {
      if ((await k.evaluate(() => document.activeElement?.textContent?.trim())) === texte) return true;
      await k.keyboard.press('Tab');
    }
    return false;
  };
  let clavier = true;
  for (const a of ACTIONS) {
    const ok = await allerA(a);
    if (!ok) { clavier = false; console.log('   introuvable au clavier :', a); break; }
    await k.keyboard.press('Enter'); await pause(500);
  }
  verifie('Clavier : les quinze actions, focus conservé sur l’action quand l’étape ne change pas', clavier && (await hash(k)) === '#bilan');
  const polices = await k.evaluate(() => [document.fonts.check('600 40px "Bricolage Grotesque Variable"'), document.fonts.check('17px "Source Serif 4 Variable"'), document.fonts.check('italic 17px "Source Serif 4 Variable"')]);
  verifie('Polices embarquées chargées', polices.every(Boolean), JSON.stringify(polices));
  await kc.close();

  // ===== Mouvement réduit =====
  const rc = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const r = await rc.newPage();
  surveiller(r);
  await r.goto(RACINE); await pause(150);
  const immediate = await r.evaluate(() => [...document.querySelectorAll('.citation-plainte .lettre')].every((l) => getComputedStyle(l).opacity === '1'));
  for (const a of ACTIONS) { await bouton(r, a).click(); await pause(120); }
  verifie('Mouvement réduit : tout s’affiche sans animation, parcours complet', immediate && (await hash(r)) === '#bilan');
  await rc.close();

  // ===== Mobile au toucher =====
  const mc = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await mc.newPage();
  surveiller(m);
  await m.goto(RACINE); await pause(400);
  let mobile = true;
  for (const a of ACTIONS) {
    const b = bouton(m, a);
    mobile &&= await b.evaluate((el) => { const q = el.getBoundingClientRect(); return q.top >= 0 && q.bottom <= window.innerHeight; });
    await b.tap(); await pause(600);
  }
  for (const n of ['facture', 'relecture', 'parquet']) {
    await m.goto(`${RACINE}?etat=final#${n}`); await pause(300);
    await m.screenshot({ path: `captures/mobile-${n}.png`, fullPage: true });
  }
  verifie('Mobile : action toujours visible, parcours complet, aucune largeur excédentaire', mobile && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await mc.close();

  // ===== Synthèse =====
  const ko = etats.filter((e) => !e.ok);
  verifie(`${etats.length} états à 1366 x 768 : aucun défilement, aucune commande coupée, contenu de la scène visible`, ko.length === 0, ko.map((e) => `${e.nom} ${e.detail}`).join(' | '));
  verifie('Aucune requête vers un domaine tiers', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console', consoles.length === 0, consoles.join(' | '));
  const tout = textesVus.map((t) => t.texte).join('\n');
  verifie('Aucun tiret demi-cadratin à l’écran', !/[—–]/.test(tout));

  // Volume de texte du parcours principal, pour estimer la durée de lecture
  const mots = (t) => t.split(/\s+/).filter(Boolean).length;
  const vus = new Set();
  let total = 0;
  for (const t of textesVus.filter((x) => /^\d\d[a-c]?-/.test(x.nom)).slice(0, 16)) for (const ligne of t.texte.split('\n')) { if (!vus.has(ligne)) { vus.add(ligne); total += mots(ligne); } }
  const minutes = total / 200 + ACTIONS.length * 2 / 60;
  writeFileSync('captures/duree-lecture.txt', `${total} mots nouveaux sur le parcours principal. Estimation : ${(total / 200).toFixed(1)} min de lecture à 200 mots par minute, plus ${ACTIONS.length} clics, soit environ ${minutes.toFixed(1)} min.\n`);
  console.log(`Lecture : ${total} mots, environ ${minutes.toFixed(1)} min avec les clics`);

  // ===== Vidéo du parcours complet, à la souris, avec les animations =====
  if (process.env.VIDEO !== '0' && spawnSync('ffmpeg', ['-version']).status === 0) {
    const vctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
    const v = await vctx.newPage();
    const cdp = await vctx.newCDPSession(v);
    mkdirSync('captures/.images', { recursive: true });
    const images = [];
    cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
      const f = `captures/.images/${String(images.length).padStart(5, '0')}.jpg`;
      writeFileSync(f, Buffer.from(data, 'base64'));
      images.push({ f, t: metadata.timestamp });
      await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await v.goto('about:blank');
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1366, maxHeight: 768 });
    const clic = async (nom, attente) => { await bouton(v, nom).first().click(); await pause(attente); };
    await v.goto(RACINE); await pause(2400);
    const temps = [2000, 2400, 2600, 3000, 2000, 3000, 3000, 2400, 3200, 2400, 3000, 2200, 2600, 3000, 3200];
    for (const [i, a] of ACTIONS.entries()) await clic(a, temps[i]);
    await cdp.send('Page.stopScreencast');
    await vctx.close();
    const liste = images.map((im, i) => `file '${im.f.replace('captures/', '')}'\nduration ${Math.max(0.01, ((images[i + 1]?.t ?? im.t + 0.5) - im.t)).toFixed(3)}`).join('\n');
    writeFileSync('captures/.liste.txt', `${liste}\nfile '${images.at(-1).f.replace('captures/', '')}'\n`);
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'captures/.liste.txt',
      '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-movflags', '+faststart', 'captures/parcours.mp4']);
    rmSync('captures/.images', { recursive: true, force: true });
    rmSync('captures/.liste.txt', { force: true });
    verifie('Vidéo du parcours complet (captures/parcours.mp4)', r.status === 0, `${images.length} images`);
  }
} finally {
  await nav.close();
  serveur.kill();
}
const ko = res.filter((r) => !r.ok).length;
console.log(`\n${res.length - ko}/${res.length} contrôles réussis`);
process.exit(ko ? 1 : 0);
