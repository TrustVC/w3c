import crypto from 'crypto';
import { parseMultibase } from '../../lib';
import {
  CryptoSuite,
  GeneratedKeyPair,
  GenerateKeyPairOptions,
  VerificationType,
} from '../../lib/types';
import { generateBls12381KeyPair } from './bls12381';
import { DidWebGeneratedKeyPair } from './types';
import { generateBbs2023KeyPair } from './bbs2023';
import { generateEcdsaSd2023KeyPair } from './ecdsaSd2023';

/**
 * Generate modern cryptosuite key pair (BBS-2023 or ECDSA-SD-2023)
 */
const generateModernCryptosuite = async (
  type: CryptoSuite,
  keyPairOptions: GenerateKeyPairOptions,
): Promise<GeneratedKeyPair> => {
  switch (type) {
    case CryptoSuite.Bbs2023:
      return await generateBbs2023KeyPair(keyPairOptions);
    case CryptoSuite.EcdsaSd2023:
      return await generateEcdsaSd2023KeyPair();
    default:
      throw new Error(`Unsupported modern cryptosuite: ${type}`);
  }
};

// Only prepare seed for types that actually support/use seeds
const SEED_SUPPORTED_TYPES: (VerificationType | CryptoSuite)[] = [
  VerificationType.Bls12381G2Key2020, // Legacy BLS
  CryptoSuite.Bbs2023, // Modern BBS-2023
];

/**
 * Populate keyPairOptions.seed from seedBase58, or a random seed, for seed-supporting types
 */
const prepareSeed = async (keyPairOptions: GenerateKeyPairOptions): Promise<void> => {
  const { type, seedBase58 } = keyPairOptions;
  if (!SEED_SUPPORTED_TYPES.includes(type)) return;

  const seed = seedBase58 ? await parseMultibase('z' + seedBase58) : undefined;
  keyPairOptions.seed = seed ?? Uint8Array.from(crypto.randomBytes(32));
};

/**
 * Generate legacy (VerificationType) key pair
 */
const generateLegacyKeyPair = async (
  keyPairOptions: GenerateKeyPairOptions,
): Promise<GeneratedKeyPair> => {
  if (keyPairOptions.type === VerificationType.Bls12381G2Key2020) {
    return await generateBls12381KeyPair(keyPairOptions);
  }
  throw new Error('Unsupported key pair type');
};

/**
 * Verify provided private/public keys match the key pair generated from the seed
 */
const assertProvidedKeysMatch = (
  { privateKeyBase58, publicKeyBase58 }: GenerateKeyPairOptions,
  generatedKeyPair: DidWebGeneratedKeyPair,
): void => {
  if (privateKeyBase58 && privateKeyBase58 !== generatedKeyPair.privateKeyBase58) {
    throw new Error('Private key does not match');
  }
  if (publicKeyBase58 && publicKeyBase58 !== generatedKeyPair.publicKeyBase58) {
    throw new Error('Public key does not match');
  }
};

/**
 * Generate key pair based on the type.
 * If seed is provided, it will be used to generate the key pair.
 * If private key and public key are provided, it will be verified against the generated seed's key pair.
 *
 * @param {GenerateKeyPairOptions} keyPairOptions
 * @param {VerificationType} keyPairOptions.type - Type of key pair to generate, supported types are Bls12381G2Key2020, Multikey, and EcdsaSecp256k1RecoveryMethod2020
 *
 * @param {string} keyPairOptions.seedBase58 - Seed in base58 format (optional)
 * @param {string} keyPairOptions.privateKeyBase58 - Private key in base58 format (optional)
 * @param {string} keyPairOptions.publicKeyBase58 - Public key in base58 format (optional)
 *
 * @param {string} keyPairOptions.mnemonics - Mnemonics for did:ethr [EcdsaSecp256k1RecoveryMethod2020] (optional)
 * @param {string} keyPairOptions.privateKeyHex - Private key in hex format for did:ethr [EcdsaSecp256k1RecoveryMethod2020] (optional)
 * @param {string} keyPairOptions.blockchainAccountId - Public address for did:ethr [EcdsaSecp256k1RecoveryMethod2020] (optional)
 *
 * @returns {Promise<GeneratedKeyPair>} - Generated key pair
 */
export const generateKeyPair = async (
  keyPairOptions: GenerateKeyPairOptions,
): Promise<GeneratedKeyPair> => {
  const { type, seedBase58 } = keyPairOptions;

  if (!type) {
    throw new Error('Invalid key pair type');
  }

  await prepareSeed(keyPairOptions);

  // Modern cryptosuites vs legacy key pair generation
  const generatedKeyPair = Object.values(CryptoSuite).includes(type as CryptoSuite)
    ? await generateModernCryptosuite(type as CryptoSuite, keyPairOptions)
    : await generateLegacyKeyPair(keyPairOptions);

  // If seed is provided, validate against provided keys (legacy format only)
  if (seedBase58 && type === VerificationType.Bls12381G2Key2020) {
    assertProvidedKeysMatch(keyPairOptions, generatedKeyPair as DidWebGeneratedKeyPair);
  }

  return generatedKeyPair;
};
