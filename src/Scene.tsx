// La scène : la feuille (plainte, puis PV) et, à sa droite, les éléments du dossier.
// Aux étapes de comparaison, la feuille presque vide se resserre et la colonne s'élargit.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { A2, ECRAN0, ECRAN2, ECRAN3, ECRAN4, ECRAN5, EDITEUR, FEUILLE, NOM_SOURCE, PLAINTE, type SourceId } from './donnees';
import { animer } from './mouvement';
import { Bouton, Onde, Portrait, Surligne } from './primitives';
import { reveler } from './secret';
import { texteModifie, versionPropre, type Session } from './session';

export type Maj = (f: (s: Session) => Session) => void;

/** Espaces insécables dans les horaires : « 18 h 30 » ne se coupe jamais en fin de ligne. */
export const insecable = (t: string) => t.replace(/(\d+) h(?: (\d+))?/g, (_, h, m) => (m ? `${h} h ${m}` : `${h} h`));
const texteSource = (id: SourceId): string => (id === 'D1' ? PLAINTE.D1 : id === 'A1' ? PLAINTE.A1 : id === 'A2' ? A2 : reveler('A3'));
const CHAMPS = [
  { label: 'Identité', valeur: PLAINTE.identite },
  { label: 'Date', valeur: PLAINTE.date },
  { label: 'Lieu', valeur: PLAINTE.lieu },
];

/** Repères de la relecture : chaque horaire porte un numéro commun au texte et à l'extrait. */
const REPERES: { fragment: string; numero?: number; source: SourceId }[] = [
  { fragment: '17 juin', source: 'D1' },
  { fragment: '18 h 30', numero: 1, source: 'A3' },
  { fragment: 'place des Tilleuls', source: 'D1' },
  { fragment: '19 h', numero: 2, source: 'A2' },
];
const NUMERO: Partial<Record<SourceId, number>> = { A3: 1, A2: 2 };

const Numero = ({ n, source }: { n: number; source: SourceId }) => (
  <span className="repere-num" role="img" aria-label={ECRAN4.repereAccessible(n, NOM_SOURCE[source])}>{n}</span>
);

interface Marque { texte: string; legende?: string; discret?: boolean }

/** Un extrait du dossier, en police du PV, avec ses passages marqués et, au besoin, leur sens. */
function CarteSource({ id, marques = [], anime, numero }: { id: SourceId; marques?: Marque[]; anime?: boolean; numero?: number }) {
  const texte = insecable(texteSource(id));
  const morceaux: ReactNode[] = [];
  let reste = texte;
  marques.forEach((m, k) => {
    const cible = insecable(m.texte);
    const i = reste.indexOf(cible);
    if (i < 0) return;
    morceaux.push(<Fragment key={`t${k}`}>{reste.slice(0, i)}</Fragment>);
    morceaux.push(m.discret
      ? <span key={`m${k}`} className="marque-discrete">{cible}</span>
      : <span key={`m${k}`} className="passage-source"><Surligne texte={cible} anime={anime} /></span>);
    reste = reste.slice(i + cible.length);
  });
  morceaux.push(<Fragment key="fin">{reste}</Fragment>);
  const legendes = marques.filter((m) => m.legende);
  return (
    <figure className="source" data-source={id} data-testid={`source-${id}`}>
      <figcaption>
        {numero && <Numero n={numero} source={id} />}
        {(id === 'A1' || id === 'A3') && <Portrait taille={22} />}
        {NOM_SOURCE[id]}
      </figcaption>
      <blockquote>« {morceaux} »</blockquote>
      {legendes.map((m) => (
        <p key={m.texte} className={`source-legende${anime ? ' apparait-tard' : ''}`}>
          <span className="pastille-surligne" aria-hidden="true" />{m.legende}
        </p>
      ))}
    </figure>
  );
}

let plainteJouee = false;

interface Props {
  ecran: number;
  session: Session;
  maj: Maj;
  /** L'action de l'étape 3, placée dans le prolongement de la question. */
  poser(): void;
}

