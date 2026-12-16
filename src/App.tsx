import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ECRAN0, ECRAN1, ECRAN2, ECRAN3, ECRAN4, ECRAN5, ETAPES_NOMS, LIENS, NAV, NB_ETAPES, TITRE_SITE } from './donnees';
import { modeFinal, mouvementReduit } from './mouvement';
import { Bouton, Portrait } from './primitives';
import { Scene, insecable } from './Scene';
import { reveler } from './secret';
import { atteignable, inserer, parcoursType, proposition, sessionInitiale, type Session } from './session';
import { Volet, type ContenuVolet } from './Volet';

const lireEcran = (): number => {
  const m = /^#ecran-(\d+)$/.exec(window.location.hash);
  const n = m ? Number(m[1]) : 0;
  return n >= 0 && n < NB_ETAPES ? n : 0;
};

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

/** Progression descriptive. Elle ne contient aucun lien : on ne saute pas une action. */
function Fil({ ecran }: { ecran: number }) {
  const pas = 44;
  const largeur = pas * (NB_ETAPES - 1) + 16;
  return (
    <div className="fil">
      <svg width={largeur} height={20} aria-hidden="true">
        <line x1={8} x2={largeur - 8} y1={10} y2={10} className="fil-fond" />
        <line x1={8} x2={largeur - 8} y1={10} y2={10} className="fil-parcouru" style={{ transform: `scaleX(${ecran / (NB_ETAPES - 1)})` }} />
        {Array.from({ length: NB_ETAPES }, (_, i) => (
          <circle key={i} cx={8 + i * pas} cy={10} r={i === ecran ? 6 : 4} className={i < ecran ? 'passe' : i === ecran ? 'courant' : 'avenir'} />
        ))}
      </svg>
      <p className="fil-texte" data-testid="progression">
        <span aria-hidden="true">{ecran + 1} / {NB_ETAPES} · {ETAPES_NOMS[ecran]}</span>
        <span className="sr-only">Étape {ecran + 1} sur {NB_ETAPES} : {ETAPES_NOMS[ecran]}</span>
      </p>
    </div>
  );
}

/** Un paragraphe dont certains segments sont mis en valeur. */
const Segments = ({ p }: { p: { t: string; fort?: boolean }[] }) => (
  <p>{p.map((seg, j) => (seg.fort ? <strong key={j}>{seg.t}</strong> : <Fragment key={j}>{seg.t}</Fragment>))}</p>
);

