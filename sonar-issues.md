# Sonar issues: TrustVC_w3c

- Generated: 2026-12-09T08:42:54.393Z
- Source: https://sonarcloud.io/project/issues?id=TrustVC_w3c
- Scope: open issues only
- Total: 146

## Summary

| Severity | Count |
| -------- | ----- |
| HIGH     | 6     |
| MEDIUM   | 42    |
| LOW      | 98    |

| Type            | Count |
| --------------- | ----- |
| SECURITY        | 7     |
| MAINTAINABILITY | 123   |
| RELIABILITY     | 16    |

| Rule                                                                                                                | Count |
| ------------------------------------------------------------------------------------------------------------------- | ----- |
| Re-exports should use "export...from" syntax (`typescript:S7763`)                                                   | 18    |
| Promises should not be awaited sequentially in a loop (`typescript:S9382`)                                          | 11    |
| Exceptions should not be ignored (`typescript:S2486`)                                                               | 10    |
| Async functions should use async features (`typescript:S7503`)                                                      | 9     |
| Regular expression quantifiers and character classes should be used concisely (`typescript:S6353`)                  | 9     |
| Objects and classes converted or coerced to strings should define a "toString()" method (`typescript:S6551`)        | 8     |
| Unrestricted JavaScript package manager scripts should not be executed during installation (`githubactions:S6505`)  | 6     |
| Node.js built-in modules should be imported using the "node:" protocol (`typescript:S7772`)                         | 6     |
| Async test assertions should be awaited or returned (`typescript:S8780`)                                            | 6     |
| Cognitive Complexity of functions should not be too high (`typescript:S3776`)                                       | 6     |
| Type constituents of unions and intersections should not be redundant (`typescript:S6571`)                          | 6     |
| Boolean literals should not be used in comparisons (`javascript:S1125`)                                             | 6     |
| The most specific assertion should be used (`typescript:S5906`)                                                     | 5     |
| Optional chaining should be preferred (`typescript:S6582`)                                                          | 4     |
| Redundant type aliases should not be used (`typescript:S6564`)                                                      | 3     |
| Promises should not be left unhandled (`typescript:S9383`)                                                          | 2     |
| Imports from the same module should be merged (`typescript:S3863`)                                                  | 2     |
| Test titles should be unique within the same suite (`typescript:S8754`)                                             | 2     |
| If statements should not be the only statement in else blocks (`typescript:S6660`)                                  | 2     |
| Unnecessary imports should be removed (`typescript:S1128`)                                                          | 2     |
| Node.js built-in modules should be imported using the "node:" protocol (`javascript:S7772`)                         | 2     |
| Default exports should be named (`javascript:S7726`)                                                                | 2     |
| Jump statements should not be redundant (`javascript:S3626`)                                                        | 2     |
| JavaScript dependencies should be locked to verified versions (`githubactions:S8543`)                               | 1     |
| Array flattening should use the native "flat()" method (`typescript:S7751`)                                         | 1     |
| Template literals should not be nested (`typescript:S4624`)                                                         | 1     |
| Non-empty statements should change control flow or have at least one side-effect (`typescript:S905`)                | 1     |
| Ends of strings should be checked with "startsWith()" and "endsWith()" (`javascript:S6557`)                         | 1     |
| Number static methods and properties should be preferred over global equivalents (`typescript:S7773`)               | 1     |
| Wrapper functions around built-in type conversion functions should be avoided (`typescript:S7770`)                  | 1     |
| Arrays used only for existence checks should be Sets (`typescript:S7776`)                                           | 1     |
| Strings should use "replaceAll()" instead of "replace()" with global regex (`typescript:S7781`)                     | 1     |
| Similar tests should be grouped in a single Parameterized test (`typescript:S5976`)                                 | 1     |
| Regular expressions should not cause non-linear backtracking (`typescript:S8786`)                                   | 1     |
| Regular expressions should not be too complicated (`typescript:S5843`)                                              | 1     |
| Single-character alternations in regular expressions should be replaced with character classes (`typescript:S6035`) | 1     |
| String literals with escaped backslashes should use `String.raw` template literals (`typescript:S7780`)             | 1     |
| Generic "Error" should be "TypeError" when thrown after type checking (`typescript:S7786`)                          | 1     |
| Two branches in a conditional structure should not have exactly the same implementation (`typescript:S1871`)        | 1     |
| Promises should not be left unhandled (`javascript:S9383`)                                                          | 1     |

