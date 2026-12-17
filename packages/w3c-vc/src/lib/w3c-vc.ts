import * as EcdsaMultikey from '@digitalbazaar/ecdsa-multikey';
import * as ecdsaSd2023Cryptosuite from '@digitalbazaar/ecdsa-sd-2023-cryptosuite';
import * as Bls12381Multikey from '@digitalbazaar/bls12-381-multikey';
import * as bbs2023Cryptosuite from '@digitalbazaar/bbs-2023-cryptosuite';
import { DataIntegrityProof } from '@digitalbazaar/data-integrity';
import { CredentialContextVersion, DocumentLoader, getDocumentLoader } from '@trustvc/w3c-context';
import { PrivateKeyPair } from '@trustvc/w3c-issuer';
import jsonldSignatures from 'jsonld-signatures';
import jsonldSignaturesV7 from 'jsonld-signatures-v7';
import * as jsonld from 'jsonld';
import { _checkCredential, _checkKeyPair, getFirstContext, prefilCredentialId } from './helper';
import {
  CryptoSuiteName,
  DerivedResult,
  ProofType,
  proofTypeMapping,
  RawVerifiableCredential,
  SignedVerifiableCredential,
  SigningResult,
  VerificationResult,
} from './types';

const {
  createSignCryptosuite: createEcdsaSd2023SignCryptosuite,
  createDiscloseCryptosuite: createEcdsaSd2023DiscloseCryptosuite,
  createVerifyCryptosuite: createEcdsaSd2023VerifyCryptosuite,
} = ecdsaSd2023Cryptosuite;
const {
  createSignCryptosuite: createBbs2023SignCryptosuite,
  createDiscloseCryptosuite: createBbs2023DiscloseCryptosuite,
  createVerifyCryptosuite: createBbs2023VerifyCryptosuite,
} = bbs2023Cryptosuite;
const {
  purposes: { AssertionProofPurpose },
} = jsonldSignatures;
const {
  purposes: { AssertionProofPurpose: AssertionProofPurposeV7 },
} = jsonldSignaturesV7;

/**
 * Checks if the input document is a raw credential.
 * @param {RawVerifiableCredential | unknown} document - The raw credential to be checked.
 * @returns {boolean} - Returns true if the document is a raw credential, false otherwise.
 */
export const isRawDocument = (document: unknown): boolean => {
  try {
    _checkCredential(document, undefined, 'sign');
  } catch {
    // Validation failure simply means "not a raw credential"
    return false;
  }
  return typeof document === 'object';
};

/**
 * Checks if the input document is a valid raw credential with context version 1.1.
 * @param {RawVerifiableCredential | unknown} document - The document to check.
 * @returns {boolean} - True if the document is a valid raw credential and uses v1.1 context, otherwise false.
 */
export const isRawDocumentV1_1 = (document: unknown): boolean =>
  isRawDocument(document) && getFirstContext(document) === CredentialContextVersion.v1;

/**
 * Checks if the input document is a valid raw credential with context version 2.0.
 * @param {RawVerifiableCredential | unknown} document - The document to check.
 * @returns {boolean} - True if the document is a valid raw credential and uses v2.0 context, otherwise false.
 */
export const isRawDocumentV2_0 = (document: unknown): boolean =>
  isRawDocument(document) && getFirstContext(document) === CredentialContextVersion.v2;

/**
 * Checks if the input document is a signed credential.
 * @param {SignedVerifiableCredential | unknown} document - The signed credential to be checked.
 * @returns {boolean} - Returns true if the document is a signed credential, false otherwise.
 */
export const isSignedDocument = (document: unknown): document is SignedVerifiableCredential => {
  try {
    _checkCredential(document, undefined, 'verify');
  } catch {
    // Validation failure simply means "not a signed credential"
    return false;
  }
  return typeof document === 'object' && 'proof' in document;
};

/**
 * Checks if the input document is a valid signed credential with context version 1.1.
 * @param {SignedVerifiableCredential | unknown} document - The document to check.
 * @returns {boolean} - True if the document is a valid signed credential and uses v1.1 context, otherwise false.
 */
export const isSignedDocumentV1_1 = (document: unknown): document is SignedVerifiableCredential =>
  isSignedDocument(document) && getFirstContext(document) === CredentialContextVersion.v1;

