// THE COOK AI tools — all run on this device. Models download once from public CDNs.
import {assets,uid,loadAsset} from './engine.js';
import {stats,refInfo} from './fx.js';
import {T,I} from './templates.js';
import {loadMedia} from './video.js';
import {initRef,analyseVideo,analysePoster,capStyleOf,applyLookTo,applyPoster,autoEditFrom,savedStyles,saveStyle,deleteStyle} from './refcopy.js';
const TF='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.6.1';
let A=null,busy=false;
export function initAI(api){A=api;initRef({status,beats,lookAdj,toast:m=>A.toast(m)})}
const $=s=>document.querySelector(s);
function status(msg,p){const s=$('#aiSt');if(!s)return;s.style.display=msg?'block':'none';$('#aiMsg').textContent=msg||'';$('#aiBar').style.width=p==null?'100%':Math.round(p*100)+'%';$('#aiBar').classList.toggle('ind',p==null)}
async function run(label,fn){if(busy){A.toast('Wait for the current AI task to finish');return}busy=true;status(label,null);try{await fn()}catch(e){console.error(e);A.toast(e.message||'AI task failed');status('Failed: '+(e.message||'unknown error'),0)}finally{busy=false;setTimeout(()=>{if(!busy)status('')},2500)}}
let tf=null;async function lib(){if(!tf){status('Loading AI engine…',null);try{tf=await import(TF)}catch(e){throw new Error('Could not load the AI engine. Check your internet connection (needed the first time only).')}tf.env.allowLocalModels=false}return tf}
const prog=label=>d=>{if(d.status==='progress'&&d.total)status(`${label} · downloading model ${Math.round(d.loaded/1048576)}/${Math.round(d.total/1048576)} MB`,d.loaded/d.total);else if(d.status==='ready')status(label+' · working…',null)};

/* ---------- panel ---------- */
export function panel(B){const doc=A.doc(),isV=doc.kind==='video',o=A.so();
 const card=(id,ic,title,desc,extra='')=>`<div class="aiC"><div class="aiH"><i>${ic}</i><div><b>${title}</b><p>${desc}</p></div></div>${extra}<button class="pri" data-ai="${id}">${title}</button></div>`;
 let h=`<div class="aiSt" id="aiSt" style="display:none"><p id="aiMsg"></p><div class="bar"><i id="aiBar"></i></div></div>`+refPanel(isV);
 if(isV){h+=card('auto','✦','Auto-edit','Builds a full edit from your uploaded clips and photos: cuts on the beat, transitions, colour look, title and outro.',
  `<div class="g2"><div><label>Style</label><select id="aeStyle"><option value="energetic">Energetic</option><option value="smooth" selected>Smooth</option><option value="cinematic">Cinematic</option></select></div><div><label>Length</label><select id="aeLen"><option value="0">Match music</option><option value="15">15 s</option><option value="30" selected>30 s</option><option value="60">60 s</option></select></div></div>
  <label>Title (optional)</label><input id="aeTitle" placeholder="e.g. DRIP DIWALI"><label class="btn" style="width:100%;margin-top:10px">Reference video or photo (optional)<input type="file" id="aeRef" accept="video/*,image/*" hidden></label><p class="small mute" id="aeRefN"></p>`)
  +card('beats','♫','Beat sync','Detects the beats in your music and cuts the main clips (V1) to land on them.',`<label>Cut every</label><select id="bsN"><option value="1">beat</option><option value="2" selected>2 beats</option><option value="4">4 beats (bar)</option></select>`)
  +card('captions','💬','Auto captions','Listens to the selected clip (or your first video) and writes timed captions with word-by-word animation.',
  `<div class="g2"><div><label>Language</label><select id="capLang"><option value="hinglish">Hinglish</option><option value="hindi">Hindi देवनागरी</option><option value="english">English</option><option value="translate">Hindi → English</option><option value="auto">Auto detect</option></select></div>
  <div><label>Accuracy</label><select id="capModel"><option value="Xenova/whisper-base">Fast (~80 MB)</option><option value="Xenova/whisper-small">Best (~250 MB)</option></select></div></div>
  <label>Caption style</label><div class="capGrid">${CAP_STYLES.map(([id,l,st],i)=>`<button class="capS ${id===capPick?'on':''}" data-cap="${id}" style="font-family:'${st.font}';color:${st.grad?st.color2:st.color};${st.strokeW?'text-shadow:0 2px 0 #000,0 0 4px #000;':''}${st.glow?`text-shadow:0 0 10px ${st.glowC};`:''}${st.bg?'background:#000;':''}">${st.kmode==='hl'||st.kmode==='reveal'?`${st.upper?'NO':'no'} <span style="color:${st.hlColor}">${st.upper?'WAY':'way'}</span>`:st.kmode==='box'?`NO <span style="background:${st.hlBg};padding:0 4px;border-radius:4px">WAY</span>`:(st.upper?'NO WAY':'No way')}<small>${l}</small></button>`).join('')}</div><input type="hidden" id="capSty" value="${capPick}">
  <div class="g3"><div><label>Words</label><select id="capW"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>6</option></select></div><div><label>Size</label><select id="capSize"><option value="55">Small</option><option value="70" selected>Medium</option><option value="90">Large</option></select></div><div><label>Position</label><select id="capPos"><option value="bottom">Bottom</option><option value="middle">Middle</option><option value="top">Top</option></select></div></div>
  <button data-ai="restyle" style="width:100%;margin-top:12px">Apply style to existing captions</button>`)
  +card('silence','✂','Remove silences','Cuts the quiet gaps out of the selected video clip and closes the gaps.',`<label>Minimum gap</label><select id="silMin"><option value=".4">0.4 s (tight)</option><option value=".7" selected>0.7 s</option><option value="1.2">1.2 s (gentle)</option></select>`)
  +card('vlook','🎨','Match look to reference','Grades every clip and photo to match the colours of a reference photo or video frame.',`<label class="btn" style="width:100%">Choose reference<input type="file" id="vlRef" accept="image/*,video/*" hidden></label>`)}
 h+=card('bg','✂','Remove background','Cuts the person or product out of the selected photo. First use downloads a model (~45 MB).')
  +card('enh','✧','Auto-enhance all','Fixes exposure, contrast and colour on every photo in this '+(isV?'video':'design')+'.')
  +card('pal','◑','Smart colours','Recolours your text and shapes to match the palette of the main photo.');
 B.innerHTML=h;
 bindRef(isV);if($('#capPos'))$('#capPos').value=capPos;B.querySelectorAll('[data-cap]').forEach(b=>b.onclick=()=>{B.querySelectorAll('[data-cap]').forEach(x=>x.classList.toggle('on',x===b));$('#capSty').value=b.dataset.cap;capPick=b.dataset.cap});
 const r=$('#aeRef');if(r)r.onchange=e=>{aeRef=e.target.files[0]||null;$('#aeRefN').textContent=aeRef?'Reference: '+aeRef.name:''};
 const v=$('#vlRef');if(v)v.onchange=e=>{const f=e.target.files[0];if(f)run('Reading reference look…',()=>matchLook(f))}}
