# Sonar: skipped issues (need input)

Project `TrustVC_w3c` · 4 issues · rule `typescript:S7503`: _Async functions should use async features_

These were not fixed because every fix option involves an API decision. Full tracking: [sonar-issues-resolution.md](sonar-issues-resolution.md).

**How to find an issue in SonarCloud:**

- **Fastest:** click the **Issue key** link. It opens the project's Issues page with that exact issue selected (`…/project/issues?id=TrustVC_w3c&open=<key>`).
- **Manually:** Issues tab → filter **Rule** (for example `S9382`) → filter **File** (the path below) → look for the **exact message** at the given line.
- Line numbers are from the scan of `main`, so they may have shifted in your working tree.

## Issues

| #   | Issue key                                                                                               | File                                                                      | Line | Sonar message (exact)                                   | Rule               | Severity          | Function                     |
| --- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---- | ------------------------------------------------------- | ------------------ | ----------------- | ---------------------------- |
| 1   | [`AaFhPAfQ46DznnCzpqSp`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfQ46DznnCzpqSp) | `packages/w3c-context/src/lib/index.ts`                                   | 123  | Review this async function: it has no await expression. | `typescript:S7503` | LOW · RELIABILITY | `getDocumentLoader()`        |
| 2   | [`AaFhPAdc46DznnCzpqSn`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSn) | `packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.ts` | 109  | Review this async function: it has no await expression. | `typescript:S7503` | LOW · RELIABILITY | `Bitstring#compressBits()`   |
| 3   | [`AaFhPAdc46DznnCzpqSo`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSo) | `packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.ts` | 113  | Review this async function: it has no await expression. | `typescript:S7503` | LOW · RELIABILITY | `Bitstring.uncompressBits()` |
| 4   | [`AaFhPAfq46DznnCzpqSq`](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfq46DznnCzpqSq) | `packages/w3c-issuer/src/lib/index.ts`                                    | 16   | Review this async function: it has no await expression. | `typescript:S7503` | LOW · RELIABILITY | `parseMultibase()`           |

## Exact SonarCloud issue text

Each block shows the issue as it appears in SonarCloud's issue list. Search for the message, rule or key to find it.

### 1. `getDocumentLoader()`

```text
Review this async function: it has no await expression.

Rule:      typescript:S7503 · Async functions should use async features
Location:  packages/w3c-context/src/lib/index.ts:123
Severity:  Reliability · Low
Status:    Open
Effort:    5min
Issue key: AaFhPAfQ46DznnCzpqSp
```

[Open in SonarCloud](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfQ46DznnCzpqSp)

### 2. `Bitstring#compressBits()`

```text
Review this async function: it has no await expression.

Rule:      typescript:S7503 · Async functions should use async features
Location:  packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.ts:109
Severity:  Reliability · Low
Status:    Open
Effort:    5min
Issue key: AaFhPAdc46DznnCzpqSn
```

[Open in SonarCloud](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSn)

### 3. `Bitstring.uncompressBits()`

```text
Review this async function: it has no await expression.

Rule:      typescript:S7503 · Async functions should use async features
Location:  packages/w3c-credential-status/src/lib/BitstringStatusList/Bitstring.ts:113
Severity:  Reliability · Low
Status:    Open
Effort:    5min
Issue key: AaFhPAdc46DznnCzpqSo
```

[Open in SonarCloud](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAdc46DznnCzpqSo)

### 4. `parseMultibase()`

```text
Review this async function: it has no await expression.

Rule:      typescript:S7503 · Async functions should use async features
Location:  packages/w3c-issuer/src/lib/index.ts:16
Severity:  Reliability · Low
Status:    Open
Effort:    5min
Issue key: AaFhPAfq46DznnCzpqSq
```

[Open in SonarCloud](https://sonarcloud.io/project/issues?id=TrustVC_w3c&open=AaFhPAfq46DznnCzpqSq)

## Why they were skipped

All four are **exported, published APIs** whose signatures return `Promise<…>`, but whose bodies contain no `await`:

| Function                     | Package                          | Body                                              | Can throw synchronously?     |
| ---------------------------- | -------------------------------- | ------------------------------------------------- | ---------------------------- |
| `getDocumentLoader()`        | `@trustvc/w3c-context`           | builds a cached loader map and returns a function | no                           |
| `Bitstring#compressBits()`   | `@trustvc/w3c-credential-status` | `gzip(this.bits)` (pako, synchronous)             | no                           |
| `Bitstring.uncompressBits()` | `@trustvc/w3c-credential-status` | assert input, `ungzip(compressed)`                | **yes** (bad input)          |
| `parseMultibase()`           | `@trustvc/w3c-issuer`            | look up multibase decoder, decode                 | **yes** (unsupported prefix) |

Simply deleting `async`:

- **Breaks consumers that use `.then()` / `.catch()`** on the result, and changes the published `.d.ts` return type (`Promise<T>` → `T`).
- For the two that can throw, turns a **rejected promise into a synchronous throw**, which escapes `.catch()` handlers.
- Has no effect on code inside this repo — every internal call site uses `await`, which works either way.

`compressBits` / `uncompressBits` are async because they mirror the upstream `@digitalbazaar/bitstring` API they implement.

## Options

| Option                                                                                                                                                                                                | Code change         | Breaking?                    | Clears Sonar?  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------------------------- | -------------- |
| **A. Accept in SonarCloud** _(recommended)_: mark as "Accepted" with the reason above; optionally add a `@todo` in the JSDoc to make them sync in the next major                                      | none / comment only | no                           | yes (accepted) |
| **B. Drop `async`, keep the Promise**: e.g. `return Promise.resolve(gzip(this.bits))`; the two throwing functions also need a `try`/`catch` returning `Promise.reject(e)` to keep rejection semantics | small, noisier      | no                           | yes            |
| **C. Make them synchronous**: change signatures to return `T`                                                                                                                                         | small               | **yes**, needs a 3.0.0 major | yes            |

## Decision

- [ ] A: accept in SonarCloud
- [ ] B: `Promise.resolve` / `Promise.reject` wrappers
- [ ] C: synchronous in next major
