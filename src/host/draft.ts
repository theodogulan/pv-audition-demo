// Brouillon en mémoire : fonctions pures sur le texte et les repères.
import type { PointId, Rubrique, SourceRef } from '../data/fixtures';

export interface Repere {
  id: string;
  rubrique: Rubrique;
  start: number;
  end: number;
  refs: SourceRef[];
  point: PointId;
  retouche: boolean;
  operationId: string;
}

export interface Edition {
  /** début de la zone modifiée */
  p: number;
  /** fin de la zone remplacée dans l'ancien texte */
  oldEnd: number;
  /** longueur du texte mis à la place */
  newLen: number;
}

/** Zone minimale modifiée entre deux textes (préfixe et suffixe communs). */
export function diffEdition(ancien: string, nouveau: string): Edition {
  const min = Math.min(ancien.length, nouveau.length);
  let p = 0;
  while (p < min && ancien[p] === nouveau[p]) p++;
  let s = 0;
  while (s < min - p && ancien[ancien.length - 1 - s] === nouveau[nouveau.length - 1 - s]) s++;
  return { p, oldEnd: ancien.length - s, newLen: nouveau.length - s - p };
}

/** Décale les repères d'une rubrique après une édition. Retire un repère entièrement supprimé. */
export function decalerReperes(reperes: Repere[], rubrique: Rubrique, e: Edition): Repere[] {
  const delta = e.newLen - (e.oldEnd - e.p);
  const out: Repere[] = [];
  for (const m of reperes) {
    if (m.rubrique !== rubrique) {
      out.push(m);
      continue;
    }
    if (e.oldEnd <= m.start) {
      out.push({ ...m, start: m.start + delta, end: m.end + delta });
    } else if (e.p >= m.end) {
      out.push(m);
    } else {
      const couvert = e.p <= m.start && e.oldEnd >= m.end;
      if (couvert && e.newLen === 0) continue; // entièrement supprimé
      const gardeAvant = Math.max(0, e.p - m.start);
      const gardeApres = Math.max(0, m.end - e.oldEnd);
      const start = Math.min(m.start, e.p);
      const end = start + gardeAvant + e.newLen + gardeApres;
      out.push({ ...m, start, end, retouche: true });
    }
  }
  return out;
}

export function remplacer(texte: string, start: number, end: number, ajout: string): string {
  return texte.slice(0, start) + ajout + texte.slice(end);
}
