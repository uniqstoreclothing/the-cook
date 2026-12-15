// Video engine: time, animation, keyframes, playback sync, export
import {assets,drawObj,hooks} from './engine.js';
export const VT={t:0,playing:false,lock:false};
export const EASE={linear:t=>t,smooth:t=>t<.5?2*t*t:1-(-2*t+2)**2/2,out:t=>1-(1-t)**3,in:t=>t*t*t,bounce:t=>{const c=1.70158;return 1+(c+1)*(t-1)**3+c*(t-1)**2}};
export const ANIMS=[['none','None'],['fade','Fade'],['slide-up','Slide up'],['slide-down','Slide down'],['slide-left','Slide left'],['slide-right','Slide right'],['zoom-in','Zoom in'],['zoom-out','Zoom out'],['pop','Pop'],['spin','Spin'],['blur','Blur'],['wipe','Wipe'],['drop','Drop'],['flash','Flash']];
export const LOOPS=[['none','None'],['kenburns','Ken Burns zoom'],['pulse','Pulse'],['float','Float'],['shake','Shake'],['spin','Spin'],['flicker','Flicker']];
export const duration=doc=>Math.max(1,...doc.objects.map(o=>(o.start||0)+(o.dur||0)));
export const active=(o,t)=>t>=(o.start||0)&&t<(o.start||0)+(o.dur||0);
const KEYS=['x','y','w','h','rot','op','size'];

function animFx(o,t,doc){const lt=t-o.start,r={dx:0,dy:0,s:1,op:1,rot:0,blur:0,wipe:1},ad=Math.min(o.animDur||.6,o.dur/2),D=Math.max(doc.w,doc.h);
 const ap=(n,p)=>{p=Math.max(0,Math.min(1,p));const e=(n==='pop'||n==='drop'?EASE.bounce:EASE.out)(p),q=1-e;
  if(n==='fade')r.op*=p;else if(n==='slide-up'){r.dy+=q*D*.25;r.op*=p}else if(n==='slide-down'){r.dy-=q*D*.25;r.op*=p}
  else if(n==='slide-left'){r.dx+=q*D*.35;r.op*=p}else if(n==='slide-right'){r.dx-=q*D*.35;r.op*=p}
  else if(n==='zoom-in'){r.s*=.4+.6*e;r.op*=p}else if(n==='zoom-out'){r.s*=1+q*.8;r.op*=p}else if(n==='pop'){r.s*=Math.max(.01,e)}
  else if(n==='spin'){r.rot+=q*-180;r.s*=.3+.7*e;r.op*=p}else if(n==='blur'){r.blur+=q*30;r.op*=p}else if(n==='wipe')r.wipe*=p
  else if(n==='drop'){r.dy-=q*D*.5}else if(n==='flash')r.op*=p<1?(Math.sin(p*30)>0?1:.1):1};
 if(o.animIn&&o.animIn!=='none'&&lt<ad)ap(o.animIn,lt/ad);
 if(o.animOut&&o.animOut!=='none'&&lt>o.dur-ad)ap(o.animOut,(o.dur-lt)/ad);
 const L=o.loop;if(L==='kenburns')r.s*=1+.15*lt/Math.max(1,o.dur);else if(L==='pulse')r.s*=1+.05*Math.sin(lt*Math.PI*2);
 else if(L==='float')r.dy+=Math.sin(lt*2.2)*D*.012;else if(L==='shake'){r.dx+=Math.sin(lt*47)*D*.004;r.dy+=Math.cos(lt*53)*D*.004}
 else if(L==='spin')r.rot+=lt*90;else if(L==='flicker')r.op*=Math.sin(lt*23)>-.6?1:.35;
 return r}

