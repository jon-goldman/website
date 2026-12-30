// the works, in reading order. edit here; tools/build.mjs writes a page for each into work/
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BASE=document.documentElement.dataset.base||'';
const I=n=>BASE+'img/'+n+'.jpg', L=n=>BASE+'img/layers/'+n+'.webp';
// ink colors, the same values as backyard press club's works.js
const INK={'sunflower':'#ffb511','bright red':'#f15060','kelly green':'#67b346','teal':'#00838a','purple':'#765ba7','fluorescent pink':'#ff48b0','scarlet':'#f65058','black':'#3d3b38','light lime':'#e3ff00','yellow':'#ffe800','blue':'#0078bf'};
const dot=n=>INK[n]?`<i class="dot" style="--c:${INK[n]}" aria-hidden="true"></i>`:'';
// a pot from every side at once: one row, all the same height, each as wide as its picture (the page holds their place before they load)
const POTS=s=>`<div class="pots" style="--ph:min(${s.tall[0]}svh,${s.tall[1]}px);--sum:${(s.sides.reduce((a,x)=>a+x[2]/x[3],0)/(1-(s.sides.length-1)*s.gap/100)).toFixed(4)};--pgap:${s.gap}%">${s.sides.map(([n,a,w,h])=>`<img src="${I(n)}" alt="${esc(a)}" width="${w}" height="${h}" style="--a:${(w/h).toFixed(4)}" loading="lazy">`).join('')}</div>`;
// true scale: the tallest print (green water, 16.25 in) gets the full xl height, the rest in proportion
const TALL=16.25;
// the six prints hang on one wall at their sizes next to each other. in inches: how wide the ink is, where it hangs on a computer, where it hangs on a phone,
// then the scan's size in px and its white margins in % (top right bottom left). the gap is .95 in, about what the margins of two real sheets leave.
// true to size within 2%, but for wavy lights, 5% small to stand level with matador
const WALL={wide:[40.15,23.89],phone:[29.52,39.74],at:{
 matador:[[14.06,[10.63,14.8],[0,30.65],[1443,975],[4.6,2.9,4.5,2.1]]],
 trees:[[9.21,[10.63,0],[0,15.85],[940,1364],[3.2,4.9,3.2,4.8]],[9.21,[20.79,0],[10.16,15.85],[916,1332],[3.3,4.7,3.4,4.9]],[9.21,[30.94,0],[20.31,15.85],[945,1373],[3.1,4.7,3.1,4.8]]],
 water:[[9.68,[0,8.99],[19.84,0],[994,1488],[2.2,4.4,2.8,3.2]]],
 light:[[14.51,[25.64,14.8],[15.01,30.65],[1459,950],[4.7,3.2,4.6,2.6]]]}};
// everything made of clay stands on one floor, at its size next to the others. three measurements set it all, in inches: how tall the vessel stands, how tall the cup stands,
// how long one glaze test is. they are estimates until jon measures them: change a number here and the whole floor follows
const SIZE={vessel:11,cup:5,test:2.5};
// at: the work a picture belongs to, what it is measured by and how many px of the picture that is, the file's size in px, and where the thing itself sits in it (left, top, right, foot).
// wide and phone list who stands next to whom, left to right, a row at a time. gap: the space between two, in inches (on a phone each row spreads out to both edges)
const FLOOR={gap:1.14,wide:[['glaze-pile','glaze-open','glaze-green','cup-side','cup-top','tower','tower-turned']],
 phone:[['tower','tower-turned'],['cup-side','cup-top','glaze-green'],['glaze-pile','glaze-lead','glaze-open']],at:{
 'tower':['vessel','vessel',990,[609,1106],[45,41,532,1031]],
 'tower-turned':['vessel','vessel',1143,[731,1320],[38,28,689,1171]],
 'glaze-pile':['vessel','test',345,[960,960],[164,80,788,852]],
 'glaze-open':['vessel','test',547,[800,800],[122,118,669,607]],
 'glaze-green':['vessel','test',546,[800,800],[128,127,674,650]],
 'glaze-lead':['vessel','test',485,[960,960],[86,211,874,714]],
 'cup-side':['cup','cup',960,[921,1275],[38,44,887,1004]],
 'cup-top':['cup','cup',1120,[1059,1284],[34,43,1024,1152]]}};
