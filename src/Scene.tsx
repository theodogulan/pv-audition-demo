// La scène : la feuille du PV, toujours présente, et à sa droite la colonne des sources.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  A2, BILAN, EDITEURS, ERREUR, ETAPE1, ETAPE2, ETAPE3, ETAPE5, ETAPE6, FEUILLE, FRAGMENTS_P1, MOTS_P1, NOM_SOURCE, P1, PLAINTE, PROLOGUE,
  documentDe, type Origine, type SourceId,
} from './donnees';
import { animer, courbe, pause, relatif, type Jeton, type Rect } from './mouvement';
import { Bouton, Onde, Surligne, Portrait } from './primitives';
import { Frise } from './Frise';
import type { Ouverture } from './ouverture';
import { reveler } from './secret';
import { aucuneAction, appliquerAjout, bilan, idPassage, planAjout, reformulation, type Passage, type Session } from './session';

export type Maj = (f: (s: Session) => Session) => void;
export interface Consultation {
  sources: Origine[];
  /** Élément d'où part la consultation : le focus y revient au retour. */
  depuis: HTMLElement | null;
  /** Fragments du PV reliés chacun à une source. */
  liens?: { el: HTMLElement; source: SourceId }[];
  surligner?: Partial<Record<SourceId, string>>;
  texteSaisie?: string;
  /** « Revoir les sources » : tout le dossier, sans compter de consultation. */
  dossier?: boolean;
}

/** Espaces insécables dans les horaires : « 18 h 30 » ne se coupe jamais en fin de ligne. */
export const insecable = (t: string) => t.replace(/(\d+) h(?: (\d+))?/g, (_, h, m) => (m ? `${h}\u00a0h\u00a0${m}` : `${h}\u00a0h`));
const texteSource = (id: SourceId): string => (id === 'D1' ? PLAINTE.D1 : id === 'A1' ? PLAINTE.A1 : id === 'A2' ? A2 : reveler('A3'));
const CHAMPS = [
  { label: 'Identité', valeur: PLAINTE.identite },
  { label: 'Date', valeur: PLAINTE.date },
  { label: 'Lieu', valeur: PLAINTE.lieu },
];

interface Trait { id: string; d: string; couleur: 'encre' | 'douce'; }
const extremites = (d: string): [number, number][] => {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return n.length >= 8 ? [[n[0], n[1]], [n[n.length - 2], n[n.length - 1]]] : [];
};
function TraitSvg({ t, anime: doitAnimer }: { t: Trait; anime: boolean }) {
  const [trace, setTrace] = useState(!doitAnimer);
  useEffect(() => {
    if (!doitAnimer) { setTrace(true); return; }
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setTrace(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [doitAnimer]);
  return (
    <g className={`trait-groupe trait-${t.couleur}${trace ? ' trace' : ''}`}>
      <path d={t.d} pathLength={1} className="trait" />
      {extremites(t.d).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} className="trait-point" />)}
    </g>
  );
}

/** Un extrait de source, en police du PV, avec son passage surligné. */
function CarteSource({ id, surligne, anime, refSurligne, etiquette }: {
  id: SourceId; surligne?: string; anime?: boolean; refSurligne?(el: HTMLElement | null): void; etiquette?: string;
}) {
  const texte = insecable(texteSource(id));
  surligne = surligne ? insecable(surligne) : surligne;
  const i = surligne ? texte.indexOf(surligne) : -1;
  return (
    <figure className="source" data-source={id} data-testid={`source-${id}`}>
      <figcaption>{(id === 'D1' || id === 'A1' || id === 'A3') && <Portrait taille={22} />}{etiquette ?? NOM_SOURCE[id]}</figcaption>
      <blockquote>
        « {i >= 0 ? (
          <>
            {texte.slice(0, i)}
            <span ref={refSurligne} className="passage-source"><Surligne texte={surligne!} anime={anime} /></span>
            {texte.slice(i + surligne!.length)}
          </>
        ) : <span ref={refSurligne}>{texte}</span>} »
      </blockquote>
    </figure>
  );
}

interface Props {
  ecran: number;
  ouverture: Ouverture;
  session: Session;
  maj: Maj;
  annoncer(m: string): void;
  consultation: Consultation | null;
  consulterSources(c: Consultation): void;
  fermerConsultation(): void;
}