export function applyKF(doc,t){if(VT.lock)return;for(const o of doc.objects){const k=o.kf;if(!k||!k.length)continue;const lt=Math.max(0,Math.min(o.dur,t-o.start));
 let a=k[0],b=k[k.length-1];for(let i=0;i<k.length-1;i++)if(lt>=k[i].t&&lt<=k[i+1].t){a=k[i];b=k[i+1];break}
 const f=b.t>a.t?(EASE[o.ease||'smooth'])(Math.max(0,Math.min(1,(lt-a.t)/(b.t-a.t)))):lt<a.t?0:1,src=lt<=k[0].t?[k[0],k[0]]:lt>=k[k.length-1].t?[b,b]:[a,b];
 for(const p of KEYS)if(src[0][p]!=null)o[p]=src[0][p]+(src[1][p]-src[0][p])*(src[0]===src[1]?0:f)}}
export function upsertKF(o,t){const lt=Math.round(Math.max(0,Math.min(o.dur,t-o.start))*100)/100,snap={t:lt};for(const p of KEYS)if(o[p]!=null)snap[p]=o[p];
 o.kf=(o.kf||[]).filter(k=>Math.abs(k.t-lt)>.05);o.kf.push(snap);o.kf.sort((a,b)=>a.t-b.t)}

export function drawFrame(x,doc,opt={}){const t=opt.t??(doc.thumbT??VT.t);applyKF(doc,t);x.save();
 if(doc.bgGrad){const g=x.createLinearGradient(0,0,0,doc.h);g.addColorStop(0,doc.bg);g.addColorStop(1,doc.bg2);x.fillStyle=g}else x.fillStyle=doc.bg||'#000';x.fillRect(0,0,doc.w,doc.h);
 const list=doc.objects.filter(o=>o.type!=='audio'&&!o.hidden&&active(o,t)).sort((a,b)=>(a.track||0)-(b.track||0));
 for(const o of list){const f=animFx(o,t,doc),cx=o.x+o.w/2,cy=o.y+(o.h||0)/2;x.save();x.translate(cx+f.dx,cy+f.dy);x.rotate(f.rot*Math.PI/180);x.scale(f.s,f.s);x.translate(-cx,-cy);
  if(f.wipe<1){x.beginPath();x.rect(o.x-2,o.y-2,(o.w+4)*f.wipe,(o.h||0)+4);x.clip()}
  if(f.blur&&o.type!=='video')x.filter=`blur(${f.blur}px)`;drawObj(x,{...o,op:(o.op??1)*f.op,__blur:f.blur,__wi:o.kw?Math.max(0,o.kw.findIndex(e=>t-o.start<e)===-1?o.kw.length-1:o.kw.findIndex(e=>t-o.start<e)):null},opt.raw);x.restore()}
 x.restore()}
hooks.frame=drawFrame;

/* ---- audio graph and playback ---- */
let actx=null,recDest=null;const gains=new Map();
export function audioCtx(){try{if(!actx){actx=new AudioContext();recDest=actx.createMediaStreamDestination()}if(actx.state==='suspended')actx.resume()}catch(e){}return actx}
function gain(el){if(!actx)return null;let g=gains.get(el);if(!g){try{const s=actx.createMediaElementSource(el);g=actx.createGain();s.connect(g);g.connect(actx.destination);g.connect(recDest);gains.set(el,g)}catch(e){return null}}return g}
export function sync(doc,t,playing){const use=new Map();
 for(const o of doc.objects){const a=assets.get(o.src),el=a&&(a.vid||a.aud);if(el&&active(o,t))use.set(el,o)}
 for(const a of assets.values()){const el=a.vid||a.aud;if(!el)continue;const o=use.get(el);if(!o){if(!el.paused)el.pause();continue}
  const lt=t-o.start,sp=o.speed||1,target=(o.in||0)+lt*sp;el.playbackRate=sp;
  let v=(o.mute?0:(o.vol??1));const fi=o.fadeIn||0,fo=o.fadeOut||0;if(fi&&lt<fi)v*=lt/fi;if(fo&&o.dur-lt<fo)v*=Math.max(0,(o.dur-lt)/fo);
  const g=gain(el);if(g)g.gain.value=v;else el.volume=Math.min(1,Math.max(0,v));
  if(playing){if(el.paused){el.currentTime=target;el.play().catch(()=>{})}else if(Math.abs(el.currentTime-target)>.3)el.currentTime=target}
  else{if(!el.paused)el.pause();if(Math.abs(el.currentTime-target)>.02)el.currentTime=target}}}
