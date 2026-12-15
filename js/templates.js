// Built-in templates and placeholder photos
import {uid} from './engine.js';
const AC='#ff5a1f';

export function placeholder(kind){const c=document.createElement('canvas');c.width=1200;c.height=1500;const x=c.getContext('2d');let g;
 if(kind==='sunset'){g=x.createLinearGradient(0,0,0,900);g.addColorStop(0,'#2b4a8a');g.addColorStop(.55,'#e9876b');g.addColorStop(1,'#f6c66f');x.fillStyle=g;x.fillRect(0,0,1200,1500);
  x.fillStyle='#fff1c9';x.beginPath();x.arc(760,760,120,0,7);x.fill();
  [[860,'#7a4a6b',220],[940,'#4a2f52',160]].forEach(([y,col,a])=>{x.fillStyle=col;x.beginPath();x.moveTo(0,y);for(let i=0;i<=12;i++)x.lineTo(i*100,y-a*Math.abs(Math.sin(i*1.7+y)));x.lineTo(1200,1500);x.lineTo(0,1500);x.fill()});
  g=x.createLinearGradient(0,960,0,1500);g.addColorStop(0,'#e59a74');g.addColorStop(1,'#1d2546');x.fillStyle=g;x.fillRect(0,960,1200,540)}
 else if(kind==='city'){g=x.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#090a1f');g.addColorStop(1,'#3b1a4a');x.fillStyle=g;x.fillRect(0,0,1200,1500);
  for(let i=0;i<26;i++){const w=60+((i*37)%90),h=300+((i*173)%700),bx=(i*53)%1200;x.fillStyle=`hsl(${250+i%3*20},30%,${10+i%4*3}%)`;x.fillRect(bx,1500-h,w,h);
   for(let yy=1500-h+20;yy<1480;yy+=34)for(let xx=bx+10;xx<bx+w-10;xx+=22)if((xx*yy+i)%5<2){x.fillStyle=(xx+yy)%3?'#ffcf6b':'#ff5a1f';x.fillRect(xx,yy,10,14)}}}
 else if(kind==='athlete'){g=x.createRadialGradient(600,600,50,600,700,900);g.addColorStop(0,'#3a3a44');g.addColorStop(1,'#0b0b0e');x.fillStyle=g;x.fillRect(0,0,1200,1500);
  x.strokeStyle='#ff5a1f55';x.lineWidth=6;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,300+i*120);x.lineTo(1200,100+i*120);x.stroke()}
  x.fillStyle='#08080a';x.beginPath();x.arc(620,420,95,0,7);x.fill();
  x.beginPath();x.moveTo(500,540);x.lineTo(760,540);x.lineTo(820,900);x.lineTo(900,1250);x.lineTo(800,1500);x.lineTo(700,1500);x.lineTo(700,1100);x.lineTo(560,1100);x.lineTo(470,1500);x.lineTo(360,1500);x.lineTo(430,1100);x.lineTo(440,860);x.lineTo(300,980);x.lineTo(260,920);x.closePath();x.fill()}
 else if(kind==='food'){x.fillStyle='#2a1a12';x.fillRect(0,0,1200,1500);g=x.createRadialGradient(600,750,50,600,750,560);g.addColorStop(0,'#f4efe6');g.addColorStop(.8,'#d9d2c4');g.addColorStop(1,'#2a1a12');x.fillStyle=g;x.beginPath();x.arc(600,750,520,0,7);x.fill();
  [['#e2572b',480,700,150],['#f2b33d',700,640,120],['#7aa83b',650,860,140],['#c43d2a',520,880,90],['#f6e0a8',760,800,80]].forEach(([c,cx,cy,r])=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()});x.fillStyle='#ffffff55';x.beginPath();x.arc(600,750,520,0,7);x.lineWidth=18;x.strokeStyle='#ffffff33';x.stroke()}
 else if(kind==='phone'){g=x.createLinearGradient(0,0,1200,1500);g.addColorStop(0,'#0d1b3d');g.addColorStop(1,'#050509');x.fillStyle=g;x.fillRect(0,0,1200,1500);x.fillStyle='#4cc9f022';x.beginPath();x.arc(600,700,460,0,7);x.fill();
  x.fillStyle='#111';x.beginPath();x.roundRect(380,260,440,900,60);x.fill();g=x.createLinearGradient(400,280,800,1140);g.addColorStop(0,'#7b5cff');g.addColorStop(1,'#ff5a1f');x.fillStyle=g;x.beginPath();x.roundRect(400,280,400,860,46);x.fill();x.fillStyle='#000';x.beginPath();x.roundRect(540,300,120,30,15);x.fill()}
 else if(kind==='fashion'){g=x.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#d9cfc1');g.addColorStop(1,'#a89884');x.fillStyle=g;x.fillRect(0,0,1200,1500);x.fillStyle='#1d1d1f';x.beginPath();x.moveTo(420,380);x.lineTo(780,380);x.lineTo(900,560);x.lineTo(820,620);x.lineTo(780,560);x.lineTo(790,1150);x.lineTo(410,1150);x.lineTo(420,560);x.lineTo(380,620);x.lineTo(300,560);x.closePath();x.fill();x.fillStyle='#d9cfc1';x.beginPath();x.arc(600,380,70,0,Math.PI);x.fill()}
 else{g=x.createLinearGradient(0,0,1200,1500);g.addColorStop(0,'#1a1446');g.addColorStop(1,'#ff5a1f');x.fillStyle=g;x.fillRect(0,0,1200,1500);
  for(let i=0;i<6;i++){x.fillStyle=`rgba(255,255,255,${.05+i*.02})`;x.beginPath();x.arc(200+i*170,300+(i%3)*400,120+i*30,0,7);x.fill()}}
 return c.toDataURL('image/jpeg',.88)}

