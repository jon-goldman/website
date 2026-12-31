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
  if(s.make[0][2])return `<section class="pgv"><div class="ph"><h2>ink by ink, left to right</h2><p class="m">each band adds one ink. the last is the finished print. drag a seam to move it.</p></div><div class="grid hms${s.imgs?' h3':''}">${half(s)}</div></section>`;
  // the film plays at the top, so the still that stands for it elsewhere leads its stills
  const mk=s.loop?[[s.img,'the vhs, 1993'],...s.make]:s.make;
  return `<section class="pgv"><h2>${esc(s.makeLabel||'more views')}</h2><div class="grid">${mk.map(([n,c],i,A)=>fig(I(n),c,A.length%2&&i===A.length-1?'wide':'')).join('')}</div></section>`};
 // a print half made: the finished print, and over it a band for each ink but the last, holding white paper and only the inks printed so far. four slips of white trim the scan to the edges of its ink files.
 // ink: where the ink files sit on the scan, in % (left, top, width, height). at: where the seams start. foot: how much is trimmed under the print, to keep its pencil marks
 const INKED={'print-ring':{wh:[1443,975],ink:[2.08,4.62,94.8,90.51],at:[.3,.62],foot:.75},'print-water':{wh:[994,1488],ink:[3.53,2.35,91.94,94.62]},
  'print-tree-red':{wh:[940,1364],ink:[5.32,4.04,89.1,92.11],foot:1.4},'print-tree-green':{wh:[916,1332],ink:[5.46,4.14,89.07,91.92],foot:1.4},'print-tree-violet':{wh:[945,1373],ink:[5.29,4.01,89.68,91.99],foot:1.4}};
 const inkOf=m=>m[1].split(' · ').pop();
 const half=s=>(s.imgs||[s.img]).map((pr,i)=>{const M=s.groups?s.make.filter(m=>m[0].startsWith(s.groups[i])):s.make,{wh:[w,h],ink:[l,t,iw,ih],foot=.55}=INKED[pr],pc=v=>v.toFixed(2)+'%',lay=m=>`<img src="${L(m[0])}" alt="" loading="lazy" draggable="false" style="left:${l}%;top:${t}%;width:${iw}%;height:${ih}%">`;
  return `<figure class="hm" data-pr="${pr}" style="--ar:${(w/h).toFixed(4)};--l:${l/100};--iw:${iw/100};--t:${(t/100*h/w).toFixed(4)}"><div class="hs"><img src="${I(pr)}" alt="${esc((s.alts?s.alts[i]:s.alt)+', printed one ink at a time from left to right: '+M.map(inkOf).join(', then '))}" loading="lazy" draggable="false">${M.slice(0,-1).map((_,j)=>`<div class="hb">${M.slice(0,j+1).map(lay).join('')}</div>`).join('')}<i style="left:0;right:0;top:0;height:${pc(t+.15)}"></i><i style="left:0;right:0;top:${pc(t+ih-.15)};height:${foot}%"></i><i style="left:0;top:0;bottom:2.9%;width:${pc(l+.15)}"></i><i style="right:0;top:0;bottom:2.9%;left:${pc(l+iw-.15)}"></i>${M.slice(1).map((m,j)=>`<b role="slider" tabindex="0" aria-label="where the ${esc(inkOf(m))} starts" aria-valuemin="0" aria-valuemax="100" style="top:${t}%;height:${ih}%"></b>`).join('')}</div><figcaption class="m">${M.map((m,j)=>`<span>${dot(inkOf(m))}${j?'+ ':''}<em>${esc(inkOf(m))}</em></span>`).join('')}</figcaption></figure>`}).join('');
 // the seams follow a mouse or a finger, whichever seam is nearest, and the arrow keys. each ink's name stands under its own band
 const seams=f=>{const {ink:[l,t,w,h],at}=INKED[f.dataset.pr],st=f.querySelector('.hs'),bands=[...f.querySelectorAll('.hb')],sl=[...f.querySelectorAll('b')],nm=[...f.querySelectorAll('figcaption span')],n=nm.length,full=nm.map(e=>e.lastElementChild.textContent),p=(at||sl.map((_,i)=>(i+1)/n)).slice();
  // the last name never passes the edge of the print, and a name with no room steps aside. where they don't all fit in one row, every other one goes down a row
  let rows=1;const names=()=>{const R=st.clientWidth,E=(l+w)/100*R,nx=[E+8,E+8];let fit=true;for(let i=n-1;i>=0;i--){const r=rows>1?i%2:0,a=i?p[i-1]:0,b=i<n-1?p[i]:1,cw=nm[i].offsetWidth,x=Math.min((l+w*a)/100*R,E-cw),on=b-a>.03&&x+cw<=nx[r]-8;nm[i].style.cssText=`left:${x}px;top:${r*1.6}em;opacity:${on?1:0}`;if(on)nx[r]=x;else fit=false}return fit};
  const label=()=>{const say=short=>nm.forEach((e,i)=>e.lastElementChild.textContent=short?full[i].split(' ').pop():full[i]);rows=1;say(false);if(!names()){say(true);if(!names()){rows=2;names()}}f.classList.toggle('two',rows>1)};
  const draw=()=>{const X=v=>l+w*v;bands.forEach((e,i)=>{const a=i?p[i-1]:0;e.style.clipPath=`inset(0 ${(100-X(p[i])).toFixed(3)}% ${(100-t-h).toFixed(3)}% ${(i?X(a):0).toFixed(3)}%)`;e.style.visibility=p[i]-a<.004?'hidden':''});sl.forEach((e,i)=>{e.style.left=X(p[i])+'%';e.setAttribute('aria-valuenow',Math.round(p[i]*100))});names()};
  const put=(k,x)=>{x=Math.min(1,Math.max(0,x));p.forEach((v,i)=>{p[i]=i<k?Math.min(v,x):i>k?Math.max(v,x):x});draw()};
  draw();label();if(document.fonts)document.fonts.ready.then(label);addEventListener('resize',label);
  let k=-1,x0=0,y0=0,go=false;const X=e=>{const r=st.getBoundingClientRect();return ((e.clientX-r.left)/r.width*100-l)/w};
  // a finger has to move sideways before a seam follows it, so scrolling past leaves the print alone. a second finger lets go of the seam, to pinch the print larger
  st.addEventListener('pointerdown',e=>{if(!e.isPrimary)k=-1;if(!e.isPrimary||e.button)return;const x=X(e);k=p.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(p[b]-x)||v===p[b]&&x>v?i:b,0);x0=e.clientX;y0=e.clientY;go=e.pointerType==='mouse';if(go){st.setPointerCapture(e.pointerId);put(k,x)}});
  st.addEventListener('pointermove',e=>{if(k<0||!e.isPrimary)return;if(!go){const dx=Math.abs(e.clientX-x0);if(dx<8||dx<Math.abs(e.clientY-y0))return;go=true;st.setPointerCapture(e.pointerId)}put(k,X(e))});
  ['pointerup','pointercancel'].forEach(t=>st.addEventListener(t,()=>{k=-1;go=false}));
  sl.forEach((e,i)=>e.addEventListener('keydown',ev=>{const d={ArrowRight:.02,ArrowUp:.02,ArrowLeft:-.02,ArrowDown:-.02,PageUp:.1,PageDown:-.1,Home:-1,End:1}[ev.key];if(d&&!ev.altKey&&!ev.metaKey&&!ev.ctrlKey){ev.preventDefault();put(i,p[i]+d)}}))};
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
  pg.querySelectorAll('.hm').forEach(seams);
  addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;e.preventDefault();
   const ref=document.referrer;let same=false;try{same=new URL(ref).origin===location.origin}catch(_){}
   if(same&&history.length>1)history.back();else location.href=HOME+'#index'})}}
