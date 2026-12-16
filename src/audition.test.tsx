import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import * as donnees from './donnees';
import { ERREUR, ETAPE4, ETAPE5, ETAPE6, P1 } from './donnees';
import { reveler } from './secret';
import { appliquerAjout, bilan, consulter, parcoursType, planAjout, sessionInitiale, type Session } from './session';

const monter = (url = '/') => {
  window.history.replaceState(null, '', url);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const btn = (nom: string) => screen.getByRole('button', { name: nom });
const avancer = () => document.querySelector('.navigation .suivant') as HTMLButtonElement;
const legende = () => document.querySelector('.fondu-entrant [data-testid="legende"]')?.textContent ?? '';
const passages = () => document.querySelectorAll('[data-testid="passage"]').length;
const annotation = (cle: string) => document.querySelector(`[data-testid="annotation-${cle}"] strong`)?.textContent ?? null;
const A3 = () => reveler('A3');

describe('la session et le bilan', () => {
  it('le bilan ne crédite rien qui n’a pas eu lieu', () => {
    expect(bilan(sessionInitiale())).toEqual({ champs: 3, comparees: 0, precision: 0, sources: 0, corriges: 0 });
  });
  it('la plainte compte pour une seule source, même ouverte deux fois par D1 et A1', () => {
    let s = consulter(sessionInitiale(), ['plainte', 'A2']);
    s = consulter(s, ['plainte']);
    expect(bilan(s).sources).toBe(2);
  });
  it('après la question, la correction remplace la phrase type par le paragraphe complet', () => {
    const s: Session = { ...parcoursType(4), exo: { etat: 'apercu', choix: 'precise', texte: reveler('reformulation'), edite: false, edition: false } };
    const plan = planAjout(s);
    expect(plan.mode).toBe('remplacer');
    expect(plan.texte).toBe(reveler('paragraphe'));
    const apres = appliquerAjout(s, 'remplacer');
    expect(apres.passages).toHaveLength(1);
    expect(apres.passages[0].sources).toEqual(['D1', 'A3', 'A2']);
    expect(bilan(apres).corriges).toBe(1);
    expect(apres.avantAjout?.[0].texte).toBe(P1);
  });
  it('un texte modifié ou rédigé à la main est préservé : le visiteur choisit l’emplacement', () => {
    const s: Session = { ...sessionInitiale(), question: 'passee', passages: [{ id: 'x', texte: 'Mon texte.', sources: ['saisie'], modifie: false, correction: false }],
      exo: { etat: 'apercu', choix: 'precise', texte: ETAPE5.reformulationPassee, edite: false, edition: false } };
    expect(planAjout(s).mode).toBe('choisir');
    expect(appliquerAjout(s, 'avant').passages.map((p) => p.texte)).toEqual([ETAPE5.reformulationPassee, 'Mon texte.']);
  });
  it('le parcours type du mode capture est complet et signalé', () => {
    const s = parcoursType(6);
    expect(s.exemple).toBe(true);
    expect(bilan(s)).toEqual({ champs: 3, comparees: 2, precision: 1, sources: 0, corriges: 1 });
  });
  it('la réponse A3 n’apparaît en clair dans aucune donnée', () => {
    expect(JSON.stringify(donnees)).not.toContain('téléphoner');
    expect(JSON.stringify(donnees)).not.toContain('encore là');
    expect(A3()).toBe('À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là.');
  });
});

describe('le parcours, selon la grille de recette', () => {
  it('étape 1 : l’ouverture, puis la plainte, puis « Commencer l’audition »', async () => {
    const user = monter();
    // Sans animation possible, le prologue est complet dès l'ouverture, d'un seul titre.
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('De l’audition au procès-verbal');
    expect(document.title).toBe('1 / 6 · Une audition en trois minutes');
    expect(screen.getByTestId('progression').textContent).toContain('1 / 6');
    expect(document.querySelector('.numero')).toBeNull();
    const cas = screen.getByTestId('cas-pratique');
    expect([...cas.querySelectorAll('strong')].map((e) => e.textContent)).toEqual(['Camille Moreau', 'le vol de son vélo']);
    expect(cas.textContent).toContain('un personnage fictif qui a déposé plainte en ligne');
    expect(screen.queryByTestId('plainte')).toBeNull();
    expect(document.querySelector('.navigation .suivant')?.textContent).toBe('Découvrir le prototype');
    await user.click(screen.getAllByRole('button', { name: 'Découvrir le prototype' })[0]);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Vous recevez Camille Moreau en audition');
    expect(screen.getByTestId('plainte').getAttribute('aria-label')).toBe('« Vol de mon vélo vers 18 h 30. »');
    expect(window.location.hash).not.toBe('#ecran-1');
    await user.click(screen.getAllByRole('button', { name: 'Commencer l’audition' })[0]);
    expect(window.location.hash).toBe('#ecran-1');
  });

  it('T23 : bandeau permanent, fiche de l’étape 2 absente des deux états du premier écran', async () => {
    const user = monter();
    const mention = 'Ce site n’est pas un service de l’État.';
    const fiche = () => document.body.textContent?.includes('Informations de la plainte');
    expect(document.querySelector('.bandeau')?.textContent).toContain(mention);
    expect(fiche()).toBe(false);
    await user.click(screen.getAllByRole('button', { name: 'Découvrir le prototype' })[0]);
    expect(document.querySelector('.bandeau')?.textContent).toContain(mention);
    expect(fiche()).toBe(false);
    await user.click(screen.getAllByRole('button', { name: 'Commencer l’audition' })[0]);
    expect(fiche()).toBe(true);
    expect(document.querySelector('.bandeau')?.textContent).toContain(mention);
  });

  it('T19 et T22 : un retour au premier écran montre la plainte, recommencer montre le prologue, le mode capture la plainte', async () => {
    const user = monter('/#ecran-1');
    await user.click(btn('Étape précédente'));
    expect(window.location.hash).toBe('#ecran-0');
    expect(screen.getByTestId('plainte')).toBeTruthy();
    act(() => { window.location.hash = '#ecran-5'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    await user.click(btn('Recommencer la démonstration'));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('De l’audition au procès-verbal');
    expect(screen.queryByTestId('plainte')).toBeNull();
  });

  it('T22 : avec ?etat=final, le premier écran ouvre la plainte', () => {
    monter('/?etat=final#ecran-0');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Vous recevez Camille Moreau en audition');
    expect(screen.getByTestId('plainte')).toBeTruthy();
  });

  it('T1 : les allers-retours entre les vues ne multiplient pas les champs repris', async () => {
    const user = monter('/#ecran-1');
    expect(screen.getByTestId('compteur').textContent).toBe('3 champs à recopier');
    for (let k = 0; k < 3; k++) { await user.click(btn('Dans le PV')); await user.click(btn('Outil séparé')); }
    await user.click(btn('Dans le PV'));
    expect(screen.getByTestId('compteur').textContent).toBe('3 champs repris de la plainte');
    expect(document.querySelectorAll('.acte-entete .valeur')).toHaveLength(3);
    expect(legende()).toBe(donnees.ETAPE2.apres);
    expect(screen.getByTestId('enseignement').textContent).toContain('de 4 % à 40 %');
  });

  it('T2 : un texte écarté ne réapparaît jamais', async () => {
    const user = monter('/#ecran-2');
    await user.click(btn('Proposer un texte'));
    await user.click(btn('Écarter'));
    expect(legende()).toBe(donnees.ETAPE3.msgEcart);
    for (let k = 0; k < 3; k++) await user.click(avancer());
    expect(passages()).toBe(0);
    expect(legende()).toBe(ETAPE6.vide);
  });

  it('étape 3 : garder ajoute une seule fois, modifier garde les sources et la mention', async () => {
    const user = monter('/#ecran-2');
    await user.click(btn('Proposer un texte'));
    await user.click(btn('Modifier'));
    const champ = screen.getByRole('textbox', { name: 'Circonstances' });
    await user.clear(champ);
    await user.type(champ, 'Le 17 juin, la victime a constaté la disparition.');
    await user.click(btn('Garder mes modifications'));
    expect(passages()).toBe(1);
    expect(screen.getByText('Modifié par l’enquêteur')).toBeTruthy();
    expect(legende()).toContain(donnees.ETAPE3.msgModifs);
  });

  it('T3 : sans la question, A3 reste absente et la variante est utilisée', async () => {
    const user = monter('/#ecran-3');
    await user.click(btn('Comparer les extraits'));
    expect(screen.getByTestId('frise').className).not.toContain('apres');
    await user.click(btn('Continuer sans poser la question'));
    expect(legende()).toBe(ETAPE4.explicationPassee);
    expect(document.body.innerHTML).not.toContain('téléphoner');
    await user.click(avancer());
    await user.click(btn('L’heure du vol est trop précise'));
    expect(screen.getByTestId('reformulation').textContent).toBe(ETAPE5.reformulationPassee);
    expect(document.body.innerHTML).not.toContain('encore là');
  });

  it('T4 : poser la question, revenir et relire ne crée qu’une réponse', async () => {
    const user = monter('/#ecran-3');
    await user.click(btn('Comparer les extraits'));
    await user.click(btn('Poser la question'));
    expect(screen.getByTestId('source-A3').textContent).toContain('téléphoner');
    expect(screen.getByTestId('frise').className).toContain('apres');
    expect(avancer().textContent).toBe('Relire le passage proposé');
    await user.click(screen.getByRole('button', { name: 'Étape précédente' }));
    await user.click(avancer());
    await user.click(btn('Relire la réponse'));
    expect(document.querySelectorAll('[data-source="A3"]')).toHaveLength(1);
    await user.click(btn('Retour au PV'));
    expect(document.querySelectorAll('[data-source="A3"]')).toHaveLength(1);
    expect(screen.getByTestId('source-A1').textContent?.replace(/\s+/g, ' ')).toContain('Vol de mon vélo vers 18 h 30.');
  });

  it('T5 : jugée fidèle, la phrase inexacte reste hors du PV et l’extrait utile s’affiche', async () => {
    const user = monter('/#ecran-4');
    await user.click(btn('La phrase est fidèle aux déclarations'));
    expect(screen.getByTestId('retour').textContent).toBe(ETAPE5.retourPassee);
    expect(document.querySelector('.carte-exercice [data-source="A1"]')).toBeTruthy();
    expect(screen.getByTestId('brouillon').textContent).not.toContain(ERREUR);
  });

  it('T6 : corriger puis annuler rétablit le texte et le compteur', async () => {
    const user = monter('/#ecran-2');
    await user.click(btn('Proposer un texte'));
    await user.click(btn('Garder'));
    await user.click(avancer());
    await user.click(btn('Comparer les extraits'));
    await user.click(btn('Poser la question'));
    await user.click(avancer());
    await user.click(btn('L’heure du vol est trop précise'));
    await user.click(btn('Ajouter au brouillon'));
    expect(screen.getByTestId('apercu').textContent).toBe(reveler('paragraphe'));
    await user.click(btn('Remplacer le passage'));
    expect(screen.getByTestId('brouillon').textContent).toContain(reveler('paragraphe'));
    await user.click(btn('Annuler l’ajout'));
    expect(screen.getByTestId('brouillon').textContent).toContain(P1);
    expect(screen.getByTestId('brouillon').textContent).not.toContain('pour la dernière fois');
    await user.click(avancer());
    expect(annotation('corriges')).toBeNull();
  });

  it('T7 : changer d’éditeur ne change ni le texte, ni les repères, ni les compteurs', async () => {
    const user = monter('/?etat=final#ecran-5');
    const avant = [screen.getByTestId('brouillon').textContent, annotation('corriges')];
    await user.click(btn('Comprendre le fonctionnement'));
    await user.click(btn('XPN · Simulation'));
    await user.click(btn('Fermer'));
    expect(document.querySelector('.feuille.cadre-xpn')).toBeTruthy();
    expect([screen.getByTestId('brouillon').textContent, annotation('corriges')]).toEqual(avant);
  });

  it('T8 : bilan sans exercice, aucune action fictive', () => {
    monter('/#ecran-5');
    expect(annotation('champs')).toBe('3');
    expect(annotation('comparees')).toBeNull();
    expect(annotation('precision')).toBeNull();
    expect(annotation('corriges')).toBeNull();
    expect(screen.getByText(ETAPE6.aucuneAction)).toBeTruthy();
    expect(btn('Revenir à la rédaction')).toBeTruthy();
  });

  it('T9 : recommencer efface tout', async () => {
    const user = monter('/#ecran-3');
    await user.click(btn('Comparer les extraits'));
    await user.click(btn('Poser la question'));
    act(() => { window.location.hash = '#ecran-5'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    await user.click(btn('Recommencer la démonstration'));
    expect(window.location.hash).toBe('#ecran-0');
    act(() => { window.location.hash = '#ecran-3'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(document.querySelector('[data-source="A3"]')).toBeNull();
    expect(screen.queryByTestId('frise')).toBeNull();
  });

  it('T12 : les lignes d’enseignement apparaissent après l’action, le bilan les liste', async () => {
    const user = monter('/#ecran-3');
    expect(screen.queryByTestId('enseignement')).toBeNull();
    await user.click(btn('Comparer les extraits'));
    await user.click(btn('Continuer sans poser la question'));
    expect(screen.getByTestId('enseignement').textContent).toContain(donnees.ETAPE4.enseignement);
    act(() => { window.location.hash = '#ecran-5'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(document.querySelectorAll('.enseignements-liste li')).toHaveLength(4);
  });

  it('T13 : le mode capture montre un parcours type signalé', () => {
    monter('/?etat=final#ecran-5');
    expect(screen.getByText('Exemple de parcours')).toBeTruthy();
    expect(annotation('corriges')).toBe('1');
    expect(annotation('precision')).toBe('1');
  });

  it('le volet s’ouvre et rend le focus au lien qui l’a ouvert', async () => {
    const user = monter('/#ecran-1');
    const lien = btn('Ce que nous avons appris avec MCR');
    await user.click(lien);
    expect(screen.getByTestId('volet').textContent).toContain('Éviter les ressaisies');
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('volet')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(lien));
  });
});

describe('textes à l’écran', () => {
  const tousLesTextes = () => {
    const morceaux: string[] = [];
    for (let n = 0; n < 6; n++) {
      for (const q of ['', '?etat=final']) {
        window.history.replaceState(null, '', `/${q}#ecran-${n}`);
        const r = render(<App />);
        morceaux.push(r.container.textContent ?? '');
        r.unmount();
      }
    }
    return morceaux.join('\n');
  };
  it('T15 : aucune occurrence de « Dans l’acte », « Outil à part », « Déclaration initiale »', () => {
    const t = tousLesTextes();
    for (const mot of ['Dans l’acte', 'Outil à part', 'Déclaration initiale', 'l’acte']) expect(t).not.toContain(mot);
  });
  it('aucun tiret cadratin ni demi-cadratin, aucun texte en capitales', () => {
    expect(tousLesTextes() + JSON.stringify(donnees)).not.toMatch(/[—–]/);
    expect(tousLesTextes()).not.toMatch(/\b[A-ZÉÈ]{6,}\b/);
  });
});
