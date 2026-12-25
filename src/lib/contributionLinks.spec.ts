import { describe, expect, it } from 'vitest'
import { splitContributionLinks } from '@/lib/contributionLinks'

describe('splitContributionLinks', () => {
  it('lifts trailing link lines out of the prose and names their kind', () => {
    expect(
      splitContributionLinks(
        [
          'Paragraf satu.',
          '',
          'Paragraf dua.',
          '',
          'https://github.com/a/b/tree/main/qr-share',
          'https://github.com/a/b/pull/987',
          'https://github.com/a/b/pulls?q=is%3Apr+author%3Ame',
          'https://gitlab.freedesktop.org/a/b/-/issues/621#note_3729350',
          'Rilis: https://github.com/a/b/releases/tag/v2.1.0',
          'https://example.com/post',
        ].join('\n'),
      ),
    ).toEqual({
      prose: 'Paragraf satu.\n\nParagraf dua.',
      links: [
        { href: 'https://github.com/a/b/tree/main/qr-share', kind: 'code' },
        { href: 'https://github.com/a/b/pull/987', kind: 'pull' },
        { href: 'https://github.com/a/b/pulls?q=is%3Apr+author%3Ame', kind: 'pulls' },
        { href: 'https://gitlab.freedesktop.org/a/b/-/issues/621#note_3729350', kind: 'issue' },
        { href: 'https://github.com/a/b/releases/tag/v2.1.0', kind: 'release' },
        { href: 'https://example.com/post', kind: 'other' },
      ],
    })
  })

  it('leaves a URL inside a sentence in place', () => {
    const description = 'Rilis di https://github.com/a/b/releases/tag/v2.1.0 ya'
    expect(splitContributionLinks(description)).toEqual({ prose: description, links: [] })
  })
})
