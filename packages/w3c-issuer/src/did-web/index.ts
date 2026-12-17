export * from './keyPair/types';
export * from './wellKnown/types';
export { generateKeyPair } from './keyPair';
export { issueDID } from './wellKnown';
export { queryDidDocument, resolve, resolveRepresentation, dereference } from './wellKnown/query';