## Issues by file

### `.github/workflows/linters.yml` (3)

| Line | Severity | Type     | Message                                                                                                                                                                   | Rule                  | Status    | Effort |
| ---- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------- | ------ |
| 30   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bITs_BcwpstdyTO) | `githubactions:S6505` | CONFIRMED | 30min  |
| 45   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bITs_BcwpstdyTR) | `githubactions:S6505` | CONFIRMED | 30min  |
| 45   | MEDIUM   | SECURITY | [Using dependencies without locking resolved versions is security-sensitive.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bITs_BcwpstdyTS)              | `githubactions:S8543` | OPEN      | 1h     |

### `.github/workflows/publish.yml` (2)

| Line | Severity | Type     | Message                                                                                                                                                                   | Rule                  | Status | Effort |
| ---- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------ | ------ |
| 27   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bICs_BcwpstdyTM) | `githubactions:S6505` | OPEN   | 30min  |
| 51   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bICs_BcwpstdyTN) | `githubactions:S6505` | OPEN   | 30min  |

### `.github/workflows/tests.yml` (2)

| Line | Severity | Type     | Message                                                                                                                                                                   | Rule                  | Status    | Effort |
| ---- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------- | ------ |
| 30   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bHos_BcwpstdyTG) | `githubactions:S6505` | CONFIRMED | 30min  |
| 55   | MEDIUM   | SECURITY | [Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bHos_BcwpstdyTJ) | `githubactions:S6505` | CONFIRMED | 30min  |

### `apps/w3c-cli/src/commands/credential-status.ts` (1)

| Line | Severity | Type            | Message                                                                                                          | Rule               | Status | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 1    | MEDIUM   | MAINTAINABILITY | [Prefer `node:path` over `path`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B_q46f_sqY4K2ln) | `typescript:S7772` | OPEN   | 5min   |

### `apps/w3c-cli/src/commands/credentialStatus/create.ts` (6)

| Line | Severity | Type            | Message                                                                                                                                                                                                                                              | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 23   | MEDIUM   | RELIABILITY     | [Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS2) | `typescript:S9383` | CONFIRMED | 5min   |
| 25   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0TWefLi_UCHMK8G)                                   | `typescript:S6551` | OPEN      | 5min   |
| 100  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS3)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |
| 111  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS4)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |
| 127  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS5)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |
| 178  | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg046DznnCzpqS6)                                                                                                             | `typescript:S7503` | CONFIRMED | 5min   |

### `apps/w3c-cli/src/commands/credentialStatus/update.ts` (5)

| Line | Severity | Type            | Message                                                                                                                                                                                                                                              | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 28   | MEDIUM   | RELIABILITY     | [Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqSy) | `typescript:S9383` | CONFIRMED | 5min   |
| 30   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0ThefLi_UCHMK8L)                                   | `typescript:S6551` | OPEN      | 5min   |
| 85   | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqSz)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |
| 96   | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqS0)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |
| 112  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgu46DznnCzpqS1)                                                                                                                                   | `typescript:S9382` | OPEN      | 5min   |

### `apps/w3c-cli/src/commands/derive.ts` (3)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 56   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UNefLi_UCHMK8W) | `typescript:S6551` | OPEN   | 5min   |
| 79   | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAhB46DznnCzpqS8)                                                                           | `typescript:S7503` | OPEN   | 5min   |
| 84   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UNefLi_UCHMK8X)                                          | `typescript:S2486` | OPEN   | 1h     |

### `apps/w3c-cli/src/commands/did.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 21   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0TKefLi_UCHMK8F) | `typescript:S6551` | OPEN   | 5min   |
| 43   | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgn46DznnCzpqSx)                                                                           | `typescript:S7503` | OPEN   | 5min   |

### `apps/w3c-cli/src/commands/key-pair.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 18   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UDefLi_UCHMK8V) | `typescript:S6551` | OPEN   | 5min   |

### `apps/w3c-cli/src/commands/sign.ts` (3)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 57   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0T4efLi_UCHMK8T) | `typescript:S6551` | OPEN   | 5min   |
| 79   | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAg746DznnCzpqS7)                                                                           | `typescript:S7503` | OPEN   | 5min   |
| 84   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0T4efLi_UCHMK8U)                                          | `typescript:S2486` | OPEN   | 1h     |

