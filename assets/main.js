// the main page: spreads, how each was made, the book, lately, the index
{
const no=id=>{const n=ix.findIndex(r=>r.id===id);return n<0?'':String(n+1).padStart(2,'0')};
// each work is a plate in a catalogue: its number, the work on a grey mat, then a label in three columns
// (title and facts | inks and what you can do | what it is)
const cap=s=>`<div class="cap"><div class="ca"><h3>${esc(s.t)}</h3><div class="m">${esc(s.m)}</div></div><div class="cb">${s.inks?`<div class="inks m">${s.inks.map(n=>`<span>${dot(n)}${esc(n)}</span>`).join('')}</div>`:''}<div class="acts">${s.make?`<button class="open" type="button" aria-expanded="false" data-make="${s.id}">${s.makeLabel||'more views'}</button>`:''}<a href="work/${s.id}/">full page</a>${s.link?`<a href="${s.link[0]}">${esc(s.link[1])}</a>`:''}</div>${s.pages?`<div class="bkbar m" role="group" aria-label="turn the pages"><button type="button" data-d="-1">back</button><span class="bkn"></span><button type="button" data-d="1">turn</button><span class="cp" aria-live="polite"></span></div>`:''}</div><div class="cc">${s.p.map(x=>`<p>${x}</p>`).join('')}</div></div>`;
// the shape of a picture, so its place is held before it loads
const ar=wh=>`style="--ar:${(wh[0]/wh[1]).toFixed(4)}"`;
const art=s=>{
 if(s.kind==='book'){const f=[['cover','the cover'],...s.pages];return `<div class="pic"><div class="bk" role="group" aria-roledescription="book"><img class="bkcov" alt="${esc(s.alt)}"><div class="bkb"><div class="pg pl"><img alt="" loading="lazy"></div><div class="pg pr"><img alt="" loading="lazy"></div><div class="leaf" aria-hidden="true"><div class="fc f"><img alt=""></div><div class="fc b"><img alt=""></div></div></div></div><ol class="bks" aria-label="every spread">${f.map(([n,c],i)=>`<li><button type="button" data-n="${i}" tabindex="-1" aria-label="${esc((i?i+', ':'')+c)}" title="${esc(c)}"><img src="${I('book-s-'+n)}" alt="" width="480" height="312" loading="lazy"></button></li>`).join('')}</ol></div>`}
 if(s.kind==='words')return `<div class="pic words"><q>${s.line}</q><span class="m">${esc(s.sub)}</span></div>`;
 if(s.kind==='tri')return `<div class="pic"><div class="tri">${s.imgs.map((n,i)=>`<div class="stage" ${ar(s.wh[i])}><img class="base" src="${I(n)}" alt="${esc(s.alts[i])}" loading="lazy"></div>`).join('')}</div></div>`;
 return `<div class="pic"><div class="stage" ${ar(s.wh)}><img class="base" src="${I(s.img)}" alt="${esc(s.alt)}" loading="lazy">${s.loop&&!s.loopOnCover?`<video class="mov" ${s.scrub?'data-scrub data-src':'src'}="img/${s.loop}.mp4" muted ${s.scrub?'':'loop '}playsinline preload="none" aria-hidden="true"></video>`:''}</div></div>`;
};
// how big the work sits on its mat. prints keep their true size against each other (green water, the tallest, is the biggest)
const K={xl:.84,lg:.74,md:.62,sm:.5,wd7:.62,bk9:.8};
const k=s=>s.h?s.h/TALL*.84:s.kind==='tri'?.66:K[s.size]||.74;
const riso=s=>/risograph/.test(s.m);
const plate=s=>`<section class="plate fade k-${s.kind}${s.paper||riso(s)?' spk':''}" id="${s.id}" aria-label="${esc(s.t)}" style="--k:${k(s).toFixed(3)}"><div class="pno" aria-hidden="true">${no(s.id)}</div><div class="mat">${art(s)}</div>${cap(s)}</section>`;
// the prints, one after another in S, share a wall: they hang together under one label. a name in the label goes to its page, a print comes off the wall
const hung=S.filter(s=>WALL.at[s.id]),size=s=>(s.m.match(/[\d.]+ × [\d.]+ in/)||[''])[0];
const wall=`<div class="wall spk fade" style="--ww:${WALL.wide[0]};--wh:${WALL.wide[1]};--pw:${WALL.phone[0]};--ph:${WALL.phone[1]}"><div class="wl"><div class="pno" aria-hidden="true">${no(hung[0].id)}–${no(hung[hung.length-1].id)}</div><ol>${hung.map(s=>`<li><h3><a href="work/${s.id}/" data-p="${s.id}"><span class="m">${no(s.id)}</span><span class="tt">${esc(s.t)}</span><span class="m sz">${size(s)}</span></a></h3></li>`).join('')}</ol></div>${hung.map(plate).join('')}</div>`;
// everything made of clay stands on one floor under one label, each picture a way in to its work's page
const stood=S.filter(s=>s.kind==='pots');
const floor=`<div class="floor fade"><div class="wl"><div class="pno" aria-hidden="true">${no(stood[0].id)}–${no(stood[stood.length-1].id)}</div><ol>${stood.map(s=>`<li><h3><a href="work/${s.id}/" data-p="${s.id}"><span class="m">${no(s.id)}</span><span class="tt">${esc(s.tt||s.t)}</span></a></h3></li>`).join('')}</ol></div>${stood.map(s=>`<section id="${s.id}" aria-label="${esc(s.t)}">${Object.entries(FLOOR.at).filter(([,p])=>p[0]===s.id).map(([n])=>`<div class="stage" data-n="${n}"><img class="base" src="${I(n)}" alt="${esc([...s.sides,...(s.make||[])].find(x=>x[0]===n)[1])}" loading="lazy"><a class="go" href="work/${s.id}/" data-p="${s.id}" tabindex="-1" aria-hidden="true"></a></div>`).join('')}</section>`).join('')}</div>`;
document.getElementById('work').innerHTML=S.map(s=>s===hung[0]?wall:s===stood[0]?floor:hung.includes(s)||stood.includes(s)?'':plate(s)).join('');
// the scans keep their white margins, so each sheet is set back by its own to land the ink where WALL says. --under marks the prints that hang below the label, wide and on a phone.
// each plate keeps its top (--ty, --tp), so a link to it scrolls on down when the wall is taller than the window
hung.forEach(s=>{const sec=document.getElementById(s.id),at=WALL.at[s.id];sec.style.cssText+=`;--ty:${at[0][1][1]};--tp:${at[0][2][1]};--uy:${+(s.id==='water')};--up:${+(s.id!=='water')}`;
 sec.querySelectorAll('.stage').forEach((g,i)=>{const [w,a,b,[W,H],[t,r,,l]]=at[i],q=w*100/(100-l-r),dx=q*l/100,dy=q*H/W*t/100,v=n=>n.toFixed(3);
  g.style.cssText+=`;--w:${v(q)};--x:${v(a[0]-dx)};--y:${v(a[1]-dy)};--px:${v(b[0]-dx)};--py:${v(b[1]-dy)}`;
  g.insertAdjacentHTML('beforeend',`<a class="go" href="work/${s.id}/" data-p="${s.id}"></a>`)})});
{const w=document.querySelector('.wall'),wl=w.querySelector('.wl'),ph=matchMedia('(max-width:820px) and (orientation:portrait)');
 // point at a print and its title is underlined
 const mark=id=>w.querySelectorAll('.wl a').forEach(a=>a.classList.toggle('on',a.dataset.p===id));
 w.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const a=e.target.closest('[data-p]');mark(a&&a.dataset.p)});w.addEventListener('mouseleave',()=>mark());addEventListener('pagehide',()=>mark());
 // the label has a hole to stand in, above green water or above the trees. when its text is set larger than that, the prints under it move down
 const g=w.querySelector('.stage'),fit=()=>{const u=g.offsetWidth/g.style.getPropertyValue('--w'),hole=(ph.matches?WALL.at.trees[0][2][1]:WALL.at.water[0][1][1])*u;w.style.setProperty('--push',Math.max(0,Math.ceil(wl.offsetHeight+8-hole))+'px')};
 fit();if('ResizeObserver' in window){const o=new ResizeObserver(fit);o.observe(wl);o.observe(w)}}
