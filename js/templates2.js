// Extra template library for THE COOK (design + video)
import {TEMPLATES,T,R,I} from './templates.js';
const O='#ff5a1f',Y='#ffd23f',W='#ffffff',K='#141414';
const D=(id,name,cat,w,h,bg,objects,e={})=>({id,name,cat,make:()=>({w,h,bg,...e,objects:objects()})});
const sh={on:true,color:'#000000aa',blur:24,x:0,y:8};

/* ---------------- design templates ---------------- */
TEMPLATES.push(
 D('fixture','Fixture card','Sports',1080,1350,'#0b1530',()=>[
  R('rect',0,0,1080,1350,'#0b1530',{grad:true,fill2:'#1d3b8a'}),R('slant',-60,0,640,1350,'#ffffff',{op:.04}),
  T('NEXT MATCH',40,110,1000,70,'Bebas Neue',Y,{ls:10}),
  R('circle',110,360,320,320,W),T('TIGERS',110,470,320,70,'Anton',K),R('circle',650,360,320,320,O),T('EAGLES',650,470,320,70,'Anton',W),
  T('VS',440,440,200,130,'Anton',W,{italic:true,shadow:sh}),T('SUNDAY · 22 DEC',40,820,1000,80,'Oswald',W,{weight:700,ls:4}),
  T('KICK OFF 5:30 PM',40,920,1000,56,'Oswald',Y,{weight:700}),T('Vashi Sports Ground',40,1010,1000,40,'Poppins','#c9d2ff'),
  R('rect',340,1150,400,90,O,{radius:45}),T('BE THERE',340,1170,400,50,'Bebas Neue',W)]),
 D('result','Full-time result','Sports',1080,1350,'#111',()=>[
  I('ph-athlete',0,0,1080,1350,{preset:'noir',adj:{vig:70}}),T('FULL TIME',40,120,1000,90,'Bebas Neue',Y,{ls:12}),
  T('3 - 1',40,330,1000,330,'Anton',W,{shadow:sh}),T('TIGERS          EAGLES',40,700,1000,60,'Oswald',W,{weight:700}),
  R('line',340,800,400,6,O),T('Goals: Armaan 12\', 54\', 88\'',40,850,1000,40,'Poppins','#dddddd'),T('#MATCHDAY',40,1220,1000,40,'Bebas Neue',O,{ls:6})]),
 D('lineup','Squad announcement','Sports',1080,1350,'#120a06',()=>[
  R('rect',0,0,1080,260,O),T('SQUAD',40,40,1000,150,'Anton',W),T('FOR SATURDAY',40,190,1000,44,'Oswald','#1a0d08',{weight:700,ls:8}),
  ...['1  ARMAAN M.','4  RAHUL S.','5  ZAID K.','7  AARAV P.','8  IMRAN Q.','9  KABIR D.','10 YUSUF A.','11 ROHAN T.'].map((n,i)=>T(n,90,320+i*110,900,64,'Bebas Neue',i%2?W:Y,{align:'left'})),
  T('THE COOK FC',40,1260,1000,40,'Oswald','#9b9aa1',{ls:6})]),
 D('tourney','Tournament poster','Sports',1080,1350,'#0d0d10',()=>[
  I('ph-athlete',0,0,1080,900,{preset:'sport'}),R('rect',0,820,1080,530,'#0d0d10'),R('tri',0,700,1080,200,'#0d0d10',{rot:180}),
  T('SUMMER CUP',40,80,1000,150,'Anton',W,{shadow:sh}),T('2027',40,230,1000,90,'Bebas Neue',Y,{ls:20}),
  T('U-14 · U-16 · OPEN',40,880,1000,60,'Oswald',W,{weight:700,ls:6}),R('burst',780,930,240,240,Y,{rot:10}),T('PRIZE\n₹50K',800,995,200,52,'Anton',K,{rot:10}),
  T('Register by 10 Jan',40,990,700,48,'Poppins',W,{align:'left',weight:600}),T('Entry ₹1,500 per team',40,1060,700,40,'Poppins','#bbbbbb',{align:'left'})]),
 D('academy','Academy admissions','Sports',1080,1350,'#f3efe8',()=>[
  R('circle',520,-120,760,760,O),I('ph-athlete',560,40,460,560,{mask:'circle'}),
  T('ADMISSIONS\nOPEN',60,660,960,150,'Anton',K,{align:'left',lh:.95}),T('Football coaching for ages 6 to 16',60,1000,900,44,'Poppins','#444444',{align:'left'}),
  T('BOOK A FREE TRIAL',60,1120,520,46,'Montserrat',W,{align:'left',weight:900,bg:{on:true,color:O,pad:24,r:40}})]),
 D('phone-launch','Phone launch','Business',1080,1350,'#050509',()=>[
  I('ph-phone',0,0,1080,1350),T('JUST LANDED',40,80,1000,70,'Bebas Neue','#4cc9f0',{ls:12}),
  T('NEW PRO MAX',40,1000,1000,120,'Anton',W),T('EMI from ₹1,999/month',40,1140,1000,48,'Poppins',W,{weight:600}),
  T('Exchange offers available',40,1210,1000,36,'Poppins','#9fb3ff')]),
 D('festive-sale','Festive sale','Business',1080,1080,'#3a0d0d',()=>[
  R('rect',0,0,1080,1080,'#5b0f12',{grad:true,fill2:'#1a0505'}),...[0,1,2,3,4,5].map(i=>R('star',60+i*180,60+(i%2)*60,60,60,Y,{op:.7})),
  T('FESTIVE',40,250,1000,170,'Cinzel',Y,{weight:700}),T('SALE',40,430,1000,230,'Anton',W,{glow:30,glowC:O}),
  T('FLAT 30% OFF',290,720,500,60,'Montserrat',K,{weight:900,bg:{on:true,color:Y,pad:20,r:10}}),T('On all clothing · Till 31 Dec',40,850,1000,40,'Poppins',W)]),
 D('flash','Flash sale','Business',1080,1080,Y,()=>[
  R('slant',-100,360,1280,360,K),T('FLASH',40,120,1000,220,'Anton',K),T('SALE',40,390,1000,280,'Anton',Y),
  T('ENDS IN 24 HOURS',40,760,1000,60,'Oswald',K,{weight:700,ls:6}),R('burst',800,60,240,240,O),T('-70%',810,140,220,70,'Anton',W)]),
 D('product','Product price tag','Business',1080,1350,'#d9cfc1',()=>[
  I('ph-fashion',0,0,1080,1350),R('rect',60,980,600,280,K,{radius:20}),T('OVERSIZED TEE',90,1010,540,64,'Bebas Neue',W,{align:'left'}),
  T('Heavyweight cotton · 5 colours',90,1090,540,34,'Poppins','#bbbbbb',{align:'left'}),T('₹799',90,1150,300,80,'Anton',O,{align:'left'}),
  T('NEW',880,60,160,50,'Bebas Neue',W,{bg:{on:true,color:O,pad:14,r:8}})]),
 D('hiring','We are hiring','Business',1080,1350,'#121214',()=>[
  T('WE\'RE\nHIRING',60,140,960,220,'Anton',W,{align:'left',lh:.9}),R('rect',60,640,140,10,O),
  T('Sales executive · Full time',60,690,960,56,'Oswald',Y,{align:'left',weight:700}),
  T('• 1+ year retail experience\n• Good communication\n• Based in Navi Mumbai',60,790,960,44,'Poppins','#dddddd',{align:'left',lh:1.5}),
  T('Send your CV on WhatsApp',60,1180,700,40,'Poppins',W,{align:'left',weight:600,bg:{on:true,color:O,pad:20,r:30}})]),
 D('menu','Food menu','Business',1080,1350,'#1a120c',()=>[
  I('ph-food',440,-60,760,760,{mask:'circle'}),T('TODAY\'S\nSPECIAL',60,120,520,110,'Bebas Neue',Y,{align:'left'}),
  ...[['Paneer Tikka','₹220'],['Chicken Biryani','₹260'],['Butter Naan','₹40'],['Mango Lassi','₹90']].flatMap(([n,p],i)=>[T(n,60,760+i*120,700,54,'Oswald',W,{align:'left',weight:700}),T(p,760,760+i*120,260,54,'Oswald',Y,{align:'right',weight:700})]),
  R('line',60,1260,960,3,'#ffffff33')]),
 D('coupon','Discount code','Business',1080,1080,'#7b5cff',()=>[
  R('rect',0,0,1080,1080,'#7b5cff',{grad:true,fill2:'#f72585'}),T('USE CODE',40,250,1000,60,'Oswald',W,{weight:700,ls:12}),
  R('rect',190,360,700,200,'#ffffff',{radius:24,strokeW:6,stroke:K}),T('COOK20',190,400,700,130,'Anton',K),T('Get 20% off your first order',40,640,1000,46,'Poppins',W,{weight:600})]),
 D('announce','Big announcement','Social',1080,1080,O,()=>[
  T('BIG',40,150,1000,300,'Anton',K),T('ANNOUNCEMENT',40,460,1000,130,'Anton',W),T('Coming this Friday',40,720,1000,50,'Poppins',K,{weight:600}),R('arrow',440,840,200,100,K)]),
 D('milestone','Followers milestone','Social',1080,1350,'#121214',()=>[
  R('circle',190,200,700,700,O,{grad:true,fill2:Y}),T('10K',190,400,700,260,'Anton',K),T('THANK YOU',40,960,1000,120,'Bebas Neue',W,{ls:10}),
  T('for being part of the journey',40,1100,1000,44,'Poppins','#bbbbbb')]),
 D('birthday','Birthday wish','Social',1080,1350,'#ffe3ec',()=>[
  R('blob',140,180,800,800,'#ff8fab'),I('ph-sunset',240,280,600,600,{mask:'circle',bw:16,bc:W}),
  T('Happy Birthday',40,960,1000,120,'Pacifico','#c9184a'),T('ARMAAN',40,1130,1000,90,'Bebas Neue',K,{ls:16})]),
 D('eid','Eid Mubarak','Festive',1080,1350,'#06251f',()=>[
  R('rect',0,0,1080,1350,'#06251f',{grad:true,fill2:'#0b3d33'}),R('circle',640,140,300,300,Y),R('circle',720,110,280,280,'#06251f'),
  ...[0,1,2,3,4].map(i=>R('star',120+i*200,560+(i%2)*80,40,40,Y,{op:.8})),
  T('Eid Mubarak',40,720,1000,150,'Dancing Script',Y),T('May this Eid bring peace and happiness',40,920,1000,44,'Poppins',W),T('THE COOK',40,1220,1000,36,'Cinzel','#9fd6c6',{weight:700,ls:10})]),
 D('diwali','Happy Diwali','Festive',1080,1350,'#1a0b2e',()=>[
  R('rect',0,0,1080,1350,'#1a0b2e',{grad:true,fill2:'#3d0f0f'}),R('circle',390,330,300,300,O,{op:.35}),R('heart',490,420,100,140,Y,{rot:180}),R('rect',420,560,240,60,'#b5651d',{radius:30}),
  T('Happy',40,700,1000,110,'Dancing Script',W),T('DIWALI',40,820,1000,200,'Cinzel',Y,{weight:700,glow:30,glowC:O}),T('Wishing you light, joy and prosperity',40,1080,1000,40,'Poppins','#f3d9b1')]),
 D('wedding','Save the date','Festive',1080,1350,'#f7f1e8',()=>[
  R('rect',60,60,960,1230,'#f7f1e8',{strokeW:3,stroke:'#b08d57'}),T('Save the Date',40,200,1000,120,'Dancing Script','#8a6a3b'),
  T('SABIRA\n&\nILIYAS',40,420,1000,110,'Cinzel','#3b2a14',{weight:700,lh:1.1}),R('line',390,850,300,2,'#b08d57'),
  T('01 · 01 · 2027',40,890,1000,60,'Cinzel','#8a6a3b',{weight:700,ls:8}),T('Navi Mumbai',40,990,1000,40,'Playfair Display','#6b5537',{italic:true})]),
 D('tips','Tips carousel cover','Social',1080,1350,'#f3efe8',()=>[
  T('5',60,80,400,420,'Anton',O,{align:'left'}),T('EDITING TIPS\nTHAT MAKE\nREELS POP',60,520,960,120,'Anton',K,{align:'left',lh:.95}),
  T('Swipe →',60,1200,400,48,'Poppins',K,{align:'left',weight:600,bg:{on:true,color:Y,pad:18,r:30}})]),
 D('this-that','This or that','Social',1080,1350,'#121214',()=>[
  I('ph-phone',0,0,540,1350),I('ph-fashion',540,0,540,1350),R('circle',420,555,240,240,O),T('OR',420,620,240,110,'Anton',W),
  T('WHICH ONE?',40,1180,1000,90,'Bebas Neue',W,{shadow:sh})]),
 D('yt-vs','Versus thumbnail','YouTube',1280,720,'#000',()=>[
  I('ph-phone',0,0,640,720,{preset:'punch'}),I('ph-city',640,0,640,720,{preset:'punch'}),R('slant',560,0,160,720,Y),
  T('VS',540,250,200,180,'Anton',K),T('₹20K vs ₹1 LAKH',40,560,1200,90,'Anton',W,{strokeW:6,stroke:K})]),
 D('yt-tutorial','Tutorial thumbnail','YouTube',1280,720,O,()=>[
  I('ph-sunset',660,60,560,600,{radius:24,bw:10,bc:W}),T('EDIT\nLIKE A\nPRO',40,90,600,150,'Anton',W,{align:'left',lh:.9,shadow:{on:true,color:'#00000066',blur:0,x:8,y:8}}),
  T('IN 5 MINUTES',40,600,500,44,'Montserrat',K,{align:'left',weight:900,bg:{on:true,color:W,pad:14,r:6}})]),
 D('yt-shock','Reaction thumbnail','YouTube',1280,720,'#111',()=>[
  I('ph-city',0,0,1280,720,{preset:'vivid',adj:{vig:50}}),T('😱',820,120,420,360,'Inter',W),T('IT WORKED?!',40,420,900,170,'Anton',Y,{align:'left',strokeW:8,stroke:K}),R('arrow',600,180,260,120,'#e63946',{rot:20})]),
 D('story-post','New post alert','Story',1080,1920,O,()=>[
  T('NEW',40,420,1000,300,'Anton',W),T('POST',40,720,1000,300,'Anton',K),R('rect',190,1150,700,500,W,{radius:30}),I('ph-sunset',220,1180,640,440,{radius:20}),T('Tap to see →',290,1720,500,50,'Poppins',W,{weight:600})]),
 D('story-count','Countdown story','Story',1080,1920,'#121214',()=>[
  T('3 DAYS',40,500,1000,260,'Anton',O),T('TO GO',40,780,1000,160,'Anton',W),T('Something big is cooking',40,1040,1000,56,'Poppins','#bbbbbb'),
  R('rect',190,1300,700,140,'#ffffff',{op:.1,radius:70}),T('Turn on notifications',190,1345,700,48,'Poppins',W,{weight:600})]),
 D('story-ask','Ask me anything','Story',1080,1920,'#7b5cff',()=>[
  R('rect',0,0,1080,1920,'#7b5cff',{grad:true,fill2:'#f72585'}),T('ASK ME\nANYTHING',40,520,1000,180,'Anton',W,{lh:.95}),
  R('rect',140,1000,800,300,W,{radius:30}),T('Type your question here',180,1120,720,48,'Poppins','#999999')]),
 D('quote-min','Minimal quote','Quotes',1080,1350,'#ffffff',()=>[
  T('Stay hungry.\nKeep cooking.',90,520,900,110,'Playfair Display',K,{align:'left',weight:700,lh:1.1}),R('line',90,860,120,6,O),T('@thecook',90,900,600,40,'Inter','#777777',{align:'left'})]),
 D('shayari-gold','Shayari gold','Quotes',1080,1350,'#0c0a08',()=>[
  R('rect',50,50,980,1250,'#0c0a08',{strokeW:3,stroke:'#b08d57'}),T('❝',40,180,1000,160,'Playfair Display','#b08d57'),
  T('Kuch log khamosh rehkar\nbhi bahut kuch keh jaate hain',90,480,900,64,'Playfair Display','#f3e5c8',{italic:true,weight:700,lh:1.4}),
  R('line',440,860,200,2,'#b08d57'),T('— Fikr-E-Tanha',40,900,1000,48,'Caveat','#d4b273')])
);

