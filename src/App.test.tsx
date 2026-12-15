import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { ACCUEIL, CLOTURE, COMPARAISON, DECISIONS, ENSEIGNEMENTS, FEUILLE, HEURE_A_PRECISER, JET, MESURE, PREMIER_JET, VUES } from './contenu';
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
const annonce = () => screen.getByTestId('annonce').textContent;
const suivant = () => screen.getByRole('button', { name: 'Écran suivant' });

describe('éléments communs et navigation', () => {
  it('écran 1 sur 6 : cas pratique, accroche, présentation, graphique', () => {
    monter();
    expect(titre().getAttribute('aria-label')).toBe('Du compte rendu au procès-verbal');
    expect(screen.getByText('Cas pratique · Police nationale')).toBeTruthy();
    expect(screen.getByText('Dossier fictif. Ce site n’est pas un service de l’État.')).toBeTruthy();
    expect(screen.getByText('Une démonstration de Theodo')).toBeTruthy();
    expect(screen.getByText(ACCUEIL.accroche)).toBeTruthy();
    expect(screen.getByText(ACCUEIL.presentation)).toBeTruthy();
    expect(screen.getByText('Utilisation mensuelle de MIrAI Compte Rendu')).toBeTruthy();
    expect(screen.getByText('De 4 % à 40 %')).toBeTruthy();
    expect(screen.getByText(ACCUEIL.legende)).toBeTruthy();
    expect(screen.getByText('Une pastille représente 1 000 agents.')).toBeTruthy();
    expect(screen.getByRole('img', { name: ACCUEIL.description })).toBeTruthy();
    expect(document.querySelectorAll('.pastilles .remplie')).toHaveLength(20);
    expect(screen.getByRole('button', { name: 'Commencer la démonstration · 3 min' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Parcourir la démonstration' })).toBeTruthy();
    expect(progression()).toContain('Écran 1 sur 6');
    expect((screen.getByRole('button', { name: 'Écran précédent' }) as HTMLButtonElement).disabled).toBe(true);
    expect(document.title).toBe('1 / 6 · Du compte rendu au procès-verbal');
  });

  it('suit les ancres, les boutons et les flèches du clavier', async () => {
    const user = monter();
    await user.click(screen.getByRole('button', { name: ACCUEIL.bouton }));
    expect(window.location.hash).toBe('#ecran-1');
    expect(titre().getAttribute('aria-label')).toBe(`Enseignement 1 sur 4. ${ENSEIGNEMENTS[0].titre}`);
    expect(document.activeElement?.id).toBe('titre-1');
    await user.keyboard('{ArrowRight}');
    expect(window.location.hash).toBe('#ecran-2');
    expect(progression()).toContain('3 / 6');
    await user.keyboard('{ArrowLeft}');
    await user.click(suivant());
    await user.click(screen.getByRole('button', { name: 'Écran précédent' }));
    expect(window.location.hash).toBe('#ecran-1');
  });

  it.each([1, 2, 3, 4, 5])('ouvre directement #ecran-%i', (n) => {
    monter(`/#ecran-${n}`);
    expect(titre().id).toBe(`titre-${n}`);
    expect(progression()).toContain(`${n + 1} / 6`);
  });

  it('les blocs portent les nouveaux intitulés', () => {
    monter('/#ecran-4');
    expect(screen.getByText('Avec MIrAI Compte Rendu')).toBeTruthy();
    expect(screen.getByText('Pour la Police nationale')).toBeTruthy();
  });

  it('aucun préfixe devant les consignes', () => {
    monter('/#ecran-1');
    expect(legende().textContent).toBe(VUES.consigne);
  });

  it('les flèches n’agissent pas pendant une saisie', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un texte' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    await user.keyboard('{ArrowLeft}');
    expect(window.location.hash).toBe('#ecran-2');
  });
});

describe('écran 2 sur 6 : les deux vues', () => {
  it('alterne deux fois : compteur, aide visible, légende et annonce concordent', async () => {
    const user = monter('/#ecran-1');
    const compteur = () => screen.getByTestId('compteur').textContent;
    expect(compteur()).toBe('3 champs à recopier');
    expect(screen.getAllByText('À recopier')).toHaveLength(3);
    expect(legende().textContent).toBe(VUES.consigne);
    for (let k = 0; k < 2; k++) {
      await user.click(screen.getByRole('button', { name: 'Dans le PV' }));
      expect(compteur()).toBe('Aucun champ à recopier');
      expect(screen.getByText('Repris de la plainte')).toBeTruthy();
      expect(screen.queryByText('À recopier')).toBeNull();
      expect(legende().textContent).toBe(VUES.resultatPv);
      await waitFor(() => expect(annonce()).toBe(VUES.resultatPv));
      await user.click(screen.getByRole('button', { name: 'Outil séparé' }));
      expect(compteur()).toBe('3 champs à recopier');
      expect(screen.getAllByText('À recopier')).toHaveLength(3);
      expect(legende().textContent).toBe(VUES.resultatSepare);
      await waitFor(() => expect(annonce()).toBe(VUES.resultatSepare));
    }
    expect(screen.getByRole('group', { name: 'Emplacement de l’assistant' })).toBeTruthy();
    expect(screen.getByText('Informations de la plainte')).toBeTruthy();
  });

  it('la feuille porte ses textes communs', () => {
    monter('/#ecran-1');
    expect(screen.getByLabelText(FEUILLE.nomAccessible)).toBeTruthy();
    expect(screen.getByText('Circonstances à compléter')).toBeTruthy();
    expect(screen.getByText('Brouillon à relire avant signature')).toBeTruthy();
    expect(screen.getByText('Signature de l’enquêteur')).toBeTruthy();
  });
});

describe('écran 3 sur 6 : la proposition', () => {
  it('propose, garde, modifie, écarte, avec les bonnes légendes et annonces', async () => {
    const user = monter('/#ecran-2');
    expect(legende().textContent).toBe(JET.consigne);
    await user.click(screen.getByRole('button', { name: 'Proposer un texte' }));
    expect(screen.getByTestId('texte-circonstances').textContent).toBe(PREMIER_JET);
    expect(document.querySelector('.surligne')?.textContent).toBe(HEURE_A_PRECISER);
    expect(screen.getByText('Texte proposé · À relire')).toBeTruthy();
    expect(document.querySelector('.chrono')?.textContent).toMatch(/^Affiché en \d,\d s$/);
    expect(legende().textContent).toBe(JET.apresAffichage);
    await waitFor(() => expect(annonce()).toBe(`Proposition à relire. ${PREMIER_JET}`));
    await user.click(screen.getByRole('button', { name: 'Garder' }));
    expect(screen.getByText('Texte conservé')).toBeTruthy();
    expect(legende().textContent).toBe(JET.apresGarde);
    await waitFor(() => expect(annonce()).toBe('Le passage est conservé dans le brouillon.'));
  });

  it('écarter vide la rubrique, puis l’écran suivant repart du brouillon d’exemple', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un texte' }));
    await user.click(screen.getByRole('button', { name: 'Écarter' }));
    expect(screen.getByRole('button', { name: 'Proposer un texte' })).toBeTruthy();
    expect(legende().textContent).toBe(JET.apresEcart);
    await waitFor(() => expect(annonce()).toBe('Proposition écartée. La rubrique « Circonstances » est vide.'));
    expect(suivant().className).toContain('bouton-primaire');
    await user.click(suivant());
    expect(screen.getByTestId('phrase').textContent).toBe(PREMIER_JET);
    await waitFor(() => expect(annonce()).toBe(COMPARAISON.repartir));
  });

  it('les modifications sont conservées et reprises à l’étape suivante', async () => {
    const user = monter('/#ecran-2');
    await user.click(screen.getByRole('button', { name: 'Proposer un texte' }));
    await user.click(screen.getByRole('button', { name: 'Modifier' }));
    expect(screen.getByText('Modification en cours')).toBeTruthy();
    const zone = screen.getByRole('textbox', { name: 'Circonstances' }) as HTMLTextAreaElement;
    await user.click(zone);
    zone.setSelectionRange(0, 0);
    await user.keyboard('Audition. ');
    await user.click(screen.getByRole('button', { name: 'Garder mes modifications' }));
    expect(screen.getByText('Texte conservé')).toBeTruthy();
    await waitFor(() => expect(annonce()).toBe('Vos modifications figurent dans le brouillon.'));
    await user.click(suivant());
    expect(screen.getByTestId('phrase').textContent).toBe(`Audition. ${PREMIER_JET}`);
  });
});

describe('écran 4 sur 6 : quelle heure inscrire', () => {
  it('avant toute sélection : l’heure reste à préciser', () => {
    monter('/#ecran-3');
    expect(screen.getByTestId('phrase').textContent).toBe(PREMIER_JET);
    expect(screen.getByText('Que dit Camille Moreau ?')).toBeTruthy();
    expect(screen.getByText('Sélectionnez les propos à reprendre dans le PV.')).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Quelles informations souhaitez-vous consigner ?' })).toBeTruthy();
    expect(legende().textContent).toBe(COMPARAISON.consigne);
    expect(screen.queryByTestId('trace')).toBeNull();
  });

  it.each(['A1', 'A2', 'A1A2'] as const)('le choix %s remplace la phrase sur l’heure, sans « Heure des faits »', async (c) => {
    const user = monter('/#ecran-3');
    await user.click(screen.getByRole('button', { name: DECISIONS[c].libelle }));
    const phrase = screen.getByTestId('phrase').textContent;
    expect(phrase).toBe(`Le 17 juin, Camille Moreau a constaté la disparition de son vélo, place des Tilleuls. ${DECISIONS[c].segment}`);
    expect(phrase).not.toContain('Heure des faits');
    expect(screen.getByTestId('trace').textContent).toBe(DECISIONS[c].trace);
    expect(legende().textContent).toBe(DECISIONS[c].explication);
    await waitFor(() => expect(annonce()).toBe(`Passage mis à jour. ${DECISIONS[c].segment} ${DECISIONS[c].trace}`));
    // Chaque horaire du PV est surligné
    const marques = [...screen.getByTestId('phrase').querySelectorAll('mark')].map((m) => m.textContent);
    expect(marques).toEqual(c === 'A1' ? ['18 h 30'] : c === 'A2' ? ['19 h'] : ['18 h 30', '19 h']);
    if (c !== 'A2') expect(phrase).toContain('vers 18 h 30');
  });

  it('les citations d’origine restent inchangées', () => {
    monter('/#ecran-3');
    const sources = document.querySelector('.sources') as HTMLElement;
    expect(sources.textContent).toContain('« Vol de mon vélo vers 18 h 30. »');
    expect(sources.textContent).toContain('« Je suis sortie du travail à 19 h, le vélo n’était plus là. »');
  });

  it('un aperçu en transparence au survol, sans rien écrire', async () => {
    const user = monter('/#ecran-3');
    await user.hover(screen.getByRole('button', { name: DECISIONS.A2.libelle }));
    expect(screen.getByTestId('phrase').querySelector('.apercu')?.textContent).toBe(DECISIONS.A2.segment);
    expect(screen.queryByTestId('trace')).toBeNull();
  });
});

describe('écran 5 sur 6 : la mesure', () => {
  it('exemple fictif, écarts, zone et explication', async () => {
    const user = monter('/#ecran-4');
    expect(screen.getByText('Exemple fictif')).toBeTruthy();
    expect(screen.getByText('Chaque feuille représente un enquêteur.')).toBeTruthy();
    expect(screen.getByText(MESURE.description)).toBeTruthy();
    const etapes = document.querySelector('.etapes ol')!.textContent;
    for (const t of ['100 ont accès à l’assistant', '28 de moins', '72 l’ont ouvert', '41 de moins', '31 ont gardé au moins une proposition', '7 de moins', '24 l’utilisent chaque semaine']) {
      expect(etapes).toContain(t);
    }
    expect(document.querySelectorAll('.cellule.perdue')).toHaveLength(41);
    expect(legende().textContent).toBe(MESURE.consigne);
    await user.click(screen.getByRole('button', { name: MESURE.zone }));
    expect(screen.getByTestId('rupture').textContent).toBe(MESURE.explication);
    expect(legende().textContent).toBe(MESURE.apres);
  });
});

describe('écran 6 sur 6 : conclusion', () => {
  it('reprend le texte et les sources choisis à l’écran 4', async () => {
    const user = monter('/#ecran-3');
    await user.click(screen.getByRole('button', { name: DECISIONS.A2.libelle }));
    act(() => {
      window.location.hash = '#ecran-5';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(titre().textContent).toBe('Du brouillon à la signature');
    expect(screen.getByTestId('phrase').textContent).toContain(DECISIONS.A2.segment);
    expect(screen.getByTestId('trace').textContent).toBe('Source A2 · Audition');
    CLOTURE.points.forEach((p) => expect(screen.getByText(p)).toBeTruthy());
    expect(legende().textContent).toBe(CLOTURE.sousPv);
    await user.click(screen.getByRole('button', { name: 'Recommencer la démonstration' }));
    expect(window.location.hash).toBe('#ecran-0');
  });

  it('sans choix à l’écran 4 : « L’heure du vol reste à préciser. », sans décision attribuée', () => {
    monter('/#ecran-5');
    expect(screen.getByTestId('phrase').textContent).toBe(PREMIER_JET);
    expect(screen.queryByTestId('trace')).toBeNull();
    const pv = screen.getByLabelText(FEUILLE.nomAccessible);
    expect(within(pv).getByText('Signature de l’enquêteur')).toBeTruthy();
  });

  it('?etat=final affiche les trois sources choisies', () => {
    monter('/?etat=final#ecran-5');
    expect(screen.getByTestId('trace').textContent).toBe('Sources A1 et A2');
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
  it('aucun préfixe « À faire » ou « À observer », ni « Heure des faits »', () => {
    const t = tousLesTextes();
    expect(t).not.toMatch(/À faire|À observer|Heure des faits/);
  });
  it('aucun vocabulaire d’outil ni anglicisme interdit', () => {
    const t = tousLesTextes().toLowerCase();
    for (const mot of ['activer', 'activez', 'rapprocher', 'plugin', 'sprint', 'backlog', 'onboarding', 'aarri', 'dsfr', 'marianne', 'refus']) {
      expect(t).not.toContain(mot);
    }
  });
});
