// Règles de mouvement : transform et opacity seulement, plus stroke-dashoffset pour les tracés.
export const COURBE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

export const modeFinal = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('etat') === 'final';
export const mouvementReduit = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Faux quand le lecteur réduit le mouvement, en mode capture, ou sans Web Animations (tests). */
export const animer = (): boolean =>
  !mouvementReduit() && !modeFinal() && typeof Element !== 'undefined' && 'animate' in Element.prototype;

export const pause = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export function anime(el: Element | null, images: Keyframe[], opts: KeyframeAnimationOptions): Promise<void> {
  if (!el || !animer()) return Promise.resolve();
  const a = el.animate(images, { easing: COURBE, fill: 'forwards', ...opts });
  return a.finished.then(() => undefined, () => undefined);
}

/** Jeton d'annulation : une séquence s'arrête dès que l'écran change. */
export interface Jeton { annule: boolean }

export interface Rect { x: number; y: number; w: number; h: number }
export const relatif = (el: Element | null, base: Element | null): Rect | null => {
  if (!el || !base) return null;
  const r = el.getBoundingClientRect();
  const b = base.getBoundingClientRect();
  return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
};

/** Courbe douce entre deux points, à l'horizontale aux extrémités. */
export const courbe = (x1: number, y1: number, x2: number, y2: number): string => {
  const dx = Math.max(30, Math.abs(x2 - x1) * 0.5);
  const s = x2 >= x1 ? 1 : -1;
  return `M ${x1} ${y1} C ${x1 + dx * s} ${y1}, ${x2 - dx * s} ${y2}, ${x2} ${y2}`;
};
/** Points échantillonnés le long de la même courbe, pour faire voyager un élément par transform. */
export const pointsCourbe = (x1: number, y1: number, x2: number, y2: number, n = 14): { x: number; y: number }[] => {
  const dx = Math.max(30, Math.abs(x2 - x1) * 0.5);
  const s = x2 >= x1 ? 1 : -1;
  const p = [x1, y1, x1 + dx * s, y1, x2 - dx * s, y2, x2, y2];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return {
      x: u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
      y: u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7],
    };
  });
};
