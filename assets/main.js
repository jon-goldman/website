// the main page: spreads, how each was made, the book, lately, the index
{
const no=id=>{const n=ix.findIndex(r=>r.id===id);return n<0?'':String(n+1).padStart(2,'0')};
// each work is a plate in a catalogue: its number, the work on a grey mat, then a label in three columns
// (title and facts | inks and what you can do | what it is)
const cap=s=>`<div class="cap"><div class="ca"><h3>${esc(s.t)}</h3><div class="m">${esc(s.m)}</div></div><div class="cb">${s.inks?`<div class="inks m">${s.inks.map(n=>`<span>${dot(n)}${esc(n)}</span>`).join('')}</div>`:''}${s.pages?`<div class="bkbar m" role="group" aria-label="turn the pages"><button type="button" data-d="-1" disabled>back</button><span class="bkn" aria-live="polite">cover</span><button type="button" data-d="1">open</button></div>`:''}<div class="acts">${s.make?`<button class="open" type="button" aria-expanded="false" data-make="${s.id}">${s.makeLabel||'more views'}</button>`:''}<a href="work/${s.id}/">full page</a>${s.link?`<a href="${s.link[0]}">${esc(s.link[1])}</a>`:''}</div></div><div class="cc">${s.p.map(x=>`<p>${x}</p>`).join('')}</div></div>`;
const art=s=>{
 if(s.kind==='book')return `<div class="pic"><div class="bk shut" tabindex="0" role="group" aria-roledescription="book" aria-label="${esc(s.t)}, cover"><img class="bkcov" src="${I(s.img)}" alt="${esc(s.alt)}"><div class="bkb"><div class="pg pl"><img alt=""></div><div class="pg pr"><img alt=""></div><div class="leaf" aria-hidden="true"><div class="fc f"><img alt=""></div><div class="fc b"><img alt=""></div></div></div></div></div>`;
 if(s.kind==='words')return `<div class="pic words"><q>${s.line}</q><span class="m">${esc(s.sub)}</span></div>`;
 if(s.kind==='tri')return `<div class="pic"><div class="tri">${s.imgs.map((n,i)=>`<div class="stage"><img class="base" src="${I(n)}" alt="${esc(s.alts[i])}" loading="lazy"></div>`).join('')}</div></div>`;
 return `<div class="pic"><div class="stage"><img class="base" src="${I(s.img)}" alt="${esc(s.alt)}" loading="lazy">${s.loop&&!s.loopOnCover?`<video class="mov" ${s.scrub?'data-scrub data-src':'src'}="img/${s.loop}.mp4" muted ${s.scrub?'':'loop '}playsinline preload="none" aria-hidden="true"></video>`:''}</div></div>`;
};
// how big the work sits on its mat. prints keep their true size against each other (green water, the tallest, is the biggest)
const K={xl:.84,lg:.74,md:.62,sm:.5,wd7:.62,bk9:.8};
const k=s=>s.h?s.h/TALL*.84:s.kind==='tri'?.66:K[s.size]||.74;
const obj=s=>/ceramics/.test(s.m),riso=s=>/risograph/.test(s.m);
document.getElementById('work').innerHTML=S.map(s=>`<section class="plate fade k-${s.kind}${obj(s)?' obj':''}${s.paper||riso(s)?' spk':''}" id="${s.id}" aria-label="${esc(s.t)}" style="--k:${k(s).toFixed(3)}"><div class="pno" aria-hidden="true">${no(s.id)}</div><div class="mat">${art(s)}</div>${cap(s)}</section>`).join('');
// the contents on the title page: every plate, by number
{const t=document.getElementById('toc');if(t)t.innerHTML=ix.map((r,i)=>`<li${r.s?'':' class="np"'}><a href="${r.s?'#'+r.id:'work/'+r.id+'/'}"><span class="m">${r.s?'pl.':'no.'} ${String(i+1).padStart(2,'0')}</span><span>${esc(r.t)}</span><span class="m">${esc(r.y)}</span></a></li>`).join('')}
// robin hood comes right after the thesis, which names it
{const b=document.querySelector('.before'),t=document.getElementById('thesis');if(b&&t)t.after(b)}
// the cover film holds still for anyone who asked for less motion
{const v=document.querySelector('.cover video');if(v&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause()}}
// captions line up with the ink, not with the white paper margin the scan keeps
// (the label sits under the mat now, so nothing needs lining up with the ink)
const lineUp=()=>{};
document.querySelectorAll('.base').forEach(im=>im.complete?0:im.addEventListener('load',lineUp,{once:true}));
addEventListener('resize',lineUp);lineUp();
// how it was made. prints come apart ink by ink, each pass its own see-through sheet above the paper,
// the same view as backyard press club's print pages. objects turn to their other views.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const eqRow=(plates,print,inks)=>plates.map((n,k)=>(k?'<span class="op" aria-hidden="true">+</span>':'')+`<figure><span class="sheet"><img src="${L(n)}" alt="${esc(inks[k])} plate" loading="lazy"></span><figcaption class="m">${dot(inks[k])}${esc(inks[k])}</figcaption></figure>`).join('')+`<span class="op" aria-hidden="true">=</span><figure><span class="sheet"><img src="${I(print)}" alt="" loading="lazy"></span><figcaption class="m">the print</figcaption></figure>`;
function buildEq(s,sec){let eq=sec.querySelector('.eq');if(eq)return eq;eq=document.createElement('div');eq.className='eq';
 const rows=s.kind==='tri'?s.groups.map((g,i)=>({p:s.make.filter(m=>m[0].startsWith(g)),img:s.imgs[i]})):[{p:s.make,img:s.img}];
 const n=rows[0].p.length;eq.style.gridTemplateColumns=Array(n).fill('minmax(0,1fr)').join(' auto ')+' auto minmax(0,1fr)';
 eq.innerHTML=rows.map(r=>eqRow(r.p.map(m=>m[0]),r.img,r.p.map(inkOf))).join('');
 sec.querySelector('.pic').after(eq);return eq}
const swap=(img,src)=>{if(img.getAttribute('src')===src)return;img.style.opacity=0;setTimeout(()=>{img.src=src;(img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(()=>img.style.opacity=1)},still?0:200)};
const inkOf=m=>m[1].split(' · ').pop();
function build3d(stage,layers,ins){
 let st=stage.querySelector('.s3');if(st)return st;
 const [t,r,b,l]=ins.map(v=>v/100);
 const o=`${((.5-l)/(1-l-r)*100).toFixed(2)}% ${((.5-t)/(1-t-b)*100).toFixed(2)}%`;
 st=document.createElement('div');st.className='s3';st.setAttribute('aria-hidden','true');st.style.setProperty('--n',layers.length+1);
 st.innerHTML=`<span class="sh paper" data-i="0" style="--i:0"></span>`+layers.map((n,k)=>`<span class="sh ink" data-i="${k+1}" style="--i:${k+1};inset:${ins.map(v=>v+'%').join(' ')};transform-origin:${o}"><img src="${L(n)}" alt=""></span>`).join('');
 stage.appendChild(st);
 if(!still&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  stage.parentNode.addEventListener('pointermove',e=>{if(!stage.classList.contains('apart'))return;const q=stage.getBoundingClientRect();
   st.style.setProperty('--rz',(-34+((e.clientX-q.left)/q.width-.5)*10).toFixed(2)+'deg');st.style.setProperty('--rx',(56-((e.clientY-q.top)/q.height-.5)*8).toFixed(2)+'deg')});
  stage.parentNode.addEventListener('pointerleave',()=>{st.style.removeProperty('--rz');st.style.removeProperty('--rx')});
 }
 return st;
}
document.getElementById('work').addEventListener('click',e=>{
 const b=e.target.closest('[data-make]');if(!b)return;
 const s=S.find(x=>x.id===b.dataset.make),sec=document.getElementById(s.id),label=s.makeLabel||'more views';
 const stages=[...sec.querySelectorAll('.stage')],print=s.kind==='tri'||!!s.make[0][2];
 let bar=sec.querySelector('.steps');
 if(bar){bar.remove();b.textContent=label;b.setAttribute('aria-expanded','false');
  if(print){sec.classList.remove('flat');lineUp();stages.forEach(sg=>sg.classList.remove('apart','focus'));setTimeout(()=>stages.forEach(sg=>sg.classList.remove('s3on')),still?0:950)}
  else bar._steps[0].go();
  return}
 let steps,pick;
 if(print){
  const per=s.kind==='tri'?s.groups.map(g=>s.make.filter(m=>m[0].startsWith(g))):[s.make];
  stages.forEach((sg,i)=>{build3d(sg,per[i].map(m=>m[0]),s.ins).style.setProperty('--gap',Math.round(Math.max(22,Math.min(80,sg.offsetHeight*.1)))+'px')});
  const focus=k=>stages.forEach(sg=>{sg.classList.toggle('focus',k!=null);sg.querySelectorAll('.sh').forEach(x=>x.classList.toggle('is-f',+x.dataset.i===k))});
  steps=[{label:'paper',k:0},...per[0].map((m,k)=>({label:s.kind==='tri'?'pass '+(k+1):(k+1)+' '+inkOf(m),dots:s.kind==='tri'?null:[inkOf(per[0][k])],k:k+1})),{label:'side by side',eq:1}];
  buildEq(s,sec);
  stages.forEach(sg=>sg.classList.add('s3on'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>stages.forEach(sg=>sg.classList.add('apart'))));
  pick=i=>{const was=bar.children[i].getAttribute('aria-pressed')==='true';[...bar.children].forEach((x,j)=>x.setAttribute('aria-pressed',!was&&j===i));sec.classList.toggle('flat',!was&&!!steps[i].eq);if(!was&&steps[i].eq){focus(null);return}focus(was?null:steps[i].k);lineUp()};
  b.textContent='put back';
 }else{
  steps=[{label:'as shown',go:()=>{stages[0].classList.remove('viewing');swap(stages[0].querySelector('.base'),I(s.img))}},...s.make.map(([n,c])=>({label:c,go:()=>{stages[0].classList.add('viewing');swap(stages[0].querySelector('.base'),I(n))}}))];
  pick=i=>{steps[i].go();[...bar.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i))};
  b.textContent='close';
 }
 bar=document.createElement('div');bar.className='steps m';bar.setAttribute('role','group');bar.setAttribute('aria-label',label+': '+s.t);bar._steps=steps;
 bar.innerHTML=steps.map((st,i)=>`<button type="button" data-i="${i}" aria-pressed="false">${(st.dots||[]).map(dot).join('')}${esc(st.label)}</button>`).join('');
 b.closest('.acts').after(bar);b.setAttribute('aria-expanded','true');
 bar.addEventListener('click',ev=>{const x=ev.target.closest('button');if(x)pick(+x.dataset.i)});
 if(print){bar.addEventListener('mouseover',ev=>{const x=ev.target.closest('button');if(x&&!steps[+x.dataset.i].eq&&!sec.classList.contains('flat')&&stages[0].classList.contains('apart')){stages.forEach(sg=>{sg.classList.add('focus');sg.querySelectorAll('.sh').forEach(y=>y.classList.toggle('is-f',+y.dataset.i===steps[+x.dataset.i].k))})}});
  bar.addEventListener('mouseleave',()=>{const on=[...bar.children].findIndex(x=>x.getAttribute('aria-pressed')==='true');const k=on>=0?steps[on].k:null;stages.forEach(sg=>{sg.classList.toggle('focus',k!=null);sg.querySelectorAll('.sh').forEach(y=>y.classList.toggle('is-f',k!=null&&+y.dataset.i===k))})})}
 bar.addEventListener('keydown',ev=>{if(!/Arrow(Left|Right)/.test(ev.key))return;const cur=[...bar.children].indexOf(document.activeElement);
  const n=(cur+(ev.key==='ArrowRight'?1:-1)+steps.length)%steps.length;bar.children[n].focus()});
 if(!print)pick(steps.length>1?1:0);
});
// the book turns one leaf at a time: the cover, the opening note, then each spread
document.querySelectorAll('.bk').forEach(bk=>{
 const sec=bk.closest('section'),s=S.find(x=>x.id===sec.id),bar=sec.querySelector('.bkbar'),[prev,next]=bar.querySelectorAll('button'),num=bar.querySelector('.bkn');
 const pl=bk.querySelector('.pl'),pr=bk.querySelector('.pr'),leaf=bk.querySelector('.leaf'),ff=leaf.querySelector('.f'),fb=leaf.querySelector('.b');
 const P=n=>({src:I('book-'+n),h:'p'});
 const st=[{L:null,R:null},{L:{src:I('book-paper'),h:'p'},R:P(s.pages[0][0]),c:s.pages[0][1]},...s.pages.slice(1).map(([n,c])=>({L:{src:I('book-'+n),h:'l'},R:{src:I('book-'+n),h:'r'},c}))];
 const last=st.length-1;let cur=0,busy=false,pend=0;
 const put=(el,f)=>{const im=el.querySelector('img');el.classList.toggle('on',!!f);el.classList.toggle('cov',!!(f&&f.cov));
  if(f&&f.src){if(im.getAttribute('src')!==f.src)im.src=f.src;im.dataset.h=f.h;im.alt=f.alt||''}else{im.removeAttribute('src');im.alt=''}};
 const load=f=>new Promise(r=>{if(!f||!f.src)return r();const i=new Image();i.onload=i.onerror=()=>r();i.src=f.src;if(i.complete)r()});
 const ready=b=>Promise.race([Promise.all([load(b.L),load(b.R)]),new Promise(r=>setTimeout(r,700))]);
 // thickness: the page block shows as stacked edges, more on the left as you read; the cover board edge in ochre
 const T=9,KR=['#c9b08c','#dcc8a8'];
 const edge=(n,dir,board)=>{const a=[];for(let i=1;i<=n;i++)a.push(`${(dir*i*.55).toFixed(2)}px ${(i*.6).toFixed(2)}px 0 ${i===n&&board?board:KR[i%2]}`);a.push(`${dir*n*.3}px ${n*.6+14}px 22px -14px rgba(40,28,14,.42)`);return a.join(',')};
 const thick=()=>{const l=cur===0?0:Math.round(T*cur/last),r=cur===0?T:T-l;
  pl.style.boxShadow=cur===0?'':edge(Math.max(1,l),-1,'#a88a66');pr.style.boxShadow=cur===0?'':edge(Math.max(1,r),1,'#a88a66');bk.classList.toggle('shut',cur===0)};
 const label=()=>{prev.disabled=cur===0;thick();next.textContent=cur===0?'open':cur===last?'close':'turn';
  num.textContent=cur===0?'cover':cur+' / '+last+' · '+st[cur].c;bk.setAttribute('aria-label',s.t+', '+(cur===0?'cover':'page '+cur+' of '+last+': '+st[cur].c))};
 const done=()=>{busy=false;if(pend){const d=pend;pend=0;step(d)}};
 const go=n=>{if(n===cur||n<0||n>last)return;const a=st[cur],b=st[n],fwd=n>cur;busy=true;cur=n;label();
  ready(b).then(()=>{
   if(still||a===st[0]||b===st[0]){if(b!==st[0]){put(pl,b.L);put(pr,b.R)}setTimeout(done,still?0:360);return}
   if(fwd){put(pr,b.R);put(ff,a.R);put(fb,b.L);leaf.className='leaf go'}else{put(pl,b.L);put(ff,a.L);put(fb,b.R);leaf.className='leaf go back'}
   leaf.offsetWidth;leaf.classList.add('turn');
   setTimeout(()=>{if(fwd)put(pl,b.L);else put(pr,b.R);leaf.className='leaf';const c=st[n+1];c&&load(c.R);done()},760)})};
 function step(d){if(busy){pend=d;return}go(cur===last&&d>0?0:cur+d)}
 bar.addEventListener('click',e=>{const x=e.target.closest('button');if(x)step(+x.dataset.d)});
 bk.addEventListener('click',e=>{const q=bk.getBoundingClientRect();step(cur>0&&e.clientX<q.left+q.width/2?-1:1)});
 bk.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='Enter'||e.key===' '){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
 label();
});
// the film loops on its own, a touch faster than it was shot
const RATE=1.2;
// (kept for later: a scrub mode, if a spread sets scrub:1)
document.querySelectorAll('.mov[data-scrub]').forEach(v=>{if(still||!('IntersectionObserver' in window))return;
 let near=false,shown=false,want=0,busy=false;const PX=220;
 const seek=()=>{if(!near||!v.duration||busy)return;const d=v.duration,t=((scrollY/PX)%d+d)%d;if(Math.abs(t-v.currentTime)<1/60)return;busy=true;want=t;v.currentTime=t};
 v.addEventListener('seeked',()=>{busy=false;if(!shown){shown=true;v.classList.add('on')}const d=v.duration,t=((scrollY/PX)%d+d)%d;if(Math.abs(t-want)>1/30)seek()});
 v.addEventListener('loadedmetadata',seek);
 new IntersectionObserver(es=>es.forEach(x=>{near=x.isIntersecting;if(near&&!v.getAttribute('src')){v.src=v.dataset.src;v.preload='auto';v.load()}if(near)seek()}),{rootMargin:'50% 0px'}).observe(v);
 let raf=0;addEventListener('scroll',()=>{if(!near||raf)return;raf=requestAnimationFrame(()=>{raf=0;seek()})},{passive:true})});
document.querySelectorAll('.mov:not([data-scrub])').forEach(v=>{if(still||!('IntersectionObserver' in window))return;
 v.defaultPlaybackRate=v.playbackRate=RATE;v.addEventListener('playing',()=>{v.playbackRate=RATE;v.classList.add('on')},{once:true});
 new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){const p=v.play();p&&p.catch&&p.catch(()=>{})}else v.pause()}),{threshold:.25}).observe(v)});
