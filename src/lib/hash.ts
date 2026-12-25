export type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'

export const HASH_ALGORITHMS: HashAlgorithm[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']

interface HashResult {
  algorithm: HashAlgorithm
  hex: string
}

async function digest(algorithm: HashAlgorithm, data: BufferSource): Promise<HashResult> {
  const bytes = new Uint8Array(await crypto.subtle.digest(algorithm, data))
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return { algorithm, hex }
}

/** Hash text as UTF-8 bytes. */
export function hashText(text: string, algorithm: HashAlgorithm): Promise<HashResult> {
  return digest(algorithm, new TextEncoder().encode(text))
}

export async function hashFile(file: Blob, algorithm: HashAlgorithm): Promise<HashResult> {
  return digest(algorithm, await file.arrayBuffer())
}

/** `crypto.subtle` needs a secure context. */
export function hasWebCrypto(): boolean {
  return typeof crypto !== 'undefined' && typeof crypto.subtle?.digest === 'function'
}
