import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { ACCUEIL, CLOTURE, ENSEIGNEMENTS, MENTION_PIED, NB_ECRANS, TITRE_SITE } from './contenu';
import { etatsFinaux, etatsInitiaux, sceneFaite, type Etat2, type Etats } from './etats';
import { GabaritEnseignement } from './Gabarit';
import { Bascule1, Scene1 } from './scenes/Scene1';
import { Scene2 } from './scenes/Scene2';
import { Scene3 } from './scenes/Scene3';
import { Scene4 } from './scenes/Scene4';

const lireEcran = (): number => {
  const m = /^#ecran-(\d+)$/.exec(window.location.hash);
  const n = m ? Number(m[1]) : 0;
  return n >= 0 && n < NB_ECRANS ? n : 0;
};
const modeFinal = (): boolean => new URLSearchParams(window.location.search).get('etat') === 'final';

function Accueil({ titreRef, commencer }: { titreRef: RefObject<HTMLHeadingElement>; commencer(): void }) {
  return (
    <section className="ecran accueil" id="ecran-0" aria-labelledby="titre-0">
      <div className="accueil-texte">
        <p className="surtitre">{ACCUEIL.surtitre}</p>
        <h1 id="titre-0" tabIndex={-1} ref={titreRef} className="titre-accueil">{ACCUEIL.titre}</h1>
        <p className="sous-titre">{ACCUEIL.sousTitre}</p>
        <p className="texte-courant">{ACCUEIL.texte}</p>
        <button type="button" className="action action-attendue grand" onClick={commencer}>{ACCUEIL.bouton}</button>
      </div>
      <figure className="chiffre">
        <p className="chiffre-etiquette">MIrAI Compte Rendu</p>
        <p className="chiffre-valeurs" aria-hidden="true">
          <span className="chiffre-avant">{ACCUEIL.chiffreAvant}</span>
          <span className="chiffre-fleche">→</span>
          <span className="chiffre-apres">{ACCUEIL.chiffreApres}</span>
        </p>
        <figcaption>{ACCUEIL.chiffreTexte}</figcaption>
      </figure>
    </section>
  );
}