let aeRef=null;
export function handle(id){const doc=A.doc();
 if(id==='bg')return run('Removing background…',removeBg);
 if(id==='enh')return run('Enhancing…',async()=>{A.mark();let n=0;for(const o of doc.objects)if(o.type==='image'){o.auto=1;n++}A.after();A.toast(n?`Enhanced ${n} photo${n>1?'s':''}`:'No photos to enhance')});
 if(id==='pal')return run('Matching colours…',smartColours);
 if(id==='beats')return run('Detecting beats…',beatSync);
 if(id==='captions')return run('Preparing captions…',captions);
 if(id==='restyle')return run('Restyling…',async()=>restyle());
 if(id==='silence')return run('Finding silences…',silence);
 if(id==='auto')return run('Auto-editing…',autoEdit)}

/* ---------- background removal (RMBG-1.4, on device) ---------- */
let rmbg=null;
async function removeBg(){const o=A.so();if(!o||o.type!=='image')throw new Error('Select a photo first');const a=assets.get(o.src);
 const {AutoModel,AutoProcessor,RawImage,env}=await lib();
 if(!rmbg){const pc=prog('Remove background');let model,proc;
  try{model=await AutoModel.from_pretrained('briaai/RMBG-1.4',{progress_callback:pc});proc=await AutoProcessor.from_pretrained('briaai/RMBG-1.4')}
  catch(e){model=await AutoModel.from_pretrained('briaai/RMBG-1.4',{config:{model_type:'custom'},progress_callback:pc});
   proc=await AutoProcessor.from_pretrained('briaai/RMBG-1.4',{config:{do_normalize:true,do_pad:false,do_rescale:true,do_resize:true,image_mean:[.5,.5,.5],feature_extractor_type:'ImageFeatureExtractor',image_std:[1,1,1],resample:2,rescale_factor:1/255,size:{width:1024,height:1024}}})}
  rmbg={model,proc}}const{model,proc}=rmbg;
 status('Cutting out…',null);const img=await RawImage.fromURL(a.src);const {pixel_values}=await proc(img);const {output}=await model({input:pixel_values});
 const mask=await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(img.width,img.height);
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(a.img,0,0,c.width,c.height);
 const id=x.getImageData(0,0,c.width,c.height);for(let i=0;i<mask.data.length;i++)id.data[i*4+3]=mask.data[i];x.putImageData(id,0,0);
 const nid='u-'+uid();await loadAsset(nid,c.toDataURL('image/png'));A.addUpload(nid);A.mark();o.src=nid;o.preset='none';A.after();A.toast('Background removed. Undo brings it back.')}