### `apps/w3c-cli/src/commands/verify.ts` (4)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 40   | LOW      | MAINTAINABILITY | ['err instanceof Error ? err.message : err' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0TsefLi_UCHMK8Q) | `typescript:S6551` | OPEN   | 5min   |
| 51   | MEDIUM   | MAINTAINABILITY | [Prefer `Array#flat()` over `[].concat()` to flatten an array.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CAM46f_sqY4K2lo)                                                                     | `typescript:S7751` | OPEN   | 5min   |
| 54   | LOW      | MAINTAINABILITY | [Prefer using an optional chain expression instead, as it's more concise and easier to read.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0TsefLi_UCHMK8R)                                       | `typescript:S6582` | OPEN   | 5min   |
| 75   | MEDIUM   | MAINTAINABILITY | [Refactor this code to not use nested template literals.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0TsefLi_UCHMK8S)                                                                           | `typescript:S4624` | OPEN   | 10min  |

### `apps/w3c-cli/src/main.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                 | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 2    | MEDIUM   | MAINTAINABILITY | [Prefer `node:path` over `path`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CA946f_sqY4K2lp)                                        | `typescript:S7772` | OPEN      | 5min   |
| 7    | MEDIUM   | RELIABILITY     | [Expected an assignment or function call and instead saw an expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UYefLi_UCHMK8Y) | `typescript:S905`  | CONFIRMED | 10min  |

### `apps/w3c-cli/src/utils.ts` (4)

| Line | Severity | Type            | Message                                                                                                                                                                   | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 2    | MEDIUM   | MAINTAINABILITY | [Prefer `node:fs` over `fs`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B_G46f_sqY4K2lm)                                                              | `typescript:S7772` | OPEN   | 5min   |
| 8    | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0S-efLi_UCHMK8C) | `typescript:S2486` | OPEN   | 1h     |
| 18   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0S-efLi_UCHMK8D) | `typescript:S2486` | OPEN   | 1h     |
| 28   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0S-efLi_UCHMK8E) | `typescript:S2486` | OPEN   | 1h     |

### `commitlint.config.js` (1)

| Line | Severity | Type            | Message                                                                                                                  | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 15   | MEDIUM   | MAINTAINABILITY | [Use 'String#startsWith' method instead.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ3OLOLDZlnTWlS3JvB3) | `javascript:S6557` | OPEN   | 5min   |

### `packages/w3c-context/src/lib/index.ts` (3)

| Line | Severity | Type            | Message                                                                                                                                  | Rule               | Status | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 2    | LOW      | MAINTAINABILITY | ['./types' imported multiple times.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QhefLi_UCHMK7g)                      | `typescript:S3863` | OPEN   | 1min   |
| 29   | LOW      | MAINTAINABILITY | ['./types' imported multiple times.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QhefLi_UCHMK7h)                      | `typescript:S3863` | OPEN   | 1min   |
| 123  | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfQ46DznnCzpqSp) | `typescript:S7503` | OPEN   | 5min   |

### `packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.test.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                                                                                                               | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 8    | LOW      | MAINTAINABILITY | [Prefer "expect(bitstring).toHaveLength(10)" over this generic assertion for better reporting; it works on any object with a numeric length property.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a6Ds_BcwpstdyS5) | `typescript:S5906` | OPEN   | 1min   |

### `packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.ts` (2)

| Line | Severity | Type        | Message                                                                                                                                  | Rule               | Status | Effort |
| ---- | -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 109  | LOW      | RELIABILITY | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSn) | `typescript:S7503` | OPEN   | 5min   |
| 113  | LOW      | RELIABILITY | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSo) | `typescript:S7503` | OPEN   | 5min   |

### `packages/w3c-credential-status/src/lib/BitstringStatusList/StatusList.test.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                                                                                | Rule               | Status    | Effort |
| ---- | -------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 8    | LOW      | MAINTAINABILITY | [Prefer "expect(statusList).toHaveLength(10)" over this generic assertion for better reporting; it works on any object with a numeric length property.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a15s_BcwpstdyS3) | `typescript:S5906` | OPEN      | 1min   |
| 119  | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a15s_BcwpstdyS4)                                                                                                                 | `typescript:S8780` | CONFIRMED | 5min   |

### `packages/w3c-credential-status/src/lib/BitstringStatusList/StatusList.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                                                     | Rule               | Status | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 51   | LOW      | MAINTAINABILITY | ['e' will use Object's default stringification format ('[object Object]') when stringified.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0PwefLi_UCHMK7X) | `typescript:S6551` | OPEN   | 5min   |