export function Scene({ ecran, ouverture, session: s, maj, annoncer, consultation, consulterSources, fermerConsultation }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pret, setPret] = useState(false);
  const [polices, setPolices] = useState(0);
  useLayoutEffect(() => {
    const el = scene.current;
    if (!el) return;
    const maj2 = () => setTaille({ w: el.clientWidth, h: el.clientHeight });
    maj2();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(maj2) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    if (pret || taille.w === 0) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setPret(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [taille.w, pret]);
  useEffect(() => { document.fonts?.ready.then(() => setPolices((n) => n + 1)); }, []);

  // ---- Géométrie ----
  const W = taille.w || 717;
  const H = taille.h || 560;
  const SW = Math.min(416, Math.round(W * 0.58));
  const SH = Math.round(SW * 1.414);
  const xc = Math.max(0, Math.round((W - SW) / 2));
  const colX = SW + 24;
  const colW = Math.max(220, W - colX);
  const outilW = Math.max(200, W - SW - 28);
  const fx = !consultation && (ecran === 0 || (ecran === 1 && s.vue === 'pv')) ? xc : 0;

  // ---- Références ----
  const feuilleRef = useRef<HTMLDivElement>(null);
  const enteteRef = useRef<HTMLDivElement>(null);
  const brouillonRef = useRef<HTMLDivElement>(null);
  const fragRefs = useRef<(HTMLElement | null)[]>([]);
  const surligneRefs = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const repereRefs = useRef<(HTMLElement | null)[]>([]);
  const heureRefs = useRef<{ heure: string; el: HTMLElement | null; source: SourceId }[]>([]);
  const annotRefs = useRef<(HTMLElement | null)[]>([]);
  const proposerRef = useRef<HTMLButtonElement>(null);
  const gesteRef = useRef<HTMLButtonElement>(null);
  heureRefs.current = [];

  // ================= Étape 1 : le prologue, puis la plainte sur la même feuille =================
  const prologue = ecran === 0 && ouverture.etat === 'prologue';
  const phaseP = ouverture.etat === 'prologue' ? ouverture.phase : 4;
  const phasePl = ouverture.etat === 'plainte' ? ouverture.phase : null;
  /** Les traits du prologue restent sur la feuille jusqu'à ce qu'ils s'effacent pour la plainte. */
  const traitsPrologue = prologue || phasePl === 'efface';
  const plainteVisible = !prologue && phasePl !== 'efface';

  // ================= Étape 3 : le premier texte =================
  const jeton = useRef<Jeton>({ annule: false });
  const justeEcrit = useRef(false);
  const proposer = useCallback(async () => {
    if (!animer()) {
      maj((x) => ({ ...x, jet: 'propose', mots: MOTS_P1.length }));
      annoncer(`${ETAPE3.etat}. ${P1}`);
      setTimeout(() => gesteRef.current?.focus(), 30);
      return;
    }
    const j: Jeton = { annule: false };
    jeton.current = j;
    justeEcrit.current = true;
    maj((x) => ({ ...x, jet: 'ecriture', mots: 0 }));
    await pause(320);
    for (let k = 1; k <= MOTS_P1.length; k++) {
      if (j.annule) return;
      maj((x) => ({ ...x, mots: k }));
      await pause(70);
    }
    if (j.annule) return;
    maj((x) => ({ ...x, jet: 'propose', mots: MOTS_P1.length }));
    annoncer(`${ETAPE3.etat}. ${P1}`);
    setTimeout(() => gesteRef.current?.focus(), 250);
  }, [maj, annoncer]);
  useEffect(() => {
    if (ecran === 2) return;
    jeton.current.annule = true;
    justeEcrit.current = false;
    maj((x) => (x.jet === 'ecriture' ? { ...x, jet: 'propose', mots: MOTS_P1.length } : x));
  }, [ecran, maj]);

  const garder = () => {
    justeEcrit.current = false;
    maj((x) => (x.passages.some((p) => p.texte === P1 && !p.correction)
      ? { ...x, jet: 'garde', jetDecide: true }
      : { ...x, jet: 'garde', jetDecide: true, passages: [...x.passages, { id: idPassage(), texte: P1, sources: ['D1', 'A2'], modifie: false, correction: false }] }));
    annoncer(`${ETAPE3.msgGarde} ${ETAPE3.transition}`);
  };
  const garderEdition = (saisie: boolean) => {
    maj((x) => {
      const texte = x.edition.trim();
      if (!texte) return { ...x, jet: 'ecarte', jetDecide: true, edition: '' };
      const p: Passage = { id: idPassage(), texte, sources: saisie ? ['saisie'] : ['D1', 'A2'], modifie: !saisie && texte !== P1, correction: false };
      return { ...x, jet: 'garde', jetDecide: true, edition: '', passages: [...x.passages.filter((q) => q.correction || q.texte !== P1), p] };
    });
    annoncer(`${saisie ? ETAPE3.msgGarde : ETAPE3.msgModifs} ${ETAPE3.transition}`);
  };
  const ecarter = () => {
    justeEcrit.current = false;
    maj((x) => ({ ...x, jet: 'ecarte', jetDecide: true }));
    annoncer(ETAPE3.msgEcart);
  };

  // ================= Étape 4 : la réponse de Camille Moreau =================
  const [arriveeA3, setArriveeA3] = useState<'onde' | 'ecrit' | 'fin'>('fin');
  const questionPrecedente = useRef(s.question);
  useEffect(() => {
    const avant = questionPrecedente.current;
    questionPrecedente.current = s.question;
    if (s.question !== 'posee' || avant === 'posee' || ecran !== 3 || !animer()) return;
    setArriveeA3('onde');
    const t = [window.setTimeout(() => setArriveeA3('ecrit'), 650), window.setTimeout(() => setArriveeA3('fin'), 2100)];
    return () => t.forEach(clearTimeout);
  }, [s.question, ecran]);
  const compareAnime = useRef(false);
  const comparePrecedent = useRef(s.compare);
  if (s.compare !== comparePrecedent.current) { compareAnime.current = s.compare && animer(); comparePrecedent.current = s.compare; }
  useEffect(() => { if (ecran !== 3) compareAnime.current = false; }, [ecran]);

  // ================= Étape 5 : l'exercice de relecture =================
  const posee = s.question === 'posee';
  const sourceHoraire: SourceId = posee ? 'A3' : 'A1';
  const ouvrirSource = (id: SourceId, el: HTMLElement | null, surligne?: string) =>
    consulterSources({ sources: [id], depuis: el, surligner: surligne ? { [id]: surligne } : undefined });
  const retourTexte = (choix: 'fidele' | 'precise') =>
    posee ? reveler(choix === 'fidele' ? 'retourFidele' : 'retourPrecise') : ETAPE5.retourPassee;
  const choisirExo = (choix: 'fidele' | 'precise') => {
    if (choix === 'fidele') {
      maj((x) => ({ ...x, exo: { ...x.exo, etat: 'retour', choix } }));
    } else {
      maj((x) => ({ ...x, exo: { etat: 'correction', choix, texte: reformulation(x), edite: false, edition: false } }));
    }
    annoncer(retourTexte(choix));
  };
  const plan = ecran === 4 && s.exo.etat === 'apercu' ? planAjout(s) : null;
  const ajouter = (emplacement: 'remplacer' | 'avant' | 'apres' | 'ajouter') => {
    maj((x) => appliquerAjout(x, emplacement));
    annoncer(ETAPE5.confirmation);
  };

  // ---- Rendu d'un texte du PV : les horaires ouvrent leurs sources ----
  const avecHoraires = (texte: string, sources: Origine[]): ReactNode[] => {
    const morceaux: ReactNode[] = [];
    const motif = /18 h 30|19 h/g;
    let dernier = 0;
    let m: RegExpExecArray | null;
    while ((m = motif.exec(texte))) {
      morceaux.push(texte.slice(dernier, m.index));
      const heure = m[0];
      const source: SourceId = heure === '19 h' ? 'A2' : sources.includes('A3') ? 'A3' : 'A1';
      const entree = { heure, el: null as HTMLElement | null, source };
      heureRefs.current.push(entree);
      morceaux.push(
        <button
          key={m.index}
          type="button"
          className="horaire"
          ref={(el) => { entree.el = el; }}
          aria-label={`${heure}, voir ${NOM_SOURCE[source]}`}
          onClick={(e) => ouvrirSource(source, e.currentTarget, heure === '19 h' ? '19 h' : source === 'A1' ? 'vers 18 h 30' : '18 h 30')}
        >
          {heure}
        </button>,
      );
      dernier = m.index + heure.length;
    }
    morceaux.push(texte.slice(dernier));
    return morceaux;
  };

  const repere = (p: Passage, i: number) => {
    const noms = Array.from(new Set(p.sources.map((o) => NOM_SOURCE[o])));
    return (
      <button
        type="button"
        className="repere"
        ref={(el) => { repereRefs.current[i] = el; }}
        aria-label={`Voir les sources du passage : ${noms.join(', ')}${p.modifie ? `. ${FEUILLE.modifie}` : ''}`}
        onClick={(e) => {
          const srcs = p.sources.filter((o): o is SourceId => o !== 'saisie');
          consulterSources({ sources: p.sources, depuis: e.currentTarget, texteSaisie: p.sources.includes('saisie') ? p.texte : undefined, surligner: Object.fromEntries(srcs.map((x) => [x, x === 'D1' ? 'Le 17 juin, place des Tilleuls.' : x === 'A1' ? 'vers 18 h 30' : x === 'A2' ? 'le vélo n’était plus là' : '18 h 30'])) });
        }}
      >
        {noms.map((n) => <span key={n}>{n}</span>)}
        {p.modifie && <span className="repere-modifie">{FEUILLE.modifie}</span>}
      </button>
    );
  };

  // ---- La rubrique « Circonstances » ----
  const phraseProposee = () => {
    const noeuds: ReactNode[] = [];
    let reste = P1;
    FRAGMENTS_P1.forEach((f, i) => {
      const k = reste.indexOf(f.fragment);
      noeuds.push(reste.slice(0, k));
      noeuds.push(<span key={i} className={`fragment${consultation?.liens ? ' lie' : ''}`} ref={(el) => { fragRefs.current[i] = el; }}>{f.fragment}</span>);
      reste = reste.slice(k + f.fragment.length);
    });
    noeuds.push(reste);
    return (
      <span
        className="phrase-proposee"
        role="button"
        tabIndex={0}
        aria-label={`${ETAPE3.phraseAccessible} : ${P1}`}
        data-testid="phrase-proposee"
        onClick={(e) => ouvrirPhrase(e.currentTarget)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirPhrase(e.currentTarget); } }}
      >
        {noeuds}
      </span>
    );
  };
  const ouvrirPhrase = (el: HTMLElement) => {
    consulterSources({
      sources: ['D1', 'A2'],
      depuis: el,
      liens: FRAGMENTS_P1.map((f, i) => ({ el: fragRefs.current[i]!, source: f.source })).filter((l) => l.el),
      surligner: { D1: 'Le 17 juin, place des Tilleuls.', A2: 'le vélo n’était plus là' },
    });
  };

  const zoneEdition = (saisie: boolean) => (
    <div className="edition">
      <textarea
        className="champ-pv"
        aria-label={FEUILLE.rubrique}
        rows={4}
        autoFocus
        value={s.edition}
        onChange={(e) => { const v = e.target.value; maj((x) => ({ ...x, edition: v })); }}
      />
      <div className="gestes-jet">
        <Bouton variante="primaire" onClick={() => garderEdition(saisie)}>{saisie ? ETAPE3.ajouter : ETAPE3.garderModifs}</Bouton>
      </div>
    </div>
  );

  const rubrique = (): ReactNode => {
    const enCours: ReactNode[] = [];
    if (ecran === 2) {
      if (s.jet === 'vide' && !s.passages.length) {
        enCours.push(
          <div className="jet-vide" key="vide">
            <Onde largeur={Math.min(240, SW - 140)} hauteur={24} intensite={0.32} />
            <Bouton variante="primaire" attendu onClick={proposer} ref={proposerRef}>{ETAPE3.bouton}</Bouton>
          </div>,
        );
      } else if (s.jet === 'ecriture') {
        enCours.push(
          <p className="texte-pv" key="ecriture" aria-busy="true">
            <span className="onde-ecriture"><Onde largeur={Math.min(240, SW - 140)} hauteur={24} intensite={1} resorbee={s.mots > 0} dureeResorption={450} /></span>
            {MOTS_P1.slice(0, s.mots).join(' ')}
            {s.mots > 0 && <span className="curseur" aria-hidden="true" />}
          </p>,
        );
      } else if (s.jet === 'propose') {
        enCours.push(
          <div key="propose">
            <p className="texte-pv">{phraseProposee()}</p>
            <div className={`gestes-jet${justeEcrit.current ? ' montent' : ''}`}>
              <span className="etiquette-jet">{ETAPE3.etat}</span>
              <span className="gestes">
                <Bouton ref={gesteRef} onClick={garder}>{ETAPE3.garder}</Bouton>
                <Bouton onClick={() => maj((x) => ({ ...x, jet: 'modif', edition: P1 }))}>{ETAPE3.modifier}</Bouton>
                <Bouton onClick={ecarter}>{ETAPE3.ecarter}</Bouton>
              </span>
            </div>
          </div>,
        );
      } else if (s.jet === 'modif') enCours.push(<div key="modif">{zoneEdition(false)}</div>);
      else if (s.jet === 'saisie') enCours.push(<div key="saisie">{zoneEdition(true)}</div>);
    }

    const passages: ReactNode[] = s.passages.map((p, i) => {
      const remplace = plan?.mode === 'remplacer' && plan.remplace?.id === p.id;
      return (
        <div className={`passage${remplace ? ' remplace' : ''}`} key={p.id} data-testid="passage">
          <p className="texte-pv">{avecHoraires(p.texte, p.sources)}</p>
          {!remplace && repere(p, i)}
          {remplace && <p className="texte-pv apercu" data-testid="apercu">{plan!.texte}</p>}
        </div>
      );
    });
    if (plan && plan.mode !== 'remplacer') {
      const ap = <div className="passage" key="apercu"><p className="texte-pv apercu" data-testid="apercu">{plan.texte}</p></div>;
      if (plan.mode === 'choisir') passages.push(ap); else passages.push(ap);
    }
    const vide = !passages.length && !enCours.length;
    return (
      <div ref={brouillonRef} data-testid="brouillon">
        {vide && <div className="lignes-vides"><span className="sr-only">{FEUILLE.rubriqueVide}</span><span /><span /><span /></div>}
        {passages}
        {enCours}
      </div>
    );
  };

  // ---- Colonne des sources ----
  const surligneRef = (cle: string) => (el: HTMLElement | null) => { surligneRefs.current[cle] = el; };
  const colonne = (): ReactNode => {
    if (consultation) {
      const ids = consultation.sources.filter((o): o is SourceId => o !== 'saisie');
      return (
        <div className="colonne-consultation" data-testid="consultation">
          {ids.map((id) => (
            <CarteSource key={id} id={id} surligne={consultation.surligner?.[id]} refSurligne={surligneRef(id)} anime={!!consultation.liens} />
          ))}
          {consultation.texteSaisie && (
            <figure className="source"><figcaption>{NOM_SOURCE.saisie}</figcaption><p className="texte-saisie" ref={surligneRef('saisie')}>{consultation.texteSaisie}</p></figure>
          )}
          <Bouton variante="secondaire" onClick={fermerConsultation}>{FEUILLE.retour}</Bouton>
        </div>
      );
    }
    if (ecran === 2) return <CarteSource id="A2" />;
    if (ecran === 3) {
      return (
        <>
          <CarteSource id="A1" surligne={s.compare ? 'vers 18 h 30' : undefined} anime={compareAnime.current} />
          <CarteSource id="A2" surligne={s.compare ? '19 h' : undefined} anime={compareAnime.current} />
          {posee && (
            arriveeA3 === 'onde' ? (
              <figure className="source"><figcaption><Portrait taille={22} />{NOM_SOURCE.A3}</figcaption><Onde largeur={Math.min(240, colW - 20)} hauteur={26} intensite={1} /></figure>
            ) : (
              <figure className={`source reponse${arriveeA3 === 'ecrit' ? ' en-ecriture' : ''}`} data-testid="source-A3" data-source="A3">
                <figcaption><Portrait taille={22} />{NOM_SOURCE.A3}</figcaption>
                <blockquote aria-label={reveler('A3')}>
                  {arriveeA3 === 'ecrit' && <span className="onde-ecriture"><Onde largeur={Math.min(240, colW - 20)} hauteur={26} intensite={1} resorbee dureeResorption={1200} /></span>}
                  {Array.from(`« ${insecable(reveler('A3'))} »`).map((l, i, t) => (
                    <span key={i} aria-hidden="true" className="lettre ecrite" style={{ '--i': i, '--n': t.length } as CSSProperties}>{l}</span>
                  ))}
                </blockquote>
              </figure>
            )
          )}
          {s.compare && <Frise apres={posee && arriveeA3 !== 'onde'} ouvrir={(id, el) => ouvrirSource(id, el, id === 'A1' ? 'vers 18 h 30' : id === 'A2' ? '19 h' : '18 h 30')} />}
        </>
      );
    }
    if (ecran === 4) {
      const e = s.exo;
      const barre = e.etat === 'correction' || e.etat === 'apercu' || e.etat === 'confirme';
      return (
        <>
          <section className="carte-exercice" aria-labelledby="exo-titre" data-testid="exercice">
            <p className="exo-titre" id="exo-titre">{ETAPE5.carteTitre}</p>
            <p className={`exo-phrase${barre ? ' barree' : ''}`}>
              {ERREUR.split('18 h 30')[0]}
              <button type="button" className="horaire" aria-label={ETAPE5.horaireAccessible} onClick={(ev) => ouvrirSource(sourceHoraire, ev.currentTarget, sourceHoraire === 'A1' ? 'vers 18 h 30' : '18 h 30')}>18 h 30</button>
              {ERREUR.split('18 h 30')[1]}
            </p>
            {e.etat === 'choix' && (
              <>
                <div className="exo-choix">
                  <Bouton onClick={() => choisirExo('fidele')}>{ETAPE5.fidele}</Bouton>
                  <Bouton onClick={() => choisirExo('precise')}>{ETAPE5.tropPrecise}</Bouton>
                </div>
                <Bouton variante="discret" className="lien-bouton" onClick={() => maj((x) => ({ ...x, exo: { etat: 'correction', choix: x.exo.choix, texte: ERREUR, edite: true, edition: true } }))}>{ETAPE5.corrigerMoiMeme}</Bouton>
              </>
            )}
            {e.etat === 'retour' && (
              <>
                <p className="exo-retour" data-testid="retour">{retourTexte('fidele')}</p>
                <CarteSource id={sourceHoraire} surligne={sourceHoraire === 'A1' ? 'vers 18 h 30' : '18 h 30'} />
                <div className="exo-choix">
                  <Bouton onClick={() => choisirExo('precise')}>{ETAPE5.tropPrecise}</Bouton>
                  <Bouton variante="discret" onClick={() => maj((x) => ({ ...x, exo: { ...x.exo, etat: 'choix' } }))}>{ETAPE5.changerReponse}</Bouton>
                </div>
              </>
            )}
            {e.etat === 'correction' && (
              <>
                {e.choix === 'precise' && <p className="exo-retour" data-testid="retour">{retourTexte('precise')}</p>}
                {e.edition ? (
                  <textarea
                    className="champ-pv"
                    aria-label="Passage à ajouter au PV"
                    rows={4}
                    autoFocus
                    value={e.texte}
                    onChange={(ev) => { const v = ev.target.value; maj((x) => ({ ...x, exo: { ...x.exo, texte: v, edite: true } })); }}
                  />
                ) : <p className="texte-pv exo-reformulation" data-testid="reformulation">{e.texte}</p>}
                <div className="exo-choix ligne">
                  <Bouton variante="primaire" attendu disabled={!e.texte.trim()} onClick={() => maj((x) => ({ ...x, exo: { ...x.exo, etat: 'apercu', edition: false } }))}>{ETAPE5.ajouter}</Bouton>
                  {!e.edition && <Bouton onClick={() => maj((x) => ({ ...x, exo: { ...x.exo, edition: true } }))}>{ETAPE5.modifier}</Bouton>}
                  <Bouton onClick={() => maj((x) => ({ ...x, exo: { etat: 'choix', choix: null, texte: '', edite: false, edition: false } }))}>{ETAPE5.ecarter}</Bouton>
                </div>
              </>
            )}
            {e.etat === 'apercu' && plan && (
              <div className="exo-choix ligne">
                {plan.mode === 'remplacer' && <Bouton variante="primaire" attendu onClick={() => ajouter('remplacer')}>{ETAPE5.remplacer}</Bouton>}
                {plan.mode === 'choisir' && (
                  <>
                    <Bouton onClick={() => ajouter('avant')}>{ETAPE5.avant}</Bouton>
                    <Bouton onClick={() => ajouter('apres')}>{ETAPE5.apres}</Bouton>
                  </>
                )}
                {plan.mode === 'ajouter' && <Bouton variante="primaire" attendu onClick={() => ajouter('ajouter')}>{ETAPE5.ajouter}</Bouton>}
                <Bouton onClick={() => maj((x) => ({ ...x, exo: { ...x.exo, etat: 'correction' } }))}>{ETAPE5.ecarter}</Bouton>
              </div>
            )}
          </section>
          {s.compare && <Frise apres={posee} ouvrir={(id, el) => ouvrirSource(id, el, id === 'A1' ? 'vers 18 h 30' : id === 'A2' ? '19 h' : '18 h 30')} />}
        </>
      );
    }
    return null;
  };

  // ================= Étape 6 : le bilan en annotations =================
  const valeurs = bilan(s);
  const annotations = ecran === 5 ? ([
    { cle: 'champs', n: valeurs.champs, texte: BILAN.champs(valeurs.champs) },
    { cle: 'comparees', n: valeurs.comparees, texte: BILAN.comparees(valeurs.comparees) },
    { cle: 'precision', n: valeurs.precision, texte: BILAN.precision(valeurs.precision) },
    { cle: 'sources', n: valeurs.sources, texte: BILAN.sources(valeurs.sources) },
    { cle: 'corriges', n: valeurs.corriges, texte: BILAN.corriges(valeurs.corriges) },
  ].filter((a) => a.n > 0)) : [];
  const [poses, setPoses] = useState(0);
  const [poseAnimee, setPoseAnimee] = useState(false);
  useEffect(() => {
    if (ecran !== 5 || consultation) { setPoses(0); return; }
    if (!animer()) { setPoseAnimee(false); setPoses(9); return; }
    setPoseAnimee(true);
    setPoses(0);
    const t = Array.from({ length: 5 }, (_, i) => window.setTimeout(() => setPoses(i + 1), 500 + i * 120));
    return () => t.forEach(clearTimeout);
  }, [ecran, consultation]);

  // ================= Traits =================
  const [traits, setTraits] = useState<Trait[]>([]);
  const [hauts, setHauts] = useState<number[]>([]);
  useLayoutEffect(() => {
    const sc = scene.current;
    if (!sc) return;
    // Les traits partent du bord de la feuille, à hauteur du passage : ils ne traversent jamais le texte.
    const bord = fx + SW + 3;
    const dansFeuille = (el: HTMLElement | null) => !!el && !!feuilleRef.current?.contains(el);
    const t: Trait[] = [];
    if (consultation) {
      if (!consultation.dossier) {
        const liens = consultation.liens ?? (consultation.depuis ? consultation.sources.map((o) => ({ el: consultation.depuis!, source: o as SourceId })) : []);
        liens.forEach((l, i) => {
          if (!dansFeuille(l.el)) return;
          const de = relatif(l.el, sc);
          const vers = relatif(surligneRefs.current[l.source] ?? null, sc);
          if (de && vers && vers.w > 0) t.push({ id: `c${i}`, d: courbe(bord, de.y + de.h / 2, colX - 8, vers.y + vers.h / 2), couleur: 'encre' });
        });
      }
      setHauts([]);
    } else if (ecran === 5) {
      const cible = (cle: string): Rect | null => {
        const brouillon = relatif(brouillonRef.current, sc);
        const h18 = heureRefs.current.find((h) => h.heure === '18 h 30')?.el ?? null;
        const premiere = heureRefs.current[0]?.el ?? null;
        switch (cle) {
          case 'champs': return relatif(enteteRef.current, sc);
          case 'comparees': return relatif(premiere, sc) ?? brouillon;
          case 'precision': return relatif(h18, sc) ?? brouillon;
          case 'sources': return relatif(repereRefs.current.find(Boolean) ?? null, sc) ?? brouillon;
          default: return brouillon;
        }
      };
      const hs: number[] = [];
      annotations.forEach((a, i) => {
        const c = cible(a.cle);
        const voulu = c ? c.y + c.h / 2 - 16 : i * 70;
        const mini = i ? hs[i - 1] + 62 : 0;
        hs.push(Math.max(mini, Math.min(voulu, H - 62 * (annotations.length - i))));
        if (c && poses > i) t.push({ id: `a-${a.cle}`, d: courbe(colX + 30, hs[i] + 18, bord, c.y + c.h / 2), couleur: 'douce' });
      });
      setHauts(hs);
    } else setHauts([]);
    setTraits(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran, consultation, poses, taille.w, taille.h, polices, s.passages, s.exo.etat, fx]);

  const animerTraits = animer() && (consultation ? !!consultation.liens || ecran !== 5 : poseAnimee);

  // ---- Rendu ----
  const pv = ecran >= 1;
  const valeursPv = ecran >= 2 || s.vue === 'pv';
  const lettres = Array.from(PLAINTE.A1);
  return (
    <div className={`scene ecran-${ecran}${pret ? ' pret' : ''}${ouverture.etat === 'prologue' && ouverture.direct ? ' prologue-direct' : ''}`} ref={scene} style={{ '--sw': `${SW}px` } as CSSProperties} data-testid="scene">
      {/* Étape 2 : la fiche séparée, qui vient se ranger contre la feuille. Absente du premier écran, même pour la lecture vocale. */}
      {ecran >= 1 && <div
        className={`outil${ecran === 1 && s.vue === 'separe' ? ' visible' : ''}`}
        style={{
          width: outilW,
          transform: s.vue === 'pv' || ecran !== 1 ? `translate(${(ecran === 1 ? xc : 0) + SW - 80}px, 96px) scale(${64 / outilW})` : `translate(${SW + 28}px, 24px)`,
        }}
        aria-hidden={!(ecran === 1 && s.vue === 'separe')}
      >
        <p className="outil-titre">{ETAPE2.ficheTitre}</p>
        <p className="outil-note">{ETAPE2.simulation}</p>
        <dl className="outil-champs">
          {CHAMPS.map((c) => <div key={c.label}><dt>{c.label}</dt><dd>{c.valeur}</dd></div>)}
        </dl>
      </div>}

      {/* La feuille */}
      <div
        className={`feuille${pv ? ` cadre cadre-${s.editeur.toLowerCase()}` : ''}${prologue && phaseP < 2 ? ' absente' : ''}`}
        ref={feuilleRef}
        style={{ width: SW, minHeight: SH, transform: `translate(${fx}px, 0px)` }}
        aria-label={pv ? FEUILLE.nomAccessible : traitsPrologue ? PROLOGUE.feuilleTitre : ETAPE1.feuilleTitre}
        role="region"
        data-testid="feuille"
      >
        {pv && <div className="editeur-barre" aria-hidden="true">{EDITEURS[s.editeur]}</div>}
        <div className="feuille-corps" key={pv ? 'pv' : 'ouverture'}>
          {!pv ? (
            <>
              <p className="acte-titre" key={traitsPrologue ? 'pv' : 'plainte'}>{traitsPrologue ? PROLOGUE.feuilleTitre : ETAPE1.feuilleTitre}</p>
              {traitsPrologue && (
                <div className={`lignes-prologue${phaseP >= 2 ? ' tracees' : ''}${phaseP >= 3 ? ' surlignee' : ''}${phasePl === 'efface' ? ' sort' : ''}`} aria-hidden="true">
                  {[100, 93, 97, 58].map((l, i) => (
                    <span key={i} className="ligne-texte" style={{ width: `${l}%`, '--i': i } as CSSProperties}>
                      {i === 1 && <span className="ligne-surligne" />}
                    </span>
                  ))}
                </div>
              )}
              {plainteVisible && (
                <>
                  <div className="plainte-zone">
                    {(phasePl === 'onde' || phasePl === 'ecrit') && (
                      <span className="onde-plainte"><Onde largeur={Math.min(260, SW - 140)} hauteur={30} intensite={1} resorbee={phasePl === 'ecrit'} dureeResorption={1100} /></span>
                    )}
                    <blockquote className="citation-plainte" aria-label={`« ${PLAINTE.A1} »`} data-testid="plainte">
                      {Array.from(`« ${insecable(PLAINTE.A1)} »`).map((l, i) => (
                        <span key={i} aria-hidden="true" className={`lettre${phasePl !== 'onde' ? ' ecrite' : ''}`} style={{ '--i': i, '--n': lettres.length + 4 } as CSSProperties}>{l}</span>
                      ))}
                    </blockquote>
                  </div>
                  <p className={`sous-extrait${phasePl === 'fin' ? ' visible' : ''}`}>{ETAPE1.sousExtrait}</p>
                </>
              )}
              {traitsPrologue && (
                <div className={`signature-prologue${phaseP >= 3 ? ' tracee' : ''}${phasePl === 'efface' ? ' sort' : ''}`} style={{ top: Math.min(SH, H) - 64 }}>
                  <span className="signature-trait" aria-hidden="true" />
                  <span className="signature-mention">{PROLOGUE.signature}</span>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="acte-titre">{FEUILLE.titre}</p>
              <div className="entete-bloc" ref={enteteRef}>
                <dl className="acte-entete">
                  {CHAMPS.map((c) => (
                    <div key={c.label}>
                      <dt>{c.label}</dt>
                      <dd>{valeursPv ? <span className="valeur">{c.valeur}</span> : <span className="a-recopier">{ETAPE2.champVide}</span>}</dd>
                    </div>
                  ))}
                </dl>
                {valeursPv && (
                  <button
                    type="button"
                    className="repere repere-entete"
                    onClick={(e) => consulterSources({ sources: ['D1'], depuis: e.currentTarget, surligner: { D1: PLAINTE.D1 } })}
                    aria-label={`${ETAPE2.repere} : voir la plainte en ligne`}
                  >
                    {ETAPE2.repere}
                  </button>
                )}
              </div>
              <div className="rubrique">
                <p className="rubrique-titre">{FEUILLE.rubrique}</p>
                {rubrique()}
              </div>
              <div className="signature">
                <p>{FEUILLE.mentionBas}</p>
                <p className="ligne-signature"><span>{FEUILLE.signature}</span></p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Prologue : l'onde se dessine, puis laisse place à la feuille */}
      {prologue && phaseP < 4 && (
        <div className={`onde-prologue${phaseP >= 1 ? ' dessinee' : ''}`} style={{ left: fx + 34, top: Math.round(SH * 0.12) }} aria-hidden="true">
          <Onde largeur={SW - 90} hauteur={56} intensite={1} resorbee={phaseP >= 2} dureeResorption={850} />
          <span className="onde-cache" />
        </div>
      )}

      {ecran === 1 && (
        <p className="compteur" data-testid="compteur">
          <strong>3</strong> {s.vue === 'pv' ? ETAPE2.compteurPv.slice(2) : ETAPE2.compteurSepare.slice(2)}
        </p>
      )}

      {/* La colonne des sources */}
      {ecran >= 2 && ecran <= 4 || consultation ? (
        <div className="colonne-sources" style={{ left: colX, width: colW }} data-testid="colonne">
          {colonne()}
        </div>
      ) : null}

      {/* Étape 6 : le bilan, en annotations reliées à la feuille */}
      {ecran === 5 && !consultation && (
        <div className="bilan" style={{ left: colX + 36, width: colW - 36 }} data-testid="bilan">
          {s.exemple && <p className="exemple">{ETAPE6.exemple}</p>}
          {aucuneAction(s) && <p className="bilan-vide">{ETAPE6.aucuneAction}</p>}
          <ol className="annotations">
            {annotations.map((a, i) => (
              <li
                key={a.cle}
                ref={(el) => { annotRefs.current[i] = el; }}
                className={poses > i ? 'visible' : ''}
                style={{ top: hauts[i] ?? i * 70 }}
                data-testid={`annotation-${a.cle}`}
              >
                <strong>{a.n}</strong>
                <span>{a.texte.replace(/^\d+ /, '')}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <svg className="traits" width={W} height={H} aria-hidden="true">
        {traits.map((t) => <TraitSvg key={`${ecran}-${t.id}-${t.d.length}`} t={t} anime={animerTraits} />)}
      </svg>
    </div>
  );
}

export { documentDe };
