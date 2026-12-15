import { Simulateur } from '../host/simulator';
import type { Changement, HostPort } from '../host/contract';
import type { DossierId } from '../data/fixtures';
import type { HoteId } from '../host/adapters';

/** Attente à délais contrôlés : tant que des demandes sont retenues, elles ne répondent pas. */
export function creerPorte() {
  let retenues: (() => void)[] = [];
  return {
    attendre: (ms: number) => (ms > 0 ? new Promise<void>((r) => retenues.push(r)) : Promise.resolve()),
    liberer: () => {
      const a = retenues;
      retenues = [];
      a.forEach((r) => r());
    },
    get enAttente() {
      return retenues.length;
    },
  };
}

export function creerSim(dossier: DossierId = 'DEMO-A', hote: HoteId = 'LRPPN') {
  const porte = creerPorte();
  const sim = new Simulateur({ dossier, hote, attendre: porte.attendre });
  return { sim, porte };
}

export async function changementPour(port: HostPort, partiel: Partial<Changement> = {}): Promise<Changement> {
  const ctx = await port.ouvrirContexte();
  return {
    session: ctx.session,
    dossierId: ctx.dossierId,
    acteId: ctx.acte.id,
    operationId: 'op-test-1',
    versionAttendue: ctx.version,
    rubrique: 'circonstances',
    plage: ctx.plage,
    texte: 'Texte inséré.',
    reperes: ['A2'],
    point: 'heure',
    retouche: false,
    ...partiel,
  };
}