### `packages/w3c-credential-status/src/lib/BitstringStatusList/types.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                                                                | Rule               | Status | Effort |
| ---- | -------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 18   | MEDIUM   | MAINTAINABILITY | [Remove this redundant type alias and replace its occurrences with "VCBitstringCredentialSubjectType".](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0N4efLi_UCHMK7W) | `typescript:S6564` | OPEN   | 5min   |

### `packages/w3c-credential-status/src/lib/index.test.ts` (1)

| Line | Severity | Type            | Message                                                                                                                | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 178  | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a6Zs_BcwpstdyS6) | `typescript:S8780` | CONFIRMED | 5min   |

### `packages/w3c-credential-status/src/lib/index.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                                                   | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 141  | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0P7efLi_UCHMK7Z) | `typescript:S2486` | OPEN   | 1h     |

### `packages/w3c-credential-status/src/lib/utils.test.ts` (2)

| Line | Severity | Type            | Message                                                                                                                | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 179  | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a6qs_BcwpstdyS7) | `typescript:S8780` | CONFIRMED | 5min   |
| 183  | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a6qs_BcwpstdyS8) | `typescript:S8780` | CONFIRMED | 5min   |

### `packages/w3c-credential-status/src/lib/utils.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                   | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 59   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QHefLi_UCHMK7a) | `typescript:S2486` | OPEN   | 1h     |
| 247  | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QHefLi_UCHMK7d) | `typescript:S2486` | OPEN   | 1h     |

### `packages/w3c-issuer/src/did-key/parse.test.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                                                                                    | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 46   | LOW      | MAINTAINABILITY | [Prefer "expect(info.publicKey).toHaveLength(33)" over this generic assertion for better reporting; it works on any object with a numeric length property.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bAcs_BcwpstdyTC) | `typescript:S5906` | OPEN   | 1min   |
| 54   | LOW      | MAINTAINABILITY | [Prefer "expect(info.publicKey).toHaveLength(96)" over this generic assertion for better reporting; it works on any object with a numeric length property.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bAcs_BcwpstdyTD) | `typescript:S5906` | OPEN   | 1min   |

### `packages/w3c-issuer/src/did-web/index.ts` (6)

| Line | Severity | Type            | Message                                                                                                                                  | Rule               | Status | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `generateKeyPair`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k3)       | `typescript:S7763` | OPEN   | 5min   |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `issueDID`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k4)              | `typescript:S7763` | OPEN   | 5min   |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `queryDidDocument`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k5)      | `typescript:S7763` | OPEN   | 5min   |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `resolve`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k6)               | `typescript:S7763` | OPEN   | 5min   |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `resolveRepresentation`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k7) | `typescript:S7763` | OPEN   | 5min   |
| 7    | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `dereference`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B3I46f_sqY4K2k8)           | `typescript:S7763` | OPEN   | 5min   |

### `packages/w3c-issuer/src/did-web/keyPair/index.test.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                     | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 109  | MEDIUM   | MAINTAINABILITY | [Rename this test title to make it unique within the suite.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a-Js_BcwpstdyS9) | `typescript:S8754` | OPEN   | 2min   |

### `packages/w3c-issuer/src/did-web/keyPair/index.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                               | Rule               | Status    | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 1    | MEDIUM   | MAINTAINABILITY | [Prefer `node:crypto` over `crypto`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4Bz546f_sqY4K2kl)                                                  | `typescript:S7772` | OPEN      | 5min   |
| 51   | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 16 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4Bz546f_sqY4K2km) | `typescript:S3776` | CONFIRMED | 6min   |

### `packages/w3c-issuer/src/did-web/wellKnown/generate.ts` (4)

| Line | Severity | Type            | Message                                                                                                                                                               | Rule               | Status    | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 27   | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 29 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RPefLi_UCHMK7o) | `typescript:S3776` | CONFIRMED | 19min  |
| 120  | MEDIUM   | MAINTAINABILITY | [Replace this nested "if" with a more direct "else if".](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RPefLi_UCHMK7p)                               | `typescript:S6660` | OPEN      | 5min   |
| 150  | MEDIUM   | RELIABILITY     | [Prefer `Number.isNaN` over `isNaN`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZttw4V7vJ1VKB6jDCTS)                                                  | `typescript:S7773` | CONFIRMED | 2min   |
| 150  | LOW      | MAINTAINABILITY | [arrow function is equivalent to `Number`. Use `Number` directly.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZttw4V7vJ1VKB6jDCTT)                     | `typescript:S7770` | OPEN      | 5min   |

