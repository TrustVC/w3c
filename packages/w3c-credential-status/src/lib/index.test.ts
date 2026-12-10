import {
  BBSPrivateKeyPair,
  EcdsaSd2023PrivateKeyPair,
  Bbs2023PrivateKeyPair,
  VerificationType,
} from '@trustvc/w3c-issuer';
import { describe, expect, it } from 'vitest';
import { createCredentialStatusPayload } from './index';

const BLS_KEY_PAIR: BBSPrivateKeyPair = {
  id: 'did:web:trustvc.github.io:did:1#keys-1',
  type: VerificationType.Bls12381G2Key2020,
  controller: 'did:web:trustvc.github.io:did:1',
  seedBase58: 'GWP69tmSWJjqC1RoJ27FehcVqkVyeYAz6h5ABwoNSNdS',
  privateKeyBase58: 'privateKeyBase58',
  publicKeyBase58:
    'oRfEeWFresvhRtXCkihZbxyoi2JER7gHTJ5psXhHsdCoU1MttRMi3Yp9b9fpjmKh7bMgfWKLESiK2YovRd8KGzJsGuamoAXfqDDVhckxuc9nmsJ84skCSTijKeU4pfAcxeJ',
};

const ECDSA_SD_KEY_PAIR: EcdsaSd2023PrivateKeyPair = {
  '@context': 'https://w3id.org/security/multikey/v1',
  id: 'did:web:trustvc.github.io:did:1#multikey-1',
  type: VerificationType.Multikey,
  controller: 'did:web:trustvc.github.io:did:1',
  publicKeyMultibase: 'zDnaemDNwi4G5eTzGfRooFFu5Kns3be6yfyVNtiaMhWkZbwtc',
  secretKeyMultibase: 'secretKeyMultibase',
};

const BBS2023_KEY_PAIR: Bbs2023PrivateKeyPair = {
  '@context': 'https://w3id.org/security/multikey/v1',
  id: 'did:web:trustvc.github.io:did:1#multikey-2',
  type: VerificationType.Multikey,
  controller: 'did:web:trustvc.github.io:did:1',
  publicKeyMultibase:
    'zUC75kRac7BdtjawFUxowfgD6mzqnRHFxAfMDaBynebdYgakviQkPS1KNJEw7uGWqj91H3hSE4pTERb3EZKLgKXjpqHWrN8dyE8SKyPBE3k7kUGjBNAqJoNGgUzqUW3DSaWrcNr',
  secretKeyMultibase: 'secretKeyMultibase',
};

