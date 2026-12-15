// Textes qui révèlent la réponse de Camille Moreau (A3). Ils restent illisibles dans le code de la page
// et ne sont décodés qu'après la question de l'étape 4. Simple masquage, pas un chiffrement.
const MASQUES = {
  A3: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IG5vTSAucmVub2hwqcNsqcN0IGVpdHJvcyBzaXVzIGVqICwwMyBoIDgxIIDD',
  friseEncoreLa: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IGVM',
  explicationPosee: 'LmxvdiB1ZCBldGNheGUgZXJ1ZWiZgOJsIKnDc2ljqcNycCBzYXAgYZmA4m4gZWxsRSAubm9pdGlyYXBzaWQgYXMgqcN0YXRzbm9jIGEgZWxsZSAsaCA5MSCAwyAuMDMgaCA4MSCgwyBvbKnDdiBub3MgdXYgYSB1YWVyb00gZWxsaW1hQyBldXEgdG5hbmV0bmlhbSB6ZXZhcyBzdW9W',
  retourFidele: 'PyBlZHV0aXRyZWMgY2V2YSBlcmlyY6nDIHN1b3YtemV2dW9wIGV1USAub2ypw3Ygbm9zIGVyb2NuZSB0aWF5b3YgZWxsZSAsMDMgaCA4MSCAwyAudWFlcm9NIGVsbGltYUMgZWQgZXNub3Cpw3IgZXKow2lucmVkIGFsIHplc2lsZVI=',
  retourPrecise: 'LnNub2l0YXZyZXNibyB4dWVkIHNlYyByZXRyb3BwYXIgemV2dW9wIHN1b1YgLm5vaXRpcmFwc2lkIGFzIKnDdGF0c25vYyBhIHVhZXJvTSBlbGxpbWFDICxoIDkxIIDDIC6gw2wgZXJvY25lIHRpYXSpwyBvbKnDdiBlbCAsMDMgaCA4MSCAww==',
  reformulation: 'LnVyYXBzaWQgdGlhdmEgbGmZgOJ1cSCpw3RhdHNub2MgYSBlbGxlICxsaWF2YXJ0IHVkIHRuYXRyb3MgbmUgLGggOTEggMMgLjAzIGggODEgoMMgc2lvZiBlcqjDaW5yZWQgYWwgcnVvcCBvbKnDdiBub3MgdXYgcmlvdmEgZXVxaWRuaSB1YWVyb00gZWxsaW1hQw==',
  paragraphe: 'LnVyYXBzaWQgdGlhdmEgbGmZgOJ1cSCpw3RhdHNub2MgYSBlbGxlICxsaWF2YXJ0IHVkIHRuYXRyb3MgbmUgLGggOTEggMMgLnNsdWVsbGlUIHNlZCBlY2FscCAsMDMgaCA4MSCgwyBuaXVqIDcxIGVsIHNpb2YgZXKow2lucmVkIGFsIHJ1b3Agb2ypw3Ygbm9zIHV2IHJpb3ZhIGV1cWlkbmkgdWFlcm9NIGVsbGltYUM=',
  bilanPosee: 'PyBub2l0Y25pdHNpZCBldHRlYyBlcmlhZiBlZCBsaS10ZW1yZXAgZXR4ZXQgZXJ0b1YgLm5vaXRpcmFwc2lkIGFzIKnDdGF0c25vYyBhIHVhZXJvTSBlbGxpbWFDICxoIDkxIIDDIC6gw2wgZXJvY25lIHRpYXSpwyBvbKnDdiBlbCAsMDMgaCA4MSCAww==',
} as const;

export type CleSecrete = keyof typeof MASQUES;

export function reveler(cle: CleSecrete): string {
  const binaire = atob(MASQUES[cle]);
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0)).reverse();
  return new TextDecoder().decode(octets);
}
