import { describe, expect, it } from 'vitest';
import { CryptoSuite, generateDidKeyPair, parseDidKey } from '@trustvc/w3c-issuer';
import { deriveCredential, signCredential, verifyCredential } from './w3c-vc';
import { CryptoSuiteName } from './types';
import {
  modernCryptosuiteTestScenarios,
  bbs2020TestScenarios,
} from './__fixtures__/test-scenarios';
import { modernCredentialV2_0 } from './__fixtures__/modern-credentials';

/**
 * W3C Verifiable Credentials Test Suite
 *
 * This test suite covers:
 * - Modern cryptosuites: ECDSA-SD-2023 and BBS-2023 (full functionality)
 * - Legacy BBS2020 cryptosuite (deprecation + verification)
 */
describe('W3C Verifiable Credentials', () => {
  describe('Legacy BBS2020 Cryptosuite', () => {
    describe.each(bbs2020TestScenarios)(
      'BBS2020 $version Operations (Deprecated)',
      ({ cryptosuite, keyPair, credential, derivedCredential }) => {
        it('should return deprecation error when signing', async () => {
          // Remove proof to get unsigned credential
          const { proof: _proof, ...testCredential } = credential;

          // BBS2020 signing should return deprecation error
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          expect(signedCredential.signed).toBeUndefined();
          expect(signedCredential.error).toBe(
            'BbsBlsSignature2020 is no longer supported. Please use the latest cryptosuite versions instead.',
          );
        });

        it('should return deprecation error when deriving', async () => {
          // BBS2020 derivation should return deprecation error
          const revealDocument: any = {
            '@context': credential['@context'],
            credentialSubject: {
              type: ['BillOfLading'],
              '@explicit': true,
              billOfLadingName: {},
              blNumber: {},
            },
            type: ['VerifiableCredential'],
          };

          const derivedResult = await deriveCredential(credential, revealDocument);
          expect(derivedResult.derived).toBeUndefined();
          expect(derivedResult.error).toBe(
            'BbsBlsSignature2020 is no longer supported for derivation. Please use the latest cryptosuite versions instead.',
          );
        });

        it('should still verify existing credentials (backward compatibility)', async () => {
          // Should still be able to verify existing BBS2020 credentials
          const baseVerificationResult = await verifyCredential(credential);
          expect(baseVerificationResult.verified).toBe(true);
          expect(baseVerificationResult.error).toBeUndefined();

          const derivedVerificationResult = await verifyCredential(derivedCredential);
          expect(derivedVerificationResult.verified).toBe(true);
          expect(derivedVerificationResult.error).toBeUndefined();
        });

        it('should detect tampered credentials (comprehensive security)', async () => {
          // Test tampering with base credential - modify credentialSubject
          const tamperedBaseCredential = {
            ...credential,
            credentialSubject: {
              ...credential.credentialSubject,
              billOfLadingName: 'TAMPERED Bill of Lading',
            },
          };

          const baseVerificationResult = await verifyCredential(tamperedBaseCredential);
          expect(baseVerificationResult.verified).toBe(false);
          expect(baseVerificationResult.error).toBeDefined();

          // Test tampering with base credential proof value
          const tamperedProofCredential = {
            ...credential,
            proof: {
              ...credential.proof,
              proofValue: credential.proof.proofValue.replace(/A/g, 'B'),
            },
          };

          const proofVerificationResult = await verifyCredential(tamperedProofCredential);
          expect(proofVerificationResult.verified).toBe(false);
          expect(proofVerificationResult.error).toBeDefined();

          // Test tampering with derived credential - modify credentialSubject
          const tamperedDerivedCredential = {
            ...derivedCredential,
            credentialSubject: {
              ...derivedCredential.credentialSubject,
              billOfLadingName: 'TAMPERED Derived Bill of Lading',
            },
          };

          const derivedVerificationResult = await verifyCredential(tamperedDerivedCredential);
          expect(derivedVerificationResult.verified).toBe(false);
          expect(derivedVerificationResult.error).toBeDefined();

          // Test tampering with derived credential proof value
          const tamperedDerivedProofCredential = {
            ...derivedCredential,
            proof: {
              ...derivedCredential.proof,
              proofValue: derivedCredential.proof.proofValue.replace(/A/g, 'B'),
            },
          };

          const derivedProofVerificationResult = await verifyCredential(
            tamperedDerivedProofCredential,
          );
          expect(derivedProofVerificationResult.verified).toBe(false);
          expect(derivedProofVerificationResult.error).toBeDefined();
        });
      },
    );
  });

  describe('Freshly-generated did:key end-to-end', () => {
    const cases: Array<{ name: string; cryptosuite: CryptoSuite; expectedKeyType: string }> = [
      {
        name: 'ECDSA-SD-2023 (P-256)',
        cryptosuite: CryptoSuite.EcdsaSd2023,
        expectedKeyType: 'P-256',
      },
      {
        name: 'BBS-2023 (BLS12-381 G2)',
        cryptosuite: CryptoSuite.Bbs2023,
        expectedKeyType: 'Bls12381G2',
      },
    ];

    it.each(cases)(
      'generateDidKeyPair → sign → derive → verify round-trip for $name',
      async ({ cryptosuite, expectedKeyType }) => {
        const { did, didKeyPairs } = await generateDidKeyPair(cryptosuite);

        // Sanity: the generated DID actually parses to the expected key type
        // and its verification method id matches the keypair id.
        const parsed = parseDidKey(did);
        expect(parsed.keyType).toBe(expectedKeyType);
        expect(didKeyPairs.id).toBe(parsed.verificationMethodId);
        expect(didKeyPairs.controller).toBe(did);

        // Build a credential issued by the new did:key.
        const credential = {
          ...modernCredentialV2_0,
          issuer: did,
          validFrom: '2024-04-01T12:19:52Z',
        };

        // Sign with the freshly-generated keypair.
        const signed = await signCredential(
          credential,
          didKeyPairs,
          cryptosuite as CryptoSuiteName,
        );
        expect(signed.error).toBeUndefined();
        expect(signed.signed).toBeDefined();
        expect(signed.signed?.proof?.verificationMethod).toBe(didKeyPairs.id);

        // Derive (required before verifying base credentials for these cryptosuites).
        const derived = await deriveCredential(signed.signed, [
          '/credentialSubject/billOfLadingName',
        ]);
        expect(derived.error).toBeUndefined();
        expect(derived.derived).toBeDefined();

        // Verify — this exercises the did:key dispatch inside queryDidDocument:
        // the document loader receives `did:key:zXxx#zXxx`, queryDidDocument
        // synthesises the DID document in memory, and jsonld-signatures extracts
        // publicKeyMultibase to verify the proof. No network call required.
        const verification = await verifyCredential(derived.derived);
        expect(verification.error).toBeUndefined();
        expect(verification.verified).toBe(true);

        // Negative case: tampering after verification still trips.
        const tampered = { ...derived.derived, validFrom: new Date().toISOString() };
        const tamperedResult = await verifyCredential(tampered);
        expect(tamperedResult.verified).toBe(false);
      },
    );
  });

  describe('Modern Cryptosuites (ECDSA-SD-2023 & BBS-2023)', () => {
    describe.each(modernCryptosuiteTestScenarios)(
      '$cryptosuite $version Credential Operations',
      ({ cryptosuite, keyPair, credential, dateField, dateValue }) => {
        it('should successfully sign, derive, and verify credentials', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign the credential
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          expect(signedCredential.signed).toBeDefined();
          expect(signedCredential.error).toBeUndefined();
          expect(signedCredential.signed?.proof?.type).toBe('DataIntegrityProof');

          // Derive the credential with selective disclosure
          const selectivePointers = ['/credentialSubject/billOfLadingName'];
          const derivedCredential = await deriveCredential(
            signedCredential.signed,
            selectivePointers,
          );
          expect(derivedCredential.derived).toBeDefined();
          expect(derivedCredential.error).toBeUndefined();

          // Verify core mandatory pointers are included
          expect(derivedCredential.derived?.issuer).toBeDefined();
          expect(derivedCredential.derived?.[dateField]).toBeDefined();

          // Verify selective disclosure works
          const credentialSubject = Array.isArray(derivedCredential.derived?.credentialSubject)
            ? derivedCredential.derived?.credentialSubject[0]
            : derivedCredential.derived?.credentialSubject;
          expect(credentialSubject?.billOfLadingName).toBeDefined();
          expect(credentialSubject?.blNumber).toBeUndefined();

          // Verify the derived credential
          const verificationResult = await verifyCredential(derivedCredential.derived);
          expect(verificationResult.verified).toBe(true);
          expect(verificationResult.error).toBeUndefined();
        });

        it('should support custom mandatory pointers with selective disclosure', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign with custom mandatory pointers
          const customMandatoryPointers = ['/credentialSubject/billOfLadingName'];
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite, {
            mandatoryPointers: customMandatoryPointers,
          });
          expect(signedCredential.signed).toBeDefined();
          expect(signedCredential.error).toBeUndefined();

          // Derive with selective disclosure
          const selectivePointers = ['/credentialSubject/blNumber'];
          const derivedCredential = await deriveCredential(
            signedCredential.signed,
            selectivePointers,
          );
          expect(derivedCredential.derived).toBeDefined();
          expect(derivedCredential.error).toBeUndefined();

          // Verify mandatory and selective pointers are included
          const credentialSubject = Array.isArray(derivedCredential.derived?.credentialSubject)
            ? derivedCredential.derived?.credentialSubject[0]
            : derivedCredential.derived?.credentialSubject;
          expect(credentialSubject?.billOfLadingName).toBeDefined(); // Mandatory
          expect(credentialSubject?.blNumber).toBeDefined(); // Selected
          expect(credentialSubject?.scac).toBeUndefined(); // Not selected

          // Verify the derived credential
          const verificationResult = await verifyCredential(derivedCredential.derived);
          expect(verificationResult.verified).toBe(true);
          expect(verificationResult.error).toBeUndefined();
        });

        describe('fields a holder must not be able to withhold', () => {
          // Selective disclosure lets the holder drop any non-mandatory statement while the
          // credential still verifies, so anything that limits whether a credential may
          // still be used has to be mandatory at issuance. These derivations deliberately
          // ask for none of those fields; they must come back anyway.
          const expiryField = dateField === 'validFrom' ? 'validUntil' : 'expirationDate';
          const revealOnlyOneSubjectField = ['/credentialSubject/billOfLadingName'];

          it(`keeps ${dateField === 'validFrom' ? 'validUntil' : 'expirationDate'} through an unrelated derivation`, async () => {
            const testCredential = {
              ...credential,
              [dateField]: dateValue,
              [expiryField]: '2029-12-03T12:19:52Z',
            };

            const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
            expect(signedCredential.error).toBeUndefined();

            const derivedCredential = await deriveCredential(
              signedCredential.signed,
              revealOnlyOneSubjectField,
            );
            expect(derivedCredential.error).toBeUndefined();
            // Without this, an expired credential could be presented with no expiry at all.
            expect(derivedCredential.derived?.[expiryField]).toBe('2029-12-03T12:19:52Z');

            const verificationResult = await verifyCredential(derivedCredential.derived);
            expect(verificationResult.verified).toBe(true);
          });

          it('keeps credentialStatus through an unrelated derivation', async () => {
            const testCredential = {
              ...credential,
              '@context': [...credential['@context'], 'https://w3id.org/vc/status-list/2021/v1'],
              [dateField]: dateValue,
              credentialStatus: {
                id: 'https://trustvc.github.io/did/credentials/statuslist/1#10',
                type: 'StatusList2021Entry',
                statusPurpose: 'revocation',
                statusListIndex: '10',
                statusListCredential: 'https://trustvc.github.io/did/credentials/statuslist/1',
              },
            };

            const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
            expect(signedCredential.error).toBeUndefined();

            const derivedCredential = await deriveCredential(
              signedCredential.signed,
              revealOnlyOneSubjectField,
            );
            expect(derivedCredential.error).toBeUndefined();
            // Without this, a revoked credential could be presented with the entry removed.
            expect(derivedCredential.derived?.credentialStatus).toBeDefined();

            const verificationResult = await verifyCredential(derivedCredential.derived);
            expect(verificationResult.verified).toBe(true);
          });

          it('leaves a credential carrying neither field unaffected', async () => {
            // The shared fixture already has an expiry, so strip both fields to test the
            // case where there is nothing extra to force.
            const testCredential = { ...credential, [dateField]: dateValue };
            delete (testCredential as Record<string, unknown>)[expiryField];
            delete (testCredential as Record<string, unknown>).credentialStatus;

            const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
            expect(signedCredential.error).toBeUndefined();

            const derivedCredential = await deriveCredential(
              signedCredential.signed,
              revealOnlyOneSubjectField,
            );
            expect(derivedCredential.error).toBeUndefined();
            expect(derivedCredential.derived?.[expiryField]).toBeUndefined();
            expect(derivedCredential.derived?.credentialStatus).toBeUndefined();
          });
        });

        it('should automatically include entire credentialSubject when no properties selected', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign the credential
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          expect(signedCredential.signed).toBeDefined();

          // Derive with no credentialSubject pointers
          const selectivePointers: string[] = [];
          const derivedCredential = await deriveCredential(
            signedCredential.signed,
            selectivePointers,
          );
          expect(derivedCredential.derived).toBeDefined();

          // Verify entire credentialSubject is included
          const credentialSubject = Array.isArray(derivedCredential.derived?.credentialSubject)
            ? derivedCredential.derived?.credentialSubject[0]
            : derivedCredential.derived?.credentialSubject;
          expect(credentialSubject?.scac).toBeDefined();
          expect(credentialSubject?.vessel).toBeDefined();
          expect(credentialSubject?.billOfLadingName).toBeDefined();
          expect(credentialSubject?.blNumber).toBeDefined();

          // Verify the derived credential
          const verificationResult = await verifyCredential(derivedCredential.derived);
          expect(verificationResult.verified).toBe(true);
          expect(verificationResult.error).toBeUndefined();
        });

        it('should require derivation before verification', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign the credential
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          expect(signedCredential.signed).toBeDefined();

          // Verify original signed credential directly (should fail)
          const verificationResult = await verifyCredential(signedCredential.signed);
          expect(verificationResult.verified).toBe(false);
          expect(verificationResult.error).toBe(
            `${cryptosuite} base credentials must be derived before verification. Use deriveCredential() first.`,
          );
        });

        it('should prevent multiple rounds of derivation', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign and first derivation
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          const firstDerivedCredential = await deriveCredential(signedCredential.signed, [
            '/credentialSubject/blNumber',
          ]);
          expect(firstDerivedCredential.derived).toBeDefined();

          // Attempt second derivation (should fail)
          const secondDerivedCredential = await deriveCredential(firstDerivedCredential.derived, [
            '/credentialSubject/billOfLadingName',
          ]);
          expect(secondDerivedCredential.derived).toBeUndefined();
          expect(secondDerivedCredential.error).toBe(
            `${cryptosuite} derived credentials cannot be further derived. Multiple rounds of derivation are not supported by this cryptosuite.`,
          );
        });

        it('should detect tampered credentials', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign and derive credential
          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          const derivedCredential = await deriveCredential(signedCredential.signed, [
            '/credentialSubject/billOfLadingName',
          ]);

          // Tamper with the derived credential
          const tamperedCredential = {
            ...derivedCredential.derived,
            [dateField]: new Date().toISOString(),
          };

          // Verify tampered credential (should fail)
          const verificationResult = await verifyCredential(tamperedCredential);
          expect(verificationResult.verified).toBe(false);
          expect(verificationResult.error).equals('Invalid signature.');
        });

        it('should validate key pair requirements', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          const invalidKeyPair: any = {
            id: 'did:web:trustvc.github.io:did:1#multikey-1',
            type: 'Multikey',
            controller: 'did:web:trustvc.github.io:did:1',
            publicKeyMultibase: 'zDnaemDNwi4G5eTzGfRooFFu5Kns3be6yfyVNtiaMhWkZbwtc',
            // Missing secretKeyMultibase
          };

          // Sign with invalid key pair (should fail)
          const signedCredential = await signCredential(
            testCredential,
            invalidKeyPair,
            cryptosuite,
          );
          expect(signedCredential.signed).toBeUndefined();
          expect(signedCredential.error).toBe(
            '"secretKeyMultibase" property in keyPair is required.',
          );
        });

        it('should reject unsupported cryptosuites', async () => {
          const testCredential = { ...credential, [dateField]: dateValue };

          // Sign with unsupported cryptosuite (should fail)
          const signedCredential = await signCredential(
            testCredential,
            keyPair,
            'unsupported-suite' as any,
          );
          expect(signedCredential.signed).toBeUndefined();
          expect(signedCredential.error).toBe('"unsupported-suite" is not supported.');
        });

        it('should reject a credential whose id is explicitly null', async () => {
          const testCredential = { ...credential, [dateField]: dateValue, id: null } as any;

          const signedCredential = await signCredential(testCredential, keyPair, cryptosuite);
          expect(signedCredential.signed).toBeUndefined();
          expect(signedCredential.error).toBe(
            '"id" must be a single URL string; null is not allowed.',
          );
        });
      },
    );
  });

  // INLINE_HTML_TEMPLATE carries the renderer's HTML/CSS inside the credential, gzipped into a single
  // base64url string. render-method-context-v2 defines `template` as a plain string term; without
  // it JSON-LD silently drops the value during canonicalization, so the template would sit
  // outside the proof and could be swapped freely.
  describe('INLINE_HTML_TEMPLATE renderMethod (render-method-context-v2)', () => {
    const template = 'H4sIAAAAAAAAA6tWKkktLlGyUlAqzUvOz00tKk5VqAUAuDHZ_RkAAAA';

    it.each([CryptoSuite.EcdsaSd2023, CryptoSuite.Bbs2023])(
      '%s: signs a compressed template and detects tampering with it',
      async (cryptosuite) => {
        const { did, didKeyPairs } = await generateDidKeyPair(cryptosuite);
        const credential = {
          ...modernCredentialV2_0,
          issuer: did,
          validFrom: '2024-04-01T12:19:52Z',
          renderMethod: [
            {
              id: 'https://localhost:3000/renderer',
              type: 'EMBEDDED_RENDERER',
              templateName: 'BILL_OF_LADING',
            },
            { type: 'INLINE_HTML_TEMPLATE', template },
          ],
        };

        // /renderMethod is mandatory so a derived credential can't withhold the template.
        const signed = await signCredential(
          credential,
          didKeyPairs,
          cryptosuite as CryptoSuiteName,
          {
            mandatoryPointers: ['/renderMethod'],
          },
        );
        expect(signed.error).toBeUndefined();

        const derived = await deriveCredential(signed.signed, ['/credentialSubject/blNumber']);
        expect(derived.error).toBeUndefined();
        expect(derived.derived?.renderMethod).toEqual(credential.renderMethod);

        const verification = await verifyCredential(derived.derived);
        expect(verification.error).toBeUndefined();
        expect(verification.verified).toBe(true);

        const tampered = {
          ...derived.derived,
          renderMethod: [
            credential.renderMethod[0],
            { type: 'INLINE_HTML_TEMPLATE', template: `${template}x` },
          ],
        };
        const tamperedResult = await verifyCredential(tampered as never);
        expect(tamperedResult.verified).toBe(false);
      },
    );
  });
});