// stand the clay on its floor: every row's feet on one line, everything in inches (--u is one). a picture is set back by its own white edges, so it is the thing in it that lands there
{const w=document.querySelector('.floor'),wl=w.querySelector('.wl'),ph=matchMedia('(max-width:820px) and (orientation:portrait)');
 const T=Object.fromEntries(Object.entries(FLOOR.at).map(([n,[,by,px,[W,H],[l,t,r,f]]])=>{const k=px/SIZE[by];return [n,{w:(r-l)/k,h:(f-t)/k,W:W/k,H:H/k,l:l/k,t:t/k}]}));
 const sum=(a,f)=>a.reduce((x,n)=>x+f(T[n]),0),tall=a=>Math.max(...a.map(n=>T[n].h)),across=(rows,gap)=>Math.max(...rows.map(a=>sum(a,t=>t.w)+gap*(a.length-1)));
 // x and y of every picture, row by row. LOW is the room under a row for its shadows
 const LOW=1.9,lay=(rows,W)=>{const at={};let y=0;rows.forEach(a=>{const gap=(W-sum(a,t=>t.w))/(a.length-1);let x=0;y+=tall(a);a.forEach(n=>{const t=T[n];at[n]=[x-t.l,y-t.h-t.t];x+=t.w+gap});y+=LOW});return [at,y-LOW]};
 const ww=across(FLOOR.wide,FLOOR.gap),pw=across(FLOOR.phone,.9),[A,wh]=lay(FLOOR.wide,ww),[B,hh]=lay(FLOOR.phone,pw),v=n=>n.toFixed(3);
 w.style.cssText=`--ww:${v(ww)};--wh:${v(wh)};--pw:${v(pw)};--hh:${v(hh)}`;
 w.querySelectorAll('.stage').forEach(g=>{const n=g.dataset.n,t=T[n],a=A[n],b=B[n],put=(c,p)=>p?`--${c}x:${v(p[0])};--${c}y:${v(p[1])};`:'';g.classList.toggle('po',!a);
  g.style.cssText=`--w:${v(t.W)};--ar:${v(t.W/t.H)};${put('',a)}${put('p',b)}`;g.querySelector('.go').style.cssText=['left',t.l,'top',t.t,'width',t.w,'height',t.h].map((x,i)=>i%2?`:calc(${v(x)}*var(--u));`:x).join('')});
 // on a phone a link to the cup goes on down to its row
 stood.forEach(s=>{const row=FLOOR.phone.findIndex(a=>FLOOR.at[a[0]][0]===s.id);document.getElementById(s.id).style.setProperty('--tp',v(FLOOR.phone.slice(0,row).reduce((y,a)=>y+tall(a)+LOW,0)))});
 // the label stands in the space over the low things on the left. when there is too little, or on a phone, the floor moves down
 const vs=FLOOR.wide[0].findIndex(n=>T[n].h>wh-.1),hole=vs?wh-tall(FLOOR.wide[0].slice(0,vs)):0,fit=()=>{const u=w.querySelector('.stage').offsetWidth/T[w.querySelector('.stage').dataset.n].W;w.style.setProperty('--push',Math.max(0,Math.ceil(wl.offsetHeight+(ph.matches?24:16)-(ph.matches?0:hole*u)))+'px')};
 // however large its text, the label stops short of the first tall thing (--lx)
 w.style.setProperty('--lx',v(vs?A[FLOOR.wide[0][vs]][0]+T[FLOOR.wide[0][vs]].l:ww));
 fit();if('ResizeObserver' in window){const o=new ResizeObserver(fit);o.observe(wl);o.observe(w)}
 const mark=id=>w.querySelectorAll('.wl a').forEach(a=>a.classList.toggle('on',a.dataset.p===id));
 w.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const a=e.target.closest('[data-p]');mark(a&&a.dataset.p)});w.addEventListener('mouseleave',()=>mark());addEventListener('pagehide',()=>mark())}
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
const swap=(img,src)=>{if(img.getAttribute('src')===src)return;img.style.opacity=0;setTimeout(()=>{img.src=src;(img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(img.naturalWidth)img.parentNode.style.setProperty('--ar',(img.naturalWidth/img.naturalHeight).toFixed(4));img.style.opacity=1})},still?0:200)};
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
// press a print and that one sheet comes off the wall, on the same paper, as large as the window lets it be. swipe, or the arrow keys, for the next one.
// press it again, pull it down, or go back (esc, or the browser's own back) and it returns to its place. opened with cmd or ctrl, or with no script, a print is a plain link to its page.
// the paper, the print and the label are each fixed to the window, with nothing round them that isolates, so the print multiplies into the paper the whole way
{const N=n=>document.createElement(n),root=document.documentElement,w=document.querySelector('.wall'),off=N('div'),rest=[...document.body.children].filter(x=>x.tagName!=='SCRIPT');
 off.className='off';off.tabIndex=-1;off.setAttribute('role','dialog');off.setAttribute('aria-modal','true');
 off.innerHTML='<div class="offp"></div><img class="offi" alt="" draggable="false"><div class="offl"><h3></h3><div class="m"></div><div class="acts"><button type="button" data-d="1">next</button><button type="button" data-d="0">put it back</button><a>full page</a></div></div>';
 document.body.append(off);
 const [pp,im,lb]=off.children;
 // every print on the wall, with its facts one by one. each tree is named by its own two inks
 const P=[...w.querySelectorAll('.stage')].map(g=>{const sec=g.closest('.plate'),s=S.find(x=>x.id===sec.id),i=[...sec.querySelectorAll('.stage')].indexOf(g);
  const ink=s.kind==='tri'?s.make.filter(m=>m[0].startsWith(s.groups[i])).map(inkOf).join(' and '):'',go=g.querySelector('.go');
  const facts=s.m.split(' · ').flatMap(x=>/^risograph/.test(x)?x.split(', '):[x]).map(x=>x==='three colorways'?ink:x);
  go.setAttribute('aria-label',s.t+(ink?', '+ink:'')+', larger');return {g,s,go,ink,facts,b:g.querySelector('.base'),at:WALL.at[s.id][i]}});
 const GO='transform .6s cubic-bezier(.3,.05,.12,1)',move=(t,how)=>{im.style.transition=still||!how?'none':how;im.style.transform=t};
 let cur=-1,to=-1,box,run=0,t0=0,pushed=false,leaving=false,turned=false,quiet=false;
 // each new move calls off whatever the last one still had waiting
 const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),still?0:ms)};
 const ready=f=>{const r=run;Promise.race([im.decode().catch(()=>{}),new Promise(y=>setTimeout(y,600))]).then(()=>r===run&&f())};
 // the window decides the size: the label stands beside the print in a wide window, under it in a tall one. the scan's white margins may hang past the edge, the ink never does
 const place=()=>{const [,,,[nw,nh],[t,r,b,l]]=P[cur].at,W=pp.offsetWidth,H=pp.offsetHeight,mar=Math.max(16,(W-Math.min(1440,W*.92))/2);let x,y,k;
  if(W>H){lb.style.cssText='left:0;bottom:0;width:190px';const lw=Math.max(190,lb.scrollWidth),g=30;k=Math.min((W-mar-lw-g-18)/nw,(H-28)/nh);x=Math.max(mar+lw+g-l*nw*k/100,(W-nw*k)/2);y=(H-nh*k)/2;
   lb.style.cssText=`left:${Math.max(mar,x+l*nw*k/100-lw-g)}px;width:${lw}px;bottom:${H-y-nh*k*(1-b/100)}px`;const up=8-lb.offsetTop;if(up>0)lb.style.bottom=parseFloat(lb.style.bottom)-up+'px'}
  else{lb.style.cssText=`left:4vw;right:4vw;top:0`;const lh=lb.offsetHeight+10,g=10;k=Math.min(W*.92/(1-(l+r)/100)/nw,(H-lh-g-12)/(nh*(1-t/100)));x=W*.04-l*nw*k/100;y=Math.max(12-t*nh*k/100,(H-lh-g-nh*k*(1+t/100))/2);
   lb.style.top=y+nh*k+g+'px'}
  box={x,y,w:nw*k,h:nh*k};Object.assign(im.style,{left:x+'px',top:y+'px',width:box.w+'px',height:box.h+'px'})};
 const home=p=>{const q=p.b.getBoundingClientRect();return `translate(${q.left-box.x}px,${q.top-box.y}px) scale(${q.width/box.w})`};
 const show=()=>{const p=P[cur];im.src=p.b.currentSrc||p.b.src;im.alt=p.b.alt;lb.querySelector('h3').textContent=p.s.t;lb.querySelector('.m').innerHTML=p.facts.map(x=>`<i>${esc(x)}</i>`).join(' ');lb.querySelector('a').href=`work/${p.s.id}/`;
  off.setAttribute('aria-label',`${p.s.t}${p.ink?', '+p.ink:''}, print ${cur+1} of ${P.length}`);place()};
 const gone=()=>P.forEach((p,i)=>p.g.classList.toggle('gone',i===cur));
 const label=ms=>later(ms,()=>off.classList.add('lab'));
 const lock=on=>{const sb=innerWidth-root.clientWidth;root.style.overflow=on?'hidden':'';document.body.style.paddingRight=on&&sb?sb+'px':'';rest.forEach(x=>{x.inert=on})};
 // it is back in its place and the paper has faded: the print on the wall takes over
 const done=()=>{run++;off.classList.remove('on','bye','lab');gone();lock(false);im.style.transform='none'};
 const open=(i,quick)=>{if(off.matches('.on,.bye'))done();run++;cur=i;to=-1;nx=null;t0=performance.now();leaving=turned=false;show();
  ready(()=>{move(home(P[cur]));gone();lock(true);off.classList.add('on');off.focus({preventScroll:true});im.offsetWidth;
   if(quick){move('none');off.classList.add('lab');return}
   requestAnimationFrame(()=>{move('none',GO+' .08s');label(420)})})};
 const shut=()=>{const p=P[cur];run++;leaving=false;cur=to=-1;off.classList.remove('lab');off.classList.add('bye');rest.forEach(x=>{x.inert=false});
  const q=p.b.getBoundingClientRect();if(turned&&(q.top<60||q.bottom>innerHeight))scrollTo({top:scrollY+q.top-Math.max(82,(innerHeight-q.height)/2),behavior:'instant'});
  if(quiet){p.go.classList.add('quiet');p.go.addEventListener('blur',()=>p.go.classList.remove('quiet'),{once:true})}
  p.go.focus({preventScroll:true});move(home(p),GO);later(610,()=>{off.classList.remove('on');later(230,done)})};
 // an open print is a step in the browser's history, so back puts it back on the wall instead of leaving the site
 const past=(how,i)=>{try{history[how]({off:i},'');return true}catch(_){return false}};
 const leave=()=>{if(cur<0||leaving)return;leaving=true;if(!pushed){shut();return}const r=run;history.back();setTimeout(()=>r===run&&cur>=0&&shut(),500)};
 addEventListener('popstate',e=>{const n=e.state&&e.state.off;if(P[n]){if(cur<0){pushed=true;open(n)}}
  // the browser puts the old scroll position back just after this. if the window has changed shape since, wait for that, then find the print again
  // where the browser has already slid the page back in by itself, there is nothing left to show
  else if(cur>=0){if(e.hasUAVisualTransition){shut();done()}else if(turned)requestAnimationFrame(()=>requestAnimationFrame(()=>cur>=0&&shut()));else shut()}});
 // on to the next: this sheet slides off one side and the next one in from the other. more presses while it moves only change where it lands
 const step=d=>{if(cur<0||leaving)return;const busy=to>=0;to=((busy?to:cur)+d+P.length)%P.length;if(busy)return;const nb=lb.querySelector('button'),kept=document.activeElement===nb;run++;off.classList.remove('lab');
  move(`translateX(${-d*(box.x+box.w+40)}px)`,'transform .22s ease-in');
  later(220,()=>{cur=to;to=-1;show();if(pushed)past('replaceState',cur);move(`translateX(${d*(innerWidth-box.x+40)}px)`);gone();
   ready(()=>{im.offsetWidth;move('none','transform .34s cubic-bezier(.1,.6,.2,1)');label(180);off.focus({preventScroll:true});if(kept)later(180,()=>nb.focus({preventScroll:true}))})})};
 w.addEventListener('click',e=>{const go=e.target.closest('.go');if(!go||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||innerWidth<480&&innerHeight<320)return;e.preventDefault();if(cur>=0)return;
  quiet=e.detail>0;const i=P.findIndex(p=>p.go===go);pushed=past('pushState',i);open(i)});
 // a finger takes the sheet with it: sideways for the next, down to put it back. pinched larger, a finger moves round the print instead
 const vv=window.visualViewport,big=()=>!!vv&&vv.scale>1.02;if(vv)vv.addEventListener('resize',()=>off.classList.toggle('big',big()));
 // nx: where and when next was last pressed. the label steps aside and may come back somewhere else, so a press in the same spot soon after still means next
 let a=null,ax='',swiped=false,nx=null;
 off.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;swiped=false;ax='';a=e.pointerType==='mouse'||big()||leaving?null:[e.clientX,e.clientY,to>=0]});
 off.addEventListener('pointermove',e=>{if(!a||!e.isPrimary||cur<0)return;const x=e.clientX-a[0],y=e.clientY-a[1];if(!ax&&Math.hypot(x,y)>10)ax=Math.abs(x)>Math.abs(y)?'x':'y';
  if(ax&&!a[2])move(ax==='x'?`translateX(${x}px)`:`translateY(${Math.max(0,y)}px)`)});
 const up=e=>{if(!a||!e.isPrimary)return;const x=e.clientX-a[0],y=e.clientY-a[1],moving=a[2];a=null;if(!ax||cur<0)return;swiped=true;
  if(e.type==='pointerup'&&ax==='x'&&Math.abs(x)>45)step(x<0?1:-1);else if(e.type==='pointerup'&&ax==='y'&&y>80)leave();else if(!moving)move('none','transform .2s')};
 off.addEventListener('pointerup',up);off.addEventListener('pointercancel',up);
 // a double click on the wall only takes the print off it
 off.addEventListener('click',e=>{const b=e.target.closest('button'),n=performance.now(),again=!lb.contains(e.target)&&!swiped&&nx&&n-nx[2]<2000&&Math.hypot(e.clientX-nx[0],e.clientY-nx[1])<24;
  if(b?+b.dataset.d:again){nx=e.detail?[e.clientX,e.clientY,n]:null;step(1)}else if(b)leave();else if(!lb.contains(e.target)&&!swiped&&!big()&&n-t0>450)leave()});
 addEventListener('keydown',e=>{if(cur<0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key==='Escape'){e.preventDefault();leave()}else if(d){e.preventDefault();step(d)}});
 let ow=innerWidth;addEventListener('resize',()=>{const wide=innerWidth!==ow;ow=innerWidth;if(cur<0){if(off.classList.contains('on'))done();return}if(wide)turned=true;if(to<0){place();move('none')}});
 // back from a print's own page, or after a reload, the print is still off the wall
 const was=history.state&&history.state.off;if(P[was]){pushed=true;open(was,true)}}
