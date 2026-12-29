// Holt Videos und Follower-Zahlen und schreibt index.html. Aufruf: node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert'

const cfg = JSON.parse(readFileSync('config.json', 'utf8'))
const data = JSON.parse(readFileSync('data.json', 'utf8'))
data.videos ??= {}; data.count ??= {}

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const parseCount = s => {
  const m = /^([\d.,]+)\s*(thousand|million|K|M)?/i.exec(s ?? '')
  return m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * ({ t: 1e3, k: 1e3, m: 1e6 }[m[2]?.[0].toLowerCase()] ?? 1)) : null
}
const short = n => n < 1000 ? String(n) : (Math.floor(n / 100) / 10).toFixed(1).replace('.0', '') + 'K'
const parseFeed = xml => xml.split('<entry>').slice(1).map(e => ({
  id: /<yt:videoId>([\w-]{11})</.exec(e)[1],
  title: unesc(/<title>(.*?)<\/title>/s.exec(e)[1]).trim(),
  short: e.includes('/shorts/'),
}))
assert.deepEqual(['34.1 thousand', '45', '1,533', '1.2M'].map(parseCount), [34100, 45, 1533, 1200000])
assert.deepEqual([999, 1000, 34199, 83429].map(short), ['999', '1K', '34.1K', '83.4K'])

const get = async (url, type = 'text') => {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en', cookie: 'SOCS=CAI' }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return type === 'text' ? r.text() : Buffer.from(await r.arrayBuffer())
}
// Fällt eine Quelle aus, bleibt der letzte bekannte Wert stehen.
const keep = async (name, fn) => { try { await fn() } catch (e) { console.warn('alter Wert bleibt:', name, e.message) } }
const setCount = (key, n) => { if (!(n > 0)) throw new Error('keine Zahl gefunden'); data.count[key] = n }

