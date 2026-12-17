import { CredentialContextVersion } from '@trustvc/w3c-context';
import {
  assertBitstringStatusListEntry,
  assertCredentialStatusType,
  assertObligationRecords,
  assertStatusList2021Entry,
  assertTransferableRecords,
  BitstringStatusListCredentialStatus,
  ObligationRecordsCredentialStatus,
  ObligationRecordsSigningCredentialStatus,
  TransferableRecordsCredentialStatus,
} from '@trustvc/w3c-credential-status';
import {
  Bbs2023PrivateKeyPair,
  BBSPrivateKeyPair,
  EcdsaSd2023PrivateKeyPair,
  PrivateKeyPair,
  VerificationType,
} from '@trustvc/w3c-issuer';
import { sha256 } from '@noble/hashes/sha2';
import { bytesToHex } from '@noble/hashes/utils';
import * as jsonld from 'jsonld';
import { v7 as uuidv7 } from 'uuid';
import { assertCredentialStatuses } from '../sign/credentialStatus';
import {
  CredentialStatus,
  CredentialSubject,
  ProofType,
  proofTypeMapping,
  RawVerifiableCredential,
  VerifiableCredential,
  CredentialSchema,
} from '../types';

/**
 * Validates a key pair object to ensure it contains the required properties.
 * Throws an error if any of the required properties (controller, id, privateKeyBase58, publicKeyBase58) are missing.
 *
 * @param {PrivateKeyPair} keyPair - The key pair object to be validated.
 * @throws {Error} If any required property is missing in the key pair.
 */
export function _checkKeyPair(keyPair: PrivateKeyPair) {
  if (!keyPair.controller) {
    throw new Error('"controller" property in keyPair is required.');
  }
  if (!keyPair.id) {
    throw new Error('"id" property in keyPair is required.');
  }

  if (keyPair.type === VerificationType.Bls12381G2Key2020) {
    if (!(keyPair as BBSPrivateKeyPair).privateKeyBase58) {
      throw new Error('"privateKeyBase58" property in keyPair is required.');
    }
    if (!(keyPair as BBSPrivateKeyPair).publicKeyBase58) {
      throw new Error('"publicKeyBase58" property in keyPair is required.');
    }
  } else if (keyPair.type === VerificationType.Multikey) {
    // For Multikey types (BBS-2023 and ECDSA-SD-2023), check for multibase keys
    const multikeyPair = keyPair as Bbs2023PrivateKeyPair | EcdsaSd2023PrivateKeyPair;
    if (!multikeyPair.secretKeyMultibase) {
      throw new Error('"secretKeyMultibase" property in keyPair is required.');
    }
    if (!multikeyPair.publicKeyMultibase) {
      throw new Error('"publicKeyMultibase" property in keyPair is required.');
    }
  }
}

/**
 * Retrieves the `id` property from an object or returns the object itself if it's a string.
 * Returns undefined if the object does not contain an `id` property.
 *
 * @param {object|string} obj - The object from which to retrieve the `id`, or a string.
 * @returns {string|undefined} The `id` property or the input string, or undefined if `id` is missing.
 */
function _getId<T extends { id?: string }>(obj: T | string): string | undefined {
  if (typeof obj === 'string') {
    return obj;
  }

  if (!('id' in obj)) {
    return;
  }

  return obj.id;
}

// These properties of a Verifiable Credential (VC) must be objects containing a type field
// if they are present in the VC.
const mustHaveType = [
  'proof',
  'credentialStatus',
  'credentialSchema',
  'termsOfUse',
  'refreshService',
  'evidence',
];

// Regular expression to validate date-time format according to XML schema.
// Z and T must be uppercase
// @see https://www.w3.org/TR/xmlschema11-2/#dateTime
// Anchored (^...$) with an escaped fractional-seconds dot to avoid super-linear backtracking.
const dateRegex = new RegExp(
  String.raw`^-?(?:[1-9]\d{3,}|0\d{3})` +
    '-(?:0[1-9]|1[0-2])' +
    String.raw`-(?:0[1-9]|[12]\d|3[01])` +
    String.raw`T(?:(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?|24:00:00(?:\.0+)?)` +
    String.raw`(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))?$`,
);

