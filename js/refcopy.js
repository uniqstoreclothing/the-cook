// Copy a reference edit: analyse a reel or poster and turn it into a reusable "style recipe"
import {assets,uid} from './engine.js';
import {T,I} from './templates.js';
import {refInfo} from './fx.js';
let H=null;export function initRef(h){H=h}
const OCR='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js';
const lum=(r,g,b)=>r*.299+g*.587+b*.114,hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const med=a=>{const s=[...a].sort((p,q)=>p-q);return s.length?s[Math.floor(s.length/2)]:0};

/* ---- frame sampling ---- */
async function openVideo(file){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(file);await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error('Could not read that video'))});return v}
const seekTo=(v,t)=>new Promise(r=>{v.onseeked=()=>r();v.currentTime=Math.min(t,v.duration-.05)});
function small(v,c,x){x.drawImage(v,0,0,c.width,c.height);return x.getImageData(0,0,c.width,c.height).data}

/* ---- OCR on-screen text ---- */
let ocrW=null;async function ocr(){if(!ocrW){H.status('Loading text reader…',null);let Tess;try{Tess=(await import(OCR)).default}catch(e){throw new Error('Could not load the text reader. Check your internet (first time only).')}ocrW=await Tess.createWorker('eng')}return ocrW}
function textStyleFrom(words,img,W,H2){if(!words.length)return null;const x=img.getContext('2d',{willReadFrequently:true});
 const per=words.map(w=>{const b=w.bbox,bw=b.x1-b.x0,bh=b.y1-b.y0;if(bw<4||bh<4)return null;const d=x.getImageData(b.x0,b.y0,bw,bh).data;
  let br=[0,0,0],n=0;for(let i=0;i<bw;i++)for(const j of[0,bh-1]){const k=(j*bw+i)*4;br[0]+=d[k];br[1]+=d[k+1];br[2]+=d[k+2];n++}for(let j=0;j<bh;j++)for(const i of[0,bw-1]){const k=(j*bw+i)*4;br[0]+=d[k];br[1]+=d[k+1];br[2]+=d[k+2];n++}br=br.map(v=>v/n);
  const px=[];let dark=0,bvar=0;for(let k=0;k<d.length;k+=4){const c=[d[k],d[k+1],d[k+2]];px.push([dist(c,br),c]);if(lum(...c)<45)dark++}px.sort((p,q)=>q[0]-p[0]);
  const top=px.slice(0,Math.max(1,Math.floor(px.length*.22)));const col=[0,1,2].map(i=>top.reduce((s,p)=>s+p[1][i],0)/top.length);
  return{col,bg:br,dark:dark/(bw*bh),h:bh,w:bw,chars:w.text.length,cx:(b.x0+b.x1)/2/W,cy:(b.y0+b.y1)/2/H2,text:w.text}}).filter(Boolean);
 if(!per.length)return null;const tc=[0,1,2].map(i=>med(per.map(p=>p.col[i]))),bg=[0,1,2].map(i=>med(per.map(p=>p.bg[i]))),hgt=med(per.map(p=>p.h));
 const letters=per.map(p=>p.text).join('').replace(/[^A-Za-z]/g,''),upper=letters&&letters.replace(/[^A-Z]/g,'').length/letters.length>.7;
 const ratio=med(per.map(p=>p.w/p.chars/p.h));const font=ratio<.5?(upper?'Anton':'Oswald'):ratio<.62?(upper?'Bebas Neue':'Inter'):(upper?'Montserrat':'Poppins');
 const outline=lum(...tc)>150&&med(per.map(p=>p.dark))>.1&&lum(...bg)>55,box=lum(...bg)<45&&med(per.map(p=>p.dark))>.35&&lum(...tc)>150;
 const odd=per.filter(p=>dist(p.col,tc)>90);const hl=odd.length&&odd.length<per.length/2?hex(odd[0].col):null;
 return{color:hex(tc),font,weight:font==='Montserrat'||font==='Poppins'?900:700,upper,strokeW:outline?.09:0,stroke:'#000000',bg:box?{on:true,color:hex(bg),pad:.3,r:10}:null,
  kmode:hl?'hl':null,hlColor:hl,sizeRel:hgt*(upper?1.35:1.6)/W,pos:med(per.map(p=>p.cy))<.33?'top':med(per.map(p=>p.cy))<.6?'middle':'bottom',words:Math.max(1,Math.round(med(per.map(()=>per.length))))}}

