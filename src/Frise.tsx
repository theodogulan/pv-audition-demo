// La frise des deux horaires : un trait, deux repères, l'intervalle inconnu en hachures. Aucun axe gradué.
import { FRISE, NOM_SOURCE, type SourceId } from './donnees';
import { reveler } from './secret';

export function Frise({ apres, ouvrir }: { apres: boolean; ouvrir(s: SourceId, el: HTMLElement): void }) {
  const gauche: SourceId = apres ? 'A3' : 'A1';
  const description = apres
    ? `Frise. 18 h 30 : ${reveler('friseEncoreLa').toLowerCase()} Source : ${NOM_SOURCE.A3}. Entre 18 h 30 et 19 h : ${FRISE.intervalle.toLowerCase()}. 19 h : ${FRISE.disparu.toLowerCase()} Source : ${NOM_SOURCE.A2}.`
    : FRISE.descriptionAvant;
  return (
    <div className={`frise${apres ? ' apres' : ''}`} role="group" aria-label={FRISE.nom} data-testid="frise">
      <p className="sr-only">{description}</p>
      <div className="frise-libelles" aria-hidden="true">
        <p className="frise-repere-texte">
          <strong>18 h 30</strong>
          <span key={apres ? 'b' : 'a'} className="frise-libelle">{apres ? reveler('friseEncoreLa') : FRISE.estime}</span>
        </p>
        <p className="frise-repere-texte droite">
          <strong>19 h</strong>
          <span key={apres ? 'b' : 'a'} className="frise-libelle">{apres ? FRISE.disparu : FRISE.constate}</span>
        </p>
      </div>
      <div className="frise-ligne" aria-hidden="true">
        <span className="frise-hachures" />
        <span className={`frise-point gauche${apres ? ' plein' : ' estime'}`} />
        <span className="frise-point droite plein" />
      </div>
      <div className="frise-sources">
        <button type="button" className="lien-source" onClick={(e) => ouvrir(gauche, e.currentTarget)}>{NOM_SOURCE[gauche]}</button>
        <button type="button" className="lien-source" onClick={(e) => ouvrir('A2', e.currentTarget)}>{NOM_SOURCE.A2}</button>
      </div>
      {apres && <p className="frise-intervalle" aria-hidden="true">{FRISE.intervalle}</p>}
    </div>
  );
}