/**
 * Validates that a date string in a Verifiable Credential follows the correct format.
 * Throws an error if the date string does not match the expected format.
 *
 * @param {object} options - An object containing the credential and the property to check.
 * @param {object} options.credential - The Verifiable Credential object.
 * @param {string} options.prop - The property name that contains the date string.
 * @throws {Error} If the date string is invalid.
 */
function assertDateString({
  credential,
  prop,
}: {
  credential: VerifiableCredential;
  prop: string;
}): void {
  const value = credential[prop];
  if (!dateRegex.test(value)) {
    throw new Error(`"${prop}" must be a valid date: ${value}`);
  }
}

/**
 * Retrieves the first value from the `@context` property of a Verifiable Credential.
 *
 * @param {object} credential - The Verifiable Credential object from which to extract the context.
 * @returns {string} The first context value as a string.
 */
export function getFirstContext(credential: VerifiableCredential): string {
  const v = jsonld.getValues(credential, '@context');
  return (Array.isArray(v) && v.length ? v[0] : credential['@context']) as string;
}

/**
 * Checks if the first element of the '@context' field in the credential is the expected value.
 * Returns true if the context is valid, otherwise false.
 *
 * @param {object} credential - The Verifiable Credential object.
 * @throws {Error} If the context is invalid.
 */
function assertCredentialContext(credential: VerifiableCredential): void {
  const firstContext = getFirstContext(credential);
  if (
    firstContext !== CredentialContextVersion.v1 &&
    firstContext !== CredentialContextVersion.v2
  ) {
    throw new Error(
      `The first element of '@context' must be either '${CredentialContextVersion.v1}' (v1.1) or '${CredentialContextVersion.v2}' (v2.0).`,
    );
  }
}

type CheckMode = 'sign' | 'verify';

const STATUS_LIST_CREDENTIAL_TYPES = new Set([
  'BitstringStatusListCredential',
  'StatusList2021Credential',
]);

/**
 * Throws if the property has more than one value.
 */
function assertSingleValue(credential: VerifiableCredential, prop: string): void {
  if (jsonld.getValues(credential, prop).length > 1) {
    throw new Error(`"${prop}" property can only have one value.`);
  }
}

/**
 * Warns if the credential has expired (verify mode only).
 */
function warnIfExpired(expiry: string, now: Date, mode: CheckMode): void {
  if (mode === 'verify' && now > new Date(expiry)) {
    console.warn('Credential has expired.');
    // throw new Error('Credential has expired.');
  }
}

/**
 * Throws if the current date is before the given start date (verify mode only).
 */
function assertNotBefore(prop: string, value: string, now: Date, mode: CheckMode): void {
  if (mode === 'verify' && now < new Date(value)) {
    throw new Error(
      `The current date time (${now.toISOString()}) is before the ` + `"${prop}" (${value}).`,
    );
  }
}

/**
 * Validates the '@context' and 'type' fields.
 */
function _checkContextAndType(credential: VerifiableCredential): void {
  // Check the first element of the '@context' field in the credential
  if (jsonld.getValues(credential, '@context').length < 1) {
    throw new Error('"@context" property is required.');
  }
  assertCredentialContext(credential);

  // Check if the "type" field exists and contains the required VerifiableCredential type
  if (!credential.type) {
    throw new Error('"type" property is required.');
  }
  if (!jsonld.getValues(credential, 'type').includes('VerifiableCredential')) {
    throw new Error('"type" must include `VerifiableCredential`.');
  }
}

/**
 * Validates the issuer field exists, is unique and is a URL.
 */
function _checkIssuer(credential: VerifiableCredential): void {
  if (!credential.issuer) {
    throw new Error('"issuer" property is required.');
  }
  assertSingleValue(credential, 'issuer');
  if ('issuer' in credential) {
    const issuer = _getId(credential.issuer);
    if (!issuer) {
      throw new Error(`"issuer" id is required.`);
    }
    _validateUriId({ id: issuer, propertyName: 'issuer' });
  }
}

/**
 * Validates v2.0 date fields: validFrom and validUntil are optional.
 */