for (const c of cfg.channels) {
  await keep(c.key + ' videos', async () => {
    const v = parseFeed(await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${c.id}`))
    if (c.layout === 'row' || v.length) data.videos[c.key] = v.slice(0, 8)
  })
  await keep(c.key + ' abos', async () => {
    const html = await get(`https://www.youtube.com/channel/${c.id}`)
    // Beschriftung im Kanalkopf; andere "subscribers" auf der Seite gehören fremden Kanälen
    setCount(c.key, parseCount(/"accessibilityLabel":"([\d.,]+(?: thousand| million)?) subscribers?/.exec(html)?.[1]))
  })
}
await keep('tiktok', async () => setCount('tiktok', Number(/"followerCount":(\d+)/.exec(await get('https://www.tiktok.com/@veroll925'))?.[1])))
await keep('twitch', async () => setCount('twitch', Number(await get('https://decapi.me/twitch/followcount/rollingcalf'))))
writeFileSync('data.json', JSON.stringify(data, null, 1) + '\n')

mkdirSync('thumbs', { recursive: true })
for (const v of Object.values(data.videos).flat()) {
  const base = `https://i.ytimg.com/vi/${v.id}/`
  const img = await (v.short ? get(base + 'oardefault.jpg', 'b') : get(base + 'hq720.jpg', 'b')).catch(() => get(base + 'hqdefault.jpg', 'b'))
  writeFileSync(`thumbs/${v.id}.jpg`, img)
}

const n = data.count, ig = cfg.followers.instagram
const yt = cfg.channels.reduce((s, c) => s + (n[c.key] ?? 0), 0)
const socials = [
  ['TikTok', n.tiktok ?? 0, 'https://www.tiktok.com/@veroll925', 'M16.6 3c.3 2.2 1.6 3.7 3.9 3.9v3.3c-1.4.1-2.7-.3-3.9-1.1v6.3c0 7.3-8.7 8-10.9 3.7-1.6-3.1.200-7.7 5.2-7.7v3.5c-2.7 0-3.1 3.6-.7 3.9 1.7.200 2.8-.9 2.8-2.7V3z'],
  ['YouTube', yt, 'https://www.youtube.com/@wissenlaboratory', 'M22 8.2c-.2-1.9-1-2.9-2.8-3C15 4.9 9 4.9 4.8 5.2 3 5.3 2.2 6.3 2 8.2c-.2 2.5-.2 5.1 0 7.6.200 1.9 1 2.9 2.8 3 4.2.300 10.2.300 14.4 0 1.8-.1 2.6-1.1 2.8-3 .2-2.5.200-5.1 0-7.6zM10 15.2V8.8l5.5 3.2z'],
  ['Instagram', Object.values(ig).reduce((a, b) => a + b, 0), 'https://www.instagram.com/veroll925/', 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z'],
  ['Twitch', n.twitch ?? 0, 'https://www.twitch.tv/rollingcalf', 'M4.5 2 2.5 6v13.5H7V22h2.5l2.5-2.5h3.5l6-6V2zm2 2h13v8.5L16 16h-4l-2.5 2.5V16h-3zM11 7h2v5h-2zm4.5 0h2v5h-2z'],
]
const total = socials.reduce((s, x) => s + x[1], 0)
assert(total > 50000, `Follower-Summe unplausibel: ${total}`)

const ext = 'target="_blank" rel="noopener"'
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`
const video = (c, v, big) => `<a class="vid${v.short ? ' tall' : ''}${big ? ' big' : ''}" href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" data-t="video-${c.key}" ${ext}><span class="pic"><img src="thumbs/${v.id}.jpg" alt="" ${big ? '' : 'loading="lazy"'} width="${v.short ? 9 : 16}" height="${v.short ? 16 : 9}"></span><b>${esc(v.title)}</b></a>`
const channel = c => {
  const vids = data.videos[c.key] ?? [], subs = n[c.key]
  const head = `<a class="row" href="${c.url}" data-t="kanal-${c.key}" ${ext}><span><b>${esc(c.name)}</b><small>${esc(c.text)}</small></span><em>${subs >= 1000 ? short(subs) + ' subscribers' : 'Subscribe'}</em></a>`
  if (c.layout === 'row' || !vids.length) return `<div class="ch">${head}</div>`
  if (c.layout === 'player') {
    const first = vids.find(v => !v.short) ?? vids[0], rest = vids.filter(v => v !== first && !v.short)
    return `<div class="ch">${head}${video(c, first, true)}<div class="strip">${rest.map(v => video(c, v)).join('')}</div></div>`
  }
  return `<div class="ch">${head}<div class="${{ grid: 'grid', cards: 'strip cards' }[c.layout] ?? 'strip'}">${vids.map(v => video(c, v)).join('')}</div></div>`
}
const photos = [['capetown', 'Table Mountain behind the Cape Town waterfront'], ['portrait', 'Portrait of a blonde woman outdoors'], ['sunset', 'Silhouette in front of a sunset over the sea'], ['food', 'Burger and sweet potato fries from above']]
const shop = [
  ['quick', 'sapphire-quick-edits', 'Quick Edits', 'Premiere Pro plugin', '7 days free'],
  ['lut', 'sapphire-bundle', 'LUT Bundle', 'Three cinematic looks', '€49.95'],
  ['fly', 'sapphire-fly-through-template', 'Fly-Through', 'Premiere Pro template', 'Free'],
]
const page = {
  TOTAL: short(total), URL: cfg.url,
  SOCIALS: socials.sort((a, b) => b[1] - a[1]).map(([name, x, url, d]) => `<a href="${url}" data-t="${name.toLowerCase()}" ${ext}>${icon(d)}<b>${short(x)}</b><span>${name}</span></a>`).join(''),
  CHANNELS: cfg.channels.map(channel).join('\n'),
  PHOTOS: photos.map(([f, alt]) => `<a href="https://www.fairprospect.de/en/photography" data-t="fotografie" ${ext}><img src="img/photo-${f}.webp" alt="${alt}" loading="lazy" width="600" height="800"></a>`).join(''),
  SHOP: shop.map(([f, slug, name, text, price]) => `<a href="https://www.fairprospect.de/en/product-page/${slug}" data-t="shop-${f}" ${ext}><img src="img/shop-${f}.webp" alt="" loading="lazy" width="600" height="600"><b>${name}</b><small>${text}</small><em>${price}</em></a>`).join(''),
}
writeFileSync('index.html', readFileSync('template.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { assert(k in page, k); return page[k] }))
console.log('fertig:', page.TOTAL, n)
