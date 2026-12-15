import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  BANDEAU, ENSEIGNEMENT_LIBELLE, ETAPE1, ETAPE2, ETAPE3, ETAPE4, ETAPE5, ETAPE6, LIENS, NAV, NB_ETAPES, P1, PROLOGUE, TITRE_SITE,
  documentDe, type SourceId,
} from './donnees';
import { animer, modeFinal, mouvementReduit } from './mouvement';
import { TEMPS_PLAINTE, TEMPS_PROLOGUE, plainteAffichee, prologueComplet, type Ouverture } from './ouverture';
import { Bouton } from './primitives';
import { Scene, insecable, type Consultation } from './Scene';
import { reveler } from './secret';
import { consulter, parcoursType, sessionInitiale, type Session } from './session';
import { Volet, type ContenuVolet } from './Volet';

const lireEcran = (): number => {
  const m = /^#ecran-(\d+)$/.exec(window.location.hash);
  const n = m ? Number(m[1]) : 0;
  return n >= 0 && n < NB_ETAPES ? n : 0;
};
/** Le prologue ne se joue qu'une fois par session. */
let prologueJoue = false;
const ENSEIGNEMENTS_ETAPES = [ETAPE2.enseignement, ETAPE3.enseignement, ETAPE4.enseignement, ETAPE5.enseignement];

/** L'action de l'étape est-elle faite ? Le bouton d'avancement passe alors en accent. */
export const actionFaite = (ecran: number, s: Session): boolean => {
  switch (ecran) {
    case 1: return s.vueFaite;
    case 2: return s.jetDecide;
    case 3: return s.question !== 'aucune';
    case 4: return s.exo.etat === 'confirme';
    default: return false;
  }
};
const enseignementVisible = (ecran: number, s: Session) =>
  ecran === 4 ? s.exo.choix !== null || s.exo.etat !== 'choix' : actionFaite(ecran, s);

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
        <span aria-hidden="true">{ecran + 1} / {NB_ETAPES}</span>
        <span className="sr-only">Étape {ecran + 1} sur {NB_ETAPES}</span>
      </p>
    </div>
  );
}

