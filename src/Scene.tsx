// La scène : la feuille (plainte, puis PV) et, à sa droite, ce qui change dans le dossier.
// Quand une pièce est analysée, elle s'agrandit et la feuille se resserre.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  DOSSIER, E1, E2, E4, E5, E7, E8, E9, E10, E11, EDITEUR, FACTURE, FEUILLE, LIBELLES, NOTES, PLAINTE,
} from './donnees';
import { animer } from './mouvement';
import { Onde, Portrait, Surligne } from './primitives';
import { reveler } from './secret';
import {
  pvMentionneFacture, pvModifie, rubriquesSynthese, syntheseARevoir, syntheseModifiee, texteModifie, type Session,
} from './session';

export type Maj = (f: (s: Session) => Session) => void;

/** Espaces insécables dans les horaires et les montants : « 18 h 30 » et « 950 € » ne se coupent jamais. */
export const insecable = (t: string) =>
  t.replace(/(\d+) h(?: (\d+))?/g, (_, h, m) => (m ? `${h}\u00a0h\u00a0${m}` : `${h}\u00a0h`)).replace(/(\d) €/g, '$1\u00a0€');

/** Une valeur reliée à sa source : numéro commun au texte et à l'extrait. */
const Numero = ({ n, source }: { n: number; source: string }) => (
  <span className="repere-num" role="img" aria-label={E7.repereAccessible(n, source)}>{n}</span>
);

/** Repères de la relecture, dans l'ordre du texte. */
const REPERES: { fragment: string; numero?: number; source: string }[] = [
  { fragment: '17 juin', source: 'Plainte initiale' },
  { fragment: '18 h 30', numero: 1, source: 'Réponse complémentaire de Camille' },
  { fragment: 'place des Tilleuls', source: 'Plainte initiale' },
  { fragment: '19 h', numero: 2, source: 'Notes d’audition' },
  { fragment: '950 €', numero: 3, source: 'Plainte et réponse complémentaire de Camille' },
  { fragment: '890 €', numero: 4, source: 'Facture du vélo' },
];

/** Découpe un texte autour de fragments à mettre en forme, dans l'ordre où ils apparaissent. */
function decouper(texte: string, fragments: string[], rendu: (f: string, k: number) => ReactNode): ReactNode[] {
  const morceaux: ReactNode[] = [];
  let reste = texte;
  fragments.forEach((brut, k) => {
    const f = insecable(brut);
    const i = reste.indexOf(f);
    if (i < 0) return;
    morceaux.push(<Fragment key={`t${k}`}>{reste.slice(0, i)}</Fragment>);
    morceaux.push(<Fragment key={`f${k}`}>{rendu(f, k)}</Fragment>);
    reste = reste.slice(i + f.length);
  });
  morceaux.push(<Fragment key="fin">{reste}</Fragment>);
  return morceaux;
}

/** Un extrait du dossier, en police du PV. */
function Extrait({ titre, texte, marques = [], legendes = [], anime, numero, portrait, testid }: {
  titre: string; texte: string; marques?: string[]; legendes?: string[]; anime?: boolean; numero?: number; portrait?: boolean; testid?: string;
}) {
  return (
    <figure className="source" data-testid={testid}>
      <figcaption>
        {numero && <Numero n={numero} source={titre} />}
        {portrait && <Portrait taille={20} />}
        {titre}
      </figcaption>
      <blockquote>« {decouper(insecable(texte), marques, (f) => <span className="passage-source"><Surligne texte={f} anime={anime} /></span>)} »</blockquote>
      {legendes.map((l) => (
        <p key={l} className={`source-legende${anime ? ' apparait-tard' : ''}`}><span className="pastille-surligne" aria-hidden="true" />{l}</p>
      ))}
    </figure>
  );
}

/** Une réponse de Camille : déclaration du personnage fictif, distincte de l'analyse de l'IA. */
const Reponse = ({ texte, testid }: { texte: string; testid: string }) => (
  <section className="reponse-camille entre" aria-label={E4.reponseTitre}>
    <p className="reponse-qui"><Portrait taille={24} />{E4.reponseTitre}<span className="etiquette">{LIBELLES.fictif}</span></p>
    <blockquote className="reponse-texte" data-testid={testid}>« {insecable(texte)} »</blockquote>
  </section>
);

