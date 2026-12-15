// Panneau « Animation » : réglages de la démo et de l'exercice, à l'écart du parcours de l'enquêteur.
import { useEffect, useState } from 'react';
import { DOSSIERS, DOSSIER_IDS, type SourceRef } from '../data/fixtures';
import { HOTES, NOM_HOTE } from '../host/adapters';
import type { Aide, EtatSimulation, Simulateur } from '../host/simulator';
import { formaterDuree, type Exercice, type InstantaneExercice } from '../exercise/exercice';

interface Props {
  sim: Simulateur;
  etat: EtatSimulation;
  exercice: Exercice;
  mesure: InstantaneExercice;
  onFermer(): void;
  onRelecture(): void;
}

const AIDES: { id: Aide; label: string }[] = [
  { id: 'sans_aide', label: 'Sans aide' },
  { id: 'sources_seules', label: 'Sources seules' },
  { id: 'sources_reformulation', label: 'Sources et reformulation' },
];
const DELAIS = [
  { ms: 0, label: 'Aucun' },
  { ms: 1500, label: '1,5 s' },
  { ms: 4000, label: '4 s' },
];
const ETATS: Record<InstantaneExercice['etat'], string> = {
  inactif: 'Inactif',
  preparation: 'En préparation',
  en_cours: 'En cours',
  termine: 'Terminé',
  abandonne: 'Abandonné',
};
const COMPTEURS: [keyof InstantaneExercice['compteurs'], string][] = [
  ['consultations', 'Consultations'],
  ['insertions', 'Insertions'],
  ['refus', 'Refus'],
  ['annulations', 'Annulations'],
  ['conflits', 'Conflits'],
  ['demandesAide', 'Demandes d’aide'],
  ['abandons', 'Abandons'],
  ['fins', 'Fins'],
];

