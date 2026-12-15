import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { DECISIONS, ENSEIGNEMENTS, HEURE_A_PRECISER, MESSAGE_RUPTURE, PREMIER_JET } from './contenu';
import * as contenu from './contenu';

const monter = (url = '/') => {
  window.history.replaceState(null, '', url);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const titre = () => screen.getByRole('heading', { level: 1 });
const legende = () => document.querySelector('.fondu-entrant [data-testid="legende"]') as HTMLElement;
const progression = () => screen.getByTestId('progression').textContent;

describe('navigation', () => {
  it('l’écran 0 dit de quoi il s’agit, qui parle et combien de temps cela prend', () => {
    monter();
    expect(titre().getAttribute('aria-label')).toBe('Du compte rendu au procès-verbal');
    expect(screen.getByText('Simulation didactique · Données fictives')).toBeTruthy();
    expect(screen.getByText('Une visite proposée par Theodo')).toBeTruthy();
    expect(screen.getByText(/Theodo a construit MIrAI Compte Rendu/)).toBeTruthy();
    expect(screen.getByText('De 4 % à 40 % des 50 000 agents cibles l’utilisent chaque mois.')).toBeTruthy();
    expect(document.querySelectorAll('.pastilles .remplie')).toHaveLength(20);
    expect(screen.getByRole('button', { name: 'Commencer la visite (3 minutes)' })).toBeTruthy();
    expect(progression()).toContain('1 / 6');
    expect((screen.getByRole('button', { name: 'Précédent' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('suit les ancres, les boutons et les flèches du clavier', async () => {
    const user = monter();
    await user.click(screen.getByRole('button', { name: 'Commencer la visite (3 minutes)' }));
    expect(window.location.hash).toBe('#ecran-1');
    expect(titre().textContent).toContain(ENSEIGNEMENTS[0].titre);
    expect(document.activeElement?.id).toBe('titre-1');
    await user.keyboard('{ArrowRight}');
    expect(window.location.hash).toBe('#ecran-2');
    expect(progression()).toContain('3 / 6');
    await user.keyboard('{ArrowLeft}');
    expect(titre().textContent).toContain(ENSEIGNEMENTS[0].titre);
    await user.click(screen.getByRole('button', { name: 'Suivant' }));
    await user.click(screen.getByRole('button', { name: 'Précédent' }));
    expect(window.location.hash).toBe('#ecran-1');
  });

  it.each([1, 2, 3, 4, 5])('ouvre directement #ecran-%i', (n) => {
    monter(`/#ecran-${n}`);
    expect(titre().id).toBe(`titre-${n}`);
    expect(progression()).toContain(`${n + 1} / 6`);
  });

  it('Suivant reste cliquable avant l’action et passe en accent après', async () => {
    const user = monter('/#ecran-1');
    const suivant = () => screen.getByRole('button', { name: 'Suivant' });
    expect(suivant().className).toContain('bouton-secondaire');
    expect((suivant() as HTMLButtonElement).disabled).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Dans l’acte' }));
    expect(suivant().className).toContain('bouton-primaire');
  });

  it('les flèches n’agissent pas pendant une saisie', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    await user.keyboard('{ArrowLeft}');
    expect(window.location.hash).toBe('#ecran-2');
  });
});

describe('la feuille, écran par écran', () => {
  it('écran 1 : trois ressaisies dans l’outil à part, aucune dans l’acte', async () => {
    const user = monter('/#ecran-1');
    await waitFor(() => expect(screen.getByTestId('ressaisies').textContent).toBe('3'));
    expect(legende().textContent).toContain('Basculez entre les deux situations.');
    await user.click(screen.getByRole('button', { name: 'Dans l’acte' }));
    expect(screen.getByTestId('ressaisies').textContent).toBe('0');
    expect(screen.getByText('Repris du dossier')).toBeTruthy();
    expect(legende().textContent).toContain('À observer');
    await user.click(screen.getByRole('button', { name: 'Outil à part' }));
    expect(screen.getByTestId('ressaisies').textContent).toBe('3');
  });

  it('écran 2 : premier jet, puis garder, modifier ou écarter', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    expect(screen.getByTestId('texte-circonstances').textContent).toBe(PREMIER_JET);
    expect(screen.getByText('Proposition, à relire')).toBeTruthy();
    expect(document.querySelector('.surligne')?.textContent).toBe(HEURE_A_PRECISER);
    await waitFor(() => expect(screen.getByTestId('annonce').textContent).toContain('Premier jet proposé'));
    await user.click(screen.getByRole('button', { name: 'Écarter' }));
    expect(screen.getByRole('button', { name: 'Proposer un premier jet' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    await user.type(screen.getByRole('textbox', { name: 'Circonstances' }), ' Ajout.');
    await user.click(screen.getByRole('button', { name: 'Terminer la modification' }));
    expect(screen.getByText('Modifié et gardé par l’enquêteur')).toBeTruthy();
    expect(screen.getByTestId('texte-circonstances').textContent).toBe(`${PREMIER_JET} Ajout.`);
  });

  it.each(['A1', 'A2', 'A1A2'] as const)('écran 3 : le choix %s met à jour la phrase et sa trace', async (c) => {
    const user = monter('/#ecran-3');
    expect(screen.getByTestId('phrase').textContent).toContain(HEURE_A_PRECISER);
    expect(screen.queryByTestId('trace')).toBeNull();
    expect(screen.getByText('À relire et signer par l’enquêteur')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: DECISIONS[c].libelle }));
    expect(screen.getByTestId('phrase').textContent).toContain(DECISIONS[c].segment);
    expect(screen.getByTestId('trace').textContent).toBe(DECISIONS[c].trace);
    expect(screen.getByText('À relire et signer par l’enquêteur')).toBeTruthy();
    expect(screen.getByText('Signature de l’enquêteur')).toBeTruthy();
  });

  it('écran 3 : un aperçu en transparence au survol, sans rien écrire', async () => {
    const user = monter('/#ecran-3');
    await user.hover(screen.getByRole('button', { name: DECISIONS.A2.libelle }));
    expect(screen.getByTestId('phrase').querySelector('.apercu')?.textContent).toBe(DECISIONS.A2.segment);
    expect(screen.queryByTestId('trace')).toBeNull();
    await user.unhover(screen.getByRole('button', { name: DECISIONS.A2.libelle }));
    expect(screen.getByTestId('phrase').textContent).toContain(HEURE_A_PRECISER);
  });

  it('écran 4 : la zone perdue révèle la décision', async () => {
    const user = monter('/#ecran-4');
    expect(screen.getByText('Chiffres illustratifs')).toBeTruthy();
    expect(document.querySelectorAll('.cellule')).toHaveLength(100);
    expect(document.querySelectorAll('.cellule.perdue')).toHaveLength(41);
    expect(document.querySelectorAll('.cellule.eteinte')).toHaveLength(35);
    expect(screen.getByTestId('rupture').hidden).toBe(true);
    await user.click(screen.getByRole('button', { name: /41 enquêteurs perdus/ }));
    expect(screen.getByTestId('rupture').hidden).toBe(false);
    expect(screen.getByTestId('rupture').textContent).toBe(MESSAGE_RUPTURE);
  });

  it('écran 5 : la feuille complète, annotée des quatre enseignements, signature vide', async () => {
    const user = monter('/#ecran-1');
    await user.click(screen.getByRole('button', { name: 'Dans l’acte' }));
    act(() => {
      window.location.hash = '#ecran-5';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(titre().textContent).toBe('Trois minutes, quatre enseignements');
    const annotations = document.querySelector('.annotations') as HTMLElement;
    ENSEIGNEMENTS.forEach((e) => expect(within(annotations).getByText(e.titre)).toBeTruthy());
    expect(screen.getByTestId('trace').textContent).toBe(DECISIONS.A1A2.trace);
    expect(screen.getByText('Nos premières semaines à la Police nationale')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Revoir la visite' }));
    expect(window.location.hash).toBe('#ecran-0');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Dans l’acte' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('?etat=final affiche directement l’état final', () => {
    monter('/?etat=final#ecran-1');
    expect(screen.getByTestId('ressaisies').textContent).toBe('0');
  });
  it.each([
    [2, () => expect(screen.getByText('Proposition, à relire')).toBeTruthy()],
    [3, () => expect(screen.getByTestId('trace').textContent).toBe(DECISIONS.A1A2.trace)],
    [4, () => expect(screen.getByTestId('rupture').hidden).toBe(false)],
  ])('?etat=final, écran %i', (n, verifier) => {
    monter(`/?etat=final#ecran-${n}`);
    verifier();
    expect(legende().textContent).toContain('À observer');
  });
});

describe('règles de rédaction', () => {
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
    return morceaux.join('\n') + '\n' + JSON.stringify(contenu);
  };
  it('aucun tiret cadratin ni demi-cadratin', () => {
    expect(tousLesTextes()).not.toMatch(/[—–]/);
  });
  it('aucun vocabulaire d’outil ni anglicisme interdit', () => {
    const t = tousLesTextes().toLowerCase();
    for (const mot of ['activer', 'activez', 'rapprocher', 'plugin', 'sprint', 'backlog', 'onboarding', 'aarri', 'dsfr', 'marianne']) {
      expect(t).not.toContain(mot);
    }
    expect(t).not.toMatch(/\bpoints? (à|restant)/);
  });
});