// spreads settle in as they arrive
const fades=document.querySelectorAll('.fade');
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});fades.forEach(f=>io.observe(f))}else fades.forEach(f=>f.classList.add('in'));
// lately: things made, plus the log that system-log/update-log.mjs rebuilds each morning
const MADE=[['2026-12-07','made','vessel, stoneware','vessel','tower'],['2026-12-07','showed','thesis review','thesis',''],['2026-11-17','made','coil cup','cup','cup-side'],['2026-10-16','made','glaze tests','vessel','glaze-all']];
const SNAP={updated:'2026-12-10',entries:[['2026-11-27','saved','an untitled image','https://www.are.na/block/2419994'],['2026-11-24','saved','compiling edge effects','https://www.are.na/block/24160052'],['2026-11-24','saved','critical publishing, critical media lab','https://www.are.na/block/29054414'],['2026-11-24','saved','whole earth index','https://www.are.na/block/24155220'],['2026-11-24','saved','metahaven','https://www.are.na/block/583768'],['2026-11-24','saved','silk screen concert poster, pedro “monky” rojas mesa','https://www.are.na/block/46424922'],['2026-11-24','saved','the black experience in design (2022)','https://www.are.na/block/26006655']]};
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const fmt=d=>{const[,m,dd]=d.split('-');return MON[+m-1]+' '+(+dd)};
// the grid shows whole rows only, so it ends square instead of trailing off. the oldest saves drop first; things i made always stay
const fillRows=()=>{const ol=document.getElementById('log'),li=[...ol.children];li.forEach(x=>x.hidden=false);
 // on a computer the sheet takes 6 to 8 across, whichever leaves the fewest out
 if(matchMedia('(min-width: 1101px)').matches){const n=li.length,best=[8,7,6].reduce((b,c)=>n%c<n%b?c:b);ol.style.gridTemplateColumns=`repeat(${best},minmax(0,1fr))`}else ol.style.gridTemplateColumns='';
 const c=getComputedStyle(ol).gridTemplateColumns.split(' ').length;let drop=li.length>c?li.length%c:0;
 for(let i=li.length-1;i>=0&&drop>0;i--)if(!li[i].classList.contains('mine')){li[i].hidden=true;drop--}};
