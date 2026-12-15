// THE COOK — app shell, dashboard and photo/design editor
import {assets,uid,loadAsset,drawDoc,drawObj,renderTo,thumb,hit,corners,toLocal,shapePath} from './engine.js';
import {PRESETS,ADJ,refInfo,processed} from './fx.js';
import {TEMPLATES,SIZES,placeholder,T,R,I} from './templates.js';
import './templates2.js';
import './templates3.js';
import {VT,ANIMS,LOOPS,duration,active,applyKF,upsertKF,play,stop,seek,exportVideo,loadMedia,bestMime} from './video.js';
import {initTL,render as tlRender,ph as tlPh,fmt} from './timeline.js';
import {hooks} from './engine.js';
import {initAI,panel as aiPanel,handle as aiHandle} from './ai.js';
const VSIZES=[['Reel video','1080x1920'],['YouTube video','1280x720'],['Square video','1080x1080']];

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FONTS=['Anton','Bebas Neue','Inter','Montserrat','Poppins','Oswald','Playfair Display','Pacifico','Permanent Marker','Monoton','Caveat','Bangers','Righteous','Teko','Archivo Black','Dancing Script','Cinzel','Russo One','Lobster','Baloo 2','Mukta'];
const COLS=['#ffffff','#000000','#ff5a1f','#ffd23f','#e63946','#3ddc97','#4cc9f0','#7b5cff','#f72585','#141414','#f3efe8','#8a8a8a'];
const BLENDS=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten'],['color-dodge','Color dodge'],['soft-light','Soft light'],['hard-light','Hard light'],['difference','Difference'],['luminosity','Luminosity']];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2200)};

/* ---------- storage (IndexedDB, falls back to memory) ---------- */
let db=null;const mem=new Map();
const dbOpen=()=>new Promise(res=>{try{const r=indexedDB.open('thecook',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});r.onsuccess=()=>{db=r.result;res()};r.onerror=()=>res()}catch(e){res()}});
const tx=(mode,fn)=>new Promise(res=>{if(!db)return res(fn(null));try{const t=db.transaction('projects',mode),s=t.objectStore('projects'),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>res(null)}catch(e){res(null)}});
const dbAll=async()=>db?(await tx('readonly',s=>s.getAll()))||[]:[...mem.values()];
const dbPut=p=>db?tx('readwrite',s=>s.put(p)):(mem.set(p.id,p),Promise.resolve());
const dbDel=id=>db?tx('readwrite',s=>s.delete(id)):(mem.delete(id),Promise.resolve());
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---------- home ---------- */
function show(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id===v));if(v==='home')renderHome()}
let cat='All',tq='';
let tTheme='All';
const themeOf=t=>t.name.includes(' · ')?t.name.split(' · ')[1]:'';
const card=t=>`<button class="card tc" data-tpl="${t.id}" title="${esc(t.name)}"><div class="th"></div><span class="use">Use template</span>${t.cat==='Video'?'<span class="vb">▶</span>':''}<div class="meta"><b>${esc(t.name)}</b></div></button>`;
function renderTpl(){const match=t=>!tq||(t.name+' '+t.cat).toLowerCase().includes(tq);
 $$('#cats button').forEach(b=>b.classList.toggle('on',b.dataset.cat===cat));const G=$('#tgrid');
 if(cat==='All'&&!tq){const cats=[...new Set(TEMPLATES.map(t=>t.cat))].sort((a,b)=>(a==='Video')-(b==='Video')||0);
  const order=['Video','Sports','Social','Business','Festive','Events','Quotes','Story','YouTube'];cats.sort((a,b)=>(order.indexOf(a)+99)%99-(order.indexOf(b)+99)%99);
  G.className='trows';G.innerHTML=cats.map(c=>{const L=TEMPLATES.filter(t=>t.cat===c);return`<div class="trow2"><div class="trh"><h3>${c==='Video'?'▶ Video reels':c}</h3><span class="mute small">${L.length}</span><button class="see" data-cat="${c}">See all →</button></div>
   <div class="tscroll">${L.slice(0,16).map(card).join('')}${L.length>16?`<button class="card more" data-cat="${c}">+${L.length-16} more</button>`:''}</div></div>`}).join('');$('#themes').innerHTML='';$('#tCount').textContent=TEMPLATES.length+' templates'}
 else{let list=TEMPLATES.filter(t=>(cat==='All'||t.cat===cat)&&match(t));const themes=[...new Set(list.map(themeOf).filter(Boolean))];
  $('#themes').innerHTML=themes.length>1?['All',...themes].map(th=>`<button class="${th===tTheme?'on':''}" data-theme="${th}">${th==='All'?'All colours':th}</button>`).join(''):'';
  if(tTheme!=='All')list=list.filter(t=>themeOf(t)===tTheme||!themeOf(t));
  G.className='tgrid';G.innerHTML=list.length?list.map(card).join(''):'<div class="empty">No templates match that search.</div>';$('#tCount').textContent=list.length+' templates'}
 tio&&tio.disconnect();tio=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const el=e.target,t=TEMPLATES.find(q=>q.id===el.dataset.tpl);tio.unobserve(el);if(t&&!el.querySelector('canvas'))try{const d=t.make();el._doc=d;el.querySelector('.th').append(thumb(d,300))}catch(err){}}},{rootMargin:'300px 600px'});
 $$('#tgrid [data-tpl]').forEach(el=>tio.observe(el))}
// animated preview on hover for video templates
let hovA=0;document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('.tc');if(!el||el._anim)return;const t=TEMPLATES.find(q=>q.id===el.dataset.tpl);if(!t||t.cat!=='Video')return;
 const c=el.querySelector('canvas');if(!c)return;const d=el._doc||t.make(),D=Math.max(1,...d.objects.map(o=>(o.start||0)+(o.dur||0))),x=c.getContext('2d'),sc=c.width/d.w,t0=performance.now();el._anim=1;
 const step=now=>{if(!el._anim)return;const tt=((now-t0)/1000)%D;x.setTransform(sc,0,0,sc,0,0);drawDoc(x,d,{t:tt});requestAnimationFrame(step)};requestAnimationFrame(step);
 el.addEventListener('pointerleave',()=>{el._anim=0;x.setTransform(sc,0,0,sc,0,0);drawDoc(x,d,{})},{once:true})});
