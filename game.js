const x=document.getElementById('c').getContext('2d');
const Y=[215,265,320],NAME=['HIGH','MIDDLE','LOW'],COL=['#ffb000','#38bdf8','#f472b6'];
const L=[{time:60,goal:5,lives:3,tell:.95,speed:620,open:1.1},
         {time:75,goal:5,lives:3,tell:.7,speed:700,open:.85,stam:14}];
let lv=0,g;
function reset(){g={mode:'ready',t:L[lv].time,score:0,me:0,foe:0,stam:L[lv].stam||0,st:'idle',c:1,line:1,tip:560,parry:-1,pt:0,lock:0,lunge:0,lamp:true,fan:true,sw:6,msg:'',mt:0,fl:'',ft:0}}
let ac,muted=false;
function snd(f,d,t='triangle',v=.14,ef=f){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),gn=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(ef!==f)o.frequency.exponentialRampToValueAtTime(ef,n+d);gn.gain.setValueAtTime(v,n);gn.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(gn);gn.connect(ac.destination);o.start(n);o.stop(n+d)}catch{}}
function say(m){g.msg=m;g.mt=1.4}
function idle(){g.st='idle';g.c=.6+Math.random()*.9;g.tip=560}
function end(won,why){g.mode=won?'won':'lost';g.why=why}
function check(){const l=L[lv];
 if(g.me>=l.goal){g.score+=Math.ceil(g.t)*10;end(true,'You reached '+l.goal+' touches')}
 else if(g.foe>=l.lives)end(false,'Your opponent landed '+l.lives+' hits')
 else if(l.stam&&g.stam<=0&&g.st!=='open')end(false,'Out of stamina')}
