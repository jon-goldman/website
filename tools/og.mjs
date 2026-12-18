// draws the link preview cards (img/og/*.jpg) that texts, emails and social posts show for a link.
// one for the main page, one for the cv, one for each work in assets/data.js.
// needs google chrome (or set CHROME=/path/to/chrome) and the internet, for the fonts.
//   node tools/og.mjs            every card
//   node tools/og.mjs matador    just these
// the cards are drawn by tools/og.html. after adding a work, run build.mjs and then this.
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import vm from 'node:vm';
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={document:{documentElement:{dataset:{}}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8')+'\n;globalThis.__ix=ix;',ctx);
const all=['home','cv',...ctx.__ix.map(r=>r.id)];
const want=process.argv.slice(2).length?process.argv.slice(2):all;

const chrome=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium',
 '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
if(!chrome){console.error('no chrome found. set CHROME=/path/to/chrome');process.exit(1)}

const types={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.css':'text/css'};
const server=http.createServer((q,res)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const port=server.address().port;fs.mkdirSync(path.join(root,'img/og'),{recursive:true});

const draw=p=>new Promise(ok=>execFile(chrome,['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--window-size=1200,630',
 '--virtual-time-budget=20000','--dump-dom',`http://127.0.0.1:${port}/tools/og.html?p=${encodeURIComponent(p)}`],{maxBuffer:64<<20},(err,out)=>{
 const m=/<pre id="out">data:image\/jpeg;base64,([^<]+)<\/pre>/.exec(out||'');
 if(!m){console.error(p,'failed:',(/<pre id="out">([^<]*)/.exec(out||'')||[])[1]||err?.message||'no image');return ok(false)}
 const buf=Buffer.from(m[1],'base64');fs.writeFileSync(path.join(root,'img/og',p+'.jpg'),buf);
 console.log(p.padEnd(10),Math.round(buf.length/1024)+' kb');ok(true)}));

let bad=0;for(let i=0;i<want.length;i+=4)bad+=(await Promise.all(want.slice(i,i+4).map(draw))).filter(x=>!x).length;
server.close();if(bad)process.exit(1);
