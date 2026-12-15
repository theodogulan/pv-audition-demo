// La scène : une seule feuille, présente en permanence, dont l'état dépend de l'écran courant.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import {
  annonceChoix, COMPARAISON, DECISIONS, DUREE_JET_MS, ecart, ENSEIGNEMENTS, ENTONNOIR, FEUILLE, HEURE_A_PRECISER,
  JET, MESURE, MOTS_JET, ORDRE_CHOIX, PREMIER_JET, SOURCES, VUES, type Choix,
} from './contenu';
import type { Etats } from './etats';
import { anime, animer, courbe, pause, pointsCourbe, relatif, type Jeton, type Rect } from './mouvement';
import { Bouton, Onde, Surligne } from './primitives';

const CHAMPS = [
  { label: 'Identité', valeur: FEUILLE.identite },
  { label: 'Date', valeur: FEUILLE.date },
  { label: 'Lieu', valeur: FEUILLE.lieu },
];
type Source = 'A1' | 'A2';
const SOURCES_DE: Record<Choix, Source[]> = { A1: ['A1'], A2: ['A2'], A1A2: ['A1', 'A2'] };
// Cent enquêteurs, rangés ligne par ligne : 24 l'utilisent chaque semaine, 7 de plus ont gardé un premier jet,
// 41 ont ouvert l'assistant sans garder de premier jet, 28 ne l'ont pas ouvert. Chiffres illustratifs.
const ZONE = { debut: 31, fin: 71 };
const etatCellule = (i: number, etape: number): string => {
  if (i >= 72 && etape >= 2) return 'eteinte';
  if (i >= ZONE.debut && i <= ZONE.fin && etape >= 3) return 'perdue';
  if (i >= 24 && i < ZONE.debut && etape >= 4) return 'eteinte';
  return '';
};

interface Trait { id: string; d: string; couleur: 'divergence' | 'encre' | 'douce'; visible: boolean }

/** Un trait SVG qui se dessine (stroke-dashoffset) quand il apparaît. */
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
    <g className={`trait-groupe trait-${t.couleur}${trace ? ' trace' : ''}${t.visible ? '' : ' efface'}`}>
      <path d={t.d} pathLength={1} className="trait" />
      {extremites(t.d).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} className="trait-point" />)}
    </g>
  );
}

interface Props {
  ecran: number;
  etats: Etats;
  setEtats: Dispatch<SetStateAction<Etats>>;
  annoncer(m: string): void;
}