const base={x:0,y:0,rot:0,op:1,blend:'source-over'};
export const T=(text,x,y,w,size,font,color,e={})=>({...base,id:uid(),type:'text',name:text.split('\n')[0].slice(0,18),text,x,y,w,h:size,size,font,color,color2:'#ffd23f',weight:400,align:'center',lh:1.05,ls:0,strokeW:0,stroke:'#000000',glow:0,bg:{on:false,color:AC,pad:16,r:8},shadow:{on:false,color:'#000000aa',blur:20,x:0,y:8},...e});
export const R=(shape,x,y,w,h,fill,e={})=>({...base,id:uid(),type:'shape',name:shape,shape,x,y,w,h,fill,fill2:'#ffd23f',grad:false,gang:90,radius:0,strokeW:0,stroke:'#ffffff',shadow:{on:false,color:'#000000aa',blur:20,x:0,y:8},...e});
export const I=(src,x,y,w,h,e={})=>({...base,id:uid(),type:'image',name:'Photo',src,x,y,w,h,fit:'cover',zoom:1,ox:0,oy:0,radius:0,mask:'none',bw:0,bc:'#ffffff',preset:'none',auto:0,adj:{},refAmt:0,ref:null,shadow:{on:false,color:'#000000aa',blur:30,x:0,y:12},...e});

