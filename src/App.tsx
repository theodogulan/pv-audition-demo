import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { BANDEAU, BANDEAU_THEODO, CLOTURE, COMPARAISON, DECISIONS, ENSEIGNEMENTS, JET, MESURE, NAVIGATION, NB_ECRANS, numeroAccessible, progressionAccessible, TITRE_SITE, VUES } from './contenu';
import { etatsFinaux, etatsInitiaux, sceneFaite, type Etat1, type Etats } from './etats';
import { modeFinal, mouvementReduit } from './mouvement';
import { Bouton } from './primitives';
import { Ouverture } from './Ouverture';
import { Scene } from './Scene';

const lireEcran = (): number => {
  const m = /^#ecran-(\d+)$/.exec(window.location.hash);
  const n = m ? Number(m[1]) : 0;
  return n >= 0 && n < NB_ECRANS ? n : 0;
};

function ProposEnseignement({ n, titreRef }: { n: number; titreRef: RefObject<HTMLHeadingElement> }) {
  const e = ENSEIGNEMENTS[n - 1];
  return (
    <div className="propos">
      <p className="numero" aria-hidden="true">{e.n}</p>
      <h1 id={`titre-${n}`} tabIndex={-1} ref={titreRef} aria-label={numeroAccessible(e.n, e.titre)}>{e.titre}</h1>
      <div className="bloc">
        <h2>{e.mcrTitre}</h2>
        <p>{e.mcr}</p>
      </div>
      <div className="bloc">
        <h2>{e.porteeTitre}</h2>
        <p>{e.portee}</p>
      </div>
    </div>
  );
}

function ProposCloture({ titreRef, revoir }: { titreRef: RefObject<HTMLHeadingElement>; revoir(): void }) {
  return (
    <div className="propos">
      <p className="numero numero-texte" aria-hidden="true">Fin</p>
      <h1 id="titre-5" tabIndex={-1} ref={titreRef}>{CLOTURE.titre}</h1>
      <div className="points-retenir">
        <h2>{CLOTURE.pointsTitre}</h2>
        <ol>
          {CLOTURE.points.map((t, i) => <li key={t}><span className="point-n">{i + 1}</span>{t}</li>)}
        </ol>
      </div>
      <Bouton variante="primaire" attendu className="grand" onClick={revoir}>{CLOTURE.bouton}</Bouton>
    </div>
  );
}

/** Fondu croisé court avec un glissement de 12 px ; en arrière, le mouvement s'inverse. */
function Fondu({ cle, sens, children, className }: { cle: string; sens: 1 | -1; children: ReactNode; className: string }) {
  const [sortant, setSortant] = useState<{ cle: string; node: ReactNode } | null>(null);
  const dernier = useRef<{ cle: string; node: ReactNode }>({ cle, node: children });
  useLayoutEffect(() => {
    if (dernier.current.cle !== cle) {
      const precedent = dernier.current;
      setSortant(precedent);
      const t = window.setTimeout(() => setSortant(null), 260);
      dernier.current = { cle, node: children };
      return () => clearTimeout(t);
    }
    dernier.current = { cle, node: children };
  });
  return (
    <div className={`fondu ${className} sens-${sens > 0 ? 'avant' : 'arriere'}`}>
      {sortant && <div className="fondu-sortant" aria-hidden="true" key={`s-${sortant.cle}`}>{sortant.node}</div>}
      <div className="fondu-entrant" key={cle}>{children}</div>
    </div>
  );
}

function Fil({ ecran }: { ecran: number }) {
  const pas = 44;
  const largeur = pas * (NB_ECRANS - 1) + 16;
  return (
    <div className="fil">
      <svg width={largeur} height={20} aria-hidden="true">
        <line x1={8} x2={largeur - 8} y1={10} y2={10} className="fil-fond" />
        <line x1={8} x2={largeur - 8} y1={10} y2={10} className="fil-parcouru" style={{ transform: `scaleX(${ecran / (NB_ECRANS - 1)})` }} />
        {Array.from({ length: NB_ECRANS }, (_, i) => (
          <circle key={i} cx={8 + i * pas} cy={10} r={i === ecran ? 6 : 4} className={i < ecran ? 'passe' : i === ecran ? 'courant' : 'avenir'} />
        ))}
      </svg>
      <p className="fil-texte" data-testid="progression">
        <span aria-hidden="true">{ecran + 1} / {NB_ECRANS}</span>
        <span className="sr-only">{progressionAccessible(ecran + 1)}</span>
      </p>
    </div>
  );
}

function Legende({ texte }: { texte: string }) {
  return (
    <Fondu cle={texte} sens={1} className="legende-fondu">
      <p className="legende" data-testid="legende">{texte}</p>
    </Fondu>
  );
}

/** Sous l'illustration : la consigne, puis le résultat une fois l'action faite. */
function texteLegende(ecran: number, e: Etats): string | null {
  switch (ecran) {
    case 1: return !e.s1.fait ? VUES.consigne : e.s1.mode === 'acte' ? VUES.resultatPv : VUES.resultatSepare;
    case 2:
      if (e.s2.phase === 'vide') return e.s2.ecarte ? JET.apresEcart : JET.consigne;
      return e.s2.phase === 'garde' ? JET.apresGarde : JET.apresAffichage;
    case 3: return e.s3.choix ? DECISIONS[e.s3.choix].explication : COMPARAISON.consigne;
    case 4: return e.s4.ouvert ? MESURE.apres : MESURE.consigne;
    case 5: return CLOTURE.sousPv;
    default: return null;
  }
}