let rq=0;
export function play(doc,onFrame){audioCtx();const D=duration(doc);if(VT.t>=D-.05)VT.t=0;VT.playing=true;let last=performance.now();
 const step=now=>{if(!VT.playing)return;VT.t+=(now-last)/1000;last=now;if(VT.t>=D){VT.t=D;stop(doc);onFrame();return}sync(doc,VT.t,true);onFrame();rq=requestAnimationFrame(step)};rq=requestAnimationFrame(step)}
export function stop(doc){VT.playing=false;cancelAnimationFrame(rq);sync(doc,VT.t,false)}
export function seek(doc,t){VT.t=Math.max(0,Math.min(duration(doc),t));sync(doc,VT.t,VT.playing)}

/* ---- export ---- */
export function bestMime(){const T=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];return T.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))}
export async function exportVideo(doc,{w,h,fps=30,mbps=8,onProgress,abort}){audioCtx();const mime=bestMime();if(!mime)throw new Error('This browser cannot record video. Use Chrome or Edge.');
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),sc=w/doc.w;
 const vs=c.captureStream(fps),tracks=[...vs.getVideoTracks(),...(recDest?recDest.stream.getAudioTracks():[])];
 const rec=new MediaRecorder(new MediaStream(tracks),{mimeType:mime,videoBitsPerSecond:mbps*1e6}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const D=duration(doc);stop(doc);VT.t=0;sync(doc,0,false);await new Promise(r=>setTimeout(r,500));
 x.setTransform(sc,0,0,sc,0,0);drawFrame(x,doc,{t:0});rec.start(200);VT.playing=true;const t0=performance.now();
 await new Promise(res=>{const step=()=>{const t=(performance.now()-t0)/1000;if(abort()||t>=D){res();return}VT.t=t;sync(doc,t,true);x.setTransform(sc,0,0,sc,0,0);drawFrame(x,doc,{t});onProgress(t/D);requestAnimationFrame(step)};step()});
 const cancelled=abort();VT.playing=false;stop(doc);await new Promise(r=>{rec.onstop=r;rec.stop()});vs.getTracks().forEach(t=>t.stop());
 if(cancelled)return null;return{blob:new Blob(chunks,{type:mime.split(';')[0]}),ext:mime.includes('mp4')?'mp4':'webm'}}

/* ---- media loading ---- */
export function loadMedia(id,blob){return new Promise(res=>{const url=URL.createObjectURL(blob),isA=blob.type.startsWith('audio');const el=document.createElement(isA?'audio':'video');
 el.preload='auto';el.src=url;el.addEventListener('seeked',()=>hooks.redraw&&hooks.redraw());if(!isA){el.playsInline=true}
 el.onloadedmetadata=async()=>{const a={src:url,blob,kind:isA?'audio':'video',dur:el.duration||1};a[isA?'aud':'vid']=el;assets.set(id,a);
  if(isA){a.peaks=await peaks(blob);res(a)}else{el.currentTime=Math.min(1,el.duration/3);el.onseeked=()=>{el.onseeked=null;try{const c=document.createElement('canvas'),k=240/Math.max(el.videoWidth,el.videoHeight);c.width=el.videoWidth*k;c.height=el.videoHeight*k;c.getContext('2d').drawImage(el,0,0,c.width,c.height);a.poster=c.toDataURL('image/jpeg',.7);const im=new Image();im.src=a.poster;a.img=im}catch(e){}res(a)}}};
 el.onerror=()=>res(null)})}
async function peaks(blob,n=1200){try{const buf=await new OfflineAudioContext(1,1,44100).decodeAudioData(await blob.arrayBuffer()),d=buf.getChannelData(0),st=Math.floor(d.length/n),p=new Float32Array(n);
 for(let i=0;i<n;i++){let m=0;for(let j=i*st;j<(i+1)*st;j+=8)m=Math.max(m,Math.abs(d[j]));p[i]=m}return{p,dur:buf.duration}}catch(e){return null}}
