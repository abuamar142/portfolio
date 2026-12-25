/**
 * RFC 4122 version 4 UUID. `crypto.randomUUID` needs a secure context, so over
 * plain http the same shape is built from `crypto.getRandomValues`.
 */
export function uuidV4(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  // version 4
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  // variant 10xx
  bytes[8] = (bytes[8]! & 0x3f) | 0x80

  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/** `count` UUIDs, clamped to 1..1000. */
export function uuidBatch(count: number): string[] {
  const safe = Math.min(Math.max(Math.floor(count) || 1, 1), 1000)
  return Array.from({ length: safe }, uuidV4)
}