const TREE='a tree at lake tahoe, shot on 35mm film and mirrored, printed in two inks that sit a little off-register. the first run sold out at the brooklyn fine art print fair in a day and a half.';
// the book, in reading order: family, then money, then prints and clay. kind: pic | tri | pots | words. size: xl lg md sm wd. side: l r c.
// make: other views, or the ink passes of a print (plate:true puts each on its own sheet)
// pots: sides are every side of a pot, stood in one row at one height on its own page (tall: that height in svh and px, gap: the space between in %)
// tt: a longer title for the label it shares with others. wh: the picture's own width and height in pixels, so the page holds its place before it loads and the menu links land where they should
const S=[
 {id:'book',t:'and don\'t say it\'s interesting',m:'2020– · hand-bound artist book',kind:'book',img:'book-cover',pv:'book-16',open:'16',size:'bk9',side:'r',line:'and don\'t say it\'s interesting',alt:'The collage cover in ochre, with cobalt and white paint, gold leaf and a handwritten address',
  p:['my great-aunt eleanor\'s 1999 letter and sixty years of family records, typewriter strikethroughs kept.'],
  pages:[['01','the opening note, september 2024'],['10','brighton beach, and a school letter from 1952'],['13','naturalization papers and a census sheet'],['14','a dictionary of gypsy life and lore'],['16','eleanor\'s letter about the hurricane, 1964'],['17','the letter, page two, and the house'],['18','a birth certificate and a growth chart'],['20','ma greene and husband jack, 1967'],['21','postcards from wake island and vietnam'],['23','flowers, and a letter from 1969'],['27','obituaries, 1969'],['28','a letter from 12/24/70'],['29','the miami review, february 1969']]},
 {id:'film',t:'past projections',m:'2026 · film, about 6 min · super 8 and vhs',kind:'pic',img:'film-vhs',wh:[1600,900],loop:'film-loop',loopOnCover:1,size:'xl',side:'l',line:'born in győr in 1894. she claimed 1900.',alt:'A VHS frame of a woman in a patterned dress, stamped 9:52 PM 7/12/93, cut over other footage',
  p:['1960s super 8 and a vhs interview with ma green, cut over each other. “born in győr in 1894. she claimed 1900.”'],
  make:[['film-title','title'],['film-snow','super 8, 1960s'],['film-cutout','snow'],['film-baby','a baby, on tv']],makeLabel:'more stills'},
 {id:'thesis',t:'design for making power legible',m:'2025–27 · mfa thesis · reviewed dec 7',kind:'words',line:'design for making power legible',sub:'thesis, in progress',
  p:['the thesis reads the documents philanthropy runs on: pitch decks, theories of change, impact dashboards. i wrote some of them at robin hood.','in 2021 the expanded child tax credit cut child poverty nearly in half. it expired that december, and the sector carried on with its documents.']},
 {id:'gospel',t:'the gospel of wealth, annotated',m:'2026 · artist book, in progress',kind:'pic',img:'gospel-chart',wh:[1600,1171],size:'lg',side:'l',alt:'A dark screenprint: a bar chart of five hedge fund managers\' avoided taxes beside their gifts to the Robin Hood Foundation, a halftone portrait of Andrew Carnegie and his line on speculation, over a scatter of copper survey marks',
  p:['i scanned carnegie\'s 1889 essay and work back into it. i redact passages and paste in clippings and charts from the years since. each page gets three inches of margin for what runs off it.','shown here: a screenprint made from the same material.'],soon:'photographs of the book to come'},
 {id:'matador',t:'matador',paper:1,m:'2026 · risograph, 15 × 10.5 in, edition of 25 · with ezgi eyigor',kind:'pic',img:'print-ring',wh:[1443,975],size:'wd7',side:'r',ins:[4.6,3.0,4.6,2.1],h:10.5,inks:['scarlet','purple','black'],alt:'A bullfight in red and violet: three matadors and three bulls before a full stand',
  p:['a bullfight, from an old family photo that was last printed in 2003. we left in the seams from the old scan.'],
  make:[['matador-1','pass 1 · scarlet',1],['matador-2','pass 2 · purple',1],['matador-3','pass 3 · black',1]],makeLabel:'ink by ink'},
 {id:'trees',t:'untitled (tree composition)',m:'2026 · risograph, three colorways, 10 × 15 in · with ezgi eyigor',kind:'tri',ins:[3.2,4.9,3.2,4.8],groups:['tree-sunflower-red','tree-green-teal','tree-purple-pink'],imgs:['print-tree-red','print-tree-green','print-tree-violet'],wh:[[940,1364],[916,1332],[945,1373]],
  alts:['The mirrored tree in sunflower and bright red','The mirrored tree in kelly green and teal','The mirrored tree in purple and fluorescent pink'],
  p:[TREE],link:['https://backyardpress.club','at backyard press club'],paper:1,
  make:[['tree-sunflower-red-1','pass 1 · sunflower',1],['tree-sunflower-red-2','pass 2 · bright red',1],['tree-green-teal-1','pass 1 · kelly green',1],['tree-green-teal-2','pass 2 · teal',1],['tree-purple-pink-1','pass 1 · purple',1],['tree-purple-pink-2','pass 2 · fluorescent pink',1]],makeLabel:'ink by ink'},
 {id:'water',t:'green water',m:'2026 · risograph, 10.5 × 16.25 in, edition of 25 · with ezgi eyigor',kind:'pic',img:'print-water',wh:[994,1488],size:'xl',side:'l',ins:[2.2,4.6,3.0,3.3],h:16.25,inks:['sunflower','light lime','kelly green','blue'],alt:'Water in yellow-green, orange and blue, with leaves reflected on its surface',
  p:['water at akyaka, on the turkish coast, from a 35mm photo, with leaves reflected on the surface. four inks.'],
  make:[['green-water-1','pass 1 · sunflower',1],['green-water-2','pass 2 · light lime',1],['green-water-3','pass 3 · kelly green',1],['green-water-4','pass 4 · blue',1]],makeLabel:'ink by ink'},
 {id:'light',t:'wavy lights',m:'2026 · risograph, 16.25 × 10.75 in · signed, 14 of 25',kind:'pic',img:'print-light',wh:[1459,950],size:'lg',side:'r',inks:['yellow','scarlet','teal','black'],alt:'A long exposure of oncoming headlights in red, orange and white on a dark ground',
  p:['a long exposure of oncoming headlights in the southwest, 2015.']},
 {id:'vessel',t:'vessel, stoneware',tt:'vessel, stoneware, and its glaze tests',m:'2026 · ceramics',kind:'pots',img:'tower',tall:[70,800],gap:5,alt:'The vessel standing on its bare cream foot: cobalt above it, then grey, then metal at the top',
  p:['slab built, then glazed in bands: metal on top, cobalt in the middle, the foot left bare.','with it, glaze test blocks in black, cobalt, violet, green and grey.'],
  sides:[['tower','The vessel standing on its bare cream foot',609,1106],['tower-turned','The same vessel turned over, its cream foot at the top',731,1320]],
  make:[['tower-front','front'],['tower-close','the glaze, close'],['glaze-lead','tests: green, violet, black'],['glaze-green','test: green over red'],['glaze-open','test: a hollow block, the rim left bare'],['glaze-pile','the tests, piled up'],['glaze-all','glaze tests']],makeLabel:'the glaze, and the tests for it'},
 {id:'cup',t:'coil cup',m:'2026 · ceramics',kind:'pots',img:'cup-side',tall:[54,620],gap:2,alt:'A coil-built cup on a tall stem, with a small handle joining bowl to stem',
  p:['coils left showing, outside and in. the handle holds the bowl to its stem.'],
  sides:[['cup-back','The cup from behind, the handle in front of its stem',931,1219],['cup-top','The cup from above, the coils showing inside the bowl',1059,1284],['cup-side','The cup from the side, its small handle joining bowl to stem',921,1275]]}
];
// the rest of the index: works without a spread yet
const MORE=[
 {id:'riso-app',t:'riso plate app',m:'software: splits a photo into one plate per ink, then ranks each print against its other versions',y:'2026',
  p:['a photo goes in and comes out as one plate per ink, ready for the riso. then it ranks each print against its other versions.'],soon:'screens to come'},
 {id:'faith-map',t:'faith land map',m:'map, in progress',y:'2026–',p:['land held by nyc places of worship as it moves into private development: sales, air rights, leases, mortgages.'],soon:'the map to come'},
 {id:'manual',t:'75-year wealth redistribution manual',m:'document, 110 pages, credited to chatgpt',y:'2025',p:['a 110-page document, credited to chatgpt.'],soon:'pages to come'},
 {id:'cash',t:'covid-19 cash assistance',m:'robin hood',y:'2020–21',
  p:['federal relief left undocumented new yorkers out in 2020. i co-designed how more than $10 million in cash reached 5,000 of them.'],
  also:['robin hood','senior manager, program & impact · 2019–25',['facilitated the 2023 update of mobility milestones, the theory of change robin hood\'s grantmaking runs on.','advised affordable-housing startups in the blue ridge labs fellowship.','ran grant operations across $750M+.']]},
 {id:'benefits',t:'nyc benefits access',m:'monitor deloitte',y:'2015–19',
  p:['a strategy, and a multi-year technology grant of more than $14 million, for helping people claim the benefits they already qualify for. the client was a national anti-poverty foundation.'],
  also:['monitor deloitte','consultant, strategy & operations · 2015–19',['project lead on a gates-funded child mortality initiative, sub-saharan africa and southeast asia.','co-founded deloitte\'s largest pro bono program: donor strategy and impact measurement for atlanta habitat for humanity.']]}
];

// the index: the works above, then the jobs and projects without pictures
const ix0=[...S.map(s=>({id:s.id,s,t:s.t,m:s.m.split(' · ').slice(1).join(' · ')||s.m,y:s.m.split(' · ')[0],pic:s.pv||s.img||(s.imgs&&s.imgs[0]),line:s.line})),...MORE.filter(r=>r.id!=='manual')];
// the manual reads with the thesis, so it sits right after it
const ix=ix0.flatMap(r=>r.id==='thesis'?[r,MORE.find(m=>m.id==='manual')]:[r]);