/**
 * Checks if the input document is a valid signed credential with context version 2.0.
 * @param {SignedVerifiableCredential | unknown} document - The document to check.
 * @returns {boolean} - True if the document is a valid signed credential and uses v2.0 context, otherwise false.
 */
export const isSignedDocumentV2_0 = (document: unknown): document is SignedVerifiableCredential =>
  isSignedDocument(document) && getFirstContext(document) === CredentialContextVersion.v2;

/**
 * Checks if a proof value represents a base (non-derived) ECDSA-SD-2023 credential
 * @param {string} proofValue - The proof value string to check
 * @returns {boolean} - true if this is a base proof, false otherwise
 */
const isEcdsaSdBaseProof = async (proofValue: string): Promise<boolean> => {
  try {
    if (!proofValue?.startsWith('u')) {
      return false;
    }
    // @ts-ignore: No types available for base64url-universal
    const { decode } = await import('base64url-universal');
    const decoded = decode(proofValue.slice(1));
    // Check if it has the base proof header (0xd9, 0x5d, 0x00)
    // Convert to numbers to handle both Buffer (Node.js) and Uint8Array (browser) environments
    return (
      decoded.length >= 3 &&
      Number(decoded[0]) === 0xd9 &&
      Number(decoded[1]) === 0x5d &&
      Number(decoded[2]) === 0x00
    );
  } catch {
    return false;
  }
};

const isBbs2023BaseProof = async (proofValue: string): Promise<boolean> => {
  try {
    if (!proofValue?.startsWith('u')) {
      return false;
    }
    // @ts-ignore: No types available for base64url-universal
    const { decode } = await import('base64url-universal');
    const decoded = decode(proofValue.slice(1));
    // Check if it has the BBS-2023 base proof header (0xd9, 0x5d, and even third byte)
    // Base proof headers: 0x02 (baseline), 0x04 (anonymous_holder_binding), 0x06 (pseudonym), 0x08 (holder_binding_pseudonym)
    // Derived proof headers: 0x03, 0x05, 0x07 (odd numbers)
    // Convert to numbers to handle both Buffer (Node.js) and Uint8Array (browser) environments
    if (decoded.length < 3 || Number(decoded[0]) !== 0xd9 || Number(decoded[1]) !== 0x5d) {
      return false;
    }

    const thirdByte = Number(decoded[2]);
    // Base proofs have even third bytes: 0x02, 0x04, 0x06, 0x08
    return thirdByte === 0x02 || thirdByte === 0x04 || thirdByte === 0x06 || thirdByte === 0x08;
  } catch {
    return false;
  }
};

const baseProofDetectors = {
  'ecdsa-sd-2023': isEcdsaSdBaseProof,
  'bbs-2023': isBbs2023BaseProof,
} as const;

type SupportedCryptosuite = keyof typeof baseProofDetectors;

/**
 * Determines whether a verifiable credential is a derived credential.
 *
 * Derived credentials are selective disclosure proofs that contain only a subset
 * of the original credential's claims, rather than the full base credential.
 *
 * @param {SignedVerifiableCredential} document - The document to check.
 * @returns {Promise<boolean>} - True if the document is a derived credential, false otherwise.
 */
export const isDerived = async (document: SignedVerifiableCredential) => {
  // BBS+ signatures always indicate derived credentials (selective disclosure proofs)
  if (document.proof?.type === 'BbsBlsSignatureProof2020') {
    return true;
  } else if (document.proof?.type === 'DataIntegrityProof') {
    // For Data Integrity Proofs, check the cryptosuite to determine the specific verification approach
    const proof = jsonld.getValues(document, 'proof')[0];
    const cryptosuite = proof.cryptosuite;

    // ECDSA-SD-2023 and BBS-2023 cryptosuites
    if (cryptosuite === 'ecdsa-sd-2023' || cryptosuite === 'bbs-2023') {
      // Base proof (original credential) contains all original claims;
      // derived proof (selective disclosure) contains only selected claims.
      const isBaseProof = await baseProofDetectors[cryptosuite as SupportedCryptosuite](
        proof.proofValue as string,
      );
      return !isBaseProof;
    }
    // Other Data Integrity cryptosuites are not derived
    return false;
  }
  // No recognized proof type for selective disclosure
  return false;
};

/**
 * Extracts mandatory pointers from ECDSA-SD-2023 or BBS-2023 base proof values
 * @param {string} proofValue - The base proof value string
 * @param {string} cryptosuite - The cryptosuite type ('ecdsa-sd-2023' or 'bbs-2023')
 * @returns {Promise<string[]>} - Array of mandatory pointers, empty array if extraction fails
 */