export const TEMPLATES=[
 {id:'match',name:'Match day',cat:'Sports',make:()=>({w:1080,h:1350,bg:'#0d0d10',objects:[
  I('ph-athlete',0,0,1080,1350,{preset:'sport',adj:{vig:60}}),R('slant',-120,880,900,300,AC,{op:.95}),
  T('MATCH\nDAY',60,70,960,230,'Anton','#ffffff',{shadow:{on:true,color:'#000000cc',blur:30,x:0,y:10}}),
  T('TIGERS  VS  EAGLES',40,935,620,62,'Bebas Neue','#ffffff',{align:'left'}),T('SAT 20 DEC · 7:00 PM · CITY ARENA',40,1015,640,32,'Oswald','#1a0d08',{align:'left',weight:700}),
  T('LIVE',860,1220,180,44,'Bebas Neue','#ffffff',{bg:{on:true,color:'#e63946',pad:10,r:6}})]})},
 {id:'potm',name:'Player of the match',cat:'Sports',make:()=>({w:1080,h:1350,bg:'#120a06',bgGrad:true,bg2:'#3a1408',objects:[
  R('circle',190,200,700,700,AC,{grad:true,fill2:'#ffd23f',op:.9}),I('ph-athlete',140,150,800,1000,{mask:'circle',fit:'cover',zoom:1.1}),
  T('PLAYER OF\nTHE MATCH',40,920,1000,120,'Bebas Neue','#ffffff',{grad:true,color:'#ffffff',color2:'#ffb08a'}),
  T('ARMAAN M.  ·  3 GOALS',40,1190,1000,44,'Oswald','#ffffff',{weight:700,ls:4})]})},
 {id:'sale',name:'Mega sale',cat:'Business',make:()=>({w:1080,h:1080,bg:'#ff5a1f',bgGrad:true,bg2:'#c2185b',objects:[
  R('burst',650,90,360,360,'#ffd23f',{rot:12}),T('UP TO\n50%\nOFF',690,170,280,62,'Anton','#1a0d08',{rot:12}),
  T('MEGA\nSALE',60,260,960,250,'Anton','#ffffff',{align:'left',shadow:{on:true,color:'#00000055',blur:0,x:10,y:10}}),
  T('This weekend only · All stores',60,820,700,40,'Poppins','#ffffff',{align:'left',weight:600}),
  T('SHOP NOW',60,900,330,44,'Montserrat','#ff5a1f',{weight:900,bg:{on:true,color:'#ffffff',pad:20,r:40}})]})},
 {id:'arrival',name:'New arrival',cat:'Business',make:()=>({w:1080,h:1350,bg:'#f3efe8',objects:[
  I('ph-city',60,60,960,900,{radius:24,preset:'cine'}),T('NEW\nARRIVAL',60,990,700,140,'Bebas Neue','#141414',{align:'left'}),
  T('Streetwear drop 07',60,1270,600,40,'Poppins','#555555',{align:'left'}),R('circle',840,1010,180,180,AC),T('₹999',840,1065,180,56,'Anton','#ffffff')]})},
 {id:'quote',name:'Quote post',cat:'Social',make:()=>({w:1080,h:1350,bg:'#121214',objects:[
  T('“',80,120,200,320,'Playfair Display',AC,{align:'left',weight:700}),
  T('Cook in silence. Let the results make the noise.',90,420,900,92,'Playfair Display','#ffffff',{align:'left',weight:700,italic:true,lh:1.15}),
  R('line',90,1040,160,6,AC),T('THE COOK',90,1080,600,40,'Oswald','#9b9aa1',{align:'left',ls:6})]})},
 {id:'opening',name:'Grand opening',cat:'Social',make:()=>({w:1080,h:1080,bg:'#0f1a2e',bgGrad:true,bg2:'#25124a',objects:[
  T('GRAND',40,250,1000,150,'Cinzel','#ffd23f',{weight:700,ls:20}),T('OPENING',40,410,1000,190,'Anton','#ffffff',{glow:30,glowC:AC}),
  R('line',340,660,400,4,'#ffd23f'),T('Sunday · 11 AM onwards · Vashi',40,700,1000,44,'Poppins','#ffffff'),T('Free gifts for first 100 guests',40,770,1000,34,'Poppins','#c9c3ff')]})},
 {id:'yt',name:'YouTube thumbnail',cat:'YouTube',make:()=>({w:1280,h:720,bg:'#000',objects:[
  I('ph-sunset',0,0,1280,720,{preset:'punch'}),R('rect',0,0,640,720,'#000000',{op:.55}),
  T('I TRIED\nTHIS FOR\n30 DAYS',40,90,620,150,'Anton','#ffffff',{align:'left',strokeW:6,stroke:'#000000',lh:.95}),
  T('NOT CLICKBAIT',40,600,330,40,'Bebas Neue','#000000',{bg:{on:true,color:'#ffd23f',pad:12,r:4},rot:-4})]})},
 {id:'story',name:'Tonight story',cat:'Story',make:()=>({w:1080,h:1920,bg:'#000',objects:[
  I('ph-city',0,0,1080,1920,{preset:'moody',adj:{vig:50}}),T('TONIGHT',40,380,1000,260,'Bebas Neue','#ffffff',{glow:40,glowC:AC}),
  T('LIVE DJ · 9 PM',40,680,1000,80,'Oswald','#ffffff',{weight:700,ls:8}),T('Swipe up to book',290,1620,500,44,'Poppins','#ffffff',{weight:600,bg:{on:true,color:AC,pad:22,r:40}})]})},
 {id:'shayari',name:'Shayari card',cat:'Social',make:()=>({w:1080,h:1350,bg:'#1a1028',bgGrad:true,bg2:'#06060a',objects:[
  I('ph-abstract',0,0,1080,1350,{op:.35,preset:'dream'}),
  T('Raat bhar jaagte rahe\nkisi ki yaad mein\nsubah hui toh\nkhwaab bhi so gaye',80,420,920,64,'Dancing Script','#ffffff',{lh:1.35}),
  R('line',440,960,200,3,'#ffd23f'),T('— Fikr',80,1000,920,40,'Caveat','#ffd23f')]})},
 {id:'blank',name:'Blank post',cat:'Social',make:()=>({w:1080,h:1080,bg:'#ffffff',objects:[]})}
];
export const SIZES=[['Post','1080x1080'],['Portrait','1080x1350'],['Story / Reel','1080x1920'],['YouTube','1280x720'],['Cover','1584x396'],['A4','2480x3508']];