describe('w3c-credential-status', () => {
  describe('createCredentialStatusVC', () => {
    it('Should throw error when trying to create new VC with BLS cryptosuite', async () => {
      await expect(
        createCredentialStatusPayload(
          {
            id: 'https://example.com/credentials/3732',
            credentialSubject: {
              type: 'BitstringStatusList',
              id: 'https://example.com/credentials/status/3#list',
              statusPurpose: 'revocation',
              encodedList: 'encodedList',
            },
          },
          BLS_KEY_PAIR,
          'BitstringStatusListCredential',
          'BbsBlsSignature2020',
        ),
      ).rejects.toThrowError(
        'BbsBlsSignature2020 is no longer supported. Please use the latest cryptosuite versions instead.',
      );
    });

    it('should create a credential status VC with ECDSA-SD-2023 and v1.1 context', async () => {
      const credentialStatusPayload = await createCredentialStatusPayload(
        {
          id: 'https://example.com/credentials/3732',
          credentialSubject: {
            type: 'StatusList2021',
            id: 'https://example.com/credentials/status/3#list',
            statusPurpose: 'revocation',
            encodedList: 'encodedList',
          },
        },
        ECDSA_SD_KEY_PAIR,
        'StatusList2021Credential',
        'ecdsa-sd-2023',
      );

      expect(credentialStatusPayload).toMatchObject({
        '@context': [
          'https://www.w3.org/2018/credentials/v1',
          'https://w3id.org/security/data-integrity/v2',
          'https://w3id.org/vc/status-list/2021/v1',
        ],
        credentialSubject: {
          encodedList: 'encodedList',
          id: 'https://example.com/credentials/status/3#list',
          statusPurpose: 'revocation',
          type: 'StatusList2021',
        },
        issuanceDate: expect.any(String),
        issuer: 'did:web:trustvc.github.io:did:1',
        type: ['VerifiableCredential', 'StatusList2021Credential'],
        validFrom: expect.any(String),
      });
    });

    it('should create a credential status VC with ECDSA-SD-2023 and v2.0 context', async () => {
      const credentialStatusPayload = await createCredentialStatusPayload(
        {
          id: 'https://example.com/credentials/3732',
          credentialSubject: {
            type: 'BitstringStatusList',
            id: 'https://example.com/credentials/status/3#list',
            statusPurpose: 'revocation',
            encodedList: 'encodedList',
          },
        },
        ECDSA_SD_KEY_PAIR,
        'BitstringStatusListCredential',
        'ecdsa-sd-2023',
      );

      expect(credentialStatusPayload).toMatchObject({
        '@context': [
          'https://www.w3.org/ns/credentials/v2',
          'https://w3id.org/security/data-integrity/v2',
        ],
        credentialSubject: {
          encodedList: 'encodedList',
          id: 'https://example.com/credentials/status/3#list',
          statusPurpose: 'revocation',
          type: 'BitstringStatusList',
        },
        issuer: 'did:web:trustvc.github.io:did:1',
        type: ['VerifiableCredential', 'BitstringStatusListCredential'],
        validFrom: expect.any(String),
      });

      // Explicitly verify that issuanceDate is not present in v2.0
      expect(credentialStatusPayload).not.toHaveProperty('issuanceDate');
    });

    it('should create a credential status VC with BBS-2023 and v2.0 context', async () => {
      const credentialStatusPayload = await createCredentialStatusPayload(
        {
          id: 'https://example.com/credentials/3732',
          credentialSubject: {
            type: 'BitstringStatusList',
            id: 'https://example.com/credentials/status/3#list',
            statusPurpose: 'revocation',
            encodedList: 'encodedList',
          },
        },
        BBS2023_KEY_PAIR,
        'BitstringStatusListCredential',
        'bbs-2023',
      );

      expect(credentialStatusPayload).toMatchObject({
        '@context': [
          'https://www.w3.org/ns/credentials/v2',
          'https://w3id.org/security/data-integrity/v2',
        ],
        credentialSubject: {
          encodedList: 'encodedList',
          id: 'https://example.com/credentials/status/3#list',
          statusPurpose: 'revocation',
          type: 'BitstringStatusList',
        },
        issuer: 'did:web:trustvc.github.io:did:1',
        type: ['VerifiableCredential', 'BitstringStatusListCredential'],
        validFrom: expect.any(String),
      });

      // Explicitly verify that issuanceDate is not present in v2.0
      expect(credentialStatusPayload).not.toHaveProperty('issuanceDate');
    });

    it('should return an error if type is not supported', async () => {
      await expect(
        createCredentialStatusPayload(
          {
            id: 'https://example.com/credentials/3732',
          } as any,
          BLS_KEY_PAIR,
          'unsupported' as any,
        ),
      ).rejects.toThrowError('Unsupported type: unsupported');
    });

    describe('encodedList multibase prefix', () => {
      const BARE = 'H4sIAAAAAAAAA3NgAAD6XaCxAgAAAA';
      const MULTIBASE = 'uH4sIAAAAAAAAA3NgAAD6XaCxAgAAAA';

      it.each([
        ['BitstringStatusListCredential', 'BitstringStatusList', BARE, MULTIBASE],
        ['BitstringStatusListCredential', 'BitstringStatusList', MULTIBASE, MULTIBASE],
        ['StatusList2021Credential', 'StatusList2021', MULTIBASE, BARE],
        ['StatusList2021Credential', 'StatusList2021', BARE, BARE],
        // a leading 'u' is only stripped when a base64url GZIP stream follows it
        ['StatusList2021Credential', 'StatusList2021', 'uencodedList', 'uencodedList'],
        ['StatusList2021Credential', 'StatusList2021', `uu${BARE}`, `uu${BARE}`],
      ] as const)(
        'should write the %s encodedList in its spec format (%s, %s → %s)',
        async (type, subjectType, encodedList, expected) => {
          const credentialSubject = {
            id: 'https://example.com/credentials/status/3#list',
            type: subjectType,
            statusPurpose: 'revocation' as const,
            encodedList,
          };

          const payload = await createCredentialStatusPayload(
            { credentialSubject },
            ECDSA_SD_KEY_PAIR,
            type,
            'ecdsa-sd-2023',
          );

          expect(payload.credentialSubject.encodedList).toEqual(expected);
          expect(credentialSubject.encodedList).toEqual(encodedList);
        },
      );
    });
  });
});