export default function App() {
  const [final] = useState(modeFinal);
  const [reduit] = useState(mouvementReduit);
  const [session, setSession] = useState<Session>(() => (final ? parcoursType(lireEcran()) : sessionInitiale()));
  const sessionRef = useRef(session);
  sessionRef.current = session;
  // Un accès direct à une étape sans prérequis ramène à la première action manquante.
  const [ecran, setEcran] = useState(() => (final ? lireEcran() : Math.min(lireEcran(), atteignable(sessionRef.current))));
  const [sens, setSens] = useState<1 | -1>(1);
  const [volet, setVolet] = useState<{ contenu: ContenuVolet; depuis: HTMLElement | null } | null>(null);
  const [annonce, setAnnonce] = useState('');
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);
  const ecranRef = useRef(ecran);
  ecranRef.current = ecran;

  const maj = useCallback((f: (s: Session) => Session) => setSession((x) => { const n = f(x); sessionRef.current = n; return n; }), []);
  const minuterieAnnonce = useRef(0);
  const annoncer = useCallback((m: string) => {
    clearTimeout(minuterieAnnonce.current);
    setAnnonce('');
    if (m) minuterieAnnonce.current = window.setTimeout(() => setAnnonce(m), 40);
  }, []);

  const borne = (n: number) => (final ? n : Math.min(n, atteignable(sessionRef.current)));
  const aller = useCallback((n: number) => {
    const c = borne(Math.max(0, Math.min(NB_ETAPES - 1, n)));
    const ancre = `#ecran-${c}`;
    if (window.location.hash !== ancre) window.history.pushState(null, '', `${window.location.search}${ancre}`);
    if (c === ecranRef.current) return;
    setSens(c > ecranRef.current ? 1 : -1);
    setEcran(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // L'adresse initiale est corrigée si l'étape demandée n'est pas encore accessible.
  useEffect(() => {
    const ancre = `#ecran-${ecran}`;
    if (window.location.hash && window.location.hash !== ancre) window.history.replaceState(null, '', `${window.location.search}${ancre}`);
    const f = () => {
      const voulu = lireEcran();
      const c = borne(voulu);
      if (c !== voulu) window.history.replaceState(null, '', `${window.location.search}#ecran-${c}`);
      setSens(c >= ecranRef.current ? 1 : -1);
      setEcran(c);
    };
    window.addEventListener('hashchange', f);
    window.addEventListener('popstate', f);
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('popstate', f); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement d'étape : focus sur le titre, volet refermé, annonces caduques effacées.
  useEffect(() => {
    document.title = `${ecran + 1} / ${NB_ETAPES} · ${TITRE_SITE}`;
    setVolet(null);
    if (final) setSession(parcoursType(ecran));
    if (premierRendu.current) { premierRendu.current = false; return; }
    titreRef.current?.focus({ preventScroll: true });
  }, [ecran, final]);

  const ouvrirVolet = (contenu: ContenuVolet, e: { currentTarget: HTMLElement }) => setVolet({ contenu, depuis: e.currentTarget });
  const fermerVolet = useCallback(() => {
    setVolet((v) => {
      const el = v?.depuis;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 30);
      return null;
    });
  }, []);

  const s = session;

  // ---- Une seule action principale par écran ; elle fait le travail annoncé puis montre son résultat ----
  const faire = (f: (x: Session) => Session, vers: number | null, message?: string) => {
    const n = f(sessionRef.current);
    sessionRef.current = n;
    setSession(n);
    if (vers !== null) aller(vers);
    if (message) annoncer(message);
  };
  const ouvrirDossier = () => faire((x) => ({ ...x, dossier: true }), 1);
  const comparer = () => faire((x) => ({ ...x, compare: true }), 2, ECRAN1.annonce);
  const poser = () => faire((x) => ({ ...x, question: true }), 3, `${ECRAN3.reponseTitre} : ${reveler('A3')}`);
  const demanderBrouillon = () => faire((x) => ({ ...x, brouillon: true, texte: x.texte || proposition() }), 4);
  const actionRef = useRef<HTMLButtonElement>(null);
  // Le focus reste sur une commande pertinente : l'ajout du passage, au même endroit.
  // Il est posé juste après l'affichage, jamais plus tard, pour ne pas détourner une saisie en cours.
  const [focusAjout, setFocusAjout] = useState(0);
  useEffect(() => { if (focusAjout) actionRef.current?.focus(); }, [focusAjout]);
  const afficherPropos = () => {
    faire((x) => ({ ...x, sourcesVues: true }), null, ECRAN4.annonce);
    setFocusAjout((n) => n + 1);
  };
  const ajouter = () => faire(inserer, 5, ECRAN5.annonce);
  const revenirPassage = () => faire((x) => ({ ...x, sourcesVues: true, relireSources: false, texte: x.insere ?? x.texte }), 4);
  const recommencer = () => {
    // Plus rien de la session précédente, pas même la dernière annonce vocale.
    annoncer('');
    const n = sessionInitiale();
    sessionRef.current = n;
    setSession(n);
    aller(0);
  };

  // ---- Colonne gauche ----
  const etat2 = ecran === 4 && s.sourcesVues;
  const titre = [ECRAN0.titre, ECRAN1.titre, ECRAN2.titre, ECRAN3.titre, etat2 ? ECRAN4.titre2 : ECRAN4.titre, ECRAN5.titre][ecran];
  let texte: ReactNode = null;
  let encadre: ReactNode = null;
  const paragraphes = (ps: string[]) => <div className="recit">{ps.map((p) => <p key={p}>{insecable(p)}</p>)}</div>;
  if (ecran === 0) {
    texte = (
      <div className="recit recit-portrait">
        <Portrait taille={56} className="portrait-recit" />
        <div>{ECRAN0.texte.map((p, i) => <Segments key={i} p={p} />)}</div>
      </div>
    );
  } else if (ecran === 1) {
    texte = paragraphes(ECRAN1.texte);
  } else if (ecran === 2) {
    texte = paragraphes(ECRAN2.texte);
  } else if (ecran === 3) {
    texte = paragraphes([ECRAN3.texte]);
  } else if (ecran === 4) {
    texte = paragraphes(etat2 ? [reveler('relecture'), ECRAN4.texte2] : ECRAN4.texte);
  } else {
    texte = paragraphes(ECRAN5.texte);
    encadre = (
      <button type="button" className="lien lien-volet" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mesure' }, e)}>{LIENS.mesure}</button>
    );
  }
  const propos = (
    <div className="propos">
      <p className="numero" aria-hidden="true">{ecran + 1}</p>
      <h1 tabIndex={-1} ref={titreRef as RefObject<HTMLHeadingElement>}>
        {ecran === 0 ? <>De l’audition au <span className="insecable">procès-verbal</span></> : insecable(titre)}
      </h1>
      {texte}
      {encadre}
    </div>
  );

  // ---- Sous la scène : commandes de modification, en retrait ----
  let legende = '';
  let commandes: ReactNode = null;
  if (etat2) {
    if (!s.edition) {
      commandes = <Bouton variante="discret" className="lien-bouton" onClick={() => maj((x) => ({ ...x, edition: true }))}>{ECRAN4.modifier}</Bouton>;
    } else {
      legende = s.texte.trim() ? '' : ECRAN4.vide;
      commandes = (
        <Bouton variante="discret" className="lien-bouton" disabled={s.texte === proposition()} onClick={() => maj((x) => ({ ...x, texte: proposition() }))}>
          {ECRAN4.reprendre}
        </Bouton>
      );
    }
  } else if (ecran === 3) {
    commandes = (
      <Bouton variante="discret" className="lien-bouton" aria-expanded={s.plainteVisible} onClick={() => maj((x) => ({ ...x, plainteVisible: !x.plainteVisible }))}>
        {s.plainteVisible ? ECRAN3.masquerPlainte : ECRAN3.relirePlainte}
      </Bouton>
    );
  } else if (ecran === 5) {
    commandes = (
      <Bouton variante="discret" className="lien-bouton" onClick={() => maj((x) => ({ ...x, relireSources: !x.relireSources }))}>
        {s.relireSources ? ECRAN5.retourBilan : ECRAN5.relire}
      </Bouton>
    );
  }

  // ---- Bas de page : « Retour », puis l'action principale, toujours au même endroit ----
  let action: ReactNode = null;
  if (ecran === 0) action = <Bouton variante="primaire" className="action" onClick={ouvrirDossier}>{ECRAN0.action}</Bouton>;
  else if (ecran === 1) action = <Bouton variante="primaire" className="action" onClick={comparer}>{ECRAN1.action}</Bouton>;
  // Étape 3 : le bouton est dans le prolongement de la question, à droite.
  else if (ecran === 3) action = <Bouton variante="primaire" className="action" onClick={demanderBrouillon}>{ECRAN3.action}</Bouton>;
  else if (ecran === 4 && !etat2) action = <Bouton variante="primaire" className="action" onClick={afficherPropos}>{ECRAN4.action}</Bouton>;
  else if (ecran === 4) action = <Bouton ref={actionRef} variante="primaire" className="action" onClick={ajouter} disabled={!s.texte.trim()}>{ECRAN4.action2}</Bouton>;
  else if (ecran === 5) action = (
    <>
      <Bouton className="action-secondaire" onClick={revenirPassage}>{ECRAN5.revenir}</Bouton>
      <Bouton variante="primaire" className="action" onClick={recommencer}>{ECRAN5.recommencer}</Bouton>
    </>
  );

  return (
    <div className={`page ecran-${ecran}${final ? ' sans-mouvement' : ''}${reduit ? ' mouvement-reduit' : ''}`}>
      <header className="bandeau">
        <nav className="liens-bandeau" aria-label="Explications">
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr' }, e)}>{LIENS.mcr}</button>
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'fonctionnement' }, e)}>{LIENS.fonctionnement}</button>
        </nav>
      </header>
      <main className="principal">
        <div className="visite">
          <div className="colonne-gauche">
            <Fondu cle={`propos-${ecran}`} sens={sens} className="colonne-propos">{propos}</Fondu>
            {volet && <Volet contenu={volet.contenu} fermer={fermerVolet} />}
          </div>
          <div className="colonne-scene">
            <Scene ecran={ecran} session={s} maj={maj} poser={poser} />
            <div className="legende-ligne">
              {legende && (
                <Fondu cle={legende} sens={1} className="legende-fondu">
                  <p className="legende" data-testid="legende">{legende}</p>
                </Fondu>
              )}
              {commandes}
            </div>
          </div>
        </div>
      </main>
      <footer className="pied">
        <Fil ecran={ecran} />
        <nav className="navigation" aria-label={NAV.nom}>
          {ecran > 0 && ecran < 5 && (
            <Bouton variante="discret" aria-label={NAV.retourAccessible} onClick={() => aller(ecran - 1)}>{NAV.retour}</Bouton>
          )}
          {action}
        </nav>
      </footer>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="annonce">{annonce}</div>
    </div>
  );
}