export function Scene({ ecran, session: s, maj, poser }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pret, setPret] = useState(false);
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

  // ---- Géométrie : la feuille se resserre tant que le PV reste vide ----
  const W = taille.w || 717;
  const comparaison = ecran >= 1 && ecran <= 3;
  const SW = comparaison ? Math.min(330, Math.round(W * 0.44)) : Math.min(416, Math.round(W * 0.58));
  const SH = Math.round(SW * 1.414);
  const fx = ecran === 0 ? Math.max(0, Math.round((W - SW) / 2)) : 0;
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

  // ---- Surlignages animés à leur première apparition ----
  const vu = useRef(new Set<string>());
  const premiere = useRef<Record<string, boolean>>({});
  const cle = `${ecran}-${s.sourcesVues}`;
  if (!(cle in premiere.current)) {
    premiere.current[cle] = !vu.current.has(cle) && animer();
    vu.current.add(cle);
  }
  const anime = premiere.current[cle];
  useEffect(() => { if (!s.compare) { vu.current.clear(); premiere.current = {}; } }, [s.compare]);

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

  /** La proposition, avec ses repères : numéros pour les horaires, marque discrète pour la date et le lieu. */
  const avecReperes = (texte: string) => {
    const t = insecable(texte);
    const morceaux: ReactNode[] = [];
    let reste = t;
    REPERES.forEach((r, k) => {
      const f = insecable(r.fragment);
      const i = reste.indexOf(f);
      if (i < 0) return;
      morceaux.push(<Fragment key={`t${k}`}>{reste.slice(0, i)}</Fragment>);
      morceaux.push(r.numero
        ? <span key={k} className="fragment-horaire" data-repere={r.numero}><span className="fragment-surligne">{f}</span><Numero n={r.numero} source={r.source} /></span>
        : <span key={k} className="marque-discrete">{f}</span>);
      reste = reste.slice(i + f.length);
    });
    morceaux.push(<Fragment key="fin">{reste}</Fragment>);
    return morceaux;
  };

  const modifie = texteModifie(s);
  let rubrique: ReactNode;
  if (ecran === 4 && s.edition) {
    rubrique = (
      <div className="champ-passage">
        <label htmlFor="champ-passage" className="proposition-etiquette">
          {ECRAN4.champ}{modifie && <span className="etiquette-modifie">{ECRAN4.modifie}</span>}
        </label>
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
        <p className="proposition-etiquette">
          {ECRAN4.propositionTitre}{modifie && <span className="etiquette-modifie">{ECRAN4.modifie}</span>}
        </p>
        <p className="proposition-texte">{s.sourcesVues && !modifie ? avecReperes(s.texte) : insecable(s.texte)}</p>
      </div>
    );
  } else if (ecran === 5 && s.insere) {
    rubrique = (
      <>
        <p className="passage-insere" data-testid="passage-insere">{insecable(s.insere)}</p>
        {versionPropre(s) && <p className="etiquette-modifie seule">{ECRAN4.modifie}</p>}
      </>
    );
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
      <dl className="acte-entete" data-testid="entete">
        {CHAMPS.map((c) => <div key={c.label}><dt>{c.label}</dt><dd><span className="valeur">{c.valeur}</span></dd></div>)}
      </dl>
      <p className="mention-entete">{FEUILLE.repere}</p>
      <div className="rubrique">
        <p className="rubrique-titre">{FEUILLE.rubrique}</p>
        <div className="brouillon" data-testid="brouillon">{rubrique}</div>
      </div>
      <p className="mention-bas">{FEUILLE.mentionBas}</p>
      <div className="ligne-signature"><span>{FEUILLE.signature}</span></div>
    </>
  );

  // ---- La colonne du dossier ----
  let colonne: ReactNode = null;
  if (ecran === 1) {
    colonne = (
      <>
        <CarteSource id="A1" />
        <CarteSource id="A2" />
      </>
    );
  } else if (ecran === 2) {
    colonne = (
      <>
        <CarteSource id="A1" marques={[{ texte: 'vers 18 h 30', legende: ECRAN2.legendeA1 }]} anime={anime} />
        <CarteSource id="A2" marques={[{ texte: '19 h', legende: ECRAN2.legendeA2 }]} anime={anime} />
        <section className={`question-ia${anime ? ' apparait-tard' : ''}`} aria-labelledby="titre-question">
          <p className="question-ia-titre" id="titre-question">{ECRAN2.questionTitre}</p>
          <p className="question-ia-texte" data-testid="question-suggeree">« {ECRAN2.question} »</p>
          <Bouton variante="primaire" className="action" onClick={poser}>{ECRAN2.action}</Bouton>
        </section>
      </>
    );
  } else if (ecran === 3) {
    colonne = (
      <>
        <section className="reponse-camille" aria-labelledby="titre-reponse">
          <p className="reponse-qui" id="titre-reponse"><Portrait taille={26} />{ECRAN3.reponseTitre}<span className="etiquette-fictive">{ECRAN3.fictif}</span></p>
          <blockquote className="reponse-texte" data-testid="source-A3" data-source="A3">« {insecable(reveler('A3'))} »</blockquote>
        </section>
        <section className="constat" aria-labelledby="titre-constat" data-testid="constat">
          <p className="constat-titre" id="titre-constat">{ECRAN3.constatTitre}</p>
          <dl>
            <div><dt>18&nbsp;h&nbsp;30</dt><dd>{reveler('constat1830')}</dd></div>
            <div><dt>19&nbsp;h</dt><dd>{ECRAN3.constat19}</dd></div>
          </dl>
          <p className="constat-inconnue">{ECRAN3.inconnue}</p>
        </section>
        {s.plainteVisible && <CarteSource id="A1" />}
      </>
    );
  } else if (ecran === 4 && s.sourcesVues) {
    colonne = (
      <>
        <CarteSource id="D1" marques={[{ texte: '17 juin', discret: true }, { texte: 'place des Tilleuls', discret: true }]} />
        <CarteSource id="A3" marques={[{ texte: '18 h 30' }]} anime={anime} numero={NUMERO.A3} />
        <CarteSource id="A2" marques={[{ texte: '19 h' }]} anime={anime} numero={NUMERO.A2} />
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
        className={`feuille${pv ? ' cadre cadre-lrppn' : ''}${comparaison ? ' resserree' : ''}`}
        style={{ width: SW, minHeight: SH, transform: `translateX(${fx}px)` }}
        role="region"
        aria-label={pv ? FEUILLE.nomAccessible : ECRAN0.feuilleTitre}
        data-testid="feuille"
      >
        {pv && <div className="editeur-barre" aria-hidden="true">{EDITEUR}</div>}
        <div className="feuille-corps" key={pv ? 'pv' : 'plainte'}>{pv ? corpsPv : corpsPlainte}</div>
      </div>

      {colonne && (
        <div className="colonne-sources" style={{ left: colX, width: colW }} data-testid="colonne" key={`col-${cle}-${s.relireSources}`}>
          {colonne}
        </div>
      )}
    </div>
  );
}
