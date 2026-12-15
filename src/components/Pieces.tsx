// Niveau « Sans aide » : les mêmes originaux dans des onglets classiques, sans rapprochement ni proposition.
import { useEffect, useState } from 'react';
import type { Extrait, HostPort } from '../host/contract';
import { HostError } from '../host/contract';

interface Props {
  port: HostPort;
  onConsultation(): void;
  onFermer(): void;
}

export function PiecesDossier({ port, onConsultation, onFermer }: Props) {
  const [extraits, setExtraits] = useState<Extrait[] | null>(null);
  const [actif, setActif] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let vivant = true;
    (async () => {
      try {
        const c = await port.ouvrirContexte();
        const ex = await port.lireSources({ session: c.session, dossierId: c.dossierId, acteId: c.acte.id });
        if (vivant) setExtraits(ex);
      } catch (e) {
        if (vivant && e instanceof HostError && (e.code === 'acces_retire' || e.code === 'indisponible'))
          setErreur('Les pièces ne sont pas consultables pour le moment. Vous pouvez continuer à rédiger dans l’acte.');
      }
    })();
    return () => {
      vivant = false;
      void port.fermer();
    };
  }, [port]);

  const courant = extraits?.[actif];
  return (
    <aside className="volet" aria-label="Pièces du dossier">
      <div className="volet-entete">
        <h2>Pièces du dossier</h2>
        <button type="button" className="lien" onClick={onFermer}>Revenir à l’acte</button>
      </div>
      {erreur && <p className="alerte" role="status">{erreur}</p>}
      {!extraits && !erreur && <p className="discret">Chargement des pièces…</p>}
      {extraits && (
        <>
          <div role="tablist" aria-label="Pièces" className="onglets">
            {extraits.map((x, i) => (
              <button
                key={x.ref}
                role="tab"
                type="button"
                id={`onglet-${x.ref}`}
                aria-selected={i === actif}
                aria-controls="onglet-contenu"
                className={i === actif ? 'onglet actif' : 'onglet'}
                onClick={() => {
                  setActif(i);
                  onConsultation();
                }}
              >
                {x.ref}
              </button>
            ))}
          </div>
          {courant && (
            <div role="tabpanel" id="onglet-contenu" aria-labelledby={`onglet-${courant.ref}`} className="piece">
              <h3>{courant.ref} · {courant.nature}</h3>
              <p className="original">{courant.texte}</p>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
