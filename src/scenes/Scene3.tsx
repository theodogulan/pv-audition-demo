import { DEBUT_JET, DECISIONS, HEURE_A_PRECISER, MENTION_SIGNATURE, ORDRE_CHOIX, SOURCES } from '../contenu';
import type { Etat3 } from '../etats';
import { EnteteActe } from '../Gabarit';

export function Scene3({ etat, maj, annoncer }: { etat: Etat3; maj(e: Etat3): void; annoncer(m: string): void }) {
  const d = etat.choix ? DECISIONS[etat.choix] : null;
  const segment = d ? d.segment : HEURE_A_PRECISER;
  return (
    <div className="s3">
      <div className="s3-acte">
        <EnteteActe repris={false} />
        <div className="rubrique">
          <p className="rubrique-titre">Circonstances</p>
          <p className="rubrique-zone" data-testid="phrase">
            {DEBUT_JET}
            <mark className="surligne">{segment}</mark>
          </p>
          {d && <p className="trace" data-testid="trace">{d.trace}</p>}
        </div>
        <p className="signature">{MENTION_SIGNATURE}</p>
      </div>
      <div className="s3-panneau" role="group" aria-labelledby="s3-titre">
        <p className="panneau-titre" id="s3-titre">Deux déclarations, deux heures</p>
        {(['A1', 'A2'] as const).map((r) => {
          const s = SOURCES[r];
          return (
            <figure className="source" key={r}>
              <figcaption>{s.ref} · {s.nature}</figcaption>
              <blockquote>« {s.avant}<mark className="surligne">{s.heure}</mark>{s.apres} »</blockquote>
            </figure>
          );
        })}
        <p className="note">L’assistant signale l’écart. Il ne tranche pas.</p>
        <div className={`choix${etat.choix ? '' : ' choix-attendu'}`}>
          {ORDRE_CHOIX.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={etat.choix === c}
              onClick={() => {
                maj({ choix: c });
                annoncer(`Phrase mise à jour : ${DECISIONS[c].segment} ${DECISIONS[c].trace}. ${MENTION_SIGNATURE}.`);
              }}
            >
              {DECISIONS[c].libelle}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