export function Scene({ ecran, etats, setEtats, annoncer }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pret, setPret] = useState(false);

  useLayoutEffect(() => {
    const el = scene.current;
    if (!el) return;
    const maj = () => setTaille({ w: el.clientWidth, h: el.clientHeight });
    maj();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(maj) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    if (pret || taille.w === 0) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setPret(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [taille.w, pret]);
  const [polices, setPolices] = useState(0);
  useEffect(() => {
    document.fonts?.ready.then(() => setPolices((n) => n + 1));
  }, []);

  // ---- Géométrie ----
  const W = taille.w || 717;
  const H = taille.h || 560;
  const SW = Math.min(420, Math.round(W * 0.6));
  const SH = Math.round(SW * 1.414);
  const xc = Math.max(0, Math.round((W - SW) / 2));
  const GAP = 7;
  const ch = Math.max(14, Math.min(31, Math.floor((H - 30 - 9 * GAP) / 10)));
  const cw = Math.round(ch * 0.76);
  const gw = 10 * cw + 9 * GAP;
  const gh = 10 * ch + 9 * GAP;
  const gy = Math.max(0, Math.round((H - gh) / 2));
  const outilW = Math.max(200, W - SW - 28);
  const { s1, s2, s3, s4 } = etats;

  let fx = 0;
  let fy = 0;
  let fs = 1;
  let fo = 1;
  if (ecran === 0) { fx = xc; fy = 28; fo = 0; }
  else if (ecran === 1) fx = s1.mode === 'acte' ? xc : 0;
  else if (ecran === 2) fx = xc;
  else if (ecran === 4) { fy = gy; fs = cw / SW; fo = 0; }
  const styleFeuille = { width: SW, minHeight: SH, transform: `translate(${fx}px, ${fy}px) scale(${fs})`, opacity: fo } as CSSProperties;

  // ---- Références vers la feuille et les éléments qui l'entourent ----
  const feuilleRef = useRef<HTMLDivElement>(null);
  const champRefs = useRef<(HTMLElement | null)[]>([]);
  const enteteRef = useRef<HTMLDivElement>(null);
  const texteRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLParagraphElement>(null);
  const emplacementRef = useRef<HTMLSpanElement>(null);
  const segmentRef = useRef<HTMLSpanElement>(null);
  const heurePhrase = useRef<Partial<Record<Source, HTMLElement | null>>>({});
  const heureSource = useRef<Partial<Record<Source, HTMLElement | null>>>({});
  const voyageursRef = useRef<(HTMLSpanElement | null)[]>([]);
  const decisionRef = useRef<HTMLDivElement>(null);
  const annotRefs = useRef<(HTMLDivElement | null)[]>([]);

  // ================= Écran 1 : la fenêtre qui vient se ranger dans l'acte =================
  const recopies = 0;
  const dansLacte = ecran >= 2 || (ecran === 1 && s1.mode === 'acte');

  // ================= Écran 2 : le premier jet =================
  const [chrono, setChrono] = useState(0);
  const jeton2 = useRef<Jeton>({ annule: false });
  const justeEcrit = useRef(false);
  const gestesRef = useRef<HTMLButtonElement>(null);
  const proposerRef = useRef<HTMLButtonElement>(null);
  const proposer = useCallback(async () => {
    if (etats.s2.phase !== 'vide') return;
    if (!animer()) {
      setEtats((p) => ({ ...p, s2: { phase: 'propose', mots: MOTS_JET.length, texte: PREMIER_JET, modifie: false, duree: DUREE_JET_MS, ecarte: false } }));
      annoncer(JET.annonceAffichage(PREMIER_JET));
      setTimeout(() => gestesRef.current?.focus(), 30);
      return;
    }
    const j: Jeton = { annule: false };
    jeton2.current = j;
    justeEcrit.current = true;
    const debut = performance.now();
    setChrono(0);
    const tic = window.setInterval(() => setChrono(performance.now() - debut), 100);
    setEtats((p) => ({ ...p, s2: { ...p.s2, phase: 'ecriture', mots: 0, texte: '' } }));
    await pause(320);
    for (let k = 1; k <= MOTS_JET.length; k++) {
      if (j.annule) { window.clearInterval(tic); return; }
      setEtats((p) => ({ ...p, s2: { ...p.s2, mots: k } }));
      await pause(68);
    }
    window.clearInterval(tic);
    if (j.annule) return;
    const duree = performance.now() - debut;
    setEtats((p) => ({ ...p, s2: { phase: 'propose', mots: MOTS_JET.length, texte: PREMIER_JET, modifie: false, duree, ecarte: false } }));
    annoncer(JET.annonceAffichage(PREMIER_JET));
    setTimeout(() => gestesRef.current?.focus(), 450);
  }, [etats.s2.phase, setEtats, annoncer]);
  // Quitter l'écran pendant l'écriture : le texte est posé d'un coup.
  useEffect(() => {
    if (ecran === 2) return;
    justeEcrit.current = false;
    jeton2.current.annule = true;
    setEtats((p) => (p.s2.phase === 'ecriture'
      ? { ...p, s2: { phase: 'propose', mots: MOTS_JET.length, texte: PREMIER_JET, modifie: false, duree: DUREE_JET_MS, ecarte: false } }
      : p));
  }, [ecran, setEtats]);
  const ecarter = () => {
    justeEcrit.current = false;
    setEtats((p) => ({ ...p, s2: { phase: 'vide', mots: 0, texte: '', modifie: false, duree: null, ecarte: true } }));
    annoncer(JET.annonceEcart);
    setTimeout(() => proposerRef.current?.focus(), 30);
  };

  // ================= Écran 3 : les deux sources =================
  const [arrivee3, setArrivee3] = useState(0);
  const [arriveeAnimee, setArriveeAnimee] = useState(false);
  const [apercu, setApercu] = useState<Choix | null>(null);
  const [voyage, setVoyage] = useState<{ texte: string; de: Rect; pts: { x: number; y: number }[] }[] | null>(null);
  const [tampon, setTampon] = useState(0);
  useEffect(() => {
    if (ecran !== 3) { setArrivee3(0); setApercu(null); return; }
    if (etats.s2.phase === 'vide' && etats.s2.ecarte) annoncer(COMPARAISON.repartir);
    if (!animer() || etats.s3.choix) { setArriveeAnimee(false); setArrivee3(4); return; }
    setArriveeAnimee(true);
    setArrivee3(0);
    const t = [450, 850, 1300, 1750].map((ms, i) => window.setTimeout(() => setArrivee3(i + 1), ms));
    return () => t.forEach(clearTimeout);
    // L'arrivée sur l'écran seule déclenche la séquence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran]);

  const base = s2.texte.includes(HEURE_A_PRECISER) ? s2.texte : PREMIER_JET;
  const [prefixe, suffixe] = [base.slice(0, base.indexOf(HEURE_A_PRECISER)), base.slice(base.indexOf(HEURE_A_PRECISER) + HEURE_A_PRECISER.length)];

  const choisir = async (c: Choix) => {
    if (voyage) return;
    setApercu(null);
    const sc = scene.current;
    if (animer() && arrivee3 >= 4 && sc) {
      const cible = relatif((etats.s3.choix ? segmentRef.current : emplacementRef.current) ?? segmentRef.current ?? emplacementRef.current, sc);
      const vs = SOURCES_DE[c].map((r) => {
        const de = relatif(heureSource.current[r] ?? null, sc);
        return de && cible ? { texte: SOURCES[r].heure, de, pts: pointsCourbe(de.x, de.y + de.h / 2, cible.x + cible.w / 2, cible.y + cible.h / 2) } : null;
      }).filter((v): v is NonNullable<typeof v> => !!v);
      if (vs.length) {
        setVoyage(vs);
        await pause(30);
        await Promise.all(vs.map((v, i) => anime(voyageursRef.current[i], v.pts.map((p) => ({
          transform: `translate(${p.x - v.de.x - v.de.w / 2}px, ${p.y - v.de.y - v.de.h / 2}px)`,
        })), { duration: 680 })));
        setVoyage(null);
      }
    }
    setEtats((p) => ({ ...p, s3: { choix: c } }));
    setTampon((n) => n + 1);
    annoncer(annonceChoix(c));
  };

  // ================= Écran 4 : cent feuilles =================
  const sequence4 = useRef(false);
  useEffect(() => {
    if (ecran !== 4) {
      if (sequence4.current) setEtats((p) => (p.s4.etape < 4 ? { ...p, s4: { ...p.s4, etape: 4 } } : p));
      sequence4.current = false;
      return;
    }
    if (etats.s4.etape >= 4) return;
    if (!animer()) { setEtats((p) => ({ ...p, s4: { ...p.s4, etape: 4 } })); return; }
    sequence4.current = true;
    setEtats((p) => ({ ...p, s4: { ...p.s4, etape: 0 } }));
    const t = [750, 1250, 1750, 2650].map((ms, i) => window.setTimeout(() => setEtats((p) => ({ ...p, s4: { ...p.s4, etape: Math.max(p.s4.etape, i + 1) } })), ms));
    return () => t.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran]);
  const cellX = (i: number) => (i % 10) * (cw + GAP);
  const cellY = (i: number) => gy + Math.floor(i / 10) * (ch + GAP);
  const cx = (c: number) => c * (cw + GAP) - GAP / 2;
  const ry = (r: number) => gy + r * (ch + GAP) - GAP / 2;
  const [r1, c1, r2, c2] = [Math.floor(ZONE.debut / 10), ZONE.debut % 10, Math.floor(ZONE.fin / 10), ZONE.fin % 10];
  const anneau = [
    [cx(c1), ry(r1)], [cx(10), ry(r1)], [cx(10), ry(r2)], [cx(c2 + 1), ry(r2)], [cx(c2 + 1), ry(r2 + 1)],
    [cx(0), ry(r2 + 1)], [cx(0), ry(r1 + 1)], [cx(c1), ry(r1 + 1)],
  ].map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ') + ' Z';
  const zoneMilieu = { x: cx(10), y: (ry(r1) + ry(r2 + 1)) / 2 };

  // ================= Écran 5 : la feuille annotée =================
  const [annotes, setAnnotes] = useState(0);
  const [annoteAnime, setAnnoteAnime] = useState(false);
  useEffect(() => {
    if (ecran !== 5) { setAnnotes(0); return; }
    if (!animer()) { setAnnoteAnime(false); setAnnotes(4); return; }
    setAnnoteAnime(true);
    setAnnotes(0);
    const t = [850, 1250, 1650, 2050].map((ms, i) => window.setTimeout(() => setAnnotes(i + 1), ms));
    return () => t.forEach(clearTimeout);
  }, [ecran]);

  // ================= Traits : mesurés une fois les éléments en place =================
  const [traits, setTraits] = useState<Trait[]>([]);
  const [hauts5, setHauts5] = useState<number[]>([]);
  useLayoutEffect(() => {
    const sc = scene.current;
    if (!sc) return;
    if (ecran === 3 && arrivee3 >= 4) {
      const choix = s3.choix;
      const f = relatif(feuilleRef.current, sc);
      const bordTexte = (f ? f.x : 0) + SW - 84;
      const bordSources = SW + 20;
      const t: Trait[] = (['A1', 'A2'] as Source[]).map((r) => {
        const de = relatif(heureSource.current[r] ?? null, sc);
        const vers = choix ? relatif(heurePhrase.current[r] ?? null, sc) : relatif(emplacementRef.current, sc);
        const garde = !choix || SOURCES_DE[choix].includes(r);
        if (!de || !vers) return { id: r, d: '', couleur: 'divergence', visible: false };
        return {
          id: r,
          d: courbe(bordSources, de.y + de.h / 2, bordTexte, vers.y + vers.h / 2),
          couleur: choix ? 'encre' : 'divergence',
          visible: garde,
        };
      });
      setTraits(t);
    } else if (ecran === 4 && s4.ouvert) {
      const d = relatif(decisionRef.current, sc);
      setTraits(d ? [{ id: 'decision', d: courbe(zoneMilieu.x + 4, zoneMilieu.y, d.x - 8, d.y + 18), couleur: 'encre', visible: true }] : []);
    } else if (ecran === 5) {
      const f = relatif(feuilleRef.current, sc);
      const cibles: (Rect | null)[] = [relatif(enteteRef.current, sc), relatif(texteRef.current, sc), relatif(traceRef.current ?? texteRef.current, sc),
        f ? { x: f.x, y: Math.min(f.h, H) * 0.86, w: f.w, h: 0 } : null];
      // Chaque annotation se place à la hauteur de ce qu'elle désigne, sans chevauchement.
      const hauts: number[] = [];
      cibles.forEach((c, i) => {
        const voulu = c ? c.y + c.h / 2 - 14 : i * 90;
        const mini = i ? hauts[i - 1] + 40 : 0;
        hauts.push(Math.max(mini, Math.min(voulu, H - 40 * (4 - i))));
      });
      setHauts5(hauts);
      const debutAnnot = SW + 44;
      setTraits(cibles.map((c, i) => ({
        id: `a${i}`,
        d: c ? courbe(debutAnnot - 10, hauts[i] + 13, c.x + c.w + 6, c.y + c.h / 2) : '',
        couleur: 'douce',
        visible: !!c && annotes > i,
      })));
    } else {
      setTraits([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran, arrivee3, s3.choix, s4.ouvert, annotes, taille.w, taille.h, polices, SW]);

  const animerTraits = (ecran === 3 && arriveeAnimee) || (ecran === 4 && animer()) || (ecran === 5 && annoteAnime);

  // ---- Rendu de la rubrique « Circonstances » ----
  const heures = (seg: string): ReactNode[] => {
    const morceaux: ReactNode[] = [];
    let reste = seg;
    let k = 0;
    while (reste.length) {
      const pos = (['A1', 'A2'] as Source[])
        .map((r) => ({ r, i: reste.indexOf(SOURCES[r].heure) }))
        .filter((x) => x.i >= 0)
        .sort((a, b) => a.i - b.i)[0];
      if (!pos) { morceaux.push(reste); break; }
      morceaux.push(reste.slice(0, pos.i));
      const h = SOURCES[pos.r].heure;
      morceaux.push(
        <mark key={k++} className="surligneur-statique" ref={(el) => { heurePhrase.current[pos.r] = el; }}>{h}</mark>,
      );
      reste = reste.slice(pos.i + h.length);
    }
    return morceaux;
  };

  const phraseDecidee = (choix: Choix | null, enApercu: Choix | null, surligner: boolean) => {
    const montre = enApercu ?? choix;
    if (!montre) {
      const [avant, apres] = HEURE_A_PRECISER.split('à préciser');
      if (!surligner) return <>{prefixe}{HEURE_A_PRECISER}{suffixe}</>;
      return (
        <>
          {prefixe}
          <mark className="surligneur-statique">{avant}<span className="emplacement" ref={emplacementRef}>à préciser</span>{apres}</mark>
          {suffixe}
        </>
      );
    }
    return (
      <>
        {prefixe}
        <span ref={segmentRef} className={enApercu ? 'apercu' : undefined}>{heures(DECISIONS[montre].segment)}</span>
        {suffixe}
      </>
    );
  };

  const circonstances = (): ReactNode => {
    if (ecran <= 1) {
      return <div className="lignes-vides"><span className="sr-only">{FEUILLE.rubriqueVide}</span><span /><span /><span /></div>;
    }
    if (ecran === 2) {
      if (s2.phase === 'vide') {
        return (
          <div className="jet-vide">
            <Onde largeur={Math.min(280, SW - 130)} hauteur={26} intensite={0.32} />
            <Bouton variante="primaire" attendu onClick={proposer} ref={proposerRef}>{JET.bouton}</Bouton>
          </div>
        );
      }
      if (s2.phase === 'ecriture') {
        return (
          <p className="acte-texte" data-testid="texte-circonstances" aria-busy="true">
            <span className="onde-ecriture">
              <Onde largeur={Math.min(280, SW - 130)} hauteur={26} intensite={1} resorbee={s2.mots > 0} dureeResorption={450} />
            </span>
            {MOTS_JET.slice(0, s2.mots).join(' ')}
            {s2.mots > 0 && <span className="curseur" aria-hidden="true" />}
          </p>
        );
      }
      if (s2.phase === 'modif') {
        return (
          <textarea
            className="acte-texte acte-saisie"
            aria-label={FEUILLE.rubrique}
            rows={4}
            autoFocus
            value={s2.texte}
            onChange={(e) => { const v = e.target.value; setEtats((p) => ({ ...p, s2: { ...p.s2, texte: v, modifie: true } })); }}
          />
        );
      }
      const i = s2.texte.indexOf(HEURE_A_PRECISER);
      return (
        <p className="acte-texte" data-testid="texte-circonstances">
          {i >= 0 ? (
            <>
              {s2.texte.slice(0, i)}
              <Surligne texte={HEURE_A_PRECISER} anime={justeEcrit.current} delai={120} />
              {s2.texte.slice(i + HEURE_A_PRECISER.length)}
            </>
          ) : s2.texte}
        </p>
      );
    }
    return <p className="acte-texte" data-testid="phrase">{phraseDecidee(s3.choix, ecran === 3 && !voyage ? apercu : null, ecran === 3)}</p>;
  };

  const choixAffiche = ecran === 3 || ecran === 5 ? s3.choix : null;
  const gestesVisibles = ecran === 2 && s2.phase === 'propose';
  const dureeAffichee = s2.phase === 'ecriture' ? chrono : (s2.duree ?? DUREE_JET_MS);

  return (
    <div
      className={`scene ecran-${ecran}${pret ? ' pret' : ''}`}
      ref={scene}
      style={{ '--sw': `${SW}px` } as CSSProperties}
      aria-hidden={ecran === 0}
      data-testid="scene"
    >
      {/* ---------- Écran 1 : l'outil à part, qui vient se ranger dans l'acte ---------- */}
      <div
        className={`outil${ecran === 1 && s1.mode === 'apart' ? ' visible' : ''}`}
        style={{
          width: outilW,
          transform: s1.mode === 'acte' || ecran !== 1
            ? `translate(${(ecran === 1 ? xc : 0) + SW - 78}px, 22px) scale(${64 / outilW})`
            : `translate(${SW + 28}px, 24px)`,
        }}
        aria-hidden={!(ecran === 1 && s1.mode === 'apart')}
      >
        <p className="outil-titre">{VUES.ficheTitre}</p>
        <dl className="outil-champs">
          {CHAMPS.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>{c.valeur}</dd>
            </div>
          ))}
        </dl>
        <p className="outil-note">{VUES.ficheIndication}</p>
      </div>

      {/* ---------- La feuille du procès-verbal ---------- */}
      <div className="feuille" ref={feuilleRef} style={styleFeuille} aria-label={FEUILLE.nomAccessible}>
        <div className="feuille-corps">
          <p className="acte-titre">{FEUILLE.titre}</p>
          <div className="entete-bloc" ref={enteteRef}>
          <dl className="acte-entete">
            {CHAMPS.map((c, i) => {
              const rempli = dansLacte || recopies > i;
              return (
                <div key={c.label}>
                  <dt>{c.label}</dt>
                  <dd ref={(el) => { champRefs.current[i] = el; }}>
                    {rempli ? <span className="valeur">{c.valeur}</span> : <span className="a-recopier">{VUES.champVide}</span>}
                  </dd>
                </div>
              );
            })}
          </dl>
          {(ecran === 1 || ecran === 2) && dansLacte && <span className="mention">{VUES.repereMarge}</span>}
          </div>
          <div className="rubrique">
            <p className="rubrique-titre" id="rubrique-circonstances">{FEUILLE.rubrique}</p>
            <div ref={texteRef}>{circonstances()}</div>
            {ecran === 2 && s2.phase !== 'vide' && (
              <p className="chrono" aria-hidden="true"><span>{JET.duree}</span> {(dureeAffichee / 1000).toFixed(1).replace('.', ',')} s</p>
            )}
            {gestesVisibles && (
              <div className={`gestes-jet${justeEcrit.current ? ' montent' : ''}`}>
                <span className="etiquette-jet">{JET.etat}</span>
                <span className="gestes">
                  <Bouton ref={gestesRef} onClick={() => { justeEcrit.current = false; setEtats((p) => ({ ...p, s2: { ...p.s2, phase: 'garde' } })); annoncer(JET.annonceGarde); }}>{JET.garder}</Bouton>
                  <Bouton onClick={() => { justeEcrit.current = false; setEtats((p) => ({ ...p, s2: { ...p.s2, phase: 'modif' } })); }}>{JET.modifier}</Bouton>
                  <Bouton onClick={ecarter}>{JET.ecarter}</Bouton>
                </span>
              </div>
            )}
            {ecran === 2 && s2.phase === 'modif' && (
              <div className="gestes-jet">
                <span className="etiquette-jet">{JET.enModification}</span>
                <Bouton onClick={() => { setEtats((p) => ({ ...p, s2: { ...p.s2, phase: 'garde' } })); annoncer(JET.annonceModification); }}>{JET.finModification}</Bouton>
              </div>
            )}
            {ecran === 2 && s2.phase === 'garde' && (
              <p className="gestes-jet"><span className="etiquette-jet">{JET.conserve}</span></p>
            )}
          </div>
          {choixAffiche && (
            <p className={`tracabilite${animer() && ecran === 3 ? ' tampon' : ''}`} ref={traceRef} key={tampon} data-testid="trace">
              {DECISIONS[choixAffiche].trace}
            </p>
          )}
          <div className="signature">
            <p>{FEUILLE.mentionBas}</p>
            <p className="ligne-signature"><span>{FEUILLE.signature}</span></p>
          </div>
        </div>
        <div className={`dock${dansLacte && ecran <= 2 ? ' visible' : ''}`} aria-hidden={!(dansLacte && ecran <= 2)}>
          <span>Assistant</span>
          <span>intégré</span>
        </div>
      </div>

      {ecran === 1 && (
        <p className="compteur" data-testid="compteur">
          {s1.mode === 'acte'
            ? <><strong className="mot" data-testid="ressaisies">Aucun</strong> champ à recopier</>
            : <><strong data-testid="ressaisies">3</strong> champs à recopier</>}
        </p>
      )}

      {/* ---------- Écran 3 : les deux déclarations ---------- */}
      <div className={`sources${ecran === 3 && arrivee3 >= 1 ? ' visible' : ''}${apercu ? ' en-apercu' : ''}`} style={{ left: SW + 28, width: W - SW - 28 }} aria-hidden={ecran !== 3}>
        <p className="sources-titre">{COMPARAISON.titreVolet}</p>
        {(['A1', 'A2'] as Source[]).map((r, idx) => {
          const s = SOURCES[r];
          const ecartee = !!s3.choix && !SOURCES_DE[s3.choix].includes(r);
          return (
            <figure className={`source${ecartee ? ' ecartee' : ''}`} key={r}>
              <figcaption>{s.ref}, {s.nature.toLowerCase()}</figcaption>
              <blockquote>
                « {s.avant}
                <span className="heure-source" ref={(el) => { heureSource.current[r] = el; }}>
                  {ecran === 3 && arrivee3 >= 2 + idx ? <Surligne texte={s.heure} anime={arriveeAnimee && !s3.choix} /> : s.heure}
                </span>
                {s.apres} »
              </blockquote>
            </figure>
          );
        })}
        <p className="sources-note">{COMPARAISON.sousExtraits}</p>
        <div className={`choix${!s3.choix && ecran === 3 ? ' attendu-groupe' : ''}`} role="group" aria-label={COMPARAISON.groupe}>
          {ORDRE_CHOIX.map((c) => (
            <Bouton
              key={c}
              variante="choix"
              aria-pressed={s3.choix === c}
              disabled={ecran !== 3}
              onMouseEnter={() => setApercu(c)}
              onMouseLeave={() => setApercu(null)}
              onFocus={() => setApercu(c)}
              onBlur={() => setApercu(null)}
              onClick={() => choisir(c)}
            >
              {DECISIONS[c].libelle}
            </Bouton>
          ))}
        </div>
      </div>

      {/* ---------- Écran 4 : cent feuilles ---------- */}
      <div className={`cellules${ecran === 4 ? ' deployees' : ''}`} aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => {
          const dx = SW / 2 - (cellX(i) + cw / 2);
          const dy = Math.min(SH, H) / 2 - (cellY(i) + ch / 2);
          return (
            <span
              key={i}
              className={`cellule ${etatCellule(i, s4.etape)}`}
              style={{ width: cw, height: ch, '--x': `${cellX(i)}px`, '--y': `${cellY(i)}px`, '--dx': `${dx}px`, '--dy': `${dy}px`, '--i': i } as CSSProperties}
            />
          );
        })}
      </div>
      {ecran === 4 && (
        <>
          <svg className="anneau-svg" width={W} height={H} aria-hidden="true">
            {s4.etape >= 4 && <path d={anneau} className={`anneau${s4.ouvert ? ' resolu' : ''}`} />}
            {s4.etape >= 4 && !s4.ouvert && <path d={anneau} className="anneau-pulse" />}
          </svg>
          {s4.etape >= 4 && (
            <button
              type="button"
              className="zone-bouton"
              style={{ left: cx(0), top: ry(r1), width: cx(10) - cx(0), height: ry(r2 + 1) - ry(r1) }}
              aria-expanded={s4.ouvert}
              aria-controls="decision-rupture"
              aria-label={MESURE.zone}
              onClick={() => { setEtats((p) => ({ ...p, s4: { ...p.s4, ouvert: true } })); annoncer(`${MESURE.explication} ${MESURE.apres}`); }}
            />
          )}
          <div className="etapes" style={{ left: gw + 48, width: W - gw - 48 }}>
            <p className="illustratif">{MESURE.mention}</p>
            <p className="etapes-legende">{MESURE.legende}</p>
            <p className="sr-only">{MESURE.description}</p>
            <ol aria-hidden="true">
              {ENTONNOIR.map((e, i) => (
                <li key={e.libelle} className={s4.etape > i ? 'visible' : ''}>
                  {i > 0 && (
                    <span className={`chute${i === 2 ? ' chute-forte' : ''}`}>{ecart(ENTONNOIR[i - 1].valeur - e.valeur)}</span>
                  )}
                  <span className="etape-ligne"><strong>{e.valeur}</strong> {e.libelle}</span>
                </li>
              ))}
            </ol>
            <div id="decision-rupture" className={`decision${s4.ouvert ? ' visible' : ''}`} ref={decisionRef} hidden={!s4.ouvert} data-testid="rupture">
              {MESURE.explication}
            </div>
          </div>
        </>
      )}

      {/* ---------- Écran 5 : les quatre enseignements en marge ---------- */}
      {ecran === 5 && (
        <ol className="annotations" style={{ left: SW + 44, width: W - SW - 44 }} aria-hidden="true">
          {ENSEIGNEMENTS.map((e, i) => (
            <li
              key={e.n}
              ref={(el) => { annotRefs.current[i] = el as HTMLDivElement | null; }}
              className={annotes > i ? 'visible' : ''}
              style={{ top: hauts5[i] ?? i * 90 }}
            >
              <span className="annot-n">{e.n}</span>
            </li>
          ))}
        </ol>
      )}

      {/* ---------- Calque des traits et des éléments qui voyagent ---------- */}
      <svg className="traits" width={W} height={H} aria-hidden="true">
        {traits.filter((t) => t.d).map((t) => <TraitSvg key={`${ecran}-${t.id}`} t={t} anime={animerTraits} />)}
      </svg>
      {voyage?.map((v, i) => (
        <span key={i} className="voyageur" ref={(el) => { voyageursRef.current[i] = el; }} style={{ left: v.de.x, top: v.de.y }} aria-hidden="true">
          {v.texte}
        </span>
      ))}
    </div>
  );
}