/* ---- analyse a reference video ---- */
export async function analyseVideo(file){const v=await openVideo(file),D=Math.min(v.duration,40),fps=8,c=document.createElement('canvas');c.width=48;c.height=64;const x=c.getContext('2d',{willReadFrequently:true});
 const fr=[];for(let t=0;t<D;t+=1/fps){await seekTo(v,t);const d=small(v,c,x);let L=0,acc=[0,0,0],acc2=[0,0,0];for(let i=0;i<d.length;i+=4){L+=lum(d[i],d[i+1],d[i+2]);for(let k=0;k<3;k++){acc[k]+=d[i+k];acc2[k]+=d[i+k]**2}}
  const n=d.length/4;fr.push({t,d:new Uint8ClampedArray(d),L:L/n,mu:acc.map(s=>s/n),sd:acc.map((s,k)=>Math.sqrt(Math.max(1,acc2[k]/n-(s/n)**2)))});H.status(`Watching the reference… ${Math.round(t/D*100)}%`,t/D*.7)}
 const diff=(a,b)=>{let s=0;for(let i=0;i<a.length;i+=4)s+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);return s/(a.length/4*3)};
 const zoomDiff=(a,b)=>{let s=0,n=0;const W=48,Hh=64,k=1.06;for(let y=4;y<Hh-4;y+=2)for(let xx=4;xx<W-4;xx+=2){const sx=Math.round(W/2+(xx-W/2)/k),sy=Math.round(Hh/2+(y-Hh/2)/k),i=(y*W+xx)*4,j=(sy*W+sx)*4;s+=Math.abs(a[j]-b[i])+Math.abs(a[j+1]-b[i+1])+Math.abs(a[j+2]-b[i+2]);n++}return s/(n*3)};
 const shiftDiff=(a,b)=>{let best=1e9;for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]]){let s=0,n=0;for(let y=4;y<60;y+=2)for(let xx=4;xx<44;xx+=2){const i=(y*48+xx)*4,j=((y+dy)*48+xx+dx)*4;s+=Math.abs(a[j]-b[i])+Math.abs(a[j+1]-b[i+1])+Math.abs(a[j+2]-b[i+2]);n++}best=Math.min(best,s/(n*3))}return best};
 const df=fr.slice(1).map((f,i)=>diff(fr[i].d,f.d)),m=med(df)||1,th=Math.max(28,m*4);
 const cuts=[];df.forEach((d,i)=>{if(d>th&&d>=(df[i-1]||0)&&d>=(df[i+1]||0)){const t=fr[i+1].t;if(!cuts.length||t-cuts[cuts.length-1]>.3)cuts.push(t)}});
 const trans=cuts.map(t=>{const i=Math.round(t*fps),win=fr.slice(Math.max(0,i-4),i+3),pre=fr.slice(Math.max(0,i-12),Math.max(1,i-4));const base=pre.length?pre.reduce((s,f)=>s+f.L,0)/pre.length:100;
  if(Math.max(...win.map(f=>f.L))>Math.min(250,base+55))return'flash';if(Math.min(...win.map(f=>f.L))<22&&base>55)return'fade';
  const near=df.slice(Math.max(0,i-4),i+3).filter(d=>d>m*2.2).length;if(near>=3)return'blur';
  const a=fr[i-1],b=fr[i];if(a&&b&&zoomDiff(a.d,b.d)<diff(a.d,b.d)*.75)return'zoom-out';return'none'});
 let zoomy=0,shaky=0,cnt=0;for(let i=1;i<fr.length;i++){if(cuts.some(t=>Math.abs(t-fr[i].t)<.2))continue;const d=df[i-1];if(d<4)continue;cnt++;if(zoomDiff(fr[i-1].d,fr[i].d)<d*.7)zoomy++;if(shiftDiff(fr[i-1].d,fr[i].d)<d*.6&&d>m*1.5)shaky++}
 const st=[0,1,2].map(k=>[fr.reduce((s,f)=>s+f.mu[k],0)/fr.length,fr.reduce((s,f)=>s+f.sd[k],0)/fr.length]);
 const shots=[];let prev=0;for(const t of cuts.concat([D])){if(t-prev>.15)shots.push(+(t-prev).toFixed(2));prev=t}
 let bpm=0,onBeat=false;try{H.status('Listening to its music…',.75);const b=await H.beats(file);bpm=b.bpm;const bt=b.beats;onBeat=cuts.length>2&&cuts.filter(t=>bt.some(q=>Math.abs(q-t)<.09)).length/cuts.length>.55}catch(e){}
 // on-screen text
 let cap=null,title=null;try{const w=await ocr(),big=document.createElement('canvas'),sc=Math.min(1,720/v.videoWidth);big.width=Math.round(v.videoWidth*sc);big.height=Math.round(v.videoHeight*sc);const bx=big.getContext('2d',{willReadFrequently:true});
  const times=[...new Set([.6,1.4,...shots.map((s,i)=>shots.slice(0,i).reduce((a,b)=>a+b,0)+s/2)].filter(t=>t<D).slice(0,9).map(t=>+t.toFixed(2)))],found=[];
  for(const[i,t]of times.entries()){H.status(`Reading on-screen text… ${i+1}/${times.length}`,.8+.2*i/times.length);await seekTo(v,t);bx.drawImage(v,0,0,big.width,big.height);
   const{data}=await w.recognize(big);const ws=(data.words||[]).filter(q=>q.confidence>62&&/[A-Za-z0-9]{2,}/.test(q.text));if(ws.length)found.push({t,ws,st:textStyleFrom(ws,big,big.width,big.height),txt:ws.map(q=>q.text).join(' ')})}
  const changing=found.filter((f,i)=>found.findIndex(g=>g.txt===f.txt)===i);const early=found.filter(f=>f.t<2.2&&f.st).sort((a,b)=>b.st.sizeRel-a.st.sizeRel)[0];
  if(early)title={...early.st,text:early.txt};const capF=changing.filter(f=>f!==early&&f.st);if(capF.length){const s=capF[Math.floor(capF.length/2)].st;cap={...s,words:Math.max(1,Math.min(6,Math.round(med(capF.map(f=>f.ws.length)))))}}}
 catch(e){H.toast(e.message||'Text reading skipped')}
 const pc=document.createElement('canvas');pc.width=120;pc.height=160;await seekTo(v,D/2);pc.getContext('2d').drawImage(v,0,0,120,160);const pal=refInfo(pc).pal;
 const mix={};trans.forEach(t=>mix[t]=(mix[t]||0)+1);
 return{id:uid(),name:file.name.replace(/\.\w+$/,'').slice(0,28),kind:'video',dur:D,shots:shots.length?shots:[2],trans:trans.length?trans:['none'],mix,zoomy:cnt?zoomy/cnt:0,shaky:cnt?shaky/cnt:0,st,pal,bpm,onBeat,cap,title,aspect:v.videoWidth/v.videoHeight,audio:file}}