/* ---------------- video templates ---------------- */
const V=(o,start,dur,e={})=>({...o,start,dur,animIn:'none',animOut:'none',animDur:.6,loop:'none',...e});
const VD=(id,name,w,h,bg,objs)=>({id,name,cat:'Video',make:()=>({kind:'video',w,h,fps:30,bg,thumbT:2.8,objects:objs().map((o,i)=>({...o,track:i}))})});
TEMPLATES.push(
 VD('v-product','Product showcase',1080,1920,'#050509',()=>[V(I('ph-phone',0,0,1080,1920),0,10,{loop:'kenburns'}),
  V(T('JUST LANDED',40,220,1000,90,'Bebas Neue','#4cc9f0',{ls:14}),.3,9.7,{animIn:'slide-down'}),V(T('NEW PRO MAX',40,1450,1000,150,'Anton',W),1,9,{animIn:'zoom-out'}),
  V(T('EMI from ₹1,999',290,1640,500,56,'Poppins',W,{weight:600,bg:{on:true,color:O,pad:22,r:40}}),2.2,7.8,{animIn:'pop',loop:'pulse'})]),
 VD('v-arrival','New arrival reel',1080,1920,'#d9cfc1',()=>[V(I('ph-fashion',0,0,1080,1920),0,9,{loop:'kenburns'}),
  V(T('NEW',40,240,1000,260,'Anton',K),.2,8.8,{animIn:'slide-right'}),V(T('ARRIVAL',40,500,1000,200,'Anton',W,{strokeW:5,stroke:K}),.6,8.4,{animIn:'slide-left'}),
  V(T('OVERSIZED TEE · ₹799',190,1640,700,56,'Bebas Neue',W,{bg:{on:true,color:K,pad:20,r:8}}),2,7,{animIn:'wipe'})]),
 VD('v-countdown','Countdown reveal',1080,1920,'#121214',()=>[V(T('3',40,700,1000,500,'Anton',O),0,1,{animIn:'zoom-out'}),V(T('2',40,700,1000,500,'Anton',W),1,1,{animIn:'zoom-out'}),
  V(T('1',40,700,1000,500,'Anton',Y),2,1,{animIn:'zoom-out'}),V(R('circle',140,560,800,800,O,{grad:true,fill2:Y}),3,5,{animIn:'pop',loop:'pulse'}),V(T('WE ARE\nLIVE',140,800,800,160,'Anton',K),3.3,4.7,{animIn:'pop'})]),
 VD('v-festive','Festival greeting',1080,1920,'#1a0b2e',()=>[V(R('rect',0,0,1080,1920,'#1a0b2e',{grad:true,fill2:'#3d0f0f'}),0,8),
  ...[0,1,2,3,4,5].map(i=>V(R('star',80+i*170,300+(i%3)*120,60,60,Y),.2*i,8-.2*i,{animIn:'pop',loop:'flicker'})),
  V(T('Happy',40,800,1000,140,'Dancing Script',W),.8,7.2,{animIn:'blur'}),V(T('DIWALI',40,950,1000,240,'Cinzel',Y,{weight:700,glow:30,glowC:O}),1.3,6.7,{animIn:'zoom-in'}),
  V(T('From all of us at THE COOK',40,1300,1000,48,'Poppins','#f3d9b1'),2.5,5.5,{animIn:'fade'})]),
 VD('v-menu','Menu reel',1080,1920,'#1a120c',()=>[V(I('ph-food',90,200,900,900,{mask:'circle'}),0,10,{loop:'spin',animIn:'zoom-in'}),
  V(T('TODAY\'S SPECIAL',40,1180,1000,100,'Bebas Neue',Y,{ls:6}),.5,9.5,{animIn:'slide-up'}),
  ...[['Paneer Tikka · ₹220',1.5],['Chicken Biryani · ₹260',2.3],['Mango Lassi · ₹90',3.1]].map(([n,t],i)=>V(T(n,40,1330+i*100,1000,60,'Oswald',W,{weight:700}),t,10-t,{animIn:'slide-left'}))]),
 VD('v-shayari','Shayari lines',1080,1920,'#0c0a08',()=>[V(I('ph-city',0,0,1080,1920,{preset:'moody',op:.45}),0,12,{loop:'kenburns'}),
  ...['Kuch log khamosh rehkar','bhi bahut kuch','keh jaate hain'].map((l,i)=>V(T(l,60,760+i*130,960,80,'Playfair Display','#f3e5c8',{italic:true,weight:700}),.8+i*1.6,11.2-i*1.6,{animIn:'blur',animDur:1})),
  V(T('— Fikr-E-Tanha',40,1300,1000,50,'Caveat','#d4b273'),6,6,{animIn:'fade',animDur:1})]),
 VD('v-podcast','Podcast clip frame',1080,1920,'#121214',()=>[V(R('rect',0,0,1080,1920,'#121214'),0,15),V(R('rect',0,420,1080,1080,'#2a2a31'),0,15),
  V(T('Drop your video clip here (V1)',140,920,800,44,'Poppins','#777777'),0,15),V(T('THE COOK PODCAST',40,180,1000,90,'Bebas Neue',O,{ls:8}),0,15,{animIn:'fade'}),
  V(T('EP 07 · Starting from zero',40,290,1000,44,'Poppins',W),.4,14.6,{animIn:'fade'})]),
 VD('v-giveaway','Giveaway reel',1080,1920,O,()=>[V(R('rect',0,0,1080,1920,O,{grad:true,fill2:'#c2185b'}),0,9),
  V(T('GIVEAWAY',40,300,1000,220,'Anton',W),.2,8.8,{animIn:'drop'}),V(R('burst',290,640,500,500,Y),.8,8.2,{animIn:'spin',loop:'spin'}),V(T('WIN A\nNEW PHONE',320,800,440,70,'Anton',K),1.1,7.9,{animIn:'pop'}),
  V(T('1. Follow  2. Like  3. Tag 2 friends',40,1320,1000,52,'Poppins',W,{weight:600}),2.2,6.8,{animIn:'slide-up'})]),
 VD('v-opening','Opening soon',1080,1920,'#0f1a2e',()=>[V(R('rect',0,0,1080,1920,'#0f1a2e',{grad:true,fill2:'#25124a'}),0,9),
  V(T('OPENING',40,700,1000,200,'Anton',W,{glow:30,glowC:O}),.4,8.6,{animIn:'wipe',animDur:1}),V(T('SOON',40,920,1000,200,'Anton',Y),1.2,7.8,{animIn:'zoom-out'}),
  V(T('Vashi · Navi Mumbai',40,1220,1000,52,'Poppins',W),2.2,6.8,{animIn:'fade'})]),
 VD('v-kinetic','Kinetic text',1080,1920,'#121214',()=>['STOP','SCROLLING.','THIS IS','YOUR','SIGN'].map((w,i)=>V(T(w,40,820,1000,i===1?170:220,'Anton',i%2?O:W),i*.7,.7,{animIn:i%2?'zoom-out':'slide-up',animDur:.25})).concat([V(T('TO START\nCOOKING',40,700,1000,200,'Anton',Y,{lh:.95}),3.5,3,{animIn:'pop',loop:'shake'})])),
 VD('v-highlight','Sports highlight intro',1080,1920,'#0b0b0e',()=>[V(I('ph-athlete',0,0,1080,1920,{preset:'sport'}),0,8,{loop:'kenburns'}),
  V(R('slant',-100,1300,1300,300,O),.5,7.5,{animIn:'wipe'}),V(T('HIGHLIGHTS',40,1350,1000,170,'Anton',W),.8,7.2,{animIn:'slide-right'}),
  V(T('TIGERS 3 - 1 EAGLES',40,1600,1000,64,'Bebas Neue',Y,{ls:6}),1.6,6.4,{animIn:'fade'})]),
 VD('v-hiring','Hiring reel',1080,1920,'#121214',()=>[V(T('WE\'RE',40,560,1000,240,'Anton',W),.2,8.8,{animIn:'slide-up'}),V(T('HIRING',40,800,1000,240,'Anton',O),.6,8.4,{animIn:'slide-up'}),
  V(T('Sales executive · Navi Mumbai',40,1120,1000,56,'Poppins',W,{weight:600}),1.6,7.4,{animIn:'fade'}),V(T('DM US',340,1300,400,64,'Bebas Neue',K,{bg:{on:true,color:Y,pad:22,r:40}}),2.6,6.4,{animIn:'pop',loop:'pulse'})])
);
// Older video templates move into the Video category too
for(const t of TEMPLATES)if(t.cat==='Reels')t.cat='Video';
{const k=TEMPLATES.find(t=>t.id==='v-kinetic'),m=k.make;k.make=()=>({...m(),thumbT:4})}
