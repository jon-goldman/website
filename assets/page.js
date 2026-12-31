// work/<id>/: one work on a page of its own. the way back to the main page sits at the top and the foot,
// and esc goes back too. data.js has the works; build.mjs bakes each page's title and id.
{const root=document.documentElement,pg=document.getElementById('pg'),HOME=BASE;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,RATE=1.2;
 const fig=(src,c,cls)=>`<figure${cls?` class="${cls}"`:''}><img src="${src}" alt="${esc(c)}" loading="lazy"><figcaption class="m">${esc(c)}</figcaption></figure>`;
 // the work itself, first on its page and as large as the window allows (.ld in site.css). --ar is its shape, --nw the widest it goes, --t --r --l the white margins of a print's scan
 const lead=s=>{
  if(s.kind==='pots')return `<div class="ld lp">${POTS(s)}</div>`;
  const {wh:[w,h],ins}=RISE[s.id],[t,r,,l]=ins||[0,0,0,0],n=s.imgs?3:1,size=`width="${w}" height="${h}"`;
  return `<div class="ld${ins?' lk':''}${n>1?' l3':''}" style="--ar:${(w/h).toFixed(4)};--nw:${w}px;--n:${n};--t:${t/100};--r:${r/100};--l:${l/100}">${s.loop?`<video src="${BASE}img/${s.loop}.mp4" poster="${I(s.img)}" ${size} muted loop playsinline autoplay aria-label="${esc(!still&&s.loopAlt||s.alt)}"></video>`
   :(s.imgs||[s.img]).map((n,i)=>`<img src="${I(n)}" alt="${esc(s.imgs?s.alts[i]:s.alt)}" ${size}>`).join('')}</div>`};
 const views=s=>{
  if(s.pages)return `<section class="pgv"><h2>the pages</h2><div class="grid">${s.pages.map(([n,c])=>fig(I('book-'+n),c,n==='01'?'':'wide')).join('')}</div></section>`;
  if(!s.make)return '';
  // the film plays at the top, so the still that stands for it elsewhere leads its stills
  const mk=s.loop?[[s.img,'the vhs, 1993'],...s.make]:s.make;
  return `<section class="pgv"><h2>${esc(s.makeLabel||'more views')}</h2><div class="grid">${mk.map(([n,c,pl],i,A)=>pl?`<figure><span class="sheet"><img src="${L(n)}" alt="${esc(c)} plate" loading="lazy"></span><figcaption class="m">${esc(c)}</figcaption></figure>`:fig(I(n),c,A.length%2&&i===A.length-1?'wide':'')).join('')}</div></section>`};
 const url=r=>`${HOME}work/${r.id}/`;
 // on a computer the next work is already coming up over the bottom edge of the window at the foot of the page, cut off by it (.rise in site.css). phones and tablets keep the two links (.pgend).
 // w: the widest its picture goes, in px, before the scan looks soft. wh: the file's own size (trees: one size standing in for its three files. the book's cover: 18px short, to leave out the table under it). ins: a print's white margin in % (top right bottom left), cropped so the ink itself comes up. a work with no picture comes up as its own title
 const RISE={book:{w:1000,wh:[1240,976]},film:{w:1600,wh:[1600,900]},gospel:{w:1600,wh:[1600,1171]},
  matador:{w:1440,wh:[1443,975],ins:[4.7,3,4.7,2.2]},trees:{w:1440,wh:[930,1350],ins:[3.4,4.9,3.4,4.9]},water:{w:850,wh:[994,1488],ins:[2.3,4.5,3,3.3]},light:{w:1440,wh:[1459,950],ins:[4.9,3.3,4.7,2.7]},
  vessel:{w:620,wh:[826,1162],img:'tower-front'},cup:{w:850,wh:[1059,1284],img:'cup-top'}};
 // the foot already stands on the next page's ground: speckletone for a print, white for everything else
 const on=r=>!!(r.s&&(r.s.paper||/risograph/.test(r.s.m)));
 const rise=(r,from)=>{const s=r.s,o=RISE[r.id],back=`<a class="back" href="${HOME}#index">back to the index</a>`;
  const cls='rise'+(on(r)?' onpaper':'')+(on(r)===on(from)?'':on(r)?' topaper':' towhite');
  if(!o)return `<div class="${cls}"><div class="nxl"><a class="nx" href="${url(r)}" aria-label="next: ${esc(r.t)}">next:</a>${back}</div><a class="nxp nxw" href="${url(r)}" tabindex="-1" aria-hidden="true"><span>${esc(r.t)}</span></a></div>`;
  const imgs=s.imgs||[o.img||s.img],[w,h]=o.wh,[t,rt,b,l]=o.ins||[0,0,0,0],k=100-l-rt,pc=v=>v.toFixed(2)+'%';
  const ar=h*(100-t-b)/(w*k)/(imgs.length>1?imgs.length*1.06:1);
  const pic=n=>`<span><img src="${I(n)}" alt="" width="${w}" height="${h}" loading="lazy" style="width:${pc(1e4/k)};margin:${pc(-t*h/w*100/k)} 0 0 ${pc(-l*100/k)}"></span>`;
  return `<div class="${cls}"><div class="nxl"><a class="nx" href="${url(r)}">next: ${esc(r.t)}</a>${back}</div><a class="nxp" href="${url(r)}" tabindex="-1" aria-hidden="true" style="--w:${o.w}px;--ar:${ar.toFixed(3)}"><span class="nxi${imgs.length>1?' nx3':''}">${imgs.map(pic).join('')}</span></a></div>`};
 const n=ix.findIndex(r=>r.id===root.dataset.work),r=ix[n];
 if(r){const s=r.s,prev=ix[(n-1+ix.length)%ix.length],next=ix[(n+1)%ix.length];
  const txt=s?`${s.inks?`<div class="inks m">${s.inks.map(k=>`<span>${dot(k)}${esc(k)}</span>`).join('')}</div>`:''}${s.p.map(x=>`<p>${x}</p>`).join('')}${s.soon?`<p class="soon">${esc(s.soon)}</p>`:''}<div class="acts"><a href="${HOME}#${s.id}">see it on the main page</a>${s.link?`<a href="${s.link[0]}">${esc(s.link[1])}</a>`:''}</div>`
   :`${r.p.map(x=>`<p>${esc(x)}</p>`).join('')}${r.soon?`<p class="soon">${esc(r.soon)}</p>`:''}${r.also?`<h2>also at ${esc(r.also[0])}</h2><div class="m">${esc(r.also[1])}</div><ul>${r.also[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`;
  const says=`<div class="pgt"><h1>${esc(r.t)}</h1><div class="m">${esc(s?s.m:r.y+' · '+r.m)}</div>${txt}</div>`;
  // a work with a picture: the picture, a small label, then the other views. a work in words: a big title and the text
  const body=!s?`<article class="pgb solo">${says}</article>`
   :s.kind==='words'?`<article class="pgb">${says}<div class="pgm pq"><q>${s.line}</q><span class="m">${esc(s.sub)}</span></div></article>`
   :`<article class="pgb first">${lead(s)}${says}${views(s)}</article>`;
  pg.innerHTML=`<div class="pgbar"><a class="back" href="${HOME}#index">← back to the index</a><nav class="m" aria-label="other works"><a href="${url(prev)}">previous</a><a href="${url(next)}">next</a><span>${String(n+1).padStart(2,'0')} of ${ix.length}</span></nav></div>
${body}
<div class="pgend"><a class="back" href="${HOME}#index">← back to the index</a><a class="nx" href="${url(next)}">next: ${esc(next.t)} →</a></div>${rise(next,r)}`;
  pg.querySelectorAll('video').forEach(v=>{v.defaultPlaybackRate=v.playbackRate=RATE;if(still){v.removeAttribute('autoplay');v.pause()}});
  addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;e.preventDefault();
   const ref=document.referrer;let same=false;try{same=new URL(ref).origin===location.origin}catch(_){}
   if(same&&history.length>1)history.back();else location.href=HOME+'#index'})}}
