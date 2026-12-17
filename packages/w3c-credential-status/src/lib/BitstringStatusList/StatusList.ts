/*!
 * Copyright (c) 2024 Digital Bazaar, Inc. All rights reserved.
 * Implementing @digitalbazaar/vc-bitstring-status-list
 */
import { Bitstring } from './Bitstring';
import { BitstringStatusListOption, VCCredentialStatusType } from './types';

export class StatusList {
  bitstring: Bitstring;
  length: number;

  constructor({ length, buffer }: BitstringStatusListOption) {
    this.bitstring = new Bitstring({ length, buffer });
    this.length = this.bitstring.length;
  }

  setStatus(index: number, status: boolean): void {
    if (typeof status !== 'boolean') {
      throw new TypeError('"status" must be a boolean.');
    }
    return this.bitstring.set(index, status);
  }

  getStatus(index: number): boolean {
    return this.bitstring.get(index);
  }

  /**
   * Encodes the status list as an `encodedList` value in the format the credential type requires.
   * - BitstringStatusListCredential (default): multibase base64url, prefixed with 'u'
   *   (Bitstring Status List v1.0 §2.2).
   * - StatusList2021Credential: base64url without a prefix (Status List 2021 §2.2).
   * @param {VCCredentialStatusType} type - The type of the credential status VC.
   * @returns {Promise<string>} The encoded list.
   */
  async encode(type: VCCredentialStatusType = 'BitstringStatusListCredential'): Promise<string> {
    const encodedBits = await this.bitstring.encodeBits();
    return type === 'StatusList2021Credential' ? encodedBits : `u${encodedBits}`;
  }

  static async decode({ encodedList }: { encodedList: string }): Promise<StatusList> {
    try {
      const buffer = await Bitstring.decodeBits({
        encoded: encodedList,
      });
      return new StatusList({ buffer });
    } catch (e: unknown) {
      if (e instanceof Error) {
        throw e;
      }
      const reason = typeof e === 'string' ? e : JSON.stringify(e);
      throw new Error(`Could not decode encoded status list; reason: ${reason}`, { cause: e });
    }
  }
}