function _checkV2Dates(credential: VerifiableCredential, now: Date, mode: CheckMode): void {
  const hasValidFrom = 'validFrom' in credential;
  const hasValidUntil = 'validUntil' in credential;

  if (hasValidFrom) {
    assertDateString({ credential, prop: 'validFrom' });
    assertSingleValue(credential, 'validFrom');
  }

  if (hasValidUntil) {
    assertDateString({ credential, prop: 'validUntil' });
    assertSingleValue(credential, 'validUntil');
    warnIfExpired(credential.validUntil, now, mode);
  }

  // Validate temporal relationship between validFrom and validUntil
  if (
    hasValidFrom &&
    hasValidUntil &&
    new Date(credential.validFrom) > new Date(credential.validUntil)
  ) {
    throw new Error('validFrom must be temporally the same or earlier than validUntil');
  }

  // Check if the current date is before the validFrom date during verification
  if (credential.validFrom) {
    assertNotBefore('validFrom', credential.validFrom, now, mode);
  }
}

/**
 * Validates v1.1 date fields: issuanceDate is required, expirationDate is optional.
 */
function _checkV1Dates(credential: VerifiableCredential, now: Date, mode: CheckMode): void {
  if (!credential.issuanceDate) {
    throw new Error('"issuanceDate" property is required.');
  }
  assertDateString({ credential, prop: 'issuanceDate' });
  assertSingleValue(credential, 'issuanceDate');

  if ('expirationDate' in credential) {
    assertDateString({ credential, prop: 'expirationDate' });
    warnIfExpired(credential.expirationDate, now, mode);
  }

  // Check if the current date is before the issuance date during verification
  assertNotBefore('issuanceDate', credential.issuanceDate, now, mode);
}

/**
 * Validates proof field for presence and type during verification.
 */
function _checkProofForVerify(credential: VerifiableCredential): void {
  if (!credential.proof) {
    throw new Error('"proof" property is required.');
  }
  assertSingleValue(credential, 'proof');
  const proofType = jsonld.getValues(credential, 'proof')[0].type as ProofType;
  if (!proofTypeMapping[proofType]) {
    throw new Error('"proof" type is not of BbsBlsSignature2020.');
  }
}

/**
 * Ensures the proof and id fields are absent when signing.
 */
function _checkFieldsForSign(credential: VerifiableCredential): void {
  if (credential.proof) {
    throw new Error('"proof" property is already there.');
  }

  // The "id" is generated programmatically later on, except for status list credentials which require it
  if (credential.id === null) {
    throw new Error('"id" must be a single URL string; null is not allowed.');
  }
  const isStatusListCredential = credential.type?.some((type: string) =>
    STATUS_LIST_CREDENTIAL_TYPES.has(type),
  );
  if (credential.id && !isStatusListCredential) {
    throw new Error('"id" is a defined field and should not be set by the user.');
  }
}

/**
 * Validates that certain fields, if present, are objects with a type property.
 */
function _checkTypedFields(credential: VerifiableCredential): void {
  for (const prop of mustHaveType) {
    if (!(prop in credential)) continue;
    const values = Array.isArray(credential[prop]) ? credential[prop] : [credential[prop]];
    values.forEach((entry: object) => _checkTypedObject(entry, prop));
  }
}

/**
 * Validates a Verifiable Credential (VC) based on a set of rules.
 * Throws an error if any validation check fails.
 *
 * @param {T} credential - The Verifiable Credential object.
 * @param {string|Date} [now=new Date()] - The current date/time, used for validation.
 * @param {'sign' | 'verify'} [mode='verify'] - The mode of operation, either `sign` or `verify`.
 * @throws {Error} If any validation rule is violated.
 */
export function _checkCredential<T extends VerifiableCredential>(
  credential: T,
  now = new Date(),
  mode: CheckMode = 'verify',
): void {
  if (typeof now === 'string') {
    now = new Date(now);
  }

  _checkContextAndType(credential);
  _checkCredentialSubjects(credential);
  _checkIssuer(credential);

  // Validate date fields - support both v1.1 and v2.0 formats
  if (getFirstContext(credential) === CredentialContextVersion.v2) {
    _checkCredentialSchemas(credential);
    _checkV2Dates(credential, now, mode);
  } else {
    _checkV1Dates(credential, now, mode);
  }

  if (mode === 'verify') {
    _checkProofForVerify(credential);
  } else {
    _checkFieldsForSign(credential);
  }

  // Validate the credentialStatus field FORMAT only when signing. At verify time the
  // credential status is the concern of the dedicated status verifier (verifyCredentialStatus):
  // a malformed status field (e.g. a non-integer tokenNetwork.chainId) must surface there as a
  // status problem, NOT make the credential look unsigned or fail signature integrity. Note
  // that _checkCredential(mode: 'verify') is reached by isSignedDocument() and the
  // DataIntegrity verifiers, so throwing here would mis-attribute a status error to those.
  if (mode === 'sign') {
    assertCredentialStatuses(credential, mode);
  }

  _checkTypedFields(credential);
}

