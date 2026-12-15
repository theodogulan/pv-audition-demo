import { describe, expect, it } from 'vitest';
import { creerSim, changementPour } from '../test/aides';
import { HOTES } from './adapters';
import { DOSSIER_IDS, DOSSIERS, NOTE_INITIALE } from '../data/fixtures';
import { decalerReperes, diffEdition, type Repere } from './draft';
import { chercherReformulation } from '../matching/regles';
import { HostError } from './contract';

const attendu = { 'DEMO-A': ['A1', 'A2', 'A3'], 'DEMO-B': ['B1', 'B2', 'B3'] } as const;

describe.each(HOTES)('contrat commun, adaptateur %s', (hote) => {
  describe.each(DOSSIER_IDS)('dossier %s', (dossier) => {
    it('rend le contexte et les seules sources attendues, sans données de l’autre dossier', async () => {
      const { sim } = creerSim(dossier, hote);
      const port = sim.getPort();
      const ctx = await port.ouvrirContexte();
      expect(ctx.dossierId).toBe(dossier);
      expect(ctx.rubrique).toBe('circonstances');
      expect(ctx.capacites).toEqual({ consultation: true, insertion: true });
      const ex = await port.lireSources({ session: ctx.session, dossierId: dossier, acteId: ctx.acte.id });
      expect(ex.map((e) => e.ref)).toEqual(attendu[dossier]);
      expect(ex.every((e) => e.date === undefined)).toBe(true);
      const autre = DOSSIERS[dossier === 'DEMO-A' ? 'DEMO-B' : 'DEMO-A'];
      const tout = JSON.stringify([ctx, ex]);
      expect(tout).not.toContain(autre.personne);
      expect(tout).not.toContain(autre.lieu);
      for (const s of autre.sources) expect(tout).not.toContain(s.texte);
    });

    it('refuse une insertion en consultation seule et laisse le brouillon intact', async () => {
      const { sim } = creerSim(dossier, hote);
      sim.setCapacites({ insertion: false });
      const port = sim.getPort();
      const avant = JSON.stringify(sim.getSnapshot().brouillon);
      const r = await port.inserer(await changementPour(port));
      expect(r).toEqual({ statut: 'refus', raison: 'consultation_seule' });
      expect(JSON.stringify(sim.getSnapshot().brouillon)).toBe(avant);
      const ctx = await port.ouvrirContexte();
      expect(
        (await port.lireSources({ session: ctx.session, dossierId: dossier, acteId: ctx.acte.id })).length,
      ).toBe(3);
    });

    it('insère une seule fois, puis annule sans toucher à la note', async () => {
      const { sim } = creerSim(dossier, hote);
      const port = sim.getPort();
      const c = await changementPour(port);
      const [r1, r2] = await Promise.all([port.inserer(c), port.inserer(c)]);
      expect(r1.statut).toBe('ok');
      expect(r2.statut).toBe('ok');
      const b = sim.getSnapshot().brouillon;
      expect(b.textes.circonstances).toBe('Texte inséré.');
      expect(b.reperes).toHaveLength(1);
      expect(b.textes.note).toBe(NOTE_INITIALE);
      const a = await port.annuler('op-test-1');
      expect(a.statut).toBe('ok');
      expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('');
      expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
    });
  });
});

describe('B sans justificatif', () => {
  it.each(HOTES)('aucune trace de 520 € (%s)', async (hote) => {
    const { sim } = creerSim('DEMO-B', hote);
    sim.demarrer({ dossier: 'DEMO-B', b3: false });
    const port = sim.getPort();
    const ctx = await port.ouvrirContexte();
    const ex = await port.lireSources({ session: ctx.session, dossierId: 'DEMO-B', acteId: ctx.acte.id });
    expect(ex.map((e) => e.ref)).toEqual(['B1', 'B2']);
    expect(JSON.stringify(ex)).not.toContain('520');
    const p = await port.proposer({ session: ctx.session, dossierId: 'DEMO-B', acteId: ctx.acte.id, point: 'montants', extraits: ['B1', 'B3'] });
    expect(p).toBeNull();
    const seule = await port.proposer({ session: ctx.session, dossierId: 'DEMO-B', acteId: ctx.acte.id, point: 'montants', extraits: ['B1'] });
    expect(seule).toBeNull();
  });
});

