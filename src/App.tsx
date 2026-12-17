import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  ANCIENNES_ADRESSES, E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11, ETAPES, LIENS, NAV, NB_ETAPES, PARTIES, TITRE_SITE,
} from './donnees';
import { modeFinal, mouvementReduit } from './mouvement';
import { Bouton, Portrait } from './primitives';
import { Scene, insecable } from './Scene';
import { reveler } from './secret';
import {
  atteignable, inserer, parcoursType, proposition, retenirSynthese, sessionInitiale, syntheseProposee, type Session,
} from './session';
import { Volet, type ContenuVolet } from './Volet';

/** L'adresse désigne une étape par un identifiant lisible ; les anciennes adresses restent valables. */
const lireEtape = (): number => {
  const h = window.location.hash.replace(/^#/, '');
  const i = ETAPES.findIndex((e) => e.id === h);
  if (i >= 0) return i;
  return ANCIENNES_ADRESSES[h] ?? 0;
};
const ancre = (i: number) => `#${ETAPES[i].id}`;

/** Fondu court : l'ancien texte s'efface avant que le nouveau n'apparaisse. */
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

/** Progression descriptive, avec le nom de la partie. Elle ne contient aucun lien : on ne saute pas une action. */
function Fil({ etape }: { etape: number }) {
  const pas = 24;
  const largeur = pas * (NB_ETAPES - 1) + 14;
  const partie = PARTIES.find((p) => etape >= p.de && etape <= p.a)!;
  return (
    <div className="fil">
      <svg width={largeur} height={18} aria-hidden="true">
        <line x1={7} x2={largeur - 7} y1={9} y2={9} className="fil-fond" />
        <line x1={7} x2={largeur - 7} y1={9} y2={9} className="fil-parcouru" style={{ transform: `scaleX(${etape / (NB_ETAPES - 1)})` }} />
        {Array.from({ length: NB_ETAPES }, (_, i) => (
          <circle key={i} cx={7 + i * pas} cy={9} r={i === etape ? 5.5 : 3.5} className={i < etape ? 'passe' : i === etape ? 'courant' : 'avenir'} />
        ))}
      </svg>
      <div className="fil-texte" data-testid="progression">
        <p aria-hidden="true">{etape + 1} / {NB_ETAPES} · {ETAPES[etape].nom}</p>
        <p className="fil-partie" aria-hidden="true">{partie.nom}</p>
        <p className="sr-only">Étape {etape + 1} sur {NB_ETAPES} : {ETAPES[etape].nom}. Partie : {partie.nom}.</p>
      </div>
    </div>
  );
}

const Segments = ({ p }: { p: { t: string; fort?: boolean }[] }) => (
  <p>{p.map((seg, j) => (seg.fort ? <strong key={j}>{seg.t}</strong> : <Fragment key={j}>{seg.t}</Fragment>))}</p>
);

export default function App() {
  const [final] = useState(modeFinal);
  const [reduit] = useState(mouvementReduit);
  // Mode capture : chaque étape montrée une fois son action faite, signalée comme exemple.
  const capture = (i: number) => parcoursType(Math.min(NB_ETAPES - 1, i + 1));
  const [session, setSession] = useState<Session>(() => (final ? capture(lireEtape()) : sessionInitiale()));
  const sessionRef = useRef(session);
  sessionRef.current = session;
  // Un accès direct à une étape sans prérequis ramène à la première action manquante.
  const borne = (n: number) => (final ? n : Math.min(n, atteignable(sessionRef.current)));
  const [etape, setEtape] = useState(() => borne(lireEtape()));
  const [sens, setSens] = useState<1 | -1>(1);
  const [volet, setVolet] = useState<{ contenu: ContenuVolet; depuis: HTMLElement | null } | null>(null);
  const [annonce, setAnnonce] = useState('');
  const titreRef = useRef<HTMLHeadingElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const premierRendu = useRef(true);
  const etapeRef = useRef(etape);
  etapeRef.current = etape;

  const maj = useCallback((f: (s: Session) => Session) => setSession((x) => { const n = f(x); sessionRef.current = n; return n; }), []);
  const minuterieAnnonce = useRef(0);
  const annoncer = useCallback((m: string) => {
    clearTimeout(minuterieAnnonce.current);
    setAnnonce('');
    if (m) minuterieAnnonce.current = window.setTimeout(() => setAnnonce(m), 40);
  }, []);

  const aller = useCallback((n: number) => {
    const c = borne(Math.max(0, Math.min(NB_ETAPES - 1, n)));
    if (window.location.hash !== ancre(c)) window.history.pushState(null, '', `${window.location.search}${ancre(c)}`);
    if (c === etapeRef.current) return;
    setSens(c > etapeRef.current ? 1 : -1);
    setEtape(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // L'adresse est corrigée si elle est ancienne ou si l'étape demandée n'est pas encore accessible.
  useEffect(() => {
    if (window.location.hash !== ancre(etape)) window.history.replaceState(null, '', `${window.location.search}${ancre(etape)}`);
    const f = () => {
      const c = borne(lireEtape());
      if (window.location.hash !== ancre(c)) window.history.replaceState(null, '', `${window.location.search}${ancre(c)}`);
      setSens(c >= etapeRef.current ? 1 : -1);
      setEtape(c);
    };
    window.addEventListener('hashchange', f);
    window.addEventListener('popstate', f);
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('popstate', f); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement d'étape : focus sur le titre, volet refermé.
  useEffect(() => {
    document.title = `${etape + 1} / ${NB_ETAPES} · ${TITRE_SITE}`;
    setVolet(null);
    if (final) setSession(capture(etape));
    if (premierRendu.current) { premierRendu.current = false; return; }
    titreRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etape, final]);

  const ouvrirVolet = (contenu: ContenuVolet, e: { currentTarget: HTMLElement }) => setVolet({ contenu, depuis: e.currentTarget });
  const fermerVolet = useCallback(() => {
    setVolet((v) => {
      const el = v?.depuis;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 30);
      return null;
    });
  }, []);

  // Après un changement d'état sans changement d'étape, le focus reste sur l'action suivante, au même endroit.
  const [focusAction, setFocusAction] = useState(0);
  useEffect(() => { if (focusAction) actionRef.current?.focus(); }, [focusAction]);

  /** Fait le travail annoncé par le bouton, puis montre son résultat. */
  const faire = (f: (x: Session) => Session, vers: number | null, message?: string) => {
    const n = f(sessionRef.current);
    sessionRef.current = n;
    setSession(n);
    if (vers !== null) aller(vers);
    else setFocusAction((k) => k + 1);
    if (message) annoncer(message);
  };
  const recommencer = () => {
    annoncer('');
    const n = sessionInitiale();
    sessionRef.current = n;
    setSession(n);
    aller(0);
  };

  const s = session;

  // ---- L'action principale de chaque étape, nommée par ce qu'elle fait ----
  let action: { libelle: string; faire(): void; desactive?: boolean } | null = null;
  switch (etape) {
    case 0: action = { libelle: E1.action, faire: () => faire((x) => ({ ...x, dossier: true }), 1) }; break;
    case 1: action = { libelle: E2.action, faire: () => faire((x) => ({ ...x, prerempli: true }), 2, E2.annonce) }; break;
    case 2: action = { libelle: E3.action, faire: () => faire((x) => ({ ...x, compare: true }), 3, E3.annonce) }; break;
    case 3:
      action = !s.question
        ? { libelle: E4.action, faire: () => faire((x) => ({ ...x, question: true }), null, `${E4.reponseTitre} : ${reveler('A3')}`) }
        : { libelle: E4.action2, faire: () => faire((x) => ({ ...x, factureOuverte: true }), 4) };
      break;
    case 4:
      action = !s.factureLue
        ? { libelle: E5.action, faire: () => faire((x) => ({ ...x, factureLue: true }), null, E5.annonceLue) }
        : !s.precision
          ? { libelle: E5.action2, faire: () => faire((x) => ({ ...x, precision: true }), null, `${E5.reponseTitre} : ${reveler('R2')}`) }
          : { libelle: E5.action3, faire: () => faire((x) => ({ ...x, brouillon: true, texte: x.texte || proposition() }), 5) };
      break;
    case 5: action = { libelle: E6.action, faire: () => faire((x) => ({ ...x, sourcesVues: true }), 6, E7.annonce) }; break;
    case 6: {
      const remplace = s.insere !== null && s.texte.trim() !== s.insere;
      action = { libelle: remplace ? E7.remplacer : E7.action, faire: () => faire(inserer, 7, E7.annonceInsere), desactive: !s.texte.trim() };
      break;
    }
    case 7:
      action = !s.factureJointe
        ? { libelle: E8.action, faire: () => faire((x) => ({ ...x, factureJointe: true }), null, E8.jointe) }
        : { libelle: E8.action2, faire: () => faire((x) => ({ ...x, syntheseOuverte: true, synthese: x.synthese || syntheseProposee() }), 8) };
      break;
    case 8: action = { libelle: E9.action, faire: () => faire(retenirSynthese, 9, E9.annonce), desactive: !s.synthese.trim() }; break;
    case 9:
      action = !s.transmis
        ? { libelle: E10.action, faire: () => faire((x) => ({ ...x, transmis: x.insere }), null, E10.annonce) }
        : { libelle: E10.action2, faire: () => faire((x) => ({ ...x, bilan: true }), 10) };
      break;
    default: action = { libelle: E11.action, faire: recommencer };
  }

  // Un double clic ne déclenche qu'une action : le bouton change de libellé ou d'étape, le second clic est ignoré.
  const cliquer = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Le second clic d'un double clic (detail > 1) est ignoré ; un clic au clavier (detail 0) passe toujours.
    if (e.detail > 1) return;
    action?.faire();
  };

  // ---- Colonne gauche : l'intérêt de la fonctionnalité, en une ou deux phrases ----
  const titres = [E1.titre, E2.titre, E3.titre, s.question ? E4.titre2 : E4.titre, E5.titre, E6.titre, E7.titre, E8.titre, E9.titre, E10.titre, E11.titre];
  const textes: string[][] = [[], E2.texte, E3.texte, s.question ? [] : E4.texte, E5.texte, E6.texte, E7.texte, E8.texte, E9.texte, E10.texte, E11.texte];
  const propos = (
    <div className="propos">
      <p className="numero" aria-hidden="true">{etape + 1}</p>
      <h1 tabIndex={-1} ref={titreRef as RefObject<HTMLHeadingElement>}>{insecable(titres[etape])}</h1>
      {etape === 0 ? (
        <div className="recit recit-portrait">
          <Portrait taille={56} className="portrait-recit" />
          <div>{E1.texte.map((p, i) => <Segments key={i} p={p} />)}</div>
        </div>
      ) : textes[etape].length > 0 && (
        <div className="recit">{textes[etape].map((p) => <p key={p}>{insecable(p)}</p>)}</div>
      )}
      {etape === 9 && <p className="hypothese">{E10.hypothese}</p>}
      {etape === 10 && (
        <button type="button" className="lien lien-volet" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'benefices' }, e)}>{LIENS.benefices}</button>
      )}
    </div>
  );

  // ---- Sous la scène : commandes de modification, en retrait ----
  let commandes: ReactNode = null;
  let legende = '';
  if (etape === 6) {
    if (!s.edition) commandes = <Bouton variante="discret" className="lien-bouton" onClick={() => maj((x) => ({ ...x, edition: true }))}>{E7.modifier}</Bouton>;
    else commandes = (
      <Bouton variante="discret" className="lien-bouton" disabled={s.texte === proposition()} onClick={() => maj((x) => ({ ...x, texte: proposition() }))}>{E7.reprendre}</Bouton>
    );
    legende = !s.texte.trim() ? E7.vide : s.insere !== null && s.texte.trim() !== s.insere ? E7.dejaInsere : '';
  } else if (etape === 8) {
    if (!s.syntheseEdition) commandes = <Bouton variante="discret" className="lien-bouton" onClick={() => maj((x) => ({ ...x, syntheseEdition: true }))}>{E9.modifier}</Bouton>;
    else commandes = (
      <Bouton variante="discret" className="lien-bouton" disabled={s.synthese === syntheseProposee()} onClick={() => maj((x) => ({ ...x, synthese: syntheseProposee() }))}>{E9.reprendre}</Bouton>
    );
    legende = !s.synthese.trim() ? E9.vide : '';
  }

  return (
    <div className={`page etape-${etape}${final ? ' sans-mouvement' : ''}${reduit ? ' mouvement-reduit' : ''}`}>
      <header className="bandeau">
        <nav className="liens-bandeau" aria-label="Explications">
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr' }, e)}>{LIENS.mcr}</button>
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'fonctionnement' }, e)}>{LIENS.fonctionnement}</button>
        </nav>
      </header>
      <main className="principal">
        <div className="visite">
          <div className="colonne-gauche">
            <Fondu cle={`propos-${etape}-${titres[etape]}`} sens={sens} className="colonne-propos">{propos}</Fondu>
            {volet && <Volet contenu={volet.contenu} fermer={fermerVolet} />}
          </div>
          <div className="colonne-scene">
            <Scene etape={etape} session={s} maj={maj} />
            <div className="legende-ligne">
              {legende && <p className="legende" data-testid="legende">{legende}</p>}
              {commandes}
            </div>
          </div>
        </div>
      </main>
      <footer className="pied">
        <Fil etape={etape} />
        <nav className="navigation" aria-label={NAV.nom}>
          {etape > 0 && <Bouton variante="discret" aria-label={NAV.retourAccessible} onClick={() => aller(etape - 1)}>{NAV.retour}</Bouton>}
          {action && (
            <Bouton ref={actionRef} variante="primaire" className="action" onClick={cliquer} disabled={action.desactive}>{action.libelle}</Bouton>
          )}
        </nav>
      </footer>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="annonce">{annonce}</div>
    </div>
  );
}
