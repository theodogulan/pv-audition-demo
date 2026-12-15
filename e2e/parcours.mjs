// Test navigateur du parcours principal sur la version compilée. Nécessite Chrome ou Chromium installé.
// Usage : npm run build && npm run test:e2e   (variable CHROME_PATH pour indiquer le binaire)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

const PORT = 4173;
const URL_APP = `http://127.0.0.1:${PORT}/`;
const candidats = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const chemin = candidats.find((c) => existsSync(c));
if (!chemin) { console.log('NON EXÉCUTÉ : aucun Chrome ou Chromium trouvé (définir CHROME_PATH).'); process.exit(2); }

const serveur = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) { try { if ((await fetch(URL_APP)).ok) break; } catch { /* démarrage */ } await attendre(250); }

const resultats = [];
const verifie = (nom, ok, detail = '') => { resultats.push({ nom, ok, detail }); console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom}${detail ? ' : ' + detail : ''}`); };
mkdirSync('e2e/captures', { recursive: true });

const navigateur = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
try {
  const page = await navigateur.newPage({ viewport: { width: 1366, height: 768 } });
  const externes = [];
  const consoles = [];
  page.on('request', (r) => { if (!r.url().startsWith(URL_APP) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) externes.push(r.url()); });
  page.on('console', (m) => consoles.push(m.text()));
  page.on('pageerror', (e) => consoles.push('erreur : ' + e.message));
  await page.goto(URL_APP);

  // T1
  await page.getByRole('heading', { name: 'PV d’audition complémentaire' }).waitFor();
  verifie('T1 ouverture directe de DEMO-A', (await page.getByTestId('reference').textContent()) === 'DEMO-A');
  verifie('T1 témoin de simulation', await page.getByText('Simulation · Données fictives').isVisible());
  verifie('T1 curseur dans Circonstances', await page.evaluate(() => document.activeElement?.id === 'champ-circonstances'));
  verifie('T1 note initiale présente', (await page.getByLabel('Note de l’enquêteur').inputValue()).startsWith('Reprendre les éléments'));
  verifie('T1 panneau Animation fermé au lancement', (await page.getByRole('complementary', { name: 'Animation' }).count()) === 0);

  // Sélection, ouverture et fermeture du volet
  await page.getByLabel('Circonstances', { exact: true }).fill('Voici un paragraphe de test.');
  await page.getByLabel('Circonstances', { exact: true }).evaluate((el) => { el.focus(); el.setSelectionRange(6, 9); el.dispatchEvent(new Event('select', { bubbles: true })); });
  await page.getByRole('button', { name: 'Vérifier avec les sources' }).click();
  await page.getByTestId('reference-acte').waitFor();
  const largeurs = await page.evaluate(() => {
    const a = document.querySelector('.pane-acte').getBoundingClientRect().width;
    const s = document.querySelector('.pane-sources').getBoundingClientRect().width;
    return { a, s, ratio: a / (a + s) };
  });
  verifie('Volet ouvert : acte à environ 60 %', Math.abs(largeurs.ratio - 0.6) < 0.03, `${(largeurs.ratio * 100).toFixed(1)} %`);
  verifie('1 366 px : pas de défilement horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.screenshot({ path: 'e2e/captures/1366-volet-ouvert.png' });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('[data-testid="reference-acte"]'));
  await attendre(100);
  const sel = await page.evaluate(() => { const e = document.activeElement; return [e.id, e.selectionStart, e.selectionEnd]; });
  verifie('Échap restaure curseur et sélection', sel[0] === 'champ-circonstances' && sel[1] === 6 && sel[2] === 9, JSON.stringify(sel));
  await page.getByLabel('Circonstances', { exact: true }).fill('');

  // Parcours A
  await page.getByRole('button', { name: 'Vérifier avec les sources' }).click();
  await page.getByTestId('reference-acte').waitFor();
  await page.getByRole('button', { name: /18 h 30, rapprocher avec A2/ }).click();
  verifie('T2 A2 affiché après activation', await page.getByText('Heure du constat (A2)').isVisible());
  await page.getByRole('checkbox', { name: 'Utiliser A2 pour la rédaction' }).check();
  await page.getByRole('button', { name: 'Proposer une phrase' }).click();
  await page.getByText('Reformulation simulée à relire').waitFor();
  await page.screenshot({ path: 'e2e/captures/1366-apercu.png' });
  const apercu = await page.getByLabel('Passage proposé, modifiable').inputValue();
  verifie('T2 phrase préécrite avec incertitude', apercu.includes('À 18 h 30, je constate sa disparition') && apercu.includes('J’ignore l’heure du vol'));
  await page.getByRole('button', { name: 'Écarter', exact: true }).click();
  verifie('T3 brouillon intact après refus', (await page.getByLabel('Circonstances', { exact: true }).inputValue()) === '');
  await page.getByRole('button', { name: 'Rouvrir ce point' }).click();
  await page.getByRole('checkbox', { name: 'Utiliser A2 pour la rédaction' }).check();
  await page.getByRole('button', { name: 'Proposer une phrase' }).click();
  await page.getByLabel('Passage proposé, modifiable').fill(apercu + ' Précision.');
  await page.getByRole('button', { name: 'Insérer dans le brouillon' }).dblclick();
  await page.getByRole('button', { name: 'Annuler l’insertion' }).waitFor();
  const circ = await page.getByLabel('Circonstances', { exact: true }).inputValue();
  verifie('T4 une seule insertion malgré le double clic', circ === apercu + ' Précision.');
  verifie('T4 note intacte', (await page.getByLabel('Note de l’enquêteur').inputValue()).startsWith('Reprendre les éléments'));
  verifie('Repère en marge, absent du texte', (await page.getByRole('button', { name: /Revoir les sources A2/ }).count()) === 1 && !circ.includes('Revoir'));
  await page.getByRole('button', { name: /Revoir les sources A2/ }).click();
  await page.getByText(/Passage inséré à partir de : A2/).waitFor();
  await page.screenshot({ path: 'e2e/captures/1366-retour-marge.png' });
  await page.getByRole('button', { name: 'Revenir à l’acte' }).first().click();
  await page.getByRole('button', { name: 'Annuler l’insertion' }).click();
  await page.waitForFunction(() => document.getElementById('champ-circonstances').value === '');
  verifie('T4 annulation restaure le passage initial', true);

  // Ordre de tabulation et focus visibles dans le volet
  await page.getByRole('button', { name: 'Vérifier avec les sources' }).click();
  await page.getByTestId('reference-acte').waitFor();
  await page.waitForFunction(() => document.activeElement?.tagName === 'H2');
  const ordre = [];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); ordre.push(await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 28) + (s.outlineStyle !== 'none' ? '' : ' [sans focus visible]'); })); }
  verifie('Tabulation : focus visible sur les 6 premiers éléments', ordre.every((o) => !o.includes('sans focus visible')), ordre.join(' > '));
  verifie('Actions accessibles sans survol (aucune règle :hover requise)', await page.evaluate(() => !Array.from(document.styleSheets).some((s) => Array.from(s.cssRules).some((r) => /opacity:\s*0\s*[;}]|visibility:\s*hidden/.test(r.cssText)))));
  await page.keyboard.press('Escape');

  // Séparateur au clavier
  await page.getByRole('button', { name: 'Vérifier avec les sources' }).click();
  await page.getByRole('separator').focus();
  await page.keyboard.press('ArrowLeft');
  verifie('Séparateur réglable au clavier', (await page.getByRole('separator').getAttribute('aria-valuenow')) === '58');
  await page.keyboard.press('Escape');

  // 960 px
  await page.setViewportSize({ width: 960, height: 700 });
  await page.getByLabel('Circonstances', { exact: true }).fill('Texte à 960 px.');
  await page.getByLabel('Circonstances', { exact: true }).evaluate((el) => { el.focus(); el.setSelectionRange(2, 7); el.dispatchEvent(new Event('select', { bubbles: true })); });
  await page.getByRole('button', { name: 'Vérifier avec les sources' }).click();
  await page.getByTestId('reference-acte').waitFor();
  verifie('960 px : une seule zone visible à la fois', (await page.locator('.pane-acte').isHidden()) && (await page.locator('.pane-sources').isVisible()));
  await page.screenshot({ path: 'e2e/captures/960-sources.png' });
  await page.getByRole('button', { name: 'Acte', exact: true }).click();
  await attendre(100);
  const sel960 = await page.evaluate(() => { const e = document.activeElement; return [e.id, e.selectionStart, e.selectionEnd]; });
  verifie('960 px : la sélection est conservée en alternant', sel960[0] === 'champ-circonstances' && sel960[1] === 2 && sel960[2] === 7, JSON.stringify(sel960));
  verifie('960 px : pas de défilement horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.screenshot({ path: 'e2e/captures/960-acte.png' });

  // Aucune persistance, aucune requête externe
  await page.setViewportSize({ width: 1366, height: 768 });
  verifie('Aucune requête externe', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console', consoles.length === 0, consoles.join(' | '));
  const stockage = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
  verifie('Aucun stockage navigateur', stockage === 0);
  await page.reload();
  await page.getByRole('heading', { name: 'PV d’audition complémentaire' }).waitFor();
  verifie('T8 rechargement : scénario initial, aucun texte conservé', (await page.getByLabel('Circonstances', { exact: true }).inputValue()) === '' && (await page.getByLabel('Montants', { exact: true }).inputValue()) === '');
} finally {
  await navigateur.close();
  serveur.kill();
}
const echecs = resultats.filter((r) => !r.ok);
console.log(`\n${resultats.length - echecs.length}/${resultats.length} contrôles réussis`);
process.exit(echecs.length ? 1 : 0);
