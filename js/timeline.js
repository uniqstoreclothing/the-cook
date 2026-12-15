// Timeline UI for the Video Studio
import {assets,uid} from './engine.js';
import {VT,duration} from './video.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=(t%60).toFixed(1).padStart(4,'0');return`${m}:${s}`};
let A=null,pps=60,snapOn=true;
const isA=o=>o.type==='audio';
const COL={video:'#2f5bd3',image:'#7b5cff',text:'#ff5a1f',shape:'#d9468a',audio:'#1f9e6e'};
export function initTL(api){A=api;const tl=$('#tl');
 tl.innerHTML=`<div class="tlBar"><button class="ic pri" id="tPlay" aria-label="Play">▶</button><span id="tTime" class="tTime">0:00.0 / 0:00.0</span>
 <div class="sp"></div><button id="tCap" title="Auto captions" class="capBtn">CC <span class="lbl">Captions</span></button><button id="tSplit" title="Split at playhead">✂ <span class="lbl">Split</span></button><button id="tDup" title="Duplicate">⧉ <span class="lbl">Duplicate</span></button><button id="tDel" title="Delete">🗑 <span class="lbl">Delete</span></button>
 <label class="btn" title="Add video, music or photos">＋ <span class="lbl">Media</span><input type="file" id="tUp" accept="video/*,audio/*,image/*" multiple hidden></label>
 <button id="tSnap" class="on" title="Snapping">⧲ <span class="lbl">Snap</span></button><input type="range" id="tZoom" min="10" max="300" value="60" aria-label="Timeline zoom" class="tZoom"></div>
 <div class="tlBody"><div class="tlScroll" id="tlS"><div class="tlIn" id="tlIn"><div class="ruler" id="ruler"></div><div id="rows"></div><div class="ph" id="ph"><i></i></div></div></div></div>`;
 $('#tZoom').oninput=e=>{pps=+e.target.value;render()};
 $('#tSnap').onclick=e=>{snapOn=!snapOn;e.currentTarget.classList.toggle('on',snapOn)};
 $('#tUp').onchange=e=>A.upload(e.target.files);
 $('#tPlay').onclick=()=>A.toggle();$('#tCap').onclick=()=>A.captions();$('#tSplit').onclick=split;$('#tDup').onclick=()=>A.act('dup');$('#tDel').onclick=()=>A.act('del');
 $('#ruler').addEventListener('pointerdown',scrub);$('#ph').addEventListener('pointerdown',scrub);
 $('#rows').addEventListener('pointerdown',clipDown);
 $('#tlS').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();pps=Math.min(300,Math.max(10,pps*Math.exp(-e.deltaY*.01)));$('#tZoom').value=pps;render()}},{passive:false})}