### `packages/w3c-issuer/src/did-web/wellKnown/index.test.ts` (2)

| Line | Severity | Type            | Message                                                                                                                | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 52   | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a_os_BcwpstdyTA) | `typescript:S8780` | CONFIRMED | 5min   |
| 58   | MEDIUM   | MAINTAINABILITY | [Await or return this async assertion.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a_os_BcwpstdyTB) | `typescript:S8780` | CONFIRMED | 5min   |

### `packages/w3c-issuer/src/did-web/wellKnown/query.test.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                                                            | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------ |
| 19   | LOW      | MAINTAINABILITY | [Prefer "expect(wellKnownDid).toBeNull()" over this generic assertion; dedicated matchers read better and report clearer failures.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a-9s_BcwpstdyS-) | `typescript:S5906` | OPEN   | 1min   |
| 23   | MEDIUM   | MAINTAINABILITY | [Rename this test title to make it unique within the suite.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-a-9s_BcwpstdyS_)                                                                        | `typescript:S8754` | OPEN   | 2min   |

### `packages/w3c-issuer/src/did-web/wellKnown/query.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                                                    | Rule               | Status | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 7    | MEDIUM   | MAINTAINABILITY | [`SUPPORTED_CONTENT_TYPES` should be a `Set`, and use `SUPPORTED_CONTENT_TYPES.has()` to check existence or non-existence.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B2K46f_sqY4K2kx) | `typescript:S7776` | OPEN   | 5min   |
| 48   | LOW      | RELIABILITY     | [Use `replaceAll()` with a string literal instead of this global regex.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B2K46f_sqY4K2ky)                                                    | `typescript:S7781` | OPEN   | 5min   |

### `packages/w3c-issuer/src/did-web/wellKnown/types.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                               | Rule               | Status | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 57   | MEDIUM   | MAINTAINABILITY | [Remove this redundant type alias and replace its occurrences with "MultikeyKeyPair".](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B0j46f_sqY4K2kn) | `typescript:S6564` | OPEN   | 5min   |
| 58   | MEDIUM   | MAINTAINABILITY | [Remove this redundant type alias and replace its occurrences with "MultikeyKeyPair".](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B0j46f_sqY4K2ko) | `typescript:S6564` | OPEN   | 5min   |

### `packages/w3c-issuer/src/lib/index.test.ts` (1)

| Line | Severity | Type            | Message                                                                                                                                 | Rule               | Status | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 6    | MEDIUM   | MAINTAINABILITY | [Replace these 3 tests with a single Parameterized one.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bD2s_BcwpstdyTE) | `typescript:S5976` | OPEN   | 10min  |

### `packages/w3c-issuer/src/lib/index.ts` (2)

| Line | Severity | Type            | Message                                                                                                                                                                   | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 16   | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfq46DznnCzpqSq)                                  | `typescript:S7503` | OPEN   | 5min   |
| 70   | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RaefLi_UCHMK7r) | `typescript:S2486` | OPEN   | 1h     |

### `packages/w3c-vc/src/index.ts` (12)

| Line | Severity | Type            | Message                                                                                                                                   | Rule               | Status | Effort |
| ---- | -------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 34   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `deriveCredential`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lU)       | `typescript:S7763` | OPEN   | 5min   |
| 35   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `getDocumentLoader`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lV)      | `typescript:S7763` | OPEN   | 5min   |
| 36   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isRawDocument`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lW)          | `typescript:S7763` | OPEN   | 5min   |
| 37   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isSignedDocument`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lX)       | `typescript:S7763` | OPEN   | 5min   |
| 38   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `signCredential`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lY)         | `typescript:S7763` | OPEN   | 5min   |
| 39   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `verifyCredential`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lZ)       | `typescript:S7763` | OPEN   | 5min   |
| 40   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `verifyCredentialStatus`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2la) | `typescript:S7763` | OPEN   | 5min   |
| 41   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isRawDocumentV1_1`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lb)      | `typescript:S7763` | OPEN   | 5min   |
| 42   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isRawDocumentV2_0`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lc)      | `typescript:S7763` | OPEN   | 5min   |
| 43   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isSignedDocumentV1_1`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2ld)   | `typescript:S7763` | OPEN   | 5min   |
| 44   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isSignedDocumentV2_0`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2le)   | `typescript:S7763` | OPEN   | 5min   |
| 45   | LOW      | MAINTAINABILITY | [Use `export…from` to re-export `isDerived`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B8o46f_sqY4K2lf)              | `typescript:S7763` | OPEN   | 5min   |

