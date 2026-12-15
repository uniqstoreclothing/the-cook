// Rendering engine for THE COOK documents
import {processed,cssFilter} from './fx.js';
export const hooks={frame:null};
export const assets=new Map(); // id -> {src, img}
export const uid=()=>Math.random().toString(36).slice(2,9);

export function loadAsset(id,src){return new Promise(res=>{const img=new Image();img.onload=()=>{img.__id=id;assets.set(id,{src,img});res(img)};img.onerror=()=>res(null);img.src=src})}

function grad(x,o,w,h,c1,c2,ang=90){const a=(ang-90)*Math.PI/180,dx=Math.cos(a)*w/2,dy=Math.sin(a)*h/2,g=x.createLinearGradient(-dx,-dy,dx,dy);g.addColorStop(0,c1);g.addColorStop(1,c2);return g}
export function shapePath(x,k,w,h,r=0){const W=w/2,H=h/2;x.beginPath();
 if(k==='rect'){const rr=Math.min(r,W,H);x.roundRect?x.roundRect(-W,-H,w,h,rr):x.rect(-W,-H,w,h)}
 else if(k==='circle')x.ellipse(0,0,W,H,0,0,Math.PI*2);
 else if(k==='tri'){x.moveTo(0,-H);x.lineTo(W,H);x.lineTo(-W,H);x.closePath()}
 else if(k==='star'||k==='burst'){const n=k==='star'?5:14,ir=k==='star'?.45:.78;for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,f=i%2?ir:1;x.lineTo(Math.cos(a)*W*f,Math.sin(a)*H*f)}x.closePath()}
 else if(k==='arrow'){x.moveTo(-W,-H*.3);x.lineTo(W*.3,-H*.3);x.lineTo(W*.3,-H);x.lineTo(W,0);x.lineTo(W*.3,H);x.lineTo(W*.3,H*.3);x.lineTo(-W,H*.3);x.closePath()}
 else if(k==='slant'){x.moveTo(-W+w*.18,-H);x.lineTo(W,-H);x.lineTo(W-w*.18,H);x.lineTo(-W,H);x.closePath()}
 else if(k==='line'){x.rect(-W,-Math.max(1,h/2),w,Math.max(2,h))}
 else if(k==='hex'){for(let i=0;i<6;i++){const a=i*Math.PI/3;x.lineTo(Math.cos(a)*W,Math.sin(a)*H)}x.closePath()}
 else if(k==='heart'){x.moveTo(0,H);x.bezierCurveTo(-W*1.2,H*.1,-W*.9,-H*1.1,0,-H*.45);x.bezierCurveTo(W*.9,-H*1.1,W*1.2,H*.1,0,H)}
 else if(k==='blob'){x.moveTo(0,-H);x.bezierCurveTo(W*.9,-H,W,-H*.2,W*.9,H*.3);x.bezierCurveTo(W*.7,H,-W*.3,H,-W*.8,H*.5);x.bezierCurveTo(-W*1.1,-H*.1,-W*.6,-H,0,-H)}
 else if(k==='ring')x.ellipse(0,0,W,H,0,0,Math.PI*2);
 else if(k==='scribble'){for(let i=0;i<=120;i++){const t=i/120*Math.PI*2*1.85-.6,r=1+.05*Math.sin(t*2.3),px=Math.cos(t)*W*r*(1-.03*i/120),py=Math.sin(t)*H*r*(1+.04*i/120);i?x.lineTo(px,py):x.moveTo(px,py)}}
 else if(k==='squiggle'){for(let i=0;i<=60;i++){const px=-W+w*i/60,py=Math.sin(i/60*Math.PI*6)*H*.6;i?x.lineTo(px,py):x.moveTo(px,py)}}
 else if(k==='curvearrow'){x.moveTo(-W,H*.8);x.quadraticCurveTo(-W*.2,-H*1.1,W*.8,-H*.5);x.moveTo(W*.8,-H*.5);x.lineTo(W*.35,-H*.75);x.moveTo(W*.8,-H*.5);x.lineTo(W*.55,-H*.05)}
 else if(k==='bolt'){x.moveTo(W*.15,-H);x.lineTo(-W*.75,H*.15);x.lineTo(-W*.05,H*.15);x.lineTo(-W*.2,H);x.lineTo(W*.75,-H*.2);x.lineTo(W*.05,-H*.2);x.closePath()}
 else if(k==='pill'){const r=Math.min(W,H);x.roundRect?x.roundRect(-W,-H,w,h,r):x.rect(-W,-H,w,h)}
 else x.rect(-W,-H,w,h)}