const extractMandatoryPointers = async (
  proofValue: string,
  cryptosuite: string,
): Promise<string[]> => {
  try {
    // Check if this is a base proof for the specified cryptosuite
    const isBaseProof =
      cryptosuite === 'ecdsa-sd-2023'
        ? await isEcdsaSdBaseProof(proofValue)
        : await isBbs2023BaseProof(proofValue);

    if (!isBaseProof) {
      return [];
    }

    // Decode the base64url-no-pad-encoded value
    const decodedProofValue = Buffer.from(proofValue.slice(1), 'base64url');

    // CBOR decode the components after the 3-byte header
    const cbor = await import('cbor');
    const components = cbor.decode(decodedProofValue.slice(3));

    // ECDSA-SD-2023 and BBS-2023 share the same component layout:
    // [baseSignature, publicKey, hmacKey, signatures, mandatoryPointers]
    const isSupportedSuite = cryptosuite === 'ecdsa-sd-2023' || cryptosuite === 'bbs-2023';
    if (isSupportedSuite && Array.isArray(components) && components.length === 5) {
      return components[4] || [];
    }

    return [];
  } catch {
    // Malformed/undecodable proof value: treat as "no mandatory pointers" (best-effort extraction)
    return [];
  }
};

/**
 * Builds the mandatory pointers for selective disclosure signing.
 * Core fields required for credential validity are always included, followed by any user-provided ones.
 * @param {RawVerifiableCredential} credential - The credential to be signed.
 * @param {string[]} userMandatoryPointers - Additional user-provided mandatory pointers.
 * @returns {string[]} The combined mandatory pointers.
 */
const buildMandatoryPointers = (
  credential: RawVerifiableCredential,
  userMandatoryPointers: string[] = [],
): string[] => {
  const isV2 = credential['@context'][0] === CredentialContextVersion.v2;

  // Core mandatory pointers for fields required for credential validity.
  //
  // These are forced rather than left to the caller because selective disclosure lets
  // the HOLDER omit any statement the issuer did not mark mandatory, and the credential
  // still verifies. Anything constraining whether a credential may still be used has to
  // be here or a holder can derive it away: a revoked credential presented with no
  // `credentialStatus`, or an expired one with no expiry, verifies clean. The removal is
  // undetectable — the derived proof records nothing about what was withheld, and
  // dropping the then-unused `@context` entry leaves the canonical RDF, and so the
  // signature, intact. Verification cannot catch it; issuance is the only defence.
  const coreMandatoryPointers = ['/issuer'];

  // Add date field pointers based on credential version. Both ends of the validity
  // window belong here — forcing only the start would leave the expiry strippable.
  if (isV2) {
    // For v2.0, validFrom is optional but if present should be mandatory for consistency
    if (credential.validFrom) {
      coreMandatoryPointers.push('/validFrom');
    }
    if (credential.validUntil) {
      coreMandatoryPointers.push('/validUntil');
    }
  } else {
    // For v1.1, issuanceDate is required
    coreMandatoryPointers.push('/issuanceDate');
    if (credential.expirationDate) {
      coreMandatoryPointers.push('/expirationDate');
    }
  }

  // A revocation entry a holder can withhold is not a revocation entry.
  if (credential.credentialStatus) {
    coreMandatoryPointers.push('/credentialStatus');
  }

  // BEFORE ENFORCING A NEW FIELD DURING VERIFICATION, ADD IT HERE FIRST.
  //
  // `credentialSchema` and `termsOfUse` are deliberately absent: nothing reads them
  // today, so forcing them would only widen what a derivation discloses. But the moment
  // a verifier starts acting on one, a holder can delete it and the check is silently
  // skipped rather than failed — and that cannot be fixed retroactively, because
  // mandatory pointers are fixed at issuance. Credentials signed before the pointer is
  // added stay strippable forever and have to be reissued.
  //
  // `evidence`, `renderMethod` and `qrCode` are informational or display-only, and
  // withholding them is a legitimate holder choice; they should stay optional.

  return [
    ...coreMandatoryPointers,
    ...userMandatoryPointers.filter((pointer) => !coreMandatoryPointers.includes(pointer)),
  ];
};

