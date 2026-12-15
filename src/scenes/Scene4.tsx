import { ENTONNOIR, MESSAGE_RUPTURE } from '../contenu';
import type { Etat4 } from '../etats';

export function Scene4({ etat, maj, annoncer }: { etat: Etat4; maj(e: Etat4): void; annoncer(m: string): void }) {
  const max = ENTONNOIR[0].valeur;
  return (
    <div className="s4">
      <p className="illustratif">Chiffres illustratifs</p>
      <ol className="entonnoir" aria-label="Parcours d’usage de l’assistant, chiffres illustratifs">
        {ENTONNOIR.map((etape, i) => {
          const suivante = ENTONNOIR[i + 1];
          const chute = suivante ? etape.valeur - suivante.valeur : 0;
          const rupture = i === 1;
          const encadre = etat.ouvert && (i === 1 || i === 2);
          return (
            <li key={etape.libelle} className="etape-groupe">
              <div className={`etape${encadre ? ' etape-rupture' : ''}`}>
                <span className="etape-valeur">{etape.valeur}</span>
                <span className="etape-barre"><span style={{ height: `${(etape.valeur / max) * 100}%` }} /></span>
                <span className="etape-libelle">{etape.libelle}</span>
              </div>
              {suivante && (
                <div className="chute">
                  {rupture ? (
                    <button
                      type="button"
                      className={etat.ouvert ? 'chute-bouton choisi' : 'action action-attendue chute-bouton'}
                      aria-expanded={etat.ouvert}
                      aria-controls="rupture"
                      aria-label={`${chute} en moins, de ${etape.valeur} à ${suivante.valeur}`}
                      onClick={() => {
                        maj({ ouvert: true });
                        annoncer(MESSAGE_RUPTURE);
                      }}
                    >
                      {chute} en moins
                    </button>
                  ) : (
                    <span className="chute-texte">{chute} en moins</span>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div id="rupture" className="rupture" hidden={!etat.ouvert} data-testid="rupture">
        <p>{MESSAGE_RUPTURE}</p>
      </div>
    </div>
  );
}
