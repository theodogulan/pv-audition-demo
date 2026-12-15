import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { ACTE_TITRE, DOSSIERS, RUBRIQUE_LABELS, type Rubrique } from '../data/fixtures';
import type { EtatSimulation } from '../host/simulator';
import type { Repere } from '../host/draft';

export interface ActeHandle {
  focusRubrique(r: Rubrique, start: number, end: number, scrollTop?: number): void;
  scrollTop(): number;
}
interface Props {
  etat: EtatSimulation;
  afficherReperes: boolean;
  lectureSeule: boolean;
  focusCle: string;
  onSelection(r: Rubrique, start: number, end: number): void;
  onEdition(r: Rubrique, texte: string): void;
  onRepere(m: Repere): void;
}

const Badge = ({ children }: { children: string }) => <span className="badge badge-info">{children}</span>;

export const Acte = forwardRef<ActeHandle, Props>(function Acte(p, ref) {
  const { etat } = p;
  const d = DOSSIERS[etat.dossierId];
  const champs = useRef<Partial<Record<Rubrique, HTMLTextAreaElement | null>>>({});
  const defil = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    focusRubrique(r, start, end, scrollTop) {
      const el = champs.current[r];
      if (!el) return;
      el.focus({ preventScroll: scrollTop !== undefined });
      const max = el.value.length;
      el.setSelectionRange(Math.min(start, max), Math.min(end, max));
      if (scrollTop !== undefined && defil.current) defil.current.scrollTop = scrollTop;
    },
    scrollTop: () => defil.current?.scrollTop ?? 0,
  }));

  // Le curseur démarre dans « Circonstances » à chaque nouvel exercice.
  useEffect(() => {
    if (p.lectureSeule) return;
    champs.current.circonstances?.focus({ preventScroll: true });
    champs.current.circonstances?.setSelectionRange(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.focusCle]);

  const suivre = (r: Rubrique) => (e: { currentTarget: HTMLTextAreaElement }) =>
    p.onSelection(r, e.currentTarget.selectionStart, e.currentTarget.selectionEnd);

  const rubrique = (r: Rubrique) => {
    const marqueurs = etat.brouillon.reperes.filter((m) => m.rubrique === r);
    return (
      <div className="rubrique" key={r}>
        <label htmlFor={`champ-${r}`}>{RUBRIQUE_LABELS[r]}</label>
        <div className="champ-ligne">
          <textarea
            id={`champ-${r}`}
            ref={(el) => {
              champs.current[r] = el;
            }}
            rows={r === 'note' ? 2 : 6}
            value={etat.brouillon.textes[r]}
            readOnly={p.lectureSeule}
            onChange={(e) => p.onEdition(r, e.target.value)}
            onSelect={suivre(r)}
            onKeyUp={suivre(r)}
            onMouseUp={suivre(r)}
            onFocus={suivre(r)}
            onBlur={suivre(r)}
          />
          {p.afficherReperes && marqueurs.length > 0 && (
            <ul className="marge" aria-label={`Repères de sources, ${RUBRIQUE_LABELS[r]}`}>
              {marqueurs.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className="repere"
                    aria-label={`Revoir les sources ${m.refs.join(', ')}, passage de ${RUBRIQUE_LABELS[r]}`}
                    onClick={() => p.onRepere(m)}
                  >
                    <span aria-hidden="true">◂</span> Revoir les sources
                    <span className="repere-refs">{m.refs.join(' · ')}</span>
                  </button>
                  {m.retouche && <span className="badge badge-ambre">Modifié par l’enquêteur</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="feuille-defilement" ref={defil}>
      <article className="feuille" aria-label="Acte en cours de rédaction">
        <h1>{ACTE_TITRE}</h1>
        <dl className="identite">
          <div>
            <dt>Identité</dt>
            <dd>
              {d.personne} · {d.qualite} <Badge>Déjà renseigné</Badge>
            </dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>
              {d.date} <Badge>Déjà renseigné</Badge>
            </dd>
          </div>
          <div>
            <dt>Lieu</dt>
            <dd>
              {d.lieu} <Badge>Déjà renseigné</Badge>
            </dd>
          </div>
        </dl>
        {rubrique('circonstances')}
        {rubrique('montants')}
        {rubrique('note')}
      </article>
    </div>
  );
});
