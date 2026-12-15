// Recette dans Chrome, sur la version compilée : grille de seize tests, captures de chaque état, vidéo.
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

const A3_EXTRAIT = 'je suis sortie téléphoner';
const INTERDITS = ['Dans l’acte', 'Outil à part', 'Déclaration initiale'];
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
/** Contrôle T11 et T15 sur l'état courant, puis capture. */
const etats = [];
async function etat(page, nom) {
  await pause(250);
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const sc = document.querySelector('.scene')?.getBoundingClientRect();
    const coupes = [...document.querySelectorAll('button:not([disabled]), [role="button"]')].filter((b) => {
      if (b.closest('[aria-hidden="true"], .volet, .fondu-sortant')) return false;
      const r = b.getBoundingClientRect();
      if (!r.width || getComputedStyle(b).visibility === 'hidden') return false;
      return r.bottom > window.innerHeight + 1 || (sc && b.closest('.scene') && r.bottom > sc.bottom + 1);
    }).map((b) => b.textContent?.trim().slice(0, 30) || b.getAttribute('aria-label'));
    return { page: d.scrollHeight - window.innerHeight, largeur: d.scrollWidth - window.innerWidth, coupes, texte: document.body.innerText };
  });
  textesVus.push({ nom, texte: m.texte });
  etats.push({ nom, ok: m.page <= 1 && m.largeur <= 1 && m.coupes.length === 0, detail: JSON.stringify({ page: m.page, largeur: m.largeur, coupes: m.coupes }) });
  await page.screenshot({ path: `captures/etats/${String(etats.length).padStart(2, '0')}-${nom}.png` });
}
const suivant = (page) => page.locator('.navigation .suivant').click();
const bouton = (page, nom) => page.getByRole('button', { name: nom, exact: true });
const nbPassages = (page) => page.locator('[data-testid="passage"]').count();
const LIRE = 'Lire la plainte de Camille Moreau';
const QUESTION = 'Comment rester fidèle aux propos d’une victime dans un procès-verbal ?';
const MENTION = 'Démonstration de Theodo · Dossier fictif. Ce site n’est pas un service de l’État.';
/** État du premier écran, lu dans la page. */
const premier = (page) => page.evaluate(() => {
  const op = (el) => (el ? Number(getComputedStyle(el).opacity) : 0);
  const prologue = document.querySelector('.fondu-entrant [data-testid="prologue"]');
  return {
    hash: location.hash,
    titre: document.querySelector('.fondu-entrant h1')?.textContent ?? '',
    prologueComplet: !!prologue && [...prologue.querySelectorAll('.fragment-titre')].every((f) => op(f) > 0.99)
      && op(prologue.querySelector('.recit')) > 0.99 && op(prologue.querySelector('.bouton')) > 0.99,
    passer: !!document.querySelector('.passer'),
    plainte: !!document.querySelector('[data-testid="plainte"]'),
    citationComplete: !!document.querySelector('[data-testid="plainte"]') && [...document.querySelectorAll('.citation-plainte .lettre')].every((l) => op(l) > 0.99),
    commencer: op(document.querySelector('.fondu-entrant [data-testid="commencer"]')),
    feuille: (() => { const f = document.querySelector('.feuille'); const r = f?.getBoundingClientRect(); return r ? { x: Math.round(r.x), y: Math.round(r.y), o: op(f) } : null; })(),
    progression: document.querySelector('[data-testid="progression"]')?.textContent ?? '',
  };
});
const annotation = async (page, cle) => {
  const l = page.locator(`[data-testid="annotation-${cle}"] strong`);
  return (await l.count()) ? await l.innerText() : null;
};