// Video templates (Reels / YouTube)
const V=(o,start,dur,track,e={})=>({...o,start,dur,track,animIn:'none',animOut:'none',animDur:.6,loop:'none',...e});
const vdoc=(w,h,objects,bg='#000000')=>({kind:'video',w,h,fps:30,bg,thumbT:2.6,objects:objects.map((o,i)=>({...o,track:i}))});
TEMPLATES.push(
 {id:'r-sale',name:'Sale reel',cat:'Reels',make:()=>vdoc(1080,1920,[
  V(I('ph-abstract',0,0,1080,1920,{preset:'punch'}),0,8,0,{loop:'kenburns'}),
  V(R('burst',290,240,500,500,'#ffd23f'),1.6,6.4,2,{animIn:'pop',loop:'spin'}),V(T('UP TO\n50%\nOFF',340,350,400,90,'Anton','#1a0d08'),1.8,6.2,3,{animIn:'pop'}),
  V(T('MEGA',40,820,1000,280,'Anton','#ffffff'),.2,7.8,1,{animIn:'slide-up',animOut:'fade'}),V(T('SALE',40,1080,1000,280,'Anton','#ffd23f'),.6,7.4,1,{animIn:'slide-up',animOut:'fade'}),
  V(T('SHOP NOW',290,1560,500,64,'Montserrat','#ff5a1f',{weight:900,bg:{on:true,color:'#ffffff',pad:26,r:50}}),3,5,2,{animIn:'zoom-in',loop:'pulse'})])},
 {id:'r-match',name:'Match promo reel',cat:'Reels',make:()=>vdoc(1080,1920,[
  V(I('ph-athlete',0,0,1080,1920,{preset:'sport',adj:{vig:60}}),0,9,0,{loop:'kenburns'}),
  V(T('MATCH',40,300,1000,300,'Anton','#ffffff'),.2,8.8,1,{animIn:'slide-right',animOut:'fade'}),V(T('DAY',40,600,1000,300,'Anton','#ff5a1f'),.5,8.5,1,{animIn:'slide-left',animOut:'fade'}),
  V(R('slant',-80,1300,1000,260,'#ff5a1f'),1.4,7.6,1,{animIn:'wipe'}),V(T('TIGERS VS EAGLES',40,1350,860,80,'Bebas Neue','#ffffff',{align:'left'}),1.8,7.2,2,{animIn:'fade'}),
  V(T('SAT 20 DEC · 7 PM',40,1450,860,52,'Oswald','#1a0d08',{align:'left',weight:700}),2.1,6.9,2,{animIn:'fade'}),
  V(T('LIVE',800,1700,220,60,'Bebas Neue','#ffffff',{bg:{on:true,color:'#e63946',pad:14,r:8}}),3,6,2,{animIn:'pop',loop:'flicker'})])},
 {id:'r-quote',name:'Quote reel',cat:'Reels',make:()=>vdoc(1080,1920,[
  V(I('ph-city',0,0,1080,1920,{preset:'moody',adj:{vig:50}}),0,10,0,{loop:'kenburns'}),
  V(T('Cook in silence.',80,700,920,110,'Playfair Display','#ffffff',{weight:700,italic:true}),.4,9.6,1,{animIn:'blur',animOut:'fade',animDur:1}),
  V(T('Let the results make the noise.',80,900,920,80,'Playfair Display','#ffd23f',{weight:700,italic:true}),2,8,1,{animIn:'blur',animOut:'fade',animDur:1}),
  V(T('THE COOK',290,1600,500,40,'Oswald','#ffffff',{ls:10}),4,6,1,{animIn:'fade'})])},
 {id:'r-intro',name:'YouTube intro',cat:'Reels',make:()=>vdoc(1280,720,[
  V(R('rect',0,0,1280,720,'#121214',{grad:true,fill2:'#3a1408'}),0,5,0),V(R('circle',490,210,300,300,'#ff5a1f'),.2,4.8,1,{animIn:'zoom-in',loop:'pulse'}),
  V(T('THE COOK',140,290,1000,150,'Anton','#ffffff',{glow:30,glowC:'#ff5a1f'}),.8,4.2,2,{animIn:'spin',animOut:'zoom-out'}),
  V(T('NEW VIDEO EVERY FRIDAY',140,470,1000,40,'Oswald','#ffd23f',{ls:8}),1.6,3.4,2,{animIn:'slide-up',animOut:'fade'})],'#121214')}
);