/* ---------- smart colours ---------- */
async function smartColours(){const doc=A.doc(),ph=doc.objects.filter(o=>o.type==='image'||o.type==='video').sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(!ph)throw new Error('Add a photo first');
 const a=assets.get(ph.src),src=a.img;if(!src)throw new Error('Photo not ready');const info=refInfo(src),cols=info.pal.map(s=>s.match(/\d+/g).map(Number));
 const sat=c=>Math.max(...c)-Math.min(...c),lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');
 const vivid=[...cols].sort((p,q)=>sat(q)-sat(p))[0],dark=lum(cols[0])<128;const acc=hex(vivid.map(v=>Math.min(255,v*1.15))),txt=dark?'#ffffff':'#141414';
 A.mark();let n=0;for(const o of doc.objects){if(o.type==='shape'&&o.fill!=='none'){o.fill=acc;if(o.grad)o.fill2=hex(vivid.map(v=>v*.6));n++}
  if(o.type==='text'){if(o.bg&&o.bg.on){o.bg.color=acc;o.color=lum(vivid)>150?'#141414':'#ffffff'}else o.color=n%2?acc:txt;if(o.grad)o.color2=acc;n++}}
 A.after();A.toast(`Recoloured ${n} layers to match the photo`)}

/* ---------- audio helpers ---------- */
async function decode(blob,rate){const buf=await blob.arrayBuffer(),tmp=await new OfflineAudioContext(1,1,rate).decodeAudioData(buf.slice(0));
 if(tmp.sampleRate===rate&&tmp.numberOfChannels===1)return tmp.getChannelData(0);
 const off=new OfflineAudioContext(1,Math.ceil(tmp.duration*rate),rate),s=off.createBufferSource();s.buffer=tmp;s.connect(off.destination);s.start();return(await off.startRendering()).getChannelData(0)}
export async function beats(blob){const sr=22050,d=await decode(blob,sr),hop=512,n=Math.floor(d.length/hop),env=new Float32Array(n);let prev=0;
 for(let i=0;i<n;i++){let e=0;for(let j=i*hop;j<i*hop+1024&&j<d.length;j++)e+=d[j]*d[j];e=Math.sqrt(e/1024);env[i]=Math.max(0,e-prev);prev=e}
 const fps=sr/hop,at=f=>{const i=Math.floor(f),r=f-i;return i+1<n?env[i]*(1-r)+env[i+1]*r:0};
 const score=bpm=>{const lag=fps*60/bpm;let s=0;for(const m of[1,2]){const L=lag*m;for(let i=Math.ceil(L);i<n;i++)s+=env[i]*at(i-L)/m}return s};
 let best=-1,bb=120;for(let b=70;b<=180;b+=.5){const s=score(b);if(s>best){best=s;bb=b}}for(let b=bb-.5;b<=bb+.5;b+=.05){const s=score(b);if(s>best){best=s;bb=b}}
 const period=fps*60/bb;let ph=0,bs=-1;for(let p=0;p<period;p+=.25){let s=0;for(let f=p;f<n;f+=period)s+=at(f);if(s>bs){bs=s;ph=p}}
 const out=[];for(let f=ph;f<n;f+=period)out.push(f/fps);return{bpm:Math.round(bb),beats:out,dur:d.length/sr}}

/* ---------- beat sync ---------- */
async function beatSync(){const doc=A.doc(),mus=doc.objects.find(o=>o.type==='audio');if(!mus)throw new Error('Add a music track first');
 const a=assets.get(mus.src),{bpm,beats:bt}=await beats(a.blob),N=+$('#bsN').value;
 const grid=bt.map(t=>mus.start+(t-(mus.in||0))/(mus.speed||1)).filter(t=>t>=mus.start&&t<=mus.start+mus.dur).filter((t,i)=>i%N===0);
 const main=doc.objects.filter(o=>o.type!=='audio'&&o.type!=='text'&&(o.track||0)===0).sort((p,q)=>p.start-q.start);if(!main.length)throw new Error('Add clips or photos to V1 first');
 A.mark();let gi=0,t=grid[0]||0;for(const o of main){const nx=grid[gi+1]??t+(60/bpm)*N;o.start=t;let d=nx-t;if(o.type==='video'){const mx=(assets.get(o.src).dur-(o.in||0))/(o.speed||1);d=Math.min(d,mx)}o.dur=Math.max(.2,d);t=o.start+o.dur;gi++}
 A.after();A.toast(`${bpm} BPM · ${main.length} clips cut to the beat`)}

/* ---------- silence removal ---------- */
async function silence(){const doc=A.doc(),o=A.so();if(!o||(o.type!=='video'&&o.type!=='audio'))throw new Error('Select a video or audio clip');
 const a=assets.get(o.src),sr=8000,d=await decode(a.blob,sr),win=Math.round(sr*.02),rms=[];for(let i=0;i<d.length;i+=win){let e=0;for(let j=i;j<i+win&&j<d.length;j++)e+=d[j]*d[j];rms.push(Math.sqrt(e/win))}
 const sorted=[...rms].sort((p,q)=>p-q),th=Math.max(.008,sorted[Math.floor(sorted.length*.9)]*.12),minG=+$('#silMin').value,pad=.12,sp=o.speed||1,s0=o.in||0,s1=s0+o.dur*sp;
 const keep=[];let st=null,quiet=0;for(let i=0;i<rms.length;i++){const t=i*.02;if(t<s0||t>s1)continue;const loud=rms[i]>th;
  if(loud){if(st===null)st=Math.max(s0,t-pad);quiet=0}else if(st!==null){quiet+=.02;if(quiet>=minG){keep.push([st,Math.min(s1,t-quiet+pad)]);st=null;quiet=0}}}
 if(st!==null)keep.push([st,s1]);if(!keep.length)throw new Error('No speech or sound found in this clip');
 const removed=o.dur-keep.reduce((s,[p,q])=>s+(q-p)/sp,0);if(removed<.2){A.toast('No long silences found');return}
 A.mark();const idx=doc.objects.indexOf(o),parts=[];let t=o.start;for(const[p,q]of keep){const c=JSON.parse(JSON.stringify(o));c.id=uid();c.in=p;c.start=t;c.dur=(q-p)/sp;c.animIn='none';c.animOut='none';t+=c.dur;parts.push(c)}
 const end=o.start+o.dur;for(const q of doc.objects)if(q!==o&&(q.track||0)===(o.track||0)&&(q.type==='audio')===(o.type==='audio')&&q.start>=end-.01)q.start-=removed;
 doc.objects.splice(idx,1,...parts);A.select(parts[0].id);A.after();A.toast(`Removed ${removed.toFixed(1)} s of silence in ${keep.length-1} cuts`)}