let tio=null;
async function renderHome(){
 const qc=(n,s,v)=>{const[w,h]=s.split('x').map(Number),k=52/Math.max(w,h);return`<button class="qc" ${v?'data-newv':'data-new'}="${s}"><span class="r ${v?'v':''}" style="width:${w*k}px;height:${h*k}px">${v?'▶':''}</span><b>${n}</b><em>${w} × ${h}</em></button>`};
 $('#quick').innerHTML=`<p class="qh">Design</p>`+SIZES.slice(0,4).map(([n,s])=>qc(n,s)).join('')+`<p class="qh">Video</p>`+VSIZES.map(([n,s])=>qc(n,s,1)).join('');
 const t=TEMPLATES.map(t=>`<span>${esc(t.name.toUpperCase())}</span>`).join('');$('#tick').innerHTML=t+t;
 const cats=['All',...new Set(TEMPLATES.map(t=>t.cat))];$('#cats').innerHTML=cats.map(c=>`<button class="${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join('');
 renderTpl()
 const ps=(await dbAll()).sort((a,b)=>b.updated-a.updated);
 $('#recent').innerHTML=ps.length?ps.map(p=>`<div class="card" data-open="${p.id}" role="button" tabindex="0"><div class="th">${p.thumb?`<img src="${p.thumb}" alt="">`:''}</div><div class="meta"><b>${esc(p.name)}</b><em>${p.doc.kind==='video'?'Video':'Design'}</em></div><div class="pacts"><button data-dupp="${p.id}" title="Duplicate">⧉</button><button data-bak="${p.id}" title="Download backup">⇩</button><button class="del" data-del="${p.id}" title="Delete">✕</button></div></div>`).join(''):'<div class="empty">No projects yet. Pick a size or template above to start cooking.</div>';
}

/* ---------- editor state ---------- */
let curTab='media',P=null,doc=null,sel=null,hist=[],fut=[],lastMark=0,cmp=false,cmpX=.5;
const cv=$('#cv'),ctx=cv.getContext('2d');let dpr=1,V={s:1,ox:0,oy:0},guides=[];
const so=()=>doc&&doc.objects.find(o=>o.id===sel);
function newProject(d,name){P={id:uid(),name:name||'Untitled',updated:Date.now(),doc:d};open()}
async function open(){doc=P.doc;sel=null;hist=[];fut=[];$('#pname').value=P.name;lsSet('cook-last',P.id);location.hash='edit';show('editor');
 const isV=doc.kind==='video';$('#editor').classList.toggle('isV',isV);VT.t=0;VT.playing=false;if(isV){initTL(TLAPI);setTimeout(()=>{tlRender();seek(doc,0);draw()},50)}qbar();
 for(const o of doc.objects)if(o.type==='text')document.fonts.load(`40px "${o.font}"`).then(draw);
 if(innerWidth>820)tab('media');else{curTab='media';$$('.sheet').forEach(x=>x.classList.remove('open'));leftHTML()}requestAnimationFrame(()=>{fit();props()})}
const snapS=()=>JSON.stringify(doc);
function mark(){const n=Date.now();if(n-lastMark>600){hist.push(snapS());if(hist.length>80)hist.shift();fut=[]}lastMark=n;dirty()}
function undo(){if(!hist.length)return;fut.push(snapS());doc=P.doc=JSON.parse(hist.pop());after()}
function redo(){if(!fut.length)return;hist.push(snapS());doc=P.doc=JSON.parse(fut.pop());after()}
function after(){if(sel&&!so())sel=null;props();tabRefresh();draw();dirty();tlRender()}
let saveT=0,tlT=0;function dirty(){$('#saveSt').textContent='Saving…';clearTimeout(saveT);saveT=setTimeout(save,900);if(doc&&doc.kind==='video'&&!VT.playing){cancelAnimationFrame(tlT);tlT=requestAnimationFrame(tlRender)}}
async function save(){if(!P)return;P.updated=Date.now();P.name=$('#pname').value||'Untitled';
 const used={},val=k=>{const a=assets.get(k);return a.blob||a.src};for(const o of doc.objects)if(o.src&&assets.has(o.src)&&!o.src.startsWith('ph-'))used[o.src]=val(o.src);
 for(const k of P.uploads||[])if(assets.has(k))used[k]=val(k);
 let th='';try{th=thumb(doc,360).toDataURL('image/jpeg',.7)}catch(e){}
 await dbPut({id:P.id,name:P.name,updated:P.updated,doc,assets:used,uploads:P.uploads||[],thumb:th});$('#saveSt').textContent='Saved locally'}
async function openSaved(id){const p=(await dbAll()).find(q=>q.id===id);if(!p)return show('home');
 for(const[k,v]of Object.entries(p.assets||{}))if(!assets.has(k)){if(v instanceof Blob)await loadMedia(k,v);else await loadAsset(k,v)}P=p;open()}

/* ---------- canvas view ---------- */
function size(){const r=$('#stage').getBoundingClientRect();dpr=window.devicePixelRatio||1;cv.width=Math.max(1,r.width*dpr);cv.height=Math.max(1,r.height*dpr);draw()}
function fit(){if(!doc)return;const r=$('#stage').getBoundingClientRect(),pad=r.width<600?24:60;V.s=Math.min((r.width-pad)/doc.w,(r.height-pad-56)/doc.h);V.ox=(r.width-doc.w*V.s)/2;V.oy=(r.height-doc.h*V.s)/2+26;size()}
function zoomAt(f,cx,cy){const r=$('#stage').getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const ns=Math.min(20,Math.max(.05,V.s*f));V.ox=cx-(cx-V.ox)*ns/V.s;V.oy=cy-(cy-V.oy)*ns/V.s;V.s=ns;draw()}
let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;paint()})}
function paint(){if(!doc||!$('#editor').classList.contains('on'))return;const W=cv.width/dpr,H=cv.height/dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 ctx.save();ctx.shadowColor='#0009';ctx.shadowBlur=30;ctx.fillStyle='#fff';ctx.fillRect(V.ox,V.oy,doc.w*V.s,doc.h*V.s);ctx.restore();
 if(doc.bg==='transparent'){ctx.save();ctx.beginPath();ctx.rect(V.ox,V.oy,doc.w*V.s,doc.h*V.s);ctx.clip();for(let y=0;y<doc.h*V.s;y+=12)for(let x=(y/12%2)*12;x<doc.w*V.s;x+=24){ctx.fillStyle='#ddd';ctx.fillRect(V.ox+x,V.oy+y,12,12)}ctx.restore()}
 ctx.save();ctx.translate(V.ox,V.oy);ctx.scale(V.s,V.s);ctx.beginPath();ctx.rect(0,0,doc.w,doc.h);ctx.clip();drawDoc(ctx,doc,{t:VT.t});
 if(cmp){ctx.save();ctx.beginPath();ctx.rect(0,0,doc.w*cmpX,doc.h);ctx.clip();drawDoc(ctx,doc,{raw:true,t:VT.t});ctx.restore()}
 ctx.restore();
 if(cmp){const x=V.ox+doc.w*V.s*cmpX,y=V.oy+doc.h*V.s/2;ctx.fillStyle='#fff';ctx.fillRect(x-1.5,V.oy,3,doc.h*V.s);ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.fill();ctx.fillStyle='#111';ctx.font='600 12px Inter';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('⇆',x,y);
  ctx.fillStyle='#000a';ctx.fillRect(V.ox+8,V.oy+8,64,24);ctx.fillRect(V.ox+doc.w*V.s-72,V.oy+8,64,24);ctx.fillStyle='#fff';ctx.fillText('Before',V.ox+40,V.oy+20);ctx.fillText('After',V.ox+doc.w*V.s-40,V.oy+20)}
 ctx.strokeStyle='#ff5a1f';ctx.lineWidth=1;for(const g of guides){ctx.beginPath();if(g[0]==='v'){const x=V.ox+g[1]*V.s;ctx.moveTo(x,V.oy-20);ctx.lineTo(x,V.oy+doc.h*V.s+20)}else{const y=V.oy+g[1]*V.s;ctx.moveTo(V.ox-20,y);ctx.lineTo(V.ox+doc.w*V.s+20,y)}ctx.stroke()}
 const o=so();if(o&&!cmp&&vis(o)){const c=corners(o).map(([x,y])=>[V.ox+x*V.s,V.oy+y*V.s]);ctx.strokeStyle=o.locked?'#9b9aa1':'#ff5a1f';ctx.lineWidth=1.5;ctx.beginPath();c.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.stroke();
  if(!o.locked){const hs=touch?11:7;c.forEach(p=>{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],hs,0,7);ctx.fill();ctx.stroke()});const rh=rotH(o);ctx.beginPath();ctx.moveTo((c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2);ctx.lineTo(...rh);ctx.stroke();ctx.fillStyle='#ff5a1f';ctx.beginPath();ctx.arc(rh[0],rh[1],hs,0,7);ctx.fill()}}
 $('#zPct').textContent=Math.round(V.s*100)+'%'}
const vis=q=>!q.hidden&&q.type!=='audio'&&(doc.kind!=='video'||active(q,VT.t));
let touch=matchMedia('(pointer:coarse)').matches;
function rotH(o){const c=corners(o).map(([x,y])=>[V.ox+x*V.s,V.oy+y*V.s]),mx=(c[0][0]+c[1][0])/2,my=(c[0][1]+c[1][1])/2,a=(o.rot||0)*Math.PI/180;return[mx+Math.sin(a)*34,my-Math.cos(a)*34]}

/* ---------- pointer interaction ---------- */
const pts=new Map();let G=null,lp=0;
const wpt=e=>{const r=cv.getBoundingClientRect();const sx=e.clientX-r.left,sy=e.clientY-r.top;return{sx,sy,x:(sx-V.ox)/V.s,y:(sy-V.oy)/V.s}};
cv.addEventListener('pointerdown',e=>{if(!doc)return;hideCtx();cv.setPointerCapture(e.pointerId);touch=e.pointerType==='touch';const p=wpt(e);pts.set(e.pointerId,p);
 if(pts.size===2){const[a,b]=[...pts.values()];G={t:'pinch',d:Math.hypot(a.sx-b.sx,a.sy-b.sy),s:V.s,ox:V.ox,oy:V.oy,mx:(a.sx+b.sx)/2,my:(a.sy+b.sy)/2};return}
 if(e.button===1||e.button===0&&e.altKey){G={t:'pan',p,ox:V.ox,oy:V.oy};return}
 if(cmp){G={t:'cmp'};cmpX=Math.min(1,Math.max(0,p.x/doc.w));draw();return}
 const o=so(),hr=touch?22:12;
 if(o&&!o.locked&&vis(o)){const rh=rotH(o);if(Math.hypot(p.sx-rh[0],p.sy-rh[1])<hr){mark();VT.lock=true;G={t:'rot',o};return}
  const c=corners(o);for(let i=0;i<4;i++){const sx=V.ox+c[i][0]*V.s,sy=V.oy+c[i][1]*V.s;if(Math.hypot(p.sx-sx,p.sy-sy)<hr){mark();VT.lock=true;G={t:'scale',o,i,o0:{...o},anc:c[(i+2)%4]};return}}}
 const target=[...doc.objects].reverse().find(q=>vis(q)&&hit(q,p.x,p.y,4/V.s));
 if(target){if(sel!==target.id){sel=target.id;props();tabRefresh()}
  if(!target.locked){mark();VT.lock=true;G={t:'move',o:target,p,x0:target.x,y0:target.y}}
  if(e.pointerType!=='mouse'){clearTimeout(lp);lp=setTimeout(()=>{G=null;showCtx(e.clientX,e.clientY)},550)}}
 else{if(sel){sel=null;props();tabRefresh()}G={t:'pan',p,ox:V.ox,oy:V.oy}}
 draw()});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=wpt(e);pts.set(e.pointerId,p);if(!G)return;
 if(G.t!=='pinch'&&G.p&&Math.hypot(p.sx-G.p.sx,p.sy-G.p.sy)>6)clearTimeout(lp);
 if(G.t==='pinch'&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.sx-b.sx,a.sy-b.sy),ns=Math.min(20,Math.max(.05,G.s*d/G.d)),mx=(a.sx+b.sx)/2,my=(a.sy+b.sy)/2;
  V.s=ns;V.ox=mx-(G.mx-G.ox)*ns/G.s;V.oy=my-(G.my-G.oy)*ns/G.s;draw();return}
 if(G.t==='pan'){V.ox=G.ox+p.sx-G.p.sx;V.oy=G.oy+p.sy-G.p.sy;draw();return}
 if(G.t==='cmp'){cmpX=Math.min(1,Math.max(0,p.x/doc.w));draw();return}
 const o=G.o;
 if(G.t==='move'){o.x=G.x0+p.x-G.p.x;o.y=G.y0+p.y-G.p.y;snap(o,e.shiftKey)}
 else if(G.t==='rot'){const cx=o.x+o.w/2,cy=o.y+o.h/2;let a=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI+90;a=((a%360)+360)%360;for(const s of[0,45,90,135,180,225,270,315,360])if(Math.abs(a-s)<4)a=s%360;o.rot=Math.round(a)}
 else if(G.t==='scale'){const o0=G.o0,[si,sj]=[[-1,-1],[1,-1],[1,1],[-1,1]][G.i],a=(o0.rot||0)*Math.PI/180,dx=p.x-G.anc[0],dy=p.y-G.anc[1];
  const lx=dx*Math.cos(-a)-dy*Math.sin(-a),ly=dx*Math.sin(-a)+dy*Math.cos(-a);let w=Math.max(12,lx*si),h=Math.max(12,ly*sj);
  const keep=(o.type!=='shape')!==e.shiftKey;if(keep){const k=Math.max(w/o0.w,h/o0.h);w=o0.w*k;h=o0.h*k}
  if(o.type==='text'){o.size=Math.max(6,o0.size*w/o0.w);o.w=w;if(o.strokeW)o.strokeW=o0.strokeW*w/o0.w;const tmp=document.createElement('canvas').getContext('2d');drawObj(tmp,o);h=o.h}
  else{o.w=w;o.h=h}
  const hx=si*w/2,hy=sj*h/2,cx=G.anc[0]+hx*Math.cos(a)-hy*Math.sin(a),cy=G.anc[1]+hx*Math.sin(a)+hy*Math.cos(a);o.x=cx-w/2;o.y=cy-h/2}
 dirty();draw()});
const up=e=>{pts.delete(e.pointerId);clearTimeout(lp);if(G&&G.o){if(doc.kind==='video'&&G.o.kf&&G.o.kf.length)upsertKF(G.o,VT.t);props();tlRender()}VT.lock=false;G=pts.size?null:null;guides=[];draw()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else{V.ox-=e.deltaX;V.oy-=e.deltaY;draw()}},{passive:false});
cv.addEventListener('dblclick',()=>{const o=so();if(o&&o.type==='text'){openProps();const t=$('#propB textarea');if(t){t.focus();t.select()}}});
cv.addEventListener('contextmenu',e=>{e.preventDefault();const p=wpt(e),t=[...doc.objects].reverse().find(q=>vis(q)&&hit(q,p.x,p.y));if(t){sel=t.id;props();draw();showCtx(e.clientX,e.clientY)}});
function snap(o,off){guides=[];if(off)return;const th=7/V.s,xs=[[0,'e'],[doc.w/2,'c'],[doc.w,'e']],ys=[[0,'e'],[doc.h/2,'c'],[doc.h,'e']];
 for(const q of doc.objects)if(q!==o&&!q.hidden){xs.push([q.x],[q.x+q.w/2],[q.x+q.w]);ys.push([q.y],[q.y+q.h/2],[q.y+q.h])}
 let bx=null,by=null;for(const[off2,f]of[[0,0],[o.w/2,1],[o.w,2]])for(const[v]of xs)if(Math.abs(o.x+off2-v)<th&&(!bx||Math.abs(o.x+off2-v)<bx[0]))bx=[Math.abs(o.x+off2-v),v-off2,v];
 for(const[off2]of[[0],[o.h/2],[o.h]])for(const[v]of ys)if(Math.abs(o.y+off2-v)<th&&(!by||Math.abs(o.y+off2-v)<by[0]))by=[Math.abs(o.y+off2-v),v-off2,v];
 if(bx){o.x=bx[1];guides.push(['v',bx[2]])}if(by){o.y=by[1];guides.push(['h',by[2]])}}

/* ---------- object actions ---------- */
function add(o,center=true){mark();if(center){o.x=(doc.w-o.w)/2;o.y=(doc.h-(o.h||o.size||100))/2}
 if(doc.kind==='video'&&o.start==null){const vis2=doc.objects.filter(q=>q.type!=='audio');Object.assign(o,{animIn:o.type==='text'?'fade':'none',animOut:'none',animDur:.6,loop:'none'});
  if(o.type==='audio'){const A0=doc.objects.filter(q=>q.type==='audio'&&(q.track||0)===0);o.track=0;o.start=A0.length?Math.max(...A0.map(q=>q.start+q.dur)):0;o.in=0;o.dur=assets.get(o.src).dur}
  else if(o.type==='video'||o.__main){const M=vis2.filter(q=>(q.track||0)===0);o.track=0;o.start=M.length?Math.max(...M.map(q=>q.start+q.dur)):0;o.in=0;o.dur=o.dur||(assets.get(o.src)||{}).dur||4;delete o.__main}
  else{o.track=Math.max(0,...vis2.map(q=>q.track||0))+1;o.start=VT.t;o.dur=3}}
 doc.objects.push(o);sel=o.id;if(o.type==='text')document.fonts.load(`40px "${o.font}"`).then(draw);props();tabRefresh();draw();tlRender();openProps()}
function act(a){const o=so();if(!o&&!['paste'].includes(a))return;mark();const i=doc.objects.indexOf(o),A=doc.objects;
 if(a==='dup'){const c=JSON.parse(JSON.stringify(o));c.id=uid();c.x+=30;c.y+=30;A.splice(i+1,0,c);sel=c.id}
 else if(a==='del'){A.splice(i,1);sel=null}
 else if(a==='front'){A.splice(i,1);A.push(o)}else if(a==='back'){A.splice(i,1);A.unshift(o)}
 else if(a==='fwd'&&i<A.length-1){A.splice(i,1);A.splice(i+1,0,o)}else if(a==='bwd'&&i>0){A.splice(i,1);A.splice(i-1,0,o)}
 else if(a==='lock')o.locked=!o.locked;else if(a==='hide')o.hidden=!o.hidden;
 else if(a==='fx')o.flipX=!o.flipX;else if(a==='fy')o.flipY=!o.flipY;
 else if(a.startsWith('al-')){const k=a.slice(3);if(k==='l')o.x=0;if(k==='c')o.x=(doc.w-o.w)/2;if(k==='r')o.x=doc.w-o.w;if(k==='t')o.y=0;if(k==='m')o.y=(doc.h-o.h)/2;if(k==='b')o.y=doc.h-o.h}
 else if(a==='fill'&&o.type==='image'){o.rot=0;o.x=0;o.y=0;o.w=doc.w;o.h=doc.h}
 props();tabRefresh();draw();tlRender()}
function showCtx(x,y){const m=$('#ctx'),o=so();if(!o)return;m.innerHTML=[['dup','Duplicate'],['front','Bring to front'],['fwd','Bring forward'],['bwd','Send backward'],['back','Send to back'],['lock',o.locked?'Unlock':'Lock'],['hide','Hide'],['del','Delete']].map(([a,l])=>`<button data-act="${a}">${l}</button>`).join('');
 m.classList.add('on');m.style.left=Math.min(x,innerWidth-200)+'px';m.style.top=Math.min(y,innerHeight-m.offsetHeight-10)+'px'}
const hideCtx=()=>$('#ctx').classList.remove('on');

/* ---------- uploads ---------- */
const base0=()=>({id:uid(),rot:0,op:1,blend:'source-over',shadow:{on:false,color:'#000000',blur:0,x:0,y:0}});
const readFile=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(f)});
async function shrink(src,max=2600){const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});if(Math.max(img.width,img.height)<=max)return src;
 const s=max/Math.max(img.width,img.height),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92)}
async function upload(files,addIt=true){let last=null;for(const f of files){
 if(doc.kind==='video'&&(f.type.startsWith('video/')||f.type.startsWith('audio/'))){const id='m-'+uid();toast('Loading '+f.name+'…');const a=await loadMedia(id,f);if(!a){toast('This file format is not supported');continue}P.uploads=[...(P.uploads||[]),id];
  if(a.kind==='audio')add({...base0(),type:'audio',name:f.name.replace(/\.\w+$/,'').slice(0,20),src:id,vol:1,x:0,y:0,w:0,h:0},false);
  else{const v=a.vid,k=Math.min(doc.w/v.videoWidth,doc.h/v.videoHeight);const o=I(id,0,0,v.videoWidth*k,v.videoHeight*k);o.type='video';o.name=f.name.replace(/\.\w+$/,'').slice(0,20);o.vol=1;if(Math.abs(v.videoWidth/v.videoHeight-doc.w/doc.h)<.2){o.w=doc.w;o.h=doc.h}add(o)}continue}
 if(!f.type.startsWith('image/'))continue;const id='u-'+uid(),src=await shrink(await readFile(f));const img=await loadAsset(id,src);if(!img)continue;
 P.uploads=[...(P.uploads||[]),id];last={id,img};if(addIt){const k=Math.min(doc.w*.8/img.width,doc.h*.8/img.height);const o=I(id,0,0,img.width*k,img.height*k);if(doc.kind==='video'){o.__main=1;o.loop='kenburns';o.dur=4;const k2=Math.max(doc.w/img.width,doc.h/img.height);o.w=doc.w;o.h=doc.h}add(o)}}
 dirty();tabRefresh();return last}

/* ---------- left panel ---------- */

function tab(t){curTab=t;$$('#rail button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
 if(t==='props'){openProps();return}
 $('#leftT').textContent={media:'Media',text:'Text',elements:'Elements',layers:'Layers',canvas:'Canvas',ai:'AI tools'}[t];leftHTML();
 if(innerWidth<=820){$('#props').classList.remove('open');$('#left').classList.add('open')}}
function tabRefresh(){if(curTab==='layers'||curTab==='media')leftHTML()}
const SHAPES=['rect','circle','tri','star','burst','arrow','slant','line','hex','heart','blob','pill','bolt','ring','scribble','squiggle','curvearrow'];
const STROKE_ONLY=['ring','scribble','squiggle','curvearrow'];
const STICK=['🔥','⚡','⭐','🏆','⚽','🏏','❤️','✨','👑','🎉','💯','🎯','😎','🚀','🍳','🥇'];
const BADGES=[['NEW','#ff5a1f','#ffffff'],['SALE','#e63946','#ffffff'],['LIVE','#e63946','#ffffff'],['HOT','#ffd23f','#141414'],['LIMITED','#141414','#ffd23f'],['FREE','#3ddc97','#0d2a1d']];
const TXT=[['Add heading','Anton',130,{}],['Add subheading','Oswald',64,{weight:700}],['Add body text','Inter',38,{}],
 ['NEON','Monoton',110,{color:'#ffffff',glow:40,glowC:'#ff2d95'}],['OUTLINE','Anton',120,{color:'#ffd23f',strokeW:6,stroke:'#000000'}],['GRADIENT','Montserrat',110,{weight:900,grad:true,color:'#ff5a1f',color2:'#ffd23f'}],
 ['Script vibes','Pacifico',90,{}],['TAG LABEL','Bebas Neue',60,{bg:{on:true,color:'#ff5a1f',pad:16,r:8}}],['Marker note','Permanent Marker',70,{}],['3D POP','Bangers',120,{color:'#ffd23f',shadow:{on:true,color:'#e63946',blur:0,x:8,y:8}}],
 ['ELEGANT','Cinzel',90,{weight:700,ls:12,color:'#ffd23f'}],['SPORTS','Teko',140,{weight:700,italic:true}]];
function leftHTML(){const B=$('#leftB');if(!doc)return;
 if(curTab==='media'){const ups=(P.uploads||[]).filter(k=>assets.has(k));
  const isV=doc.kind==='video';B.innerHTML=`<label class="drop">${isV?'Tap to add videos, music or photos':'Tap to upload photos'}<br><span class="small">or drop them on the canvas</span><input type="file" id="mUp" accept="${isV?'video/*,audio/*,image/*':'image/*'}" multiple hidden></label>
  ${ups.length?`<h4>Your uploads</h4><div class="thumbs">${ups.map(k=>{const a=assets.get(k);return a.kind==='audio'?`<button class="aud" data-addmedia="${k}">♪ Music</button>`:`<img src="${a.poster||a.src}" data-${a.kind==='video'?'addmedia':'addimg'}="${k}" alt="Upload">`}).join('')}</div>`:''}
  <h4>Sample photos</h4><div class="thumbs">${['ph-athlete','ph-city','ph-sunset','ph-abstract','ph-food','ph-phone','ph-fashion'].map(k=>`<img src="${assets.get(k)?.src||''}" data-addimg="${k}" alt="Sample">`).join('')}</div>`;
  $('#mUp').onchange=e=>upload(e.target.files)}
 else if(curTab==='text'){B.innerHTML=TXT.map((t,i)=>`<button class="fbtn" style="width:100%;margin-bottom:8px;font-family:'${t[1]}';${t[3].color?`color:${t[3].color};`:''}${t[3].glow?`text-shadow:0 0 12px ${t[3].glowC}`:''}" data-txt="${i}">${t[0]}</button>`).join('')}
 else if(curTab==='elements'){B.innerHTML=`<h4>Shapes</h4><div class="g3">${SHAPES.map(s=>`<button class="tile" data-shape="${s}"><canvas width="80" height="60" data-sp="${s}"></canvas>${s}</button>`).join('')}</div>
  <h4>Badges</h4><div class="g3">${BADGES.map((b,i)=>`<button data-badge="${i}" style="background:${b[1]};color:${b[2]};font-family:'Bebas Neue';font-size:20px">${b[0]}</button>`).join('')}</div>
  <h4>Stickers</h4><div class="g4">${STICK.map(s=>`<button class="fbtn" data-stick="${s}">${s}</button>`).join('')}</div>`;
  $$('[data-sp]').forEach(c=>{const x=c.getContext('2d'),k=c.dataset.sp;x.translate(40,30);shapePath(x,k,k==='line'||k==='squiggle'||k==='pill'||k==='scribble'?60:46,k==='line'?4:k==='squiggle'?12:k==='pill'?24:k==='scribble'?36:46,8);if(STROKE_ONLY.includes(k)){x.lineWidth=3;x.strokeStyle='#ffd23f';x.lineCap='round';x.stroke()}else{x.fillStyle='#ff5a1f';x.fill()}})}
 else if(curTab==='layers'){const L=[...doc.objects].reverse();B.innerHTML=L.length?L.map(o=>`<div class="lay ${o.id===sel?'on':''}" data-lay="${o.id}"><canvas width="80" height="80" data-lt="${o.id}"></canvas><span>${esc(o.name||o.type)}</span><button data-lact="hide" data-id="${o.id}" aria-label="Toggle visibility">${o.hidden?'◌':'●'}</button><button data-lact="lock" data-id="${o.id}" aria-label="Toggle lock">${o.locked?'🔒':'🔓'}</button></div>`).join('')
  +`<div class="row" style="margin-top:10px"><button data-act="fwd">Move up</button><button data-act="bwd">Move down</button></div>`:'<div class="empty">No layers yet.</div>';
  $$('[data-lt]').forEach(c=>{const o=doc.objects.find(q=>q.id===c.dataset.lt),x=c.getContext('2d'),k=70/Math.max(o.w,o.h||1);x.translate(40-(o.x+o.w/2)*k,40-(o.y+(o.h||0)/2)*k);x.scale(k,k);drawObj(x,{...o,hidden:false})})}
 else if(curTab==='ai')aiPanel(B);
 else if(curTab==='canvas'){B.innerHTML=`<h4>Size</h4><div class="g2">${SIZES.map(([n,s])=>`<button data-resize="${s}" class="${doc.w+'x'+doc.h===s?'on':''}">${n}</button>`).join('')}</div>
  <div class="g2" style="margin-top:8px"><div class="num"><span>W</span><input type="number" id="cW" value="${doc.w}"></div><div class="num"><span>H</span><input type="number" id="cH" value="${doc.h}"></div></div>
  <label><input type="checkbox" id="cScale" checked> Scale content with canvas</label><button id="cApply" style="width:100%;margin-top:8px">Apply size</button>
  <h4>Background</h4><div class="row"><input type="color" data-dk="bg" value="${doc.bg==='transparent'?'#ffffff':doc.bg}"><label style="margin:0"><input type="checkbox" data-dk="bgGrad" ${doc.bgGrad?'checked':''}> Gradient</label>${doc.bgGrad?`<input type="color" data-dk="bg2" value="${doc.bg2||'#000000'}">`:''}</div>
  <div class="swatches" style="margin-top:8px">${COLS.map(c=>`<button style="background:${c}" data-bgc="${c}" aria-label="${c}"></button>`).join('')}<button data-bgc="transparent" aria-label="Transparent" style="background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/10px 10px"></button></div>`}}

/* ---------- properties ---------- */
const sl=(k,l,v,mn,mx,st=1)=>`<label>${l} <output>${Math.round(v*100)/100}</output></label><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}">`;
const col=(k,v)=>`<input type="color" data-k="${k}" value="${/^#[0-9a-f]{6}$/i.test(v)?v:'#ffffff'}" aria-label="Colour">`;
const sw=k=>`<div class="swatches">${COLS.map(c=>`<button style="background:${c}" data-sw="${k}" data-v="${c}" aria-label="${c}"></button>`).join('')}</div>`;
const chk=(k,l,v)=>`<label class="chk"><input type="checkbox" data-k="${k}" ${v?'checked':''}> ${l}</label>`;
const numf=(k,l,v,st=1,dis)=>`<div class="num"><span>${l}</span><input type="number" step="${st}" data-k="${k}" value="${Math.round((v||0)*100)/100}" ${dis?'disabled':''}></div>`;
const openSec=new Set(['main','look','timing']);
const sec=(id,title,body)=>`<details data-sec="${id}" ${openSec.has(id)?'open':''}><summary>${title}</summary><div class="secB">${body}</div></details>`;
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.sec)d.open?openSec.add(d.dataset.sec):openSec.delete(d.dataset.sec)},true);
let imgTab='filters';
function openProps(){if(innerWidth<=820){$('#left').classList.remove('open');$('#props').classList.add('open')}}
function props(){const B=$('#propB'),o=so(),isV=doc&&doc.kind==='video';
 if(!o){$('#propT').textContent='Properties';B.innerHTML=`<p class="mute">Select something on the canvas${isV?' or timeline':''} to edit it, or add text, shapes and ${isV?'media':'photos'} from the left.</p>
  <div class="g2" style="margin-top:14px"><button data-txt="0">Add heading</button><label class="btn">Add ${isV?'media':'photo'}<input type="file" accept="${isV?'video/*,audio/*,image/*':'image/*'}" multiple hidden id="pUp"></label></div>
  <h4 style="margin-top:22px">Shortcuts</h4><p class="small mute">${isV?'Space play/pause · S split · ':''}Ctrl+Z undo · Ctrl+Y redo · Ctrl+D duplicate · Del delete · Arrows nudge · Shift free resize · Ctrl+scroll zoom</p>`;$('#pUp').onchange=e=>upload(e.target.files);return}
 $('#propT').textContent={text:'Text',shape:'Shape',image:'Photo',video:'Video clip',audio:'Audio'}[o.type];let h='';
 if(isV){h+=sec('timing','Timing',`<div class="g2">${numf('start','Start',o.start,.1)}${numf('dur','Length',o.dur,.1)}</div>
   ${o.type==='video'||o.type==='audio'?`<div class="g2" style="margin-top:8px">${numf('in','Trim',o.in||0,.1)}<select data-k="speed" aria-label="Speed">${[.25,.5,.75,1,1.25,1.5,2,3].map(s=>`<option value="${s}" ${s==(o.speed||1)?'selected':''}>${s}× speed</option>`).join('')}</select></div>`:''}
   <div class="g2" style="margin-top:10px"><button data-tjump="s">Go to start</button><button data-tjump="e">Go to end</button></div>`);
  if(o.type==='video'||o.type==='audio')h+=sec('sound','Sound',`${sl('vol','Volume',o.vol??1,0,2,.05)}${chk('mute','Mute',o.mute)}${sl('fadeIn','Fade in (s)',o.fadeIn||0,0,5,.1)}${sl('fadeOut','Fade out (s)',o.fadeOut||0,0,5,.1)}`);
  if(o.type!=='audio'){h+=sec('anim','Animation',`<div class="g2"><div><label>In</label><select data-k="animIn">${ANIMS.map(([v,l])=>`<option value="${v}" ${v===(o.animIn||'none')?'selected':''}>${l}</option>`).join('')}</select></div>
   <div><label>Out</label><select data-k="animOut">${ANIMS.map(([v,l])=>`<option value="${v}" ${v===(o.animOut||'none')?'selected':''}>${l}</option>`).join('')}</select></div></div>
   ${sl('animDur','Animation length (s)',o.animDur||.6,.1,3,.1)}<label>Loop effect</label><select data-k="loop">${LOOPS.map(([v,l])=>`<option value="${v}" ${v===(o.loop||'none')?'selected':''}>${l}</option>`).join('')}</select>`);
   const n=(o.kf||[]).length;h+=sec('kf','Keyframes',`<p class="small mute">Add a keyframe, move the playhead, then move, resize, rotate or fade the layer. THE COOK animates between keyframes.</p>
   <div class="g2"><button data-kf="add" class="pri">◆ Add keyframe</button><button data-kf="clear" ${n?'':'disabled'}>Clear (${n})</button></div>
   <label>Easing</label><select data-k="ease">${['smooth','linear','out','in','bounce'].map(v=>`<option ${v===(o.ease||'smooth')?'selected':''}>${v}</option>`).join('')}</select>`)}}
 if(o.type==='text'){h+=sec('main','Text',`<textarea rows="3" data-k="text">${esc(o.text)}</textarea>
  <label>Font</label><select data-k="font">${FONTS.map(f=>`<option ${f===o.font?'selected':''} style="font-family:'${f}'">${f}</option>`).join('')}</select>
  ${sl('size','Size',Math.round(o.size),8,600)}<div class="g2"><div><label>Weight</label><select data-k="weight">${[300,400,500,600,700,800,900].map(w=>`<option ${w==o.weight?'selected':''}>${w}</option>`).join('')}</select></div><div><label>Align</label><div class="seg">${['left','center','right'].map(a=>`<button data-set="align" data-v="${a}" class="${o.align===a?'on':''}" aria-label="Align ${a}">${a==='left'?'⇤':a==='center'?'↔':'⇥'}</button>`).join('')}</div></div></div>
  <div class="row" style="margin-top:10px">${chk('italic','Italic',o.italic)}${chk('upper','ALL CAPS',o.upper)}</div>`)
  +sec('fill','Colour',`<div class="row">${col('color',o.color)}${chk('grad','Gradient',o.grad)}${o.grad?col('color2',o.color2):''}</div>${sw('color')}${o.grad?sl('gang','Gradient angle',o.gang||90,0,360):''}`)
  +sec('space','Spacing',`${sl('lh','Line height',o.lh||1.1,.6,2.5,.05)}${sl('ls','Letter spacing',o.ls||0,-10,60)}`)
  +sec('outline','Outline & glow',`${sl('strokeW','Outline',o.strokeW||0,0,30)}<div class="row">${col('stroke',o.stroke)}</div>${sl('glow','Glow',o.glow||0,0,120)}<div class="row">${col('glowC',o.glowC||o.color)}</div>`)
  +sec('box','Background box',`${chk('bg.on','Show box',o.bg.on)}${o.bg.on?`<div class="row" style="margin-top:8px">${col('bg.color',o.bg.color)}</div>${sl('bg.pad','Padding',o.bg.pad,0,80)}${sl('bg.r','Roundness',o.bg.r,0,80)}`:''}`)}
 if(o.type==='shape')h+=sec('main','Shape',`<select data-k="shape">${SHAPES.map(s=>`<option ${s===o.shape?'selected':''}>${s}</option>`).join('')}</select>
  <label>Fill</label><div class="row">${col('fill',o.fill)}${chk('grad','Gradient',o.grad)}${o.grad?col('fill2',o.fill2):''}</div>${sw('fill')}${o.grad?sl('gang','Gradient angle',o.gang||90,0,360):''}
  ${o.shape==='rect'?sl('radius','Corner radius',o.radius||0,0,400):''}`)+sec('outline','Outline',`${sl('strokeW','Thickness',o.strokeW||0,0,40)}<div class="row">${col('stroke',o.stroke)}</div>`);
 if(o.type==='image'||o.type==='video'){let L=`<div class="tabs2">${['filters','adjust','photo','match'].map(t=>`<button data-itab="${t}" class="${imgTab===t?'on':''}">${{filters:'Filters',adjust:'Adjust',photo:'Crop & frame',match:'AI match'}[t]}</button>`).join('')}</div>`;
  if(imgTab==='filters')L+=`${o.type==='image'?`<button data-tog="auto" class="${o.auto?'on':''}" style="width:100%;margin-bottom:12px">✦ Auto-enhance</button>`:''}<div class="g3">${PRESETS.map(p=>`<button class="tile ${o.preset===p[0]?'on':''}" data-preset="${p[0]}"><canvas data-pv="${p[0]}" width="90" height="90"></canvas>${p[1]}</button>`).join('')}</div>`;
  if(imgTab==='adjust')L+=ADJ.filter(a=>o.type==='image'||['exp','con','sat','hue','temp','blur'].includes(a[0])).map(a=>sl('adj.'+a[0],a[1],(o.adj||{})[a[0]]??a[4],a[2],a[3])).join('')+`<button data-resetadj style="width:100%;margin-top:14px">Reset adjustments</button>`;
  if(imgTab==='photo')L+=`<div class="seg">${['cover','contain'].map(f=>`<button data-set="fit" data-v="${f}" class="${o.fit===f?'on':''}">${f==='cover'?'Fill frame':'Fit inside'}</button>`).join('')}</div>
   ${sl('zoom','Zoom',o.zoom||1,1,4,.01)}${sl('ox','Pan left / right',o.ox||0,-1,1,.01)}${sl('oy','Pan up / down',o.oy||0,-1,1,.01)}
   <label>Frame shape</label><select data-k="mask">${['none','circle','rect','hex','star','heart','blob','tri'].map(m=>`<option ${m===(o.mask||'none')?'selected':''}>${m}</option>`).join('')}</select>
   ${sl('radius','Corner radius',o.radius||0,0,500)}${sl('bw','Border',o.bw||0,0,60)}<div class="row">${col('bc',o.bc||'#ffffff')}</div>
   <div class="g2" style="margin-top:12px">${o.type==='image'?`<label class="btn">Replace<input type="file" id="repl" accept="image/*" hidden></label>`:''}<button data-act="fill">Fill canvas</button></div>`;
  if(imgTab==='match')L+=o.type==='video'?`<p class="small mute">Reference matching works on photos. For video clips, use Filters and Adjust. Full AI tools arrive in Preview 3.</p>`:`<p class="small mute">Upload a photo whose look you love. THE COOK copies its colour grade, tones and palette.</p>
   <label class="btn" style="width:100%">Upload reference<input type="file" id="refUp" accept="image/*" hidden></label>
   ${o.ref?`<div class="pal">${o.ref.pal.map(c=>`<i style="background:${c}"></i>`).join('')}</div>${sl('refAmt','Match strength',o.refAmt||0,0,100)}<button data-clearref style="width:100%;margin-top:8px">Remove reference</button>`:''}
   <label>Or match another layer</label><div class="thumbs">${doc.objects.filter(q=>q.type==='image'&&q!==o&&assets.get(q.src)).map(q=>`<img src="${assets.get(q.src).src}" data-refobj="${q.id}" alt="Layer">`).join('')||'<p class="small mute">No other photos in this design.</p>'}</div>`;
  h+=sec('look','Look',L)}
 if(o.type!=='audio'){h+=sec('pos','Position & size',`<div class="g2">${numf('x','X',o.x)}${numf('y','Y',o.y)}${numf('w','W',o.w)}${numf('h','H',o.h,1,o.type==='text')}</div>
  ${sl('rot','Rotation',o.rot||0,0,360)}${sl('op','Opacity',o.op??1,0,1,.01)}<label>Blend mode</label><select data-k="blend">${BLENDS.map(([v,l])=>`<option value="${v}" ${v===o.blend?'selected':''}>${l}</option>`).join('')}</select>
  <div class="g2" style="margin-top:10px"><button data-act="fx">Flip ↔</button><button data-act="fy">Flip ↕</button></div>`)
  +sec('align','Align to canvas',`<div class="g3">${[['l','Left'],['c','Centre'],['r','Right'],['t','Top'],['m','Middle'],['b','Bottom']].map(([k,l])=>`<button data-act="al-${k}">${l}</button>`).join('')}</div>`)
  +sec('shadow','Shadow',`${chk('shadow.on','Drop shadow',o.shadow&&o.shadow.on)}${o.shadow&&o.shadow.on?`<div class="row" style="margin-top:8px">${col('shadow.color',o.shadow.color.slice(0,7))}</div>${sl('shadow.blur','Blur',o.shadow.blur,0,120)}${sl('shadow.x','Offset X',o.shadow.x,-80,80)}${sl('shadow.y','Offset Y',o.shadow.y,-80,80)}`:''}`)}
 h+=`<div class="acts2"><button data-act="dup" title="Duplicate">⧉ Duplicate</button><button data-act="lock">${o.locked?'Unlock':'Lock'}</button>${o.type!=='audio'?`<button data-act="front">To front</button><button data-act="back">To back</button>`:''}<button data-act="del" class="danger">Delete</button></div>`;
 B.innerHTML=h;
 $$('[data-pv]').forEach(c=>{const a=assets.get(o.src);if(!a||!a.img)return;const x=c.getContext('2d'),src=processed(a.img,{...o,preset:c.dataset.pv},false,180),iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height;if(!iw)return;const k=Math.max(90/iw,90/ih);x.drawImage(src,(90-iw*k)/2,(90-ih*k)/2,iw*k,ih*k)});
 const rp=$('#repl');if(rp)rp.onchange=async e=>{const r=await upload(e.target.files,false);if(r){mark();o.src=r.id;props();draw()}};
 const ru=$('#refUp');if(ru)ru.onchange=async e=>{const f=e.target.files[0];if(!f)return;const img=await new Promise(async r=>{const i=new Image();i.onload=()=>r(i);i.src=await readFile(f)});mark();o.ref=refInfo(img);if(!o.refAmt)o.refAmt=75;props();draw();toast('Reference look applied')}}