/* ---- analyse a reference poster / photo ---- */
export async function analysePoster(file){const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=URL.createObjectURL(file)});const c=document.createElement('canvas'),sc=Math.min(1,1000/img.width);c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);const info=refInfo(c),d=x.getImageData(0,0,c.width,c.height).data;
 let bd=[0,0,0],n=0;for(let i=0;i<c.width;i+=4)for(const j of[2,c.height-3]){const k=(j*c.width+i)*4;bd[0]+=d[k];bd[1]+=d[k+1];bd[2]+=d[k+2];n++}bd=bd.map(v=>v/n);
 let head=null,body=null;try{const w=await ocr();H.status('Reading the poster text…',null);const{data}=await w.recognize(c);const ws=(data.words||[]).filter(q=>q.confidence>60&&/[A-Za-z0-9]{2,}/.test(q.text));
  if(ws.length){const hs=ws.map(q=>q.bbox.y1-q.bbox.y0),cut=Math.max(...hs)*.6,bigW=ws.filter(q=>q.bbox.y1-q.bbox.y0>=cut),smallW=ws.filter(q=>q.bbox.y1-q.bbox.y0<cut);head=textStyleFrom(bigW,c,c.width,c.height);body=smallW.length?textStyleFrom(smallW,c,c.width,c.height):null}}
 catch(e){H.toast(e.message||'Text reading skipped')}
 const cols=info.pal.map(s=>s.match(/\d+/g).map(Number)),sat=q=>Math.max(...q)-Math.min(...q);const accent=hex([...cols].sort((p,q)=>sat(q)-sat(p))[0]);
 return{id:uid(),name:file.name.replace(/\.\w+$/,'').slice(0,28),kind:'poster',st:info.st,pal:info.pal,bg:hex(bd),accent,head,body}}

