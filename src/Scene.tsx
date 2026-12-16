// La scène : la feuille (plainte, puis PV) et, à sa droite, la colonne des extraits.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { A2, ECRAN0, ECRAN2, ECRAN3, ECRAN4, ECRAN5, EDITEUR, FEUILLE, NOM_SOURCE, PLAINTE, type SourceId } from './donnees';
import { animer, courbe, relatif } from './mouvement';
import { Onde, Portrait, Surligne } from './primitives';
import { reveler } from './secret';
import { proposition, versionPropre, type Session } from './session';

export type Maj = (f: (s: Session) => Session) => void;

/** Espaces insécables dans les horaires : « 18 h 30 » ne se coupe jamais en fin de ligne. */
export const insecable = (t: string) => t.replace(/(\d+) h(?: (\d+))?/g, (_, h, m) => (m ? `${h} h ${m}` : `${h} h`));
const texteSource = (id: SourceId): string => (id === 'D1' ? PLAINTE.D1 : id === 'A1' ? PLAINTE.A1 : id === 'A2' ? A2 : reveler('A3'));
const CHAMPS = [
  { label: 'Identité', valeur: PLAINTE.identite },
  { label: 'Date', valeur: PLAINTE.date },
  { label: 'Lieu', valeur: PLAINTE.lieu },
];

/** Les passages de la proposition reliés chacun à un extrait. */
type CleLien = 'date' | 'h1830' | 'lieu' | 'h19';
const LIENS_PROPOSITION: { cle: CleLien; fragment: string; source: SourceId; passage: string }[] = [
  { cle: 'date', fragment: '17 juin', source: 'D1', passage: '17 juin' },
  { cle: 'h1830', fragment: '18 h 30', source: 'A3', passage: '18 h 30' },
  { cle: 'lieu', fragment: 'place des Tilleuls', source: 'D1', passage: 'place des Tilleuls' },
  { cle: 'h19', fragment: '19 h', source: 'A2', passage: '19 h' },
];

interface Trait { id: string; d: string }
function TraitSvg({ t }: { t: Trait }) {
  const [trace, setTrace] = useState(!animer());
  useEffect(() => {
    if (trace) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setTrace(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [trace]);
  const n = t.d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const bouts = n.length >= 8 ? [[n[0], n[1]], [n[n.length - 2], n[n.length - 1]]] : [];
  return (
    <g className={`trait-groupe trait-encre${trace ? ' trace' : ''}`}>
      <path d={t.d} pathLength={1} className="trait" />
      {bouts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} className="trait-point" />)}
    </g>
  );
}

interface Marque { texte: string; cle?: string; legende?: string }

/** Un extrait du dossier, en police du PV, avec ses passages surlignés et, au besoin, leur sens. */
function CarteSource({ id, marques = [], anime, refs }: {
  id: SourceId; marques?: Marque[]; anime?: boolean; refs?: Partial<Record<string, HTMLElement | null>>;
}) {
  const texte = insecable(texteSource(id));
  const morceaux: ReactNode[] = [];
  let reste = texte;
  marques.forEach((m, k) => {
    const cible = insecable(m.texte);
    const i = reste.indexOf(cible);
    if (i < 0) return;
    morceaux.push(<Fragment key={`t${k}`}>{reste.slice(0, i)}</Fragment>);
    morceaux.push(
      <span key={`m${k}`} className="passage-source" ref={(el) => { if (refs && m.cle) refs[m.cle] = el; }}>
        <Surligne texte={cible} anime={anime} />
      </span>,
    );
    reste = reste.slice(i + cible.length);
  });
  morceaux.push(<Fragment key="fin">{reste}</Fragment>);
  const legendes = marques.filter((m) => m.legende);
  return (
    <figure className="source" data-source={id} data-testid={`source-${id}`}>
      <figcaption>{id !== 'A2' && <Portrait taille={22} />}{NOM_SOURCE[id]}</figcaption>
      <blockquote>« {morceaux} »</blockquote>
      {legendes.map((m) => (
        <p key={m.texte} className={`source-legende${anime ? ' apparait-tard' : ''}`}>
          <span className="pastille-surligne" aria-hidden="true" />« {insecable(m.texte)} » : {m.legende}
        </p>
      ))}
    </figure>
  );
}

/** La réponse de Camille : une onde, puis le texte, la première fois seulement. */
let reponseJouee = false;
let plainteJouee = false;