const getP=(o,k)=>k.split('.').reduce((a,b)=>a&&a[b],o);
function setP(o,k,v){const ks=k.split('.');let t=o;while(ks.length>1){const n=ks.shift();t[n]??={};t=t[n]}t[ks[0]]=v}

/* ---------- events ---------- */
document.addEventListener('input',e=>{const el=e.target;
 if(el.dataset.k){const o=so();if(!o)return;mark();let v=el.type==='checkbox'?el.checked:el.type==='range'||el.type==='number'?+el.value:el.value;
  if(el.dataset.k.startsWith('adj.')){o.adj??={}}setP(o,el.dataset.k,v);if(el.dataset.k==='font')document.fonts.load(`40px "${v}"`).then(draw);
  if(el.dataset.k==='text')o.name=v.split('\n')[0].slice(0,18)||'Text';
  const out=el.previousElementSibling&&el.previousElementSibling.querySelector&&el.previousElementSibling.querySelector('output');if(out)out.textContent=Math.round(v*100)/100;
  if(doc.kind==='video'){if(o.kf&&o.kf.length&&['x','y','w','h','rot','op','size'].includes(el.dataset.k))upsertKF(o,VT.t);if(['start','dur','in','speed'].includes(el.dataset.k)){o.start=Math.max(0,o.start);o.dur=Math.max(.1,o.dur);tlRender()}}
  if(el.type==='checkbox'||el.tagName==='SELECT')props();draw()}
 else if(el.dataset.dk){mark();doc[el.dataset.dk]=el.type==='checkbox'?el.checked:el.value;if(el.dataset.dk==='bgGrad'&&!doc.bg2)doc.bg2='#ff5a1f';if(el.type==='checkbox')leftHTML();draw()}
 else if(el.id==='pname')dirty();
 else if(el.id==='tSearch'){tq=el.value.trim().toLowerCase();renderTpl()}
 else if(el.id==='eQ')$('#eQo').textContent=el.value});
