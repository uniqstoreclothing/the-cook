// Image processing: presets, adjustments, auto-enhance, reference matching
export const PRESETS=[
 ['none','Original',''],['vivid','Vivid','saturate(1.35) contrast(1.1)'],['cine','Cinematic','contrast(1.1) saturate(1.05)',{to:1}],
 ['moody','Moody','contrast(1.15) saturate(.75) brightness(.9)',{w:-8}],['vint','Vintage','sepia(.35) contrast(.92) saturate(1.1)',{w:10}],
 ['bw','B&W','grayscale(1) contrast(1.25)'],['noir','Noir','grayscale(1) contrast(1.6) brightness(.9)'],['fade','Faded','contrast(.82) brightness(1.08) saturate(.85)'],
 ['gold','Golden','saturate(1.3) sepia(.15)',{w:22}],['icy','Icy','saturate(1.1) brightness(1.04)',{w:-22}],['punch','Punch','saturate(1.6) contrast(1.25)'],
 ['dream','Dreamy','brightness(1.1) contrast(.9) saturate(1.2) blur(.4px)',{w:8}],['matte','Matte','contrast(.9) saturate(.9)',{lift:28}],
 ['sport','Sport','contrast(1.3) saturate(1.2)',{to:1}],['duo','Duotone','grayscale(1) contrast(1.2)',{duo:['#1b1446','#ff5a1f']}]
];
export const ADJ=[['exp','Exposure',-100,100,0],['con','Contrast',-100,100,0],['hi','Highlights',-100,100,0],['sh','Shadows',-100,100,0],
 ['sat','Saturation',-100,100,0],['vib','Vibrance',-100,100,0],['temp','Temperature',-100,100,0],['tint','Tint',-100,100,0],['hue','Hue',-180,180,0],
 ['sharp','Sharpen',0,100,0],['blur','Blur',0,100,0],['vig','Vignette',0,100,0],['grain','Grain',0,100,0],['fade','Fade',0,100,0]];
export const defAdj=()=>Object.fromEntries(ADJ.map(a=>[a[0],a[4]]));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));

export function stats(d,step=16){let m=[0,0,0],q=[0,0,0],n=0;for(let i=0;i<d.length;i+=step){for(let k=0;k<3;k++){m[k]+=d[i+k];q[k]+=d[i+k]*d[i+k]}n++}
 return m.map((v,k)=>{const mu=v/n;return[mu,Math.sqrt(Math.max(1,q[k]/n-mu*mu))]})}
export function refInfo(img){const c=document.createElement('canvas');c.width=120;c.height=Math.max(1,Math.round(120*img.height/img.width));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
 const d=x.getImageData(0,0,c.width,c.height).data,b={};for(let k=0;k<d.length;k+=4){const key=(d[k]>>5)+','+(d[k+1]>>5)+','+(d[k+2]>>5);b[key]=(b[key]||0)+1}
 return{st:stats(d,4),pal:Object.entries(b).sort((p,q)=>q[1]-p[1]).slice(0,6).map(([k])=>`rgb(${k.split(',').map(v=>v*32+16)})`)}}

