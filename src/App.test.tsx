import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { DECISIONS, ENSEIGNEMENTS, MESSAGE_RUPTURE, PREMIER_JET } from './contenu';
import * as contenu from './contenu';

const monter = (url = '/') => {
  window.history.replaceState(null, '', url);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const titre = () => screen.getByRole('heading', { level: 1 }).textContent;
const progression = () => screen.getByTestId('progression').textContent;

describe('navigation', () => {
  it('ouvre sur l’écran 0, qui dit de quoi il s’agit, qui parle et combien de temps cela prend', () => {
    monter();
    expect(titre()).toBe('Du compte rendu au procès-verbal');
    expect(screen.getByText('Simulation didactique · Données fictives')).toBeTruthy();
    expect(screen.getByText(/Theodo a construit MIrAI Compte Rendu/)).toBeTruthy();
    expect(screen.getByText('De 4 % à 40 % des 50 000 agents cibles l’utilisent chaque mois.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Commencer la visite (3 minutes)' })).toBeTruthy();
    expect(progression()).toContain('1 / 6');
    expect((screen.getByRole('button', { name: /Précédent/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('suit les ancres, les boutons et les flèches du clavier', async () => {
    const user = monter();
    await user.click(screen.getByRole('button', { name: 'Commencer la visite (3 minutes)' }));
    expect(window.location.hash).toBe('#ecran-1');
    expect(titre()).toBe(ENSEIGNEMENTS[0].titre);
    expect(document.activeElement?.id).toBe('titre-1');
    await user.keyboard('{ArrowRight}');
    expect(window.location.hash).toBe('#ecran-2');
    expect(progression()).toContain('3 / 6');
    await user.keyboard('{ArrowLeft}');
    expect(titre()).toBe(ENSEIGNEMENTS[0].titre);
    await user.click(screen.getByRole('button', { name: /Suivant/ }));
    await user.click(screen.getByRole('button', { name: /Précédent/ }));
    expect(window.location.hash).toBe('#ecran-1');
  });

  it.each([0, 1, 2, 3, 4, 5])('ouvre directement #ecran-%i', (n) => {
    monter(`/#ecran-${n}`);
    expect(screen.getByRole('heading', { level: 1 }).id).toBe(`titre-${n}`);
    expect(progression()).toContain(`${n + 1} / 6`);
  });

  it('les flèches n’agissent pas pendant une saisie', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    await user.keyboard('{ArrowLeft}');
    expect(window.location.hash).toBe('#ecran-2');
  });
});

describe('scènes', () => {
  it('écran 1 : la bascule fait passer de 3 ressaisies à 0', async () => {
    const user = monter('/#ecran-1');
    expect(screen.getByTestId('ressaisies').textContent).toBe('3');
    expect(screen.getByTestId('legende').textContent).toContain('Basculez entre les deux situations.');
    await user.click(screen.getByRole('button', { name: 'Dans l’acte' }));
    expect(screen.getByTestId('ressaisies').textContent).toBe('0');
    expect(screen.getAllByText('Repris du dossier')).toHaveLength(3);
    expect(screen.getByTestId('legende').textContent).toContain('À observer');
    expect(screen.getByRole('button', { name: /Suivant/ }).className).toContain('action');
    await user.click(screen.getByRole('button', { name: 'Outil à part' }));
    expect(screen.getByTestId('ressaisies').textContent).toBe('3');
  });

  it('écran 2 : premier jet surligné, puis garder, modifier ou écarter', async () => {
    const user = monter('/#ecran-2');
    expect(screen.getByText('Rubrique vide.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    expect(screen.getByTestId('texte-circonstances').textContent).toBe(PREMIER_JET);
    expect(screen.getByText('Heure des faits : à préciser.').tagName).toBe('MARK');
    expect(screen.getByText('Proposition, à relire')).toBeTruthy();
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Garder'));
    await waitFor(() => expect(screen.getByTestId('annonce').textContent).toContain('Premier jet proposé'));
    await user.click(screen.getByRole('button', { name: 'Écarter' }));
    expect(screen.getByText('Rubrique vide.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    await user.type(screen.getByRole('textbox', { name: 'Circonstances' }), ' Ajout.');
    await user.click(screen.getByRole('button', { name: 'Terminer la modification' }));
    expect(screen.getByText('Modifié et gardé par l’enquêteur')).toBeTruthy();
    expect(screen.getByTestId('texte-circonstances').textContent).toBe(`${PREMIER_JET} Ajout.`);
  });

  it('écran 2 : l’écriture progressive dure deux secondes au plus', async () => {
    (window as unknown as { __mouvementReduit: boolean }).__mouvementReduit = false;
    try {
      const user = monter('/#ecran-2');
      const t0 = Date.now();
      await user.click(screen.getByRole('button', { name: 'Proposer un premier jet' }));
      expect(screen.getByTestId('texte-circonstances').textContent!.length).toBeLessThan(PREMIER_JET.length);
      await screen.findByRole('button', { name: 'Garder' }, { timeout: 2500 });
      expect(Date.now() - t0).toBeLessThanOrEqual(2200);
    } finally {
      (window as unknown as { __mouvementReduit: boolean }).__mouvementReduit = true;
    }
  });

  it.each(['A1', 'A2', 'A1A2'] as const)('écran 3 : le choix %s met à jour la phrase et sa trace', async (c) => {
    const user = monter('/#ecran-3');
    expect(screen.getByText('Heure des faits : à préciser.')).toBeTruthy();
    expect(screen.queryByTestId('trace')).toBeNull();
    expect(screen.getByText('À relire et signer par l’enquêteur')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: DECISIONS[c].libelle }));
    expect(screen.getByTestId('phrase').textContent).toContain(DECISIONS[c].segment);
    expect(screen.getByTestId('trace').textContent).toBe(DECISIONS[c].trace);
    expect(screen.getByText('À relire et signer par l’enquêteur')).toBeTruthy();
    expect(screen.getByTestId('legende').textContent).toContain('La décision et sa source restent attachées à la phrase.');
  });

  it('écran 4 : la plus forte chute révèle la décision', async () => {
    const user = monter('/#ecran-4');
    expect(screen.getByText('Chiffres illustratifs')).toBeTruthy();
    expect(screen.getByTestId('rupture').hidden).toBe(true);
    await user.click(screen.getByRole('button', { name: '41 en moins, de 72 à 31' }));
    expect(screen.getByTestId('rupture').hidden).toBe(false);
    expect(screen.getByText(MESSAGE_RUPTURE)).toBeTruthy();
  });

  it('écran 5 : « Revoir la visite » remet tout à zéro', async () => {
    const user = monter('/#ecran-1');
    await user.click(screen.getByRole('button', { name: 'Dans l’acte' }));
    act(() => {
      window.location.hash = '#ecran-5';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(titre()).toBe('Trois minutes, quatre enseignements');
    ENSEIGNEMENTS.forEach((e) => expect(screen.getByText(e.titre)).toBeTruthy());
    expect(screen.getByText('Nos premières semaines à la Police nationale')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Revoir la visite' }));
    expect(window.location.hash).toBe('#ecran-0');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('ressaisies').textContent).toBe('3');
  });

  it('?etat=final affiche directement l’état final de chaque scène', () => {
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
    expect(screen.getByTestId('legende').textContent).toContain('À observer');
  });
});

describe('règles de rédaction', () => {
  const tousLesTextes = () => {
    const morceaux: string[] = [];
    for (let n = 0; n < 6; n++) {
      for (const q of ['', '?etat=final']) {
        const { unmount } = render(<></>);
        unmount();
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
  it('les chiffres autres que ceux de MCR sont marqués illustratifs', () => {
    monter('/#ecran-4');
    expect(screen.getByText('Chiffres illustratifs')).toBeTruthy();
  });
});