document.addEventListener('click',async e=>{const b=e.target.closest('button,[data-addimg],[data-open],[data-lay],[data-refobj]');if(!b)return;const d=b.dataset,o=so();
 if(!b.closest('#ctx'))hideCtx();
 if(d.new){const[w,h]=d.new.split('x').map(Number);newProject({w,h,bg:'#ffffff',objects:[]},'Untitled design')}
 else if(d.newv){const[w,h]=d.newv.split('x').map(Number);newProject({kind:'video',w,h,fps:30,bg:'#000000',objects:[]},'Untitled video')}
 else if(d.addmedia){const a=assets.get(d.addmedia);if(a.kind==='audio')add({...base0(),type:'audio',name:'Music',src:d.addmedia,vol:1,x:0,y:0,w:0,h:0},false);else{const o=I(d.addmedia,0,0,doc.w,doc.h);o.type='video';o.name='Video';o.vol=1;add(o)}}
 else if(d.ai)aiHandle(d.ai);
 else if(d.kf&&o){mark();if(d.kf==='add'){upsertKF(o,VT.t);toast('Keyframe added at '+fmt(VT.t-o.start))}else o.kf=[];props();tlRender();draw()}
 else if(d.tjump&&o){seekTo(d.tjump==='s'?o.start:o.start+o.dur-.05)}
 else if(d.tpl){const t=TEMPLATES.find(q=>q.id===d.tpl);newProject(t.make(),t.name)}
 else if(d.cat){cat=d.cat;tTheme='All';renderTpl();$('#tpl').scrollIntoView({behavior:'smooth'})}
 else if(d.theme){tTheme=d.theme;renderTpl()}
 else if(d.q)quick(d.q);
 else if(d.qt){qtMode=d.qt;const f=$('#qtUp');f.accept=d.qt==='bg'?'image/*':'video/*,image/*,audio/*';f.click()}
 else if(d.del){e.stopPropagation();const p=(await dbAll()).find(q=>q.id===d.del);if(p&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete?';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='✕';b.classList.remove('warn')}},2500);return}await dbDel(d.del);renderHome()}
 else if(d.dupp){e.stopPropagation();const p=(await dbAll()).find(q=>q.id===d.dupp);if(p){await dbPut({...structuredClone(p),id:uid(),name:p.name+' copy',updated:Date.now()});renderHome();toast('Project duplicated')}}
 else if(d.bak){e.stopPropagation();backup(d.bak)}
 else if(d.open)openSaved(d.open);
 else if(d.tab)tab(d.tab);
 else if(d.close)$('#'+d.close).classList.remove('open');
 else if(d.addimg){const a=assets.get(d.addimg);if(a){const k=Math.min(doc.w*.8/a.img.width,doc.h*.8/a.img.height);const o=I(d.addimg,0,0,a.img.width*k,a.img.height*k);if(doc.kind==='video'){o.__main=1;o.loop='kenburns';o.dur=4;o.w=doc.w;o.h=doc.h}add(o)}}
 else if(d.txt){const t=TXT[+d.txt];add(T(t[0],0,0,Math.min(doc.w*.85,t[2]*t[0].length*.62+40),t[2],t[1],'#ffffff',{...t[3],color:t[3].color||(isLight(doc.bg)?'#141414':'#ffffff')}))}
 else if(d.shape){const s=Math.min(doc.w,doc.h)*.35,so2=STROKE_ONLY.includes(d.shape);add(R(d.shape,0,0,d.shape==='line'||d.shape==='squiggle'?s*1.5:d.shape==='slant'||d.shape==='arrow'||d.shape==='pill'||d.shape==='scribble'?s*1.6:s,d.shape==='line'?8:d.shape==='squiggle'?s*.2:d.shape==='pill'?s*.45:s,so2?'none':'#ff5a1f',so2?{strokeW:Math.round(s*.04),stroke:'#ffd23f',name:d.shape==='scribble'?'Hand circle':d.shape}:{}))}
 else if(d.badge){const g=BADGES[+d.badge];add(T(g[0],0,0,300,64,'Bebas Neue',g[2],{bg:{on:true,color:g[1],pad:18,r:10},ls:3}))}
 else if(d.stick)add(T(d.stick,0,0,220,180,'Inter','#ffffff',{name:'Sticker'}));
 else if(d.lay){sel=d.lay;props();leftHTML();draw();openProps()}
 else if(d.lact){e.stopPropagation();const q=doc.objects.find(x=>x.id===d.id);mark();q[d.lact==='hide'?'hidden':'locked']^=1;q.hidden=!!q.hidden;q.locked=!!q.locked;leftHTML();draw()}
 else if(d.act){act(d.act);hideCtx()}
 else if(d.set&&o){mark();o[d.set]=d.v;props();draw()}
 else if(d.sw&&o){mark();o[d.sw]=d.v;props();draw()}
 else if(d.bgc){mark();doc.bg=d.bgc;doc.bgGrad=false;leftHTML();draw()}
 else if(d.resize){const[w,h]=d.resize.split('x').map(Number);resizeDoc(w,h,true)}
 else if(b.id==='cApply')resizeDoc(+$('#cW').value||doc.w,+$('#cH').value||doc.h,$('#cScale').checked);
 else if(d.itab){imgTab=d.itab;props()}
 else if(d.preset&&o){mark();o.preset=d.preset;props();draw()}
 else if(d.tog&&o){mark();o[d.tog]=o[d.tog]?0:1;props();draw()}
 else if('resetadj' in d&&o){mark();o.adj={};props();draw()}
 else if('clearref' in d&&o){mark();o.ref=null;o.refAmt=0;props();draw()}
 else if(d.refobj&&o){const q=doc.objects.find(x=>x.id===d.refobj),a=assets.get(q.src);mark();o.ref=refInfo(processed(a.img,q,false,400));if(!o.refAmt)o.refAmt=75;props();draw();toast('Matched to that layer')}
 else if(d.x)$('#'+d.x).classList.remove('on');
 else if(b.closest('#eFmt')||b.closest('#eSc')){b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));expInfo()}
 else switch(b.id){
  case'back':if(VT.playing)stop(doc);await save();location.hash='home';show('home');break;
  case'undo':undo();break;case'redo':redo();break;
  case'zIn':zoomAt(1.25);break;case'zOut':zoomAt(.8);break;case'zFit':fit();break;
  case'cmpBtn':cmp=!cmp;b.classList.toggle('on',cmp);$('#hint').textContent=cmp?'Drag on the canvas to move the before/after divider':'';draw();break;
  case'expBtn':if(VT.playing){stop(doc);tlPh()}$('#exp').classList.add('on');$('#exp').classList.toggle('vid',doc.kind==='video');$('#eImg').removeAttribute('src');$('#eDl').style.display='none';expInfo();break;
  case'eGo':doExport();break;case'vFrame':{const c=renderTo(doc,1,{t:VT.t}),u=c.toDataURL('image/png'),a=$('#vFrameDl');a.href=u;a.download=(($('#pname').value||'frame').replace(/[^\w\- ]/g,'').trim()||'frame')+'-frame.png';a.style.display='flex';toast('Frame ready');break}case'vGo':vExport();break;case'vStop':vAbort=true;break}});
