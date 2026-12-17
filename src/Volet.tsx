// Le volet des bénéfices, ouvert depuis le bilan. Il s'ouvre par-dessus la colonne gauche, retient le focus puis le rend.
// Il s'ouvre par-dessus la colonne gauche, ne masque jamais la feuille, retient le focus puis le rend.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { BENEFICES, VOLET } from './donnees';
import { Bouton } from './primitives';

export type ContenuVolet = { type: 'benefices' };

interface Props {
  contenu: ContenuVolet;
  fermer(): void;
}

export function Volet({ contenu, fermer }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [contenu]);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      const el = ref.current;
      if (!el) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); return; }
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')].filter((x) => !x.hasAttribute('disabled'));
      if (!f.length) return;
      const premier = f[0];
      const dernier = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === premier || !el.contains(document.activeElement))) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    };
    const dehors = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest('[data-ouvre-volet]')) fermer();
    };
    document.addEventListener('keydown', touche, true);
    document.addEventListener('pointerdown', dehors, true);
    return () => {
      document.removeEventListener('keydown', touche, true);
      document.removeEventListener('pointerdown', dehors, true);
    };
  }, [fermer]);

  const titre = BENEFICES.titre;
  const corps = <div className="volet-benefices" data-testid="benefices">{BENEFICES.paragraphes.map((p) => <p key={p}>{p}</p>)}</div>;

  return (
    <aside className="volet" ref={ref} role="dialog" aria-labelledby="volet-titre" data-testid="volet">
      <div className="volet-entete">
        <h2 id="volet-titre" tabIndex={-1}>{titre}</h2>
        <Bouton variante="discret" onClick={fermer}>{VOLET.fermer}</Bouton>
      </div>
      <div className="volet-corps">{corps}</div>
    </aside>
  );
}
