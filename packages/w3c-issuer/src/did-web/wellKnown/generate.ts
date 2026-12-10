import { VerificationMethod } from 'did-resolver';
import { VerificationType, VerificationContext } from '../../lib/types';
import {
  KeyPair,
  DidWellKnownDocument,
  WellKnownAttribute,
  WellKnownEnum,
  BBSKeyPair,
  ECDSAKeyPair,
  Bbs2023KeyPair,
  EcdsaSd2023KeyPair,
} from './types';

type KeyMaterialField = 'publicKeyBase58' | 'blockchainAccountId' | 'publicKeyMultibase';
type KeyMaterial = { field: KeyMaterialField; value: string };

const toKeyMaterial = (field: KeyMaterialField, value?: string): KeyMaterial | undefined =>
  value ? { field, value } : undefined;

/**
 * Get the key material field and value used to identify the key pair in a verification method.
 */
const getKeyMaterial = (keyPair: KeyPair): KeyMaterial | undefined => {
  switch (keyPair.type) {
    case VerificationType.Bls12381G2Key2020:
      return toKeyMaterial('publicKeyBase58', (keyPair as BBSKeyPair).publicKeyBase58);
    case VerificationType.EcdsaSecp256k1RecoveryMethod2020:
      return toKeyMaterial('blockchainAccountId', (keyPair as ECDSAKeyPair).blockchainAccountId);
    case VerificationType.Multikey:
      return toKeyMaterial(
        'publicKeyMultibase',
        (keyPair as Bbs2023KeyPair | EcdsaSd2023KeyPair).publicKeyMultibase,
      );
    default:
      return undefined;
  }
};

/**
 * Append items to the list (creating it if missing), skipping items already present.
 */
const appendUnique = <T>(list: T[] | undefined, items: T[]): T[] => {
  const result = list ?? [];
  for (const item of items) {
    if (!result.includes(item)) result.push(item);
  }
  return result;
};

/**
 * Generate well known DID document based on the well known DID document and new key pair.
 *
 * @param {DidWellKnownDocument} wellKnown - Well known DID document
 * @param {KeyPair} newKeyPair - New key pair to add to the well known DID document
 * @returns {DidWellKnownDocument} - Updated well known DID document
 */
export const generateWellKnownDid = ({
  wellKnown,
  newKeyPair,
}: {
  wellKnown?: DidWellKnownDocument;
  newKeyPair: KeyPair;
}): DidWellKnownDocument | undefined => {
  if (!newKeyPair) {
    return;
  }

  const keyMaterial = getKeyMaterial(newKeyPair);

  // check if KeyPair already exists
  if (
    keyMaterial &&
    wellKnown?.verificationMethod?.some((s) => s?.[keyMaterial.field] === keyMaterial.value)
  ) {
    throw new Error('KeyPair already exists');
  }

  wellKnown ??= {
    id: newKeyPair?.controller,
    [WellKnownEnum.VERIFICATION_METHOD]: [],
    '@context': ['https://www.w3.org/ns/did/v1'],
  };

  // id
  wellKnown.id ||= newKeyPair.controller;

  // Context
  const existingContext = wellKnown['@context'];
  wellKnown['@context'] = appendUnique(
    typeof existingContext === 'string' ? [existingContext] : existingContext,
    ['https://www.w3.org/ns/did/v1', VerificationContext[newKeyPair.type]],
  );

  // Verification Method
  const newVerificationMethod: VerificationMethod = {
    type: newKeyPair.type,
    id: newKeyPair.id,
    controller: newKeyPair.controller,
  };
  if (keyMaterial) {
    newVerificationMethod[keyMaterial.field] = keyMaterial.value;
  }

  const verificationMethods = wellKnown[WellKnownEnum.VERIFICATION_METHOD];
  if (verificationMethods?.some((s) => s?.id === newVerificationMethod.id)) {
    throw new Error('Key already exists');
  }
  wellKnown[WellKnownEnum.VERIFICATION_METHOD] = appendUnique(verificationMethods, [
    newVerificationMethod,
  ]);

  for (const type of WellKnownAttribute) {
    wellKnown[type] = appendUnique(wellKnown[type], [newVerificationMethod.id]);
  }

  return wellKnown;
};

/**
 * Find next unique key id based on the well known DID document.
 *
 * @param {DidWellKnownDocument} wellKnown
 */
export const nextKeyId = (wellKnown: DidWellKnownDocument): number => {
  // Filter for all key id
  const keyIds = wellKnown?.verificationMethod?.map((s) => s?.id) ?? [];

  // strip the key id to get the number (only for keys that follow 'keys-{number}' pattern)
  const keyIdNumbers = keyIds
    .map((s) => {
      const parts = s?.split('#');
      if (!parts || parts.length < 2) return null;
      const fragment = parts[parts.length - 1];
      // Only process if it follows the 'keys-' pattern
      if (!fragment?.includes('keys-')) return null;
      return fragment.split('keys-')[1];
    })
    .filter((s) => s !== null && s !== undefined); // Remove null/undefined values

  // filter out the non-numeric values and convert to number
  const keyIdNumbersFiltered = keyIdNumbers.map(Number).filter((n) => !Number.isNaN(n));

  // get the max number
  if (keyIdNumbersFiltered.length === 0) return 1;
  const maxKeyId = Math.max(...keyIdNumbersFiltered);

  return maxKeyId + 1;
};
