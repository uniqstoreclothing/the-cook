// THE COOK template generator: 24 layouts x 9 colour themes = 216 photo templates
import {TEMPLATES,T,R,I} from './templates.js';
const PAL=[
 {n:'Legends',bg:'#0a2a6b',bg2:'#04143a',a:'#ffd200',b:'#3fa9f5',t:'#ffffff',m:'#b8c7ee',ph:'sport'},
 {n:'Flame',bg:'#121214',bg2:'#2a0f06',a:'#ff5a1f',b:'#ffd23f',t:'#ffffff',m:'#a9a7ad',ph:'cine'},
 {n:'Teal gold',bg:'#0b3134',bg2:'#04181a',a:'#f2c14e',b:'#3dd6c6',t:'#ffffff',m:'#a6c9c6',ph:'moody'},
 {n:'Royal',bg:'#f4f6ff',bg2:'#dce4ff',a:'#0a4bff',b:'#0b1530',t:'#0b1530',m:'#4a5580',ph:'vivid',light:1},
 {n:'Neon',bg:'#0d0221',bg2:'#26084d',a:'#f72585',b:'#4cc9f0',t:'#ffffff',m:'#b9a8d9',ph:'punch'},
 {n:'Pitch',bg:'#0b2e1a',bg2:'#03120a',a:'#c6ff3d',b:'#ffffff',t:'#ffffff',m:'#a8c9b3',ph:'sport'},
 {n:'Cream',bg:'#f3efe8',bg2:'#e3dccf',a:'#d1462f',b:'#141414',t:'#141414',m:'#6b645a',ph:'vint',light:1},
 {n:'Crimson',bg:'#1a0507',bg2:'#3d0a10',a:'#e63946',b:'#ffd23f',t:'#ffffff',m:'#d9b3b6',ph:'noir'},
 {n:'Mono',bg:'#ffffff',bg2:'#ececec',a:'#141414',b:'#ff5a1f',t:'#141414',m:'#666666',ph:'bw',light:1}];
