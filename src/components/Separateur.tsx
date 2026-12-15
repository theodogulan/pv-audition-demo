import { useRef } from 'react';

interface Props {
  valeur: number;
  onChange(v: number): void;
  conteneur: React.RefObject<HTMLElement>;
}
const MIN = 30;
const MAX = 75;
const borne = (v: number) => Math.max(MIN, Math.min(MAX, v));

export function Separateur({ valeur, onChange, conteneur }: Props) {
  const actif = useRef(false);
  const deplacer = (x: number) => {
    const r = conteneur.current?.getBoundingClientRect();
    if (r && r.width > 0) onChange(borne(((x - r.left) / r.width) * 100));
  };
  return (
    <div
      className="separateur"
      role="separator"
      aria-orientation="vertical"
      aria-label="Ajuster la largeur entre l’acte et les sources"
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={Math.round(valeur)}
      aria-valuetext={`Acte ${Math.round(valeur)} %, sources ${Math.round(100 - valeur)} %`}
      tabIndex={0}
      onPointerDown={(e) => {
        actif.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => actif.current && deplacer(e.clientX)}
      onPointerUp={() => (actif.current = false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') (e.preventDefault(), onChange(borne(valeur - 2)));
        else if (e.key === 'ArrowRight') (e.preventDefault(), onChange(borne(valeur + 2)));
        else if (e.key === 'Home') (e.preventDefault(), onChange(MIN));
        else if (e.key === 'End') (e.preventDefault(), onChange(MAX));
      }}
    />
  );
}