export function PanneauAnimation({ sim, etat, exercice, mesure, onFermer, onRelecture }: Props) {
  const [, tick] = useState(0);
  const [aCouper, setACouper] = useState<SourceRef | ''>('');
  useEffect(() => {
    if (mesure.etat !== 'en_cours') return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [mesure.etat]);

  const verrou = mesure.etat === 'en_cours';
  const dossier = DOSSIERS[etat.dossierId];
  const sources = sim.sourcesDisponibles();
  const cible = aCouper && sources.some((s) => s.ref === aCouper) ? aCouper : (sources[sources.length - 1]?.ref ?? '');

  return (
    <aside
      className="animation"
      aria-label="Animation"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onFermer();
        }
      }}
    >
      <div className="volet-entete">
        <h2>Animation</h2>
        <button type="button" className="secondaire" onClick={onFermer}>Fermer</button>
      </div>
      <p className="discret">Réglages réservés à l’animateur. Simulation, données fictives.</p>

      <fieldset disabled={verrou}>
        <legend>Scénario</legend>
        <div className="radios" role="radiogroup" aria-label="Dossier">
          {DOSSIER_IDS.map((id) => (
            <label key={id}>
              <input type="radio" name="dossier" checked={etat.dossierId === id} onChange={() => sim.demarrer({ dossier: id })} />
              Dossier {DOSSIERS[id].lettre}
            </label>
          ))}
        </div>
        <div className="radios" role="radiogroup" aria-label="Hôte simulé">
          {HOTES.map((h) => (
            <label key={h}>
              <input type="radio" name="hote" checked={etat.hote === h} onChange={() => sim.demarrer({ hote: h })} />
              {NOM_HOTE[h]}
            </label>
          ))}
        </div>
        <label className="coche">
          <input
            type="checkbox"
            checked={etat.b3}
            disabled={dossier.lettre !== 'B'}
            onChange={(e) => sim.demarrer({ b3: e.target.checked })}
          />
          Justificatif B3 au dossier (dossier B seulement)
        </label>
      </fieldset>

      <fieldset disabled={verrou}>
        <legend>Capacité de l’éditeur</legend>
        <div className="radios" role="radiogroup" aria-label="Capacité">
          <label>
            <input type="radio" name="capacite" checked={!etat.capacites.insertion} onChange={() => sim.setCapacites({ insertion: false, consultation: true })} />
            Consultation
          </label>
          <label>
            <input type="radio" name="capacite" checked={etat.capacites.insertion} onChange={() => sim.setCapacites({ insertion: true, consultation: true })} />
            Insertion
          </label>
        </div>
      </fieldset>

      <fieldset disabled={verrou}>
        <legend>Niveau d’aide</legend>
        <div className="radios" role="radiogroup" aria-label="Niveau d’aide">
          {AIDES.map((a) => (
            <label key={a.id}>
              <input type="radio" name="aide" checked={etat.aide === a.id} onChange={() => sim.setAide(a.id)} />
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Délai artificiel des réponses</legend>
        <label>
          <span className="visuel-cache">Délai</span>
          <select value={etat.delaiMs} onChange={(e) => sim.setDelai(Number(e.target.value))} aria-label="Délai artificiel">
            {DELAIS.map((d) => (
              <option key={d.ms} value={d.ms}>{d.label}</option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend>Incidents simulables</legend>
        <div className="gestes colonne">
          <button type="button" className="secondaire" onClick={() => sim.modifierVersion()}>Modifier la version</button>
          <button type="button" className="secondaire" onClick={() => sim.retirerAcces()}>Retirer l’accès</button>
          <div className="gestes">
            <select aria-label="Source à couper" value={cible} onChange={(e) => setACouper(e.target.value as SourceRef)}>
              {sources.map((s) => (
                <option key={s.ref} value={s.ref}>{s.ref}</option>
              ))}
            </select>
            <button type="button" className="secondaire" disabled={!cible} onClick={() => cible && sim.couperSource(cible)}>Couper la source</button>
          </div>
          <button type="button" className="secondaire" disabled={verrou} onClick={() => sim.changerDossier()}>Changer de dossier</button>
          <button
            type="button"
            className="secondaire"
            onClick={() => {
              sim.reinitialiser();
              exercice.reinitialiser();
            }}
          >
            Réinitialiser
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Exercice de comparaison</legend>
        <label className="coche">
          <input
            type="checkbox"
            checked={mesure.etat !== 'inactif'}
            disabled={verrou}
            onChange={(e) => {
              if (e.target.checked) {
                sim.reinitialiser();
                exercice.activer();
              } else exercice.desactiver();
            }}
          />
          Mode exercice
        </label>
        {mesure.etat !== 'inactif' && (
          <div className="bilan" aria-label="Bilan de l’exercice">
            <p>
              État : <strong>{ETATS[mesure.etat]}</strong>
              {mesure.debut !== null && <> · Durée : <strong data-testid="duree">{formaterDuree(exercice.duree())}</strong></>}
            </p>
            <p className="discret">
              Session de mesure {mesure.sessionId.slice(0, 8)} · Scénario {mesure.scenario ?? 'non lancé'} · Aide {AIDES.find((a) => a.id === mesure.aide)?.label ?? 'non lancée'}
            </p>
            <div className="gestes">
              <button type="button" className="secondaire" disabled={mesure.etat !== 'en_cours'} onClick={() => exercice.demanderAide()}>
                Compter une demande d’aide
              </button>
              <button type="button" className="secondaire" disabled={mesure.etat !== 'en_cours'} onClick={() => exercice.abandonner()}>
                Abandon
              </button>
            </div>
            <table>
              <caption className="visuel-cache">Compteurs</caption>
              <tbody>
                {COMPTEURS.map(([k, l]) => (
                  <tr key={k}>
                    <th scope="row">{l}</th>
                    <td>{mesure.compteurs[k]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="discret">Relevez les compteurs avant de réinitialiser. Rien n’est exporté ni conservé.</p>
          </div>
        )}
        <button type="button" className="secondaire" onClick={onRelecture}>Ouvrir la vue de relecture</button>
      </fieldset>
    </aside>
  );
}