function spend(){if(L[lv].stam)g.stam--}
function press(k){
 k=k.length>1?k:k.toLowerCase();
 k={ArrowUp:'w',ArrowRight:'d',ArrowDown:'s'}[k]||k;
 if(k==='r'){reset();return}
 if(k==='p'){if(g.mode==='play')g.mode='paused';else if(g.mode==='paused')g.mode='play';return}
 if(k==='m'){muted=!muted;const mb=document.getElementById('mute');if(mb)mb.textContent=muted?'Sound: Off (M)':'Sound: On (M)';return}
 if(k==='Enter'){
  if(g.mode==='ready'){g.mode='play';idle()}
  else if(g.mode==='won'){lv=(lv+1)%2;reset()}
  else if(g.mode==='lost')reset();
  return}
 if(g.mode!=='play')return;
 if(lv&&k==='l'){g.lamp=true;say('Lamp on')}
 if(lv&&k==='f'){g.fan=true;say('Fog cleared')}
 const p='wds'.indexOf(k);
 if(k.length===1&&p>=0&&g.lock<=0&&!(L[lv].stam&&g.stam<=0)){g.parry=p;g.pt=.38;g.lock=.5;spend()}
 if(k===' '&&g.lock<=0){g.lunge=.25;g.lock=.5;spend();
  if(g.st==='open'){const b=Math.round(g.c*100);g.me++;g.score+=100+b;g.fl='34,197,94';g.ft=.22;snd(520,.12,'sine',.14,880);say('Touch! +'+(100+b));idle()}
  else{g.foe++;g.fl='239,68,68';g.ft=.22;snd(180,.18,'sawtooth',.14,90);say('No opening. Counter-hit!');idle()}
  check()}
}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function update(d){
 if(g.mode!=='play')return;
 g.t-=d;g.mt-=d;g.lock-=d;g.pt-=d;g.lunge-=d;g.c-=d;g.ft-=d;
 if(g.pt<=0)g.parry=-1;
 if(g.t<=0){g.t=0;end(false,'Time ran out');return}
 if(lv){g.sw-=d;if(g.sw<=0){g.sw=6+Math.random()*4;
  if(Math.random()<.5&&g.lamp){g.lamp=false;say('Lamp out! Press L')}else{g.fan=false;say('Fog rolling in! Press F')}}}
 if(g.st==='idle'&&g.c<=0){g.st='tell';g.line=Math.random()*3|0;g.c=L[lv].tell}
 else if(g.st==='tell'&&g.c<=0)g.st='thrust';
 else if(g.st==='thrust'){
  g.tip-=L[lv].speed*d;
  const tip={x:g.tip,y:Y[g.line]-4,w:14,h:8};
  if(g.parry===g.line&&hit(tip,{x:275,y:Y[g.parry]-20,w:65,h:40})){g.st='open';g.c=L[lv].open;g.tip=470;g.score+=25;g.lock=0;snd(1200,.08,'triangle',.14,650);say('Blocked. Lunge now!')}
  else if(hit(tip,{x:180,y:170,w:80,h:200})){g.foe++;g.fl='239,68,68';g.ft=.22;snd(180,.18,'sawtooth',.14,90);say('Hit! That was '+NAME[g.line].toLowerCase());idle();check()}
 }else if(g.st==='open'&&g.c<=0){say('Opening closed');idle();check()}
 if(L[lv].stam&&g.stam<=0&&g.st==='idle')check();
}
function line(a,b,c,d,col,w){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
function text(s,a,b,n,col='#fff',al='center'){x.fillStyle=col;x.font='700 '+n+'px "Barlow Condensed",sans-serif';x.textAlign=al;x.fillText(s,a,b)}
function fencer(px,dir,handX,handY,tipX,tipY){
 line(px,310,px-35*dir,385,'#f8fafc',16);line(px,310,px+35*dir,345,'#f8fafc',16);line(px+35*dir,345,px+40*dir,385,'#f8fafc',14);
 line(px,310,px+5*dir,235,'#f8fafc',34);line(px+5*dir,240,handX,handY,'#cbd5e1',11);
 x.fillStyle='#f8fafc';x.beginPath();x.arc(px+8*dir,198,24,0,7);x.fill();
 for(let i=-10;i<=10;i+=7)line(px+14*dir,198+i,px+29*dir,198+i,'#334155',2);
 line(handX,handY,tipX,tipY,'#e2e8f0',4);x.fillStyle='#94a3b8';x.beginPath();x.arc(handX,handY,9,0,7);x.fill()}
function draw(){
 x.fillStyle=g.lamp?'#1f3a5f':'#050a12';x.fillRect(0,0,800,450);
 x.fillStyle='#8b98a8';x.fillRect(0,388,800,22);
 for(let i=100;i<800;i+=100)line(i,388,i,410,'#475569',3);
 const atk=g.st==='tell'||g.st==='thrust',y=atk?Y[g.line]:265;
 const lunge=g.lunge>0,py=g.parry>=0?Y[g.parry]:265;
 fencer(lunge?290:220,1,lunge?390:295,py,lunge?520:350,lunge?255:py-(g.parry>=0?35:5));
 const tip=g.st==='thrust'?g.tip:g.st==='open'?500:470;
 fencer(610,-1,tip+85,g.st==='open'?345:y,tip,g.st==='open'?375:y);
 if(!g.fan){x.fillStyle='rgba(203,213,225,.93)';x.fillRect(330,240,340,150)}
 if(g.st==='tell'&&g.lamp&&(g.fan||g.line===0)){x.fillStyle=COL[g.line];x.beginPath();x.arc(470,y,13,0,7);x.fill();text(NAME[g.line],470,y-20,26,COL[g.line])}
 if(g.parry>=0){x.strokeStyle=COL[g.parry];x.lineWidth=3;x.strokeRect(275,Y[g.parry]-20,65,40)}
 const l=L[lv];
 text('Level '+(lv+1),16,32,26,'#fff','left');text('Time '+Math.ceil(g.t),400,32,30);text('Score '+g.score,784,32,26,'#fff','right');
 for(let i=0;i<l.goal;i++){x.fillStyle=i<g.me?'#22c55e':'#64748b';x.fillRect(16+i*26,46,20,12)}
 for(let i=0;i<l.lives;i++){x.fillStyle=i<g.foe?'#ef4444':'#64748b';x.fillRect(764-i*26,46,20,12)}
 if(l.stam){text('Stamina '+g.stam+'/'+l.stam,400,62,22,g.stam<4?'#ef4444':'#fff');text('Lamp '+(g.lamp?'on':'OFF')+'   Fan '+(g.fan?'on':'OFF'),400,436,22)}
 if(g.mode==='play'){
  if(g.mt>0)text(g.msg,400,105,34);
  if(!lv&&g.me<2)text(g.st==='open'?'Press Space to lunge':g.st==='tell'?'Parry '+NAME[g.line].toLowerCase()+' with '+'WDS'[g.line]+' as the blade comes':'Watch the blade',400,436,24);
 }else if(g.mode==='paused'){
  x.fillStyle='rgba(5,10,18,.85)';x.fillRect(0,80,800,290);
  text('Paused',400,220,54);
  text('Press P to resume',400,280,26,'#ffb000');
 }else{
  x.fillStyle='rgba(5,10,18,.85)';x.fillRect(0,80,800,290);
  const r=g.mode==='ready';
  text(r?(lv?'Level 2: the dim salle':'Level 1: learn the parry'):g.mode==='won'?(lv?'Bout won. Both levels cleared':'Level 1 won'):'Bout lost',400,145,46);
  const rows=r?(lv?['Faster attacks. 14 stamina: each parry or lunge costs 1.','Press L if the lamp goes out, F if fog rolls in (free).','Score 5 touches before taking 3 hits.']
   :['Parry the marked line: W high, D middle, S low.','Time it as the thrust arrives, then press Space to lunge.','Score 5 touches before taking 3 hits.']):[g.why,'Score '+g.score];
  rows.forEach((s,i)=>text(s,400,200+i*36,26));
  text('Press Enter or tap Start / Next',400,340,26,'#ffb000')}
 if(g.ft>0){x.fillStyle='rgba('+g.fl+','+(g.ft/.22*.4)+')';x.fillRect(0,0,800,450)}
}
addEventListener('keydown',e=>{if(e.repeat)return;if([' ','Enter','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))e.preventDefault();press(e.key)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&g.mode==='play')g.mode='paused'});
document.querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();press(b.dataset.k)};b.onclick=e=>{if(!e.detail)press(b.dataset.k)}});
let last=0;
function loop(t){const d=Math.min((t-last)/1000,.05);last=t;update(d);draw();requestAnimationFrame(loop)}
reset();requestAnimationFrame(loop);