export default function App() {
  const [final] = useState(modeFinal);
  const [reduit] = useState(mouvementReduit);
  const [ecran, setEcran] = useState(lireEcran);
  const [sens, setSens] = useState<1 | -1>(1);
  const [session, setSession] = useState<Session>(() => (final ? parcoursType(lireEcran() + 1) : sessionInitiale()));
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [volet, setVolet] = useState<{ contenu: ContenuVolet; depuis: HTMLElement | null } | null>(null);
  const [annonce, setAnnonce] = useState('');
  const [ouv, setOuv] = useState<Ouverture>(() => {
    if (final || lireEcran() !== 0) return plainteAffichee();
    return animer() && !prologueJoue ? { etat: 'prologue', phase: 0, direct: false } : prologueComplet();
  });
  const ouvRef = useRef(ouv);
  ouvRef.current = ouv;
  const minuteries = useRef<number[]>([]);
  const arreterMinuteries = () => { minuteries.current.forEach(clearTimeout); minuteries.current = []; };
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);
  const ecranRef = useRef(ecran);
  ecranRef.current = ecran;

  const maj = useCallback((f: (s: Session) => Session) => setSession(f), []);
  const annoncer = useCallback((m: string) => {
    setAnnonce('');
    window.setTimeout(() => setAnnonce(m), 40);
  }, []);

  const aller = useCallback((n: number) => {
    const c = Math.max(0, Math.min(NB_ETAPES - 1, n));
    if (c === ecranRef.current) return;
    setSens(c > ecranRef.current ? 1 : -1);
    const ancre = `#ecran-${c}`;
    if (window.location.hash !== ancre) window.history.pushState(null, '', `${window.location.search}${ancre}`);
    setEcran(c);
  }, []);
  useEffect(() => {
    const f = () => { const n = lireEcran(); setSens(n >= ecranRef.current ? 1 : -1); setEcran(n); };
    window.addEventListener('hashchange', f);
    window.addEventListener('popstate', f);
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('popstate', f); };
  }, []);

  // Changement d'étape : focus sur la question, consultation et volet refermés, annonces caduques effacées.
  useEffect(() => {
    document.title = `${ecran + 1} / ${NB_ETAPES} · ${TITRE_SITE}`;
    setConsultation(null);
    setVolet(null);
    setAnnonce('');
    if (final) setSession(parcoursType(ecran + 1));
    if (premierRendu.current) { premierRendu.current = false; return; }
    titreRef.current?.focus({ preventScroll: true });
  }, [ecran, final]);

  // ---- Le prologue : cinq secondes, interrompues par le premier geste ----
  useEffect(() => {
    if (ouvRef.current.etat !== 'prologue' || ouvRef.current.phase !== 0) return;
    prologueJoue = true;
    const t = TEMPS_PROLOGUE.map(([phase, ms]) => window.setTimeout(() => setOuv((o) => (o.etat === 'prologue' && !o.direct ? { ...o, phase } : o)), ms));
    let avale = 0;
    // Ce premier geste affiche le prologue complet, sans rien déclencher d'autre.
    const avaler = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    const couper = (e: Event) => {
      avaler(e);
      t.forEach(clearTimeout);
      retirer();
      setOuv((o) => (o.etat === 'prologue' && o.phase < 4 ? prologueComplet() : o));
      window.addEventListener('click', avaler, { capture: true });
      avale = window.setTimeout(() => window.removeEventListener('click', avaler, { capture: true }), 600);
    };
    const fin = window.setTimeout(() => retirer(), TEMPS_PROLOGUE[TEMPS_PROLOGUE.length - 1][1]);
    const retirer = () => {
      window.removeEventListener('pointerdown', couper, { capture: true });
      window.removeEventListener('keydown', couper, { capture: true });
    };
    window.addEventListener('pointerdown', couper, { capture: true });
    window.addEventListener('keydown', couper, { capture: true });
    return () => {
      t.forEach(clearTimeout);
      clearTimeout(fin);
      clearTimeout(avale);
      retirer();
      window.removeEventListener('click', avaler, { capture: true });
    };
  }, []);
  const passerAnimation = () => setOuv((o) => (o.etat === 'prologue' && o.phase < 4 ? prologueComplet() : o));

  // ---- Du prologue à la plainte : même feuille, même place, 2,5 s au plus ----
  const lirePlainte = useCallback(() => {
    arreterMinuteries();
    if (!animer()) { setOuv(plainteAffichee()); return; }
    setOuv({ etat: 'plainte', phase: 'efface' });
    minuteries.current = TEMPS_PLAINTE.map(([phase, ms]) => window.setTimeout(() => setOuv({ etat: 'plainte', phase }), ms));
  }, []);
  useEffect(() => () => arreterMinuteries(), []);
  // Après le début de la visite, un retour au premier écran montre directement la plainte.
  useEffect(() => {
    if (ecran === 0) return;
    arreterMinuteries();
    setOuv((o) => (o.etat === 'plainte' && o.phase === 'fin' ? o : plainteAffichee()));
  }, [ecran]);
  const etatOuverture = ouv.etat;
  const etatPrecedent = useRef(etatOuverture);
  useEffect(() => {
    if (etatPrecedent.current !== etatOuverture && ecranRef.current === 0) titreRef.current?.focus({ preventScroll: true });
    etatPrecedent.current = etatOuverture;
  }, [etatOuverture]);

  const consulterSources = useCallback((c: Consultation) => {
    if (!c.dossier) {
      const docs = c.sources.filter((o): o is SourceId => o !== 'saisie').map(documentDe);
      setSession((s) => consulter(s, docs));
    }
    setConsultation(c);
  }, []);
  const fermerConsultation = useCallback(() => {
    setConsultation((c) => {
      const el = c?.depuis;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 30);
      return null;
    });
  }, []);
  const ouvrirVolet = (contenu: ContenuVolet, e: { currentTarget: HTMLElement }) => setVolet({ contenu, depuis: e.currentTarget });
  const fermerVolet = useCallback(() => {
    setVolet((v) => {
      const el = v?.depuis;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 30);
      return null;
    });
  }, []);

  useEffect(() => {
    const h = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape' && consultation) { ev.preventDefault(); fermerConsultation(); return; }
      if (ev.shiftKey) return;
      const cible = ev.target as HTMLElement | null;
      if (cible?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        if (ecranRef.current === 0 && ouvRef.current.etat === 'prologue') lirePlainte();
        else aller(ecranRef.current + 1);
      }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); aller(ecranRef.current - 1); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [aller, consultation, fermerConsultation, lirePlainte]);

  const s = session;
  const recommencer = () => {
    setSession(sessionInitiale());
    setConsultation(null);
    arreterMinuteries();
    setOuv(prologueComplet());
    aller(0);
  };

  // ---- Colonne gauche ----
  const etapeTitre = [ETAPE1.titre, ETAPE2.titre, ETAPE3.titre, ETAPE4.titre, ETAPE5.titre, ETAPE6.titre][ecran];
  const etapeTexte = ['', ETAPE2.texte, ETAPE3.texte, ETAPE4.texte, ETAPE5.texte, ETAPE6.conclusion][ecran];
  const prologue = ecran === 0 && ouv.etat === 'prologue';
  const propos = prologue ? (
    <div className={`propos prologue${ouv.direct ? ' direct' : ''}`} data-testid="prologue">
      {/* La question entière forme un seul titre, lu d'un seul tenant. */}
      <h1 id="titre-prologue" className="titre-prologue" tabIndex={-1} ref={titreRef as RefObject<HTMLHeadingElement>}>
        {PROLOGUE.titre.map((f, i) => (
          <span key={f} className={`fragment-titre${ouv.phase > i ? ' visible' : ''}`}>{f}{i < PROLOGUE.titre.length - 1 ? ' ' : ''}</span>
        ))}
      </h1>
      <div className="prologue-suite">
        <div className={`recit apparait${ouv.phase >= 4 ? ' visible' : ''}`}>
          {PROLOGUE.intro.map((p) => <p key={p}>{p}</p>)}
        </div>
        <Bouton
          variante="primaire"
          className={`grand apparait apparait-tard${ouv.phase >= 4 ? ' visible' : ''}`}
          onClick={lirePlainte}
          tabIndex={ouv.phase >= 4 ? undefined : -1}
          aria-hidden={ouv.phase >= 4 ? undefined : true}
        >
          {PROLOGUE.bouton}
        </Bouton>
        {ouv.phase < 4 && <button type="button" className="lien passer" onClick={passerAnimation}>{PROLOGUE.passer}</button>}
      </div>
    </div>
  ) : (
    <div className="propos">
      <p className="numero" aria-hidden="true">{ecran + 1}</p>
      <h1 id={`titre-${ecran}`} tabIndex={-1} ref={titreRef as RefObject<HTMLHeadingElement>}>{etapeTitre}</h1>
      {ecran === 0 ? (
        <div className="recit">{ETAPE1.intro.map((p) => <p key={p}>{insecable(p)}</p>)}</div>
      ) : <p className="recit">{etapeTexte}</p>}
      {ecran === 0 && (() => {
        const pret = ouv.etat === 'plainte' && ouv.phase === 'fin';
        return (
          <Bouton
            variante="primaire"
            attendu={pret}
            className={`grand apparait${pret ? ' visible' : ''}`}
            onClick={() => aller(1)}
            tabIndex={pret ? undefined : -1}
            aria-hidden={pret ? undefined : true}
            data-testid="commencer"
          >
            {ETAPE1.bouton}
          </Bouton>
        );
      })()}
      {ecran >= 1 && ecran <= 4 && enseignementVisible(ecran, s) && (
        <div className="enseignement" data-testid="enseignement">
          <p className="enseignement-libelle">{ENSEIGNEMENT_LIBELLE}</p>
          <p className="enseignement-ligne">{ENSEIGNEMENTS_ETAPES[ecran - 1]}</p>
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr', paragraphe: ecran - 1 }, e)}>{LIENS.enSavoirPlus}</button>
        </div>
      )}
      {ecran === 5 && (
        <>
          <div className="enseignements-liste">
            <p className="enseignement-libelle">{ENSEIGNEMENT_LIBELLE}</p>
            <ol>
              {ETAPE6.enseignements.map((t, i) => (
                <li key={t}><button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr', paragraphe: i }, e)}>{t}</button></li>
              ))}
            </ol>
          </div>
          <p><button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mesure' }, e)}>{LIENS.mesure}</button></p>
          <div className="commandes">
            <Bouton onClick={(e) => setConsultation({ sources: ['D1', 'A1', 'A2', ...(s.question === 'posee' ? (['A3'] as SourceId[]) : [])], depuis: e.currentTarget, dossier: true })}>{ETAPE6.revoirSources}</Bouton>
            <Bouton variante="primaire" onClick={recommencer}>{ETAPE6.recommencer}</Bouton>
          </div>
        </>
      )}
    </div>
  );

  // ---- Sous la scène : une consigne, puis le résultat, avec ses commandes ----
  let legende = '';
  let commandes: ReactNode = null;
  if (ecran === 1) {
    legende = s.vue === 'pv' ? ETAPE2.apres : ETAPE2.avant;
    const choisir = (vue: Session['vue']) => {
      setSession((x) => ({ ...x, vue, vueFaite: x.vueFaite || vue === 'pv' }));
      annoncer(vue === 'pv' ? `${ETAPE2.compteurPv}. ${ETAPE2.apres}` : `${ETAPE2.compteurSepare}. ${ETAPE2.avant}`);
    };
    commandes = (
      <div className="bascule" role="group" aria-label={ETAPE2.selecteur}>
        <Bouton aria-pressed={s.vue === 'separe'} onClick={() => choisir('separe')}>{ETAPE2.separe}</Bouton>
        <Bouton variante={s.vueFaite ? 'secondaire' : 'primaire'} attendu={!s.vueFaite} aria-pressed={s.vue === 'pv'} onClick={() => choisir('pv')}>{ETAPE2.dansPv}</Bouton>
      </div>
    );
  } else if (ecran === 2) {
    const dernier = s.passages.filter((p) => !p.correction).slice(-1)[0];
    if (s.jet === 'vide' || s.jet === 'ecriture') legende = s.passages.length ? ETAPE3.transition : ETAPE3.consigne;
    else if (s.jet === 'propose') legende = ETAPE3.aide;
    else if (s.jet === 'garde') legende = `${dernier?.modifie ? ETAPE3.msgModifs : ETAPE3.msgGarde} ${ETAPE3.transition}`;
    else if (s.jet === 'ecarte') {
      legende = ETAPE3.msgEcart;
      commandes = (
        <div className="commandes">
          <Bouton onClick={() => setSession((x) => ({ ...x, jet: 'saisie', edition: '' }))}>{ETAPE3.redigerMoiMeme}</Bouton>
          <Bouton onClick={() => setSession((x) => ({ ...x, jet: 'propose', mots: P1.split(' ').length }))}>{ETAPE3.revoir}</Bouton>
        </div>
      );
    }
  } else if (ecran === 3) {
    if (!s.compare) {
      commandes = <Bouton variante="primaire" attendu onClick={() => setSession((x) => ({ ...x, compare: true }))}>{ETAPE4.comparer}</Bouton>;
    } else if (s.question === 'aucune') {
      legende = `« ${ETAPE4.question} »`;
      commandes = (
        <div className="commandes">
          <Bouton variante="primaire" attendu onClick={poserQuestion}>{ETAPE4.poser}</Bouton>
          <Bouton variante="discret" className="lien-bouton" onClick={() => { setSession((x) => ({ ...x, question: 'passee' })); annoncer(ETAPE4.explicationPassee); }}>{ETAPE4.continuer}</Bouton>
        </div>
      );
    } else if (s.question === 'posee') {
      legende = s.nouvellePrecision ? `${ETAPE4.nouvellePrecision} ${reveler('explicationPosee')}` : reveler('explicationPosee');
      commandes = <Bouton variante="discret" className="lien-bouton" onClick={(e) => consulterSources({ sources: ['A3'], depuis: e.currentTarget, surligner: { A3: '18 h 30' } })}>{ETAPE4.relireReponse}</Bouton>;
    } else {
      legende = ETAPE4.explicationPassee;
      commandes = <Bouton onClick={poserQuestion}>{ETAPE4.poser}</Bouton>;
    }
  } else if (ecran === 4) {
    if (s.exo.etat === 'confirme') {
      legende = ETAPE5.confirmation;
      if (s.avantAjout) {
        commandes = (
          <Bouton onClick={() => {
            setSession((x) => ({ ...x, passages: x.avantAjout ?? x.passages, avantAjout: null, exo: { ...x.exo, etat: 'correction' } }));
            annoncer(ETAPE5.annule);
          }}>{ETAPE5.annuler}</Bouton>
        );
      }
    }
  } else if (ecran === 5) {
    if (!s.passages.length) {
      legende = ETAPE6.vide;
      commandes = <Bouton onClick={() => aller(2)}>{ETAPE6.revenir}</Bouton>;
    } else legende = s.question === 'posee' ? reveler('bilanPosee') : ETAPE6.passee;
  }

  function poserQuestion() {
    setSession((x) => {
      if (x.question === 'posee') return x;
      const dejaCorrige = x.passages.some((p) => p.correction);
      return {
        ...x,
        question: 'posee',
        nouvellePrecision: dejaCorrige,
        // Le brouillon n'est pas touché : l'exercice reprend avec la nouvelle précision.
        exo: x.exo.etat === 'choix' ? x.exo : { etat: 'choix', choix: null, texte: '', edite: false, edition: false },
        avantAjout: dejaCorrige ? null : x.avantAjout,
      };
    });
    annoncer(`${ETAPE4.camille} : ${reveler('A3')} ${reveler('explicationPosee')}`);
  }

  // ---- Bouton d'avancement ----
  const fait = actionFaite(ecran, s);
  const libelleAvancer = prologue ? PROLOGUE.bouton : ecran === 0 ? ETAPE1.bouton : ecran === 3 && s.question === 'posee' ? ETAPE4.avancer : ecran === 4 ? ETAPE5.avancer : NAV.suivant;
  const lienMcr = ecran === 0
    ? <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr', paragraphe: null }, e)}>{LIENS.pourquoi}</button>
    : ecran <= 4 ? <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'mcr', paragraphe: ecran - 1 }, e)}>{LIENS.mcr}</button> : null;

  return (
    <div className={`page ecran-${ecran}${final ? ' sans-mouvement' : ''}${reduit ? ' mouvement-reduit' : ''}`}>
      <header className="bandeau">
        <span className="bandeau-mention">{BANDEAU}</span>
        <nav className="liens-bandeau" aria-label="Explications">
          {lienMcr}
          <button type="button" className="lien" data-ouvre-volet onClick={(e) => ouvrirVolet({ type: 'fonctionnement' }, e)}>{LIENS.fonctionnement}</button>
        </nav>
      </header>
      <main className="principal">
        <div className="visite">
          <div className="colonne-gauche">
            <Fondu cle={`propos-${ecran}${ecran === 0 ? `-${ouv.etat}` : ''}`} sens={sens} className="colonne-propos">{propos}</Fondu>
            {volet && (
              <Volet
                contenu={volet.contenu}
                editeur={s.editeur}
                choisirEditeur={(editeur) => setSession((x) => ({ ...x, editeur }))}
                fermer={fermerVolet}
              />
            )}
          </div>
          <div className="colonne-scene">
            <Scene
              ecran={ecran}
              ouverture={ouv}
              session={s}
              maj={maj}
              annoncer={annoncer}
              consultation={consultation}
              consulterSources={consulterSources}
              fermerConsultation={fermerConsultation}
            />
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
          <Bouton variante="discret" aria-label={NAV.precedentAccessible} onClick={() => aller(ecran - 1)} disabled={ecran === 0}>{NAV.precedent}</Bouton>
          <Bouton
            variante={fait ? 'primaire' : 'secondaire'}
            className="suivant"
            aria-label={libelleAvancer === NAV.suivant ? NAV.suivantAccessible : undefined}
            onClick={() => (prologue ? lirePlainte() : aller(ecran + 1))}
            disabled={ecran === NB_ETAPES - 1}
          >
            {libelleAvancer}
          </Bouton>
        </nav>
      </footer>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="annonce">{annonce}</div>
    </div>
  );
}