// the book lies open with every spread on a contact sheet under it. a spread turns one leaf at a time, or jumps to the one you pick.
// it rests on s.open; the first cell is the cover
document.querySelectorAll('.bk').forEach(bk=>{
 const sec=bk.closest('section'),s=S.find(x=>x.id===sec.id),bar=sec.querySelector('.bkbar'),[prev,next]=bar.querySelectorAll('button'),num=bar.querySelector('.bkn'),cp=bar.querySelector('.cp');
 const cov=bk.querySelector('.bkcov'),pl=bk.querySelector('.pl'),pr=bk.querySelector('.pr'),leaf=bk.querySelector('.leaf'),ff=leaf.querySelector('.f'),fb=leaf.querySelector('.b'),sheet=sec.querySelector('.bks'),cells=[...sheet.querySelectorAll('button')];
 // each state is a left and a right page. a spread is one picture, and each page shows its half of it (h: l, r, or p for a page of its own)
 const half=(n,h)=>({src:I('book-'+n),h,s:h==='p'?'':I('book-s-'+n)});
 const st=[{},{L:half('paper','p'),R:half(s.pages[0][0],'p'),c:s.pages[0][1]},...s.pages.slice(1).map(([n,c])=>({L:half(n,'l'),R:half(n,'r'),c}))];
 const last=st.length-1;let cur=Math.max(1,s.pages.findIndex(p=>p[0]===s.open)+1),busy=false,want=null;
 // the small picture sits behind the big one until it has loaded
 const put=(el,f)=>{const im=el.querySelector('img');if(im.getAttribute('src')!==f.src){im.style.backgroundImage=f.s?`url(${f.s})`:'';im.src=f.src}im.dataset.h=f.h};
 const load=src=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r();i.src=src});
 const get=n=>n?Promise.all([load(st[n].L.src),load(st[n].R.src)]):load(I(s.img));
 // the count, the caption and the sheet always name where you are going, so fast clicks show at once
 const at=()=>want??cur;
 const label=()=>{const n=at(),off=n===0;num.textContent=n?n+' / '+last:'cover';cp.textContent=n?st[n].c:'';prev.setAttribute('aria-disabled',off);next.textContent=off?'open':n===last?'close':'turn';
  cells.forEach((b,i)=>{b.tabIndex=i===n?0:-1;if(i===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  bk.setAttribute('aria-label',s.t+', '+(n?'spread '+n+' of '+last+': '+st[n].c:'the cover'))};
 const done=()=>{busy=false;if(cur<last)get(cur+1);if(want!==null){const n=want;want=null;go(n)}};
 let opened=0;
 function go(n){if(busy){want=n;label();return}if(n===cur){label();return}const a=st[cur],b=st[n],fwd=n>cur;busy=true;if(!cur)opened=performance.now();cur=n;label();
  if(!n&&!cov.getAttribute('src'))cov.src=I(s.img);
  Promise.race([get(n),new Promise(r=>setTimeout(r,700))]).then(()=>{
   if(still||!a.L||!b.L){if(b.L){put(pl,b.L);put(pr,b.R)}bk.classList.toggle('shut',!n);setTimeout(done,still?0:360);return}
   if(fwd){put(pr,b.R);put(ff,a.R);put(fb,b.L);leaf.className='leaf go'}else{put(pl,b.L);put(ff,a.L);put(fb,b.R);leaf.className='leaf go back'}
   leaf.offsetWidth;leaf.classList.add('turn');
   setTimeout(()=>{if(fwd)put(pl,b.L);else put(pr,b.R);leaf.className='leaf';done()},820)})}
 // past the last spread the book shuts, but only on a fresh press: fast clicks and a held key stop at the end
 const step=(d,fresh=true)=>{const n=at()+d;if(n<0)return;if(n<=last)go(n);else if(fresh&&!busy)go(0)};
 bar.addEventListener('click',e=>{const x=e.target.closest('button');if(x)step(+x.dataset.d)});
 // click a page to turn it, or swipe. a double click on the cover only opens it
 let x0=null,swiped=false;
 bk.addEventListener('pointerdown',e=>{x0=e.pointerType==='mouse'?null:e.clientX;swiped=false});
 bk.addEventListener('pointercancel',()=>{x0=null});
 bk.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){swiped=true;step(d<0?1:-1)}});
 bk.addEventListener('click',e=>{if(swiped){swiped=false;return}if(performance.now()-opened<450)return;const q=bk.getBoundingClientRect();
  step(at()>0&&e.clientX<q.left+q.width/2?-1:1);cells[at()].focus({preventScroll:true})});
 // the sheet is one tab stop. left and right turn the pages from anywhere on the plate; up and down change rows on the sheet
 sheet.addEventListener('click',e=>{const x=e.target.closest('button');if(x)go(+x.dataset.n)});
 sec.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const on=sheet.contains(e.target),d={ArrowRight:1,ArrowLeft:-1}[e.key],r=on&&{ArrowDown:7,ArrowUp:-7}[e.key];if(!d&&!r)return;e.preventDefault();
  if(d)step(d,!e.repeat);else if(at()+r>=0&&at()+r<=last)go(at()+r);if(on)cells[at()].focus({preventScroll:true})});
 cells.forEach((b,i)=>b.addEventListener('pointerenter',()=>get(i)));
 sec.addEventListener('pointerenter',()=>get(Math.min(last,cur+1)),{once:true});
 put(pl,st[cur].L);put(pr,st[cur].R);label();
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
const MADE=[['2026-12-07','made','vessel, stoneware','vessel','tower'],['2026-12-07','showed','thesis review','thesis','','design for making power legible'],['2026-11-17','made','coil cup','cup','cup-side'],['2026-10-16','made','glaze tests','vessel','glaze-all']];
const SNAP={updated:'2026-12-10',entries:[['2026-11-27','saved','an untitled image','https://www.are.na/block/2419994'],['2026-11-24','saved','compiling edge effects','https://www.are.na/block/24160052'],['2026-11-24','saved','critical publishing, critical media lab','https://www.are.na/block/29054414'],['2026-11-24','saved','whole earth index','https://www.are.na/block/24155220'],['2026-11-24','saved','metahaven','https://www.are.na/block/583768'],['2026-11-24','saved','silk screen concert poster, pedro “monky” rojas mesa','https://www.are.na/block/46424922'],['2026-11-24','saved','the black experience in design (2022)','https://www.are.na/block/26006655']]};
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const fmt=d=>{const[,m,dd]=d.split('-');return MON[+m-1]+' '+(+dd)};
// the sheet is three full rows on a computer (four on a phone): 10 across, 12 on a wide screen, 8 on a small one, 3 on a phone.
// the oldest saves drop first; things i made always stay. with too few to fill, it still ends on a whole row
const fillRows=()=>{const ol=document.getElementById('log'),li=[...ol.children];li.forEach(x=>x.hidden=false);ol.style.gridTemplateColumns='';
 const c=getComputedStyle(ol).gridTemplateColumns.split(' ').length,rows=matchMedia('(max-width: 820px)').matches?4:3;
 const keep=li.length>=c*rows?c*rows:li.length>c?li.length-li.length%c:li.length;let drop=li.length-keep;
 for(let i=li.length-1;i>=0&&drop>0;i--)if(!li[i].classList.contains('mine')){li[i].hidden=true;drop--}};