/**
 * Signs a credential using a selective disclosure cryptosuite (ECDSA-SD-2023 or BBS-2023).
 */
const signWithSelectiveDisclosureSuite = async (
  credential: RawVerifiableCredential,
  keyPair: PrivateKeyPair,
  cryptoSuite: 'ecdsa-sd-2023' | 'bbs-2023',
  documentLoader: DocumentLoader,
  userMandatoryPointers?: string[],
): Promise<SigningResult> => {
  _checkKeyPair(keyPair);
  _checkCredential(credential, undefined, 'sign');

  const isEcdsa = cryptoSuite === 'ecdsa-sd-2023';

  // Import the key pair object into a usable signer instance
  const keyPairInstance = isEcdsa
    ? await EcdsaMultikey.from({ ...keyPair })
    : await Bls12381Multikey.from({ ...keyPair });

  const mandatoryPointers = buildMandatoryPointers(credential, userMandatoryPointers);

  // Create the DataIntegrityProof suite using the appropriate cryptosuite
  const cryptosuiteInstance = isEcdsa
    ? createEcdsaSd2023SignCryptosuite({ mandatoryPointers })
    : createBbs2023SignCryptosuite({ mandatoryPointers });

  const suite = new DataIntegrityProof({
    signer: keyPairInstance.signer(),
    cryptosuite: cryptosuiteInstance,
  });

  // This ensures each credential has a distinct, system-generated ID in the UUIDv7 format
  credential = prefilCredentialId(credential, cryptoSuite);

  const signed = await jsonldSignatures.sign(credential, {
    suite,
    purpose: new AssertionProofPurpose(),
    documentLoader,
  });
  return { signed };
};

/**
 * Converts an error thrown during signing into a user-facing error message.
 */
const toSigningErrorMessage = (err: unknown): string => {
  if (!(err instanceof Error)) {
    return 'An error occurred while signing the credential.';
  }

  // Handle the case where the JSON-LD object is invalid
  if (err.message.includes('Dereferencing a URL did not result in a valid JSON-LD object')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const errorUrl = (err as any)?.details?.url;
    return `Dereferencing a URL did not result in a valid JSON-LD object: "${errorUrl || 'Unknown URL'}"`;
  }
  return err.message;
};

/**
 * Signs a credential using the specified cryptosuite. Defaults to 'ecdsa-sd-2023'.
 * @param {object} credential - The credential to be signed.
 * @param {object} keyPair - The key pair options for signing.
 * @param {string} cryptoSuite - The cryptosuite to be used for signing. Defaults to 'ecdsa-sd-2023'.
 * @param {object} options - Optional parameters including documentLoader and mandatoryPointers.
 * @returns {Promise<SigningResult>} The signed credential or an error message in case of failure.
 */
export const signCredential = async (
  credential: RawVerifiableCredential,
  keyPair: PrivateKeyPair,
  cryptoSuite: CryptoSuiteName = 'ecdsa-sd-2023',
  options?: {
    documentLoader?: DocumentLoader;
    mandatoryPointers?: string[];
  },
): Promise<SigningResult> => {
  try {
    const documentLoader = options?.documentLoader ?? (await getDocumentLoader());

    if (cryptoSuite === 'BbsBlsSignature2020') {
      return {
        error:
          'BbsBlsSignature2020 is no longer supported. Please use the latest cryptosuite versions instead.',
      };
    }
    if (cryptoSuite === 'ecdsa-sd-2023' || cryptoSuite === 'bbs-2023') {
      return await signWithSelectiveDisclosureSuite(
        credential,
        keyPair,
        cryptoSuite,
        documentLoader,
        options?.mandatoryPointers,
      );
    }
    return { error: `"${cryptoSuite}" is not supported.` };
  } catch (err: unknown) {
    return { error: toSigningErrorMessage(err) };
  }
};

type RawVerificationResult = {
  verified: boolean;
  error?: { errors?: { message: string; details?: { url?: string } }[] };
};

/**
 * Maps a raw jsonld-signatures verification result to a VerificationResult with a user-facing error.
 */
