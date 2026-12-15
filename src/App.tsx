import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { RUBRIQUE_LABELS, type PointId, type Rubrique, type SourceRef } from './data/fixtures';
import { Simulateur } from './host/simulator';
import type { Repere } from './host/draft';
import { Exercice } from './exercise/exercice';
import { Acte, type ActeHandle } from './components/Acte';
import { Separateur } from './components/Separateur';
import { PiecesDossier } from './components/Pieces';
import { PanneauAnimation } from './components/Animation';
import { VueRelecture } from './components/Relecture';
import { Consigne } from './components/Consigne';
import { VoletSources, type EtatPoint, type InfoInsertion } from './panel/VoletSources';
import { useMediaQuery } from './util/hooks';
import { nouvelId } from './util/id';

interface Props {
  simulateur?: Simulateur;
  exercice?: Exercice;
}
interface Panneau {
  cle: string;
  depart?: { point: PointId; refs: SourceRef[]; retouche: boolean };
}
interface Annulable {
  operationId: string;
  point: PointId;
  avant: EtatPoint;
}
const pointsInitiaux = (): Record<PointId, EtatPoint> => ({ heure: 'en_attente', montants: 'en_attente' });

export default function App(props: Props) {
  const [sim] = useState(() => props.simulateur ?? new Simulateur());
  const [exercice] = useState(() => props.exercice ?? new Exercice());
  const etat = useSyncExternalStore(sim.subscribe, sim.getSnapshot);
  const mesure = useSyncExternalStore(exercice.subscribe, exercice.getSnapshot);

  useEffect(() => {
    sim.setJournal((e) => exercice.enregistrer(e));
    return () => sim.setJournal(null);
  }, [sim, exercice]);

  const etroit = useMediaQuery('(max-width: 1023px)');
  const [panneau, setPanneau] = useState<Panneau | null>(null);
  const [vue, setVue] = useState<'acte' | 'sources'>('acte');
  const [split, setSplit] = useState(60);
  const [animation, setAnimation] = useState(false);
  const [relecture, setRelecture] = useState(false);
  const [statut, setStatut] = useState('');
  const [annulable, setAnnulable] = useState<Annulable | null>(null);
  const [travail, setTravail] = useState({ session: etat.session, points: pointsInitiaux() });
  const points = travail.session === etat.session ? travail.points : pointsInitiaux();

  const acteRef = useRef<ActeHandle>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const restaure = useRef({ rubrique: 'circonstances' as Rubrique, start: 0, end: 0, scrollTop: 0 });
  const port = useMemo(() => sim.getPort(), [sim, etat.session]); // eslint-disable-line react-hooks/exhaustive-deps

  const setPoint = useCallback(
    (id: PointId, e: EtatPoint) =>
      setTravail((t) => ({ session: etat.session, points: { ...(t.session === etat.session ? t.points : pointsInitiaux()), [id]: e } })),
    [etat.session],
  );

  // Changement de session (autre dossier, réinitialisation) : tout l'état de travail disparaît.
  useEffect(() => {
    setPanneau(null);
    setVue('acte');
    setAnnulable(null);
    setStatut('');
  }, [etat.session]);

  const figé = mesure.etat === 'termine' || mesure.etat === 'abandonne';
  const aide = etat.aide;

  const ouvrir = (depart?: Panneau['depart']) => {
    if (figé) return;
    restaure.current = { ...sim.selection, scrollTop: acteRef.current?.scrollTop() ?? 0 };
    setStatut('');
    setPanneau({ cle: nouvelId('volet'), depart });
    setVue('sources');
  };
  const fermer = useCallback(() => {
    setPanneau(null);
    setVue('acte');
    const r = restaure.current;
    setTimeout(() => acteRef.current?.focusRubrique(r.rubrique, r.start, r.end, r.scrollTop), 0);
  }, []);

  useEffect(() => {
    if (!panneau) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) fermer();
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [panneau, fermer]);

  const apresInsertion = (i: InfoInsertion) => {
    setAnnulable({ operationId: i.operationId, point: i.point, avant: points[i.point] });
    setPoint(i.point, 'insere');
    setStatut(`Passage inséré dans ${RUBRIQUE_LABELS[i.rubrique]}.`);
    setPanneau(null);
    setVue('acte');
    sim.setSelection({ rubrique: i.rubrique, start: i.curseur, end: i.curseur });
    setTimeout(() => acteRef.current?.focusRubrique(i.rubrique, i.curseur, i.curseur), 0);
  };

  const peutAnnuler = !!annulable && etat.brouillon.dernier?.operationId === annulable.operationId;
  const annuler = async () => {
    if (!annulable) return;
    try {
      const r = await port.annuler(annulable.operationId);
      if (r.statut === 'ok') {
        setPoint(annulable.point, annulable.avant);
        setStatut('Insertion annulée. Le passage initial est restauré.');
        setAnnulable(null);
        setTimeout(() => acteRef.current?.focusRubrique(r.rubrique, r.plage.start, r.plage.end), 0);
      } else {
        setStatut('Annulation impossible : le texte a changé depuis l’insertion.');
        setAnnulable(null);
      }
    } catch {
      /* session périmée : rien à annuler */
    }
  };

  const ouvertureEffective = () => exercice.lancer(etat.dossierId, etat.aide);
  const terminer = () => {
    exercice.terminer();
    setPanneau(null);
    setVue('acte');
    setStatut('Exercice terminé.');
  };

  const ouvert = !!panneau && !figé;
  const sansAide = aide === 'sans_aide';

  return (
    <div className="app">
      <header className="entete">
        <span className="ref" data-testid="reference">{etat.dossierId}</span>
        <span className="badge etat-brouillon">Brouillon</span>
        <span className="badge badge-sim">Simulation · Données fictives</span>
        <span className="espace" />
        {mesure.etat === 'en_cours' && (
          <button type="button" className="secondaire" onClick={terminer}>Terminer l’exercice</button>
        )}
        <button
          type="button"
          className="discret-btn"
          aria-expanded={animation}
          aria-controls="panneau-animation"
          onClick={() => setAnimation((a) => !a)}
        >
          Animation
        </button>
      </header>

      {mesure.etat === 'preparation' ? (
        <main className="principal-zone">
          <Consigne onOuvrir={ouvertureEffective} />
        </main>
      ) : (
        <main className="principal-zone">
          <div className="barre">
            {sansAide ? (
              <button type="button" className="principal" aria-expanded={ouvert} onClick={() => (ouvert ? fermer() : ouvrir())} disabled={figé}>
                Pièces du dossier
              </button>
            ) : (
              <button type="button" className="principal" aria-expanded={ouvert} onClick={() => ouvrir()} disabled={figé}>
                Vérifier avec les sources
              </button>
            )}
            {peutAnnuler && (
              <button type="button" className="secondaire" onClick={annuler}>Annuler l’insertion</button>
            )}
            <p className="statut" role="status">{statut}</p>
            {etroit && ouvert && (
              <div className="bascule" role="group" aria-label="Affichage">
                <button type="button" aria-pressed={vue === 'acte'} onClick={() => (fermerVueActe(), setVue('acte'))}>Acte</button>
                <button type="button" aria-pressed={vue === 'sources'} onClick={() => setVue('sources')}>Sources</button>
              </div>
            )}
          </div>
          <div
            className={`zone${ouvert ? ' ouverte' : ''}${etroit ? ' etroite' : ''}`}
            ref={zoneRef}
            style={ouvert && !etroit ? { gridTemplateColumns: `${split}% 8px minmax(0, 1fr)` } : undefined}
          >
            <div className="pane pane-acte" hidden={etroit && ouvert && vue !== 'acte'}>
              <Acte
                ref={acteRef}
                etat={etat}
                afficherReperes={!sansAide}
                lectureSeule={figé}
                focusCle={`${etat.session}:${mesure.etat === 'en_cours' ? 'x' : mesure.etat}`}
                onSelection={(rubrique, start, end) => sim.setSelection({ rubrique, start, end })}
                onEdition={(r, t) => sim.editer(r, t)}
                onRepere={(m: Repere) => ouvrir({ point: m.point, refs: m.refs, retouche: m.retouche })}
              />
            </div>
            {ouvert && !etroit && <Separateur valeur={split} onChange={setSplit} conteneur={zoneRef} />}
            {ouvert && (
              <div className="pane pane-sources" hidden={etroit && vue !== 'sources'}>
                {sansAide ? (
                  <PiecesDossier key={panneau!.cle} port={port} onConsultation={() => exercice.enregistrer('consultation')} onFermer={fermer} />
                ) : (
                  <VoletSources
                    key={panneau!.cle}
                    port={port}
                    aide={aide}
                    points={points}
                    onPoint={setPoint}
                    depart={panneau!.depart}
                    onFermer={fermer}
                    onInsere={apresInsertion}
                    onConsultation={() => exercice.enregistrer('consultation')}
                  />
                )}
              </div>
            )}
          </div>
        </main>
      )}

      {animation && (
        <div id="panneau-animation">
          <PanneauAnimation
            sim={sim}
            etat={etat}
            exercice={exercice}
            mesure={mesure}
            onFermer={() => setAnimation(false)}
            onRelecture={() => setRelecture(true)}
          />
        </div>
      )}
      {relecture && <VueRelecture sim={sim} etat={etat} onFermer={() => setRelecture(false)} />}
    </div>
  );

  function fermerVueActe() {
    const r = restaure.current;
    setTimeout(() => acteRef.current?.focusRubrique(r.rubrique, r.start, r.end, r.scrollTop), 0);
  }
}
