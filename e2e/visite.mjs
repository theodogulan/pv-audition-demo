// Vérification de la visite dans Chrome, sur la version compilée, et captures dans captures/.
// Usage : npm run build && npm run test:e2e   (CHROME_PATH pour indiquer le navigateur)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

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

const debordement = (page) => page.evaluate(() => {
  const c = document.querySelector('.contenu');
  const d = document.documentElement;
  return { contenu: c.scrollHeight - c.clientHeight, page: d.scrollHeight - window.innerHeight, largeur: d.scrollWidth - window.innerWidth };
});
const tient = (d) => d.contenu <= 1 && d.page <= 1 && d.largeur <= 1;

const nav = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
try {
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const externes = [];
  const consoles = [];
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(RACINE) && !u.startsWith('data:')) externes.push(u); });
  page.on('console', (m) => consoles.push(m.text()));
  page.on('pageerror', (e) => consoles.push('erreur : ' + e.message));

  // 1. Captures par ancre directe, état initial puis état final, et contrôle du défilement à 1366 x 768.
  for (let n = 0; n < 6; n++) {
    const avecScene = n >= 1 && n <= 4;
    for (const etat of avecScene ? ['initial', 'final'] : ['unique']) {
      const url = `${RACINE}${etat === 'final' ? '?etat=final' : ''}#ecran-${n}`;
      await page.goto('about:blank');
      await page.goto(url);
      await page.locator(`#titre-${n}`).waitFor();
      const progression = await page.getByTestId('progression').innerText();
      const d = await debordement(page);
      verifie(`Écran ${n} (${etat}) par ancre, ${progression.split('\n')[0]}, sans défilement à 1366 x 768`, tient(d) && progression.startsWith(`${n + 1} / 6`), JSON.stringify(d));
      await page.screenshot({ path: `captures/ecran-${n}${avecScene ? '-' + etat : ''}.png` });
    }
  }

  // 2. Même contrôle dans une fenêtre réelle de navigateur (barres d'onglets et d'adresse : 657 px utiles).
  await page.setViewportSize({ width: 1366, height: 657 });
  const serres = [];
  for (let n = 0; n < 6; n++) for (const q of ['', '?etat=final']) {
    await page.goto('about:blank');
    await page.goto(`${RACINE}${q}#ecran-${n}`);
    await page.locator(`#titre-${n}`).waitFor();
    const d = await debordement(page);
    if (!tient(d)) serres.push(`écran ${n}${q} ${JSON.stringify(d)}`);
  }
  verifie('Tous les écrans tiennent aussi en 1366 x 657 (Chrome avec ses barres)', serres.length === 0, serres.join(' | '));
  await page.setViewportSize({ width: 1366, height: 768 });

  // 3. Parcours complet au clavier, dans l'ordre.
  await page.goto('about:blank');
  await page.goto(RACINE);
  await page.locator('#titre-0').waitFor();
  await page.keyboard.press('Tab');
  const focus0 = await page.evaluate(() => [document.activeElement.textContent, getComputedStyle(document.activeElement).outlineStyle]);
  verifie('Premier Tab : « Commencer la visite », focus visible', focus0[0].startsWith('Commencer la visite') && focus0[1] !== 'none', JSON.stringify(focus0));
  await page.keyboard.press('Enter');
  await page.locator('#titre-1').waitFor();
  verifie('Entrée mène à #ecran-1 et place le focus sur le titre', page.url().endsWith('#ecran-1') && (await page.evaluate(() => document.activeElement.id)) === 'titre-1');
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  verifie('Écran 1 : « Dans l’acte » au clavier, 0 ressaisie', (await page.getByTestId('ressaisies').innerText()) === '0');
  verifie('Écran 1 : légende « À observer »', (await page.getByTestId('legende').innerText()).startsWith('À observer'));
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-2').waitFor();
  await page.keyboard.press('Tab');
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Garder' }).waitFor();
  const duree = Date.now() - t0;
  verifie('Écran 2 : premier jet écrit en deux secondes au plus', duree <= 2300, `${duree} ms`);
  verifie('Écran 2 : « Heure des faits : à préciser. » surligné', (await page.locator('.s2 mark').innerText()) === 'Heure des faits : à préciser.');
  verifie('Écran 2 : focus sur « Garder »', (await page.evaluate(() => document.activeElement.textContent)) === 'Garder');
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-3').waitFor();
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  verifie('Écran 3 : décision tracée', (await page.getByTestId('trace').innerText()) === 'Décision de l’enquêteur · sources A1 et A2');
  verifie('Écran 3 : signature laissée à l’enquêteur', await page.getByText('À relire et signer par l’enquêteur').isVisible());
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-4').waitFor();
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  verifie('Écran 4 : la chute 72 vers 31 explique la décision', (await page.getByTestId('rupture').innerText()).startsWith('Le parcours se rompt'));
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-5').waitFor();
  await page.keyboard.press('ArrowLeft');
  await page.locator('#titre-4').waitFor();
  verifie('Flèche gauche revient à l’écran 4, état conservé', page.url().endsWith('#ecran-4') && await page.getByTestId('rupture').isVisible());
  await page.keyboard.press('ArrowRight');
  await page.locator('#titre-5').waitFor();
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await page.locator('#titre-0').waitFor();
  await page.keyboard.press('ArrowRight');
  verifie('« Revoir la visite » repart de zéro', (await page.getByTestId('ressaisies').innerText()) === '3');
  await page.goBack();
  await page.locator('#titre-0').waitFor();
  verifie('Bouton Retour du navigateur suit les écrans', page.url().endsWith('#ecran-0'));

  // 4. Mouvement réduit : aucune pulsation, premier jet immédiat.
  const reduit = await nav.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  await reduit.goto(`${RACINE}#ecran-2`);
  const anim = await reduit.getByRole('button', { name: 'Proposer un premier jet' }).evaluate((b) => getComputedStyle(b).animationName);
  await reduit.getByRole('button', { name: 'Proposer un premier jet' }).click();
  const immediat = await reduit.getByRole('button', { name: 'Garder' }).waitFor({ timeout: 300 }).then(() => true, () => false);
  verifie('prefers-reduced-motion respecté (pas de pulsation, texte immédiat)', anim === 'none' && immediat, anim);
  await reduit.close();

  // 5. Mobile : lisible, colonnes empilées (capture de contrôle).
  const mobile = await nav.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(`${RACINE}?etat=final#ecran-3`);
  await mobile.locator('#titre-3').waitFor();
  verifie('Mobile 390 px : pas de défilement horizontal', await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await mobile.screenshot({ path: 'captures/mobile-ecran-3.png', fullPage: true });
  await mobile.close();

  // 6. Réseau, console, stockage.
  verifie('Zéro requête vers un domaine tiers', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console (dont violations de la politique de sécurité)', consoles.length === 0, consoles.join(' | '));
  verifie('Aucun cookie ni stockage', (await page.evaluate(() => document.cookie.length + localStorage.length + sessionStorage.length)) === 0);
  verifie('noindex, nofollow présent', (await page.locator('meta[name="robots"]').getAttribute('content')) === 'noindex, nofollow');
} finally {
  await nav.close();
  serveur.kill();
}
const ko = res.filter((r) => !r).length;
console.log(`\n${res.length - ko}/${res.length} contrôles réussis`);
process.exit(ko ? 1 : 0);
