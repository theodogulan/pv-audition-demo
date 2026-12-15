let n = 0;
/** Identifiant aléatoire local. Aucune donnée personnelle, aucun appel réseau. */
export function nouvelId(prefixe: string): string {
  n += 1;
  const alea =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('')
      : Math.random().toString(16).slice(2, 14);
  return `${prefixe}-${alea}-${n}`;
}