interface Props {
  ecran: number;
  session: Session;
  maj: Maj;
}

export function Scene({ ecran, session: s, maj }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pret, setPret] = useState(false);
  const [polices, setPolices] = useState(0);
  useLayoutEffect(() => {
    const el = scene.current;
    if (!el) return;
    const mesurer = () => setTaille({ w: el.clientWidth, h: el.clientHeight });
    mesurer();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mesurer) : null;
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
  const SW = Math.min(416, Math.round(W * 0.58));
  const SH = Math.round(SW * 1.414);
  const xc = Math.max(0, Math.round((W - SW) / 2));
  const fx = ecran === 0 ? xc : 0;
  const colX = SW + 24;
  const colW = Math.max(220, W - colX);

  // ---- 1. La plainte s'écrit, sans retarder le bouton ----
  const [phasePlainte, setPhasePlainte] = useState<'onde' | 'ecrit' | 'fin'>(() => (ecran === 0 && !plainteJouee && animer() ? 'onde' : 'fin'));
  useEffect(() => {
    if (phasePlainte !== 'onde') return;
    plainteJouee = true;
    const t1 = window.setTimeout(() => setPhasePlainte('ecrit'), 450);
    const t2 = window.setTimeout(() => setPhasePlainte('fin'), 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // L'écriture ne se joue qu'au premier affichage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- 4. La réponse de Camille arrive comme une voix, puis s'écrit ----
  const [arrivee, setArrivee] = useState<'onde' | 'ecrit' | 'fin'>('fin');
  useEffect(() => {
    if (!s.question) { reponseJouee = false; return; }
    if (ecran !== 3 || reponseJouee) return;
    reponseJouee = true;
    if (!animer()) return;
    setArrivee('onde');
    const t1 = window.setTimeout(() => setArrivee('ecrit'), 700);
    const t2 = window.setTimeout(() => setArrivee('fin'), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); setArrivee('fin'); };
  }, [ecran, s.question]);

  // ---- Surlignages : animés à la première apparition de chaque écran ----
  const vu = useRef(new Set<string>());
  const premiereFois = (cle: string) => {
    if (vu.current.has(cle)) return false;
    vu.current.add(cle);
    return animer();
  };
  const animeComparaison = useRef(false);
  const animeSources = useRef(false);
  const cleEcran = `${ecran}-${s.sourcesVues}`;
  const derniereCle = useRef('');
  if (derniereCle.current !== cleEcran) {
    derniereCle.current = cleEcran;
    if (ecran === 2) animeComparaison.current = premiereFois('comparaison');
    if (ecran === 4 && s.sourcesVues) animeSources.current = premiereFois('sources');
  }
  useEffect(() => { if (!s.compare) vu.current.clear(); }, [s.compare]);

  // ---- Traits : de la proposition vers les extraits ----
  const fragRefs = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const cibleRefs = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const [traits, setTraits] = useState<Trait[]>([]);
  const relier = ecran === 4 && s.sourcesVues && !s.edition && s.texte === proposition();
  useLayoutEffect(() => {
    if (!relier || !scene.current) { setTraits([]); return; }
    const calculer = () => {
      const base = scene.current;
      const bord = fx + SW + 3;
      const liste: Trait[] = [];
      for (const l of LIENS_PROPOSITION) {
        const a = relatif(fragRefs.current[l.cle] ?? null, base);
        const b = relatif(cibleRefs.current[l.cle] ?? null, base);
        if (!a || !b) continue;
        // Le trait s'arrête au bord de la colonne, à la hauteur du passage surligné, sans recouvrir le texte.
        liste.push({ id: l.cle, d: courbe(bord, a.y + a.h / 2, colX - 6, b.y + b.h / 2) });
      }
      setTraits(liste);
    };
    calculer();
    const t = window.setTimeout(calculer, 420);
    return () => clearTimeout(t);
  }, [relier, taille.w, taille.h, polices, fx, SW, colX]);

  // ---- La feuille ----
  const pv = ecran >= 1;
  const corpsPlainte = (
    <>
      <p className="acte-titre">{ECRAN0.feuilleTitre}</p>
      <div className="plainte-zone">
        {phasePlainte === 'onde' && <span className="onde-plainte"><Onde largeur={Math.min(260, SW - 140)} hauteur={30} intensite={1} /></span>}
        {phasePlainte === 'ecrit' && <span className="onde-plainte"><Onde largeur={Math.min(260, SW - 140)} hauteur={30} intensite={1} resorbee dureeResorption={1000} /></span>}
        <blockquote className="citation-plainte" aria-label={`« ${PLAINTE.A1} »`} data-testid="plainte">
          {Array.from(`« ${insecable(PLAINTE.A1)} »`).map((l, i, t) => (
            <span key={i} aria-hidden="true" className={`lettre${phasePlainte !== 'onde' ? ' ecrite' : ''}`} style={{ '--i': i, '--n': t.length } as CSSProperties}>{l}</span>
          ))}
        </blockquote>
      </div>
      <p className={`sous-extrait${phasePlainte === 'fin' ? ' visible' : ''}`}>{ECRAN0.sousExtrait}</p>
    </>
  );

  const textePropose = (texte: string) => {
    // Découpe la proposition autour des passages reliés, dans l'ordre du texte.
    const t = insecable(texte);
    const morceaux: ReactNode[] = [];
    let reste = t;
    for (const l of LIENS_PROPOSITION) {
      const f = insecable(l.fragment);
      const i = reste.indexOf(f);
      if (i < 0) continue;
      morceaux.push(<Fragment key={`t-${l.cle}`}>{reste.slice(0, i)}</Fragment>);
      morceaux.push(
        <span key={l.cle} className={`fragment-lie${relier ? ' lie' : ''}`} data-lien={l.cle} ref={(el) => { fragRefs.current[l.cle] = el; }}>{f}</span>,
      );
      reste = reste.slice(i + f.length);
    }
    morceaux.push(<Fragment key="fin">{reste}</Fragment>);
    return morceaux;
  };

  let rubrique: ReactNode;
  if (ecran === 4 && s.edition) {
    rubrique = (
      <div className="champ-passage">
        <label htmlFor="champ-passage" className="proposition-etiquette">{ECRAN4.champ}</label>
        <textarea
          id="champ-passage"
          data-testid="champ-passage"
          value={s.texte}
          rows={6}
          onChange={(e) => { const v = e.target.value; maj((x) => ({ ...x, texte: v })); }}
        />
        <p className="champ-note">{ECRAN4.libre}</p>
      </div>
    );
  } else if (ecran === 4) {
    rubrique = (
      <div className="proposition" data-testid="proposition">
        <p className="proposition-etiquette">{ECRAN4.propositionTitre}</p>
        <p className="proposition-texte">{s.texte === proposition() ? textePropose(s.texte) : s.texte}</p>
      </div>
    );
  } else if (ecran === 5 && s.insere) {
    rubrique = <p className="passage-insere" data-testid="passage-insere">{insecable(s.insere)}</p>;
  } else {
    rubrique = (
      <div className="rubrique-vide">
        <span className="a-rediger">{FEUILLE.rubriqueVide}</span>
        <div className="lignes-vides" aria-hidden="true"><span /><span /><span /></div>
      </div>
    );
  }

  const corpsPv = (
    <>
      <p className="acte-titre">{FEUILLE.titre}</p>
      <div className="entete-bloc">
        <dl className="acte-entete" data-testid="entete">
          {CHAMPS.map((c) => <div key={c.label}><dt>{c.label}</dt><dd><span className="valeur">{c.valeur}</span></dd></div>)}
        </dl>
        <p className="mention">{FEUILLE.repere}</p>
      </div>
      <div className="rubrique">
        <p className="rubrique-titre">{FEUILLE.rubrique}</p>
        <div className="brouillon" data-testid="brouillon">{rubrique}</div>
      </div>
      <p className="mention-bas">{FEUILLE.mentionBas}</p>
      <div className="ligne-signature"><span>{FEUILLE.signature}</span></div>
    </>
  );

  // ---- La colonne des extraits ----
  let colonne: ReactNode = null;
  if (ecran === 1) {
    colonne = (
      <>
        <CarteSource id="A1" />
        <CarteSource id="A2" />
      </>
    );
  } else if (ecran === 2) {
    const a = animeComparaison.current;
    colonne = (
      <>
        <CarteSource id="A1" marques={[{ texte: 'vers 18 h 30', legende: ECRAN2.legendeA1 }]} anime={a} />
        <CarteSource id="A2" marques={[{ texte: '19 h', legende: ECRAN2.legendeA2 }]} anime={a} />
        <section className={`analyse-ia${a ? ' apparait-tard' : ''}`} aria-label={ECRAN2.manquanteTitre}>
          <p className="analyse-titre">{ECRAN2.manquanteTitre}</p>
          <p className="analyse-texte">{ECRAN2.manquante}</p>
          <p className="analyse-titre">{ECRAN2.questionTitre}</p>
          <p className="analyse-question" data-testid="question-suggeree">« {ECRAN2.question} »</p>
        </section>
      </>
    );
  } else if (ecran === 3) {
    colonne = (
      <>
        <CarteSource id="A1" />
        <div className="echange" data-testid="echange">
          <p className="echange-qui">{ECRAN3.vous}</p>
          <p className="echange-question">« {ECRAN2.question} »</p>
          <p className="echange-qui"><Portrait taille={22} />{ECRAN3.camille} <span className="etiquette-fictive">{ECRAN3.reponseFictive}</span></p>
          {arrivee === 'onde' ? (
            <span className="onde-reponse"><Onde largeur={Math.min(240, colW - 20)} hauteur={26} intensite={1} /></span>
          ) : (
            <blockquote className="echange-reponse" data-testid="source-A3" data-source="A3" aria-label={`« ${reveler('A3')} »`}>
              {arrivee === 'ecrit' && <span className="onde-ecriture"><Onde largeur={Math.min(240, colW - 20)} hauteur={26} intensite={1} resorbee dureeResorption={1100} /></span>}
              {Array.from(`« ${insecable(reveler('A3'))} »`).map((l, i, t) => (
                <span key={i} aria-hidden="true" className="lettre ecrite" style={{ '--i': i, '--n': t.length } as CSSProperties}>{l}</span>
              ))}
            </blockquote>
          )}
        </div>
        <CarteSource id="A2" marques={[{ texte: '19 h', legende: ECRAN2.legendeA2 }]} />
      </>
    );
  } else if (ecran === 4 && s.sourcesVues) {
    const a = animeSources.current;
    const refs = cibleRefs.current;
    colonne = (
      <>
        <CarteSource id="D1" marques={[{ texte: '17 juin', cle: 'date' }, { texte: 'place des Tilleuls', cle: 'lieu' }]} anime={a} refs={refs} />
        <CarteSource id="A3" marques={[{ texte: '18 h 30', cle: 'h1830' }]} anime={a} refs={refs} />
        <CarteSource id="A2" marques={[{ texte: '19 h', cle: 'h19' }]} anime={a} refs={refs} />
      </>
    );
  } else if (ecran === 5 && s.relireSources) {
    colonne = (
      <>
        <CarteSource id="A1" />
        <CarteSource id="A2" />
        <CarteSource id="A3" />
      </>
    );
  } else if (ecran === 5) {
    const vous = versionPropre(s) ? ECRAN5.vousPropre : ECRAN5.vous;
    colonne = (
      <section className="contributions" aria-labelledby="titre-contributions" data-testid="contributions">
        <p className="contributions-titre" id="titre-contributions">{ECRAN5.contributionsTitre}</p>
        <dl>
          {[ECRAN5.logiciel, ECRAN5.ia, vous].map(([qui, quoi]) => (
            <div key={qui} className="contribution"><dt>{qui}</dt><dd>{quoi}</dd></div>
          ))}
        </dl>
        {s.exemple && <p className="exemple">{ECRAN5.exemple}</p>}
      </section>
    );
  }

  return (
    <div ref={scene} className={`scene ecran-${ecran}${pret ? ' pret' : ''}`} data-testid="scene">
      <div
        className={`feuille${pv ? ' cadre cadre-lrppn' : ''}`}
        style={{ width: SW, minHeight: SH, transform: `translateX(${fx}px)` }}
        role="region"
        aria-label={pv ? FEUILLE.nomAccessible : ECRAN0.feuilleTitre}
        data-testid="feuille"
      >
        {pv && <div className="editeur-barre" aria-hidden="true">{EDITEUR}</div>}
        <div className="feuille-corps" key={pv ? 'pv' : 'plainte'}>{pv ? corpsPv : corpsPlainte}</div>
      </div>

      {colonne && (
        <div className="colonne-sources" style={{ left: colX, width: colW }} data-testid="colonne" key={`col-${cleEcran}-${s.relireSources}`}>
          {colonne}
        </div>
      )}

      <svg className="traits" width={W} height={taille.h || 560} aria-hidden="true">
        {traits.map((t) => <TraitSvg key={t.id} t={t} />)}
      </svg>
    </div>
  );
}
