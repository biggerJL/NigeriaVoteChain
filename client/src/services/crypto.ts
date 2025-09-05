/**
 * Cryptographic utilities for the e-voting system
 */

export class CryptoService {
  /**
   * Generate SHA-256 hash
   */
  static async generateHash(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Generate cryptographic receipt for vote
   */
  static async generateVoteReceipt(electionId: number, candidateId: number, voterId: number): Promise<string> {
    const timestamp = Date.now();
    const data = `${electionId}-${candidateId}-${voterId}-${timestamp}`;
    return await this.generateHash(data);
  }

  /**
   * Generate simulated blockchain transaction ID
   */
  static async generateBlockchainTxId(voteHash: string): Promise<string> {
    const randomData = voteHash + Math.random().toString();
    const hash = await this.generateHash(randomData);
    return `0x${hash.substring(0, 16)}`;
  }

  /**
   * Verify vote hash format
   */
  static isValidVoteHash(hash: string): boolean {
    return /^[a-f0-9]{64}$/i.test(hash);
  }

  /**
   * Verify blockchain transaction ID format
   */
  static isValidBlockchainTxId(txId: string): boolean {
    return /^0x[a-f0-9]{16}$/i.test(txId);
  }

  /**
   * Generate secure random ID
   */
  static generateSecureId(length: number = 32): string {
    const array = new Uint8Array(length / 2);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
}