addEventListener('resize',()=>fillRows());
const drawLog=log=>{
const rows=[...MADE.map(([d,a,t,id,i])=>({d,k:1,a,t,h:'#'+id,i})),...log.entries.map(e=>({d:e[0],k:0,a:e[1],t:e[2],h:e[3],th:e[4],src:e.s}))].sort((x,y)=>y.d.localeCompare(x.d)||y.k-x.k);
document.getElementById('log').innerHTML=rows.map(r=>{const ext=/^https?:/.test(r.h),tgt=ext?' target="_blank" rel="noopener"':'';
  const bare=/^(image|untitled|an untitled image)$/.test(r.t),pic=r.i?I(r.i):r.th;
  // every save shows its picture when are.na has one; only a save with no picture is set as words, on a pale ground
  const tile=pic?`<span class="tile"><img src="${esc(pic)}" alt="${bare?'a saved image':''}" loading="lazy"></span>`:`<span class="tile t">${esc(r.t)}</span>`;
  return `<li${r.k?' class="mine"':''}><a href="${esc(r.h)}"${tgt}>${tile}<span class="m">${fmt(r.d)} · ${ext?esc(r.src||'are.na'):esc(r.a)}</span>${pic&&!bare?`<span class="nm">${esc(r.t)}</span>`:''}</a></li>`}).join('');
fillRows();
document.getElementById('syn').textContent='what i make, and what i save to are.na and watch on letterboxd, newest first. it syncs each morning, last on '+fmt(log.updated)+'.';
};
drawLog(SNAP);
fetch('system-log/entries.json').then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.entries)return;
 drawLog({updated:j.updated.slice(0,10),entries:j.entries.map(e=>[e.date,e.action,String(e.item).toLowerCase(),e.url,e.thumb||null,e.source]).map(([d,a,t,u,th,s])=>Object.assign([d,a,t,u,th],{s}))})}).catch(()=>{});