addEventListener('resize',()=>fillRows());
const drawLog=log=>{
const rows=[...MADE.map(([d,a,t,id,i,w])=>({d,k:1,a,t,h:'#'+id,i,w})),...log.entries.map(e=>({d:e[0],k:0,a:e[1],t:e[2],h:e[3],th:e[4],src:e.s}))].sort((x,y)=>y.d.localeCompare(x.d)||y.k-x.k);
document.getElementById('log').innerHTML=rows.map(r=>{const ext=/^https?:/.test(r.h),tgt=ext?' target="_blank" rel="noopener"':'';
  const bare=/^(image|untitled|an untitled image|…|\.\.\.)$/.test(r.t),pic=r.i?I(r.i):r.th;
  // every save shows its picture when are.na has one; only a save with no picture is set as words, on a pale ground
  const tile=pic?`<span class="tile"><img src="${esc(pic)}" alt="${bare?'a saved image':''}" loading="lazy"></span>`:`<span class="tile t">${esc(r.w||r.t)}</span>`;
  return `<li${r.k?' class="mine"':''}><a href="${esc(r.h)}"${tgt}>${tile}<span class="m">${fmt(r.d)} · ${ext?esc(r.src||'are.na'):esc(r.a)}</span>${(pic&&!bare)||r.w?`<span class="nm">${esc(r.t)}</span>`:''}</a></li>`}).join('');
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
{const rh=document.getElementById('rh'),secs=[...document.querySelectorAll('#work>*,main~section.end')];let q=0;
 const name=sec=>{const g=sec.querySelector('.wl .pno');if(g)return g.textContent+(sec.classList.contains('wall')?' · prints':' · ceramics');const n=ix.findIndex(r=>r.id===sec.id);return n>=0?String(n+1).padStart(2,'0')+' · '+ix[n].t:(sec.querySelector('h2')||{}).textContent||''};
 const run=()=>{q=0;const y=innerHeight*.45;let cur=null;for(const s of secs){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>82)cur=s}
  const t=cur?name(cur):'';if(rh.textContent!==t){rh.classList.remove('on');rh.textContent=t;if(t){rh.offsetWidth;rh.classList.add('on')}}};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(run)},{passive:true});run()}
