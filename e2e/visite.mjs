// Vérification de la visite dans Chrome, sur la version compilée : captures, parcours, mouvement réduit, réseau, vidéo.
// Usage : npm run build && npm run test:e2e   (CHROME_PATH pour indiquer le navigateur ; ffmpeg pour la vidéo)
import { chromium } from 'playwright-core';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const PORT = 4174;
const RACINE = `http://127.0.0.1:${PORT}/`;
const chemin = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find((c) => existsSync(c));
if (!chemin) { console.log('NON EXÉCUTÉ : aucun Chrome trouvé (définir CHROME_PATH).'); process.exit(2); }

const serveur = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) { try { if ((await fetch(RACINE)).ok) break; } catch { /* démarrage */ } await pause(250); }

const res = [];
const verifie = (nom, ok, detail = '') => { res.push(ok); console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom}${detail ? ' : ' + detail : ''}`); };
mkdirSync('captures', { recursive: true });

/** Rien ne déborde, et aucune action n'est coupée par le bas de la scène ou de la fenêtre. */
const mesure = (page) => page.evaluate(() => {
  const d = document.documentElement;
  const sc = document.querySelector('.scene')?.getBoundingClientRect();
  const coupes = [...document.querySelectorAll('button:not([disabled])')].filter((b) => {
    if (b.closest('[aria-hidden="true"], [inert]')) return false;
    const r = b.getBoundingClientRect();
    if (!r.width || getComputedStyle(b).visibility === 'hidden') return false;
    const dansScene = sc && b.closest('.scene');
    return r.bottom > window.innerHeight + 1 || (dansScene && r.bottom > sc.bottom + 1);
  }).map((b) => b.textContent?.trim() || b.getAttribute('aria-label'));
  return { page: d.scrollHeight - window.innerHeight, largeur: d.scrollWidth - window.innerWidth, coupes };
});
const tient = (m) => m.page <= 1 && m.largeur <= 1 && m.coupes.length === 0;

const nav = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
const externes = [];
const consoles = [];
const surveiller = (page) => {
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(RACINE) && !u.startsWith('data:')) externes.push(u); });
  page.on('console', (m) => consoles.push(m.text()));
  page.on('pageerror', (e) => consoles.push('erreur : ' + e.message));
};

try {
  // 1. Captures : état initial (arrivée jouée, action non faite) et état final (?etat=final), à 1366 x 768.
  const reduit = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const pr = await reduit.newPage();
  surveiller(pr);
  for (let n = 0; n < 6; n++) {
    for (const etat of n >= 1 ? ['initial', 'final'] : ['unique']) {
      await pr.goto('about:blank');
      await pr.goto(`${RACINE}${etat === 'final' ? '?etat=final' : ''}#ecran-${n}`);
      await pr.locator(`#titre-${n}`).waitFor({ state: 'attached' });
      await pr.evaluate(() => document.fonts.ready);
      await pause(400);
      const m = await mesure(pr);
      verifie(`Écran ${n} (${etat}) par ancre, sans défilement ni action coupée à 1366 x 768`, tient(m), JSON.stringify(m));
      await pr.screenshot({ path: `captures/ecran-${n}${etat === 'unique' ? '' : '-' + etat}.png` });
    }
  }
  // 2. Fenêtre réelle de Chrome sur un portable (barres d'onglets et d'adresse) : 1366 x 657 utiles.
  await pr.setViewportSize({ width: 1366, height: 657 });
  const serres = [];
  for (let n = 0; n < 6; n++) for (const q of ['', '?etat=final']) {
    await pr.goto('about:blank');
    await pr.goto(`${RACINE}${q}#ecran-${n}`);
    await pause(300);
    const m = await mesure(pr);
    if (!tient(m)) serres.push(`écran ${n}${q} ${JSON.stringify(m)}`);
  }
  verifie('Tous les écrans tiennent aussi en 1366 x 657', serres.length === 0, serres.join(' | '));

  // 3. Parcours complet avec prefers-reduced-motion : états finaux directs, aucune animation en cours.
  await pr.setViewportSize({ width: 1366, height: 768 });
  await pr.goto('about:blank');
  await pr.goto(RACINE);
  const animations = () => pr.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  verifie('Réduit : ouverture affichée d’emblée, pastilles remplies', (await pr.locator('.pastilles .remplie').count()) === 20 && (await animations()) === 0);
  await pr.getByRole('button', { name: 'Commencer la démonstration · 3 min' }).click();
  verifie('Réduit : écran 2 sur 6, trois champs à recopier', (await pr.getByTestId('compteur').innerText()) === '3 champs à recopier');
  await pr.getByRole('button', { name: 'Dans le PV' }).click();
  await pr.getByRole('button', { name: 'Écran suivant' }).click();
  await pr.getByRole('button', { name: 'Proposer un texte' }).click();
  verifie('Réduit : premier jet posé immédiatement', await pr.getByRole('button', { name: 'Garder' }).isVisible());
  await pr.getByRole('button', { name: 'Écran suivant' }).click();
  await pr.getByRole('button', { name: 'Reprendre l’audition' }).click();
  verifie('Réduit : repère de source posé', (await pr.getByTestId('trace').innerText()) === 'Source A2 · Audition');
  await pr.getByRole('button', { name: 'Écran suivant' }).click();
  await pr.locator('.zone-bouton').click();
  verifie('Réduit : écran 4 complet, décision affichée', await pr.getByTestId('rupture').isVisible());
  await pr.getByRole('button', { name: 'Écran suivant' }).click();
  await pause(300);
  const r5 = [await pr.locator('.annotations li.visible').count(), await pr.locator('.points-retenir li').count(), await animations(), await pr.getByTestId('trace').innerText()];
  verifie('Réduit : conclusion annotée, quatre points, source reprise, aucune animation', r5[0] === 4 && r5[1] === 4 && r5[2] === 0 && r5[3] === 'Source A2 · Audition', JSON.stringify(r5));
  await pr.screenshot({ path: 'captures/reduit-ecran-5.png' });
  await reduit.close();

  // 4. Parcours complet au clavier, avec les animations.
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  surveiller(page);
  await page.goto(RACINE);
  await pause(250);
  verifie('Ouverture : seule l’onde est visible au départ', (await page.locator('.onde-ouverture').count()) === 1
    && (await page.locator('.pastilles .remplie').count()) === 0);
  await page.keyboard.press('Space');
  await pause(100);
  verifie('Ouverture : une touche achève la séquence', (await page.locator('.pastilles .remplie').count()) === 20);
  await page.keyboard.press('Tab');
  const f0 = await page.evaluate(() => [document.activeElement.textContent, getComputedStyle(document.activeElement).outlineStyle]);
  verifie('Premier Tab : « Commencer la démonstration », anneau de focus', f0[0].startsWith('Commencer') && f0[1] === 'solid', JSON.stringify(f0));
  await page.keyboard.press('Enter');
  await page.locator('#titre-1').waitFor();
  verifie('Entrée mène à #ecran-1, focus sur le titre', page.url().endsWith('#ecran-1') && (await page.evaluate(() => document.activeElement.id)) === 'titre-1');
  verifie('Écran 2 sur 6 : trois champs à recopier dans l’outil séparé', (await page.getByTestId('compteur').innerText()) === '3 champs à recopier');
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  verifie('Écran 2 sur 6 : « Dans le PV » au clavier, aucun champ à recopier', (await page.getByTestId('compteur').innerText()) === 'Aucun champ à recopier');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter');
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  verifie('Écran 2 sur 6 : deux allers-retours entre les vues', (await page.getByTestId('compteur').innerText()) === 'Aucun champ à recopier');
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-2').waitFor();
  await page.keyboard.press('Tab');
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Garder' }).waitFor();
  const duree = Date.now() - t0;
  verifie('Écran 3 sur 6 : texte écrit mot par mot en deux secondes au plus', duree <= 2300, `${duree} ms`);
  verifie('Écran 3 sur 6 : durée affichée en marge', /Affiché en\s*[12],\d s/.test(await page.locator('.chrono').innerText()), await page.locator('.chrono').innerText());
  let focusGarder = false;
  for (let i = 0; i < 20 && !focusGarder; i++) { focusGarder = await page.evaluate(() => document.activeElement?.textContent === 'Garder'); if (!focusGarder) await pause(100); }
  verifie('Écran 3 sur 6 : focus sur « Garder »', focusGarder);
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-3').waitFor();
  await pause(2000);
  verifie('Écran 4 sur 6 : deux traits de divergence', (await page.locator('.trait-divergence:not(.efface)').count()) === 2);
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  verifie('Écran 4 sur 6 : aperçu au focus', (await page.locator('[data-testid="phrase"] .apercu').count()) === 1);
  await page.keyboard.press('Enter');
  await page.getByTestId('trace').waitFor();
  verifie('Écran 4 sur 6 : sources reprises, traits passés en encre', (await page.getByTestId('trace').innerText()) === 'Sources A1 et A2'
    && (await page.locator('.trait-encre:not(.efface)').count()) === 2);
  verifie('Écran 4 sur 6 : brouillon à relire, signature vide', await page.locator('.signature').getByText('Brouillon à relire avant signature').isVisible());
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-4').waitFor();
  await page.locator('.zone-bouton').waitFor({ timeout: 5000 });
  verifie('Écran 5 sur 6 : cent feuilles, 41 perdues entre 72 et 31', (await page.locator('.cellule').count()) === 100 && (await page.locator('.cellule.perdue').count()) === 41);
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  verifie('Écran 5 sur 6 : la zone ouvre l’explication', (await page.getByTestId('rupture').innerText()).startsWith('Sur les 72 enquêteurs'));
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-5').waitFor();
  await pause(2700);
  verifie('Écran 6 sur 6 : quatre repères posés en marge, texte de l’écran 4 repris', (await page.locator('.annotations li.visible').count()) === 4
    && (await page.getByTestId('trace').innerText()) === 'Sources A1 et A2');
  await page.keyboard.press('ArrowLeft');
  await page.locator('#titre-4').waitFor();
  verifie('Flèche gauche : retour à l’écran 4, état conservé', await page.getByTestId('rupture').isVisible());
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-5').waitFor();
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await page.locator('#titre-0').waitFor();
  verifie('« Recommencer la démonstration » ramène à l’ouverture, sans la rejouer', (await page.locator('.onde-ouverture').count()) === 0);
  await page.goBack();
  await pause(200);
  verifie('Bouton Retour du navigateur suit les écrans', page.url().endsWith('#ecran-5'));
  const polices = await page.evaluate(() => [document.fonts.check('600 40px "Bricolage Grotesque Variable"'), document.fonts.check('17px "Source Serif 4 Variable"'), document.fonts.check('italic 17px "Source Serif 4 Variable"')]);
  verifie('Polices embarquées chargées (Bricolage Grotesque, Source Serif 4 droit et italique)', polices.every(Boolean), JSON.stringify(polices));
  await ctx.close();

  // 5. Mobile : lisible, colonnes empilées.
  const mobile = await nav.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(`${RACINE}?etat=final#ecran-3`);
  await pause(300);
  verifie('Mobile 390 px : pas de défilement horizontal', await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await mobile.screenshot({ path: 'captures/mobile-ecran-3.png', fullPage: true });
  await mobile.close();

  // 6. Réseau, console, stockage.
  verifie('Zéro requête vers un domaine tiers, polices comprises', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console (dont violations de la politique de sécurité)', consoles.length === 0, consoles.join(' | '));

  // 7. Vidéo du parcours complet, à la souris, avec les animations.
  if (process.env.VIDEO !== '0' && spawnSync('ffmpeg', ['-version']).status === 0) {
    const vctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
    const v = await vctx.newPage();
    const cdp = await vctx.newCDPSession(v);
    rmSync('captures/.images', { recursive: true, force: true });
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
    await v.goto(RACINE);
    await pause(3800);
    await v.getByRole('button', { name: 'Commencer la démonstration · 3 min' }).click();
    await pause(4200);
    await v.getByRole('button', { name: 'Dans le PV' }).click();
    await pause(2200);
    await v.getByRole('button', { name: 'Écran suivant' }).click();
    await pause(1500);
    await v.getByRole('button', { name: 'Proposer un texte' }).click();
    await pause(3500);
    await v.getByRole('button', { name: 'Écran suivant' }).click();
    await pause(2800);
    await v.getByRole('button', { name: 'Reprendre la plainte' }).hover();
    await pause(1200);
    await v.getByRole('button', { name: 'Mentionner les deux horaires' }).hover();
    await pause(900);
    await v.getByRole('button', { name: 'Mentionner les deux horaires' }).click();
    await pause(2600);
    await v.getByRole('button', { name: 'Écran suivant' }).click();
    await pause(4200);
    await v.locator('.zone-bouton').click();
    await pause(2600);
    await v.getByRole('button', { name: 'Écran suivant' }).click();
    await pause(5000);
    await cdp.send('Page.stopScreencast');
    await vctx.close();
    const liste = images.map((im, i) => `file '${im.f.replace('captures/', '')}'\nduration ${Math.max(0.01, ((images[i + 1]?.t ?? im.t + 0.5) - im.t)).toFixed(3)}`).join('\n');
    writeFileSync('captures/.liste.txt', `${liste}\nfile '${images.at(-1).f.replace('captures/', '')}'\n`);
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'captures/.liste.txt',
      '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-movflags', '+faststart', 'captures/parcours.mp4']);
    rmSync('captures/.images', { recursive: true, force: true });
    rmSync('captures/.liste.txt', { force: true });
    verifie('Vidéo du parcours complet enregistrée (captures/parcours.mp4)', r.status === 0, `${images.length} images`);
  }
} finally {
  await nav.close();
  serveur.kill();
}
const ko = res.filter((r) => !r).length;
console.log(`\n${res.length - ko}/${res.length} contrôles réussis`);
process.exit(ko ? 1 : 0);