const toVerificationResult = (result: RawVerificationResult): VerificationResult => {
  if (result.verified) {
    return { verified: true };
  }

  const firstError = result.error?.errors?.[0];
  if (!firstError) {
    // Default error message if no specific error conditions match
    return { verified: false, error: 'Verification error.' };
  }

  const errorMessage = firstError.message;

  // Handle scenario where the verification method is not found
  if (
    errorMessage.includes('Unexpected token N in JSON at position 0') ||
    errorMessage.includes("Cannot read properties of undefined (reading 'length')")
  ) {
    return { verified: false, error: 'Verification method could not be found.' };
  }

  // Handle the case where the JSON-LD object is invalid
  if (errorMessage.includes('Dereferencing a URL did not result in a valid JSON-LD object')) {
    return {
      verified: false,
      error: `Dereferencing a URL did not result in a valid JSON-LD object: "${firstError.details?.url || 'Unknown URL'}"`,
    };
  }

  // Fallback: return the original error message
  return { verified: false, error: errorMessage };
};

/**
 * Verifies a DataIntegrityProof credential (ECDSA-SD-2023 or BBS-2023).
 * Base (non-derived) credentials are rejected as they must be derived first.
 */
const verifyDataIntegrityProof = async (
  credential: SignedVerifiableCredential,
  documentLoader: DocumentLoader,
): Promise<VerificationResult> => {
  // Check the cryptosuite to determine the specific verification approach
  const proof = jsonld.getValues(credential, 'proof')[0];
  const cryptosuite = proof.cryptosuite;

  if (cryptosuite !== 'ecdsa-sd-2023' && cryptosuite !== 'bbs-2023') {
    return {
      verified: false,
      error: `DataIntegrityProof with cryptosuite "${cryptosuite}" is not supported for verification.`,
    };
  }

  // Check if this is a base credential (non-derived) by examining the proofValue structure
  const isBaseCredential = await baseProofDetectors[cryptosuite as SupportedCryptosuite](
    proof.proofValue as string,
  );
  if (isBaseCredential) {
    // This is a base proof - modern cryptosuites require derivation before verification
    return {
      verified: false,
      error: `${cryptosuite} base credentials must be derived before verification. Use deriveCredential() first.`,
    };
  }

  // Create the appropriate verification cryptosuite
  const verifyCryptosuite =
    cryptosuite === 'ecdsa-sd-2023'
      ? createEcdsaSd2023VerifyCryptosuite()
      : createBbs2023VerifyCryptosuite();

  const result = await jsonldSignatures.verify(credential, {
    suite: new DataIntegrityProof({
      cryptosuite: verifyCryptosuite,
    }),
    purpose: new AssertionProofPurpose(),
    documentLoader,
  });
  return toVerificationResult(result);
};

/**
 * Verifies a credential using a legacy (BBS+) proof suite.
 */
const verifyLegacyProof = async (
  credential: SignedVerifiableCredential,
  SuiteClass: NonNullable<(typeof proofTypeMapping)[ProofType]>,
  documentLoader: DocumentLoader,
): Promise<VerificationResult> => {
  const result = await jsonldSignaturesV7.verify(credential, {
    suite: new SuiteClass(),
    purpose: new AssertionProofPurposeV7(),
    documentLoader,
  });
  return toVerificationResult(result);
};

/**
 * Verifies a credential using BBS+ signature scheme, ECDSA-SD-2023, or BBS-2023.
 * @param {object} credential - The credential to be verified.
 * @param {object} options - Optional parameters including documentLoader.
 * @returns {Promise<VerificationResult>} The verification result indicating success
 * or failure, along with an error message if applicable.
 */
export const verifyCredential = async (
  credential: SignedVerifiableCredential,
  options?: {
    documentLoader?: DocumentLoader;
  },
): Promise<VerificationResult> => {
  try {
    _checkCredential(credential);
    const documentLoader = options?.documentLoader ?? (await getDocumentLoader());

    const proofType = jsonld.getValues(credential, 'proof')[0].type as ProofType;
    const SuiteClass = proofTypeMapping[proofType];

    if (!SuiteClass) {
      return {
        verified: false,
        error: `Proof type "${proofType}" is not supported for verification.`,
      };
    }

    if (proofType === 'DataIntegrityProof') {
      return await verifyDataIntegrityProof(credential, documentLoader);
    }
    // For BBS+ proofs, create the suite normally
    return await verifyLegacyProof(credential, SuiteClass, documentLoader);
  } catch (err: unknown) {
    if (!(err instanceof Error)) {
      return { verified: false, error: 'An error occurred while verifying the credential.' };
    }
    return { verified: false, error: err.message };
  }
};

