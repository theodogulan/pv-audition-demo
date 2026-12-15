import { DUREE_JET_MS, MOTS_JET, PREMIER_JET, type Choix } from './contenu';

export interface Etat1 { mode: 'apart' | 'acte'; fait: boolean; copie: boolean }
export type Phase2 = 'vide' | 'ecriture' | 'propose' | 'modif' | 'garde';
export interface Etat2 { phase: Phase2; mots: number; texte: string; modifie: boolean; duree: number | null; ecarte: boolean }
export interface Etat3 { choix: Choix | null }
export interface Etat4 { etape: number; ouvert: boolean }
export interface Etats { s1: Etat1; s2: Etat2; s3: Etat3; s4: Etat4 }

export const etatsInitiaux = (): Etats => ({
  s1: { mode: 'apart', fait: false, copie: false },
  s2: { phase: 'vide', mots: 0, texte: '', modifie: false, duree: null, ecarte: false },
  s3: { choix: null },
  s4: { etape: 0, ouvert: false },
});
export const etatsFinaux = (): Etats => ({
  s1: { mode: 'acte', fait: true, copie: true },
  s2: { phase: 'propose', mots: MOTS_JET.length, texte: PREMIER_JET, modifie: false, duree: DUREE_JET_MS, ecarte: false },
  s3: { choix: 'A1A2' },
  s4: { etape: 4, ouvert: true },
});

export const sceneFaite = (e: Etats, ecran: number): boolean => {
  switch (ecran) {
    case 1: return e.s1.fait;
    case 2: return e.s2.phase !== 'vide' || e.s2.ecarte;
    case 3: return e.s3.choix !== null;
    case 4: return e.s4.ouvert;
    default: return false;
  }
};
