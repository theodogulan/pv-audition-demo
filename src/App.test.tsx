import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { Exercice } from './exercise/exercice';
import { NOTE_INITIALE } from './data/fixtures';
import { creerSim } from './test/aides';

const REFORMULATION_HEURE =
  'Je déclare avoir attaché mon vélo à 17 h 45. À 18 h 30, je constate sa disparition. J’ignore l’heure du vol.';
const REFORMULATION_MONTANTS =
  'La déclaration initiale comporte une estimation de 950 €. La facture présentée indique un prix d’achat de 890 €.';

function monter(dossier: 'DEMO-A' | 'DEMO-B' = 'DEMO-A', horloge?: () => number) {
  const { sim, porte } = creerSim(dossier);
  const exercice = new Exercice(horloge);
  const user = userEvent.setup();
  render(<App simulateur={sim} exercice={exercice} />);
  return { sim, porte, exercice, user };
}
const champ = (nom: string) => screen.getByRole('textbox', { name: nom }) as HTMLTextAreaElement;
const ouvrirVolet = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Vérifier avec les sources' }));
  await screen.findByTestId('reference-acte');
  await waitFor(() => expect(screen.queryByText('Chargement des sources…')).toBeNull());
};
const indispo = (ref: string) => screen.getByText((_, el) => !!el && el.classList.contains('extrait-titre') && el.textContent === `${ref} · Pièce indisponible`);
const coche = (ref: string) => screen.getByRole('checkbox', { name: `Utiliser ${ref} pour la rédaction` });

async function preparerHeure(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /18 h 30, rapprocher avec A2/ }));
  await user.click(coche('A2'));
  await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
  await screen.findByText('Reformulation simulée à relire');
}

describe('T1 · ouverture', () => {
  it('ouvre A directement, curseur dans Circonstances, identité présente une seule fois', async () => {
    const { user } = monter();
    expect(screen.getByTestId('reference').textContent).toBe('DEMO-A');
    expect(screen.getByText('Brouillon')).toBeTruthy();
    expect(screen.getByText('Simulation · Données fictives')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'PV d’audition complémentaire' })).toBeTruthy();
    expect(document.activeElement).toBe(champ('Circonstances'));
    expect(champ('Note de l’enquêteur').value).toBe(NOTE_INITIALE);
    // aucun bouton « Animation » avec panneau ouvert, aucun champ d'identifiant
    expect(screen.queryByRole('complementary', { name: 'Animation' })).toBeNull();
    await ouvrirVolet(user);
    expect(screen.getAllByText(/Camille Moreau/)).toHaveLength(1);
    expect(screen.getAllByText(/17 juin/)).toHaveLength(1);
    expect(screen.getAllByText(/Place des Tilleuls/)).toHaveLength(1);
    expect(screen.getByTestId('reference-acte').textContent).toContain('DEMO-A');
    expect(document.querySelector('input[type="password"], input[type="text"]')).toBeNull();
  });

  it('retient la sélection, le curseur et la note en ouvrant puis fermant le volet (clic et Échap)', async () => {
    const { user } = monter();
    await user.type(champ('Circonstances'), 'Voici un paragraphe de test.');
    const ta = champ('Circonstances');
    ta.setSelectionRange(6, 9);
    fireEvent.select(ta);
    await ouvrirVolet(user);
    await user.click(screen.getAllByRole('button', { name: 'Revenir à l’acte' })[0]);
    await waitFor(() => expect(document.activeElement).toBe(champ('Circonstances')));
    expect([champ('Circonstances').selectionStart, champ('Circonstances').selectionEnd]).toEqual([6, 9]);
    expect(champ('Circonstances').value).toBe('Voici un paragraphe de test.');
    expect(champ('Note de l’enquêteur').value).toBe(NOTE_INITIALE);
    await ouvrirVolet(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByTestId('reference-acte')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(champ('Circonstances')));
    expect([champ('Circonstances').selectionStart, champ('Circonstances').selectionEnd]).toEqual([6, 9]);
  });
});