/* ---- apply ---- */
export function capStyleOf(r){const s=r.cap||r.title;if(!s)return null;const e={font:s.font,weight:s.weight,color:s.color,upper:s.upper,stroke:'#000000'};if(s.strokeW)e.strokeW=s.strokeW;if(s.bg)e.bg=s.bg;
 if(s.kmode){e.kmode='hl';e.hlColor=s.hlColor;e.hlScale=1.1}else if((r.cap&&r.cap.words||3)<=2){e.kmode='reveal';e.hlColor=s.color}if(!s.strokeW&&!s.bg)e.shadow={on:true,color:'#000000cc',blur:14,x:0,y:3};return e}
export function applyLookTo(doc,r,amt=.8){const adj=H.lookAdj(r.st);let n=0;for(const o of doc.objects)if(o.type==='video'||o.type==='image'){o.adj={...(o.adj||{}),...Object.fromEntries(Object.entries(adj).map(([k,v])=>[k,Math.round(v*amt)]))};if(o.type==='image'){o.ref={st:r.st,pal:r.pal||[]};o.refAmt=Math.round(amt*80)}n++}return n}
export function applyPoster(doc,r){let n=0;doc.bg=r.bg;doc.bgGrad=false;const texts=doc.objects.filter(o=>o.type==='text').sort((a,b)=>b.size-a.size);
 texts.forEach((o,i)=>{const s=i===0?r.head:(r.body||r.head);if(!s)return;o.font=s.font;o.weight=s.weight;o.color=s.color;o.upper=s.upper;o.strokeW=s.strokeW?Math.round(o.size*s.strokeW):0;o.stroke='#000000';if(s.bg)o.bg={...o.bg,on:true,color:s.bg.color};o.grad=false;n++});
 for(const o of doc.objects){if(o.type==='shape'&&o.fill!=='none'){o.fill=r.accent;o.grad=false;n++}if(o.type==='shape'&&o.fill==='none'){o.stroke=r.accent}}n+=applyLookTo(doc,r,.7);return n}