describe('table des reformulations', () => {
  const tout = ['A1', 'A2', 'A3'] as const;
  it('ensemble exact, quel que soit l’ordre', () => {
    expect(chercherReformulation('DEMO-A', 'montants', ['A3', 'A1'], tout)?.texte).toContain('950 €');
    expect(chercherReformulation('DEMO-A', 'montants', ['A1', 'A3'], tout)?.texte).toContain('890 €');
  });
  it('toute autre combinaison reste libre', () => {
    expect(chercherReformulation('DEMO-A', 'heure', ['A1', 'A2'], tout)).toBeNull();
    expect(chercherReformulation('DEMO-A', 'heure', ['A1'], tout)).toBeNull();
    expect(chercherReformulation('DEMO-A', 'montants', ['A1', 'A3', 'A2'], tout)).toBeNull();
    expect(chercherReformulation('DEMO-A', 'montants', ['A2'], tout)).toBeNull();
    expect(chercherReformulation('DEMO-A', 'heure', ['A2'], ['A1', 'A3'])).toBeNull();
  });
  it('préserve l’incertitude sur l’heure du vol', () => {
    const p = chercherReformulation('DEMO-A', 'heure', ['A2'], tout)!;
    expect(p.texte).toContain('17 h 45');
    expect(p.texte).toContain('À 18 h 30, je constate sa disparition');
    expect(p.texte).toContain('J’ignore l’heure du vol');
    expect(chercherReformulation('DEMO-B', 'montants', ['B1', 'B3'], ['B1', 'B2', 'B3'])?.texte).toContain('tablette seule');
  });
});

describe('conflits, annulation et sessions', () => {
  it('refuse l’insertion si la version a changé et conserve le texte le plus récent', async () => {
    const { sim } = creerSim();
    const port = sim.getPort();
    const c = await changementPour(port);
    sim.modifierVersion();
    const apres = sim.getSnapshot().brouillon.textes.circonstances;
    const r = await port.inserer(c);
    expect(r.statut).toBe('conflit');
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe(apres);
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
  });

  it('une annulation ne supprime pas une saisie plus récente', async () => {
    const { sim } = creerSim();
    const port = sim.getPort();
    await port.inserer(await changementPour(port));
    sim.editer('circonstances', 'Texte inséré. Ajout manuel.');
    const a = await port.annuler('op-test-1');
    expect(a).toEqual({ statut: 'refus', raison: 'plus_dernier_changement' });
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('Texte inséré. Ajout manuel.');
  });

  it('une annulation n’est possible que pour la dernière insertion', async () => {
    const { sim } = creerSim();
    const port = sim.getPort();
    await port.inserer(await changementPour(port));
    await port.inserer(await changementPour(port, { operationId: 'op-2', rubrique: 'montants', plage: { start: 0, end: 0 } }));
    expect((await port.annuler('op-test-1')).statut).toBe('refus');
    expect((await port.annuler('op-2')).statut).toBe('ok');
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('Texte inséré.');
  });

  it('restaure exactement le passage remplacé', async () => {
    const { sim } = creerSim();
    sim.editer('circonstances', 'Début REMPLACE fin.');
    const port = sim.getPort();
    const c = await changementPour(port, { plage: { start: 6, end: 14 }, texte: 'neuf' });
    await port.inserer(c);
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('Début neuf fin.');
    await port.annuler('op-test-1');
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('Début REMPLACE fin.');
  });

  it('une réponse tardive de A ne peut ni réafficher un extrait ni écrire dans B, même après A, B, A', async () => {
    const { sim, porte } = creerSim('DEMO-A');
    sim.setDelai(1);
    const portA = sim.getPort();
    // le contexte est lu avant l'attente
    sim.setDelai(0);
    const ctxA = await portA.ouvrirContexte();
    const chg = { ...(await changementPour(portA)), operationId: 'op-A' };
    sim.setDelai(1);
    const lecture = portA.lireSources({ session: ctxA.session, dossierId: 'DEMO-A', acteId: ctxA.acte.id });
    const ecriture = portA.inserer(chg);
    const l = lecture.catch((e) => e);
    const w = ecriture.catch((e) => e);
    sim.changerDossier(); // B
    sim.changerDossier(); // retour à A, nouvelle session
    porte.liberer();
    const erreurL = await l;
    const erreurW = await w;
    expect(erreurL).toBeInstanceOf(HostError);
    expect((erreurL as HostError).code).toBe('session_perimee');
    expect((erreurW as HostError).code).toBe('session_perimee');
    expect(sim.getSnapshot().brouillon.textes.circonstances).toBe('');
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
  });

  it('aucune trace de A dans B après résolution d’une réponse retardée', async () => {
    const { sim, porte } = creerSim('DEMO-A');
    const portA = sim.getPort();
    const ctxA = await portA.ouvrirContexte();
    sim.setDelai(1);
    const retard = portA.lireSources({ session: ctxA.session, dossierId: 'DEMO-A', acteId: ctxA.acte.id }).catch((e) => e);
    sim.demarrer({ dossier: 'DEMO-B' });
    porte.liberer();
    expect(await retard).toBeInstanceOf(HostError);
    const etat = JSON.stringify(sim.getSnapshot());
    for (const mot of ['Camille', 'vélo', '950', '890']) expect(etat).not.toContain(mot);
  });

  it('fermer() invalide les demandes en attente, y compris une insertion', async () => {
    const { sim, porte } = creerSim();
    const port = sim.getPort();
    const c = await changementPour(port);
    sim.setDelai(1);
    const attente = port.inserer(c).catch((e) => e);
    await port.fermer();
    porte.liberer();
    expect(await attente).toBeInstanceOf(HostError);
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
  });

  it('retirer l’accès bloque la lecture et l’écriture', async () => {
    const { sim } = creerSim();
    const port = sim.getPort();
    const c = await changementPour(port);
    sim.retirerAcces();
    await expect(port.lireSources({ session: c.session, dossierId: c.dossierId, acteId: c.acteId })).rejects.toBeInstanceOf(HostError);
    expect(await port.inserer(c)).toEqual({ statut: 'refus', raison: 'acces_retire' });
    expect(sim.getSnapshot().brouillon.reperes).toHaveLength(0);
  });

  it('couper une source laisse les autres', async () => {
    const { sim } = creerSim();
    sim.couperSource('A3');
    const port = sim.getPort();
    const ctx = await port.ouvrirContexte();
    const ex = await port.lireSources({ session: ctx.session, dossierId: 'DEMO-A', acteId: ctx.acte.id });
    expect(ex.map((e) => e.ref)).toEqual(['A1', 'A2']);
    expect(await port.proposer({ session: ctx.session, dossierId: 'DEMO-A', acteId: ctx.acte.id, point: 'montants', extraits: ['A1', 'A3'] })).toBeNull();
  });
});

