export const CONSIGNE =
  'Complétez le passage sur les circonstances et les montants à partir des éléments du dossier. Quand le texte vous paraît prêt pour votre relecture finale, relisez-le puis terminez l’exercice.';

export function Consigne({ onOuvrir }: { onOuvrir(): void }) {
  return (
    <div className="consigne">
      <h1>Consigne de l’exercice</h1>
      <p>{CONSIGNE}</p>
      <p className="discret">Le temps est mesuré à partir de l’ouverture de l’acte.</p>
      <button type="button" className="principal" onClick={onOuvrir}>Ouvrir l’acte</button>
    </div>
  );
}