/**
 * Validates that an object contains a type field and is not empty.
 * Throws an error if the object is invalid.
 *
 * @param {object} obj - The object to validate.
 * @param {string} name - The name of the property being validated.
 * @throws {Error} If the object is invalid.
 */
function _checkTypedObject<T extends object>(obj: T, name: string): void {
  if (!isObject(obj)) {
    throw new Error(`property "${name}" must be an object.`);
  }
  if (_emptyObject(obj)) {
    throw new Error(`property "${name}" can not be an empty object.`);
  }
  if (!('type' in obj)) {
    throw new Error(`property "${name}" must have property type.`);
  }
}

/**
 * Validates the credentialSubject field in a Verifiable Credential.
 * Throws an error if the field is missing or invalid.
 *
 * @param {VerifiableCredential} credential - The Verifiable Credential object.
 * @throws {Error} If the credentialSubject field is missing or invalid.
 */
function _checkCredentialSubjects(credential: VerifiableCredential): void {
  if (!credential?.credentialSubject) {
    throw new Error('"credentialSubject" property is required.');
  }

  if (Array.isArray(credential?.credentialSubject)) {
    credential?.credentialSubject.map((subject: CredentialSubject) =>
      _checkCredentialSubject(subject),
    );
    return;
  }

  _checkCredentialSubject(credential?.credentialSubject);
}

/**
 * Validates a credential subject object to ensure it contains valid properties.
 * Throws an error if the credential subject is not valid.
 *
 * @param {CredentialSubject} subject - The credential subject object to validate.
 * @throws {Error} If the credential subject is invalid.
 */
function _checkCredentialSubject(subject: CredentialSubject): void {
  if (isObject(subject) === false) {
    throw new Error('"credentialSubject" must be a non-null object.');
  }
  if (_emptyObject(subject)) {
    throw new Error('"credentialSubject" must make a claim.');
  }
  // If credentialSubject.id is present and is not a URI, reject it
  if (subject.id) {
    _validateUriId({
      id: subject.id,
      propertyName: 'credentialSubject.id',
    });
  }
}
/**
 * Validates the credentialSchema field in a Verifiable Credential.
 * Throws an error if the field is missing or invalid.
 *
 * @param {VerifiableCredential} credential - The Verifiable Credential object.
 * @throws {Error} If the credentialSchema field is missing or invalid.
 */
function _checkCredentialSchemas(credential: VerifiableCredential): void {
  if ('credentialSchema' in credential) {
    const schemas = Array.isArray(credential.credentialSchema)
      ? credential.credentialSchema
      : [credential.credentialSchema];

    for (const schema of schemas) {
      _checkCredentialSchema(schema);
    }
  }
}

/**
 * Validates a credential schema object to ensure it contains valid properties.
 * Throws an error if the credential schema is not valid.
 *
 * @param {CredentialSchema} schema - The credential schema object to validate.
 * @throws {Error} If the credential schema is invalid.
 */
function _checkCredentialSchema(schema: CredentialSchema): void {
  // Validate credentialSchema if present

  if (typeof schema !== 'object' || schema === null) {
    throw new TypeError('credentialSchema must be an object');
  }

  if (!schema.id) {
    throw new Error(
      'credentialSchema objects must have an id property that is a URL identifying the schema file',
    );
  }

  if (typeof schema.id !== 'string') {
    throw new TypeError('credentialSchema id property must be a URL string');
  }

  // Basic URL validation for schema id
  try {
    new URL(schema.id);
  } catch (e) {
    throw new Error('credentialSchema id property must be a valid URL', { cause: e });
  }
}