describe('repères', () => {
  const rep = (start: number, end: number): Repere => ({ id: 'r', rubrique: 'circonstances', start, end, refs: ['A2'], point: 'heure', retouche: false, operationId: 'o' });
  const ed = (a: string, b: string) => diffEdition(a, b);
  it('se décalent lors d’une édition avant', () => {
    const [m] = decalerReperes([rep(10, 20)], 'circonstances', ed('0123456789xxxxxxxxxx', 'AB0123456789xxxxxxxxxx'));
    expect([m.start, m.end, m.retouche]).toEqual([12, 22, false]);
  });
  it('ne bougent pas pour une édition après, ni pour une insertion à la fin', () => {
    const [m] = decalerReperes([rep(0, 5)], 'circonstances', ed('abcde fin', 'abcde fin!!'));
    expect([m.start, m.end, m.retouche]).toEqual([0, 5, false]);
    const [n] = decalerReperes([rep(0, 5)], 'circonstances', ed('abcde', 'abcdeZ'));
    expect([n.start, n.end, n.retouche]).toEqual([0, 5, false]);
  });
  it('signalent la retouche et gardent l’origine', () => {
    const [m] = decalerReperes([rep(0, 10)], 'circonstances', ed('0123456789', '01234XX56789'));
    expect([m.start, m.end, m.retouche, m.refs]).toEqual([0, 12, true, ['A2']]);
  });
  it('disparaissent si le passage est entièrement supprimé', () => {
    expect(decalerReperes([rep(3, 8)], 'circonstances', ed('abc12345def', 'abcdef'))).toHaveLength(0);
  });
  it('ignorent les autres rubriques', () => {
    const [m] = decalerReperes([rep(3, 8)], 'montants', ed('abc', 'abcd'));
    expect([m.start, m.end]).toEqual([3, 8]);
  });
});
