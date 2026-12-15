// Écran 0 : la voix devient un titre. Seule séquence jouée sans action du lecteur, une seule fois.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ACCUEIL } from './contenu';
import { animer } from './mouvement';
import { Bouton, Onde } from './primitives';

let dejaJouee = false;
type Temps = 'onde' | 'titre' | 'texte' | 'chiffre' | 'fin';
const ORDRE: Temps[] = ['onde', 'titre', 'texte', 'chiffre', 'fin'];
const PASTILLES = 50;

export function Ouverture({ actif, titreRef, commencer }: { actif: boolean; titreRef: RefObject<HTMLHeadingElement>; commencer(): void }) {
  const [temps, setTemps] = useState<Temps>(() => (actif && animer() && !dejaJouee ? 'onde' : 'fin'));
  const [remplies, setRemplies] = useState(() => (temps === 'fin' ? 20 : 0));
  const timers = useRef<number[]>([]);
  const finir = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    dejaJouee = true;
    setTemps('fin');
    setRemplies(20);
  };

  useEffect(() => {
    if (temps === 'fin') { dejaJouee = true; return; }
    dejaJouee = true;
    const plan: [number, () => void][] = [
      [600, () => setTemps('titre')],
      [1800, () => setTemps('texte')],
      [2050, () => setTemps('chiffre')],
    ];
    // Deux pastilles (4 %), puis dix-huit de plus (40 %), 20 ms entre deux pastilles.
    for (let k = 1; k <= 20; k++) plan.push([2050 + k * 20 + (k > 2 ? 60 : 0), () => setRemplies(k)]);
    plan.push([2500, () => setTemps('fin')]);
    timers.current = plan.map(([ms, f]) => window.setTimeout(f, ms));
    // Un clic ou une touche pendant la séquence l'achève.
    const couper = (e: Event) => { e.stopPropagation(); if (e.type === 'keydown') e.preventDefault(); finir(); };
    window.addEventListener('pointerdown', couper, { capture: true, once: true });
    window.addEventListener('keydown', couper, { capture: true, once: true });
    return () => {
      timers.current.forEach(clearTimeout);
      window.removeEventListener('pointerdown', couper, { capture: true });
      window.removeEventListener('keydown', couper, { capture: true });
    };
    // La séquence ne se joue qu'une fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (temps === 'fin') { window.dispatchEvent(new Event('ouverture-finie')); } }, [temps]);

  const atteint = (t: Temps) => ORDRE.indexOf(temps) >= ORDRE.indexOf(t);
  const lettres = Array.from(ACCUEIL.titre);
  return (
    <section className={`ouverture temps-${temps}${actif ? ' active' : ''}`} id="ecran-0" aria-labelledby="titre-0" aria-hidden={!actif} {...(!actif ? { inert: '' } : {})}>
      <div className="ouverture-texte">
        <p className={`surtitre apparait${atteint('texte') ? ' visible' : ''}`}>{ACCUEIL.surtitre}</p>
        <div className="titre-ouverture-zone">
          {temps !== 'fin' && (
            <span className={`onde-ouverture${atteint('titre') ? ' resorbee' : ''}`}>
              <Onde largeur={560} hauteur={56} intensite={atteint('titre') ? 0.8 : 1} resorbee={atteint('titre')} dureeResorption={1200} />
            </span>
          )}
          <h1 id="titre-0" tabIndex={-1} ref={titreRef} className="titre-ouverture" aria-label={ACCUEIL.titre}>
            {lettres.map((l, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`lettre${atteint('titre') ? ' ecrite' : ''}`}
                style={{ '--i': i, '--n': lettres.length } as CSSProperties}
              >
                {l}
              </span>
            ))}
          </h1>
        </div>
        <p className={`sous-titre apparait${atteint('texte') ? ' visible' : ''}`}>{ACCUEIL.accroche}</p>
        <p className={`texte-courant apparait${atteint('texte') ? ' visible' : ''}`}>{ACCUEIL.presentation}</p>
        <div className={`apparait${atteint('texte') ? ' visible' : ''}`}>
          <Bouton variante="primaire" attendu className="grand" onClick={commencer} tabIndex={actif ? 0 : -1}>{ACCUEIL.bouton}</Bouton>
        </div>
      </div>
      <figure className={`chiffre apparait${atteint('chiffre') ? ' visible' : ''}`}>
        <p className="chiffre-nom">{ACCUEIL.graphTitre}</p>
        <p className="chiffre-valeurs" aria-hidden="true">{ACCUEIL.chiffres}</p>
        <div className="pastilles" role="img" aria-label={ACCUEIL.description}>
          {Array.from({ length: PASTILLES }, (_, i) => <span key={i} className={i < remplies ? 'remplie' : ''} />)}
        </div>
        <figcaption>
          <span className="chiffre-texte">{ACCUEIL.legende}</span>
          <span className="chiffre-legende">{ACCUEIL.cle}</span>
        </figcaption>
      </figure>
    </section>
  );
}
