import { PREMIER_JET, type Choix } from './contenu';

export interface Etat1 { mode: 'apart' | 'acte'; fait: boolean }
export type Phase2 = 'vide' | 'ecriture' | 'propose' | 'modif' | 'garde';
export interface Etat2 { phase: Phase2; texte: string; modifie: boolean }
export interface Etat3 { choix: Choix | null }
export interface Etat4 { ouvert: boolean }
export interface Etats { s1: Etat1; s2: Etat2; s3: Etat3; s4: Etat4 }

export const etatsInitiaux = (): Etats => ({
  s1: { mode: 'apart', fait: false },
  s2: { phase: 'vide', texte: '', modifie: false },
  s3: { choix: null },
  s4: { ouvert: false },
});
export const etatsFinaux = (): Etats => ({
  s1: { mode: 'acte', fait: true },
  s2: { phase: 'propose', texte: PREMIER_JET, modifie: false },
  s3: { choix: 'A1A2' },
  s4: { ouvert: true },
});

export const sceneFaite = (e: Etats, ecran: number): boolean => {
  switch (ecran) {
    case 1: return e.s1.fait;
    case 2: return e.s2.phase === 'propose' || e.s2.phase === 'modif' || e.s2.phase === 'garde';
    case 3: return e.s3.choix !== null;
    case 4: return e.s4.ouvert;
    default: return false;
  }
};

export const mouvementReduit = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