function Bascule({ s1, maj, annoncer }: { s1: Etat1; maj(e: Etat1): void; annoncer(m: string): void }) {
  const choisir = (mode: Etat1['mode']) => {
    const fait = s1.fait || mode === 'acte';
    maj({ ...s1, mode, fait, copie: true });
    if (fait) annoncer(mode === 'acte' ? VUES.resultatPv : VUES.resultatSepare);
  };
  return (
    <div className="bascule" role="group" aria-label={VUES.selecteur}>
      <Bouton variante="secondaire" aria-pressed={s1.mode === 'apart'} onClick={() => choisir('apart')}>{VUES.separe}</Bouton>
      <Bouton variante={s1.fait ? 'secondaire' : 'primaire'} attendu={!s1.fait} aria-pressed={s1.mode === 'acte'} onClick={() => choisir('acte')}>{VUES.dansPv}</Bouton>
    </div>
  );
}

export default function App() {
  const [final] = useState(modeFinal);
  const [reduit] = useState(mouvementReduit);
  const [ecran, setEcran] = useState(lireEcran);
  const [sens, setSens] = useState<1 | -1>(1);
  const [etats, setEtats] = useState<Etats>(() => (final ? etatsFinaux() : etatsInitiaux()));
  const [annonce, setAnnonce] = useState('');
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);
  const ecranRef = useRef(ecran);
  ecranRef.current = ecran;

  const annoncer = useCallback((m: string) => {
    setAnnonce('');
    window.setTimeout(() => setAnnonce(m), 40);
  }, []);

  const aller = useCallback((n: number) => {
    const c = Math.max(0, Math.min(NB_ECRANS - 1, n));
    if (c === ecranRef.current) return;
    setSens(c > ecranRef.current ? 1 : -1);
    const ancre = `#ecran-${c}`;
    if (window.location.hash !== ancre) window.history.pushState(null, '', `${window.location.search}${ancre}`);
    setEcran(c);
  }, []);

  useEffect(() => {
    const f = () => {
      const n = lireEcran();
      setSens(n >= ecranRef.current ? 1 : -1);
      setEcran(n);
    };
    window.addEventListener('hashchange', f);
    window.addEventListener('popstate', f);
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('popstate', f); };
  }, []);

  useEffect(() => {
    document.title = `${ecran + 1} / ${NB_ECRANS} · ${TITRE_SITE}`;
    setAnnonce(''); // une annonce de l'écran précédent devient caduque
    if (premierRendu.current) { premierRendu.current = false; return; }
    titreRef.current?.focus({ preventScroll: true });
  }, [ecran]);

  useEffect(() => {
    const h = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      const cible = ev.target as HTMLElement | null;
      if (cible?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); aller(ecranRef.current + 1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); aller(ecranRef.current - 1); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [aller]);

  const fait = sceneFaite(etats, ecran);
  const suivantEnAvant = ecran >= 1 && ecran <= 4 && fait;
  const legende = texteLegende(ecran, etats);

  let propos: ReactNode = null;
  if (ecran >= 1 && ecran <= 4) propos = <ProposEnseignement n={ecran} titreRef={titreRef} />;
  else if (ecran === 5) {
    propos = (
      <ProposCloture
        titreRef={titreRef}
        revoir={() => { setEtats(etatsInitiaux()); aller(0); }}
      />
    );
  }

  return (
    <div className={`page ecran-${ecran}${final ? ' sans-mouvement' : ''}${reduit ? ' mouvement-reduit' : ''}`}>
      <header className="bandeau">
        <span>{BANDEAU}</span>
        <span className="bandeau-theodo">{BANDEAU_THEODO}</span>
      </header>
      <main className="principal">
        <div className="visite">
          <Fondu cle={`propos-${ecran}`} sens={sens} className="colonne-propos">{propos}</Fondu>
          <div className="colonne-scene">
            <Scene ecran={ecran} etats={etats} setEtats={setEtats} annoncer={annoncer} />
            <div className="legende-ligne">
              {ecran === 1 && <Bascule s1={etats.s1} maj={(s1) => setEtats((p) => ({ ...p, s1 }))} annoncer={annoncer} />}
              {legende && <Legende texte={legende} />}
            </div>
          </div>
        </div>
        <Ouverture actif={ecran === 0} titreRef={ecran === 0 ? titreRef : { current: null }} commencer={() => aller(1)} />
      </main>
      <footer className="pied">
        <Fil ecran={ecran} />
        <nav className="navigation" aria-label={NAVIGATION.nom}>
          <Bouton variante="discret" aria-label={NAVIGATION.precedentAccessible} onClick={() => aller(ecran - 1)} disabled={ecran === 0}>{NAVIGATION.precedent}</Bouton>
          <Bouton
            variante={suivantEnAvant ? 'primaire' : 'secondaire'}
            className="suivant"
            aria-label={NAVIGATION.suivantAccessible}
            onClick={() => aller(ecran + 1)}
            disabled={ecran === NB_ECRANS - 1}
          >
            {NAVIGATION.suivant}
          </Bouton>
        </nav>
      </footer>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="annonce">{annonce}</div>
    </div>
  );
}
