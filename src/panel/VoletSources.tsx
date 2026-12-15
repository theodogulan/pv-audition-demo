// Volet « Vérifier avec les sources ». Ne dépend que du contrat HostPort : aucun nom, aucun champ d'hôte.
import { useCallback, useEffect, useRef, useState } from 'react';
import { RUBRIQUE_LABELS, type PointId, type Rubrique, type SourceRef } from '../data/fixtures';
import { HostError, type Contexte, type EvenementHote, type Extrait, type HostPort } from '../host/contract';
import { HEURE, MONTANTS, PASSAGES, POINTS, pointPourRubrique } from '../matching/regles';
import { nouvelId } from '../util/id';

export type EtatPoint = 'en_attente' | 'a_revoir' | 'ecarte' | 'insere';
export const LIBELLE_ETAT: Record<EtatPoint, string> = {
  en_attente: 'En attente',
  a_revoir: 'À revoir',
  ecarte: 'Écarté',
  insere: 'Inséré',
};
export const compteRestant = (e: Record<PointId, EtatPoint>) =>
  (Object.values(e) as EtatPoint[]).filter((x) => x === 'en_attente' || x === 'a_revoir').length;

export type NiveauAide = 'sans_aide' | 'sources_seules' | 'sources_reformulation';

interface Apercu {
  kind: 'reformulation' | 'citation' | 'aucune';
  point: PointId;
  refs: SourceRef[];
  original: string;
  texte: string;
  operationId: string;
}
export interface InfoInsertion {
  operationId: string;
  rubrique: Rubrique;
  curseur: number;
  point: PointId;
  refs: SourceRef[];
}
interface Props {
  port: HostPort;
  aide: NiveauAide;
  points: Record<PointId, EtatPoint>;
  onPoint(id: PointId, e: EtatPoint): void;
  depart?: { point: PointId; refs: SourceRef[]; retouche: boolean };
  onFermer(): void;
  onInsere(i: InfoInsertion): void;
  onConsultation(): void;
}

const MSG_TEXTE_CHANGE = 'Le texte a changé. Relisez la sélection.';
const MSG_CONSULTATION = 'Cet éditeur autorise uniquement la consultation des sources';
const MSG_ACCES = 'L’accès aux sources a été retiré. Vous pouvez continuer à rédiger dans l’acte.';