/* ---------- captions (Whisper, on device) ---------- */
export const CAP_STYLES=[
 ['karaoke','Karaoke yellow',{font:'Montserrat',weight:900,color:'#ffffff',strokeW:.09,stroke:'#000000',upper:true,kmode:'hl',hlColor:'#ffd23f',hlScale:1.12}],
 ['beast','Viral green',{font:'Bangers',color:'#ffffff',strokeW:.1,stroke:'#000000',upper:true,kmode:'hl',hlColor:'#3ddc97',hlScale:1.18,ls:2}],
 ['boxword','Word box',{font:'Poppins',weight:800,color:'#ffffff',strokeW:0,upper:true,kmode:'box',hlBg:'#ff5a1f',shadow:{on:true,color:'#000000aa',blur:10,x:0,y:3}}],
 ['reveal','Word by word',{font:'Anton',color:'#ffffff',strokeW:.07,stroke:'#000000',upper:true,kmode:'reveal',hlColor:'#ff5a1f'}],
 ['bold','Bold outline',{font:'Montserrat',weight:900,color:'#ffffff',strokeW:.09,stroke:'#000000',upper:true}],
 ['box','Black box',{font:'Poppins',weight:600,color:'#ffffff',bg:{on:true,color:'#000000',pad:.3,r:10}}],
 ['yellow','Yellow pop',{font:'Bangers',color:'#ffd23f',strokeW:.08,stroke:'#000000',upper:true,ls:2}],
 ['neon','Neon glow',{font:'Righteous',color:'#ffffff',glow:40,glowC:'#ff2d95'}],
 ['gradient','Hot gradient',{font:'Montserrat',weight:900,color:'#ff5a1f',grad:true,color2:'#ffd23f',strokeW:.05,stroke:'#000000',upper:true}],
 ['cinema','Cinema subtitle',{font:'Inter',weight:500,color:'#ffffff',shadow:{on:true,color:'#000000cc',blur:12,x:0,y:2},sizeK:.7}],
 ['clean','Clean white',{font:'Inter',weight:700,color:'#ffffff',shadow:{on:true,color:'#000000cc',blur:14,x:0,y:3}}]];
