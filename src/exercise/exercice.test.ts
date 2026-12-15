import { describe, expect, it } from 'vitest';
import { Exercice } from './exercice';

const horloge = () => {
  let t = 1000;
  return { now: () => t, avance: (ms: number) => (t += ms) };
};

describe('mesure en exercice, horloge contrôlée', () => {
  it('les réglages initiaux ne comptent pas dans le temps', () => {
    const h = horloge();
    const e = new Exercice(h.now);
    e.activer();
    h.avance(60_000); // préparation par l'animateur
    e.enregistrer('consultation'); // hors mesure
    expect(e.duree()).toBe(0);
    expect(e.getSnapshot().compteurs.consultations).toBe(0);
    e.lancer('DEMO-A', 'sources_seules');
    h.avance(5_000);
    expect(e.duree()).toBe(5_000);
  });

  it('une attente de source compte dans le temps, ainsi que la relecture', () => {
    const h = horloge();
    const e = new Exercice(h.now);
    e.activer();
    e.lancer('DEMO-A', 'sources_reformulation');
    h.avance(4_000); // délai artificiel
    e.enregistrer('consultation');
    h.avance(10_000); // relecture
    e.terminer();
    expect(e.duree()).toBe(14_000);
  });

  it('terminer deux fois ne change rien', () => {
    const h = horloge();
    const e = new Exercice(h.now);
    e.activer();
    e.lancer('DEMO-B', 'sans_aide');
    h.avance(3_000);
    e.terminer();
    const avant = e.getSnapshot();
    h.avance(9_000);
    e.terminer();
    e.abandonner();
    expect(e.getSnapshot()).toBe(avant);
    expect(e.duree()).toBe(3_000);
    expect(e.getSnapshot().compteurs.fins).toBe(1);
    expect(e.getSnapshot().compteurs.abandons).toBe(0);
  });

  it('compte les types d’événements, abandon et aide distincts', () => {
    const h = horloge();
    const e = new Exercice(h.now);
    e.activer();
    e.lancer('DEMO-A', 'sources_seules');
    (['consultation', 'consultation', 'insertion', 'refus', 'annulation', 'conflit'] as const).forEach((t) => e.enregistrer(t));
    e.demanderAide();
    e.abandonner();
    expect(e.getSnapshot().compteurs).toEqual({
      consultations: 2, insertions: 1, refus: 1, annulations: 1, conflits: 1, demandesAide: 1, abandons: 1, fins: 0,
    });
  });

  it('ne contient que des types et des temps, aucun texte', () => {
    const e = new Exercice();
    e.activer();
    e.lancer('DEMO-A', 'sources_seules');
    e.enregistrer('insertion');
    const brut = JSON.stringify(e.getSnapshot());
    for (const mot of ['Camille', 'vélo', '950', 'Tilleuls']) expect(brut).not.toContain(mot);
    expect(Object.keys(e.getSnapshot().evenements[1]).sort()).toEqual(['t', 'type']);
  });

  it('la remise à zéro efface le bilan précédent et change de session', () => {
    const h = horloge();
    const e = new Exercice(h.now);
    e.activer();
    e.lancer('DEMO-A', 'sans_aide');
    e.enregistrer('insertion');
    h.avance(2_000);
    e.terminer();
    const ancienne = e.getSnapshot().sessionId;
    e.reinitialiser();
    const s = e.getSnapshot();
    expect(s.sessionId).not.toBe(ancienne);
    expect(s.etat).toBe('preparation');
    expect(s.compteurs.insertions).toBe(0);
    expect(s.compteurs.fins).toBe(0);
    expect(s.evenements).toEqual([]);
    expect(e.duree()).toBe(0);
  });
});
