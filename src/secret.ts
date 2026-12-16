// Textes qui révèlent la réponse complémentaire de Camille Moreau. Ils restent illisibles dans le code de la page
// et ne sont décodés qu'après la question. Simple masquage, pas un chiffrement.
const MASQUES = {
  A3: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IG5vTSAucmVub2hwqcNsqcN0IGVpdHJvcyBzaXVzIGVqICwwMyBoIDgxIIDD',
  titreReponse: 'oMNsIGVyb2NuZSB0aWF0qcMgb2ypw3YgZWwgLDAzIGggODEggMM=',
  proposition: 'Lm5vaXRpcmFwc2lkIGFzIKnDdGF0c25vYyBhIGVsbGUgLGxpYXZhcnQgdWQgdG5hdHJvcyBuZSAsaCA5MSCAwyAuc2x1ZWxsaVQgc2VkIGVjYWxwICwwMyBoIDgxIKDDIHNpb2YgZXKow2lucmVkIGFsIHJ1b3Agb2ypw3Ygbm9zIHV2IHJpb3ZhIGV1cWlkbmkgdWFlcm9NIGVsbGltYUMgLG5pdWogNzEgZUw=',
} as const;

export type CleSecrete = keyof typeof MASQUES;

export function reveler(cle: CleSecrete): string {
  const binaire = atob(MASQUES[cle]);
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0)).reverse();
  return new TextDecoder().decode(octets);
}