const DEVA=/[ऀ-ॿ]/;
// Devanagari -> Hinglish (Roman letters the way people type on WhatsApp)
const VW={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ए':'e','ऐ':'ai','ओ':'o','औ':'au','ऋ':'ri','ऑ':'o','ऍ':'e'};
const MT={'ा':'aa','ि':'i','ी':'i','ु':'u','ू':'oo','े':'e','ै':'ai','ो':'o','ौ':'au','ृ':'ri','ॉ':'o','ॅ':'e'};
const CN={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','क़':'q','ख़':'kh','ग़':'gh','ज़':'z','ड़':'d','ढ़':'rh','फ़':'f','य़':'y'};
const NUK={'क':'क़','ख':'ख़','ग':'ग़','ज':'ज़','ड':'ड़','ढ':'ढ़','फ':'फ़','य':'य़'};
export function hinglish(text){return text.replace(/।/g,'.').replace(/[ऀ-ॿ]+/g,word=>{
 const ch=[...word],aks=[];for(let i=0;i<ch.length;i++){let c=ch[i];if(ch[i+1]==='़'&&NUK[c]){c=NUK[c];i++}
  if(CN[c]){const a={c:CN[c],v:null,h:false};if(MT[ch[i+1]]){a.v=MT[ch[++i]]}else if(ch[i+1]==='्'){a.h=true;i++}aks.push(a)}
  else if(VW[c])aks.push({c:'',v:VW[c]});else if(c==='ं'||c==='ँ'){const nx=ch[i+1];aks.push({nas:/[पबभम]/.test(nx||'')?'m':'n'})}else if(c==='ः')aks.push({nas:'h'});else if(/[०-९]/.test(c))aks.push({raw:String('०१२३४५६७८९'.indexOf(c))})}
 const isC=a=>a&&a.c!==undefined&&a.c!==''&&!a.nas&&a.raw===undefined;
 for(const a of aks)if(isC(a))a.sch=!a.v&&!a.h;
 const cidx=aks.map((a,i)=>isC(a)?i:-1).filter(i=>i>=0),lastC=cidx[cidx.length-1];
 for(let k=cidx.length-1;k>=0;k--){const i=cidx[k],a=aks[i];if(!a.sch)continue;
  if(i===lastC&&!aks.slice(i+1).some(x=>x.v)){if(aks.filter(x=>!x.nas).length>1&&!(aks[i+1]&&aks[i+1].nas))a.sch=false;continue}
  const p=aks[i-1],n=aks[i+1];if(k===0||!p||p.nas||p.h)continue;const pv=p.v||p.sch||(!p.c&&p.v);
  const nv=n&&isC(n)&&(n.v||n.sch);if(pv&&nv&&!(aks[i+2]&&aks[i+2].h))a.sch=false}
 let out='';for(const a of aks){if(a.raw!==undefined)out+=a.raw;else if(a.nas)out+=a.nas;else out+=a.c+(a.v||'')+(a.sch?'a':'')}
 const W={'में':'mein','मैं':'main','हैं':'hain','है':'hai','हूँ':'hoon','हूं':'hoon','भाई':'bhai','नहीं':'nahi','क्यों':'kyun','यह':'yeh','वह':'woh','हम':'hum','और':'aur','तू':'tu','तो':'toh','भी':'bhi'};
 if(W[word])return W[word];
 out=out.replace(/chchh/g,'cch').replace(/aai$/,'ai');if(out.length>3)out=out.replace(/aa$/,'a');return out})}
let asr={};
async function captions(){const doc=A.doc();let o=A.so();if(!o||(o.type!=='video'&&o.type!=='audio'))o=doc.objects.find(q=>q.type==='video')||doc.objects.find(q=>q.type==='audio');if(!o)throw new Error('Add a video or music clip first');
 const model=$('#capModel').value,mode=$('#capLang').value;const {pipeline}=await lib();
 if(!asr[model])asr[model]=await pipeline('automatic-speech-recognition',model,{progress_callback:prog('Captions')});
 status('Listening to the audio…',null);const pcm=await decode(assets.get(o.src).blob,16000),sp=o.speed||1,s0=Math.floor((o.in||0)*16000),s1=Math.min(pcm.length,Math.ceil(((o.in||0)+o.dur*sp)*16000));
 const opt={return_timestamps:true,chunk_length_s:30,stride_length_s:5,task:mode==='translate'?'translate':'transcribe'};
 if(mode==='hinglish'||mode==='hindi'||mode==='translate')opt.language='hindi';else if(mode==='english')opt.language='english';
 const res=await asr[model](pcm.slice(s0,s1),opt);let chunks=(res.chunks||[{timestamp:[0,o.dur*sp],text:res.text}]).filter(c=>c.text&&c.text.trim());if(!chunks.length)throw new Error('No speech detected');
 if(mode==='hinglish')chunks=chunks.map(c=>({...c,text:hinglish(c.text)}));
 const W=+$('#capW').value,track=Math.max(0,...doc.objects.filter(q=>q.type!=='audio').map(q=>q.track||0))+1;A.mark();let n=0;
 for(const c of chunks){const b0=c.timestamp[0]??0,b1=c.timestamp[1]??b0+2,words=c.text.trim().split(/\s+/),tot=words.reduce((s,w)=>s+w.length+2,0);let acc=0;const wt=words.map(w=>{acc+=w.length+2;return b0+(b1-b0)*acc/tot});
  for(let i=0;i<words.length;i+=W){const g=words.slice(i,i+W),gs=i?wt[i-1]:b0,ge=wt[Math.min(words.length,i+W)-1];
   const t=capObj(doc,g.join(' '));Object.assign(t,{start:o.start+gs/sp,dur:Math.max(.2,(ge-gs)/sp),track,animIn:'pop',animOut:'none',animDur:.15,loop:'none',kw:g.map((_,j)=>(wt[i+j]-gs)/sp)});doc.objects.push(t);n++}}
 A.after();A.toast(`Added ${n} captions on track V${track+1}. Tap any caption to edit its text.`)}
let capPick='karaoke',capPos='bottom';
function capObj(doc,text){const st=(CAP_STYLES.find(s=>s[0]===$('#capSty').value)||CAP_STYLES[0])[2],size=Math.round(st.sizeRel?doc.w*Math.min(.12,Math.max(.045,st.sizeRel)):doc.w*($('#capSize').value/1000)*(st.sizeK||1)),pos=$('#capPos').value,deva=DEVA.test(text);
 const e={...st,name:'Caption',lh:1.15};delete e.sizeK;delete e.sizeRel;if(e.strokeW)e.strokeW=Math.max(2,Math.round(size*e.strokeW));if(e.bg)e.bg={...e.bg,on:true,pad:Math.round(size*e.bg.pad)};
 if(deva){e.font=['Inter','Poppins'].includes(st.font)?'Mukta':'Baloo 2';e.weight=700;e.upper=false}
 const t=T(text,doc.w*.07,0,doc.w*.86,size,e.font,e.color,e);t.y=pos==='top'?doc.h*.14:pos==='middle'?doc.h*.45:doc.h*.7;return t}
function restyle(){const doc=A.doc(),caps=doc.objects.filter(o=>o.name==='Caption');if(!caps.length)throw new Error('No captions yet');A.mark();
 for(const o of caps){const n=capObj(doc,o.text);for(const k of['font','weight','color','color2','grad','strokeW','stroke','upper','kmode','hlColor','hlBg','hlScale','glow','glowC','shadow','bg','ls','size','y','x','w'])o[k]=n[k]}A.after();A.toast(`Restyled ${caps.length} captions`)}

/* ---------- reference analysis + look matching ---------- */
async function refFromFile(f){if(f.type.startsWith('image')){const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=URL.createObjectURL(f)});return{st:refInfo(img).st,shot:null}}
 const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(f);await new Promise(r=>v.onloadedmetadata=r);const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d',{willReadFrequently:true});
 const D=Math.min(v.duration,60),step=.25;let prev=null,cuts=0,acc=[0,0,0],acc2=[0,0,0],n=0;const diffs=[];
 for(let t=0;t<D;t+=step){v.currentTime=t;await new Promise(r=>v.onseeked=r);x.drawImage(v,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let df=0;
  for(let i=0;i<d.length;i+=4){for(let k=0;k<3;k++){acc[k]+=d[i+k];acc2[k]+=d[i+k]*d[i+k]}n++;if(prev)df+=Math.abs(d[i]-prev[i])+Math.abs(d[i+1]-prev[i+1])+Math.abs(d[i+2]-prev[i+2])}
  if(prev)diffs.push(df/(64*64*3));prev=d;status(`Studying reference ${Math.round(t/D*100)}%`,t/D)}
 const sd=[...diffs].sort((p,q)=>p-q),th=Math.max(25,sd[Math.floor(sd.length*.85)]||25);for(const df of diffs)if(df>th)cuts++;
 const st=acc.map((s,k)=>{const mu=s/n;return[mu,Math.sqrt(Math.max(1,acc2[k]/n-mu*mu))]});return{st,shot:Math.max(.35,Math.min(6,D/(cuts+1)))}}
function lookAdj(st){const mu=st.map(s=>s[0]),sd=st.map(s=>s[1]),lum=mu[0]*.3+mu[1]*.59+mu[2]*.11,sat=(Math.max(...mu)-Math.min(...mu)),con=(sd[0]+sd[1]+sd[2])/3;
 return{exp:Math.round(Math.max(-60,Math.min(60,(lum-118)*.6))),con:Math.round(Math.max(-50,Math.min(60,(con-55)*.9))),sat:Math.round(Math.max(-70,Math.min(70,(sat-35)*1.4))),temp:Math.round(Math.max(-60,Math.min(60,(mu[0]-mu[2])*.8)))}}
async function matchLook(f){const doc=A.doc(),r=await refFromFile(f),adj=lookAdj(r.st);A.mark();let n=0;
 for(const o of doc.objects)if(o.type==='video'||o.type==='image'){o.adj={...(o.adj||{}),...adj};if(o.type==='image'){o.ref={st:r.st,pal:[]};o.refAmt=70}n++}A.after();A.toast(`Look applied to ${n} clips`)}

/* ---------- auto-edit ---------- */
async function autoEdit(){const doc=A.doc(),P=A.P();const media=(P.uploads||[]).map(k=>[k,assets.get(k)]).filter(([,a])=>a&&(a.kind==='video'||!a.kind)&&a.kind!=='audio');
 if(!media.length)throw new Error('Upload some video clips or photos first (Media tab)');
 const musicId=(P.uploads||[]).find(k=>assets.get(k)&&assets.get(k).kind==='audio');const style=$('#aeStyle').value,len=+$('#aeLen').value,title=$('#aeTitle').value.trim();
 let ref=null;if(aeRef){status('Studying reference…',0);ref=await refFromFile(aeRef)}
 let grid=null,bpm=0,musDur=0;if(musicId){status('Finding the beat…',null);const b=await beats(assets.get(musicId).blob);bpm=b.bpm;musDur=b.dur;const every={energetic:1,smooth:2,cinematic:4}[style];grid=b.beats.filter((_,i)=>i%every===0)}
 const total=len||musDur||30,shot=ref&&ref.shot?ref.shot:{energetic:.8,smooth:1.8,cinematic:3.2}[style];
 const cuts=[0];if(grid){const step=Math.max(1,Math.round(shot/((grid[1]-grid[0])||shot)));for(let i=step;i<grid.length&&grid[i]<total;i+=step)cuts.push(grid[i])}for(let t=cuts[cuts.length-1]+shot;t<total-shot*.4;t+=shot)cuts.push(t);cuts.push(total);
 const trans={energetic:['zoom-out','flash','slide-left','zoom-in','none','spin'],smooth:['fade','slide-up','blur','zoom-out','fade'],cinematic:['fade','blur','wipe','fade']}[style];
 const adj=ref?lookAdj(ref.st):{energetic:{con:20,sat:25},smooth:{exp:5,sat:10,temp:8},cinematic:{con:15,sat:-15,temp:-10}}[style];const preset=style==='cinematic'?'moody':style==='energetic'?'punch':'none';
 A.mark();doc.objects.length=0;const cursor={};
 for(let i=0;i<cuts.length-1;i++){const[k,a]=media[i%media.length],st=cuts[i],du=cuts[i+1]-cuts[i];let o;
  if(a.kind==='video'){const v=a.vid,fitK=Math.max(doc.w/v.videoWidth,doc.h/v.videoHeight);o=I(k,0,0,v.videoWidth*fitK,v.videoHeight*fitK);o.x=(doc.w-o.w)/2;o.y=(doc.h-o.h)/2;o.type='video';o.name='Clip';o.vol=musicId?0:1;
   const avail=a.dur;let ci=cursor[k]??Math.min(avail*.1,2);if(ci+du>avail)ci=0;o.in=ci;cursor[k]=ci+du+.3;o.dur=Math.min(du,avail);o.loop=style==='energetic'&&i%4===3?'shake':'none'}
  else{const im=a.img,fitK=Math.max(doc.w/im.width,doc.h/im.height);o=I(k,0,0,im.width*fitK,im.height*fitK);o.x=(doc.w-o.w)/2;o.y=(doc.h-o.h)/2;o.dur=du;o.loop='kenburns'}
  Object.assign(o,{start:st,track:0,animIn:i?trans[i%trans.length]:'fade',animOut:'none',animDur:Math.min(.5,du/3),adj:{...adj},preset:o.type==='image'?preset:'none'});doc.objects.push(o)}
 if(title){const s=Math.round(doc.w*.14);const t=T(title.toUpperCase(),doc.w*.06,doc.h*.4,doc.w*.88,s,'Anton','#ffffff',{shadow:{on:true,color:'#000000aa',blur:30,x:0,y:8}});Object.assign(t,{start:.2,dur:Math.min(3,total/3),track:1,animIn:style==='energetic'?'pop':'zoom-out',animOut:'fade',animDur:.5,loop:'none'});doc.objects.push(t)}
 const end=T('THE END',doc.w*.1,doc.h*.45,doc.w*.8,Math.round(doc.w*.06),'Oswald','#ffffff',{ls:12,weight:700});Object.assign(end,{start:Math.max(0,total-2),dur:2,track:1,animIn:'fade',animOut:'none',animDur:.6,loop:'none'});if(title)doc.objects.push(end);
 if(musicId)doc.objects.push({id:uid(),type:'audio',name:'Music',src:musicId,x:0,y:0,w:0,h:0,rot:0,op:1,blend:'source-over',start:0,in:0,dur:Math.min(total,musDur),track:0,vol:1,fadeIn:.3,fadeOut:1.5});
 A.after();A.seek(0);A.toast(`Auto-edit done: ${cuts.length-1} cuts${bpm?` at ${bpm} BPM`:''}. Undo brings back your old timeline.`)}

/* ---------- reference copier UI ---------- */
let curRef=null;
const TRN={none:'Hard cut',flash:'Flash',fade:'Dip to black',blur:'Dissolve','zoom-out':'Zoom punch'};
function refCard(r){if(!r)return'';const sp=(s,txt)=>s?`<span class="rcap" style="font-family:'${s.font}';color:${s.color};${s.strokeW?'text-shadow:0 2px 0 #000,0 0 4px #000;':''}${s.bg?`background:${s.bg.color};padding:2px 8px;border-radius:6px;`:''}">${esc(s.upper?txt.toUpperCase():txt)}${s.hlColor?` <b style="color:${s.hlColor}">${s.upper?'WORD':'word'}</b>`:''}</span>`:'<span class="mute small">No text found</span>';
 if(r.kind==='poster')return`<div class="rc"><b>${esc(r.name)}</b><div class="pal">${r.pal.map(c=>`<i style="background:${c}"></i>`).join('')}</div>
  <div class="rrow"><span>Headline</span>${sp(r.head,'Headline')}</div><div class="rrow"><span>Body text</span>${sp(r.body,'Body text')}</div><div class="rrow"><span>Background</span><i class="sw1" style="background:${r.bg}"></i> <span>Accent</span><i class="sw1" style="background:${r.accent}"></i></div>
  <div class="g2" style="margin-top:12px"><button class="pri" data-rc="poster">Apply to my design</button><button data-rc="save">Save style</button></div></div>`;
 const avg=r.shots.reduce((a,b)=>a+b,0)/r.shots.length;
 return`<div class="rc"><b>${esc(r.name)}</b>
  <div class="rrow"><span>Pace</span><em>${r.shots.length} shots · ${avg.toFixed(1)} s each${r.bpm?` · ${r.bpm} BPM${r.onBeat?' · cuts on the beat':''}`:''}</em></div>
  <div class="rrow"><span>Transitions</span><em>${Object.entries(r.mix).map(([k,v])=>`${TRN[k]||k} ×${v}`).join(' · ')||'Hard cuts'}</em></div>
  <div class="rrow"><span>Motion</span><em>${r.zoomy>.25?'Zoom-ins':'Steady'}${r.shaky>.2?' · Camera shake':''}</em></div>
  <div class="pal">${r.pal.map(c=>`<i style="background:${c}"></i>`).join('')}</div>
  <div class="rrow"><span>Captions</span>${sp(r.cap,'Caption')}</div>${r.title?`<div class="rrow"><span>Title</span>${sp(r.title,r.title.text.slice(0,18))}</div>`:''}
  <label>Your title (optional)</label><input id="rcTitle" placeholder="e.g. MATCH DAY">
  <div class="g2"><div><label>Length</label><select id="rcLen"><option value="ref">Same as reference (${Math.round(r.dur)} s)</option><option value="music">Match music</option><option value="15">15 s</option><option value="30">30 s</option></select></div>
  <div><label>Music</label><select id="rcMus"><option value="mine">My uploaded music</option>${r.audio?'<option value="ref">Reference audio</option>':''}<option value="none">No music</option></select></div></div>
  <button class="pri" data-rc="edit" style="width:100%;margin-top:12px">✦ Edit my clips like this</button>
  <div class="g3" style="margin-top:8px"><button data-rc="look">Colour</button><button data-rc="caps">Captions</button><button data-rc="save">Save</button></div></div>`}
function savedHTML(kind){const S=savedStyles().filter(s=>s.kind===kind);return S.length?`<h4 style="margin-top:16px">My saved styles</h4>${S.map(s=>`<div class="sv"><div class="pal sm">${(s.pal||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</div><span>${esc(s.name)}</span><button data-rcs="${s.id}">Use</button><button data-rcd="${s.id}" aria-label="Delete style">✕</button></div>`).join('')}`:''}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function refPanel(isV){return`<div class="aiC rhero"><div class="aiH"><i>◎</i><div><b>Copy a reference ${isV?'edit':'design'}</b><p>${isV?'Upload a reel you love. THE COOK studies its cuts, transitions, motion, colours, music tempo and caption style, then edits your clips the same way.':'Upload a poster you love. THE COOK reads its colours and text styles and restyles your design to match.'}</p></div></div>
 <label class="btn" style="width:100%">${isV?'Upload reference reel':'Upload reference poster'}<input type="file" id="rcUp" accept="${isV?'video/*':'image/*'}" hidden></label><div id="rcOut">${curRef&&(curRef.kind==='video')===isV?refCard(curRef):''}</div>${savedHTML(isV?'video':'poster')}</div>`}
export function bindRef(isV){const u=document.querySelector('#rcUp');if(u)u.onchange=e=>{const f=e.target.files[0];if(!f)return;run('Studying the reference…',async()=>{curRef=isV?await analyseVideo(f):await analysePoster(f);rerender();A.toast('Reference analysed')})}}
function rerender(){const B=document.querySelector('#leftB');if(B)panel(B)}
async function useRefCaps(r){const st=capStyleOf(r);if(!st){A.toast('No caption style found in that reference');return}const s=r.cap||r.title;st.sizeRel=s.sizeRel;const i=CAP_STYLES.findIndex(c=>c[0]==='ref');const e=['ref','From reference',st];if(i>=0)CAP_STYLES[i]=e;else CAP_STYLES.unshift(e);capPick='ref';capPos=s.pos||'bottom';rerender();
 if(A.doc().objects.some(o=>o.name==='Caption')){restyle()}else A.toast('Caption style ready: run Auto captions below')}
export async function refAction(id,sid){const doc=A.doc();let r=sid?savedStyles().find(s=>s.id===sid):curRef;if(!r)return;if(sid){curRef=r;rerender();return}
 if(id==='save'){saveStyle(r);rerender();A.toast('Style saved. Find it under My saved styles.');return}
 if(id==='poster')return run('Restyling…',async()=>{A.mark();const n=applyPoster(doc,r);A.after();A.toast(`Restyled ${n} layers`)});
 if(id==='look')return run('Grading…',async()=>{A.mark();const n=applyLookTo(doc,r);A.after();A.toast(`Colour look applied to ${n} clips`)});
 if(id==='caps')return run('Copying caption style…',()=>useRefCaps(r));
 if(id==='edit')return run('Editing like the reference…',async()=>{const P=A.P();let musicId=null;const mode=$('#rcMus').value;
  if(mode==='ref'&&r.audio){const idA='m-'+uid(),a=await loadMedia(idA,new Blob([r.audio],{type:(r.audio.type||'video/mp4').replace('video','audio')}));if(a){musicId=idA;A.addUpload(idA)}}
  else if(mode==='mine')musicId=(P.uploads||[]).find(k=>assets.get(k)&&assets.get(k).kind==='audio')||null;
  let bts=null,mdur=0;if(musicId){status('Finding the beat…',null);const b=await beats(assets.get(musicId).blob);bts=b.beats;mdur=b.dur}
  const L=$('#rcLen').value,total=L==='ref'?r.dur:L==='music'?(mdur||r.dur):+L;A.mark();
  const n=autoEditFrom(doc,P,r,{musicId,total,beats:bts,title:$('#rcTitle').value.trim()});if(r.cap){await useRefCaps(r)}A.after();A.seek(0);A.toast(`Done: ${n} cuts in the reference style. Undo brings back your old timeline.`)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc],[data-rcs],[data-rcd]');if(!b)return;if(b.dataset.rcd){deleteStyle(b.dataset.rcd);rerender();return}refAction(b.dataset.rc,b.dataset.rcs)});