/**
 * Adds '/credentialSubject' to the selective pointers when neither the mandatory nor the
 * selective pointers include any credentialSubject property.
 * This ensures the derived credential remains valid per W3C VC specification.
 */
const ensureCredentialSubjectDisclosed = (
  mandatoryPointers: string[],
  selectivePointers: string[],
): void => {
  const hasCredentialSubject = (pointers: string[]) =>
    pointers.some((pointer) => pointer.startsWith('/credentialSubject'));

  if (!hasCredentialSubject(mandatoryPointers) && !hasCredentialSubject(selectivePointers)) {
    selectivePointers.push('/credentialSubject');
  }
};

/**
 * Derives a DataIntegrityProof credential (ECDSA-SD-2023 or BBS-2023) with selective disclosure.
 */
const deriveDataIntegrityProof = async (
  credential: SignedVerifiableCredential,
  revealedAttributes: string[],
  documentLoader: DocumentLoader,
): Promise<DerivedResult> => {
  // Check the cryptosuite to determine the specific proof type
  const proof = jsonld.getValues(credential, 'proof')[0];
  const cryptosuite = proof.cryptosuite;

  if (cryptosuite !== 'ecdsa-sd-2023' && cryptosuite !== 'bbs-2023') {
    return {
      error: `DataIntegrityProof with cryptosuite "${cryptosuite}" is not supported for derivation.`,
    };
  }

  // Modern cryptosuites with selective disclosure (ECDSA-SD-2023 and BBS-2023)
  if (!Array.isArray(revealedAttributes)) {
    return {
      error: `${cryptosuite} requires revealedAttributes to be an array of JSON pointers (string[]).`,
    };
  }

  // Check if this is already a derived credential by examining the proofValue structure
  const isBaseCredential = await baseProofDetectors[cryptosuite as SupportedCryptosuite](
    proof.proofValue as string,
  );
  if (!isBaseCredential) {
    return {
      error: `${cryptosuite} derived credentials cannot be further derived. Multiple rounds of derivation are not supported by this cryptosuite.`,
    };
  }

  const selectivePointers = revealedAttributes;

  // Extract mandatory pointers from the base proof
  const mandatoryPointers = await extractMandatoryPointers(proof.proofValue as string, cryptosuite);
  ensureCredentialSubjectDisclosed(mandatoryPointers, selectivePointers);

  // Create the DataIntegrityProof suite for disclosure using appropriate cryptosuite
  const cryptosuiteInstance =
    cryptosuite === 'ecdsa-sd-2023'
      ? createEcdsaSd2023DiscloseCryptosuite({ selectivePointers })
      : createBbs2023DiscloseCryptosuite({ selectivePointers });

  const suite = new DataIntegrityProof({
    cryptosuite: cryptosuiteInstance,
  });

  // Derive the selectively disclosed credential
  const derivedProof = await jsonldSignatures.derive(credential, {
    suite,
    purpose: new AssertionProofPurpose(),
    documentLoader,
  });

  return { derived: derivedProof };
};

/**
 * Derives a credential with selective disclosure based on revealed attributes.
 * @param {object} credential - The verifiable credential to be selectively disclosed.
 * @param {string[]} revealedAttributes - Array of JSON pointers for selective disclosure.
 * @param {object} options - Optional parameters including documentLoader.
 * @returns {Promise<DerivedResult>} A DerivedResult containing the derived proof or an error message.
 */
export const deriveCredential = async (
  credential: SignedVerifiableCredential,
  revealedAttributes: string[],
  options?: {
    documentLoader?: DocumentLoader;
  },
): Promise<DerivedResult> => {
  try {
    _checkCredential(credential);
    const documentLoader = options?.documentLoader ?? (await getDocumentLoader());

    const proofType = jsonld.getValues(credential, 'proof')[0].type as ProofType;

    if (proofType === 'BbsBlsSignature2020') {
      return {
        error:
          'BbsBlsSignature2020 is no longer supported for derivation. Please use the latest cryptosuite versions instead.',
      };
    }
    if (proofType === 'DataIntegrityProof') {
      return await deriveDataIntegrityProof(credential, revealedAttributes, documentLoader);
    }
    return { error: `Proof type "${proofType}" is not supported for derivation.` };
  } catch (err: unknown) {
    // Handle any errors that occur during the proof derivation process
    if (!(err instanceof Error)) {
      return { error: 'An error occurred while deriving the proof.' };
    }
    return { error: err.message };
  }
};