### `packages/w3c-vc/src/lib/helper/index.ts` (17)

| Line | Severity | Type            | Message                                                                                                                                                                                          | Rule               | Status    | Effort  |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | --------- | ------- |
| 20   | MEDIUM   | MAINTAINABILITY | [Prefer `node:crypto` over `crypto`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6C46f_sqY4K2k_)                                                                             | `typescript:S7772` | OPEN      | 5min    |
| 102  | MEDIUM   | RELIABILITY     | [Simplify this regular expression to reduce its runtime, as it has super-linear performance due to backtracking.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZ-i-bFgs_BcwpstdyTF) | `typescript:S8786` | OPEN      | 20min   |
| 102  | MEDIUM   | MAINTAINABILITY | [Simplify this regular expression to reduce its complexity from 56 to the 20 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK75)                            | `typescript:S5843` | OPEN      | 1h20min |
| 102  | MEDIUM   | MAINTAINABILITY | [Replace this alternation with a character class.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7u)                                                                | `typescript:S6035` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK70)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK71)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK72)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK73)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7v)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7w)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7x)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7y)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 102  | LOW      | MAINTAINABILITY | [Use concise character class syntax '\d' instead of '[0-9]'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK7z)                                                     | `typescript:S6353` | OPEN      | 5min    |
| 106  | LOW      | MAINTAINABILITY | [`String.raw` should be used to avoid escaping `\`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6C46f_sqY4K2lA)                                                              | `typescript:S7780` | OPEN      | 5min    |
| 170  | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 78 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0RzefLi_UCHMK76)                            | `typescript:S3776` | CONFIRMED | 1h8min  |
| 452  | LOW      | MAINTAINABILITY | [`new Error()` is too unspecific for a type check. Use `new TypeError()` instead.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6C46f_sqY4K2lD)                                | `typescript:S7786` | OPEN      | 2min    |
| 581  | MEDIUM   | MAINTAINABILITY | [Replace this nested "if" with a more direct "else if".](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6C46f_sqY4K2lF)                                                          | `typescript:S6660` | OPEN      | 5min    |

### `packages/w3c-vc/src/lib/presentation/index.ts` (6)

| Line | Severity | Type            | Message                                                                                                                                  | Rule               | Status | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 240  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSr)                       | `typescript:S9382` | OPEN   | 5min   |
| 384  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSs)                       | `typescript:S9382` | OPEN   | 5min   |
| 389  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSt)                       | `typescript:S9382` | OPEN   | 5min   |
| 814  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSu)                       | `typescript:S9382` | OPEN   | 5min   |
| 818  | LOW      | MAINTAINABILITY | [Unexpected `await` inside a loop.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSv)                       | `typescript:S9382` | OPEN   | 5min   |
| 859  | LOW      | RELIABILITY     | [Review this async function: it has no await expression.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAgD46DznnCzpqSw) | `typescript:S7503` | OPEN   | 5min   |

### `packages/w3c-vc/src/lib/w3c-vc.ts` (14)

| Line | Severity | Type            | Message                                                                                                                                                                      | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 45   | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0SxefLi_UCHMK79)                                     | `typescript:S6571` | OPEN      | 5min   |
| 59   | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lG)                                     | `typescript:S6571` | OPEN      | 5min   |
| 67   | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lH)                                     | `typescript:S6571` | OPEN      | 5min   |
| 76   | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0SxefLi_UCHMK7_)                                     | `typescript:S6571` | OPEN      | 5min   |
| 92   | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lI)                                     | `typescript:S6571` | OPEN      | 5min   |
| 102  | LOW      | MAINTAINABILITY | ['unknown' overrides all other types in this union type.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lJ)                                     | `typescript:S6571` | OPEN      | 5min   |
| 113  | LOW      | MAINTAINABILITY | [Prefer using an optional chain expression instead, as it's more concise and easier to read.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lK) | `typescript:S6582` | OPEN      | 5min   |
| 134  | LOW      | MAINTAINABILITY | [Prefer using an optional chain expression instead, as it's more concise and easier to read.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lL) | `typescript:S6582` | OPEN      | 5min   |
| 230  | MEDIUM   | MAINTAINABILITY | [Merge this branch with the identical one on line 225, or update it if it should differ.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lM)     | `typescript:S1871` | OPEN      | 10min  |
| 239  | LOW      | MAINTAINABILITY | [Handle this exception, don't catch it at all, or explain in a comment why it is ignored.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lN)    | `typescript:S2486` | OPEN      | 1h     |
| 261  | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 26 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lO)        | `typescript:S3776` | CONFIRMED | 16min  |
| 392  | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 27 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lP)        | `typescript:S3776` | CONFIRMED | 17min  |
| 457  | LOW      | MAINTAINABILITY | [Prefer using an optional chain expression instead, as it's more concise and easier to read.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0SxefLi_UCHMK8B) | `typescript:S6582` | OPEN      | 5min   |
| 504  | HIGH     | MAINTAINABILITY | [Refactor this function to reduce its Cognitive Complexity from 22 to the 15 allowed.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4B6v46f_sqY4K2lQ)        | `typescript:S3776` | CONFIRMED | 12min  |

### `packages/w3c/tsup.config.ts` (3)

| Line | Severity | Type            | Message                                                                                                                 | Rule               | Status | Effort |
| ---- | -------- | --------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 2    | LOW      | MAINTAINABILITY | [Remove this unused import of 'fs'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QTefLi_UCHMK7e)     | `typescript:S1128` | OPEN   | 1min   |
| 2    | MEDIUM   | MAINTAINABILITY | [Prefer `node:fs` over `fs`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4Bwh46f_sqY4K2ki)            | `typescript:S7772` | OPEN   | 5min   |
| 3    | LOW      | MAINTAINABILITY | [Remove this unused import of 'rimraf'.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0QTefLi_UCHMK7f) | `typescript:S1128` | OPEN   | 1min   |

### `scripts/initial_release.js` (6)

| Line | Severity | Type            | Message                                                                                                                                 | Rule               | Status | Effort |
| ---- | -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 56   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8b) | `javascript:S1125` | OPEN   | 5min   |
| 57   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8c) | `javascript:S1125` | OPEN   | 5min   |
| 58   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8d) | `javascript:S1125` | OPEN   | 5min   |
| 80   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8e) | `javascript:S1125` | OPEN   | 5min   |
| 81   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8f) | `javascript:S1125` | OPEN   | 5min   |
| 82   | LOW      | MAINTAINABILITY | [Refactor the code to avoid using this boolean literal.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0U8efLi_UCHMK8g) | `javascript:S1125` | OPEN   | 5min   |

### `scripts/setDependenciesForPublish.js` (4)

| Line | Severity | Type            | Message                                                                                                                                                                                                                                              | Rule               | Status    | Effort |
| ---- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------ |
| 1    | MEDIUM   | MAINTAINABILITY | [Prefer `node:fs` over `fs`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CDp46f_sqY4K2l3)                                                                                                                                         | `javascript:S7772` | OPEN      | 5min   |
| 4    | LOW      | MAINTAINABILITY | [The async function should be named.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CDp46f_sqY4K2l4)                                                                                                                                 | `javascript:S7726` | OPEN      | 5min   |
| 25   | LOW      | MAINTAINABILITY | [Remove this "return" that does not affect the flow of execution.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UmefLi_UCHMK8Z)                                                                                                    | `javascript:S3626` | OPEN      | 1min   |
| 32   | MEDIUM   | RELIABILITY     | [Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAhL46DznnCzpqS9) | `javascript:S9383` | CONFIRMED | 5min   |

### `scripts/updateDependenciesToPublishedVersion.js` (3)

| Line | Severity | Type            | Message                                                                                                                                           | Rule               | Status | Effort |
| ---- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------ |
| 1    | MEDIUM   | MAINTAINABILITY | [Prefer `node:fs` over `fs`.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CD346f_sqY4K2l6)                                      | `javascript:S7772` | OPEN   | 5min   |
| 3    | LOW      | MAINTAINABILITY | [The function should be named.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZpx4CD346f_sqY4K2l7)                                    | `javascript:S7726` | OPEN   | 5min   |
| 25   | LOW      | MAINTAINABILITY | [Remove this "return" that does not affect the flow of execution.](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AZi7a0UxefLi_UCHMK8a) | `javascript:S3626` | OPEN   | 1min   |
