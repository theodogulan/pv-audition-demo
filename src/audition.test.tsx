import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import * as donnees from './donnees';
import { ECRAN0, ECRAN1, ECRAN2, ECRAN3, ECRAN4, ECRAN5 } from './donnees';
import { reveler } from './secret';
import { atteignable, inserer, parcoursType, proposition, sessionInitiale } from './session';

const monter = (url = '/') => {
  window.history.replaceState(null, '', url);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const btn = (nom: string) => screen.getByRole('button', { name: nom });
const titre = () => screen.getByRole('heading', { level: 1 }).textContent?.replace(/ /g, ' ');
const aller = (n: number) => act(() => { window.location.hash = `#ecran-${n}`; window.dispatchEvent(new HashChangeEvent('hashchange')); });
const passageInsere = () => document.querySelectorAll('[data-testid="passage-insere"]');
const sansInsecables = (t: string | null | undefined) => (t ?? '').replace(/ /g, ' ');

/** Les six clics principaux, dans l'ordre. */
const ACTIONS = [ECRAN0.action, ECRAN1.action, ECRAN2.action, ECRAN3.action, ECRAN4.action, ECRAN4.action2];

describe('la session', () => {
  it('chaque écran exige l’action du précédent', () => {
    const s = sessionInitiale();
    expect(atteignable(s)).toBe(0);
    expect(atteignable({ ...s, dossier: true })).toBe(1);
    expect(atteignable({ ...s, dossier: true, compare: true, question: true, brouillon: true })).toBe(4);
    expect(atteignable(parcoursType(5))).toBe(5);
  });
  it('une saisie vide ne s’insère pas, une nouvelle insertion remplace la précédente', () => {
    const s = { ...parcoursType(4), texte: '   ' };
    expect(inserer(s).insere).toBeNull();
    const a = inserer({ ...s, texte: 'Premier texte.' });
    const b = inserer({ ...a, texte: 'Second texte.' });
    expect(b.insere).toBe('Second texte.');
  });
  it('la proposition conserve les deux horaires sans présenter d’heure comme celle du vol', () => {
    const p = proposition();
    expect(p).toContain('vu son vélo pour la dernière fois le 17 juin à 18 h 30');
    expect(p).toContain('À 19 h');
    expect(p).not.toMatch(/vol(é)? (a eu lieu )?à 18 h 30/);
    expect(p.startsWith('Le 17 juin')).toBe(false);
  });
  it('les textes qui révèlent la réponse ne figurent pas en clair dans les données', () => {
    const tout = JSON.stringify(donnees);
    for (const mot of ['encore là', 'téléphoner', 'voyait encore', 'pour la dernière fois le']) expect(tout).not.toContain(mot);
  });
});

describe('le parcours', () => {
  it('Recette 1 : les six boutons principaux produisent un passage dans le PV', async () => {
    const user = monter('/');
    expect(titre()).toBe('De l’audition au procès-verbal');
    expect(screen.queryByRole('button', { name: /Étape suivante|Suivant/ })).toBeNull();
    for (const a of ACTIONS) await user.click(btn(a));
    expect(window.location.hash).toBe('#ecran-5');
    expect(passageInsere()).toHaveLength(1);
    expect(sansInsecables(passageInsere()[0].textContent)).toBe(proposition());
    expect(screen.getByTestId('contributions').textContent).toContain(ECRAN5.vous[1]);
  });

  it('Recette 2 : la réponse complémentaire est absente avant la question, volets compris', async () => {
    const user = monter('/');
    const absente = () => {
      const t = document.body.innerHTML;
      for (const mot of ['encore là', 'téléphoner']) expect(t).not.toContain(mot);
    };
    absente();
    await user.click(btn(ECRAN0.action));
    await user.click(btn(ECRAN1.action));
    absente();
    await user.click(btn('Comprendre le fonctionnement'));
    absente();
    await user.click(btn('Fermer'));
    await user.click(btn('Le lien avec MIrAI Compte Rendu'));
    absente();
    await user.click(btn('Fermer'));
    expect(screen.getByTestId('question-suggeree').textContent).toContain(ECRAN2.question);
    await user.click(btn(ECRAN2.action));
    expect(titre()).toBe(ECRAN3.titre);
    expect(sansInsecables(screen.getByTestId('source-A3').textContent)).toBe(`« ${reveler('A3')} »`);
    const constat = sansInsecables(screen.getByTestId('constat').textContent);
    expect(constat).toContain('18 h 30Le vélo était encore là.');
    expect(constat).toContain('19 hLe vélo avait disparu.');
    expect(constat).toContain('L’heure exacte du vol reste inconnue.');
    // La plainte reste accessible, sans être modifiée.
    expect(document.querySelector('[data-source="A1"]')).toBeNull();
    await user.click(btn(ECRAN3.relirePlainte));
    expect(screen.getByTestId('source-A1').textContent).toContain('Vol de mon vélo vers');
  });

  it('Recette 3 : la comparaison conserve « vers » et donne le sens des deux horaires', async () => {
    const user = monter('/');
    await user.click(btn(ECRAN0.action));
    await user.click(btn(ECRAN1.action));
    const col = sansInsecables(screen.getByTestId('colonne').textContent);
    expect(col).toContain('vers 18 h 30');
    expect(col).toContain('Heure estimée du vol');
    expect(col).toContain('Heure du constat');
    expect(col).not.toContain('« vers 18 h 30 » :');
    // Une seule question, adressée à Camille, et le bouton dans son prolongement.
    expect(col.match(/vu votre vélo pour la dernière fois/g)).toHaveLength(1);
    expect(screen.getByTestId('colonne').querySelector('button')?.textContent).toBe(ECRAN2.action);
  });

  it('Recette 4 : un accès direct ramène à la première action manquante', async () => {
    const user = monter('/#ecran-5');
    expect(window.location.hash).toBe('#ecran-0');
    expect(titre()).toBe('De l’audition au procès-verbal');
    await user.click(btn(ECRAN0.action));
    aller(4);
    expect(window.location.hash).toBe('#ecran-1');
    expect(titre()).toBe(ECRAN1.titre);
  });

  it('Recette 5 : la saisie est conservée lors des retours, une saisie vide bloque l’ajout', async () => {
    const user = monter('/');
    for (const a of ACTIONS.slice(0, 5)) await user.click(btn(a));
    await user.click(btn(ECRAN4.modifier));
    const champ = screen.getByTestId('champ-passage') as HTMLTextAreaElement;
    await user.clear(champ);
    expect((btn(ECRAN4.action2) as HTMLButtonElement).disabled).toBe(true);
    expect(document.querySelector('[data-testid="legende"]')?.textContent).toBe(ECRAN4.vide);
    await user.type(champ, 'Ma version du passage.');
    await user.click(btn('Revenir à l’étape précédente'));
    await user.click(btn(ECRAN3.action));
    expect((screen.getByTestId('champ-passage') as HTMLTextAreaElement).value).toBe('Ma version du passage.');
    expect(screen.getAllByTestId(/^source-/).length).toBe(3);
    await user.click(btn(ECRAN4.reprendre));
    expect((screen.getByTestId('champ-passage') as HTMLTextAreaElement).value).toBe(proposition());
    await user.clear(screen.getByTestId('champ-passage'));
    await user.type(screen.getByTestId('champ-passage'), 'Ma version du passage.');
    await user.click(btn(ECRAN4.action2));
    expect(passageInsere()[0].textContent).toBe('Ma version du passage.');
    expect(screen.getByTestId('contributions').textContent).toContain(ECRAN5.vousPropre[1]);
    expect(screen.getByText(ECRAN4.modifie)).toBeTruthy();
  });

  it('Recette 6 : revenir au passage puis l’insérer à nouveau laisse un seul passage', async () => {
    const user = monter('/');
    for (const a of ACTIONS) await user.click(btn(a));
    await user.click(btn(ECRAN5.relire));
    expect(screen.getAllByTestId(/^source-/).map((e) => e.getAttribute('data-source'))).toEqual(['A1', 'A2', 'A3']);
    expect(passageInsere()).toHaveLength(1);
    await user.click(btn(ECRAN5.retourBilan));
    await user.click(btn(ECRAN5.revenir));
    expect(window.location.hash).toBe('#ecran-4');
    await user.click(btn(ECRAN4.action2));
    expect(passageInsere()).toHaveLength(1);
  });

  it('Recette 7 : recommencer efface la réponse, les saisies et les choix', async () => {
    const user = monter('/');
    for (const a of ACTIONS) await user.click(btn(a));
    await user.click(btn(ECRAN5.recommencer));
    await new Promise((r) => setTimeout(r, 120));
    expect(screen.getByTestId('annonce').textContent).toBe('');
    expect(window.location.hash).toBe('#ecran-0');
    aller(5);
    expect(window.location.hash).toBe('#ecran-0');
    expect(document.body.innerHTML).not.toContain('encore là');
  });

  it('le volet rend le focus au lien qui l’a ouvert, la comparaison des modes y reste facultative', async () => {
    const user = monter('/');
    const lien = btn('Comprendre le fonctionnement');
    await user.click(lien);
    expect(screen.getByTestId('volet').textContent).toContain('Aucun logiciel du ministère n’est connecté.');
    expect(screen.getByTestId('mini-champs').textContent).toContain('À ressaisir');
    await user.click(btn('Remplissage automatique'));
    expect(screen.getByTestId('mini-champs').textContent).toContain('Camille Moreau, victime');
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('volet')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(lien));
  });

  it('bilan : le volet « Pendant et après l’audition » remplace le protocole de mesure', async () => {
    const user = monter('/?etat=final#ecran-5');
    await user.click(btn('Quels bénéfices pour le policier et la victime ?'));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Pendant et après l’audition');
    expect(screen.getByTestId('benefices').querySelectorAll('p')).toHaveLength(2);
    expect(screen.getByTestId('volet').textContent).not.toContain('Chronométrer');
    await user.click(btn('Fermer'));
    expect(screen.queryByTestId('volet')).toBeNull();
  });

  it('le mode capture montre un parcours type signalé', () => {
    monter('/?etat=final#ecran-5');
    expect(screen.getByText(ECRAN5.exemple)).toBeTruthy();
    expect(passageInsere()).toHaveLength(1);
  });
});

describe('textes à l’écran', () => {
  const tousLesTextes = () => {
    const morceaux: string[] = [];
    for (let n = 0; n < 6; n++) {
      window.history.replaceState(null, '', `/?etat=final#ecran-${n}`);
      const r = render(<App />);
      morceaux.push(r.container.textContent ?? '');
      r.unmount();
    }
    return morceaux.join('\n');
  };
  it('aucun tiret cadratin ni demi-cadratin, aucun texte en capitales, aucun « Étape suivante »', () => {
    const t = tousLesTextes();
    expect(t + JSON.stringify(donnees)).not.toMatch(/[—–]/);
    expect(t).not.toMatch(/\b[A-ZÉÈ]{6,}\b/);
    expect(t).not.toContain('Étape suivante');
  });
});
