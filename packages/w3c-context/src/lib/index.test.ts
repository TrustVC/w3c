import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import * as jsonld from 'jsonld';
import { join } from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BITSTRING_STATUS_LIST_V1_URL,
  contexts,
  DATA_INTEGRITY_V2_URL,
  getDocumentLoader,
  MULTIKEY_V1_URL,
  RENDER_CONTEXT_V2_URL,
  VC_V2_URL,
} from './index';

// SHA-256 digests that W3C specifications publish for these contexts. The bundled files must stay
// byte-for-byte copies of W3C's, so don't reformat them or add a trailing newline.
const SPEC_PINNED_CONTEXTS = [
  {
    url: VC_V2_URL,
    file: 'credentials-v2.json',
    sha256: '59955ced6697d61e03f2b2556febe5308ab16842846f5b586d7f1f7adec92734',
    spec: 'https://www.w3.org/TR/vc-data-model-2.0/',
  },
  {
    url: BITSTRING_STATUS_LIST_V1_URL,
    file: 'credentials-status-v1.json',
    sha256: 'fda5add353231e6a6884a46b12e6c75464281900cb348284d9c360f62381d9f7',
    spec: 'https://www.w3.org/TR/vc-bitstring-status-list/',
  },
  {
    url: DATA_INTEGRITY_V2_URL,
    file: 'data-integrity-v2.json',
    sha256: '67f21e6e33a6c14e5ccfd2fc7865f7474fb71a04af7e94136cb399dfac8ae8f4',
    spec: 'https://www.w3.org/TR/vc-data-integrity/',
  },
  {
    url: MULTIKEY_V1_URL,
    file: 'multikey-v1.json',
    sha256: 'ba2c182de2d92f7e47184bcca8fcf0beaee6d3986c527bf664c195bbc7c58597',
    spec: 'https://www.w3.org/TR/vc-data-integrity/',
  },
];

describe('W3C contexts with spec-published hashes', () => {
  it.each(SPEC_PINNED_CONTEXTS)('bundles $url byte for byte ($spec)', ({ url, file, sha256 }) => {
    const bytes = readFileSync(join(__dirname, '../context', file));

    expect(createHash('sha256').update(bytes).digest('hex')).toBe(sha256);
    expect(contexts[url]).toEqual(JSON.parse(bytes.toString('utf8')));
  });
});

describe('bitstring status list context', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serves credentials/status/v1 from the bundled copy without fetching it', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const loader = await getDocumentLoader();
    const result = await loader(BITSTRING_STATUS_LIST_V1_URL);
    const context = (result.document as { '@context': Record<string, unknown> })['@context'];

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.documentUrl).toBe(BITSTRING_STATUS_LIST_V1_URL);
    expect(context.BitstringStatusListEntry).toBeDefined();
  });

  // https://github.com/TrustVC/w3c/issues/115
  it('expands a document that uses both credentials/v2 and credentials/status/v1', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const documentLoader = await getDocumentLoader();

    const expanded = await jsonld.expand(
      {
        '@context': [VC_V2_URL, BITSTRING_STATUS_LIST_V1_URL],
        type: ['VerifiableCredential', 'BitstringStatusListCredential'],
        issuer: 'did:example:issuer',
        credentialSubject: {
          id: 'https://example.com/status/1#list',
          type: 'BitstringStatusList',
          statusPurpose: 'revocation',
          encodedList: 'uH4sIAAAAAAAAA-3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAIC3AYbSVKsAQAAA',
        },
      },
      { documentLoader, safe: true },
    );

    expect(expanded).toHaveLength(1);
  });
});

describe('render method contexts', () => {
  it('serves render-method-context-v2 with INLINE_HTML_TEMPLATE from the bundled copy', async () => {
    const loader = await getDocumentLoader();
    const result = await loader(RENDER_CONTEXT_V2_URL);
    const context = (
      result.document as {
        '@context': {
          EMBEDDED_RENDERER: unknown;
          INLINE_HTML_TEMPLATE: { '@context': { template: unknown } };
        };
      }
    )['@context'];

    expect(context.EMBEDDED_RENDERER).toBeDefined();
    // `template` only ever holds the gzipped base64url string, so it's a plain string term and
    // is signed as a literal. An uncompressed object there fails JSON-LD safe mode, by design.
    expect(context.INLINE_HTML_TEMPLATE['@context'].template).toBe(
      'https://example.org/terms#template',
    );
  });
});
