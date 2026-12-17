import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import * as donnees from './donnees';
import { E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11 } from './donnees';
import { atteignable, inserer, parcoursType, proposition, sessionInitiale, syntheseProposee } from './session';

const monter = (url = '/') => {
  window.history.replaceState(null, '', url);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const btn = (nom: string) => screen.getByRole('button', { name: nom });
const titre = () => screen.getByRole('heading', { level: 1 }).textContent?.replace(/\u00a0/g, ' ');
const html = () => document.body.innerHTML.replace(/\u00a0/g, ' ');
const sans = (t: string | null | undefined) => (t ?? '').replace(/\u00a0/g, ' ');
const aller = (h: string) => act(() => { window.location.hash = h; window.dispatchEvent(new HashChangeEvent('hashchange')); });

/** Les quinze clics principaux, dans l'ordre. */
const ACTIONS = [
  E1.action, E2.action, E3.action, E4.action, E4.action2, E5.action, E5.action2, E5.action3,
  E6.action, E7.action, E8.action, E8.action2, E9.action, E10.action, E10.action2,
];
const jusqua = async (user: ReturnType<typeof userEvent.setup>, n: number) => { for (const a of ACTIONS.slice(0, n)) await user.click(btn(a)); };

describe('la session', () => {
  it('chaque étape exige les actions des précédentes', () => {
    expect(atteignable(sessionInitiale())).toBe(0);
    for (let i = 0; i < 11; i++) expect(atteignable(parcoursType(i))).toBe(i);
  });
  it('une seule insertion ; une saisie vide ne s’insère pas ; un texte modifié annule la réception simulée', () => {
    const s = parcoursType(10);
    expect(inserer({ ...s, texte: '  ' }).insere).toBe(s.insere);
    const memeTexte = inserer({ ...s, texte: s.insere! });
    expect(memeTexte.transmis).toBe(s.transmis);
    const autre = inserer({ ...s, texte: 'Autre texte.' });
    expect(autre.insere).toBe('Autre texte.');
    expect(autre.transmis).toBeNull();
    expect(atteignable(autre)).toBe(8);
  });
  it('ni le PV ni la synthèse n’affirment l’heure du vol ni un prix pour les accessoires', () => {
    for (const t of [proposition(), syntheseProposee()]) {
      expect(t).not.toMatch(/vol (a eu lieu )?(exactement )?à 18 h 30/i);
      expect(t).not.toContain('60 €');
    }
    expect(proposition()).toContain('vu son vélo pour la dernière fois le 17 juin à 18 h 30');
    expect(proposition()).toContain('890 € pour le vélo seul');
  });
  it('les réponses de Camille ne figurent pas en clair dans les données', () => {
    const tout = JSON.stringify(donnees);
    for (const mot of ['encore là', 'téléphoner', 'panier', 'antivol', 'accessoires']) expect(tout).not.toContain(mot);
  });
});

describe('le parcours', () => {
  it('les seules actions principales mènent au bilan après la réception simulée', async () => {
    const user = monter('/');
    expect(screen.queryByRole('button', { name: /^Suivant$|Étape suivante/ })).toBeNull();
    await jusqua(user, ACTIONS.length);
    expect(window.location.hash).toBe('#bilan');
    expect(titre()).toBe(E11.titre);
    expect(screen.getByTestId('contributions').textContent).toContain('joint la facture');
  });

  it('les réponses restent absentes avant les questions correspondantes', async () => {
    const user = monter('/');
    const absents = (mots: string[]) => mots.forEach((m) => expect(html()).not.toContain(m));
    await jusqua(user, 3);
    absents(['encore là', 'téléphoner', 'panier', 'antivol', 'accessoires']);
    await user.click(btn('Comprendre le fonctionnement'));
    absents(['encore là', 'panier']);
    await user.click(btn('Fermer'));
    await user.click(btn(E4.action));
    expect(titre()).toBe(E4.titre2);
    expect(sans(screen.getByTestId('chronologie').textContent)).toBe('À 18 h 30, le vélo était encore là. À 19 h, Camille a constaté sa disparition. L’heure exacte du vol reste inconnue.');
    absents(['panier', 'antivol', 'accessoires']);
    await jusqua(user, 0);
    await user.click(btn(E4.action2));
    await user.click(btn(E5.action));
    absents(['panier', 'antivol', 'accessoires']);
    await user.click(btn(E5.action2));
    expect(sans(screen.getByTestId('reponse-950').textContent)).toContain('je compte aussi le panier et l’antivol');
    expect(html()).not.toContain('60 €');
  });

  it('la facture est consultée avant d’être jointe, sans doublon', async () => {
    const user = monter('/');
    await jusqua(user, 6);
    expect(screen.getByTestId('facture').textContent).toContain('Document fictif');
    expect(screen.getByTestId('valeurs-extraites').textContent).toContain('VH2024-008721');
    await jusqua(user, 0);
    for (const a of ACTIONS.slice(6, 10)) await user.click(btn(a));
    expect(screen.getByTestId('pieces-en-cours').textContent).toContain('Consultée, à joindre');
    expect(screen.getByTestId('message-pieces').textContent).toBe(E8.messageMention);
    expect(screen.getByTestId('mention-facture').textContent).toBe('facture');
    await user.click(btn(E8.action));
    expect(screen.getByTestId('message-pieces').textContent).toBe(E8.jointe);
    expect(screen.queryByRole('button', { name: E8.action })).toBeNull();
    expect(screen.getByTestId('pieces-jointes').querySelectorAll('[data-piece="facture"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-piece="facture"]')).toHaveLength(1);
    expect(html()).not.toMatch(/Dossier complet|conforme/);
  });

  it('un PV sans mention de facture change le message des pièces et la relecture de la synthèse', async () => {
    const user = monter('/');
    await jusqua(user, 9);
    await user.click(btn(E7.modifier));
    const champ = screen.getByTestId('champ-passage');
    await user.clear(champ);
    expect((btn(E7.action) as HTMLButtonElement).disabled).toBe(true);
    await user.type(champ, 'Camille Moreau a vu son vélo à 18 h 30. Elle a constaté sa disparition à 19 h.');
    expect(screen.getByText(donnees.LIBELLES.modifie)).toBeTruthy();
    await user.click(btn(E7.action));
    expect(screen.getByTestId('message-pieces').textContent).toBe(E8.messageSansMention);
    expect(screen.queryByTestId('mention-facture')).toBeNull();
    await user.click(btn(E8.action));
    await user.click(btn(E8.action2));
    expect(screen.getByTestId('ecart-pv').textContent).toBe(E9.ecartPv);
  });

  it('revenir sur le passage retenu : saisie conservée, remplacement explicite, synthèse à revoir, réception annulée', async () => {
    const user = monter('/');
    await jusqua(user, ACTIONS.length);
    aller('#relecture');
    expect(window.location.hash).toBe('#relecture');
    await user.click(btn(E7.modifier));
    await user.type(screen.getByTestId('champ-passage'), ' Ajout de l’enquêteur.');
    aller('#pieces');
    aller('#relecture');
    expect((screen.getByTestId('champ-passage') as HTMLTextAreaElement).value).toContain('Ajout de l’enquêteur.');
    await user.click(btn(E7.remplacer));
    expect(screen.getAllByTestId('passage-insere')).toHaveLength(1);
    aller('#bilan');
    expect(window.location.hash).toBe('#synthese');
    expect(screen.getByText(E9.aRevoir)).toBeTruthy();
    await user.click(btn(E9.action));
    expect(screen.queryByTestId('reception')).toBeNull();
    await user.click(btn(E10.action));
    expect(sans(screen.getByTestId('pv-recu').textContent)).toContain('Camille Moreau indique');
  });

  it('la réception simulée contient trois pièces, sans signature ni décision', async () => {
    const user = monter('/');
    await jusqua(user, 14);
    const r = screen.getByTestId('reception');
    expect(r.textContent).toContain(E10.reception);
    expect(r.querySelectorAll('li')).toHaveLength(3);
    expect(r.textContent).not.toContain('synthèse');
    expect(html()).not.toMatch(/signé par|classement|poursuites engagées|décision du parquet/i);
  });

  it('recommencer remet la session à zéro', async () => {
    const user = monter('/');
    await jusqua(user, ACTIONS.length);
    await user.click(btn(E11.action));
    expect(window.location.hash).toBe('#plainte');
    aller('#bilan');
    expect(window.location.hash).toBe('#plainte');
    await waitFor(() => expect(screen.getByTestId('annonce').textContent).toBe(''));
  });

  it('les anciennes adresses mènent à la première action manquante', () => {
    monter('/#ecran-5');
    expect(window.location.hash).toBe('#plainte');
  });

  it('le mode capture montre chaque étape une fois son action faite, signalée comme exemple', () => {
    monter('/?etat=final#bilan');
    expect(screen.getByText(E11.exemple)).toBeTruthy();
  });

  it('volets : fonctionnement sans connexion réelle, Cassiopée sans alimentation directe, bénéfices au bilan', async () => {
    const user = monter('/?etat=final#bilan');
    await user.click(btn('Comprendre le fonctionnement'));
    const v = screen.getByTestId('volet').textContent ?? '';
    expect(v).toContain('Aucun logiciel du ministère n’est connecté.');
    expect(v).toContain('Cassiopée');
    expect(v).not.toContain('Portalis');
    await user.click(btn('Fermer'));
    await user.click(btn(donnees.LIENS.benefices));
    expect(screen.getByTestId('benefices').textContent).toContain('Camille');
  });
});

describe('textes à l’écran', () => {
  it('aucun tiret cadratin ni demi-cadratin, aucun « Suivant »', () => {
    const morceaux: string[] = [];
    for (const e of donnees.ETAPES) {
      window.history.replaceState(null, '', `/?etat=final#${e.id}`);
      const r = render(<App />);
      morceaux.push(r.container.textContent ?? '');
      r.unmount();
    }
    const t = morceaux.join('\n');
    expect(t + JSON.stringify(donnees)).not.toMatch(/[—–]/);
    expect(t).not.toMatch(/Étape suivante|\bSuivant\b/);
  });
});