const isLight=c=>{if(!/^#/.test(c))return true;const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return r*.3+g*.59+b*.11>150};
function resizeDoc(w,h,scale){mark();if(scale){const k=Math.min(w/doc.w,h/doc.h),ox=(w-doc.w*k)/2,oy=(h-doc.h*k)/2;
 for(const o of doc.objects){o.x=o.x*k+ox;o.y=o.y*k+oy;o.w*=k;o.h*=k;if(o.size)o.size*=k;if(o.strokeW)o.strokeW*=k}}doc.w=w;doc.h=h;fit();leftHTML()}
const seg=id=>$(`#${id} .on`).dataset.v;
function expInfo(){const s=+seg('eSc');$('#eInfo').textContent=`${Math.round(doc.w*s)} × ${Math.round(doc.h*s)} px · ${seg('eFmt').toUpperCase()}`}
function doExport(){const f=seg('eFmt'),s=+seg('eSc'),q=+$('#eQ').value/100;let c;try{c=renderTo(doc,s)}catch(e){toast('Export failed: image too large for this device. Try 1×.');return}
 const url=c.toDataURL('image/'+f,q);$('#eImg').src=url;const a=$('#eDl');a.href=url;a.download=(($('#pname').value||'the-cook').replace(/[^\w\- ]/g,'').trim()||'the-cook')+'.'+(f==='jpeg'?'jpg':f);a.style.display='flex';a.textContent='Download '+a.download;toast('Export ready')}
document.addEventListener('keydown',e=>{if(!$('#editor').classList.contains('on'))return;const tag=e.target.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey,o=so();
 if(doc.kind==='video'&&k===' '){e.preventDefault();toggle();return}if(doc.kind==='video'&&k==='s'&&!m){$('#tSplit').click();return}
 if(m&&k==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(m&&k==='y'){e.preventDefault();redo()}else if(m&&k==='d'){e.preventDefault();act('dup')}
 else if((k==='delete'||k==='backspace')&&o){e.preventDefault();act('del')}
 else if(doc.kind==='video'&&!o&&k==='arrowleft'){seekTo(VT.t-1/30)}else if(doc.kind==='video'&&!o&&k==='arrowright'){seekTo(VT.t+1/30)}else if(k==='escape'){sel=null;props();draw()}
 else if(o&&k.startsWith('arrow')){e.preventDefault();mark();const n=e.shiftKey?10:1;if(k==='arrowleft')o.x-=n;if(k==='arrowright')o.x+=n;if(k==='arrowup')o.y-=n;if(k==='arrowdown')o.y+=n;draw()}});
$('#stage').addEventListener('dragover',e=>e.preventDefault());$('#stage').addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer.files.length)upload(e.dataTransfer.files)});
document.addEventListener('paste',e=>{if(!doc||!$('#editor').classList.contains('on'))return;const f=[...e.clipboardData.files].filter(x=>x.type.startsWith('image/'));if(f.length)upload(f)});
$('#homeUp').onchange=async e=>{const f=e.target.files[0];if(!f)return;const src=await shrink(await readFile(f)),id='u-'+uid(),img=await loadAsset(id,src);
 const k=Math.min(1,1600/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k);newProject({w,h,bg:'#000000',objects:[I(id,0,0,w,h)]},f.name.replace(/\.\w+$/,''));P.uploads=[id];sel=P.doc.objects[0].id;props();draw()};
