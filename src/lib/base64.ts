/**
 * Base64 for text and files. `btoa` accepts only Latin-1 and throws on an
 * emoji, so text goes through `TextEncoder`/`TextDecoder`; `atob` does not say
 * what is wrong with its input, so the decoder checks that itself.
 */

export type Base64Variant = 'standard' | 'url'

type Base64Result = { ok: true; value: string } | { ok: false; error: string }

type Base64BytesResult = { ok: true; bytes: Uint8Array } | { ok: false; error: string }

function bytesToBase64(bytes: Uint8Array, variant: Base64Variant): string {
  // Chunked: `String.fromCharCode(...bytes)` blows the call stack past ~100k
  // arguments, which a 200 KB paste reaches easily.
  let binary = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  const base64 = btoa(binary)
  if (variant === 'standard') return base64
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Only line wrapping is ignorable; a space inside the payload is an error. */
function unwrap(input: string): string {
  return input.replace(/[\r\n\t]+/g, '').trim()
}

/** Decode standard or url-safe base64, padded or not, into raw bytes. */
export function base64ToBytes(input: string): Base64BytesResult {
  const text = unwrap(input).replace(/-/g, '+').replace(/_/g, '/').replace(/={1,2}$/, '')

  if (text.includes('=')) {
    return { ok: false, error: 'Padding "=" may only appear at the end' }
  }
  // Before the length check: a stray "*" breaks both, and the character is
  // the fact the user can act on.
  const invalid = /[^A-Za-z0-9+/]/u.exec(text)
  if (invalid) {
    return { ok: false, error: `Invalid base64 character "${invalid[0]}"` }
  }
  if (text.length % 4 === 1) {
    return { ok: false, error: 'This cannot be base64: the length is impossible' }
  }

  // atob accepts missing padding.
  return { ok: true, bytes: Uint8Array.from(atob(text), (char) => char.charCodeAt(0)) }
}

/** Encode UTF-8 text. `url` emits the unpadded base64url alphabet. */
export function encodeBase64(text: string, variant: Base64Variant = 'standard'): string {
  return bytesToBase64(new TextEncoder().encode(text), variant)
}

/** Decode to UTF-8 text. Never throws; bad input comes back as `{ ok: false }`. */
export function decodeBase64(input: string): Base64Result {
  const result = base64ToBytes(input)
  if (!result.ok) return result
  try {
    // `fatal` reports binary data as an error instead of showing U+FFFD.
    return { ok: true, value: new TextDecoder('utf-8', { fatal: true }).decode(result.bytes) }
  } catch {
    return { ok: false, error: 'The bytes are not valid UTF-8 text. This is binary data' }
  }
}

export async function fileToBase64(
  file: Blob,
  variant: Base64Variant = 'standard',
): Promise<string> {
  return bytesToBase64(new Uint8Array(await file.arrayBuffer()), variant)
}

/** Largest byte length `input` could decode to, for the size readout. */
export function base64ByteLength(input: string): number {
  const text = unwrap(input).replace(/=+$/, '')
  if (text.length % 4 === 1) return 0
  return Math.floor((text.length * 3) / 4)
}
