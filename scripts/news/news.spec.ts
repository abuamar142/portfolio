import { describe, expect, it } from 'vitest'
import { problems } from './check'
import { parseFeed, readableText } from './feed'

const since = new Date('2026-12-24T00:00:00Z')

describe('parseFeed', () => {
  it('reads RSS, with the whole article when the feed has it', () => {
    const [entry, ...rest] = parseFeed(
      `<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
        <item><title>A &amp; B</title><link>https://a.example/1?id=2&amp;utm_source=rss</link>
          <pubDate>Fri, 25 Dec 2026 12:23:34 +0530</pubDate>
          <description>teaser</description>
          <content:encoded><![CDATA[<p>One.</p><p>Two <b>three</b></p><script>x</script>]]></content:encoded></item>
        <item><title>No date</title><link>https://a.example/2</link></item>
        <item><title>Local</title><link>http://127.0.0.1/</link><pubDate>Fri, 25 Dec 2026 00:00:00 GMT</pubDate></item>
        <item><title>Old</title><link>https://a.example/3</link><pubDate>Wed, 23 Dec 2026 00:00:00 GMT</pubDate></item>
      </channel></rss>`,
      'Contoh',
      since,
    )
    expect(rest).toEqual([])
    expect(entry).toEqual({
      source: 'Contoh',
      title: 'A & B',
      url: 'https://a.example/1?id=2',
      published: new Date('2026-12-25T06:53:34Z'),
      text: 'One. Two three',
    })
  })

  it('reads Atom and takes the link to the page, not to the feed', () => {
    const [entry] = parseFeed(
      `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>T</title>
        <link rel="self" href="https://a.example/feed"/><link href="https://a.example/post"/>
        <updated>2026-12-24T19:00:00.000Z</updated><summary>isi</summary></entry></feed>`,
      'Contoh',
      since,
    )
    expect(entry).toMatchObject({ url: 'https://a.example/post', text: 'isi' })
  })
})

it('reads the article of a page, not what surrounds it', () => {
  const page = '<nav>Menu</nav><article><h1>Judul</h1><p>Isi</p></article><footer>Kaki</footer>'
  expect(readableText(page)).toBe('Judul Isi')
})

describe('problems', () => {
  const item = {
    title: 'Node.js 26.15.1 menambal celah kritis',
    summary:
      'Tim Node.js merilis versi 26.15.1 untuk menutup celah di JSON.parse. Sekitar 10.000 paket ikut diuji dan 1,5 persen terdampak.',
    why: 'Kalau servermu memakai Node.js 26, perbarui lalu jalankan ulang semua prosesnya.',
  }
  const article = 'Node.js 26.15.1 fixes JSON.parse. We tested 10,000 packages; 1.5% were affected.'

  it('accepts numbers of the article in Indonesian notation', () => {
    expect(problems(item, article)).toEqual([])
  })

  it('reports a number that the article does not contain', () => {
    const [problem] = problems({ ...item, why: `${item.why} Ada 42 korban.` }, article)
    expect(problem).toContain('42')
  })

  it('refuses links and markup, which an article could have asked for', () => {
    for (const extra of ['https://jahat.example', '[klik](x)', '<img src=x>', 'a — b']) {
      expect(problems({ ...item, why: `${item.why} ${extra}` }, article)).toHaveLength(1)
    }
  })
})
