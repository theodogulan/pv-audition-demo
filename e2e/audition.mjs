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

const A3_EXTRAITS = ['sortie téléphoner', 'encore là'];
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

/** Contrôle sur l'état courant : pas de défilement, aucune commande coupée ; puis capture. */
const etats = [];
async function etat(page, nom) {
  await pause(250);
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const coupes = [...document.querySelectorAll('button:not([disabled]), textarea')].filter((b) => {
      if (b.closest('[aria-hidden="true"], .volet, .fondu-sortant')) return false;
      const r = b.getBoundingClientRect();
      return r.width && (r.bottom > window.innerHeight + 1 || r.right > window.innerWidth + 1);
    }).map((b) => b.textContent?.trim().slice(0, 30));
    return { page: d.scrollHeight - window.innerHeight, largeur: d.scrollWidth - window.innerWidth, coupes, texte: document.body.innerText };
  });
  textesVus.push({ nom, texte: m.texte });
  etats.push({ nom, ok: m.page <= 1 && m.largeur <= 1 && m.coupes.length === 0, detail: JSON.stringify({ page: m.page, largeur: m.largeur, coupes: m.coupes }) });
  await page.screenshot({ path: `captures/etats/${String(etats.length).padStart(2, '0')}-${nom}.png` });
}
const ACTIONS = ['Ouvrir le dossier d’audition', 'Comparer les extraits avec l’IA', 'Poser cette question à Camille',
  'Demander à l’IA de rédiger le passage', 'Vérifier le texte avec les sources', 'Ajouter ce passage au PV'];
const bouton = (page, nom) => page.getByRole('button', { name: nom, exact: true });
const hash = (page) => page.evaluate(() => location.hash);
const passages = (page) => page.locator('[data-testid="passage-insere"]').count();
const A3visible = (page) => page.evaluate((x) => x.some((t) => document.documentElement.outerHTML.includes(t)), A3_EXTRAITS);