/**
 * Checks if the provided value is a valid object.
 *
 * @param {any} obj - The value to check.
 * @returns {boolean} True if the value is a valid object, otherwise false.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isObject(obj: any): boolean {
  // return false for null even though it has type object
  if (obj === null) {
    return false;
  }
  // if something has type object and is not null return true
  if (typeof obj === 'object') {
    return true;
  }
  // return false for strings, symbols, etc.
  return false;
}

/**
 * Checks if the provided object is empty (i.e., has no properties).
 *
 * @param {object} obj - The object to check.
 * @returns {boolean} True if the object is empty, otherwise false.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function _emptyObject(obj: any): boolean {
  // if the parameter is not an object return true
  // as a non-object is an empty object
  if (!isObject(obj)) {
    return true;
  }
  return Object.keys(obj).length === 0;
}

/**
 * Validates that a given ID is a URL.
 * Throws an error if the ID is not a valid URL.
 *
 * @param {object} options - The options for validation.
 * @param {string} options.id - The ID to validate.
 * @param {string} options.propertyName - The name of the property being validated.
 * @throws {Error} If the ID is not a valid URL.
 */
export function _validateUriId({ id, propertyName }: { id: string; propertyName: string }): void {
  let parsed: URL;
  try {
    parsed = new URL(id);
  } catch (e) {
    throw new Error(`"${propertyName}" must be a URI: "${id}".`, { cause: e });
  }

  if (!parsed.protocol) {
    throw new Error(`"${propertyName}" must be a URI: "${id}".`);
  }
}

/**
 * Asserts the credential status is valid.
 * @param credentialStatus - The credential status to be verified.
 * @throws {Error} - Throws an error if the credential status is invalid.
 */
export const _checkCredentialStatus = (
  credentialStatus: CredentialStatus,
  mode: 'sign' | 'verify' = 'verify',
): void => {
  const { type } = credentialStatus ?? {};

  if (type === 'StatusList2021Entry') {
    assertStatusList2021Entry(credentialStatus as BitstringStatusListCredentialStatus);
  } else if (type === 'BitstringStatusListEntry') {
    assertBitstringStatusListEntry(credentialStatus as BitstringStatusListCredentialStatus);
  } else if (type === 'TransferableRecords') {
    if (Object.hasOwn(credentialStatus, 'obligationRegistry')) {
      if (mode === 'sign') {
        assertObligationRecords(
          credentialStatus as ObligationRecordsSigningCredentialStatus,
          'sign',
        );
      } else {
        assertObligationRecords(
          credentialStatus as unknown as ObligationRecordsCredentialStatus,
          'verify',
        );
      }
    } else {
      assertTransferableRecords(credentialStatus as TransferableRecordsCredentialStatus, mode);
    }
  } else {
    assertCredentialStatusType(type);
  }
};

/**
 * Prefills the credential ID with a UUIDv7.
 * Uses blank node format for BBS+ compatibility and proper URI format for ECDSA-SD-2023.
 * If the credentialStatus is present with type TransferableRecords, set the tokenId.
 *
 * @param {RawVerifiableCredential} credential
 * @param {string} cryptoSuite - The cryptosuite being used for signing
 * @returns {RawVerifiableCredential}
 */
export const prefilCredentialId = (
  credential: RawVerifiableCredential,
  cryptoSuite?: string,
): RawVerifiableCredential => {
  // Don't overwrite existing id for status list credentials types
  const isStatusListCredential = credential.type?.some(
    (type: string) =>
      type === 'BitstringStatusListCredential' || type === 'StatusList2021Credential',
  );
  // Keep the existing id for status list credentials; otherwise generate one.
  const keepExistingId = credential.id && isStatusListCredential;
  if (!keepExistingId) {
    // Use proper URI format for ECDSA-SD-2023 and BBS-2023
    // Use blank node format for BBS+ (maintains backward compatibility)
    const usesUriId = cryptoSuite === 'ecdsa-sd-2023' || cryptoSuite === 'bbs-2023';
    credential.id = usesUriId ? `urn:uuid:${uuidv7()}` : `urn:bnid:_:${uuidv7()}`;
  }

  if (credential?.credentialStatus?.type === 'TransferableRecords') {
    credential.credentialStatus = {
      ...credential.credentialStatus,
      tokenId: bytesToHex(sha256(credential.id)),
    };
  }
  return credential;
};
