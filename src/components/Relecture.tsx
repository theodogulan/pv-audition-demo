// Vue de relecture : texte et originaux, sans mode, sans repères d'assistance, sans temps.
import { ACTE_TITRE, DOSSIERS, RUBRIQUE_LABELS, type Rubrique } from '../data/fixtures';
import type { EtatSimulation, Simulateur } from '../host/simulator';

export function VueRelecture({ sim, etat, onFermer }: { sim: Simulateur; etat: EtatSimulation; onFermer(): void }) {
  const d = DOSSIERS[etat.dossierId];
  const originaux = sim.sourcesDisponibles();
  const rubriques: Rubrique[] = ['circonstances', 'montants', 'note'];
  return (
    <div className="relecture" role="dialog" aria-modal="true" aria-label="Relecture">
      <div className="relecture-contenu">
        <div className="volet-entete">
          <h2>Relecture</h2>
          <button type="button" className="secondaire" onClick={onFermer}>Fermer la relecture</button>
        </div>
        <div className="relecture-colonnes">
          <section aria-label="Texte rédigé">
            <h3>{ACTE_TITRE}</h3>
            <p className="discret">{d.personne} · {d.qualite} · {d.date} · {d.lieu}</p>
            {rubriques.map((r) => (
              <div key={r} className="relecture-rubrique">
                <h4>{RUBRIQUE_LABELS[r]}</h4>
                <p className="original">{etat.brouillon.textes[r] || 'Non renseigné'}</p>
              </div>
            ))}
          </section>
          <section aria-label="Originaux">
            <h3>Originaux</h3>
            {originaux.map((s) => (
              <div key={s.ref} className="relecture-rubrique">
                <h4>{s.ref} · {s.nature}</h4>
                <p className="original">{s.texte}</p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