describe('parcours principal A', () => {
  it('T2 : 18 h 30, A2 seule, la phrase préserve le constat et l’incertitude', async () => {
    const { user } = monter();
    await ouvrirVolet(user);
    expect(screen.queryByText(/Je l’ai attaché/)).toBeNull();
    expect(screen.getByText(/Aucune source cochée/)).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: /A2/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /18 h 30, rapprocher avec A2/ }));
    expect(screen.getByText('Heure indiquée dans la plainte (A1)')).toBeTruthy();
    expect(screen.getByText('Heure du constat (A2)')).toBeTruthy();
    expect(screen.getByText(/Heure du vol inconnue/)).toBeTruthy();
    expect((coche('A1') as HTMLInputElement).checked).toBe(false);
    expect((coche('A2') as HTMLInputElement).checked).toBe(false);
    const carteA2 = screen.getAllByRole('listitem').find((li) => li.textContent?.startsWith('A2')) as HTMLElement;
    await user.click(within(carteA2).getByRole('button', { name: 'Voir le contexte' }));
    expect(within(carteA2).getByText(/Je l’ai attaché à 17 h 45/)).toBeTruthy();
    expect((coche('A2') as HTMLInputElement).checked).toBe(false); // afficher ne coche pas
    await user.click(coche('A2'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    await screen.findByText('Reformulation simulée à relire');
    expect((screen.getByLabelText('Passage proposé, modifiable') as HTMLTextAreaElement).value).toBe(REFORMULATION_HEURE);
  });

  it('T3 : montants A1 + A3, écarter laisse le brouillon identique', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /Montants à distinguer/ }));
    expect(screen.getByText(/950 €/, { selector: 'dd' })).toBeTruthy();
    expect(screen.getByText(/890 €/, { selector: 'dd' })).toBeTruthy();
    expect(screen.getByText('Non renseigné')).toBeTruthy();
    expect(screen.getByText(/Ce n’est pas une erreur de calcul/)).toBeTruthy();
    const avant = JSON.stringify(sim.getSnapshot().brouillon);
    await user.click(coche('A1'));
    await user.click(coche('A3'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    expect(((await screen.findByLabelText('Passage proposé, modifiable')) as HTMLTextAreaElement).value).toBe(REFORMULATION_MONTANTS);
    await user.click(screen.getByRole('button', { name: 'Écarter' }));
    expect(screen.queryByLabelText('Passage proposé, modifiable')).toBeNull();
    expect(JSON.stringify(sim.getSnapshot().brouillon)).toBe(avant);
  });

  it('autre combinaison : aucune règle, l’utilisateur rédige', async () => {
    const { user } = monter();
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /18 h 30, rapprocher/ }));
    await user.click(coche('A1'));
    await user.click(coche('A2'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    expect(await screen.findByText(/Aucune reformulation simulée n’est prévue/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Insérer dans le brouillon' })).toBeNull();
  });

  it('écarte, rouvre, modifie, insère une seule fois (double clic), retrouve A2 depuis la marge, ajoute les montants puis annule seulement eux', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    // première proposition écartée
    await user.click(screen.getByRole('button', { name: 'Écarter' }));
    expect(screen.getByTestId('compteur').textContent).toContain('1');
    expect(champ('Circonstances').value).toBe('');
    // rouvrir le point, A2 seule, modification
    await user.click(screen.getByRole('button', { name: 'Rouvrir ce point' }));
    await user.click(coche('A2'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    const apercu = (await screen.findByLabelText('Passage proposé, modifiable')) as HTMLTextAreaElement;
    expect(screen.getByText(/à la position mémorisée à l’ouverture/)).toBeTruthy();
    expect(screen.getByText('Aucun')).toBeTruthy();
    await user.type(apercu, ' Précision.');
    expect(screen.getByText('Modifié par l’enquêteur')).toBeTruthy();
    await user.dblClick(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await waitFor(() => expect(screen.queryByTestId('reference-acte')).toBeNull());
    const texte = `${REFORMULATION_HEURE} Précision.`;
    expect(champ('Circonstances').value).toBe(texte);
    expect(champ('Note de l’enquêteur').value).toBe(NOTE_INITIALE);
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(1);
    await waitFor(() => expect(document.activeElement).toBe(champ('Circonstances')));
    expect(champ('Circonstances').selectionStart).toBe(texte.length);
    // le repère est en marge, pas dans le texte
    expect(champ('Circonstances').value).not.toContain('Revoir les sources');
    const repere = screen.getByRole('button', { name: /Revoir les sources A2/ });
    expect(screen.getByRole('button', { name: 'Annuler l’insertion' })).toBeTruthy();
    await user.click(repere);
    expect(await screen.findByText(/Passage inséré à partir de : A2/)).toBeTruthy();
    expect(screen.getByText(/Ce passage a été modifié par l’enquêteur/)).toBeTruthy();
    await user.click(screen.getAllByRole('button', { name: 'Revenir à l’acte' })[0]);
    await waitFor(() => expect(screen.queryByTestId('reference-acte')).toBeNull());
    // les montants à partir de A1 et A3
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /Montants à distinguer/ }));
    await user.click(coche('A1'));
    await user.click(coche('A3'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    await screen.findByLabelText('Passage proposé, modifiable');
    expect(screen.getByText(/en fin de rubrique \(la rubrique active était Circonstances\)/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await waitFor(() => expect(champ('Montants').value).toBe(REFORMULATION_MONTANTS));
    expect(champ('Circonstances').value).toBe(texte);
    // annulation du seul ajout des montants
    await user.click(screen.getByRole('button', { name: 'Annuler l’insertion' }));
    await waitFor(() => expect(champ('Montants').value).toBe(''));
    expect(champ('Circonstances').value).toBe(texte);
    expect(champ('Note de l’enquêteur').value).toBe(NOTE_INITIALE);
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(1);
  });

  it('T4 : annulation exacte du passage initial, et pas après une saisie plus récente', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await waitFor(() => expect(champ('Circonstances').value).toBe(REFORMULATION_HEURE));
    await user.click(screen.getByRole('button', { name: 'Annuler l’insertion' }));
    await waitFor(() => expect(champ('Circonstances').value).toBe(''));
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
    // nouvelle insertion puis saisie manuelle : l'annulation n'est plus proposée
    await ouvrirVolet(user);
    await preparerHeure(user);
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await waitFor(() => expect(champ('Circonstances').value).toBe(REFORMULATION_HEURE));
    expect(screen.getByRole('button', { name: 'Annuler l’insertion' })).toBeTruthy();
    await user.type(champ('Montants'), 'x');
    expect(screen.queryByRole('button', { name: 'Annuler l’insertion' })).toBeNull();
    expect(champ('Circonstances').value).toBe(REFORMULATION_HEURE);
  });

  it('la citation exacte perd ses guillemets dès qu’elle est modifiée', async () => {
    const { user } = monter();
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /18 h 30, rapprocher/ }));
    const carteA1 = screen.getAllByRole('listitem').find((li) => li.textContent?.startsWith('A1')) as HTMLElement;
    await user.click(within(carteA1).getByRole('button', { name: 'Reprendre l’extrait' }));
    expect(screen.getByText('Citation exacte')).toBeTruthy();
    expect(screen.getByTestId('texte-insere').textContent).toBe('« Vol de mon vélo vers 18 h 30. »');
    await user.type(screen.getByLabelText('Passage proposé, modifiable'), ' Complément');
    expect(screen.getByText('Citation modifiée')).toBeTruthy();
    expect(screen.getByTestId('texte-insere').textContent).not.toContain('«');
    expect(screen.getByText('Modifié par l’enquêteur')).toBeTruthy();
  });
});

