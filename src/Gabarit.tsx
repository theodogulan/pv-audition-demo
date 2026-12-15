import type { ReactNode, RefObject } from 'react';
import type { Enseignement } from './contenu';

interface Props {
  e: Enseignement;
  titreRef: RefObject<HTMLHeadingElement>;
  fait: boolean;
  controle?: ReactNode;
  children: ReactNode;
}

/** Grille commune aux écrans 1 à 4 : le propos à gauche, la scène à droite. */
export function GabaritEnseignement({ e, titreRef, fait, controle, children }: Props) {
  return (
    <section className="ecran grille" id={`ecran-${e.n}`} aria-labelledby={`titre-${e.n}`}>
      <div className="propos">
        <p className="surtitre">Enseignement {e.n} sur 4</p>
        <h1 id={`titre-${e.n}`} tabIndex={-1} ref={titreRef}>{e.titre}</h1>
        <div className="bloc">
          <h2>Ce que nous avons vécu sur MIrAI Compte Rendu</h2>
          <p>{e.mcr}</p>
        </div>
        <div className="bloc bloc-portee">
          <h2>{e.porteeTitre}</h2>
          <p>{e.portee}</p>
        </div>
      </div>
      <div className="scene">
        {controle}
        <div className="fenetre" role="group" aria-label="Simulation de l’outil, données fictives">
          <div className="fenetre-barre">
            <span>{e.fenetre}</span>
            <span>Simulation</span>
          </div>
          <div className="fenetre-corps">{children}</div>
        </div>
        <p className="legende" data-testid="legende">
          <span className="legende-etiquette">{fait ? 'À observer :' : 'À faire :'}</span> {fait ? e.apres : e.avant}
        </p>
      </div>
    </section>
  );
}

export function EnteteActe({ repris = true }: { repris?: boolean }) {
  return (
    <div className="acte-entete">
      <p className="acte-titre">PV d’audition complémentaire</p>
      <p className="acte-ligne">
        Camille Moreau, victime · 17 juin · Place des Tilleuls
        {repris && <span className="mention">Repris du dossier</span>}
      </p>
    </div>
  );
}
