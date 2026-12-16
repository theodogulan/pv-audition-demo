// Un seul volet latéral pour les trois usages : MCR, fonctionnement, bénéfices pour le policier et la victime.
// Il s'ouvre par-dessus la colonne gauche, ne masque jamais la feuille, retient le focus puis le rend.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FONCTIONNEMENT, MCR, MESURE_TEMPS, PLAINTE, VOLET } from './donnees';
import { Bouton } from './primitives';

export type ContenuVolet = { type: 'mcr' } | { type: 'fonctionnement' } | { type: 'mesure' };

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

  const [mode, setMode] = useState<'manuel' | 'auto'>('manuel');
  let titre = '';
  let corps: React.ReactNode = null;
  if (contenu.type === 'mcr') {
    titre = MCR.titre;
    corps = (
      <>
        <div className="volet-paragraphes">{MCR.paragraphes.map((p) => <p key={p}>{p}</p>)}</div>
        <section className="volet-usage" aria-labelledby="titre-usage">
          <h3 id="titre-usage">{MCR.usageTitre}</h3>
          <p>{MCR.usage}</p>
        </section>
      </>
    );
  } else if (contenu.type === 'fonctionnement') {
    titre = FONCTIONNEMENT.titre;
    const F = FONCTIONNEMENT;
    corps = (
      <>
        <p className="volet-avertissement">{F.avertissement}</p>
        <dl className="volet-elements">
          {F.elements.map((e) => <div key={e.nom}><dt>{e.nom}</dt><dd>{e.texte}</dd></div>)}
        </dl>
        <section className="volet-comparaison" aria-labelledby="titre-comparaison">
          <h3 id="titre-comparaison">{F.comparaisonTitre}</h3>
          <div className="segments" role="group" aria-label={F.selecteur}>
            <button type="button" className="segment" aria-pressed={mode === 'manuel'} onClick={() => setMode('manuel')}>{F.manuel}</button>
            <button type="button" className="segment" aria-pressed={mode === 'auto'} onClick={() => setMode('auto')}>{F.auto}</button>
          </div>
          <dl className="mini-champs" data-testid="mini-champs">
            {[['Identité', PLAINTE.identite], ['Date', PLAINTE.date], ['Lieu', PLAINTE.lieu]].map(([l, v]) => (
              <div key={l}><dt>{l}</dt><dd>{mode === 'auto' ? v : <span className="a-recopier">{F.aRessaisir}</span>}</dd></div>
            ))}
          </dl>
          <p className="volet-mode-texte" aria-live="polite">{mode === 'auto' ? F.texteAuto : F.texteManuel}</p>
        </section>
      </>
    );
  } else {
    titre = MESURE_TEMPS.titre;
    corps = (
      <div className="volet-benefices" data-testid="benefices">
        {MESURE_TEMPS.paragraphes.map((p) => <p key={p}>{p}</p>)}
      </div>
    );
  }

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
