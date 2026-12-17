# Sonar: false positives

Project `TrustVC_w3c` · 14 issues · the flagged code is intentional; changing it would make behaviour or the public API worse. Full tracking: [sonar-issues-resolution.md](sonar-issues-resolution.md).

| Group                                                                              | Rule               | Issues |
| ---------------------------------------------------------------------------------- | ------------------ | ------ |
| [FP1. Interactive CLI prompts in a loop](#fp1-interactive-cli-prompts-in-a-loop)   | `typescript:S9382` | 6      |
| [FP2. Sequential credential verification](#fp2-sequential-credential-verification) | `typescript:S9382` | 5      |
| [FP3. Public type aliases](#fp3-public-type-aliases)                               | `typescript:S6564` | 3      |

**How to find an issue in SonarCloud:**

- **Fastest:** click the **Issue key** link. It opens the project's Issues page with that exact issue selected (`…/project/issues?id=TrustVC_w3c&open=<key>`).
- **Manually:** Issues tab → filter **Rule** (for example `S9382`) → filter **File** (the path below) → look for the **exact message** at the given line.
- Line numbers are from the scan of `main`, so they may have shifted in your working tree.

## FP1. Interactive CLI prompts in a loop

Rule `typescript:S9382`: _Promises should not be awaited sequentially in a loop_

| #   | Issue key                                                                                               | File                                                   | Line | Sonar message (exact)             | Rule               | Severity              | Function                                    |
| --- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---- | --------------------------------- | ------------------ | --------------------- | ------------------------------------------- |
| 1   | [`AaFhPAg046DznnCzpqS3`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS3) | `apps/w3c-cli/src/commands/credentialStatus/create.ts` | 100  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: status-list index prompt |
| 2   | [`AaFhPAg046DznnCzpqS4`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS4) | `apps/w3c-cli/src/commands/credentialStatus/create.ts` | 111  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: status value prompt      |
| 3   | [`AaFhPAg046DznnCzpqS5`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS5) | `apps/w3c-cli/src/commands/credentialStatus/create.ts` | 127  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: "continue?" prompt       |
| 4   | [`AaFhPAgu46DznnCzpqSz`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqSz) | `apps/w3c-cli/src/commands/credentialStatus/update.ts` | 85   | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: status-list index prompt |
| 5   | [`AaFhPAgu46DznnCzpqS0`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqS0) | `apps/w3c-cli/src/commands/credentialStatus/update.ts` | 96   | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: status value prompt      |
| 6   | [`AaFhPAgu46DznnCzpqS1`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqS1) | `apps/w3c-cli/src/commands/credentialStatus/update.ts` | 112  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `promptQuestions`: "continue?" prompt       |

**Why it's a false positive:** the loop is an interactive `@inquirer/prompts` session: ask for an index, then a status, then "continue?". Each prompt needs the terminal to itself, and the loop condition depends on the previous answer, so the awaits _must_ run one after another. `Promise.all` would render all prompts at once and the loop could not terminate correctly.

**Proposed action:** mark as False Positive in SonarCloud.

## FP2. Sequential credential verification

Rule `typescript:S9382`: _Promises should not be awaited sequentially in a loop_

| #   | Issue key                                                                                               | File                                            | Line | Sonar message (exact)             | Rule               | Severity              | Function                                                                   |
| --- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---- | --------------------------------- | ------------------ | --------------------- | -------------------------------------------------------------------------- |
| 1   | [`AaFhPAgD46DznnCzpqSr`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSr) | `packages/w3c-vc/src/lib/presentation/index.ts` | 240  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `assertCredentialNotRevoked`: each `credentialStatus` entry                |
| 2   | [`AaFhPAgD46DznnCzpqSs`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSs) | `packages/w3c-vc/src/lib/presentation/index.ts` | 384  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `assertCredentialsValidForPresentation`: `verifyCredential` per credential |
| 3   | [`AaFhPAgD46DznnCzpqSt`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSt) | `packages/w3c-vc/src/lib/presentation/index.ts` | 389  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `assertCredentialsValidForPresentation`: revocation check per credential   |
| 4   | [`AaFhPAgD46DznnCzpqSu`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSu) | `packages/w3c-vc/src/lib/presentation/index.ts` | 814  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `verifyEmbeddedCredentials`: `verifyCredential` per credential             |
| 5   | [`AaFhPAgD46DznnCzpqSv`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSv) | `packages/w3c-vc/src/lib/presentation/index.ts` | 818  | Unexpected `await` inside a loop. | `typescript:S9382` | LOW · MAINTAINABILITY | `verifyEmbeddedCredentials`: revocation check per credential               |

**Why it's a false positive:** presentation create/verify checks embedded credentials one at a time on purpose:

1. **Fail fast:** creation stops at the first invalid or revoked credential, without doing network work for the rest.
2. **Cache reuse:** `getDocumentLoader()` caches fetched documents by URL. Credentials in one presentation usually share a status-list credential and issuer DID document; sequentially, the first fetch fills the cache and the rest are cache hits. In parallel, every credential misses the cache at the same time, multiplying requests to the issuer's status-list/DID host (rate-limit and latency risk).
3. **Deterministic errors:** the reported error is always for the lowest failing index.

A parallel version is possible (`Promise.allSettled` + first failure by index) but trades fewer round-trips for duplicated fetches; not worth it for typical presentation sizes.

**Proposed action:** mark as False Positive in SonarCloud. Revisit only if large presentations (many credentials from different issuers) become a use case.

## FP3. Public type aliases

Rule `typescript:S6564`: _Redundant type aliases should not be used_

| #   | Issue key                                                                                               | File                                                                  | Line | Sonar message (exact)                                                                                 | Rule               | Severity                 | Function                                                     |
| --- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------- | ------------------ | ------------------------ | ------------------------------------------------------------ |
| 1   | [`AZi7a0N4efLi_UCHMK7W`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0N4efLi_UCHMK7W) | `packages/w3c-credential-status/src/lib/BitstringStatusList/types.ts` | 18   | Remove this redundant type alias and replace its occurrences with "VCBitstringCredentialSubjectType". | `typescript:S6564` | MEDIUM · MAINTAINABILITY | `VCCredentialSubjectType = VCBitstringCredentialSubjectType` |
| 2   | [`AZpx4B0j46f_sqY4K2kn`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B0j46f_sqY4K2kn) | `packages/w3c-issuer/src/did-web/wellKnown/types.ts`                  | 57   | Remove this redundant type alias and replace its occurrences with "MultikeyKeyPair".                  | `typescript:S6564` | MEDIUM · MAINTAINABILITY | `Bbs2023KeyPair = MultikeyKeyPair`                           |
| 3   | [`AZpx4B0j46f_sqY4K2ko`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B0j46f_sqY4K2ko) | `packages/w3c-issuer/src/did-web/wellKnown/types.ts`                  | 58   | Remove this redundant type alias and replace its occurrences with "MultikeyKeyPair".                  | `typescript:S6564` | MEDIUM · MAINTAINABILITY | `EcdsaSd2023KeyPair = MultikeyKeyPair`                       |

**Why it's a false positive:** these are **exported** from published packages and are part of the public API:

- They give **suite-specific names** to a shared shape (`Bbs2023KeyPair` vs `EcdsaSd2023KeyPair`), which reads better at call sites and lets the types diverge later without breaking consumers.
- `VCCredentialSubjectType` is an extension point for non-Bitstring subject types.
- Removing them is a **breaking change** for any consumer importing those names.

**Proposed action:** mark as False Positive (or "Accepted") in SonarCloud.

## Decision

- [ ] FP1: mark false positive
- [ ] FP2: mark false positive
- [ ] FP3: mark false positive
