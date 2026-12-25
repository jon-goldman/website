// writes work/<id>/index.html for every row of the index, from assets/data.js.
// run it after editing data.js, site.css or any script:  node tools/build.mjs
// it also stamps every page's css and js links with a hash of their contents (?v=…), so a browser
// never pairs a new page with an old cached stylesheet
import fs from 'node:fs';import crypto from 'node:crypto';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={document:{documentElement:{dataset:{}}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8')+'\n;globalThis.__ix=ix;',ctx);
const ix=ctx.__ix,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const plain=s=>String(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const said=r=>{const p=r.s?r.s.p[0]:r.p[0];const t=plain(p||'');return t.length>155?t.slice(0,t.lastIndexOf(' ',152))+'…':t};
const V=n=>crypto.createHash('sha1').update(fs.readFileSync(path.join(root,'assets',n))).digest('hex').slice(0,8);
const v={};for(const n of ['site.css','data.js','main.js','page.js'])v[n]=V(n);
// the main page and the cv carry the same stamps
for(const f of ['index.html','cv.html']){const p=path.join(root,f);if(!fs.existsSync(p))continue;
 fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/(assets\/(site\.css|data\.js|main\.js|page\.js))(\?v=[0-9a-f]+)?/g,(_,a,n)=>`${a}?v=${v[n]}`))}
// link previews: what a text, email or post shows for the link. the images come from tools/og.mjs
const SITE='https://jonagold.nyc/';
const og=(o)=>[['og:type','website'],['og:site_name','jon goldman'],['og:title',o.title],['og:description',o.desc],['og:url',o.url],
 ['og:image',o.img],['og:image:width','1200'],['og:image:height','630'],['og:image:alt',o.alt],
 ['twitter:card','summary_large_image'],['twitter:title',o.title],['twitter:description',o.desc],['twitter:image',o.img]]
 .map(([k,v])=>`<meta ${k.startsWith('og:')?'property':'name'}="${k}" content="${esc(v)}">`).join('\n');
const alt=r=>(r.s&&(r.s.alt||(r.s.alts&&r.s.alts.join('; '))))||'the title, '+r.t+', set in black type on white';
const missing=ix.filter(r=>!fs.existsSync(path.join(root,'img/og',r.id+'.jpg'))).map(r=>r.id);
const pic=r=>r.s&&(r.s.img||(r.s.imgs&&r.s.imgs[0])||r.s.pv);
fs.rmSync(path.join(root,'work'),{recursive:true,force:true});
for(const r of ix){const dir=path.join(root,'work',r.id);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'index.html'),`<!DOCTYPE html>
<html lang="en" data-base="../../" data-work="${esc(r.id)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" href="/img/icon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${esc(r.t)} · jon goldman</title>
<meta name="description" content="${esc(said(r))}">
<link rel="canonical" href="${SITE}work/${esc(r.id)}/">
${og({title:r.t+' · jon goldman',desc:said(r),url:SITE+'work/'+r.id+'/',img:SITE+'img/og/'+r.id+'.jpg',alt:alt(r)})}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/site.css?v=${v['site.css']}">
</head>
<body class="work">
<div class="w" id="pg"><noscript><p><a href="../../#index">← back to the index</a></p><h1>${esc(r.t)}</h1></noscript></div>
<script src="../../assets/data.js?v=${v['data.js']}"></script>
<script src="../../assets/page.js?v=${v['page.js']}"></script>
</body>
</html>
`)}
console.log('wrote',ix.length,'pages');
if(missing.length)console.log('no link preview image yet for',missing.join(', '),'· run: node tools/og.mjs',missing.join(' '));
