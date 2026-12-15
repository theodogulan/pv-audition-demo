import type { Etat1 } from '../etats';
import { FAITS } from '../contenu';

const CHAMPS = [
  { label: 'Identité', valeur: `${FAITS.victime}, ${FAITS.qualite}` },
  { label: 'Date', valeur: FAITS.date },
  { label: 'Lieu', valeur: FAITS.lieu },
];

export function Bascule1({ etat, maj, annoncer }: { etat: Etat1; maj(e: Etat1): void; annoncer(m: string): void }) {
  const choisir = (mode: Etat1['mode']) => {
    maj({ mode, fait: etat.fait || mode === 'acte' });
    annoncer(mode === 'acte' ? 'Situation : dans l’acte. Zéro ressaisie.' : 'Situation : outil à part. Trois ressaisies.');
  };
  const attendue = !etat.fait;
  return (
    <div className="bascule" role="group" aria-label="Situation">
      <button type="button" aria-pressed={etat.mode === 'apart'} onClick={() => choisir('apart')}>Outil à part</button>
      <button
        type="button"
        aria-pressed={etat.mode === 'acte'}
        className={attendue ? 'action action-attendue' : undefined}
        onClick={() => choisir('acte')}
      >
        Dans l’acte
      </button>
    </div>
  );
}

export function Scene1({ etat }: { etat: Etat1 }) {
  if (etat.mode === 'apart') {
    return (
      <div className="s1" data-testid="s1-apart">
        <div className="deux-fenetres">
          <div className="mini">
            <p className="mini-titre">Acte en cours</p>
            <dl className="champs">
              {CHAMPS.map((c) => (
                <div key={c.label}><dt>{c.label}</dt><dd className="a-recopier">à recopier</dd></div>
              ))}
            </dl>
          </div>
          <p className="copie" aria-hidden="true">copier<br />coller</p>
          <div className="mini">
            <p className="mini-titre">Assistant, outil à part</p>
            <dl className="champs">
              {CHAMPS.map((c) => (
                <div key={c.label}><dt>{c.label}</dt><dd>{c.valeur}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <p className="compteur"><strong data-testid="ressaisies">3</strong> ressaisies</p>
      </div>
    );
  }
  return (
    <div className="s1" data-testid="s1-acte">
      <div className="acte-marge">
        <div className="mini mini-acte">
          <p className="mini-titre">Acte en cours</p>
          <dl className="champs">
            {CHAMPS.map((c) => (
              <div key={c.label}><dt>{c.label}</dt><dd>{c.valeur} <span className="mention">Repris du dossier</span></dd></div>
            ))}
          </dl>
          <p className="rubrique-vide">Circonstances</p>
        </div>
        <aside className="marge-assistant" aria-label="Assistant">
          <p className="mini-titre">Assistant</p>
          <p>Ouvert en marge de l’acte en cours.</p>
        </aside>
      </div>
      <p className="compteur"><strong data-testid="ressaisies">0</strong> ressaisie</p>
    </div>
  );
}