const pick=(arr,k)=>arr[k%arr.length];
const serif={italic:true,weight:700},fade=(p,y,h,W=1080)=>R('rect',0,y,W,h,'rgba(0,0,0,0)',{grad:true,fill2:p.bg2,gang:180,name:'Fade'});
const sh={on:true,color:'#000000aa',blur:24,x:0,y:8};
const SPORT=['ph-athlete'],PROD=['ph-phone','ph-fashion'],ANY=['ph-athlete','ph-city','ph-sunset','ph-abstract','ph-fashion','ph-phone','ph-food'];
const F=[
 ['title','Title card','Sports',1080,1350,(p,k)=>{const c=pick([['MATCHDAY','the','HIGH-FIVES','for everyone.'],['WEEKEND DROP','the','NEW SEASON','is here.'],['TONIGHT','one more','SHOWDOWN','let\'s go.'],['TRAINING','the','WARM-UPS','or is it dance class?'],['FINAL WHISTLE','and the','CELEBRATIONS','never stop.'],['ACADEMY','the','PEP TALKS','that hit different.']],k);
  return[I(pick(SPORT.concat(['ph-city']),k),0,0,1080,1350,{preset:p.ph}),fade(p,560,790),R('rect',70,930,60,8,p.a),T(c[0],150,912,800,36,'Oswald',p.a,{align:'left',weight:700,ls:8}),
   T(c[1],70,975,900,90,'Playfair Display','#ffffff',{align:'left',...serif}),T(c[2],70,1060,960,150,'Anton','#ffffff',{align:'left'}),T(c[3],70,1215,900,64,'Playfair Display',p.a,{align:'left',...serif})]}],
 ['hook','Hook text','Social',1080,1350,(p,k)=>{const c=pick([['FOOTBALL,','but make it','CUTE.'],['MONDAY,','but make it','DRIP.'],['DINNER,','but make it','DESI.'],['A SALE,','but make it','INSANE.'],['CARDIO,','but make it','FOOTBALL.'],['SHAYARI,','but make it','DEEP.']],k);
  return[I(pick(ANY,k),0,0,1080,1350,{preset:p.ph,adj:{exp:-25}}),R('rect',0,0,1080,1350,p.bg2,{op:.45}),T(c[0],60,430,960,170,'Anton','#ffffff'),T(c[1],60,620,960,90,'Playfair Display','#ffffff',serif),T(c[2],60,720,960,230,'Anton',p.a,{shadow:sh})]}],
 ['fixture','Fixture card','Sports',1080,1350,(p,k)=>{const t=pick([['TIGERS','EAGLES'],['STRIKERS','TITANS'],['BLUE FC','RED FC'],['WARRIORS','KINGS'],['ROCKETS','PANTHERS'],['LIONS','WOLVES']],k);
  return[R('slant',-80,0,700,1350,p.a,{op:.07}),T('NEXT MATCH',40,110,1000,64,'Bebas Neue',p.a,{ls:12}),R('circle',100,360,320,320,p.a),T(t[0],100,470,320,62,'Anton',p.light?'#ffffff':p.bg),
   R('circle',660,360,320,320,p.b),T(t[1],660,470,320,62,'Anton',p.light?'#ffffff':p.bg),T('vs',440,440,200,120,'Playfair Display',p.t,serif),
   T(pick(['SATURDAY · 21 DEC','SUNDAY · 22 DEC','FRIDAY · 27 DEC'],k),40,820,1000,72,'Oswald',p.t,{weight:700,ls:4}),T('KICK OFF 5:30 PM',40,910,1000,52,'Oswald',p.a,{weight:700}),T('Vashi Sports Ground',40,990,1000,38,'Poppins',p.m),
   R('pill',340,1140,400,90,p.a),T('BE THERE',340,1160,400,50,'Bebas Neue',p.light?'#ffffff':p.bg)]}],
 ['result','Match result','Sports',1080,1350,(p,k)=>{const sc=pick(['3 - 1','2 - 2','4 - 0','1 - 0','5 - 3','2 - 1'],k);
  return[I('ph-athlete',0,0,1080,1350,{preset:'noir',adj:{vig:70}}),R('rect',0,0,1080,1350,p.bg2,{op:.35}),T('full time',40,130,1000,80,'Playfair Display',p.a,serif),
   T(sc,40,300,1000,320,'Anton','#ffffff',{shadow:sh}),T('TIGERS          EAGLES',40,660,1000,60,'Oswald','#ffffff',{weight:700}),R('line',390,770,300,6,p.a),T('What a game from our little legends.',40,820,1000,42,'Poppins','#dddddd')]}],
 ['reveal','Team reveal','Sports',1080,1350,(p,k)=>{const n=pick(['THUNDER','STRIKERS','TITANS','ROCKETS','PANTHERS','WARRIORS','FALCONS','KINGS'],k);
  return[R('circle',140,120,800,800,p.a,{op:.12}),R('hex',340,230,400,440,p.a),T(n[0],340,330,400,230,'Anton',p.light?'#ffffff':p.bg),
   T('meet the',40,760,1000,80,'Playfair Display',p.t,serif),T(n,40,850,1000,180,'Anton',p.t),T('play. learn. grow.',40,1100,1000,50,'Playfair Display',p.a,serif)]}],
 ['spotlight','Player spotlight','Sports',1080,1350,(p,k)=>{const nm=pick(['AARAV','ZAID','KABIR','ROHAN','YUSUF','IMRAN'],k);
  return[I('ph-athlete',420,0,660,1350,{preset:p.ph}),R('rect',0,0,520,1350,p.bg),fade(p,0,1350,520),T('player in focus',50,150,460,56,'Playfair Display',p.a,{...serif,align:'left'}),
   T(nm,50,230,460,170,'Anton',p.t,{align:'left'}),...[['GOALS','12'],['ASSISTS','7'],['MATCHES','9']].flatMap(([l,v],i)=>[T(v,50,560+i*200,200,120,'Anton',p.a,{align:'left'}),T(l,220,600+i*200,280,40,'Oswald',p.m,{align:'left',weight:700,ls:4})])]}],
 ['countdown','Countdown','Social',1080,1350,(p,k)=>{const d=pick(['2','3','5','7','1','10'],k);
  return[R('circle',190,230,700,700,p.a,{op:.15}),R('ring',150,190,780,780,'none',{strokeW:6,stroke:p.a}),T(d,190,310,700,480,'Anton',p.a),T(d==='1'?'DAY TO GO':'DAYS TO GO',40,1000,1000,110,'Anton',p.t),T('something big is cooking',40,1140,1000,54,'Playfair Display',p.m,serif)]}],
 ['threat','Hype meter','Sports',1080,1350,(p,k)=>{const lv=pick(['LEGENDARY','UNSTOPPABLE','MAXIMUM','OFF THE CHARTS'],k);
  return[I('ph-athlete',0,0,1080,1350,{preset:p.ph,adj:{exp:-30}}),R('rect',0,0,1080,1350,p.bg2,{op:.5}),T('THREAT LEVEL',40,700,1000,60,'Oswald','#ffffff',{weight:700,ls:14}),
   ...[0,1,2,3,4].map(i=>R('rect',190+i*145,800,125,60,i<4?p.a:'#ffffff',{radius:8,op:i<4?1:.25})),T(lv,40,920,1000,150,'Anton',p.a,{glow:30,glowC:p.a}),R('bolt',870,120,150,240,p.a)]}],
 ['sale','Sale burst','Business',1080,1080,(p,k)=>{const o=pick(['50%','30%','70%','40%','BUY 1 GET 1','₹499'],k);
  return[R('burst',600,80,430,430,p.a,{rot:8}),T(o.length>4?o:'UP TO\n'+o+'\nOFF',640,180,350,o.length>4?60:70,'Anton',p.light?'#ffffff':p.bg,{rot:8}),
   T(pick(['MEGA','FLASH','SEASON','FESTIVE','END OF','WEEKEND'],k),60,330,900,200,'Anton',p.t,{align:'left'}),T('SALE',60,540,900,260,'Anton',p.a,{align:'left'}),T('This weekend only · All stores',60,880,900,40,'Poppins',p.m,{align:'left',weight:600})]}],
 ['product','Product card','Business',1080,1350,(p,k)=>[I(pick(PROD,k),0,0,1080,1350,{preset:p.ph}),fade(p,700,650),
   T(pick(['NEW ARRIVAL','JUST LANDED','BESTSELLER','LIMITED DROP'],k),60,960,800,44,'Oswald',p.a,{align:'left',weight:700,ls:8}),T(pick(['Oversized Tee','Pro Max 5G','Cargo Pants','Smart Watch'],k),60,1020,900,100,'Anton','#ffffff',{align:'left'}),
   T(pick(['₹799','₹1,999/mo','₹1,299','₹2,499'],k),60,1150,500,90,'Anton',p.a,{align:'left'}),R('pill',720,1170,300,80,p.a),T('SHOP NOW',720,1186,300,44,'Bebas Neue',p.light?'#ffffff':p.bg)]],
 ['quote','Quote','Quotes',1080,1350,(p,k)=>{const q=pick(['Small steps.\nBig legends.','Cook in silence.\nLet results talk.','Every pro was\nonce a beginner.','Dil se khelo,\njeet apne aap aayegi.','Hustle quietly.\nShine loudly.','Kuch sapne\nneend mein nahi aate.'],k);
  return[T('“',60,120,300,300,'Playfair Display',p.a,{align:'left',...serif}),T(q,90,450,900,96,'Playfair Display',p.t,{align:'left',...serif,lh:1.2}),R('squiggle',90,880,220,30,'none',{strokeW:6,stroke:p.a}),T('@thecook',90,940,600,40,'Inter',p.m,{align:'left'})]}],
 ['announce','Announcement','Social',1080,1080,(p,k)=>[R('rect',0,0,1080,1080,p.a,{op:p.light?.08:.1}),T('big',40,170,1000,110,'Playfair Display',p.t,serif),T(pick(['NEWS','REVEAL','UPDATE','DROP'],k),40,280,1000,300,'Anton',p.a),
   T(pick(['Coming this Friday','Stay tuned','Out now','Link in bio'],k),40,640,1000,56,'Poppins',p.t,{weight:600}),R('curvearrow',780,760,200,180,'none',{strokeW:10,stroke:p.a})]],
 ['invite','Event invite','Events',1080,1350,(p,k)=>{const e=pick(['OPENING CEREMONY','SPORTS DAY','PRIZE NIGHT','TRIAL DAY','GRAND LAUNCH','FAMILY FUN DAY'],k);
  return[R('rect',60,60,960,1230,'none',{strokeW:3,stroke:p.a}),T('you\'re invited to',40,190,1000,70,'Playfair Display',p.a,serif),T(e,80,290,920,130,'Anton',p.t,{lh:1}),
   ...[['DATE','Sunday, 22 December'],['TIME','4:00 PM onwards'],['VENUE','Vashi, Navi Mumbai']].flatMap(([l,v],i)=>[T(l,140,720+i*130,240,34,'Oswald',p.a,{align:'left',weight:700,ls:6}),T(v,380,712+i*130,600,46,'Poppins',p.t,{align:'left',weight:600})])]}],
 ['milestone','Milestone','Social',1080,1350,(p,k)=>{const n=pick(['10K','1K','500','100','5K','50K'],k);
  return[R('circle',190,190,700,700,p.a,{grad:true,fill2:p.b}),T(n,190,390,700,260,'Anton',p.light?'#ffffff':p.bg),T('thank you',40,960,1000,110,'Playfair Display',p.t,serif),T('for being part of the journey',40,1110,1000,44,'Poppins',p.m)]}],
 ['list','Tips list','Social',1080,1350,(p,k)=>{const L=pick([['Warm up properly','Hydrate often','Listen to the coach','Have fun'],['Shoot vertical','Cut on the beat','Add captions','Hook in 2 seconds'],['Fresh fabrics','Fair prices','Easy exchange','Free delivery']],k);
  return[T(pick(['tips for','why choose','before you'],k),60,120,960,80,'Playfair Display',p.a,{...serif,align:'left'}),T(pick(['YOUNG PLAYERS','BETTER REELS','OUR STORE'],k),60,200,960,140,'Anton',p.t,{align:'left'}),
   ...L.flatMap((l,i)=>[R('circle',60,480+i*170,50,50,p.a),T(l,140,478+i*170,880,58,'Poppins',p.t,{align:'left',weight:600})])]}],
 ['polaroid','Polaroid memory','Social',1080,1350,(p,k)=>[R('rect',170,150,740,880,'#ffffff',{rot:-4,shadow:sh}),I(pick(ANY,k+2),210,190,660,660,{rot:-4,preset:p.ph}),
   T(pick(['best day ever','this one.','core memory','never forget'],k),200,900,680,72,'Caveat','#222222',{rot:-4}),T(pick(['MOMENTS','MEMORIES','THROWBACK','FLASHBACK'],k),40,1140,1000,110,'Anton',p.t)]],
 ['collage','Photo collage','Social',1080,1350,(p,k)=>[I(pick(ANY,k),40,40,1000,640,{radius:20,preset:p.ph}),I(pick(ANY,k+1),40,700,490,420,{radius:20,preset:p.ph}),I(pick(ANY,k+3),550,700,490,420,{radius:20,preset:p.ph}),
   T(pick(['WEEKEND RECAP','THE HIGHLIGHTS','BEHIND THE SCENES','A DAY WITH US'],k),40,1160,1000,110,'Anton',p.t)]],
 ['annotate','Annotated photo','Social',1080,1350,(p,k)=>[I(pick(['ph-athlete','ph-fashion','ph-phone'],k),0,0,1080,1350,{preset:p.ph}),R('scribble',380,330,360,380,'none',{strokeW:9,stroke:p.a}),
   R('curvearrow',640,760,260,220,'none',{strokeW:9,stroke:p.a,rot:180}),T(pick(['this one.','the GOAT.','pure drip.','main character.'],k),560,1010,500,90,'Playfair Display',p.a,serif),
   T(pick(['wait for','spot the','meet the','guess who'],k),40,120,1000,70,'Playfair Display','#ffffff',serif),T(pick(['THE LAST ONE','LEGEND','STAR','BOSS'],k),40,200,1000,120,'Anton','#ffffff',{shadow:sh})]],
 ['festival','Festival greeting','Festive',1080,1350,(p,k)=>{const f=pick([['Happy','DIWALI'],['Eid','MUBARAK'],['Merry','CHRISTMAS'],['Happy','NEW YEAR'],['Happy','HOLI'],['Happy','INDEPENDENCE DAY'],['Ganpati','BAPPA MORYA'],['Happy','NAVRATRI'],['Happy','RAKSHA BANDHAN']],k);
  return[...[0,1,2,3,4,5].map(i=>R('star',80+i*170,150+(i%2)*90,50,50,p.a,{op:.8})),R('circle',290,330,500,500,p.a,{op:.15}),T(f[0],40,620,1000,120,'Dancing Script',p.t),
   T(f[1],40,760,1000,f[1].length>10?110:170,'Cinzel',p.a,{weight:700,glow:p.light?0:24,glowC:p.a}),T('Warm wishes from all of us at THE COOK',40,1090,1000,40,'Poppins',p.m)]}],
 ['admission','Admissions open','Business',1080,1350,(p,k)=>[R('circle',560,-140,720,720,p.a),I('ph-athlete',620,40,420,500,{mask:'circle'}),
   T(pick(['ADMISSIONS\nOPEN','WE\'RE\nHIRING','TRIALS\nOPEN','BATCH\nSTARTING'],k),60,650,960,150,'Anton',p.t,{align:'left',lh:.95}),T(pick(['Football coaching for ages 6 to 16','Sales executive · Navi Mumbai','Under-12 and Under-14 squads','New weekend batch from January'],k),60,980,900,44,'Poppins',p.m,{align:'left'}),
   T('DM US TO JOIN',60,1120,500,46,'Montserrat',p.light?'#ffffff':p.bg,{align:'left',weight:900,bg:{on:true,color:p.a,pad:24,r:40}})]],
 ['schedule','Weekly schedule','Events',1080,1350,(p,k)=>[T('this week',60,100,960,70,'Playfair Display',p.a,{...serif,align:'left'}),T('SCHEDULE',60,170,960,150,'Anton',p.t,{align:'left'}),
   ...[['MON','6:00 PM','Skills'],['WED','6:00 PM','Fitness'],['FRI','5:30 PM','Match practice'],['SUN','8:00 AM','Friendly match']].flatMap(([d,t,a],i)=>[R('rect',60,420+i*200,960,170,p.a,{op:i%2?.08:.16,radius:20}),T(d,100,465+i*200,180,72,'Anton',p.a,{align:'left'}),T(a,300,455+i*200,700,54,'Poppins',p.t,{align:'left',weight:700}),T(t,300,520+i*200,700,38,'Poppins',p.m,{align:'left'})])]],
 ['table','Points table','Sports',1080,1350,(p,k)=>[T('POINTS TABLE',60,90,960,120,'Anton',p.t,{align:'left'}),T('after week '+(k%4+2),60,220,960,56,'Playfair Display',p.a,{...serif,align:'left'}),
   ...['THUNDER','STRIKERS','TITANS','ROCKETS','PANTHERS','FALCONS'].flatMap((n,i)=>[R('rect',60,330+i*150,960,130,i===0?p.a:p.t,{op:i===0?1:.06,radius:16}),T(n,100,365+i*150,600,60,'Bebas Neue',i===0?(p.light?'#ffffff':p.bg):p.t,{align:'left'}),T(String(15-i*2)+' pts',700,365+i*150,280,60,'Bebas Neue',i===0?(p.light?'#ffffff':p.bg):p.a,{align:'right'})])]],
 ['teaser','Coming soon','Social',1080,1350,(p,k)=>[I(pick(['ph-athlete','ph-phone','ph-fashion'],k),0,0,1080,1350,{preset:'noir',adj:{exp:-70}}),R('rect',0,0,1080,1350,p.bg2,{op:.4}),T('?',40,260,1000,520,'Anton',p.a,{op:.9,glow:40,glowC:p.a}),
   T('something new is',40,880,1000,70,'Playfair Display','#ffffff',serif),T('COMING SOON',40,960,1000,150,'Anton','#ffffff')]],
 ['menu','Price list','Business',1080,1350,(p,k)=>{const items=pick([[['Paneer Tikka','₹220'],['Chicken Biryani','₹260'],['Butter Naan','₹40'],['Mango Lassi','₹90']],[['Haircut','₹250'],['Beard trim','₹150'],['Hair spa','₹600'],['Combo','₹350']],[['Monthly pass','₹1,500'],['Quarterly','₹4,000'],['Half-yearly','₹7,500'],['Yearly','₹13,000']]],k);
  return[I('ph-food',480,-80,720,720,{mask:'circle'}),T(pick(['today\'s','our','membership'],k),60,120,520,80,'Playfair Display',p.a,{...serif,align:'left'}),T(pick(['MENU','PRICES','PLANS'],k),60,200,520,170,'Anton',p.t,{align:'left'}),
   ...items.flatMap(([n,v],i)=>[T(n,60,760+i*130,640,58,'Oswald',p.t,{align:'left',weight:700}),T(v,700,760+i*130,320,58,'Oswald',p.a,{align:'right',weight:700}),R('line',60,850+i*130,960,2,p.t,{op:.15})])]}],
 ['story-hook','Story hook','Story',1080,1920,(p,k)=>[I(pick(ANY,k),0,0,1080,1920,{preset:p.ph}),R('rect',0,0,1080,1920,p.bg2,{op:.35}),T(pick(['wait for','don\'t skip','watch till','you won\'t believe'],k),60,700,960,100,'Playfair Display','#ffffff',serif),
   T(pick(['THE LAST ONE','THIS','THE END','WHAT HAPPENED'],k),60,810,960,200,'Anton',p.a,{shadow:sh}),R('pill',340,1600,400,100,p.a),T('TAP →',340,1622,400,56,'Bebas Neue',p.light?'#ffffff':p.bg)]]
];
for(const[fid,fname,cat,w,h,fn]of F)PAL.forEach((p,k)=>TEMPLATES.push({id:`g-${fid}-${k}`,name:`${fname} · ${p.n}`,cat,make:()=>{const objs=fn(p,k);return{w,h,bg:p.bg,bgGrad:true,bg2:p.bg2,objects:objs}}}));
