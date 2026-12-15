import { useEffect, useRef } from 'react';
import { HEURE_A_PRECISER, PREMIER_JET } from '../contenu';
import { mouvementReduit, type Etat2 } from '../etats';
import { EnteteActe } from '../Gabarit';

/** Texte avec la mention « Heure des faits : à préciser » surlignée dès qu'elle commence à s'écrire. */
export function TexteSurligne({ texte, segment }: { texte: string; segment: string }) {
  const i = PREMIER_JET.indexOf(segment);
  if (i < 0 || texte.length <= i || !texte.startsWith(PREMIER_JET.slice(0, i))) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, i)}
      <mark className="surligne">{texte.slice(i)}</mark>
    </>
  );
}

interface Props {
  etat: Etat2;
  maj(f: (e: Etat2) => Etat2): void;
  annoncer(m: string): void;
}

export function Scene2({ etat, maj, annoncer }: Props) {
  const premierRef = useRef<HTMLButtonElement>(null);
  const proposerRef = useRef<HTMLButtonElement>(null);
  const derniere = useRef<string | null>(null);

  // Écriture progressive, deux secondes au plus.
  useEffect(() => {
    if (etat.phase !== 'ecriture') return;
    if (mouvementReduit()) {
      maj((e) => ({ ...e, phase: 'propose', texte: PREMIER_JET }));
      return;
    }
    const id = window.setInterval(() => {
      maj((e) => {
        if (e.phase !== 'ecriture') return e;
        const t = PREMIER_JET.slice(0, e.texte.length + 2);
        return t.length >= PREMIER_JET.length ? { ...e, phase: 'propose', texte: PREMIER_JET } : { ...e, texte: t };
      });
    }, 26);
    return () => window.clearInterval(id);
  }, [etat.phase, maj]);

  // Annonces et focus après chaque geste de l'utilisateur.
  useEffect(() => {
    const geste = derniere.current;
    if (!geste) return;
    if (geste === 'proposer' && etat.phase === 'propose') {
      annoncer(`Premier jet proposé : ${PREMIER_JET} Proposition, à relire.`);
      premierRef.current?.focus();
      derniere.current = null;
    } else if (geste === 'ecarter' && etat.phase === 'vide') {
      annoncer('Proposition écartée. La rubrique est vide.');
      proposerRef.current?.focus();
      derniere.current = null;
    }
  }, [etat.phase, annoncer]);

  const enCours = etat.phase === 'ecriture';
  return (
    <div className="s2">
      <EnteteActe />
      <div className="rubrique">
        <p className="rubrique-titre" id="rub-circ">Circonstances</p>
        {etat.phase === 'vide' && (
          <div className="rubrique-zone vide">
            <span>Rubrique vide.</span>
            <button
              type="button"
              ref={proposerRef}
              className="action action-attendue"
              onClick={() => {
                derniere.current = 'proposer';
                maj((e) => ({ ...e, phase: 'ecriture', texte: '' }));
              }}
            >
              Proposer un premier jet
            </button>
          </div>
        )}
        {etat.phase === 'modif' ? (
          <textarea
            className="rubrique-zone"
            aria-labelledby="rub-circ"
            rows={3}
            autoFocus
            value={etat.texte}
            onChange={(ev) => {
              const v = ev.target.value;
              maj((e) => ({ ...e, texte: v, modifie: true }));
            }}
          />
        ) : (
          etat.phase !== 'vide' && (
            <p className="rubrique-zone" data-testid="texte-circonstances" aria-busy={enCours}>
              <TexteSurligne texte={etat.texte} segment={HEURE_A_PRECISER} />
              {enCours && <span className="curseur" aria-hidden="true" />}
            </p>
          )
        )}
      </div>
      {etat.phase === 'propose' && (
        <div className="relecture-barre">
          <span className="etiquette">Proposition, à relire</span>
          <div className="gestes">
            <button type="button" ref={premierRef} onClick={() => { maj((e) => ({ ...e, phase: 'garde' })); annoncer('Proposition gardée par l’enquêteur.'); }}>Garder</button>
            <button type="button" onClick={() => maj((e) => ({ ...e, phase: 'modif' }))}>Modifier</button>
            <button
              type="button"
              onClick={() => {
                derniere.current = 'ecarter';
                maj(() => ({ phase: 'vide', texte: '', modifie: false }));
              }}
            >
              Écarter
            </button>
          </div>
        </div>
      )}
      {etat.phase === 'modif' && (
        <div className="relecture-barre">
          <span className="etiquette">Modification en cours</span>
          <div className="gestes">
            <button type="button" onClick={() => { maj((e) => ({ ...e, phase: 'garde' })); annoncer('Texte modifié et gardé par l’enquêteur.'); }}>Terminer la modification</button>
          </div>
        </div>
      )}
      {etat.phase === 'garde' && (
        <div className="relecture-barre">
          <span className="etiquette">{etat.modifie ? 'Modifié et gardé par l’enquêteur' : 'Gardé par l’enquêteur'}</span>
        </div>
      )}
    </div>
  );
}