const cache=new Map();
// o: image object with adj,preset,auto,ref{st},refAmt ; returns canvas
export function processed(img,o,raw,max=2200){
 if(raw||(!o.preset||o.preset==='none')&&!o.auto&&!(o.ref&&o.refAmt)&&Object.values(o.adj||{}).every(v=>!v))return img;
 const key=(img.src||img.__id||'')+'|'+max+'|'+JSON.stringify([o.adj,o.preset,o.auto,o.refAmt,o.ref&&o.ref.st]);
 if(cache.has(key))return cache.get(key);
 const c=document.createElement('canvas'),iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,sc=Math.min(1,max/Math.max(iw,ih));
 c.width=Math.max(1,Math.round(iw*sc));c.height=Math.max(1,Math.round(ih*sc));const x=c.getContext('2d',{willReadFrequently:true}),A={...defAdj(),...o.adj};
 const p=PRESETS.find(q=>q[0]===o.preset)||PRESETS[0],fx=p[3]||{};
 const bl=A.blur?` blur(${A.blur/100*Math.max(c.width,c.height)/120}px)`:'';
 x.filter=`${p[2]} brightness(${100+A.exp*.6}%) contrast(${100+A.con*.6}%) saturate(${100+A.sat}%) hue-rotate(${A.hue}deg)${bl}`;
 x.drawImage(img,0,0,c.width,c.height);x.filter='none';
 const W=c.width,H=c.height,id=x.getImageData(0,0,W,H),d=id.data;
 let lo=[0,0,0],hi=[255,255,255];
 if(o.auto){const hs=[0,1,2].map(()=>new Uint32Array(256));for(let i=0;i<d.length;i+=8)for(let k=0;k<3;k++)hs[k][d[i+k]]++;const tot=d.length/8;
  hs.forEach((h,k)=>{let s=0,a=0;for(;a<255&&(s+=h[a])<tot*.008;a++);s=0;let b=255;for(;b>0&&(s+=h[b])<tot*.008;b--);lo[k]=a;hi[k]=Math.max(a+30,b)})}
 const warm=(fx.w||0)+A.temp*.5,tint=A.tint*.4,duo=fx.duo&&fx.duo.map(hex),lift=(fx.lift||0)+A.fade*.6;
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];
  if(o.auto){r=(r-lo[0])*255/(hi[0]-lo[0]);g=(g-lo[1])*255/(hi[1]-lo[1]);b=(b-lo[2])*255/(hi[2]-lo[2])}
  const l=(r*.299+g*.587+b*.114)/255;
  if(A.hi&&l>.5){const f=A.hi/100*(l-.5)*120;r+=f;g+=f;b+=f}
  if(A.sh&&l<.5){const f=A.sh/100*(.5-l)*120;r+=f;g+=f;b+=f}
  if(A.vib){const mx=Math.max(r,g,b),av=(r+g+b)/3,amt=A.vib/100*(1-(mx-Math.min(r,g,b))/255)*1.2;r+=(r-av)*amt;g+=(g-av)*amt;b+=(b-av)*amt}
  if(fx.to){const t=l-.5;r+=t*50;g+=t*8;b-=t*50}
  if(warm){r+=warm;b-=warm}if(tint){g-=tint;r+=tint*.4;b+=tint*.4}
  if(duo){const L=(r*.299+g*.587+b*.114)/255;r=duo[0][0]+(duo[1][0]-duo[0][0])*L;g=duo[0][1]+(duo[1][1]-duo[0][1])*L;b=duo[0][2]+(duo[1][2]-duo[0][2])*L}
  if(lift){r=lift+r*(255-lift)/255;g=lift+g*(255-lift)/255;b=lift+b*(255-lift)/255}
  d[i]=r;d[i+1]=g;d[i+2]=b}
 if(o.ref&&o.refAmt){const st=stats(d),rs=o.ref.st,ra=o.refAmt/100;for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){const v=(d[i+k]-st[k][0])/st[k][1]*rs[k][1]+rs[k][0];d[i+k]+=(v-d[i+k])*ra}}
 if(A.sharp){const s=new Uint8ClampedArray(d),a=A.sharp/100*1.2;for(let y=1;y<H-1;y++)for(let x2=1;x2<W-1;x2++){const i=(y*W+x2)*4;for(let k=0;k<3;k++){const v=s[i+k]*5-s[i+k-4]-s[i+k+4]-s[i+k-W*4]-s[i+k+W*4];d[i+k]=s[i+k]+(v-s[i+k])*a}}}
 if(A.grain)for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*A.grain*.9;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
 x.putImageData(id,0,0);
 if(A.vig){const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)/2);g.addColorStop(0,'#0000');g.addColorStop(1,`rgba(0,0,0,${A.vig/100*.85})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
 if(cache.size>40)cache.delete(cache.keys().next().value);cache.set(key,c);return c}

// Fast CSS-filter version of the look, used for live video frames
export function cssFilter(o){const p=PRESETS.find(q=>q[0]===o.preset)||PRESETS[0],A={...defAdj(),...o.adj};
 return `${p[2]} brightness(${100+A.exp*.6}%) contrast(${100+A.con*.6}%) saturate(${100+A.sat}%) hue-rotate(${A.hue}deg)${(p[3]||{}).w||A.temp?` sepia(${Math.max(0,((p[3]||{}).w||0)+A.temp*.5)/200})`:''}${A.blur?` blur(${A.blur/25}px)`:''}`.trim()||'none'}