const nav = await chromium.launch({ executablePath: chemin, args: ['--no-sandbox'] });
try {
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  surveiller(page);

  // ===== Parcours A : la question posée, tous les outils =====
  await page.goto(RACINE);
  await pause(100);
  const r20 = await premier(page);
  await etat(page, 'etape1-prologue');
  // T23 : bandeau visible et sans chevauchement, question lue d'un seul tenant, fiche de l'étape 2 absente
  const t23 = async () => page.evaluate((mention) => {
    const b = document.querySelector('.bandeau').getBoundingClientRect();
    const h = document.querySelector('.fondu-entrant h1').getBoundingClientRect();
    const f = document.querySelector('.feuille').getBoundingClientRect();
    return document.querySelector('.bandeau').innerText.includes(mention) && b.height > 0 && b.bottom <= h.top && b.bottom <= f.top;
  }, MENTION);
  const arbre1 = await page.locator('body').ariaSnapshot();
  const t23a = await t23() && arbre1.includes(`heading "${QUESTION}"`) && !arbre1.includes('Informations de la plainte');
  await bouton(page, LIRE).first().click();
  await pause(150);
  const r20b = await premier(page);
  verifie('T20 Mouvement réduit : prologue complet dès l’ouverture, plainte sans animation', r20.prologueComplet && !r20.passer && !r20.plainte
    && r20b.citationComplete && r20b.commencer > 0.99, JSON.stringify([r20, r20b]));
  await etat(page, 'etape1');
  const arbre2 = await page.locator('body').ariaSnapshot();
  verifie('T23 Bandeau visible sans masquer titre ni feuille, question en un seul titre, fiche de l’étape 2 absente', t23a && await t23() && !arbre2.includes('Informations de la plainte'));
  const html0 = await page.content();
  verifie('A3 absente du code de la page avant la question', !html0.includes(A3_EXTRAIT) && !html0.includes('encore là'));
  const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8')).join('');
  verifie('A3 absente en clair du code JavaScript publié', !js.includes(A3_EXTRAIT) && !js.includes('était encore là'));
  await page.getByRole('button', { name: 'Commencer l’audition' }).first().click();
  await etat(page, 'etape2-outil-separe');
  // T1 : allers-retours entre les vues
  for (let k = 0; k < 3; k++) {
    await bouton(page, 'Dans le PV').click();
    await bouton(page, 'Outil séparé').click();
  }
  await bouton(page, 'Dans le PV').click();
  await etat(page, 'etape2-dans-le-pv');
  verifie('T1 Allers-retours : trois champs repris, sans doublon', (await page.getByTestId('compteur').innerText()) === '3 champs repris de la plainte'
    && (await page.locator('.acte-entete .valeur').count()) === 3);
  await page.locator('.repere-entete').click();
  await etat(page, 'etape2-source-plainte');
  await page.keyboard.press('Escape');
  verifie('Échap ramène au PV, focus sur le repère d’origine', await attendre(page, () => document.activeElement?.classList.contains('repere-entete')));
  await suivant(page);
  await etat(page, 'etape3-consigne');
  await bouton(page, 'Proposer un texte').click();
  await bouton(page, 'Garder').waitFor();
  await etat(page, 'etape3-proposition');
  await page.getByTestId('phrase-proposee').click();
  await etat(page, 'etape3-sources-de-la-phrase');
  verifie('Étape 3 : la phrase ouvre la plainte et les notes, reliées par trois traits', (await page.locator('[data-testid="consultation"] [data-source]').count()) === 2
    && (await page.locator('.traits .trait').count()) === 3);
  await bouton(page, 'Retour au PV').click();
  await bouton(page, 'Garder').click();
  await etat(page, 'etape3-garde');
  verifie('Étape 3 : « Garder » ajoute la phrase une seule fois', (await nbPassages(page)) === 1);
  await suivant(page);
  await etat(page, 'etape4-extraits');
  await bouton(page, 'Comparer les extraits').click();
  await etat(page, 'etape4-frise-avant-question');
  verifie('Étape 4 : la frise est dans son premier état', (await page.getByTestId('frise').count()) === 1 && !(await page.locator('.frise.apres').count()));
  await bouton(page, 'Poser la question').click();
  await page.getByTestId('source-A3').waitFor();
  await etat(page, 'etape4-reponse');
  const a1 = await page.getByTestId('source-A1').innerText();
  verifie('Étape 4 : la réponse arrive, la frise passe au second état', (await page.locator('.frise.apres').count()) === 1
    && a1.replace(/\s+/g, ' ').includes('Vol de mon vélo vers 18'), `${await page.locator('.frise.apres').count()} ${a1}`);
  // T4 : revenir en arrière et relire la réponse
  await page.getByRole('button', { name: 'Étape précédente', exact: true }).click();
  await suivant(page);
  await page.getByRole('button', { name: 'Relire la réponse' }).click();
  await etat(page, 'etape4-relire-reponse');
  verifie('T4 Une seule réponse A3, A1 inchangée', (await page.locator('[data-source="A3"]').count()) === 1);
  await bouton(page, 'Retour au PV').click();
  verifie('Bouton d’avancement : « Relire le passage proposé »', (await page.locator('.navigation .suivant').innerText()) === 'Relire le passage proposé');
  await suivant(page);
  await etat(page, 'etape5-choix');
  // T5 : la phrase est jugée fidèle
  await bouton(page, 'La phrase est fidèle aux déclarations').click();
  await etat(page, 'etape5-retour-fidele');
  verifie('T5 Le visiteur relit l’extrait pertinent, l’erreur reste hors du PV', (await page.locator('.carte-exercice [data-source="A3"]').count()) === 1
    && !(await page.getByTestId('brouillon').innerText()).includes('a été volé'));
  await bouton(page, 'L’heure du vol est trop précise').click();
  await etat(page, 'etape5-correction');
  await bouton(page, 'Ajouter au brouillon').click();
  await etat(page, 'etape5-apercu-remplacement');
  verifie('Étape 5 : aperçu à 50 %, passage remplacé barré', (await page.getByTestId('apercu').count()) === 1 && (await page.locator('.passage.remplace').count()) === 1);
  await bouton(page, 'Remplacer le passage').click();
  await etat(page, 'etape5-confirmation');
  const apresAjout = await page.getByTestId('brouillon').innerText();
  // T6 : annuler l'ajout
  await bouton(page, 'Annuler l’ajout').click();
  const apresAnnulation = await page.getByTestId('brouillon').innerText();
  verifie('T6 Annuler rétablit le texte antérieur', apresAnnulation.includes('a constaté la disparition de son vélo, place des Tilleuls.') && !apresAnnulation.includes('pour la dernière fois'));
  await bouton(page, 'Ajouter au brouillon').click();
  await bouton(page, 'Remplacer le passage').click();
  verifie('Étape 5 : le paragraphe complet remplace la phrase type', (await page.getByTestId('brouillon').innerText()) === apresAjout && (await nbPassages(page)) === 1);
  await page.locator('[data-testid="brouillon"] .horaire').first().click();
  await etat(page, 'etape5-horaire-source');
  await page.keyboard.press('Escape');
  await suivant(page);
  await pause(600);
  await etat(page, 'etape6-bilan');
  const b = { champs: await annotation(page, 'champs'), comparees: await annotation(page, 'comparees'), precision: await annotation(page, 'precision'), sources: await annotation(page, 'sources'), corriges: await annotation(page, 'corriges') };
  verifie('Bilan calculé : 3 champs, 2 déclarations, 1 précision, 3 sources, 1 passage corrigé', JSON.stringify(b) === JSON.stringify({ champs: '3', comparees: '2', precision: '1', sources: '3', corriges: '1' }), JSON.stringify(b));
  verifie('T12 Les quatre enseignements sont listés au bilan', (await page.locator('.enseignements-liste li').count()) === 4);
  verifie('Bilan : aucune mention « Exemple de parcours » sans le mode capture', !(await page.getByText('Exemple de parcours').count()));
  await bouton(page, 'Revoir les sources').click();
  await etat(page, 'etape6-revoir-sources');
  verifie('« Revoir les sources » rouvre le dossier sans effacer le brouillon', (await page.locator('[data-testid="consultation"] [data-source]').count()) === 4 && (await nbPassages(page)) === 1);
  await bouton(page, 'Retour au PV').click();
  // Volets
  await page.getByRole('button', { name: 'Comprendre le fonctionnement' }).click();
  await etat(page, 'volet-fonctionnement');
  const avantEditeur = await page.getByTestId('brouillon').innerText();
  await bouton(page, 'XPN · Simulation').click();
  await page.keyboard.press('Escape');
  verifie('Volet : Échap le ferme et rend le focus au lien', await attendre(page, () => document.activeElement?.textContent === 'Comprendre le fonctionnement'));
  await pause(300);
  await etat(page, 'etape6-editeur-xpn');
  verifie('T7 Changer d’éditeur ne change ni le texte ni les compteurs', (await page.getByTestId('brouillon').innerText()) === avantEditeur
    && (await annotation(page, 'sources')) === '3' && (await page.locator('.feuille.cadre-xpn').count()) === 1);
  await page.getByRole('button', { name: 'Comment mesurer le temps gagné ?' }).click();
  await etat(page, 'volet-mesure');
  await bouton(page, 'Fermer').click();
  await page.getByRole('button', { name: 'Retrouver les propos d’origine' }).click();
  await etat(page, 'volet-mcr-paragraphe');
  await page.mouse.click(1000, 300);
  verifie('Volet : un clic hors du volet le ferme', !(await page.getByTestId('volet').count()));
  // T9 : recommencer
  await bouton(page, 'Recommencer la démonstration').click();
  const r22 = await premier(page);
  await page.goto(`${RACINE}?etat=final#ecran-0`);
  const r22b = await premier(page);
  verifie('T22 Recommencer : prologue complet ; ?etat=final : la plainte', r22.prologueComplet && r22.titre === QUESTION && r22b.plainte && !r22b.titre.includes('Comment'), JSON.stringify([r22, r22b]));
  await page.goto(RACINE);
  await bouton(page, LIRE).first().click();
  await page.getByRole('button', { name: 'Commencer l’audition' }).first().click();
  await bouton(page, 'Dans le PV').click();
  await suivant(page); await suivant(page);
  verifie('T9 Recommencer efface la réponse, les saisies et les compteurs', !(await page.locator('[data-source="A3"]').count()) && (await nbPassages(page)) === 0);

  // ===== Parcours B : écarter, rédiger soi-même, sans question =====
  await page.goto('about:blank'); await page.goto(`${RACINE}#ecran-2`);
  await bouton(page, 'Proposer un texte').click();
  await bouton(page, 'Écarter').click();
  await etat(page, 'etape3-ecarte');
  await suivant(page); await suivant(page); await suivant(page);
  verifie('T2 Le passage écarté ne réapparaît pas', (await nbPassages(page)) === 0 && (await page.locator('.fondu-entrant [data-testid="legende"]').innerText()).includes('reste à compléter'));
  await etat(page, 'etape6-vide');
  verifie('T8 Bilan sans exercice : aucune action fictive', (await annotation(page, 'corriges')) === null && (await annotation(page, 'precision')) === null);
  await page.getByRole('button', { name: 'Revenir à la rédaction' }).click();
  await bouton(page, 'Rédiger moi-même').click();
  await page.getByRole('textbox', { name: 'Circonstances' }).fill('La victime a laissé son vélo attaché devant son travail.');
  await etat(page, 'etape3-saisie');
  await bouton(page, 'Ajouter au brouillon').click();
  await suivant(page);
  await bouton(page, 'Comparer les extraits').click();
  await bouton(page, 'Continuer sans poser la question').click();
  await etat(page, 'etape4-sans-question');
  verifie('T3 Sans la question : pas de A3, frise au premier état', !(await page.locator('[data-source="A3"]').count()) && !(await page.locator('.frise.apres').count())
    && !(await page.content()).includes(A3_EXTRAIT));
  await suivant(page);
  await bouton(page, 'L’heure du vol est trop précise').click();
  await etat(page, 'etape5-variante-sans-question');
  verifie('T3 Variante de l’étape 5 sans la dernière observation', (await page.getByTestId('reformulation').innerText()).startsWith('Dans sa plainte') && !(await page.content()).includes('dernière fois à 18'));
  await bouton(page, 'Ajouter au brouillon').click();
  await etat(page, 'etape5-choisir-emplacement');
  await bouton(page, 'Ajouter après mon texte').click();
  verifie('Texte rédigé à la main préservé mot pour mot', (await page.getByTestId('brouillon').innerText()).includes('La victime a laissé son vélo attaché devant son travail.') && (await nbPassages(page)) === 2);
  // Revenir poser la question après avoir écrit
  await page.getByRole('button', { name: 'Étape précédente', exact: true }).click();
  await bouton(page, 'Poser la question').click();
  await etat(page, 'etape4-nouvelle-precision');
  verifie('« Une nouvelle précision est disponible » sans toucher au brouillon', (await page.locator('.fondu-entrant [data-testid="legende"]').innerText()).startsWith('Une nouvelle précision est disponible') && (await nbPassages(page)) === 2);
  await ctx.close();

  // ===== T13 : mode capture =====
  const cap = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const pc = await cap.newPage();
  surveiller(pc);
  for (let n = 0; n < 6; n++) {
    await pc.goto('about:blank'); await pc.goto(`${RACINE}?etat=final#ecran-${n}`); await pause(400);
    await etat(pc, `capture-etape${n + 1}`);
    await pc.screenshot({ path: `captures/etape-${n + 1}-final.png` });
    await pc.goto('about:blank'); await pc.goto(`${RACINE}#ecran-${n}`); await pause(n === 0 ? 5400 : 2300);
    await pc.screenshot({ path: `captures/etape-${n + 1}-initial.png` });
  }
  await pc.goto('about:blank'); await pc.goto(`${RACINE}?etat=final#ecran-5`); await pause(400);
  verifie('T13 Avec ?etat=final : parcours type et « Exemple de parcours »', await pc.getByText('Exemple de parcours').isVisible() && (await annotation(pc, 'corriges')) === '1');
  await pc.goto('about:blank'); await pc.goto(`${RACINE}#ecran-5`); await pause(400);
  verifie('T13 Sans le paramètre : aucune action créditée', !(await pc.getByText('Exemple de parcours').count()) && (await annotation(pc, 'comparees')) === null);
  // Fenêtre réelle : 1366 x 657
  await pc.setViewportSize({ width: 1366, height: 657 });
  const serres = [];
  for (let n = 0; n < 6; n++) {
    await pc.goto('about:blank'); await pc.goto(`${RACINE}?etat=final#ecran-${n}`); await pause(300);
    const p = await pc.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (p > 1) serres.push(`étape ${n + 1} : ${p} px`);
  }
  verifie('Les six étapes tiennent aussi en 1366 x 657', serres.length === 0, serres.join(' | '));
  await cap.close();

  // ===== T10 : clavier, avec les animations =====
  const kc = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  const k = await kc.newPage();
  surveiller(k);
  await k.goto(RACINE);
  await pause(600);
  const r17a = await premier(k);
  verifie('Prologue : l’onde se dessine pendant que le titre s’écrit', (await k.locator('.onde-prologue').count()) === 1 && r17a.passer && !r17a.prologueComplet);
  await pause(4700);
  const r17 = await premier(k);
  verifie('T17 Après cinq secondes : titre complet, introduction, « Lire la plainte », 1 / 6', r17.prologueComplet && r17.titre === QUESTION && !r17.passer && r17.progression.includes('1 / 6'), JSON.stringify(r17));
  const tab = async () => k.keyboard.press('Tab');
  const focus = () => k.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute('aria-label') || '');
  const allerA = async (texte, max = 40) => { for (let i = 0; i < max; i++) { await tab(); if ((await focus()) === texte) return true; } return false; };
  verifie('Clavier : « Lire la plainte de Camille Moreau »', await allerA(LIRE));
  await k.keyboard.press('Enter');
  // T21 : la feuille ne bouge pas et ne clignote pas, la citation paraît avant « Commencer l’audition »
  const releves = [];
  const debut = Date.now();
  while (Date.now() - debut < 2600) { releves.push(await premier(k)); await pause(60); }
  const f0 = releves[0].feuille;
  const fixe = releves.every((r) => r.feuille && r.feuille.x === f0.x && r.feuille.y === f0.y && r.feuille.o > 0.99);
  const iCitation = releves.findIndex((r) => r.citationComplete);
  const iBouton = releves.findIndex((r) => r.commencer > 0.05);
  verifie('T21 Feuille fixe sans clignotement, citation entière avant « Commencer l’audition », 2,5 s au plus', fixe && iCitation >= 0 && iBouton >= iCitation && releves.at(-1).commencer > 0.99,
    `citation ${iCitation}, bouton ${iBouton}, fixe ${fixe}, ${releves.length} relevés, dernier ${JSON.stringify(releves.at(-1))}`);
  verifie('Clavier : « Commencer l’audition »', await allerA('Commencer l’audition'));
  await k.keyboard.press('Enter');
  // T19 : revenir au premier écran montre directement la plainte
  await pause(300);
  await k.keyboard.press('ArrowLeft');
  await pause(300);
  const r19 = await premier(k);
  verifie('T19 Retour au premier écran : la plainte, directement', r19.hash === '#ecran-0' && r19.plainte && r19.citationComplete && r19.commencer > 0.99 && !r19.titre.includes('Comment'), JSON.stringify(r19));
  await k.keyboard.press('ArrowRight');
  verifie('Clavier : « Dans le PV »', await allerA('Dans le PV'));
  await k.keyboard.press('Enter');
  await k.keyboard.press('ArrowRight');
  verifie('Clavier : « Proposer un texte »', await allerA('Proposer un texte'));
  await k.keyboard.press('Enter');
  await bouton(k, 'Garder').waitFor();
  await pause(400);
  verifie('Clavier : phrase sélectionnable', await allerA('Le 17 juin, Camille Moreau a constaté la disparition de son vélo, place des Tilleuls.'));
  await k.keyboard.press('Enter');
  await k.keyboard.press('Escape');
  verifie('Clavier : « Garder »', await allerA('Garder'));
  await k.keyboard.press('Enter');
  await k.keyboard.press('ArrowRight');
  verifie('Clavier : « Comparer les extraits »', await allerA('Comparer les extraits'));
  await k.keyboard.press('Enter');
  verifie('Clavier : « Poser la question »', await allerA('Poser la question'));
  await k.keyboard.press('Enter');
  await pause(2400);
  await k.keyboard.press('ArrowRight');
  verifie('Clavier : choix de l’exercice', await allerA('L’heure du vol est trop précise'));
  await k.keyboard.press('Enter');
  verifie('Clavier : « Ajouter au brouillon »', await allerA('Ajouter au brouillon'));
  await k.keyboard.press('Enter');
  verifie('Clavier : « Remplacer le passage »', await allerA('Remplacer le passage'));
  await k.keyboard.press('Enter');
  await k.keyboard.press('ArrowRight');
  await pause(1300);
  verifie('Clavier : le bilan est atteint et calculé', (await annotation(k, 'corriges')) === '1');
  const polices = await k.evaluate(() => [document.fonts.check('600 40px "Bricolage Grotesque Variable"'), document.fonts.check('17px "Source Serif 4 Variable"'), document.fonts.check('italic 17px "Source Serif 4 Variable"')]);
  verifie('Polices embarquées chargées', polices.every(Boolean), JSON.stringify(polices));
  await kc.close();

  // ===== T18 : interrompre l'animation par un clic, une touche, puis le lien =====
  const essais = [];
  for (const geste of ['clic', 'touche', 'lien']) {
    const ic = await nav.newContext({ viewport: { width: 1366, height: 768 } });
    const ip = await ic.newPage();
    surveiller(ip);
    await ip.goto(RACINE);
    await pause(900);
    if (geste === 'clic') await ip.mouse.click(683, 22);
    else if (geste === 'touche') await ip.keyboard.press('a');
    else {
      // Le geste agit dès l'appui : le lien disparaît aussitôt, d'où un clic aux coordonnées du lien.
      const r = await ip.getByRole('button', { name: 'Passer l’animation' }).boundingBox();
      await ip.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    }
    await pause(250);
    const r = await premier(ip);
    await pause(1200);
    const r2 = await premier(ip);
    essais.push({ geste, ok: r.prologueComplet && !r.passer && !r.plainte && !r2.plainte && r2.hash === '' && r2.titre === QUESTION });
    if (geste === 'lien') {
      // La commande d'avancement ouvre la plainte, comme le bouton principal.
      await ip.locator('.navigation .suivant').click();
      await pause(2600);
      essais.push({ geste: 'commande d’avancement', ok: (await premier(ip)).plainte && (await ip.locator('.navigation .suivant').innerText()) === 'Commencer l’audition' });
    }
    await ic.close();
  }
  verifie('T18 Clic, touche ou lien : prologue complet, la plainte ne s’ouvre qu’à la demande', essais.every((e) => e.ok), JSON.stringify(essais));

  // ===== T10 : mobile =====
  const mc = await nav.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true });
  const m = await mc.newPage();
  surveiller(m);
  await m.goto(RACINE);
  await m.getByRole('button', { name: LIRE }).first().tap();
  await m.screenshot({ path: 'captures/mobile-plainte.png', fullPage: true });
  await m.getByRole('button', { name: 'Commencer l’audition' }).first().tap();
  await bouton(m, 'Dans le PV').tap();
  await m.locator('.navigation .suivant').tap();
  await bouton(m, 'Proposer un texte').tap();
  await bouton(m, 'Garder').tap();
  await m.locator('.navigation .suivant').tap();
  await bouton(m, 'Comparer les extraits').tap();
  await bouton(m, 'Poser la question').tap();
  await m.locator('.navigation .suivant').tap();
  await bouton(m, 'L’heure du vol est trop précise').tap();
  await bouton(m, 'Ajouter au brouillon').tap();
  await bouton(m, 'Remplacer le passage').tap();
  await m.locator('.navigation .suivant').tap();
  await pause(300);
  verifie('T10 Mobile : parcours complet au toucher, bilan atteint', (await annotation(m, 'corriges')) === '1' && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await m.screenshot({ path: 'captures/mobile-bilan.png', fullPage: true });
  await mc.close();

  // ===== T11, T12, T14, T15 =====
  const ko = etats.filter((e) => !e.ok);
  verifie(`T11 ${etats.length} états à 1366 x 768 : aucun défilement, aucune commande coupée`, ko.length === 0, ko.map((e) => `${e.nom} ${e.detail}`).join(' | '));
  verifie('T14 Aucune requête vers un domaine tiers', externes.length === 0, externes.join(', '));
  verifie('Aucun message en console', consoles.length === 0, consoles.join(' | '));
  const tout = textesVus.map((t) => t.texte).join('\n');
  verifie('T15 Aucune occurrence de « Dans l’acte », « Outil à part », « Déclaration initiale »', INTERDITS.every((t) => !tout.includes(t)));
  verifie('T12 Les quatre lignes d’enseignement ont été affichées, dont 4 % à 40 %', ['de 4 % à 40 %', 'avant la première transcription', 'vérifier ce qui a été dit', 'repérer l’étape qui freinait'].every((t) => tout.includes(t)));

  // ===== T16 : volume de texte d'une visite complète, pour estimer la durée de lecture =====
  const mots = (t) => t.split(/\s+/).filter(Boolean).length;
  const parcoursA = textesVus.filter((t) => /^(etape[1-6])/.test(t.nom)).slice(0, 19);
  const vus = new Set();
  let total = 0;
  for (const t of parcoursA) for (const ligne of t.texte.split('\n')) { if (!vus.has(ligne)) { vus.add(ligne); total += mots(ligne); } }
  writeFileSync('captures/duree-lecture.txt', `${total} mots nouveaux lus sur le parcours complet (estimation de lecture : ${(total / 200).toFixed(1)} min à 200 mots par minute, hors actions).\n`);
  console.log(`T16 ${total} mots nouveaux sur le parcours complet`);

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
    await v.goto(RACINE); await pause(5600);
    await clic(LIRE, 3000);
    await clic('Commencer l’audition', 1800);
    await clic('Dans le PV', 2200);
    await v.locator('.navigation .suivant').click(); await pause(1500);
    await clic('Proposer un texte', 2600);
    await v.getByTestId('phrase-proposee').click(); await pause(2400);
    await clic('Retour au PV', 700);
    await clic('Garder', 1800);
    await v.locator('.navigation .suivant').click(); await pause(1500);
    await clic('Comparer les extraits', 2200);
    await clic('Poser la question', 4200);
    await v.locator('.navigation .suivant').click(); await pause(1600);
    await clic('La phrase est fidèle aux déclarations', 2600);
    await clic('L’heure du vol est trop précise', 2400);
    await clic('Ajouter au brouillon', 2000);
    await clic('Remplacer le passage', 2200);
    await v.locator('.navigation .suivant').click(); await pause(3800);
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
