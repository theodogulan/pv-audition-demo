// Textes qui révèlent la réponse complémentaire de Camille Moreau. Ils restent illisibles dans le code de la page
// et ne sont décodés qu'après la question. Simple masquage, pas un chiffrement.
const MASQUES = {
  A3: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IG5vTSAucmVub2hwqcNsqcN0IGVpdHJvcyBzaXVzIGVqICwwMyBoIDgxIIDD',
  constat1830: 'LqDDbCBlcm9jbmUgdGlhdKnDIG9sqcN2IGVM',
  proposition: 'LnVyYXBzaWQgdGlhdmEgbGmZgOJ1cSCpw3RhdHNub2MgYSBlbGxlICxsaWF2YXJ0IHVkIHRuYXRyb3MgbmUgLGggOTEggMMgLnNsdWVsbGlUIHNlZCBlY2FscCAsMDMgaCA4MSCgwyBuaXVqIDcxIGVsIHNpb2YgZXKow2lucmVkIGFsIHJ1b3Agb2ypw3Ygbm9zIHV2IHJpb3ZhIGV1cWlkbmkgdWFlcm9NIGVsbGltYUM=',
  relecture: 'LmVzbm9wqcNyIGVyqMNpbnJlZCBhcyB0aWFyaWRlcnRub2MgZXJ1ZWggZXR0ZWMgoMMgdWVpbCB1ZSBhIGxvdiBlbCBldXEgZXJpcmOJwyAub2ypw3Ygbm9zIGVyb2NuZSB0aWF5b3YgZWxsaW1hQyAsMDMgaCA4MSCAww==',
} as const;

export type CleSecrete = keyof typeof MASQUES;

export function reveler(cle: CleSecrete): string {
  const binaire = atob(MASQUES[cle]);
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0)).reverse();
  return new TextDecoder().decode(octets);
}