export function autoEditFrom(doc,P,r,opts){const media=(P.uploads||[]).map(k=>[k,assets.get(k)]).filter(([,a])=>a&&a.kind!=='audio');if(!media.length)throw new Error('Upload your clips or photos first (Media tab)');
 const musicId=opts.musicId,total=opts.total;let grid=opts.beats||null;const cuts=[0];let si=0,t=0;
 while(t<total-.3){let d=r.shots[si%r.shots.length];si++;let nt=t+Math.max(.3,Math.min(8,d));if(grid&&r.onBeat!==false){const near=grid.reduce((b,q)=>Math.abs(q-nt)<Math.abs(b-nt)?q:b,nt);if(Math.abs(near-nt)<.35&&near>t+.25)nt=near}if(nt>total)nt=total;cuts.push(nt);t=nt}
 if(cuts[cuts.length-1]<total)cuts.push(total);
 doc.objects.length=0;const cursor={},adj=H.lookAdj(r.st);
 for(let i=0;i<cuts.length-1;i++){const[k,a]=media[i%media.length],st=cuts[i],du=cuts[i+1]-cuts[i];let o;
  if(a.kind==='video'){const vv=a.vid,f=Math.max(doc.w/vv.videoWidth,doc.h/vv.videoHeight);o=I(k,0,0,vv.videoWidth*f,vv.videoHeight*f);o.x=(doc.w-o.w)/2;o.y=(doc.h-o.h)/2;o.type='video';o.name='Clip';o.vol=musicId?0:1;
   let ci=cursor[k]??Math.min(a.dur*.1,2);if(ci+du>a.dur)ci=0;o.in=ci;cursor[k]=ci+du+.3;o.dur=Math.min(du,a.dur)}
  else{const im=a.img,f=Math.max(doc.w/im.width,doc.h/im.height);o=I(k,0,0,im.width*f,im.height*f);o.x=(doc.w-o.w)/2;o.y=(doc.h-o.h)/2;o.dur=du}
  const tr=r.trans[i%r.trans.length];Object.assign(o,{start:st,track:0,animIn:i?(tr==='none'?'none':tr):'fade',animOut:'none',animDur:tr==='flash'?.18:Math.min(.45,du/3),adj:{...adj},
   loop:r.zoomy>.25||a.kind!=='video'?'kenburns':r.shaky>.2&&i%3===1?'shake':'none'});doc.objects.push(o)}
 if(opts.title){const s=r.title||r.cap,e=s?capStyleOf({cap:s}):{font:'Anton',color:'#ffffff'},size=Math.round(doc.w*(s&&s.sizeRel?Math.min(.18,s.sizeRel*1.4):.13));
  const tt=T(s&&s.upper!==false?opts.title.toUpperCase():opts.title,doc.w*.06,doc.h*(s&&s.pos==='top'?.12:s&&s.pos==='bottom'?.68:.4),doc.w*.88,size,e.font||'Anton',e.color||'#ffffff',{...e,kmode:null,strokeW:e.strokeW?Math.round(size*e.strokeW):0,shadow:{on:true,color:'#000000aa',blur:24,x:0,y:8}});
  Object.assign(tt,{start:.15,dur:Math.min(3,total/3),track:1,animIn:'pop',animOut:'fade',animDur:.35,loop:'none'});doc.objects.push(tt)}
 if(musicId)doc.objects.push({id:uid(),type:'audio',name:'Music',src:musicId,x:0,y:0,w:0,h:0,rot:0,op:1,blend:'source-over',start:0,in:0,dur:Math.min(total,assets.get(musicId).dur),track:0,vol:1,fadeIn:.2,fadeOut:1.2});
 return cuts.length-1}

/* ---- saved styles ---- */
const KEY='cook-styles';export function savedStyles(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
export function saveStyle(r){const s=savedStyles().filter(q=>q.id!==r.id),{audio,...lite}=r;s.unshift(lite);try{localStorage.setItem(KEY,JSON.stringify(s.slice(0,30)))}catch(e){}}
export function deleteStyle(id){try{localStorage.setItem(KEY,JSON.stringify(savedStyles().filter(q=>q.id!==id)))}catch(e){}}