function scrub(e){const S=$('#tlS'),r=$('#tlIn').getBoundingClientRect();const mv=ev=>{A.seek((ev.clientX-r.left-34)/pps)};mv(e);
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function layout(doc){const vis=doc.objects.filter(o=>!isA(o)),aud=doc.objects.filter(isA);
 const vt=Math.max(0,...vis.map(o=>o.track||0))+2,at=Math.max(0,...aud.map(o=>o.track||0))+2;
 const rows=[];for(let i=vt-1;i>=0;i--)rows.push({k:'v',i,label:'V'+(i+1)});for(let i=0;i<at;i++)rows.push({k:'a',i,label:'A'+(i+1)});return rows}
export function render(){if(!A)return;const doc=A.doc();if(!doc||doc.kind!=='video')return;const rows=layout(doc),D=duration(doc),W=Math.max((D+8)*pps,$('#tlS').clientWidth);
 $('#tlIn').style.width=W+'px';
 let r='';const step=pps>=120?.5:pps>=50?1:pps>=25?2:5;for(let t=0;t<=D+8;t+=step)r+=`<span style="left:${t*pps}px">${Number.isInteger(t)?fmt(t).replace(/\.0$/,''):''}</span>`;$('#ruler').innerHTML=r;
 const sel=A.sel();
 $('#rows').innerHTML=rows.map(R=>`<div class="trow ${R.k}" data-row="${R.k}${R.i}"><b class="tlab">${R.label}</b>${doc.objects.filter(o=>(isA(o)?'a':'v')===R.k&&(o.track||0)===R.i).map(o=>{const a=assets.get(o.src),bg=(o.type==='video'&&a&&a.poster)?a.poster:(o.type==='image'&&a)?a.src:'';
  return`<div class="clip ${o.id===sel?'on':''} ${o.hidden?'off':''}" data-clip="${o.id}" style="left:${o.start*pps}px;width:${Math.max(6,o.dur*pps)}px;--c:${COL[o.type]||'#555'};${bg?`background-image:url(${bg})`:''}">
  <i class="hl" data-h="l"></i><span>${esc(o.type==='text'?o.text.split('\n')[0]:o.name||o.type)}</span>${isA(o)?`<canvas data-wave="${o.id}"></canvas>`:''}${o.kf&&o.kf.length?o.kf.map(k=>`<em class="kf" style="left:${k.t*pps}px"></em>`).join(''):''}<i class="hr" data-h="r"></i></div>`}).join('')}</div>`).join('');
 for(const c of document.querySelectorAll('[data-wave]')){const o=doc.objects.find(q=>q.id===c.dataset.wave),a=assets.get(o.src);if(!a||!a.peaks)continue;
  const w=Math.max(6,o.dur*pps),h=30;c.width=w;c.height=h;const x=c.getContext('2d'),P=a.peaks.p,sd=a.peaks.dur;x.fillStyle='#ffffffaa';
  for(let px=0;px<w;px+=2){const st=(o.in||0)+px/pps*(o.speed||1),i=Math.floor(st/sd*P.length);if(i>=P.length)break;const v=P[i]*h;x.fillRect(px,(h-v)/2,1.5,Math.max(1,v))}}
 ph()}
export function ph(){const doc=A&&A.doc();if(!doc||doc.kind!=='video')return;$('#ph').style.left=VT.t*pps+'px';$('#tTime').textContent=fmt(VT.t)+' / '+fmt(duration(doc));$('#tPlay').textContent=VT.playing?'❚❚':'▶';
 const S=$('#tlS'),x=VT.t*pps;if(VT.playing&&(x<S.scrollLeft||x>S.scrollLeft+S.clientWidth-40))S.scrollLeft=x-40}
function clipDown(e){const el=e.target.closest('[data-clip]');if(!el)return;e.preventDefault();const doc=A.doc(),o=doc.objects.find(q=>q.id===el.dataset.clip);A.select(o.id);
 const h=e.target.dataset.h,x0=e.clientX,o0={...o},a=assets.get(o.src),max=a&&a.dur?a.dur:Infinity;let marked=false;
 const edges=doc.objects.filter(q=>q!==o).flatMap(q=>[q.start,q.start+q.dur]).concat([VT.t,0]);
 const sn=v=>{if(!snapOn)return v;for(const s of edges)if(Math.abs(s-v)*pps<8)return s;return v};
 const mv=ev=>{const d=(ev.clientX-x0)/pps;if(!marked&&Math.abs(ev.clientX-x0)<3&&!h)return;if(!marked){A.mark();marked=true}
  if(h==='l'){let ns=sn(o0.start+d);ns=Math.max(0,Math.min(o0.start+o0.dur-.1,ns));if(o.type==='video'||o.type==='audio')ns=Math.max(ns,o0.start-(o0.in||0)/(o0.speed||1));const dd=ns-o0.start;o.start=ns;o.dur=o0.dur-dd;if(o.type==='video'||o.type==='audio')o.in=(o0.in||0)+dd*(o0.speed||1)}
  else if(h==='r'){let ne=sn(o0.start+o0.dur+d);let nd=Math.max(.1,ne-o0.start);if(o.type==='video'||o.type==='audio')nd=Math.min(nd,(max-(o.in||0))/(o.speed||1));o.dur=nd}
  else{let ns=Math.max(0,o0.start+d);const se=sn(ns+o0.dur)-o0.dur,ss=sn(ns);ns=ss!==ns?ss:se!==ns?se:ns;o.start=Math.max(0,ns);
   const row=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.trow');if(row){const k=row.dataset.row[0],i=+row.dataset.row.slice(1);if((k==='a')===isA(o))o.track=i}}
  render();A.changed(false)};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);render();A.changed(true)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function split(){const doc=A.doc(),o=doc.objects.find(q=>q.id===A.sel());const t=VT.t;if(!o||t<=o.start+.05||t>=o.start+o.dur-.05){A.toast('Select a clip under the playhead to split it');return}
 A.mark();const lt=t-o.start,b=JSON.parse(JSON.stringify(o));b.id=uid();b.start=t;b.dur=o.dur-lt;if(o.type==='video'||o.type==='audio')b.in=(o.in||0)+lt*(o.speed||1);
 if(o.kf){b.kf=o.kf.filter(k=>k.t>=lt).map(k=>({...k,t:k.t-lt}));o.kf=o.kf.filter(k=>k.t<=lt)}b.animIn='none';o.animOut='none';o.dur=lt;
 doc.objects.splice(doc.objects.indexOf(o)+1,0,b);A.select(b.id);render();A.changed(true)}