function Cloture({ titreRef, revoir }: { titreRef: RefObject<HTMLHeadingElement>; revoir(): void }) {
  return (
    <section className="ecran grille cloture" id="ecran-5" aria-labelledby="titre-5">
      <div>
        <p className="surtitre">Récapitulatif</p>
        <h1 id="titre-5" tabIndex={-1} ref={titreRef}>{CLOTURE.titre}</h1>
        <ol className="recap">
          {ENSEIGNEMENTS.map((e) => (
            <li key={e.n}><span className="recap-n">{e.n}</span>{e.titre}</li>
          ))}
        </ol>
        <button type="button" className="action grand" onClick={revoir}>{CLOTURE.bouton}</button>
      </div>
      <div className="engagements">
        <h2>{CLOTURE.blocTitre}</h2>
        <ol>
          {CLOTURE.engagements.map((t, i) => (
            <li key={t}><span className="recap-n">{i + 1}</span>{t}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function App() {
  const [final] = useState(modeFinal);
  const [ecran, setEcran] = useState(lireEcran);
  const [etats, setEtats] = useState<Etats>(() => (final ? etatsFinaux() : etatsInitiaux()));
  const [annonce, setAnnonce] = useState('');
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  const annoncer = useCallback((m: string) => {
    setAnnonce('');
    window.setTimeout(() => setAnnonce(m), 30);
  }, []);

  const aller = useCallback((n: number) => {
    const c = Math.max(0, Math.min(NB_ECRANS - 1, n));
    const ancre = `#ecran-${c}`;
    if (window.location.hash !== ancre) window.history.pushState(null, '', ancre);
    setEcran(c);
  }, []);

  useEffect(() => {
    const f = () => setEcran(lireEcran());
    window.addEventListener('hashchange', f);
    window.addEventListener('popstate', f);
    return () => {
      window.removeEventListener('hashchange', f);
      window.removeEventListener('popstate', f);
    };
  }, []);

  // Changement d'écran : le focus va au titre, que le lecteur d'écran annonce.
  useEffect(() => {
    document.title = `${ecran + 1} / ${NB_ECRANS} · ${TITRE_SITE}`;
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titreRef.current?.focus({ preventScroll: true });
  }, [ecran]);

  useEffect(() => {
    const h = (ev: KeyboardEvent) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      const cible = ev.target as HTMLElement | null;
      if (cible?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        aller(ecran + 1);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        aller(ecran - 1);
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [ecran, aller]);

  const maj2 = useCallback((f: (e: Etat2) => Etat2) => setEtats((p) => ({ ...p, s2: f(p.s2) })), []);
  const fait = sceneFaite(etats, ecran);
  const suivantEnAvant = ecran >= 1 && ecran <= 4 && fait;

  const rendre = () => {
    switch (ecran) {
      case 0:
        return <Accueil titreRef={titreRef} commencer={() => aller(1)} />;
      case 1:
        return (
          <GabaritEnseignement
            e={ENSEIGNEMENTS[0]}
            titreRef={titreRef}
            fait={fait}
            controle={<Bascule1 etat={etats.s1} maj={(s1) => setEtats((p) => ({ ...p, s1 }))} annoncer={annoncer} />}
          >
            <Scene1 etat={etats.s1} />
          </GabaritEnseignement>
        );
      case 2:
        return (
          <GabaritEnseignement e={ENSEIGNEMENTS[1]} titreRef={titreRef} fait={fait}>
            <Scene2 etat={etats.s2} maj={maj2} annoncer={annoncer} />
          </GabaritEnseignement>
        );
      case 3:
        return (
          <GabaritEnseignement e={ENSEIGNEMENTS[2]} titreRef={titreRef} fait={fait}>
            <Scene3 etat={etats.s3} maj={(s3) => setEtats((p) => ({ ...p, s3 }))} annoncer={annoncer} />
          </GabaritEnseignement>
        );
      case 4:
        return (
          <GabaritEnseignement e={ENSEIGNEMENTS[3]} titreRef={titreRef} fait={fait}>
            <Scene4 etat={etats.s4} maj={(s4) => setEtats((p) => ({ ...p, s4 }))} annoncer={annoncer} />
          </GabaritEnseignement>
        );
      default:
        return (
          <Cloture
            titreRef={titreRef}
            revoir={() => {
              setEtats(etatsInitiaux());
              aller(0);
            }}
          />
        );
    }
  };

  return (
    <div className="page">
      <header className="bandeau">
        <span className="bandeau-sim">Simulation · Données fictives</span>
        <span className="bandeau-titre">{TITRE_SITE}</span>
      </header>
      <main className="contenu" key={ecran}>{rendre()}</main>
      <footer className="pied">
        <button type="button" className="nav nav-prec" onClick={() => aller(ecran - 1)} disabled={ecran === 0}>
          <span aria-hidden="true">←</span> Précédent
        </button>
        <div className="progression">
          <p className="progression-texte" data-testid="progression">
            <span aria-hidden="true">{ecran + 1} / {NB_ECRANS}</span>
            <span className="sr-only">Écran {ecran + 1} sur {NB_ECRANS}</span>
          </p>
          <div className="segments" aria-hidden="true">
            {Array.from({ length: NB_ECRANS }, (_, i) => (
              <span key={i} className={`segment${i < ecran ? ' passe' : ''}${i === ecran ? ' courant' : ''}`} />
            ))}
          </div>
          <p className="mention-pied">{MENTION_PIED}</p>
        </div>
        <button
          type="button"
          className={`nav nav-suiv${suivantEnAvant ? ' action action-attendue' : ''}`}
          onClick={() => aller(ecran + 1)}
          disabled={ecran === NB_ECRANS - 1}
        >
          Suivant <span aria-hidden="true">→</span>
        </button>
      </footer>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="annonce">{annonce}</div>
    </div>
  );
}