export function VoletSources(p: Props) {
  const { port } = p;
  const [ctx, setCtx] = useState<Contexte | null>(null);
  const [extraits, setExtraits] = useState<Extrait[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState<PointId | null>(null);
  const [ancres, setAncres] = useState<PointId[]>([]);
  const [contextes, setContextes] = useState<SourceRef[]>([]);
  const [cochees, setCochees] = useState<SourceRef[]>([]);
  const [apercu, setApercu] = useState<Apercu | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const jeton = useRef(0);
  const verrou = useRef(false);
  const ctxRef = useRef<Contexte | null>(null);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const apercuRef = useRef<HTMLElement>(null);

  const gerer = useCallback((e: unknown) => {
    if (e instanceof HostError) {
      if (e.code === 'acces_retire') setErreur(MSG_ACCES);
      else if (e.code === 'indisponible') setErreur('Les sources ne sont pas consultables dans cet éditeur.');
    }
    // session périmée ou volet fermé : la réponse tardive est ignorée en silence
  }, []);

  const viderTout = useCallback(() => {
    jeton.current += 1;
    setExtraits([]);
    setCochees([]);
    setApercu(null);
    setContextes([]);
    setAncres([]);
    setMessage(null);
  }, []);

  // Ouverture : contexte, puis sources autorisées.
  useEffect(() => {
    let vivant = true;
    const evt = (e: EvenementHote) => {
      if (!vivant) return;
      if (e.type === 'acces_retire') {
        viderTout();
        setErreur(MSG_ACCES);
      } else if (e.type === 'sources_changees') {
        const c = ctxRef.current;
        if (!c) return;
        const j = ++jeton.current;
        port
          .lireSources({ session: c.session, dossierId: c.dossierId, acteId: c.acte.id })
          .then((ex) => {
            if (!vivant || j !== jeton.current) return;
            const refs = ex.map((x) => x.ref);
            setExtraits(ex);
            setCochees((cur) => cur.filter((r) => refs.includes(r)));
            setApercu((a) => (a && a.refs.every((r) => refs.includes(r)) ? a : null));
            setContextes((cur) => cur.filter((r) => refs.includes(r)));
          })
          .catch((er) => vivant && gerer(er));
      } else if (e.type === 'capacites_changees') {
        port
          .ouvrirContexte()
          .then((n) => {
            if (!vivant) return;
            setCtx((cur) => {
              const maj = cur ? { ...cur, capacites: n.capacites } : cur;
              ctxRef.current = maj;
              return maj;
            });
          })
          .catch((er) => vivant && gerer(er));
      }
    };
    const off = port.abonner(evt);
    (async () => {
      try {
        const c = await port.ouvrirContexte();
        if (!vivant) return;
        ctxRef.current = c;
        setCtx(c);
        const ex = await port.lireSources({ session: c.session, dossierId: c.dossierId, acteId: c.acte.id });
        if (!vivant) return;
        setExtraits(ex);
        if (p.depart) {
          setOuvert(p.depart.point);
          setAncres([p.depart.point]);
          setContextes(p.depart.refs);
        } else {
          setOuvert(pointPourRubrique(c.dossierId, c.rubrique));
        }
      } catch (e) {
        if (vivant) gerer(e);
      } finally {
        if (vivant) setChargement(false);
      }
    })();
    return () => {
      vivant = false;
      off();
      void port.fermer().catch(() => {});
    };
    // Le volet se monte une fois par ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [port]);

  useEffect(() => {
    if (!chargement) titreRef.current?.focus();
  }, [chargement]);

  const idApercu = apercu?.operationId;
  useEffect(() => {
    if (idApercu) apercuRef.current?.scrollIntoView({ block: 'nearest' });
  }, [idApercu]);

  const points = ctx ? POINTS[ctx.dossierId] : [];
  const restant = compteRestant(p.points);
  const parRef = (r: SourceRef) => extraits.find((x) => x.ref === r);
  const peutInserer = !!ctx?.capacites.insertion;
  const reformulation = p.aide === 'sources_reformulation';

  const ouvrirPoint = (id: PointId) => {
    jeton.current += 1;
    setOuvert(ouvert === id ? null : id);
    setCochees([]);
    setApercu(null);
    setMessage(null);
  };
  const basculerCoche = (r: SourceRef) => {
    jeton.current += 1; // toute modification de la sélection invalide l'aperçu et les demandes en cours
    setApercu(null);
    setMessage(null);
    setCochees((cur) => (cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]));
  };
  const basculerContexte = (r: SourceRef) => {
    setContextes((cur) => (cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]));
    p.onConsultation();
  };

  const proposer = async () => {
    if (!ctx || !ouvert || cochees.length === 0) return;
    const j = ++jeton.current;
    const refs = [...cochees];
    setMessage(null);
    setApercu(null);
    try {
      const r = await port.proposer({ session: ctx.session, dossierId: ctx.dossierId, acteId: ctx.acte.id, point: ouvert, extraits: refs });
      if (j !== jeton.current) return;
      if (!r) setApercu({ kind: 'aucune', point: ouvert, refs, original: '', texte: '', operationId: nouvelId('op') });
      else setApercu({ kind: 'reformulation', point: ouvert, refs: [...r.refs], original: r.texte, texte: r.texte, operationId: nouvelId('op') });
    } catch (e) {
      if (j === jeton.current) gerer(e);
    }
  };

  const citer = (ref: SourceRef) => {
    if (!ctx) return;
    const x = parRef(ref);
    if (!x) return;
    const point = ouvert && POINTS[ctx.dossierId].find((d) => d.id === ouvert)?.sources.includes(ref)
      ? ouvert
      : POINTS[ctx.dossierId].find((d) => d.sources.includes(ref))!.id;
    let passage = PASSAGES[`${ref}:${point}`] ?? x.texte;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.rangeCount) {
      const zone = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest('[data-passage]') ?? null;
      const za = zone(sel.anchorNode);
      const txt = sel.toString().trim();
      if (za && za === zone(sel.focusNode) && za.getAttribute('data-passage') === ref && txt) passage = txt;
    }
    jeton.current += 1;
    setCochees([]);
    setMessage(null);
    setApercu({ kind: 'citation', point, refs: [ref], original: passage, texte: passage, operationId: nouvelId('op') });
  };

  const ecarterApercu = () => {
    jeton.current += 1;
    if (apercu) p.onPoint(apercu.point, 'ecarte');
    setApercu(null);
    setCochees([]);
  };

  const actualiser = async () => {
    try {
      const c = await port.ouvrirContexte();
      ctxRef.current = c;
      setCtx(c);
      const ex = await port.lireSources({ session: c.session, dossierId: c.dossierId, acteId: c.acte.id });
      setExtraits(ex);
    } catch (e) {
      gerer(e);
    }
  };

  const textePropose = (a: Apercu) => (a.kind === 'citation' && a.texte === a.original ? `« ${a.texte} »` : a.texte);

  const inserer = async () => {
    if (!ctx || !apercu || apercu.kind === 'aucune' || verrou.current) return;
    const a = apercu;
    const def = points.find((d) => d.id === a.point)!;
    const rub = def.rubrique;
    if (rub === 'note') return;
    const memorise = rub === ctx.rubrique;
    const longueur = ctx.acte.rubriques[rub].length;
    const plage = memorise ? ctx.plage : { start: longueur, end: longueur };
    verrou.current = true; // un double clic n'envoie qu'une opération
    setOccupe(true);
    const j = jeton.current;
    try {
      const r = await port.inserer({
        session: ctx.session,
        dossierId: ctx.dossierId,
        acteId: ctx.acte.id,
        operationId: a.operationId,
        versionAttendue: ctx.version,
        rubrique: rub,
        plage,
        texte: textePropose(a),
        reperes: a.refs,
        point: a.point,
        retouche: a.texte !== a.original,
      });
      if (r.statut === 'ok') {
        // Une insertion réussie est toujours prise en compte, même si la sélection a bougé entre-temps.
        p.onInsere({ operationId: r.operation, rubrique: rub, curseur: r.curseur, point: a.point, refs: a.refs });
        return;
      }
      if (j !== jeton.current) return;
      if (r.statut === 'conflit') {
        // Rien n'a été écrit : on relit le texte le plus récent et on exige une nouvelle comparaison.
        setApercu(null);
        setCochees([]);
        p.onPoint(a.point, 'a_revoir');
        setMessage(MSG_TEXTE_CHANGE);
        await actualiser();
      } else if (r.statut === 'refus') {
        setMessage(
          r.raison === 'consultation_seule'
            ? `${MSG_CONSULTATION}.`
            : r.raison === 'acces_retire'
              ? MSG_ACCES
              : 'Cette insertion n’est plus possible dans le contexte actuel.',
        );
      } else {
        setMessage('L’éditeur n’est pas disponible pour l’insertion. Rédigez dans l’acte.');
      }
    } catch (e) {
      if (j === jeton.current) gerer(e);
    } finally {
      verrou.current = false;
      setOccupe(false);
    }
  };

  // ---- rendu ----
  const carteExtrait = (pointId: PointId, ref: SourceRef, anchre: boolean) => {
    const x = parRef(ref);
    if (!x) {
      return (
        <li className="extrait indisponible" key={ref}>
          <p className="extrait-titre"><strong>{ref}</strong> · Pièce indisponible</p>
          <p className="discret">Aucune suggestion n’est proposée pour cette pièce.</p>
        </li>
      );
    }
    const passage = PASSAGES[`${ref}:${pointId}`] ?? x.texte;
    const def = ctx ? HEURE[ctx.dossierId].ancre : null;
    const contenu =
      anchre && def && def.source === ref && passage.includes(def.valeur)
        ? (() => {
            const i = passage.indexOf(def.valeur);
            return (
              <>
                {passage.slice(0, i)}
                <button
                  type="button"
                  className="ancre"
                  aria-expanded={ancres.includes(pointId)}
                  aria-label={`${def.valeur}, rapprocher avec ${def.cible}`}
                  onClick={() => setAncres((c) => (c.includes(pointId) ? c : [...c, pointId]))}
                >
                  {def.valeur}
                </button>
                {passage.slice(i + def.valeur.length)}
              </>
            );
          })()
        : passage;
    const estCoche = cochees.includes(ref);
    const contexteOuvert = contextes.includes(ref);
    return (
      <li className={`extrait${contextes.includes(ref) && p.depart?.refs.includes(ref) ? ' origine' : ''}`} key={ref}>
        <p className="extrait-titre"><strong>{ref}</strong> · {x.nature}</p>
        <blockquote data-passage={ref} className="passage">{contenu}</blockquote>
        <div className="extrait-actions">
          <button type="button" className="lien" aria-expanded={contexteOuvert} onClick={() => basculerContexte(ref)}>
            Voir le contexte
          </button>
          <label className="coche">
            <input type="checkbox" checked={estCoche} onChange={() => basculerCoche(ref)} aria-label={`Utiliser ${ref} pour la rédaction`} />
            Utiliser pour la rédaction
          </label>
          <button
            type="button"
            className="lien"
            disabled={!peutInserer}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => citer(ref)}
          >
            Reprendre l’extrait
          </button>
        </div>
        {contexteOuvert && (
          <div className="contexte" role="region" aria-label={`Original de ${ref}, lecture seule`}>
            <p className="discret">Original complet, en lecture seule</p>
            <p className="original" data-passage={ref}>{x.texte}</p>
          </div>
        )}
      </li>
    );
  };

  const blocHeure = () => {
    if (!ctx) return null;
    const h = HEURE[ctx.dossierId];
    const a = parRef(h.constat.ref);
    return (
      <section className="rapprochement" aria-label="Rapprochement des heures">
        <h4>Rapprochement</h4>
        <dl className="comparaison">
          <div><dt>{h.plainte.label} ({h.plainte.ref})</dt><dd>{h.plainte.valeur}</dd></div>
          <div>
            <dt>{h.constat.label} ({h.constat.ref})</dt>
            <dd>{a ? h.constat.valeur : 'Pièce indisponible'}</dd>
          </div>
          {a && h.derniere && <div><dt>{h.derniere.label} ({h.derniere.ref})</dt><dd>{h.derniere.valeur}</dd></div>}
          {a && <div><dt>{h.inconnue.label} ({h.inconnue.ref})</dt><dd><span className="badge badge-ambre">À préserver</span></dd></div>}
        </dl>
        <p className="vigilance"><span className="badge badge-ambre">À vérifier</span> {h.mise_en_garde}</p>
      </section>
    );
  };

  const blocMontants = () => {
    if (!ctx) return null;
    const m = MONTANTS[ctx.dossierId];
    const lignes = m.lignes.filter((l) => parRef(l.ref));
    const manquantes = Array.from(new Set(m.lignes.filter((l) => !parRef(l.ref)).map((l) => l.ref)));
    return (
      <section className="rapprochement" aria-label="Rapprochement des montants">
        <h4>Rapprochement</h4>
        <dl className="comparaison">
          {lignes.map((l) => (
            <div key={l.label}>
              <dt>{l.label} ({l.ref})</dt>
              <dd>{l.valeur ?? <span className="discret">Non renseigné</span>}</dd>
            </div>
          ))}
          {manquantes.map((r) => (
            <div key={r}><dt>{r}</dt><dd>Pièce indisponible</dd></div>
          ))}
        </dl>
        {manquantes.length === 0 && <p className="vigilance"><span className="badge badge-ambre">À vérifier</span> {m.explication}</p>}
      </section>
    );
  };

  const corpsPoint = (id: PointId) => {
    if (!ctx) return null;
    const def = points.find((d) => d.id === id)!;
    const etat = p.points[id];
    if (etat === 'ecarte') {
      return (
        <div className="point-corps">
          <p className="discret">Ce point est écarté. Il ne compte plus dans les points restants.</p>
          <button type="button" className="secondaire" onClick={() => { p.onPoint(id, 'en_attente'); }}>Rouvrir ce point</button>
        </div>
      );
    }
    const refsVisibles: SourceRef[] =
      id === 'heure' ? (ancres.includes('heure') ? [...def.sources] : [def.sources[0]]) : [...def.sources];
    return (
      <div className="point-corps">
        {id === 'heure' && !ancres.includes('heure') && (
          <p className="discret">Activez « {HEURE[ctx.dossierId].ancre.valeur} » pour le rapprocher d’une autre source.</p>
        )}
        <ul className="extraits">{refsVisibles.map((r) => carteExtrait(id, r, id === 'heure'))}</ul>
        {id === 'heure' ? (ancres.includes('heure') && blocHeure()) : blocMontants()}

        <div className="redaction">
          <p className="discret">
            {cochees.length === 0
              ? 'Aucune source cochée. Cochez les sources utiles à la rédaction.'
              : `Sources cochées : ${cochees.join(', ')}`}
          </p>
          <div className="gestes">
            {reformulation && (
              <button type="button" className="principal" disabled={cochees.length === 0 || !ctx.capacites.consultation} onClick={proposer}>
                Proposer une phrase
              </button>
            )}
            <button type="button" className="secondaire" onClick={p.onFermer}>Revenir à l’acte</button>
            <button type="button" className="secondaire" onClick={() => p.onPoint(id, 'a_revoir')} disabled={etat === 'a_revoir'}>
              Remettre à plus tard
            </button>
            <button type="button" className="secondaire" onClick={() => { jeton.current += 1; setApercu(null); p.onPoint(id, 'ecarte'); }}>
              Écarter ce point
            </button>
          </div>
        </div>
        {apercu && apercu.point === id && apercuVue(apercu)}
      </div>
    );
  };

  const apercuVue = (a: Apercu) => {
    if (!ctx) return null;
    if (a.kind === 'aucune') {
      return (
        <section className="apercu" aria-label="Aucune reformulation" ref={apercuRef}>
          <p className="alerte" role="status">
            Aucune reformulation simulée n’est prévue pour cette sélection de sources. Rédigez le passage vous-même dans l’acte.
          </p>
          <button type="button" className="secondaire" onClick={p.onFermer}>Revenir à l’acte</button>
        </section>
      );
    }
    const def = points.find((d) => d.id === a.point)!;
    const rub = def.rubrique;
    const memorise = rub === ctx.rubrique && rub !== 'note';
    const texteRub = rub === 'note' ? '' : ctx.acte.rubriques[rub];
    const plage = memorise ? ctx.plage : { start: texteRub.length, end: texteRub.length };
    const remplace = texteRub.slice(plage.start, plage.end);
    const retouche = a.texte !== a.original;
    const exacte = a.kind === 'citation' && !retouche;
    const final = textePropose(a);
    return (
      <section className="apercu" aria-label="Aperçu avant insertion" ref={apercuRef}>
        <h4>
          {a.kind === 'reformulation' ? 'Reformulation simulée à relire' : exacte ? 'Citation exacte' : 'Citation modifiée'}
          {retouche && <span className="badge badge-ambre">Modifié par l’enquêteur</span>}
        </h4>
        <p className="discret">Repères des sources : {a.refs.join(' · ')}</p>
        <label htmlFor="apercu-texte">Passage proposé, modifiable</label>
        <textarea
          id="apercu-texte"
          rows={4}
          value={a.texte}
          onChange={(e) => setApercu({ ...a, texte: e.target.value })}
        />
        {a.kind === 'citation' && (
          <p className="discret">
            {exacte
              ? 'Guillemets français ajoutés automatiquement. Toute modification retire le statut de citation exacte et ces guillemets.'
              : 'Ce passage n’est plus une citation exacte : les guillemets automatiques sont retirés.'}
          </p>
        )}
        <dl className="destination">
          <div><dt>Texte qui sera inséré</dt><dd data-testid="texte-insere">{final || 'Passage vide'}</dd></div>
          <div>
            <dt>Rubrique de destination</dt>
            <dd>
              {RUBRIQUE_LABELS[rub]}
              {memorise
                ? ', à la position mémorisée à l’ouverture'
                : `, en fin de rubrique (la rubrique active était ${RUBRIQUE_LABELS[ctx.rubrique]}). Le contenu existant n’est pas remplacé.`}
            </dd>
          </div>
          <div>
            <dt>Texte remplacé</dt>
            <dd>{remplace ? `« ${remplace} »` : 'Aucun'}</dd>
          </div>
        </dl>
        {!peutInserer && <p className="alerte" role="status">{MSG_CONSULTATION}.</p>}
        <div className="gestes">
          <button type="button" className="principal" disabled={!peutInserer || occupe || !final.trim()} onClick={inserer}>
            Insérer dans le brouillon
          </button>
          <button type="button" className="secondaire" onClick={ecarterApercu}>Écarter</button>
          <button type="button" className="secondaire" onClick={p.onFermer}>Revenir à l’acte</button>
        </div>
      </section>
    );
  };

  return (
    <aside className="volet" aria-label="Vérifier avec les sources">
      <div className="volet-entete">
        <div>
          <h2 tabIndex={-1} ref={titreRef}>Vérifier avec les sources</h2>
          <p className="discret" data-testid="reference-acte">
            {ctx ? `Acte ${ctx.dossierId} · ${ctx.acte.titre}` : 'Ouverture de l’acte…'}
          </p>
        </div>
        <button type="button" className="secondaire" onClick={p.onFermer}>Revenir à l’acte</button>
      </div>

      {chargement && <p className="discret" role="status">Chargement des sources…</p>}
      {erreur && <p className="alerte" role="status">{erreur}</p>}
      {message && <p className="alerte" role="status">{message}</p>}
      {ctx && !ctx.capacites.insertion && !erreur && (
        <p className="info" role="status">{MSG_CONSULTATION}. La rédaction manuelle reste disponible dans l’acte.</p>
      )}
      {p.depart && !erreur && (
        <p className="info" role="status">
          Passage inséré à partir de : {p.depart.refs.join(', ')}.
          {p.depart.retouche ? ' Ce passage a été modifié par l’enquêteur depuis l’insertion.' : ''}
        </p>
      )}

      {ctx && !erreur && (
        <>
          <p className="compteur" data-testid="compteur">
            <strong>{restant}</strong> {restant > 1 ? 'points restent à examiner' : restant === 1 ? 'point reste à examiner' : 'point à examiner'}
            <span className="discret"> · Ce compteur ne certifie pas la complétude du PV.</span>
          </p>
          <ul className="points">
            {points.map((d) => {
              const etat = p.points[d.id];
              const estOuvert = ouvert === d.id;
              return (
                <li key={d.id} className="point">
                  <h3>
                    <button
                      type="button"
                      className="point-entete"
                      aria-expanded={estOuvert}
                      aria-controls={`point-${d.id}`}
                      onClick={() => ouvrirPoint(d.id)}
                    >
                      <span>{d.titre}</span>
                      <span className={`badge etat-${etat}`}>{LIBELLE_ETAT[etat]}</span>
                    </button>
                  </h3>
                  {estOuvert && <div id={`point-${d.id}`}>{corpsPoint(d.id)}</div>}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {erreur && (
        <div className="gestes">
          <button type="button" className="secondaire" onClick={p.onFermer}>Revenir à l’acte</button>
        </div>
      )}
    </aside>
  );
}
