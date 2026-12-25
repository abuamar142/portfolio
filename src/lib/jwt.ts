/**
 * JWT decoding, never verification: the signature is not checked and `alg` is
 * not honoured. The page says so next to the output.
 */

import { base64ToBytes } from './base64'

type JwtSegmentName = 'header' | 'payload'

type JsonObject = Record<string, unknown>

type JwtError = { ok: false; error: string; segment?: JwtSegmentName }

export interface DecodedJwt {
  ok: true
  header: JsonObject
  claims: JsonObject
  /** Raw base64url; `null` for an unsigned token. */
  signature: string | null
  expiry: JwtExpiry
}

interface JwtExpiry {
  state: 'none' | 'valid' | 'expired' | 'not-yet-valid'
  /** In English, like the decoder errors: a fact, not UI copy. */
  detail: string
}

function decodeSegment(
  segment: string,
  name: JwtSegmentName,
): { ok: true; json: JsonObject } | JwtError {
  const fail = (error: string): JwtError => ({ ok: false, error, segment: name })

  if (!segment) return fail(`The ${name} segment is empty`)
  const decoded = base64ToBytes(segment)
  if (!decoded.ok) return fail(`The ${name} is not valid base64url: ${decoded.error}`)
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(decoded.bytes)
  } catch {
    return fail(`The ${name} is not valid UTF-8 text`)
  }
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return fail(`The ${name} is not JSON`)
  }
  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    return fail(`The ${name} is not a JSON object`)
  }
  return { ok: true, json: json as JsonObject }
}

/** Never throws: a malformed token comes back as `{ ok: false }`. */
export function decodeJwt(token: string, now: Date = new Date()): DecodedJwt | JwtError {
  const trimmed = token.trim().replace(/^Bearer\s+/i, '')
  if (!trimmed) return { ok: false, error: 'Paste a JWT first' }

  const parts = trimmed.split('.')
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `A JWT has 3 dot-separated segments; this has ${parts.length}`,
    }
  }

  const [headerSegment, payloadSegment, signature] = parts as [string, string, string]

  const header = decodeSegment(headerSegment, 'header')
  if (!header.ok) return header
  const payload = decodeSegment(payloadSegment, 'payload')
  if (!payload.ok) return payload

  return {
    ok: true,
    header: header.json,
    claims: payload.json,
    signature: signature || null,
    expiry: judgeExpiry(payload.json, now),
  }
}

/** `null` for a number no Date can hold, e.g. microseconds put in `exp`. */
export function isoFromSeconds(seconds: number): string | null {
  const date = new Date(seconds * 1000)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** `exp` and `nbf` are seconds since the epoch. */
export function judgeExpiry(claims: JsonObject, now: Date): JwtExpiry {
  const nowSec = Math.floor(now.getTime() / 1000)
  const exp = typeof claims.exp === 'number' ? claims.exp : undefined
  const nbf = typeof claims.nbf === 'number' ? claims.nbf : undefined

  if (nbf !== undefined && nbf > nowSec) {
    return {
      state: 'not-yet-valid',
      detail: `Not valid before ${isoFromSeconds(nbf) ?? nbf} (${nbf - nowSec}s from now)`,
    }
  }

  if (exp === undefined) {
    return nbf !== undefined
      ? { state: 'valid', detail: 'Valid (nbf is in the past, no exp claim)' }
      : { state: 'none', detail: 'No exp claim. This token does not expire' }
  }

  const at = isoFromSeconds(exp) ?? exp
  const remaining = exp - nowSec
  return remaining > 0
    ? { state: 'valid', detail: `Valid until ${at} (${remaining}s left)` }
    : { state: 'expired', detail: `Expired ${at} (${-remaining}s ago)` }
}

/** Pretty JSON for display; keys keep their source order. */
export function prettyJson(value: unknown): string {
  return JSON.stringify(value, null, 2)
}
