export {
  createPresentation,
  signPresentation,
  verifyPresentation,
  isRawPresentation,
  isSignedPresentation,
} from './lib/presentation';

export * from './lib/types';
export type * from './lib/types';
export type {
  ContextDocument,
  DocumentLoader,
  Document,
  DocumentLoaderObject,
} from '@trustvc/w3c-context';
export { CredentialStatusResult } from './lib/verify/credentialStatus/types';
export {
  deriveCredential,
  isRawDocument,
  isSignedDocument,
  signCredential,
  verifyCredential,
  isRawDocumentV1_1,
  isRawDocumentV2_0,
  isSignedDocumentV1_1,
  isSignedDocumentV2_0,
  isDerived,
} from './lib/w3c-vc';
export { verifyCredentialStatus } from './lib/verify/credentialStatus';
export { getDocumentLoader } from '@trustvc/w3c-context';