export function fontStr(o,s){return `${o.italic?'italic ':''}${o.weight||400} ${s}px "${o.font}"`}
export function layoutText(x,o){x.font=fontStr(o,o.size);if(x.letterSpacing!==undefined)x.letterSpacing=(o.ls||0)+'px';
 const txt=o.upper?o.text.toUpperCase():o.text,out=[];
 for(const para of txt.split('\n')){const ws=para.split(' ');let line='';for(const w of ws){const t=line?line+' '+w:w;if(x.measureText(t).width>o.w&&line){out.push(line);line=w}else line=t}out.push(line)}
 const lh=o.size*(o.lh||1.15),pad=o.bg&&o.bg.on?o.bg.pad||16:0;o.h=Math.max(10,out.length*lh+pad*2);return{lines:out,lh,pad}}

export function drawObj(x,o,raw){if(o.hidden)return;x.save();
 const L=o.type==='text'?layoutText(x,o):null;
 x.translate(o.x+o.w/2,o.y+(o.h||0)/2);
 x.rotate((o.rot||0)*Math.PI/180);x.scale(o.flipX?-1:1,o.flipY?-1:1);x.globalAlpha=o.op??1;x.globalCompositeOperation=o.blend||'source-over';
 const w=o.w,h=o.h,S=o.shadow;
 const setSh=()=>{if(S&&S.on){x.shadowColor=S.color;x.shadowBlur=S.blur;x.shadowOffsetX=S.x;x.shadowOffsetY=S.y}};
 const noSh=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetX=0;x.shadowOffsetY=0};
 if(o.type==='shape'){shapePath(x,o.shape,w,h,o.radius);setSh();
  x.fillStyle=o.grad?grad(x,o,w,h,o.fill,o.fill2,o.gang):o.fill;if(o.fill!=='none')x.fill();noSh();
  if(o.strokeW){x.lineWidth=o.strokeW;x.strokeStyle=o.stroke;x.lineJoin='round';x.lineCap='round';x.stroke()}}
 else if(o.type==='image'||o.type==='video'){const a=assets.get(o.src);const mk=()=>{if(o.mask==='circle')shapePath(x,'circle',w,h);else if(o.mask&&o.mask!=='none')shapePath(x,o.mask,w,h,o.radius);else shapePath(x,'rect',w,h,o.radius||0)};
  if(S&&S.on){mk();setSh();x.fillStyle='#000';x.fill();noSh()}
  x.save();mk();x.clip();
  if(a&&a.vid){const v=a.vid,iw=v.videoWidth||16,ih=v.videoHeight||9,sc=(o.fit==='contain'?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih))*(o.zoom||1),dw=iw*sc,dh=ih*sc;
   if(v.readyState>=2){if(!raw)x.filter=cssFilter(o)+(o.__blur?` blur(${o.__blur}px)`:'');x.drawImage(v,-dw/2+(o.ox||0)*(dw-w)/2,-dh/2+(o.oy||0)*(dh-h)/2,dw,dh);x.filter='none'}else{x.fillStyle='#000';x.fillRect(-w/2,-h/2,w,h)}}
  else if(a&&a.img){const src=processed(a.img,o,raw),iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height;
   const sc=(o.fit==='contain'?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih))*(o.zoom||1),dw=iw*sc,dh=ih*sc;
   x.drawImage(src,-dw/2+(o.ox||0)*(dw-w)/2,-dh/2+(o.oy||0)*(dh-h)/2,dw,dh)}
  else{x.fillStyle='#2a2a31';x.fillRect(-w/2,-h/2,w,h)}
  x.restore();if(o.bw){mk();x.lineWidth=o.bw;x.strokeStyle=o.bc||'#fff';x.stroke()}}
 else if(L){const{lines,lh,pad}=L;x.textBaseline='middle';x.textAlign=o.align||'center';
  if(x.letterSpacing!==undefined)x.letterSpacing=(o.ls||0)+'px';
  if(o.bg&&o.bg.on){x.fillStyle=o.bg.color;shapePath(x,'rect',w+pad*2,h,o.bg.r||0);x.fill()}
  const ax=o.align==='left'?-w/2:o.align==='right'?w/2:0,top=-h/2+pad;
  const fill=o.grad?grad(x,o,w,h,o.color,o.color2,o.gang||90):o.color;
  if(o.kmode&&o.__wi!=null){drawWords(x,o,lines,lh,top,w,fill,setSh,noSh);x.restore();return}
  lines.forEach((ln,i)=>{const y=top+lh*(i+.5);
   if(o.strokeW){x.lineWidth=o.strokeW*2;x.strokeStyle=o.stroke;x.lineJoin='round';setSh();x.strokeText(ln,ax,y);noSh()}
   if(o.glow){x.shadowColor=o.glowC||o.color;x.shadowBlur=o.glow;x.fillStyle=fill;x.fillText(ln,ax,y);x.fillText(ln,ax,y);noSh()}
   if(!o.strokeW)setSh();x.fillStyle=fill;x.fillText(ln,ax,y);noSh()})}
 x.restore()}