// index
const rowsEl=document.getElementById('rows'),pv=document.getElementById('pv');
rowsEl.innerHTML=ix.map((r,i)=>{const inner=`<span class="m">${String(i+1).padStart(2,'0')}</span><span><span class="tt">${esc(r.t)}</span><span class="k">${esc(r.m)}</span></span><span class="m">${esc(r.y)}</span>`;
  return `<li><a class="row" href="work/${r.id}/" data-n="${i}">${inner}</a></li>`}).join('');
const peek=n=>{const r=ix[n];if(!r||!(r.pic||r.line)){pv.classList.remove('on');return}
  pv.innerHTML=r.pic?`<img src="${I(r.pic)}" alt="">`:`<q>${r.line}</q>`;pv.offsetWidth;pv.classList.add('on')};
// running head: on a computer the bar names the work you are on, like the running head of a printed book
{const rh=document.getElementById('rh'),secs=[...document.querySelectorAll('#work>section,main~section.end')];let q=0;
 const name=sec=>{const n=ix.findIndex(r=>r.id===sec.id);return n>=0?String(n+1).padStart(2,'0')+' · '+ix[n].t:(sec.querySelector('h2')||{}).textContent||''};
 const run=()=>{q=0;const y=innerHeight*.45;let cur=null;for(const s of secs){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){cur=s;break}}
  const t=cur?name(cur):'';if(rh.textContent!==t){rh.classList.remove('on');rh.textContent=t;if(t){rh.offsetWidth;rh.classList.add('on')}}};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(run)},{passive:true});run()}
