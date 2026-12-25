import { describe, expect, it } from 'vitest'
import { hashFile, hashText } from '@/lib/hash'

/** Pinned against the published NIST vectors. */
describe('hashText', () => {
  it('matches the empty-string vectors', async () => {
    expect((await hashText('', 'SHA-1')).hex).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709')
    expect((await hashText('', 'SHA-256')).hex).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    )
  })

  it('matches the "abc" vectors', async () => {
    expect((await hashText('abc', 'SHA-1')).hex).toBe('a9993e364706816aba3e25717850c26c9cd0d89d')
    expect((await hashText('abc', 'SHA-256')).hex).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
    expect((await hashText('abc', 'SHA-384')).hex).toBe(
      'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
    )
    expect((await hashText('abc', 'SHA-512')).hex).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    )
  })

  it('hashes UTF-8 bytes, not UTF-16 code units', async () => {
    // "é" is two bytes in UTF-8, so this is not the same digest as "e".
    const accented = await hashText('café', 'SHA-256')
    const bytes = new Blob([new Uint8Array([0x63, 0x61, 0x66, 0xc3, 0xa9])])
    expect(accented).toEqual(await hashFile(bytes, 'SHA-256'))
  })
})

describe('hashFile', () => {
  it('hashes a blob byte-for-byte', async () => {
    const blob = new Blob([new Uint8Array([0x61, 0x62, 0x63])])
    expect(await hashFile(blob, 'SHA-256')).toEqual({
      algorithm: 'SHA-256',
      hex: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    })
  })

  it('hashes binary bytes that are not valid text', async () => {
    const blob = new Blob([new Uint8Array([0x00, 0xff, 0xfe])])
    expect((await hashFile(blob, 'SHA-1')).hex).toMatch(/^[0-9a-f]{40}$/)
  })
})