describe('incidents et exercice', () => {
  it('T5 : une réponse retardée de A ne laisse aucune trace dans B', async () => {
    const { user, sim, porte } = monter();
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /18 h 30, rapprocher/ }));
    await user.click(coche('A2'));
    act(() => sim.setDelai(1));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    expect(porte.enAttente).toBeGreaterThan(0);
    act(() => sim.changerDossier()); // B
    await act(async () => porte.liberer());
    expect(screen.getByTestId('reference').textContent).toBe('DEMO-B');
    expect(screen.queryByTestId('reference-acte')).toBeNull();
    const corps = document.body.textContent ?? '';
    for (const mot of ['Camille', 'vélo', '950', '890', 'Tilleuls']) expect(corps).not.toContain(mot);
    expect(champ('Circonstances').value).toBe('');
  });

  it('T5 bis : A vers B puis retour à A avant la réponse, la réponse de la première session est ignorée', async () => {
    const { user, sim, porte } = monter();
    act(() => sim.setDelai(1));
    await user.click(screen.getByRole('button', { name: 'Vérifier avec les sources' }));
    expect(porte.enAttente).toBeGreaterThan(0);
    act(() => sim.changerDossier());
    act(() => sim.changerDossier());
    await act(async () => porte.liberer());
    expect(screen.queryByText(/Vol de mon vélo/)).toBeNull();
    expect(screen.queryByTestId('reference-acte')).toBeNull();
    expect(champ('Circonstances').value).toBe('');
  });

  it('le volet peut être fermé pendant l’attente, sans écriture tardive', async () => {
    const { user, sim, porte } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    act(() => sim.setDelai(1));
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByTestId('reference-acte')).toBeNull());
    await act(async () => porte.liberer());
    expect(champ('Circonstances').value).toBe('');
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
  });

  it('T6 : modifier la version n’écrit rien et exige une nouvelle comparaison', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    act(() => sim.modifierVersion());
    const recent = sim.getSnapshot().brouillon.textes.circonstances;
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    expect(await screen.findByText('Le texte a changé. Relisez la sélection.')).toBeTruthy();
    expect(champ('Circonstances').value).toBe(recent);
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
    expect(screen.queryByLabelText('Passage proposé, modifiable')).toBeNull();
    expect((coche('A2') as HTMLInputElement).checked).toBe(false);
  });

  it('T6 : retirer l’accès vide le volet et laisse la saisie manuelle', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    act(() => sim.retirerAcces());
    expect(await screen.findByText(/L’accès aux sources a été retiré/)).toBeTruthy();
    const corps = document.querySelector('.volet')!.textContent ?? '';
    for (const mot of ['Vol de mon vélo', '950', '18 h 30', 'Passage proposé']) expect(corps).not.toContain(mot);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
    await user.click(screen.getAllByRole('button', { name: 'Revenir à l’acte' })[0]);
    await user.type(champ('Circonstances'), 'Saisie manuelle.');
    expect(champ('Circonstances').value).toBe('Saisie manuelle.');
  });

  it('couper une source masque les suggestions qui en dépendent et laisse les autres', async () => {
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /Montants à distinguer/ }));
    await user.click(coche('A1'));
    await user.click(coche('A3'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    await screen.findByLabelText('Passage proposé, modifiable');
    act(() => sim.couperSource('A3'));
    await waitFor(() => expect(screen.queryByLabelText('Passage proposé, modifiable')).toBeNull());
    expect(indispo('A3')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Utiliser A1 pour la rédaction' })).toBeTruthy();
    expect(screen.queryByText(/890 €/)).toBeNull();
    expect(screen.queryByText(/import/i)).toBeNull();
  });

  it('consultation seule : insertion désactivée dans le volet, rédaction manuelle conservée', async () => {
    const { user, sim } = monter();
    act(() => sim.setCapacites({ insertion: false }));
    await ouvrirVolet(user);
    await preparerHeure(user);
    expect(screen.getAllByText(/Cet éditeur autorise uniquement la consultation des sources/).length).toBeGreaterThan(0);
    expect((screen.getByRole('button', { name: 'Insérer dans le brouillon' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getAllByRole('button', { name: 'Revenir à l’acte' })[0]);
    await user.type(champ('Circonstances'), 'Écrit à la main');
    expect(champ('Circonstances').value).toBe('Écrit à la main');
  });

  it('T7 : B sans B3, aucune suggestion à 520 €, puis sans aide, fin manuelle', async () => {
    const { user, sim } = monter('DEMO-B');
    act(() => sim.demarrer({ dossier: 'DEMO-B', b3: false }));
    await ouvrirVolet(user);
    await user.click(screen.getByRole('button', { name: /Montants à distinguer/ }));
    expect(indispo('B3')).toBeTruthy();
    expect(document.body.textContent).not.toContain('520');
    expect(screen.queryByRole('checkbox', { name: /B3/ })).toBeNull();
    await user.click(coche('B1'));
    await user.click(screen.getByRole('button', { name: 'Proposer une phrase' }));
    expect(await screen.findByText(/Aucune reformulation simulée/)).toBeTruthy();
    expect(document.body.textContent).not.toContain('520');
    act(() => sim.setAide('sans_aide'));
    expect(await screen.findByRole('button', { name: 'Pièces du dossier' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Vérifier avec les sources' })).toBeNull();
    await user.click((await screen.findAllByRole('button', { name: 'Revenir à l’acte' }))[0]);
    await user.type(champ('Montants'), 'Saisie manuelle sans aide.');
    expect(champ('Montants').value).toBe('Saisie manuelle sans aide.');
    expect(document.body.textContent).not.toContain('520');
  });

  it('niveau sans aide : pièces en onglets, ni volet ni repères ni propositions', async () => {
    const { user, sim } = monter();
    act(() => sim.setAide('sans_aide'));
    expect(screen.queryByRole('button', { name: 'Vérifier avec les sources' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Pièces du dossier' }));
    expect(await screen.findByRole('tab', { name: 'A1' })).toBeTruthy();
    await user.click(screen.getByRole('tab', { name: 'A2' }));
    expect(screen.getByText(/Je l’ai attaché à 17 h 45/)).toBeTruthy();
    expect(screen.queryByText('Proposer une phrase')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('T8 : animation, réinitialisation, aucun envoi réseau', async () => {
    const fetchEspion = vi.fn();
    vi.stubGlobal('fetch', fetchEspion);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const { user, sim } = monter();
    await ouvrirVolet(user);
    await preparerHeure(user);
    await user.click(screen.getByRole('button', { name: 'Insérer dans le brouillon' }));
    await waitFor(() => expect(champ('Circonstances').value).toBe(REFORMULATION_HEURE));
    await user.click(screen.getByRole('button', { name: 'Animation' }));
    await user.click(screen.getByRole('button', { name: 'Réinitialiser' }));
    expect(champ('Circonstances').value).toBe('');
    expect(champ('Montants').value).toBe('');
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Annuler l’insertion' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Revoir les sources/ })).toBeNull();
    await user.keyboard('{Escape}');
    expect(fetchEspion).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    xhr.mockRestore();
  });

  it('Animation fermée au lancement, mode exercice : consigne, chronomètre, fin unique, relecture neutre', async () => {
    let t = 10_000;
    const { user, exercice } = monter('DEMO-A', () => t);
    expect(screen.queryByRole('complementary', { name: 'Animation' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Animation' }));
    await user.click(screen.getByRole('checkbox', { name: 'Mode exercice' }));
    // préparation : la consigne est affichée, l'acte non, et le temps ne court pas
    expect(screen.getByText(/Complétez le passage sur les circonstances et les montants/)).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Circonstances' })).toBeNull();
    t += 120_000;
    expect(exercice.duree()).toBe(0);
    await user.click(screen.getByRole('radio', { name: 'Sources seules' }));
    await user.click(screen.getByRole('button', { name: 'Ouvrir l’acte' }));
    expect(exercice.getSnapshot().etat).toBe('en_cours');
    expect(screen.queryByRole('button', { name: 'Proposer une phrase' })).toBeNull();
    t += 30_000;
    await user.click(screen.getByRole('button', { name: 'Compter une demande d’aide' }));
    await user.click(screen.getByRole('button', { name: 'Terminer l’exercice' }));
    t += 60_000;
    expect(exercice.duree()).toBe(30_000);
    expect(exercice.getSnapshot().compteurs.fins).toBe(1);
    expect(exercice.getSnapshot().compteurs.demandesAide).toBe(1);
    expect(screen.queryByRole('button', { name: 'Terminer l’exercice' })).toBeNull();
    expect(champ('Circonstances').readOnly).toBe(true);
    // la vue de relecture ne révèle ni mode, ni temps, ni repères
    await user.click(screen.getByRole('button', { name: 'Ouvrir la vue de relecture' }));
    const rel = screen.getByRole('dialog', { name: 'Relecture' });
    expect(rel.textContent).not.toMatch(/Sources seules|Sans aide|Durée|exercice|Revoir les sources/i);
    expect(within(rel).getByText(/Vol de mon vélo vers 18 h 30/)).toBeTruthy();
  });

  it('le séparateur se règle au clavier', async () => {
    const { user } = monter();
    await ouvrirVolet(user);
    const sep = screen.getByRole('separator');
    expect(sep.getAttribute('aria-valuenow')).toBe('60');
    sep.focus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(sep.getAttribute('aria-valuenow')).toBe('56');
    await user.keyboard('{Home}');
    expect(sep.getAttribute('aria-valuenow')).toBe('30');
  });
});
