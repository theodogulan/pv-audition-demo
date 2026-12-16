// Un seul volet latéral pour les trois usages : MCR, fonctionnement, mesure du temps gagné.
// Il s'ouvre par-dessus la colonne gauche, ne masque jamais la feuille, retient le focus puis le rend.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { AFFICHER_XPN, EDITEURS, FEUILLE, FONCTIONNEMENT, MCR, MESURE_TEMPS, VOLET, type Editeur } from './donnees';
import { Bouton } from './primitives';
import { animer } from './mouvement';

export type ContenuVolet = { type: 'mcr'; paragraphe: number | null } | { type: 'fonctionnement' } | { type: 'mesure' };

interface Props {
  contenu: ContenuVolet;
  editeur: Editeur;
  choisirEditeur(e: Editeur): void;
  fermer(): void;
}

export function Volet({ contenu, editeur, choisirEditeur, fermer }: Props) {
  const ref = useRef<HTMLElement>(null);
  const cible = useRef<HTMLElement | null>(null);
  const apercuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    (cible.current ?? el.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true });
    cible.current?.scrollIntoView?.({ block: 'start' });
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

  let titre = '';
  let corps: React.ReactNode = null;
  if (contenu.type === 'mcr') {
    const intro = contenu.paragraphe === null;
    titre = intro ? MCR.introTitre : MCR.titre;
    corps = (
      <>
        <p className="volet-intro">{MCR.intro}</p>
        <figure className="volet-pastilles">
          <div className="pastilles" role="img" aria-label={MCR.pastilles}>
            {Array.from({ length: 50 }, (_, i) => <span key={i} className={i < 20 ? 'remplie' : ''} />)}
          </div>
          <figcaption>{MCR.pastilles} <span className="douce">{MCR.pastillesCle}</span></figcaption>
        </figure>
        {MCR.paragraphes.map((p, i) => (
          <section
            key={p.titre}
            className={`volet-paragraphe${contenu.paragraphe === i ? ' cible' : ''}`}
            ref={(el) => { if (contenu.paragraphe === i) cible.current = el; }}
            tabIndex={contenu.paragraphe === i ? -1 : undefined}
            aria-labelledby={`mcr-${i}`}
          >
            <h3 id={`mcr-${i}`}>{p.titre}</h3>
            <p>{p.texte}</p>
          </section>
        ))}
      </>
    );
  } else if (contenu.type === 'fonctionnement') {
    titre = FONCTIONNEMENT.titre;
    corps = (
      <>
        <p className="volet-intro">{FONCTIONNEMENT.intro}</p>
        <dl className="volet-elements">
          {FONCTIONNEMENT.elements.filter((e) => AFFICHER_XPN || !e.xpn).map((e) => (
            <div key={e.nom}><dt>{e.nom}</dt><dd>{e.texte}</dd></div>
          ))}
        </dl>
        {AFFICHER_XPN && (
          <div className="volet-selecteur" role="group" aria-label={FONCTIONNEMENT.selecteur}>
            {(Object.keys(EDITEURS) as Editeur[]).map((k) => (
              <Bouton
                key={k}
                aria-pressed={editeur === k}
                onClick={() => {
                  choisirEditeur(k);
                  // L'aperçu se trouve sous les boutons : on le fait entrer dans le volet.
                  requestAnimationFrame(() => apercuRef.current?.scrollIntoView?.({ block: 'nearest', behavior: animer() ? 'smooth' : 'auto' }));
                }}
              >{EDITEURS[k]}</Bouton>
            ))}
          </div>
        )}
        {AFFICHER_XPN && (
          // Aperçu du procès-verbal dans l'éditeur choisi : le changement se voit tout de suite.
          <div ref={apercuRef} className={`apercu-editeur cadre-${editeur.toLowerCase()}`} data-testid="apercu-editeur">
            <div className="editeur-barre" aria-hidden="true">{EDITEURS[editeur]}</div>
            <div className="apercu-corps" aria-hidden="true">
              <p className="acte-titre">{FEUILLE.titre}</p>
              {[100, 92, 96, 60].map((l, i) => <span key={i} className="ligne-texte" style={{ width: `${l}%` }} />)}
            </div>
            <p className="sr-only" aria-live="polite">{`${FEUILLE.titre} · ${EDITEURS[editeur]}`}</p>
          </div>
        )}
        <p className="volet-mention">{FONCTIONNEMENT.mention}</p>
      </>
    );
  } else {
    titre = MESURE_TEMPS.titre;
    corps = <p className="volet-intro">{MESURE_TEMPS.texte}</p>;
  }
  if (contenu.type !== 'mcr') cible.current = null;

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