new ResizeObserver(()=>{if(doc)size()}).observe($('#stage'));
document.fonts.addEventListener('loadingdone',()=>{draw()});
window.addEventListener('hashchange',()=>{if(location.hash!=='#edit'&&$('#editor').classList.contains('on')){save();show('home')}});

/* ---------- boot ---------- */
(async()=>{await dbOpen();for(const k of['athlete','city','sunset','abstract','food','phone','fashion'])await loadAsset('ph-'+k,placeholder(k));
 FONTS.forEach(f=>document.fonts.load(`40px "${f}"`));
 const last=lsGet('cook-last');if(location.hash==='#edit'&&last)openSaved(last);else show('home');
 document.fonts.ready.then(()=>{if($('#home').classList.contains('on'))renderHome()})})();

/* ---------- video studio glue ---------- */
function seekTo(t){if(!doc)return;seek(doc,t);draw();tlPh();if(sel&&so())props()}
function toggle(){if(VT.playing){stop(doc);tlPh();draw();props()}else{sel=null;props();play(doc,()=>{paint();tlPh()})}}
const TLAPI={captions:()=>{tab('ai');setTimeout(()=>{const c=$('[data-ai="captions"]');if(c)c.closest('.aiC').scrollIntoView({behavior:'smooth'})},60)},doc:()=>doc,sel:()=>sel,select:id=>{sel=id;props();draw();tlRender()},mark,changed:fin=>{dirty();draw();if(fin){props();tabRefresh()}},seek:seekTo,toggle,upload,act,toast};
hooks.redraw=()=>{if(!VT.playing)draw()};
let vAbort=false;
async function vExport(){const res=+seg('vRes'),q=+seg('vQ'),long=Math.max(doc.w,doc.h),k=res/Math.min(doc.w,doc.h)>1?res/Math.min(doc.w,doc.h):1;
 let w=Math.round(doc.w*res/Math.min(doc.w,doc.h)/2)*2,h=Math.round(doc.h*res/Math.min(doc.w,doc.h)/2)*2;
 vAbort=false;$('#vGo').disabled=true;$('#vStop').style.display='flex';$('#vOut').style.display='none';$('#vBar').style.width='0%';
 try{const r=await exportVideo(doc,{w,h,fps:30,mbps:q*(w*h)/(1080*1920),onProgress:p=>{$('#vBar').style.width=Math.round(p*100)+'%';$('#vPct').textContent=Math.round(p*100)+'%'},abort:()=>vAbort});
  if(r){const url=URL.createObjectURL(r.blob),a=$('#vDl');$('#vVid').src=url;a.href=url;a.download=(($('#pname').value||'the-cook').replace(/[^\w\- ]/g,'').trim()||'the-cook')+'.'+r.ext;a.textContent='Download '+a.download;$('#vOut').style.display='block';$('#vBar').style.width='100%';$('#vPct').textContent='Done · '+(r.blob.size/1048576).toFixed(1)+' MB';toast('Video ready')}
  else{$('#vPct').textContent='Cancelled'}}
 catch(err){toast(err.message||'Export failed')}
 $('#vGo').disabled=false;$('#vStop').style.display='none';seekTo(0)}