let plainteJouee = false;

interface Props {
  etape: number;
  session: Session;
  maj: Maj;
}

export function Scene({ etape, session: s, maj }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pret, setPret] = useState(false);
  const [sourceOuverte, setSourceOuverte] = useState<string | null>(null);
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
  useEffect(() => setSourceOuverte(null), [etape]);

  // ---- Géométrie : la feuille se resserre quand une pièce ou des extraits occupent la scène ----
  const W = taille.w || 717;
  const largeurFeuille = [0.58, 0.46, 0.46, 0.46, 0.3, 0.58, 0.58, 0.54, 0.46, 0, 0.56][etape];
  /** À partir de la question, l'en-tête se replie sur deux lignes : la feuille s'ouvre au niveau de « Circonstances ». */
  const enteteCompacte = etape >= 3;
  const SW = Math.min(416, Math.round(W * largeurFeuille));
  const SH = Math.round(Math.min(416, W * 0.58) * 1.414);
  const fx = etape === 0 ? Math.max(0, Math.round((W - SW) / 2)) : 0;
  const colX = etape === 9 ? 0 : SW + 22;
  const colW = Math.max(220, W - colX);

  // ---- 1. La plainte s'écrit, sans retarder le bouton ----
  const [phasePlainte, setPhasePlainte] = useState<'onde' | 'ecrit' | 'fin'>(() => (etape === 0 && !plainteJouee && animer() ? 'onde' : 'fin'));
  useEffect(() => {
    if (phasePlainte !== 'onde') return;
    plainteJouee = true;
    const t1 = window.setTimeout(() => setPhasePlainte('ecrit'), 450);
    const t2 = window.setTimeout(() => setPhasePlainte('fin'), 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // L'écriture ne se joue qu'au premier affichage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Animations à la première apparition de chaque état ----
  const vus = useRef(new Set<string>());
  const premiere = (cle: string) => {
    if (vus.current.has(cle)) return false;
    vus.current.add(cle);
    return animer();
  };
  const memo = useRef<Record<string, boolean>>({});
  const etapeMemo = useRef(etape);
  if (etapeMemo.current !== etape) { etapeMemo.current = etape; memo.current = {}; }
  const anime = (cle: string) => {
    if (!(cle in memo.current)) memo.current[cle] = premiere(cle);
    return memo.current[cle];
  };
  useEffect(() => { if (!s.dossier) { vus.current.clear(); memo.current = {}; } }, [s.dossier]);

  // ---- La feuille du PV ----
  const pv = etape >= 1 && etape !== 9;
  const remplissage = s.prerempli && anime('remplissage');
  const modifie = texteModifie(s);
  const paragraphes = (t: string, rendu?: (p: string) => ReactNode) =>
    t.split(/\n\s*\n/).map((p, i) => <p key={i}>{rendu ? rendu(insecable(p)) : insecable(p)}</p>);
  const avecReperes = (p: string) =>
    decouper(p, REPERES.map((r) => r.fragment).filter((f) => p.includes(insecable(f))), (f) => {
      const r = REPERES.find((x) => insecable(x.fragment) === f)!;
      return r.numero
        ? <span className="fragment-valeur"><span className="fragment-surligne">{f}</span><Numero n={r.numero} source={r.source} /></span>
        : <span className="marque-discrete">{f}</span>;
    });
  const avecFacture = (p: string) =>
    decouper(p, [p.match(/factur\S*/i)?.[0] ?? '\u0000'], (f) => <mark className="mention-facture" data-testid="mention-facture">{f}</mark>);

  let rubrique: ReactNode;
  if (etape === 6 && s.edition) {
    rubrique = (
      <div className="champ-passage">
        <label htmlFor="champ-passage" className="statut">{E7.champ}{modifie && <span className="etiquette">{LIBELLES.modifie}</span>}</label>
        <textarea id="champ-passage" data-testid="champ-passage" value={s.texte} rows={6}
          onChange={(e) => { const v = e.target.value; maj((x) => ({ ...x, texte: v })); }} />
        <p className="champ-note">{E7.libre}</p>
      </div>
    );
  } else if (etape === 5 || etape === 6) {
    rubrique = (
      <div className="proposition" data-testid="proposition">
        <p className="statut">{LIBELLES.propositionIA}{modifie && <span className="etiquette">{LIBELLES.modifie}</span>}</p>
        <div className="proposition-texte">{paragraphes(s.texte, etape === 6 && !modifie ? avecReperes : undefined)}</div>
      </div>
    );
  } else if (etape >= 7 && s.insere) {
    rubrique = (
      <div data-testid="passage-insere">
        <div className="passage-insere">{paragraphes(s.insere, etape === 7 && !s.factureJointe ? avecFacture : undefined)}</div>
        {pvModifie(s) && <p className="etiquette seule">{LIBELLES.modifie}</p>}
      </div>
    );
  } else {
    rubrique = (
      <div className="rubrique-vide">
        <span className="a-rediger">{FEUILLE.rubriqueVide}</span>
        <div className="lignes-vides" aria-hidden="true"><span /><span /><span /></div>
      </div>
    );
  }

  const description = s.brouillon && etape >= 5 && (
    <p className="description-velo" data-testid="description-velo">
      <span className="description-titre">{FEUILLE.description} :</span> Horizon Urban 500 · Bleu nuit · n° VH2024-008721
      <span className="provenance">{FEUILLE.descriptionSource}</span>
    </p>
  );

  const groupes: ('dossier' | 'plainte')[] = ['dossier', 'plainte'];
  const corpsPv = (
    <>
      <p className="acte-titre">{FEUILLE.titre}</p>
      {enteteCompacte ? (
        <div className="entete compacte" data-testid="entete">
          {groupes.map((g) => (
            <p key={g}>
              {FEUILLE.champs.filter((c) => c.origine === g).map((c) => c.valeur).join(' · ')}
              <span className="provenance">{g === 'dossier' ? LIBELLES.repriseDossier : LIBELLES.reprisePlainte}</span>
            </p>
          ))}
        </div>
      ) : (
      <div className={`entete${remplissage ? ' se-remplit' : ''}`} data-testid="entete">
        {groupes.map((g) => (
          <div key={g} className="entete-groupe">
            <dl className="acte-entete">
              {FEUILLE.champs.filter((c) => c.origine === g).map((c, i) => (
                <div key={c.label} style={{ '--i': i + (g === 'plainte' ? 2 : 0) } as CSSProperties}>
                  <dt>{c.label}</dt>
                  <dd>{s.prerempli ? <span className="valeur">{c.valeur}</span> : <span className="a-renseigner">{FEUILLE.aRenseigner}</span>}</dd>
                </div>
              ))}
            </dl>
            {s.prerempli && <p className="provenance">{g === 'dossier' ? LIBELLES.repriseDossier : LIBELLES.reprisePlainte}</p>}
          </div>
        ))}
      </div>
      )}
      {description}
      <div className="rubrique">
        <p className="rubrique-titre">{FEUILLE.rubrique}</p>
        <div className="brouillon" data-testid="brouillon">{rubrique}</div>
      </div>
      <p className="mention-bas">{FEUILLE.mentionBas}</p>
      <div className="ligne-signature"><span>{FEUILLE.signature}</span></div>
    </>
  );

  const corpsPlainte = (
    <>
      <p className="acte-titre">{E1.feuilleTitre}</p>
      <div className="plainte-zone">
        {phasePlainte === 'onde' && <span className="onde-plainte"><Onde largeur={Math.min(260, SW - 140)} hauteur={30} intensite={1} /></span>}
        {phasePlainte === 'ecrit' && <span className="onde-plainte"><Onde largeur={Math.min(260, SW - 140)} hauteur={30} intensite={1} resorbee dureeResorption={1000} /></span>}
        <blockquote className="citation-plainte" aria-label={`« ${PLAINTE.declaration} »`} data-testid="plainte">
          {Array.from(`« ${insecable(PLAINTE.declaration)} »`).map((l, i, t) => (
            <span key={i} aria-hidden="true" className={`lettre${phasePlainte !== 'onde' ? ' ecrite' : ''}`} style={{ '--i': i, '--n': t.length } as CSSProperties}>{l}</span>
          ))}
        </blockquote>
      </div>
      <p className={`sous-extrait${phasePlainte === 'fin' ? ' visible' : ''}`}>{E1.sousExtrait}</p>
    </>
  );

  // ---- La colonne : ce qui change dans le dossier ----
  let colonne: ReactNode = null;
  if (etape === 1) {
    colonne = (
      <>
        <section className="fiche" aria-label={E2.fichePlainte}>
          <p className="fiche-titre">{E2.fichePlainte}</p>
          <p>{PLAINTE.identite}</p><p>{PLAINTE.date} · {PLAINTE.lieu}</p>
        </section>
        <section className="fiche" aria-label={E2.ficheDossier}>
          <p className="fiche-titre">{E2.ficheDossier}</p>
          <p>Référence {DOSSIER.reference}</p><p>{DOSSIER.acte}</p><p>{DOSSIER.service}</p>
        </section>
        <p className="note-discrete">{E2.exemple}</p>
      </>
    );
  } else if (etape === 2) {
    colonne = (
      <>
        <Extrait titre="Plainte en ligne" texte={PLAINTE.horaire} portrait testid="extrait-plainte" />
        <Extrait titre="Notes d’audition" texte={NOTES} testid="extrait-notes" />
      </>
    );
  } else if (etape === 3) {
    const a = anime('comparaison');
    colonne = (
      <>
        <Extrait titre="Plainte en ligne" texte={PLAINTE.horaire} marques={['vers 18 h 30']} legendes={[E4.legendeA1]} anime={a} portrait testid="extrait-plainte" />
        <Extrait titre="Notes d’audition" texte={NOTES} marques={['19 h']} legendes={[E4.legendeA2]} anime={a} testid="extrait-notes" />
        {!s.question ? (
          <section className={`bloc-ia${a ? ' apparait-tard' : ''}`} aria-labelledby="titre-question">
            <p className="statut" id="titre-question">{E4.questionTitre}</p>
            <p className="question-texte" data-testid="question-suggeree">« {E4.question} »</p>
          </section>
        ) : (
          <>
            <Reponse texte={reveler('A3')} testid="reponse-horaire" />
            <p className="constat apparait-tard" data-testid="chronologie">{insecable(reveler('chronologie'))}</p>
            <p className="transition apparait-tard">{E4.facture}</p>
          </>
        )}
      </>
    );
  } else if (etape === 4) {
    const a = s.factureLue && anime('facture');
    colonne = (
      <>
        <div className="facture-ligne">
          <article className="facture" aria-label={`${FACTURE.titre} ${FACTURE.reference}, ${FACTURE.fictif}`} data-testid="facture">
            <header>
              <p className="facture-fictif">{FACTURE.fictif}</p>
              <p className="facture-titre">{FACTURE.titre} {FACTURE.reference}</p>
              <p className="facture-vendeur">{FACTURE.vendeur}</p>
            </header>
            <dl>
              {FACTURE.champs.map((c) => (
                <div key={c.cle}>
                  <dt>{c.label}</dt>
                  <dd>{s.factureLue && ['modele', 'serie', 'prix'].includes(c.cle) ? <Surligne texte={c.valeur} anime={a} /> : c.valeur}</dd>
                </div>
              ))}
            </dl>
          </article>
          {s.factureLue && (
            <section className={`extraites${a ? ' apparait-tard' : ''}`} aria-labelledby="titre-extraites" data-testid="valeurs-extraites">
              <p className="statut" id="titre-extraites">{E5.extraitesTitre}</p>
              <dl>
                {FACTURE.champs.filter((c) => ['modele', 'serie', 'prix'].includes(c.cle)).map((c) => (
                  <div key={c.cle}><dt>{c.label}</dt><dd>{c.valeur}</dd></div>
                ))}
              </dl>
              <p className="note-discrete">{E5.consultee}</p>
            </section>
          )}
        </div>
        {s.factureLue && !s.precision && (
          <section className={`bloc-ia${a ? ' apparait-tard' : ''}`} aria-labelledby="titre-question-950">
            <p className="analyse">{insecable(E5.analyse)}</p>
            <p className="statut" id="titre-question-950">{E5.questionTitre}</p>
            <p className="question-texte" data-testid="question-950">« {insecable(E5.question)} »</p>
          </section>
        )}
        {s.precision && (
          <>
            <Reponse texte={reveler('R2')} testid="reponse-950" />
            <p className="constat apparait-tard" data-testid="conclusion-950">{insecable(reveler('conclusion950'))}</p>
          </>
        )}
      </>
    );
  } else if (etape === 6 && s.sourcesVues) {
    const a = anime('sources');
    colonne = (
      <>
        <p className="plainte-discrete"><span className="marque-discrete">17 juin</span> et <span className="marque-discrete">place des Tilleuls</span> : plainte initiale</p>
        <section className="groupe-sources" aria-label={E7.groupeHoraires}>
          <p className="groupe-titre">{E7.groupeHoraires}</p>
          <Extrait titre="Réponse complémentaire de Camille" texte={reveler('A3')} marques={['18 h 30']} anime={a} numero={1} portrait testid="source-18h30" />
          <Extrait titre="Notes d’audition" texte={NOTES} marques={['19 h']} anime={a} numero={2} testid="source-19h" />
        </section>
        <section className="groupe-sources" aria-label={E7.groupeMontants}>
          <p className="groupe-titre">{E7.groupeMontants}</p>
          <Extrait titre="Plainte, puis réponse de Camille" texte={`${PLAINTE.prejudice} ${reveler('R2')}`} marques={['950 €']} anime={a} numero={3} portrait testid="source-950" />
          <Extrait titre={`Facture ${FACTURE.reference}`} texte="Prix du vélo : 890 €" marques={['890 €']} anime={a} numero={4} testid="source-890" />
        </section>
      </>
    );
  } else if (etape === 7) {
    const ligne = ([nom, etat]: string[], cle: string) => <li key={cle} data-piece={cle}><span>{nom}</span><span className="piece-etat">{etat}</span></li>;
    colonne = (
      <section className="dossier" aria-labelledby="titre-dossier" data-testid="dossier">
        <p className="dossier-titre" id="titre-dossier">{E8.dossierTitre}</p>
        <p className="groupe-titre">{E8.jointes}</p>
        <ul className="pieces" data-testid="pieces-jointes">
          {ligne(E8.plainte, 'plainte')}
          {s.factureJointe && ligne(E8.factureJointe, 'facture')}
        </ul>
        <p className="groupe-titre">{E8.enCours}</p>
        <ul className="pieces" data-testid="pieces-en-cours">
          {ligne(E8.pv, 'pv')}
          {!s.factureJointe && ligne(E8.factureAJoindre, 'facture')}
          {ligne(E8.signature, 'signature')}
        </ul>
        <p className={`message-pieces${s.factureJointe ? ' fait' : ''}`} data-testid="message-pieces" role="status">
          {s.factureJointe ? E8.jointe : pvMentionneFacture(s) ? E8.messageMention : E8.messageSansMention}
        </p>
      </section>
    );
  } else if (etape === 8) {
    const sourceTexte: Record<string, string> = {
      Plainte: `« ${PLAINTE.declaration} » · ${PLAINTE.date} · ${PLAINTE.lieu}`,
      Audition: `« ${reveler('A3')} » « ${NOTES} »`,
      Facture: FACTURE.champs.map((c) => `${c.label} : ${c.valeur}`).join(' · '),
      'Déclarations de Camille': `« ${PLAINTE.prejudice} » « ${reveler('R2')} »`,
      'Facture FAC-DEMO-042': 'Prix du vélo : 890 €',
    };
    const modifiee = syntheseModifiee(s);
    colonne = (
      <section className="synthese" aria-labelledby="titre-synthese" data-testid="synthese">
        <p className="statut" id="titre-synthese">{E9.projet}{modifiee && <span className="etiquette">{LIBELLES.modifie}</span>}</p>
        <p className="note-discrete">{E9.aide}</p>
        {syntheseARevoir(s) ? <p className="alerte" role="status">{E9.aRevoir}</p> : pvModifie(s) && <p className="alerte" role="status" data-testid="ecart-pv">{E9.ecartPv}</p>}
        {s.syntheseEdition ? (
          <div className="champ-passage">
            <label htmlFor="champ-synthese" className="statut">{E9.champ}</label>
            <textarea id="champ-synthese" data-testid="champ-synthese" value={s.synthese} rows={7}
              onChange={(e) => { const v = e.target.value; maj((x) => ({ ...x, synthese: v })); }} />
          </div>
        ) : modifiee ? (
          <div className="synthese-libre">{s.synthese.split('\n').map((l, i) => <p key={i}>{insecable(l)}</p>)}</div>
        ) : (
          <dl className="synthese-rubriques">
            {rubriquesSynthese().map((r) => (
              <div key={r.cle}>
                <dt>{r.label}</dt>
                <dd>
                  {insecable(r.valeur)}
                  <button type="button" className="lien source-lien" aria-expanded={sourceOuverte === r.cle} onClick={() => setSourceOuverte((o) => (o === r.cle ? null : r.cle))}>
                    {r.source}
                  </button>
                  {sourceOuverte === r.cle && <span className="source-texte" role="note">{insecable(sourceTexte[r.source])}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    );
  } else if (etape === 10) {
    const vous = [
      'avez interrogé Camille',
      pvModifie(s) ? 'corrigé le texte du PV' : 'choisi le texte du PV',
      'joint la facture',
      syntheseModifiee(s) ? 'corrigé la synthèse' : 'relu la synthèse',
    ];
    const lignes: [string, string][] = [
      [E11.logiciel[0], E11.logiciel[1]],
      [E11.ia[0], E11.ia[1]],
      [E11.vous, `${vous.slice(0, -1).join(', ')} et ${vous[vous.length - 1]}.`],
      [E11.services[0], E11.services[1]],
    ];
    colonne = (
      <section className="contributions" aria-labelledby="titre-qui" data-testid="contributions">
        <p className="contributions-titre" id="titre-qui">{E11.quiTitre}</p>
        <dl>{lignes.map(([qui, quoi]) => <div key={qui} className="contribution"><dt>{qui}</dt><dd>{quoi}</dd></div>)}</dl>
        {s.exemple && <p className="exemple">{E11.exemple}</p>}
      </section>
    );
  }

  // ---- 10. Du service enquêteur au parquet ----
  const circuit = etape === 9 && (
    <div className="circuit" data-testid="circuit">
      {E10.zones.map((z, i) => (
        <section key={z.titre} className={`zone zone-${i}${i === 2 && s.transmis ? ' recue' : ''}`} aria-label={z.titre}>
          <p className="zone-titre">{z.titre}</p>
          <p className="zone-detail">{z.detail}</p>
          {i === 0 && (
            <ul className="pieces pieces-compactes">
              <li><span className="statut">Dossier {DOSSIER.reference}</span></li>
              {E10.pieces.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          {i === 1 && <div className={`flux${s.transmis ? ' passe' : ''}`} aria-hidden="true"><span /></div>}
          {i === 2 && (s.transmis ? (
            <div className="reception entre" data-testid="reception">
              <p className="statut" role="status">{E10.reception}</p>
              <ul className="pieces pieces-compactes">
                <li>{E10.pieces[0]} · {DOSSIER.reference}</li>
                <li>
                  {E10.pieces[1]} · {DOSSIER.reference}
                  <span className="extrait-pv" data-testid="pv-recu">« {insecable(s.transmis.split(/\n/)[0].slice(0, 90))}… »</span>
                </li>
                <li>{E10.pieces[2]}</li>
              </ul>
            </div>
          ) : <p className="zone-attente">En attente de transmission</p>)}
        </section>
      ))}
    </div>
  );

  return (
    <div ref={scene} className={`scene etape-${etape}${pret ? ' pret' : ''}`} data-testid="scene">
      {etape !== 9 && (
        <div
          className={`feuille${pv ? ' cadre cadre-lrppn' : ''}${largeurFeuille < 0.5 ? ' resserree' : ''}`}
          style={{ width: SW, minHeight: SH, transform: `translateX(${fx}px)` }}
          role="region"
          aria-label={pv ? FEUILLE.nomAccessible : E1.feuilleTitre}
          data-testid="feuille"
        >
          {pv && <div className="editeur-barre" aria-hidden="true">{EDITEUR}</div>}
          <div className="feuille-corps" key={pv ? 'pv' : 'plainte'}>{pv ? corpsPv : corpsPlainte}</div>
        </div>
      )}
      {circuit}
      {colonne && (
        <div className="colonne-sources" style={{ left: colX, width: colW }} data-testid="colonne" key={`col-${etape}`}>
          {colonne}
        </div>
      )}
    </div>
  );
}