rowsEl.addEventListener('mouseover',e=>{const x=e.target.closest('[data-n]');if(x)peek(+x.dataset.n)});
rowsEl.addEventListener('focusin',e=>{const x=e.target.closest('[data-n]');if(x)peek(+x.dataset.n)});
// it opens on the first work and keeps the last one you pointed at, so the column is never empty
peek(0);
}
// the sticky bar shows the paper under it: how strongly the speckletone sheet shows at the bar, and where its texture sits
{const hd=document.querySelector('header'),sh=[...document.querySelectorAll('.spk')];let q=0;
 const paint=()=>{q=0;const y=hd.offsetHeight/2,F=innerWidth<=820?80:Math.min(160,Math.max(96,innerHeight*.14));let a=0,py=0;
  for(const s of sh){const r=s.getBoundingClientRect();if(y<r.top||y>r.bottom)continue;
   const inTop=!(s.previousElementSibling&&s.previousElementSibling.classList.contains('spk')),inBot=!(s.nextElementSibling&&s.nextElementSibling.classList.contains('spk'));
   a=Math.min(inTop?(y-r.top)/F:1,inBot?(r.bottom-y)/F:1,1);py=r.top;break}
  hd.style.setProperty('--pa',Math.max(0,a).toFixed(3));hd.style.setProperty('--py',py.toFixed(1)+'px')};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(paint)},{passive:true});addEventListener('resize',paint);paint()}

// the name sits large on the cover; the bar only carries it once the cover has scrolled away
{const mast=document.getElementById('mast'),hd=document.querySelector('header');
 if(mast&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>hd.classList.toggle('atop',e.isIntersecting),{rootMargin:'-58px 0px 0px 0px'}).observe(mast);else hd.classList.remove('atop')}