export function drawDoc(x,doc,opt={}){if(doc.kind==='video'&&hooks.frame)return hooks.frame(x,doc,opt);x.save();
 if(doc.bgGrad){const g=x.createLinearGradient(0,0,doc.w*Math.cos((doc.bgAng||90)*Math.PI/180-Math.PI/2)+0,doc.h);g.addColorStop(0,doc.bg);g.addColorStop(1,doc.bg2);x.fillStyle=g}else x.fillStyle=doc.bg;
 if(doc.bg!=='transparent'||doc.bgGrad)x.fillRect(0,0,doc.w,doc.h);
 for(const o of doc.objects)drawObj(x,o,opt.raw);x.restore()}

export function renderTo(doc,scale=1,opt){const c=document.createElement('canvas');c.width=Math.round(doc.w*scale);c.height=Math.round(doc.h*scale);const x=c.getContext('2d');x.scale(scale,scale);drawDoc(x,doc,opt);return c}
export function thumb(doc,max=320){const s=max/Math.max(doc.w,doc.h);return renderTo(doc,s)}

export function toLocal(o,px,py){const cx=o.x+o.w/2,cy=o.y+o.h/2,a=-(o.rot||0)*Math.PI/180,dx=px-cx,dy=py-cy;return[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
export function hit(o,px,py,pad=0){const[l,m]=toLocal(o,px,py);return Math.abs(l)<=o.w/2+pad&&Math.abs(m)<=o.h/2+pad}
export function corners(o){const cx=o.x+o.w/2,cy=o.y+o.h/2,a=(o.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const dx=i*o.w/2,dy=j*o.h/2;return[cx+dx*c-dy*s,cy+dx*s+dy*c]})}

// Word-by-word caption rendering (highlight / reveal / box)
function drawWords(x,o,lines,lh,top,w,fill,setSh,noSh){x.textAlign='left';const sp=x.measureText(' ').width;let gi=0;
 lines.forEach((ln,i)=>{const y=top+lh*(i+.5),ws=ln.split(' '),lw=x.measureText(ln).width;let cx=o.align==='left'?-w/2:o.align==='right'?w/2-lw:-lw/2;
  for(const wd of ws){const ww=x.measureText(wd).width,cur=gi===o.__wi,show=o.kmode!=='reveal'||gi<=o.__wi;
   if(show){if(cur&&o.kmode==='box'){x.save();x.translate(cx+ww/2,y);x.fillStyle=o.hlBg||'#ff5a1f';shapePath(x,'rect',ww+o.size*.3,lh*.95,o.size*.18);x.fill();x.restore()}
    const col=cur&&(o.kmode==='hl'||o.kmode==='reveal')?(o.hlColor||'#ffd23f'):fill;
    if(cur&&o.hlScale){x.save();x.translate(cx+ww/2,y);x.scale(o.hlScale,o.hlScale);x.translate(-(cx+ww/2),-y)}
    if(o.strokeW){x.lineWidth=o.strokeW*2;x.strokeStyle=o.stroke;x.lineJoin='round';setSh();x.strokeText(wd,cx,y);noSh()}
    if(o.glow){x.shadowColor=o.glowC||o.color;x.shadowBlur=o.glow;x.fillStyle=col;x.fillText(wd,cx,y);noSh()}
    if(!o.strokeW)setSh();x.fillStyle=col;x.fillText(wd,cx,y);noSh();if(cur&&o.hlScale)x.restore()}
   cx+=ww+sp;gi++}})}
