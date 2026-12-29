// Holt Backend-Inhalt, Videos und Follower-Zahlen und schreibt index.html. Aufruf: node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert'
import './page.js'
const { html, api, key, short, esc } = globalThis.VL

const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const parseCount = s => {
  const m = /^([\d.,]+)\s*(thousand|million|K|M)?/i.exec(s ?? '')
  return m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * ({ t: 1e3, k: 1e3, m: 1e6 }[m[2]?.[0].toLowerCase()] ?? 1)) : null
}
const parseFeed = xml => xml.split('<entry>').slice(1).map(e => ({
  id: /<yt:videoId>([\w-]{11})</.exec(e)[1],
  title: unesc(/<title>(.*?)<\/title>/s.exec(e)[1]).trim(),
  short: e.includes('/shorts/'),
}))
assert.deepEqual(['34.1 thousand', '45', '1,533', '1.2M'].map(parseCount), [34100, 45, 1533, 1200000])
assert.deepEqual([999, 1000, 34199, 1250000].map(short), ['999', '1.0K', '34.1K', '1.2M'])
// Eingaben aus dem Backend dürfen nie als Code auf der Seite landen
const bad = html({ layout: 'd6', first: '<img onerror=x>', last: '', links: [{ on: true, name: 'x', url: 'javascript:alert(1)' }] }, {})
assert(!bad.includes('<img onerror') && !bad.includes('javascript:'))

const get = async (url, type = 'text', headers = {}) => {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en', cookie: 'SOCS=CAI', ...headers }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return type === 'text' ? r.text() : Buffer.from(await r.arrayBuffer())
}
// Fällt eine Quelle aus, bleibt der letzte bekannte Wert stehen.
const keep = async (name, fn) => { try { await fn() } catch (e) { console.warn('alter Wert bleibt:', name, e.message) } }

let cfg = JSON.parse(readFileSync('config.json', 'utf8'))
await keep('backend', async () => {
  const [row] = JSON.parse(await get(`${api}/rest/v1/site?id=eq.1&select=config`, 'text', { apikey: key }))
  if (row) { cfg = row.config; writeFileSync('config.json', JSON.stringify(cfg, null, 1) + '\n') }
})
const old = JSON.parse(readFileSync('data.json', 'utf8')), data = { videos: {}, count: {} }
await Promise.all((cfg.accounts ?? []).map(async a => {
  const u = a.url ?? '', set = n => { if (!(n > 0)) throw new Error('keine Zahl gefunden'); data.count[u] = n }
  if (old.count?.[u]) data.count[u] = old.count[u]
  if (old.videos?.[u]) data.videos[u] = old.videos[u]
  if (a.p === 'youtube' && /^https:\/\/(www\.)?youtube\.com\//.test(u)) {
    let page = ''
    await keep(u, async () => {
      page = await get(u)
      // Beschriftung im Kanalkopf; andere "subscribers" auf der Seite gehören fremden Kanälen
      set(parseCount(/"accessibilityLabel":"([\d.,]+(?: thousand| million)?) subscribers?/.exec(page)?.[1]))
    })
    await keep(u + ' videos', async () => {
      const id = /"externalId":"(UC[\w-]{22})"/.exec(page)?.[1]
      if (!id) throw new Error('Kanal nicht gefunden')
      const v = parseFeed(await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`))
      if (v.length) data.videos[u] = v.slice(0, 10)
    })
  }
  const tt = /^https:\/\/(?:www\.)?tiktok\.com\/@([\w.]+)/.exec(u)?.[1], tw = /^https:\/\/(?:www\.)?twitch\.tv\/(\w+)/.exec(u)?.[1]
  if (tt) await keep(u, async () => set(Number(/"followerCount":(\d+)/.exec(await get(`https://www.tiktok.com/@${tt}`))?.[1])))
  if (tw) await keep(u, async () => set(Number(await get(`https://decapi.me/twitch/followcount/${tw}`))))
}))
writeFileSync('data.json', JSON.stringify(data, null, 1) + '\n')

mkdirSync('thumbs', { recursive: true })
await Promise.all(Object.values(data.videos).flat().map(v => keep(v.id, async () => {
  const base = `https://i.ytimg.com/vi/${v.id}/`
  writeFileSync(`thumbs/${v.id}.jpg`, await get(base + (v.short ? 'oardefault.jpg' : 'hq720.jpg'), 'b').catch(() => get(base + 'hqdefault.jpg', 'b')))
})))

const total = cfg.accounts.filter(a => a.on).reduce((s, a) => s + (a.count || data.count[a.url] || 0), 0)
const json = o => JSON.stringify(o).replace(/</g, '\\u003c')
const page = { NAME: esc(`${cfg.first} ${cfg.last}`), TOTAL: short(total), HTML: html(cfg, data), CFG: json(cfg), DATA: json(data), V: Date.now().toString(36) }
writeFileSync('index.html', readFileSync('template.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { assert(k in page, k); return page[k] }))
console.log('fertig:', page.TOTAL, data.count)
