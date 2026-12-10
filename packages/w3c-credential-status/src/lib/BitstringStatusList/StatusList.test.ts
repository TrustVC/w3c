import { describe, expect, it } from 'vitest';
import { StatusList } from './StatusList';

describe('StatusList', () => {
  it('should work', async () => {
    const statusList = new StatusList({ length: 10 });
    expect(statusList.getStatus(1)).toEqual(false);
    expect(statusList).toHaveLength(10);
  });

  it('should only take length or buffer', () => {
    expect(
      () => new StatusList({ length: 10, buffer: Buffer.from('H4sIAAAAAAAAA3NgAAD6XaCxAgAAAA') }),
    ).toThrowErrorMatchingInlineSnapshot(
      `[Error: Only one of "length" or "buffer" must be given.]`,
    );
  });

  it('should encode', async () => {
    const statusList = new StatusList({ length: 10 });
    statusList.setStatus(1, true);
    expect(await statusList.encode()).toEqual('uH4sIAAAAAAAAA3NgAAD6XaCxAgAAAA');
  });

  it('should encode a StatusList2021 list without the multibase prefix', async () => {
    const statusList = new StatusList({ length: 10 });
    statusList.setStatus(1, true);
    expect(await statusList.encode('StatusList2021Credential')).toEqual(
      'H4sIAAAAAAAAA3NgAAD6XaCxAgAAAA',
    );
  });

  it.each([
    // W3C Bitstring Status List v1.0 — §2.2 BitstringStatusListCredential, Example 3
    // https://www.w3.org/TR/vc-bitstring-status-list/
    [
      'BitstringStatusListCredential',
      'uH4sIAAAAAAAAA-3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAIC3AYbSVKsAQAAA',
    ],
    // W3C CCG Status List 2021 Final Report — §2.2 StatusList2021Credential, Example 2
    // https://www.w3.org/community/reports/credentials/CG-FINAL-vc-status-list-2021-20230102/
    [
      'StatusList2021Credential',
      'H4sIAAAAAAAAA-3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAIC3AYbSVKsAQAAA',
    ],
  ] as const)(
    'should encode an empty 131072-entry %s list exactly as its spec example',
    async (type, expected) => {
      const statusList = new StatusList({ length: 131072 });
      expect(await statusList.encode(type)).toEqual(expected);
    },
  );

  it.each([
    ['BitstringStatusListCredential', 'uH4sI'],
    ['StatusList2021Credential', 'H4sI'],
  ] as const)('should round-trip a 131072-entry %s list', async (type, expectedStart) => {
    const statusList = new StatusList({ length: 131072 });
    statusList.setStatus(42, true);
    statusList.setStatus(131071, true);

    const encodedList = await statusList.encode(type);
    expect(encodedList.startsWith(expectedStart)).toBe(true);

    const decoded = await StatusList.decode({ encodedList });
    expect(decoded).toHaveLength(131072);
    expect(decoded.getStatus(41)).toBe(false);
    expect(decoded.getStatus(42)).toBe(true);
    expect(decoded.getStatus(131070)).toBe(false);
    expect(decoded.getStatus(131071)).toBe(true);
  });

  it('should decode', async () => {
    const statusList = await StatusList.decode({ encodedList: 'H4sIAAAAAAAAA3NgAAD6XaCxAgAAAA' });
    expect(statusList.getStatus(1)).toEqual(true);
  });

  it('should decode the W3C Bitstring Status List v1.0 example encodedList (multibase u-prefixed)', async () => {
    // https://www.w3.org/TR/vc-bitstring-status-list/ — §2.2 BitstringStatusListCredential, Example 3
    const statusList = await StatusList.decode({
      encodedList: 'uH4sIAAAAAAAAA-3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAIC3AYbSVKsAQAAA',
    });
    expect(statusList).toHaveLength(131072);
    expect(statusList.getStatus(0)).toEqual(false);
    expect(statusList.getStatus(131071)).toEqual(false);
  });

  it('should encode and decode', async () => {
    const statusList = new StatusList({ length: 10 });
    expect(statusList.getStatus(1)).toEqual(false);
    statusList.setStatus(1, true);
    expect(statusList.getStatus(1)).toEqual(true);

    const encoded = await statusList.encode();
    const decoded = await StatusList.decode({ encodedList: encoded });
    expect(decoded.getStatus(1)).toEqual(true);
  });

  it('should throw on invalid status', () => {
    const statusList = new StatusList({ length: 10 });
    expect(() => statusList.setStatus(1, 'true' as any)).toThrowErrorMatchingInlineSnapshot(
      `[TypeError: "status" must be a boolean.]`,
    );
  });

  it('should throw on invalid index', () => {
    const statusList = new StatusList({ length: 10 });
    expect(() => statusList.getStatus(11)).toThrowErrorMatchingInlineSnapshot(
      `[Error: Position "11" is out of range "0-9".]`,
    );
    expect(() => statusList.setStatus(11, true)).toThrowErrorMatchingInlineSnapshot(
      `[Error: Position "11" is out of range "0-9".]`,
    );
  });

  it('should throw on invalid encodedList', async () => {
    await expect(
      StatusList.decode({ encodedList: 'invalid' }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: Could not decode encoded status list; reason: incorrect header check]`,
    );
  });
});
