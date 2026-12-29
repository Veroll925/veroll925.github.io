// Baut die Seite aus config (Backend) und data (Videos, Zahlen). Läuft im Browser und in build.mjs.
{
const I={tiktok:'<path d="M14 3v12.2a3.8 3.8 0 1 1-3.8-3.8M14 3c.3 3 2.2 5 5 5.2"/>',youtube:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M16.8 7.2h.01"/>',twitch:'<path d="M5 3h15v10l-4 4h-4l-3 3v-3H5zM11 7.5v4M15.5 7.5v4"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 5.5 8-5.5"/>'}
const P={youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok',twitch:'Twitch'}
const layouts={d6:'Glow tiles',d1:'Poster',d2:'Card deck',d3:'Frosted glass',d4:'Travel tickets',d5:'Stickers'}
const colors={gm:['Glow mix','conic-gradient(#e8432a,#c0ea4a,#86ea8c,#7cc8ee,#e07fd8,#3a3ad0,#e8432a)'],g1:['Ember glow','var(--g1)'],g2:['Acid glow','var(--g2)'],g3:['Mint glow','var(--g3)'],g4:['Sky glow','var(--g4)'],g5:['Orchid glow','var(--g5)'],g6:['Deep blue glow','var(--g6)'],toxic:['Toxic green','#b2ff00'],red:['Hot red','#ff2a16'],cobalt:['Cobalt','#3b2bff'],orange:['Orange','#ff7a00'],pink:['Pink','#ff5cb0']}
const fonts={glitch:'Rubik Glitch',bagel:'Bagel Fat',climate:'Climate Crisis',wet:'Rubik Wet Paint',shrikhand:'Shrikhand',dela:'Dela Gothic'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
// Nur sichere Ziele, damit nie javascript: o. ä. auf der Seite landet
const href=u=>esc(/^(https?:\/\/|mailto:)/i.test(u??'')?u:'#')
const src=u=>esc(/^(https:\/\/|(img|thumbs)\/)/.test(u??'')?u:'')
const short=n=>n<1000?String(Math.floor(n)):n<1e6?(Math.floor(n/100)/10).toFixed(1)+'K':(Math.floor(n/1e5)/10).toFixed(1)+'M'
const icon=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]??''}</svg>`

const html=(c,data)=>{
  const X='target="_blank" rel="noopener"',on=l=>(l??[]).filter(x=>x.on)
  const cnt=a=>a.count||data.count?.[a.url]||0
  const num=n=>n<1000?'New':`<span data-n="${+n}">${short(n)}</span>`
  const t=(a,k='')=>`data-t="${esc((k+(P[a.p]?a.p+' ':'')+a.name).slice(0,60))}"`
  const acc=on(c.accounts).filter(a=>P[a.p]),total=acc.reduce((s,a)=>s+cnt(a),0)
  const by=p=>acc.filter(a=>a.p===p),yt=by('youtube').sort((a,b)=>!!b.star-!!a.star),all=[...yt,...by('instagram'),...by('tiktok'),...by('twitch')]
  const vid=a=>data.videos?.[a.url]??[]
  const films=a=>{const v=vid(a);return a.star?v.filter(x=>!x.short):v}
  const pics=on(c.photos),cut=pics.find(p=>p.cut)?.img??'img/veroll-cut.webp',cover=a=>vid(a)[0]?`thumbs/${vid(a)[0].id}.jpg`:cut
  const name=`<h1 class="nm" aria-label="${esc(c.first+' '+c.last)}"><span class="fit">${esc(c.first)}</span><span class="fit">${esc(c.last)}</span></h1>`
  const icons=`<div class="ic">${Object.keys(P).map(p=>by(p)[0]&&(p==='youtube'?yt[0]:by(p)[0])).filter(Boolean).map(a=>`<a href="${href(a.url)}" ${t(a,'icon ')} ${X} aria-label="${P[a.p]}">${icon(a.p)}</a>`).join('')}${c.email?`<a href="mailto:${esc(c.email)}" data-t="icon email" aria-label="Email">${icon('mail')}</a>`:''}</div>`
  const shopOn=on(c.shop)
  const tab=shopOn.length?`<div class="tab" role="tablist"><button role="tab" aria-selected="true" data-tab="links">Links</button><button role="tab" aria-selected="false" data-tab="shop">Shop</button></div>`:''
  const tot=`<div class="tot"><b>${num(total)}</b><span>${esc(c.followers)}</span></div>`
  const gal=(over='')=>pics.length?`<div class="gal"><div class="sl" tabindex="0" aria-label="Photos of ${esc(c.first)}, swipe">${pics.map((p,i)=>`<div class="s${p.cut?' cut gt t5':''}"><img src="${src(p.img)}" alt="${esc(c.first)}" ${i?'loading="lazy"':''}></div>`).join('')}</div>${over}${pics.length>1?`<div class="dots">${'<i></i>'.repeat(pics.length)}</div>`:''}</div>`:over
  const accts=`<div class="ac">${all.map(a=>`<a href="${href(a.url)}" ${t(a)} ${X}>${icon(a.p)}<span><b>${esc(a.name)}</b><small>${P[a.p]}: ${esc(a.text)}</small></span><strong>${num(cnt(a))}</strong></a>`).join('')}</div>`
  const strip=a=>{const v=films(a);return v.length?`<div class="strip">${v.map(x=>`<a class="v${x.short?' t':''}" href="https://www.youtube.com/watch?v=${esc(x.id)}" data-yt="${esc(x.id)}" ${t(a,'video ')} ${X}><span class="p"><img src="thumbs/${esc(x.id)}.jpg" alt="" loading="lazy"></span><b>${esc(x.title)}</b></a>`).join('')}</div>`:''}
  const chans=(k='')=>yt.filter((a,i)=>a.star||!i&&!yt.some(x=>x.star)).map(a=>`<div class="ch ${k}"><a class="hd" href="${href(a.url)}" ${t(a)} ${X}><img src="${src(a.star?cut:cover(a))}" alt=""><span><h3>${esc(a.name)}</h3><small>${esc(a.text)}</small></span><em>${cnt(a)<1000?'Subscribe':short(cnt(a))}</em></a>${strip(a)}</div>`).join('')
  const links=on(c.links).map(l=>l.pics?.length?`<div class="ch fo"><a class="hd" href="${href(l.url)}" ${t(l)} ${X}><img src="${src(l.img||l.pics[0])}" alt="" loading="lazy"><span><h3>${esc(l.name)}</h3><small>${esc(l.text)}</small></span><em>Follow</em></a><div class="strip">${l.pics.map((p,i)=>`<a class="ph" href="${href(l.url)}" ${t(l,'photo ')} ${X} aria-label="${esc(l.name)}, photo ${i+1}"><img src="${src(p)}" alt="" loading="lazy"></a>`).join('')}</div></div>`:l.big?`<a class="ph" href="${href(l.url)}" ${t(l)} ${X}><img src="${src(l.img)}" alt="" loading="lazy"><span><span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></span></a>`:`<a class="app" href="${href(l.url)}" ${t(l)} ${X}>${l.img?`<img src="${src(l.img)}" alt="" loading="lazy">`:''}<span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></a>`).join('')
  const end=(links?`<div class="sec"><h2>More from me</h2>${links}</div>`:'')+(c.email?`<div class="sec"><h2>Work with me</h2><a class="mail" href="mailto:${esc(c.email)}" data-t="email">${esc(c.email)}</a></div>`:'')
  const shop=`<div class="sec" style="margin-top:44px"><h2>Shop</h2><div class="strip">${shopOn.map(s=>`<a class="pr" href="${href(s.url)}" ${t(s,'shop ')} ${X}><img src="${src(s.img)}" alt="" loading="lazy"><div><b>${esc(s.name)}</b><small>${esc(s.text)}</small><em>${esc(s.price)}</em></div></a>`).join('')}</div></div>`
  const page=(top,body)=>`${top}<div data-view="links">${body}</div><div data-view="shop" hidden>${shop}</div><div class="lg"><button data-share>Share</button><a href="privacy.html">Legal notice and privacy</a></div>`
  const seq={youtube:[1,2,3],instagram:[5,4,1],tiktok:[3,1,4],twitch:[6,2]}
  const groups=()=>Object.keys(P).map(p=>{const l=p==='youtube'?yt:by(p);if(!l.length)return''
    return `<div class="gr"><h2>${icon(p)}${P[p]}</h2><div class="tl">${l.map((a,i)=>{const g=`gt t${seq[p][i%seq[p].length]}`,f=films(a)[0]
      return a.star&&f?`<a class="full star ${g}" href="${href(a.url)}" ${t(a)} ${X}><span class="p"><img src="thumbs/${esc(f.id)}.jpg" alt=""></span><span class="ro"><span><b>${esc(a.name)}</b><small>${esc(a.text)}</small></span><em>Watch</em></span></a>`
      :`<a class="${g}${p==='youtube'||(i===l.length-1&&l.length%2)?' full':''}" href="${href(a.url)}" ${t(a)} ${X}><strong>${num(cnt(a))}</strong><b>${esc(a.name)}</b><small>${esc(a.text)}</small></a>`}).join('')}</div></div>`}).join('')
  const D={
    d6:()=>page(`<div class="w">${name}${gal(tot)}${icons}</div>${tab}`,`<div class="sec" style="margin-top:48px">${groups()}</div><div class="sec"><h2>Watch now</h2>${chans()}</div>${end}`),
    d1:()=>page(`<div class="hero"><h1 aria-label="${esc(c.first+' '+c.last)}"><span class="nm n1" aria-hidden="true"><span class="fit">${esc(c.first)}</span></span><img src="${src(cut)}" alt=""><span class="nm n2" aria-hidden="true"><span class="fit">${esc(c.last)}</span></span></h1></div>${icons}${tab}`,`<div class="w">${tot}${gal()}</div><div class="sec">${chans()}</div><div class="sec f"><h2>Follow the one you like</h2>${accts}</div>${end}`),
    d2:()=>page(`<div class="w top"><img src="${src(cut)}" alt="">${name}</div>${icons}${tab}`,`<div class="w">${tot}</div><div class="deck" tabindex="0" aria-label="My channels, swipe">${all.map(a=>`<a class="card" href="${href(a.url)}" ${t(a)} ${X}><img src="${src(a.p==='youtube'?cover(a):pics[(all.indexOf(a))%Math.max(1,pics.length)]?.img??cut)}" alt=""><header><span>${P[a.p]}</span>${icon(a.p)}</header><footer><strong>${num(cnt(a))}</strong><h3>${esc(a.name)}</h3><p>${esc(a.text)}</p><span class="go">Open</span></footer></a>`).join('')}</div><div class="dots">${'<i></i>'.repeat(all.length)}</div><div class="sec">${chans()}</div>${end}`),
    d3:()=>page(`<div class="bgp">${(pics.filter(p=>!p.cut).length?pics.filter(p=>!p.cut):[{img:'img/photo-capetown.webp'}]).map((p,i)=>`<img class="${i?'':'on'}" src="${src(p.img)}" alt="">`).join('')}</div><div class="w">${name}${icons}<div class="gl me"><img src="${src(cut)}" alt="">${tot}</div></div>${tab}`,`<div class="w">${chans('gl')}</div><div class="sec"><h2>All my channels</h2>${accts}</div>${end}`),
    d4:()=>page(`<div class="hero">${name}<img src="img/veroll-dog.webp" alt=""></div><div class="bar">${icons}${tab}</div>`,`${tot}<div class="w">${gal()}</div><div class="sec" style="margin-top:36px">${all.map(a=>`<a class="tk" href="${href(a.url)}" ${t(a)} ${X}>${vid(a)[0]?`<span class="im"><img src="${src(`thumbs/${(films(a)[0]??vid(a)[0]).id}.jpg`)}" alt=""></span>`:''}<span class="mid"><b>${esc(a.name)}</b><small>${P[a.p]}: ${esc(a.text)}</small></span><span class="st"><strong>${num(cnt(a))}</strong>${icon(a.p)}</span></a>`).join('')}</div>${yt[0]?`<div class="sec"><h2>Watch now</h2>${strip(yt[0])}</div>`:''}${end}`),
    d5:()=>page(`<div class="hero">${name}<img class="me" src="img/veroll-dog.webp" alt=""><div class="stk c" style="--r:12deg;right:3cqw;top:80cqw"><b>${num(total)}</b>followers</div>${[['--r:-11deg;left:3cqw;top:62cqw',pics.filter(p=>!p.cut)[0]?.img],['--r:9deg;right:5cqw;bottom:7cqw',on(c.links).at(-1)?.img],['--r:-7deg;left:4cqw;bottom:9cqw',shopOn[0]?.img]].filter(x=>x[1]).map(([s,i])=>`<div class="stk q" style="${s}"><img src="${src(i)}" alt=""></div>`).join('')}</div><p class="tip">Drag the stickers around</p>${icons}${tab}`,`<div class="sec"><h2>Follow the one you like</h2>${accts}</div><div class="sec">${chans()}</div>${end}`)}
  const d=D[c.layout]?c.layout:'d6'
  return `<main id="phone" data-c="${colors[c.color]?c.color:'gm'}" style="--f:${fonts[c.font]?c.font:'glitch'}"><div class="${d}" style="min-height:100%;position:relative">${D[d]()}</div></main>`
}

const mount=(box,c,data,ready)=>{
  if(!ready)box.innerHTML=html(c,data)
  const R=box.querySelector('#phone'),$=(s,r=R)=>r.querySelector(s),$$=(s,r=R)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  document.body.style.background=getComputedStyle(R).getPropertyValue('--bg')
  const cv=document.createElement('canvas');cv.width=cv.height=180;const g=cv.getContext('2d'),m=g.createImageData(180,180);for(let i=0;i<m.data.length;i+=4){m.data[i]=m.data[i+1]=m.data[i+2]=Math.random()<.5?0:255;m.data[i+3]=Math.random()*46}g.putImageData(m,0,0);R.style.setProperty('--grain',`url(${cv.toDataURL()}) 0 0/140px`)
  const fit=()=>$$('.fit').forEach(e=>{const w=e.closest('.nm').clientWidth;e.style.fontSize='100px';e.style.fontSize=Math.min(100*w/Math.max(1,e.offsetWidth),R.clientWidth*.36)*.985+'px'})
  document.fonts.load(`40px ${R.style.getPropertyValue('--f')}`).finally(fit)
  mount.ro?.disconnect();mount.ro=new ResizeObserver(fit);mount.ro.observe(R)
  const run=e=>{const n=+e.dataset.n,t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/1500);e.textContent=short(n*(1-(1-k)**4));if(k<1&&e.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}
  mount.io?.disconnect();if(!calm){mount.io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){mount.io.unobserve(x.target);run(x.target)}}),{threshold:.6});$$('[data-n]').forEach(e=>mount.io.observe(e))}
  $$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));$$('[data-view]').forEach(v=>v.hidden=v.dataset.view!==b.dataset.tab)})
  const dots=(sc,box)=>{const mv=()=>{const i=Math.round(sc.scrollLeft/(sc.scrollWidth-sc.clientWidth||1)*(sc.children.length-1));$$('.dots i',box).forEach((d,k)=>d.classList.toggle('on',k===i))};sc.addEventListener('scroll',mv,{passive:true});mv()}
  const sl=$('.gal .sl');if(sl)dots(sl,sl.parentNode)
  const dk=$('.deck');if(dk){dots(dk,dk.parentNode);const mv=()=>{const mid=dk.scrollLeft+dk.clientWidth/2;for(const c of dk.children){const q=Math.max(-1.5,Math.min(1.5,(c.offsetLeft-dk.offsetLeft+c.offsetWidth/2-mid)/c.offsetWidth));c.style.transform=`translateX(${-q*5}%) rotate(${q*7}deg) scale(${1-Math.abs(q)*.1})`}};dk.addEventListener('scroll',mv,{passive:true});mv()}
  const bg=$$('.bgp img');onscroll=bg.length>1?()=>{const k=Math.min(bg.length-1,Math.floor(scrollY/(document.documentElement.scrollHeight-innerHeight+1)*bg.length));bg.forEach((b,i)=>b.classList.toggle('on',i===k))}:null
  $$('.stk').forEach(s=>{let x=0,y=0,a=null;s.onpointerdown=e=>{a=[e.clientX-x,e.clientY-y];s.setPointerCapture(e.pointerId);s.style.zIndex=6};s.onpointermove=e=>{if(!a)return;x=e.clientX-a[0];y=e.clientY-a[1];s.style.setProperty('--x',x+'px');s.style.setProperty('--y',y+'px')};s.onpointerup=s.onpointercancel=()=>a=null})
  const sb=$('[data-share]');sb.onclick=async()=>{const url=location.origin+'/';try{if(navigator.share)await navigator.share({title:document.title,url});else{await navigator.clipboard.writeText(url);sb.textContent='Link copied'}}catch{}}
}
globalThis.VL={html,mount,layouts,colors,fonts,platforms:P,esc,src,short,api:'https://oiwgfwiiczoqqqqeuxsi.supabase.co',key:'sb_publishable_oyx-n9xOvDpT87jxg1xfIA_lJXGK33P'}
}