rowsEl.addEventListener('mouseover',e=>{const x=e.target.closest('[data-n]');if(x)peek(+x.dataset.n)});
rowsEl.addEventListener('focusin',e=>{const x=e.target.closest('[data-n]');if(x)peek(+x.dataset.n)});
// it opens on the first work and keeps the last one you pointed at, so the column is never empty
peek(0);
}
// the sticky bar shows the paper under it: how strongly the speckletone sheet shows at the bar, and where its texture sits
{const hd=document.querySelector('header'),sh=[...document.querySelectorAll('.spk')];let q=0;
 const at=(y,F)=>{for(const s of sh){const r=s.getBoundingClientRect();if(!r.height||y<r.top||y>r.bottom)continue;
   const inTop=!(s.previousElementSibling&&s.previousElementSibling.classList.contains('spk')),inBot=!(s.nextElementSibling&&s.nextElementSibling.classList.contains('spk'));
   return [Math.max(0,Math.min(inTop?(y-r.top)/F:1,inBot?(r.bottom-y)/F:1,1)),r.top]}return [0,null]};
 // the sheet in the bar fades exactly as the sheet below it does, top edge to bottom edge, so there is never a line where it meets the page
 const paint=()=>{q=0;const h=hd.offsetHeight,F=innerWidth<=820?80:Math.min(160,Math.max(96,innerHeight*.14));
  const [a0,t0]=at(0,F),[a1,t1]=at(h,F),py=t0??t1??0;
  hd.style.setProperty('--pa0',a0.toFixed(3));hd.style.setProperty('--pa1',a1.toFixed(3));hd.style.setProperty('--py',py.toFixed(1)+'px')};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(paint)},{passive:true});addEventListener('resize',paint);paint()}

