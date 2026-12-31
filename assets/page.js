// work/<id>/: one work on a page of its own. the way back to the main page sits at the top and the foot,
// and esc goes back too. data.js has the works; build.mjs bakes each page's title and id.
{const root=document.documentElement,pg=document.getElementById('pg'),HOME=BASE,depth=history.length;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,RATE=1.2;
 const fig=(src,c,cls)=>`<figure${cls?` class="${cls}"`:''}><img src="${src}" alt="${esc(c)}" loading="lazy"><figcaption class="m">${esc(c)}</figcaption></figure>`;
 // the book lies flat: the cover and the opening note first, then every spread at one size, close together. press a page to read it (reader, below). opened with cmd or ctrl, a page is the plain picture.
 // the rows show a smaller copy of each spread (book-m-), and the reader the full scan
 const leaves=s=>[['cover','the cover',RISE.book.wh],...s.pages.map(([n,c],i)=>[n,c,[i?1600:800,1040]])];
 const leaf=([n,c,[w,h]],i)=>`<a class="lf" data-i="${i}" href="${I('book-'+n)}" style="--r:${(w/h).toFixed(4)}" aria-label="${esc(c)}, larger"><img src="${I((i<2?'book-':'book-m-')+n)}" alt=""${i<2?'':' loading="lazy"'}></a>`;
 // the work itself, first on its page and as large as the window allows (.ld in site.css). --ar is its shape, --nw the widest it goes, --t --r --l the white margins of a print's scan
 const lead=s=>{
  if(s.pages)return `<div class="ld lb">${leaves(s).slice(0,2).map(leaf).join('')}</div>`;
  if(s.kind==='pots')return `<div class="ld lp">${POTS(s)}</div>`;
  const {wh:[w,h],ins}=RISE[s.id],[t,r,,l]=ins||[0,0,0,0],n=s.imgs?3:1,size=`width="${w}" height="${h}"`;
  return `<div class="ld${ins?' lk':''}${n>1?' l3':''}" style="--ar:${(w/h).toFixed(4)};--nw:${w}px;--n:${n};--t:${t/100};--r:${r/100};--l:${l/100}">${s.loop?`<video src="${BASE}img/${s.loop}.mp4" poster="${I(s.img)}" ${size} muted loop playsinline autoplay aria-label="${esc(!still&&s.loopAlt||s.alt)}"></video>`
   :(s.imgs||[s.img]).map((n,i)=>`<img src="${I(n)}" alt="${esc(s.imgs?s.alts[i]:s.alt)}" ${size}>`).join('')}</div>`};
 const views=s=>{
  if(s.pages)return `<section class="lvs" aria-label="the spreads">${leaves(s).map(leaf).slice(2).join('')}</section>`;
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
 // press a page of the book and it comes up to fill the window. swipe, use the arrow keys, or press its right or left side to read on. back, esc or "back to the book" puts it down where it lies.
 // on a phone held upright a spread opens one page at a time, wide enough to read. anywhere wider it opens whole
 const reader=P=>{const N=c=>{const e=document.createElement('div');e.className=c;return e},rd=N('rd'),fly=N('fly');
  rd.tabIndex=-1;rd.setAttribute('role','dialog');rd.setAttribute('aria-modal','true');
  rd.innerHTML='<div class="pgbar"><button type="button" class="back">← back to the book</button><nav class="m" aria-label="pages"><button type="button" data-d="-1">previous</button><button type="button" data-d="1">next</button><span></span></nav></div><div class="rs"></div><p class="m rc" aria-live="polite"></p>';
  document.body.append(rd,fly);
  const rs=rd.querySelector('.rs'),no=rd.querySelector('nav span'),cp=rd.querySelector('.rc'),[pv,nx]=rd.querySelectorAll('nav button'),A=[...pg.querySelectorAll('.lf')];
  // F: what the reader turns through, one [page, half] at a time. half is l, r or nothing
  let F=[],one=null,k=0,half=['',-1],aim=-1,tm,on=false,run=0,an=null,pushed=false,leaving=false,quiet=false,t0=0;
  // a link straight to a page waits for that page alone: the rows behind it hold back their pictures until it is in, or until it is put down
  let held=false;const hold=()=>{held=true;A.forEach(a=>{const m=a.firstElementChild;m.dataset.s=m.src;m.removeAttribute('src')})},free=()=>{if(held)A.forEach(a=>{const m=a.firstElementChild;m.src=m.dataset.s});held=false};
  const build=()=>{const o=innerWidth<=820&&innerHeight>innerWidth;if(o===one)return;one=o;F=P.flatMap((p,i)=>o&&i>1?[[i,'l'],[i,'r']]:[[i,'']]);
   rs.innerHTML=F.map(([i,h])=>{const [w,t]=P[i][2];return `<figure><div class="pp ${h}" style="--r:${(w/t/(h?2:1)).toFixed(4)}"><img src="${I('book-'+P[i][0])}" alt="${esc(P[i][1])}${h?h==='l'?', left page':', right page':''}" loading="lazy" draggable="false"></div></figure>`}).join('')};
  // half: the half last read, and of which page, so a phone tilted to see the whole spread comes back to it
  const say=()=>{const [i,h]=F[k],M=[...rs.querySelectorAll('img')];if(h||i!==half[1])half=[h,i];no.textContent=`${i+1} of ${P.length}`;cp.textContent=P[i][1];pv.setAttribute('aria-disabled',!k);nx.setAttribute('aria-disabled',k===F.length-1);
   rd.setAttribute('aria-label',`${P[i][1]}${h?h==='l'?', left page':', right page':''}, ${i+1} of ${P.length}`);
   // this page first, its neighbours once it is in. until a full scan has loaded, the smaller copy stands in for it
   const own=M[k];own.loading='eager';if(own.complete)free();else{own.addEventListener('load',()=>own===rs.querySelectorAll('img')[k]&&say(),{once:true});own.addEventListener('error',free,{once:true})}
   M.forEach((m,j)=>{if(Math.abs(j-k)>2||j!==k&&!own.complete)return;m.loading='eager';const n=F[j][0];if(n>1)m.style.background=`url(${I('book-m-'+P[n][0])}) 0 0/100% 100%`});if(pushed)past('replaceState')};
  const past=how=>{try{history[how]({leaf:F[k]},'');return true}catch(_){return false}};
  const go=(n,quick)=>{k=Math.max(0,Math.min(F.length-1,n));aim=k;clearTimeout(tm);tm=setTimeout(()=>{aim=-1},900);rs.scrollTo({left:k*rs.clientWidth,behavior:quick||still?'instant':'smooth'});say()};
  const seat=(i,h)=>Math.max(0,F.findIndex(f=>f[0]===i),F.findIndex(f=>f[0]===i&&f[1]===h));
  const lock=o=>{const sb=innerWidth-root.clientWidth;root.style.overflow=o?'hidden':'';document.body.style.paddingRight=o&&sb?sb+'px':'';pg.inert=o};
  // the page travels between its place in the rows and the reader: from and to are the same shape, so it only moves and grows
  const spot=()=>{const [i,h]=F[k],q=A[i].getBoundingClientRect(),w=q.width/(h?2:1);return {left:q.left+(h==='r'?w:0),top:q.top,width:w,height:q.height}};
  const settle=()=>{if(an)an.cancel();an=null;fly.className='fly';rd.classList.remove('mv');A.forEach(x=>x.classList.remove('out'))};
  const trip=(up,start)=>{const r=++run,[i,h]=F[k];settle();if(still||!fly.animate){start();return}
   const m=rs.querySelectorAll('img')[k];fly.innerHTML=`<img src="${m.complete&&m.naturalWidth?m.src:A[i].firstElementChild.src}" alt="">`;
   Promise.race([fly.firstChild.decode().catch(()=>{}),new Promise(y=>setTimeout(y,400))]).then(()=>{if(r!==run)return;
    const a=spot(),b=rs.children[k].firstElementChild.getBoundingClientRect(),z=[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transform:'none'}];
    fly.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;fly.className='fly on '+h;A[i].classList.add('out');rd.classList.add('mv');start();
    an=fly.animate(up?z:z.reverse(),{duration:up?460:400,easing:'cubic-bezier(.3,.05,.12,1)',fill:'both'});
    const end=()=>{if(r===run){run++;settle()}};an.onfinish=end;setTimeout(end,700)})};
  const open=(i,h,quick)=>{on=true;leaving=false;t0=performance.now();half=[h||'',i];build();lock(true);go(seat(i,h),true);
   const up=()=>{rd.classList.add('on');rd.focus({preventScroll:true})};if(quick)up();else trip(true,up)};
  const shut=()=>{on=leaving=false;free();lock(false);if(location.hash)try{history.replaceState(history.state,'',location.pathname+location.search)}catch(_){}
   const a=A[F[k][0]],q=a.getBoundingClientRect();if(q.top<58||q.bottom>innerHeight)scrollTo({top:scrollY+q.top-Math.max(66,(innerHeight-q.height)/2),behavior:'instant'});
   // no ring round the page when a finger or a mouse opened it
   if(quiet){a.classList.add('quiet');a.addEventListener('blur',()=>a.classList.remove('quiet'),{once:true})}a.focus({preventScroll:true});trip(false,()=>rd.classList.remove('on'))};
  // an open page is a step in the browser's history, so back puts it down instead of leaving. the browser restores the scroll position just after, so wait for that
  const leave=()=>{if(!on||leaving)return;leaving=true;if(!pushed){shut();return}history.back();setTimeout(()=>{if(on&&leaving)shut()},500)};
  // work/book/#16r opens on that page: the number in its picture's name, and l or r for one half of a spread
  const look=()=>{const at=location.hash.slice(1),to=P.findIndex(p=>at===p[0]||at===p[0]+'l'||at===p[0]+'r');if(to<0)return false;const h=at===P[to][0]+'r'?'r':'l';pushed=false;if(on)go(seat(to,h),true);else open(to,h,true);return true};
  addEventListener('popstate',e=>{const f=e.state&&e.state.leaf;if(f){if(!on){pushed=true;open(f[0],f[1])}}else if(look())return;
   else if(on)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!on)return;shut();if(e.hasUAVisualTransition){run++;settle();rd.classList.remove('on')}}))});
  pg.addEventListener('click',e=>{const a=e.target.closest('.lf');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(on)return;
   build();const i=+a.dataset.i,q=a.getBoundingClientRect(),h=e.detail&&e.clientX>q.left+q.width/2?'r':'l';k=seat(i,h);quiet=e.detail>0;pushed=past('pushState');open(i,h)});
  rs.addEventListener('scroll',()=>{const W=rs.clientWidth,n=Math.round(rs.scrollLeft/W);if(!on||!W)return;if(aim>=0){if(Math.abs(rs.scrollLeft-aim*W)<2)aim=-1;return}if(n!==k&&F[n]&&Math.abs(rs.scrollLeft-n*W)<W*.3){k=n;say()}},{passive:true});
  rs.addEventListener('pointerdown',()=>{aim=-1});
  // a double click in the rows only opens the page
  const vv=window.visualViewport;rs.addEventListener('click',e=>{if(performance.now()-t0>450&&!(vv&&vv.scale>1.02))go(k+(e.clientX<innerWidth/2?-1:1))});
  rs.addEventListener('pointermove',e=>rs.classList.toggle('lt',e.clientX<innerWidth/2));
  rd.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.dataset.d?go(k+ +b.dataset.d):leave()});
  addEventListener('resize',()=>{if(!on)return;const [i,h]=F[k];build();go(seat(i,h||half[0]),true)});
  addEventListener('keydown',e=>{if(!on||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key==='Escape'){e.preventDefault();leave()}else if(d){e.preventDefault();go(k+d)}});
  // after a reload the page is still open
  const was=history.state&&history.state.leaf;if(was&&P[was[0]]){pushed=true;open(was[0],was[1],true);return}
  if(look()&&!rs.querySelectorAll('img')[k].complete)hold()};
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
  if(s&&s.pages)reader(leaves(s));
  pg.querySelectorAll('.hm').forEach(seams);
  addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;e.preventDefault();
   const ref=document.referrer;let same=false;try{same=new URL(ref).origin===location.origin}catch(_){}
   if(same&&depth>1)history.back();else location.href=HOME+'#index'})}}