document.addEventListener('click',e=>{const b=e.target.closest('#vRes button,#vQ button');if(b){b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}});
initAI({doc:()=>doc,so,P:()=>P,mark,after,toast,addUpload:id=>{P.uploads=[...(P.uploads||[]),id]},select:id=>{sel=id;props();draw()},seek:t=>seekTo(t)});
if('serviceWorker' in navigator&&location.protocol==='https:'&&!location.hostname.endsWith('claude.ai')&&!location.hostname.includes('claudeusercontent'))navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- backup & restore (.cook files) ---------- */
const toData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function backup(id){const p=(await dbAll()).find(q=>q.id===id);if(!p)return;toast('Preparing backup…');const as={};
 for(const[k,v]of Object.entries(p.assets||{}))as[k]=v instanceof Blob?{blob:await toData(v)}:v;
 const file=new Blob([JSON.stringify({app:'THE COOK',v:1,project:{...p,assets:as}})],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');
 a.href=url;a.download=(p.name.replace(/[^\w\- ]/g,'').trim()||'project')+'.cook';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('Backup downloaded. Open it on any device with Restore.')}
$('#restore').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='THE COOK')throw 0;const p=j.project,as={};
 for(const[k,v]of Object.entries(p.assets||{}))as[k]=v&&v.blob?await (await fetch(v.blob)).blob():v;
 if((await dbAll()).some(q=>q.id===p.id))p.id=uid();await dbPut({...p,assets:as,updated:Date.now()});renderHome();toast('Restored "'+p.name+'"')}catch(err){toast('That file is not a THE COOK backup')}e.target.value=''};

