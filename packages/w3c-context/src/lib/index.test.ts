import * as jsonld from 'jsonld';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BITSTRING_STATUS_LIST_V1_URL,
  getDocumentLoader,
  RENDER_CONTEXT_V2_URL,
  VC_V2_URL,
} from './index';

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
