import { describe, expect, it } from 'vitest';
import { getDomain } from '.';

describe('index', () => {
  describe('getDomain', () => {
    it.each([
      ['strip protocol', 'https://example.com/', 'example.com'],
      [
        'strip protocol and query',
        'https://example.com/part/index?id=123',
        'example.com/part/index',
      ],
      [
        'strip protocol, hash and query',
        'https://example.com/part/index?id=123#1',
        'example.com/part/index',
      ],
    ])('should return domain name, %s', (_, domain, expected) => {
      expect(getDomain(domain)).toBe(expected);
    });
  });
});