/* ---------- quick actions (core features, one tap) ---------- */
const QV=[['captions','CC','Auto captions'],['auto','✦','Auto-edit'],['ref','◎','Copy a reel'],['beats','♫','Beat sync'],['silence','✂','Cut silences'],['bg','⬚','Remove BG'],['text','T','Add text'],['export','⇩','Export']];
const QD=[['ref','◎','Copy a design'],['bg','⬚','Remove BG'],['enh','✧','Auto-enhance'],['pal','◑','Smart colours'],['text','T','Add text'],['photo','▣','Add photo'],['export','⇩','Export']];
function qbar(){const isV=doc.kind==='video';$('#qbar').innerHTML=(isV?QV:QD).map(([k,i,l])=>`<button data-q="${k}"><i>${i}</i>${l}</button>`).join('')}
function focusAI(sel){tab('ai');setTimeout(()=>{const el=sel==='ref'?$('#rcUp'):$(`[data-ai="${sel}"]`);const c=el&&el.closest('.aiC');if(c){c.scrollIntoView({behavior:'smooth',block:'start'});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash')}if(innerWidth<=820)$('#left').classList.add('open')},80)}
function quick(q){if(q==='export')return $('#expBtn').click();if(q==='text')return $('[data-txt="0"]')?$('[data-txt="0"]').click():(tab('text'),0);
 if(q==='photo'){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=()=>upload(i.files);i.click();return}
 if(q==='bg'&&!(so()&&so().type==='image')){const im=doc.objects.find(o=>o.type==='image');if(im){sel=im.id;props();draw()}else toast('Add a photo first, then tap Remove BG')}
 focusAI(q)}
let qtMode='captions';
$('#qtUp').onchange=async e=>{const files=[...e.target.files];if(!files.length)return;e.target.value='';
 if(qtMode==='bg'){const f=files[0],src=await shrink(await readFile(f)),id='u-'+uid(),img=await loadAsset(id,src),k=Math.min(1,1600/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k);
  newProject({w,h,bg:'#ffffff',objects:[I(id,0,0,w,h)]},f.name.replace(/\.\w+$/,''));P.uploads=[id];sel=P.doc.objects[0].id;props();draw();focusAI('bg');return}
 newProject({kind:'video',w:1080,h:1920,fps:30,bg:'#000000',objects:[]},{captions:'Captioned video',auto:'Auto-edit',ref:'Reference edit'}[qtMode]||'Untitled video');
 await new Promise(r=>setTimeout(r,120));await upload(files);focusAI(qtMode)};
