import portraitCamille from './assets/camille.webp';
import { forwardRef, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { animer } from './mouvement';

/** L'onde sonore : la voix. Une ligne fine qui défile, d'amplitude réglable, qui peut se résorber. */
export function Onde({ largeur, hauteur = 28, intensite = 0.45, resorbee = false, dureeResorption = 1200, className = '' }: {
  largeur: number;
  hauteur?: number;
  intensite?: number;
  resorbee?: boolean;
  dureeResorption?: number;
  className?: string;
}) {
  const d = useMemo(() => {
    const w = Math.max(40, Math.round(largeur));
    const periode = w / Math.max(4, Math.round(w / 22));
    const pts: string[] = [];
    for (let x = 0; x <= w * 2; x += 2) {
      const env = 0.35 + 0.65 * Math.abs(Math.sin((Math.PI * x) / (w / 2)));
      const y = hauteur / 2 + (hauteur / 2 - 2) * env * Math.sin((2 * Math.PI * x) / periode);
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(2)}`);
    }
    return pts.join(' ');
  }, [largeur, hauteur]);
  return (
    <span
      className={`onde ${resorbee ? 'onde-resorbee' : ''} ${className}`}
      style={{ width: largeur, height: hauteur, '--resorption': `${dureeResorption}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`}>
        <g className="onde-ampl" style={{ transform: `scaleY(${intensite})` }}>
          <path className="onde-trace" d={d} style={{ '--w': `${-Math.round(largeur)}px` } as CSSProperties} />
        </g>
      </svg>
    </span>
  );
}

/**
 * Le surligneur : posé derrière le texte, tracé de gauche à droite, mot par mot pour suivre le retour à la ligne.
 * Sans animation, il est posé directement.
 */
export function Surligne({ texte, anime = false, delai = 0, duree = 420, className = '' }: {
  texte: string;
  anime?: boolean;
  delai?: number;
  duree?: number;
  className?: string;
}) {
  const doitAnimer = anime && animer();
  const [pose, setPose] = useState(!doitAnimer);
  useEffect(() => {
    if (!doitAnimer) {
      setPose(true);
      return;
    }
    setPose(false);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setPose(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [doitAnimer, texte]);
  const mots = texte.split(' ');
  const total = texte.length || 1;
  let cumul = 0;
  return (
    <span className={`surligne ${pose ? 'pose' : ''} ${className}`}>
      {mots.map((m, i) => {
        const part = ((m.length + 1) / total) * duree;
        const style = { '--d': `${Math.round(part)}ms`, '--delai': `${Math.round(delai + cumul)}ms`, '--incl': `${((i * 37) % 5) * 0.25 - 0.5}deg` } as CSSProperties;
        cumul += part;
        return (
          <span className="sl" key={i}>
            <span className="sl-fond" style={style} aria-hidden="true" />
            {m}
            {i < mots.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}

export const Bouton = forwardRef<HTMLButtonElement, {
  children: ReactNode;
  variante?: 'primaire' | 'secondaire' | 'discret' | 'choix';
  attendu?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>>(function Bouton({ children, variante = 'secondaire', attendu = false, className = '', ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={`bouton bouton-${variante}${attendu ? ' attendu' : ''} ${className}`} {...rest}>
      {children}
    </button>
  );
});

/** Portrait de Camille Moreau, personnage fictif ; décoratif, son nom figure toujours à côté. */
export function Portrait({ taille, className = '' }: { taille: number; className?: string }) {
  return <img src={portraitCamille} alt="" width={taille} height={taille} className={`portrait ${className}`} draggable={false} />;
}