const nav = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
try {
  // ===== 1, 2, 3 : les six boutons principaux, à la souris =====
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  surveiller(page);
  await page.goto(RACINE);
  await pause(1900);
  verifie('Aucun bouton « Étape suivante » ni « Suivant »', !(await page.getByRole('button', { name: /Étape suivante|^Suivant$/ }).count()));
  const etapesNoms = ['1-plainte', '2-audition', '3-point-a-preciser', '4-reponse', '5a-redaction', '5b-relecture', '6-bilan'];
  let a3Avant = false;
  const lisible = [];
  for (let i = 0; i < ACTIONS.length; i++) {
    await etat(page, etapesNoms[i]);
    if (i <= 2) a3Avant ||= await A3visible(page);
    if (i === 2) {
      // Volets ouverts avant la question
      for (const lien of ['Comprendre le fonctionnement', 'Le lien avec MIrAI Compte Rendu']) {
        await page.getByRole('button', { name: lien }).click(); await pause(300);
        a3Avant ||= await A3visible(page);
        await etat(page, `volet-${lien.split(' ').at(-1).toLowerCase()}`);
        await page.keyboard.press('Escape'); await pause(200);
      }
    }
    if (i === 2 || i === 3) {
      // Étapes 3 et 4 : la question et la réponse se lisent sans chercher dans la marge.
      lisible.push(await page.evaluate(([bloc, texte]) => {
        const el = document.querySelector(bloc);
        const t = document.querySelector(texte);
        if (!el || !t) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 320 && r.bottom <= window.innerHeight && parseFloat(getComputedStyle(t).fontSize) >= 15;
      }, i === 2 ? ['.question-ia', '.question-ia-texte'] : ['.reponse-camille', '.reponse-texte']));
    }
    if (i === 4) {
      // Relecture : pas de titres superposés pendant le changement d'état, focus sur l'ajout, sources annoncées.
      await bouton(page, ACTIONS[i]).click();
      const h1s = [];
      for (let t = 0; t < 6; t++) { h1s.push(await page.evaluate(() => [...document.querySelectorAll('h1')].filter((h) => Number(getComputedStyle(h.closest('.fondu-sortant, .fondu-entrant') ?? h).opacity) > 0.05).length)); await pause(40); }
      await pause(500);
      const focus = await page.evaluate(() => document.activeElement?.textContent);
      const annonce = await page.getByTestId('annonce').innerText();
      verifie('4 Relecture : un seul titre à la fois, focus sur « Ajouter ce passage au PV », arrivée des sources annoncée', h1s.every((n) => n <= 1) && focus === 'Ajouter ce passage au PV' && annonce.includes('sources'), JSON.stringify({ h1s, focus, annonce }));
      continue;
    }
    await bouton(page, ACTIONS[i]).click();
    await pause(i === 2 ? 1600 : 1200);
  }
  verifie('2 Étapes 3 et 4 : question et réponse lisibles sans chercher dans la marge, à 1366 x 768', lisible.length === 2 && lisible.every(Boolean), JSON.stringify(lisible));
  await etat(page, etapesNoms[6]);
  const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8')).join('');
  verifie('1 Réponse complémentaire absente avant la question : page, volets, code publié', !a3Avant && A3_EXTRAITS.every((t) => !js.includes(t)) && !js.includes('voyait encore') && !js.includes('pour la dernière fois le'));
  verifie('1 Six clics principaux : un passage dans le PV, bilan atteint', (await hash(page)) === '#ecran-5' && (await passages(page)) === 1);
  const insere = (await page.getByTestId('passage-insere').innerText()).replace(/ /g, ' ');
  verifie('3 Le passage ne présente pas 18 h 30 comme l’heure certaine du vol', /vu son vélo pour la dernière fois le 17 juin à 18 h 30/.test(insere) && !/vol(é)? (a eu lieu )?à 18 h 30/i.test(insere), insere);
  await bouton(page, 'Relire les sources').click();
  await etat(page, '6-relire-sources');
  verifie('Bilan : « Relire les sources » montre les trois extraits sans réécrire le passage',
    (await page.locator('[data-testid="colonne"] [data-source]').count()) === 3 && (await page.getByTestId('passage-insere').innerText()).replace(/ /g, ' ') === insere);
  await bouton(page, 'Quels bénéfices pour le policier et la victime ?').click(); await pause(300);
  await etat(page, 'volet-mesure');
  await page.keyboard.press('Escape');

  // ===== 6 : revenir au passage, l'insérer de nouveau =====
  await bouton(page, 'Revenir au passage').click(); await pause(600);
  await etat(page, '5-retour-depuis-bilan');
  await bouton(page, 'Ajouter ce passage au PV').click(); await pause(600);
  verifie('3 Retour depuis le bilan puis nouvelle insertion : un seul passage', (await passages(page)) === 1);

  // ===== 5 : modifier, revenir aux extraits, reprendre ; saisie vide =====
  await bouton(page, 'Revenir au passage').click(); await pause(500);
  await bouton(page, 'Modifier le texte').click();
  const champ = page.getByTestId('champ-passage');
  await champ.fill('');
  await etat(page, '5-saisie-vide');
  const bloque = await bouton(page, 'Ajouter ce passage au PV').isDisabled();
  await champ.fill('Le 17 juin, Camille Moreau a vu son vélo vers 18 h 30. Elle a constaté sa disparition à 19 h.');
  await page.getByRole('button', { name: 'Revenir à l’étape précédente' }).click(); await pause(500);
  await bouton(page, 'Demander à l’IA de rédiger le passage').click(); await pause(600);
  const garde = (await champ.inputValue()).startsWith('Le 17 juin, Camille Moreau a vu son vélo vers');
  await etat(page, '5-saisie-libre');
  await bouton(page, 'Ajouter ce passage au PV').click(); await pause(600);
  const propre = (await page.getByTestId('contributions').innerText()).includes('corrigé le passage avant de l’ajouter au PV') && (await page.getByText('Modifié par l’enquêteur').count()) === 1;
  verifie('3 Variante modifiée : saisie vide bloquée, texte intact après retour, « Modifié par l’enquêteur » et bilan adapté', bloque && garde && propre && (await passages(page)) === 1);

  // ===== 7 : recommencer =====
  await bouton(page, 'Recommencer la démonstration').click(); await pause(600);
  await page.evaluate(() => { location.hash = '#ecran-5'; });
  await pause(300);
  verifie('Recommencer : tout disparaît, le bilan n’est plus accessible', (await hash(page)) === '#ecran-0' && !(await A3visible(page)));
  await ctx.close();

  // ===== 4 : accès direct par l'adresse, le clavier, la progression =====
  const dc = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const d = await dc.newPage();
  surveiller(d);
  await d.goto(`${RACINE}#ecran-5`); await pause(500);
  const h1 = await hash(d);
  await bouton(d, ACTIONS[0]).click(); await pause(400);
  await d.evaluate(() => { location.hash = '#ecran-4'; }); await pause(300);
  const h2 = await hash(d);
  await d.keyboard.press('ArrowRight'); await pause(300);
  const h3 = await hash(d);
  const liensFil = await d.locator('.fil a, .fil button').count();
  verifie('Accès direct au bilan ramené au premier prérequis (adresse, clavier, progression sans lien)', h1 === '#ecran-0' && h2 === '#ecran-1' && h3 === '#ecran-1' && liensFil === 0, `${h1} ${h2} ${h3} ${liensFil}`);
  await dc.close();

  // ===== Mode capture =====
  const pc = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const cp = await pc.newPage();
  await cp.goto(`${RACINE}?etat=final#ecran-5`); await pause(500);
  verifie('Mode capture : parcours type signalé « Exemple de parcours »', (await cp.getByText('Exemple de parcours').count()) === 1);
  await cp.setViewportSize({ width: 1366, height: 657 });
  const hauteurs = [];
  for (let n = 0; n < 6; n++) {
    await cp.goto(`${RACINE}?etat=final#ecran-${n}`); await pause(400);
    hauteurs.push(await cp.evaluate(() => document.documentElement.scrollHeight - window.innerHeight));
  }
  verifie('Les six écrans tiennent aussi en 1366 x 657', hauteurs.every((h) => h <= 1), JSON.stringify(hauteurs));
  await pc.close();

  // ===== 8 : clavier seul =====
  const kc = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const k = await kc.newPage();
  surveiller(k);
  await k.goto(RACINE); await pause(400);
  const allerA = async (texte) => {
    for (let i = 0; i < 40; i++) {
      await k.keyboard.press('Tab');
      if ((await k.evaluate(() => document.activeElement?.textContent?.trim())) === texte) return true;
    }
    return false;
  };
  let clavier = true;
  for (const a of ACTIONS) {
    const ok = await allerA(a);
    clavier &&= ok;
    if (!ok) { console.log('   introuvable au clavier :', a); break; }
    await k.keyboard.press('Enter'); await pause(700);
    clavier &&= await k.evaluate(() => document.activeElement?.tagName === 'H1' || document.activeElement?.tagName === 'BUTTON');
  }
  verifie('5 Clavier : six actions au clavier, focus sur le titre ou une commande à chaque étape', clavier && (await hash(k)) === '#ecran-5');
  const polices = await k.evaluate(() => [document.fonts.check('600 40px "Bricolage Grotesque Variable"'), document.fonts.check('17px "Source Serif 4 Variable"'), document.fonts.check('italic 17px "Source Serif 4 Variable"')]);
  verifie('Polices embarquées chargées', polices.every(Boolean), JSON.stringify(polices));
  await kc.close();

  // ===== 8 : mobile au toucher =====
  const mc = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await mc.newPage();
  surveiller(m);
  await m.goto(RACINE); await pause(400);
  const ordre = await m.evaluate(() => {
    const y = (sel) => document.querySelector(sel)?.getBoundingClientRect().top ?? -1;
    return [y('h1'), y('.recit'), y('.feuille')];
  });
  let mobile = ordre[0] < ordre[1] && ordre[1] < ordre[2];
  for (const [i, a] of ACTIONS.entries()) {
    const b = bouton(m, a);
    if (i === 2) {
      // Étape 3 sur mobile : la consigne, les extraits, puis le bouton.
      const ys = await m.evaluate(() => [document.querySelector('.recit'), document.querySelector('[data-source="A1"]'), document.querySelector('.question-ia .bouton')].map((e) => e?.getBoundingClientRect().top ?? -1));
      mobile &&= ys[0] < ys[1] && ys[1] < ys[2];
      await b.scrollIntoViewIfNeeded();
    } else {
      mobile &&= await b.evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; });
    }
    await b.tap(); await pause(900);
  }
  await m.screenshot({ path: 'captures/mobile-bilan.png', fullPage: true });
  verifie('2 Mobile : titre, consigne puis document ; à l’étape 3, extraits puis bouton ; bilan atteint', mobile && (await hash(m)) === '#ecran-5'
    && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), JSON.stringify(ordre));
  await mc.close();

  // ===== 5 : réduction des mouvements =====
  const rc = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const r = await rc.newPage();
  surveiller(r);
  await r.goto(RACINE); await pause(150);
  const plainteImmediate = await r.evaluate(() => [...document.querySelectorAll('.citation-plainte .lettre')].every((l) => getComputedStyle(l).opacity === '1'));
  for (const a of ACTIONS) { await bouton(r, a).click(); await pause(150); }
  verifie('5 Mouvement réduit : tout s’affiche sans animation, parcours complet', plainteImmediate && (await hash(r)) === '#ecran-5');
  await rc.close();

  // ===== Synthèse =====
  const ko = etats.filter((e) => !e.ok);
  verifie(`${etats.length} états à 1366 x 768 : aucun défilement, aucune commande coupée`, ko.length === 0, ko.map((e) => `${e.nom} ${e.detail}`).join(' | '));
  verifie('Aucune requête vers un domaine tiers', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console', consoles.length === 0, consoles.join(' | '));
  const tout = textesVus.map((t) => t.texte).join('\n');
  verifie('Aucun tiret demi-cadratin à l’écran', !/[—–]/.test(tout));

  // Volume de texte d'une visite complète, pour estimer la durée de lecture
  const mots = (t) => t.split(/\s+/).filter(Boolean).length;
  const vus = new Set();
  let total = 0;
  for (const t of textesVus.filter((x) => /^[1-6]/.test(x.nom)).slice(0, 7)) for (const ligne of t.texte.split('\n')) { if (!vus.has(ligne)) { vus.add(ligne); total += mots(ligne); } }
  writeFileSync('captures/duree-lecture.txt', `${total} mots nouveaux lus sur le parcours principal (estimation de lecture : ${(total / 200).toFixed(1)} min à 200 mots par minute, hors actions).\n`);
  console.log(`Lecture : ${total} mots nouveaux sur le parcours principal`);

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
    await v.goto(RACINE); await pause(2600);
    for (const [a, t] of ACTIONS.map((a, i) => [a, [2200, 3000, 3600, 2200, 3000, 3800][i]])) await clic(a, t);
    await clic('Relire les sources', 2200);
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
