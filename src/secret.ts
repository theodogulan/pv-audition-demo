// Textes qui révèlent les réponses de Camille Moreau. Ils restent illisibles dans le code de la page
// et ne sont décodés qu'après la question correspondante. Simple masquage, pas un chiffrement.
const MASQUES = {
  A3: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IG5vTSAucmVub2hwqcNsqcN0IGVpdHJvcyBzaXVzIGVqICwwMyBoIDgxIIDD',
  chronologie: 'LmV1bm5vY25pIGV0c2VyIGxvdiB1ZCBldGNheGUgZXJ1ZWiZgOJMIC5ub2l0aXJhcHNpZCBhcyCpw3RhdHNub2MgYSBlbGxpbWFDICxoIDkxIIDDIC6gw2wgZXJvY25lIHRpYXSpwyBvbKnDdiBlbCAsMDMgaCA4MSCAww==',
  R2: 'LnRuZW2pw3JhcKnDcyBzqcN0ZWhjYSBpYZmA4mogZXVxIGxvdml0bmGZgOJsIHRlIHJlaW5hcCBlbCBpc3N1YSBldHBtb2MgZWogLKyC4iAwNTkgc2VsIHNuYUQ=',
  conclusion950: 'LnNlcmlvc3NlY2NhIHNlbCB0bmVtZWxhZ6nDIHR1bGNuaSBlbGxpbWFDIGVkIG5vaXRhbWl0c2WZgOJMIC5lcnV0Y2FmIGFsIHJ1cyBlcnVnaWYgb2ypw3YgdWQgdGFoY2GZgOJkIHhpcnAgZUw=',
  proposition1: 'Lm5vaXRpcmFwc2lkIGFzIKnDdGF0c25vYyBhIGVsbGUgLGxpYXZhcnQgdWQgdG5hdHJvcyBuZSAsaCA5MSCAwyAuc2x1ZWxsaVQgc2VkIGVjYWxwICwwMyBoIDgxIKDDIG5pdWogNzEgZWwgc2lvZiBlcqjDaW5yZWQgYWwgcnVvcCBvbKnDdiBub3MgdXYgcmlvdmEgZXVxaWRuaSB1YWVyb00gZWxsaW1hQw==',
  proposition2: 'Lmx1ZXMgb2ypw3YgZWwgcnVvcCCsguIgMDk4IGVkIHRhaGNhmYDiZCB4aXJwIG51IGV1cWlkbmkgZanDdG5lc6nDcnAgZXJ1dGNhZiBhTCAuc2lycG1vYyBsb3ZpdG5hIHRlIHJlaW5hcCAsrILiIDA1OSCgwyBlY2lkdWqpw3JwIG5vcyBlbWl0c2UgZWxsRQ==',
  syntheseChronologie: 'LmV1bm5vY25pIGV0Y2F4ZSBlcnVlSCAuaCA5MSCgwyBlqcN0YXRzbm9jIG5vaXRpcmFwc2lEIC4wMyBoIDgxIKDDIHV2IG9sqcNW',
  synthesePrejudice: 'c2lycG1vYyBsb3ZpdG5hIHRlIHJlaW5hcCAsrILiIDA1OQ==',
} as const;

export type CleSecrete = keyof typeof MASQUES;

export function reveler(cle: CleSecrete): string {
  const binaire = atob(MASQUES[cle]);
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0)).reverse();
  return new TextDecoder().decode(octets);
}
