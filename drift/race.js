'use strict';
const $=s=>document.querySelector(s);
const canvas=$('canvas'), c=canvas.getContext('2d',{alpha:false});
const sky=document.createElement('canvas'), bg=sky.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const {sin,cos,PI}=Math;
let W,H,road,horizon,playerY,dpr,seed;
function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
function poly(fill,points,ctx=c) {
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fill();
}
function box(fill,x,y,w,h,ctx=c){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
function gradient(ctx,y1,y2,...colors){
  const g=ctx.createLinearGradient(0,y1,0,y2);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function glow(x,y,r,color,ctx=c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  box(g,x-r,y-r,r*2,r*2,ctx);
}
function background(){
  seed=885;
  const mid=W*.5,r=Math.min(H*.144,W*.24),cy=horizon-r*.94;
  box(gradient(bg,0,horizon,'#150f45','#672380','#c6468a','#ff806f','#ffcd74'),0,0,W,H,bg);
  for(let i=0;i<W*H/3900;i++){
    const y=random()*horizon*.83;
    box(i%3?'#fff5cb9c':'#ffffff55',random()*W,y,random()*1.8+.4,1,bg)
  }
  glow(mid,cy,3*r,'#ffbd5890',bg);
  bg.save();bg.beginPath();bg.arc(mid,cy,r,0,2*PI);bg.clip();
  const sun=gradient(bg,cy-r,cy+r,'#fffee7','#ffdf58','#ff7149','#ff2562');
  box(sun,mid-r,cy-r,2*r,r*.88,bg);
  for(let i=0;i<10;i++)box(sun,mid-r,cy+r*(i*.116-.12),2*r,r*(.103-i*.009),bg);
  bg.restore();
  for(let i=0;i<30;i++){
    const x=random()*W,y=H*(.18+random()*.21),w=r*(random()*1.7+.1);
    poly('#ffb99042',[x,y,x+w,y,x+w*.72,y-r*.025,x+w*.45,y-r*.018],bg)
  }
  for(let layer=0;layer<3;layer++){
    let x=-r;
    while(x<W){
      const w=r*(.26+random()*.94),p=x+w*.45;
      const peak=horizon-(.17+random()*.93)*r*(1.35-layer*.25)*clamp(Math.abs(p-mid)/r*.58,.14,1);
      poly(['#b94279','#743278','#462564'][layer],[x-w*.4,horizon,p,peak,x+w*1.4,horizon],bg);
      poly(['#ed736d','#a63c77','#733473'][layer],[p,peak,p+(p<mid?1:-1)*w*.91,horizon,p+w*.18,peak+(horizon-peak)*.6],bg);
      x+=w*.74;
    }
  }
  for(let i=0;i<W/r*12;i++){
    const x=random()*W,w=(random()*.12+.035)*r,h=(.08+random()*.4)*r*clamp(Math.abs(x-mid)/r*.82,.1,1);
    box('#302053',x,horizon-h,w,h,bg);
    if(i%4===0)box('#302053',x+w/2,horizon-h,1,-h*.24,bg);
    for(let j=3;j<h;j+=4)box(j%3?'#ff8f7455':'#ff8f74',x+1,horizon-h+j,w*.4,1,bg)
  }
  box(gradient(bg,horizon,H,'#d14b8a','#562875','#191536','#0c0925'),0,horizon,W,H,bg);
  for(let i=0;i<600;i++){
    let y=random()**2*.42*H;
    box('#ff93992b',random()*W,horizon+y,r*random(),Math.max(1,y*.013),bg)
  }
}
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,2,Math.sqrt(3100000/(W*H)));
  sky.width=canvas.width=Math.round(W*dpr);sky.height=canvas.height=Math.round(H*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);bg.setTransform(dpr,0,0,dpr,0,0);
  road=Math.min(W*.487,H*.77);horizon=H*.41;playerY=H*(W<620?.75:.78);
  const savedSeed=seed;
  background();
  seed=savedSeed
}
window.addEventListener('resize',resize);resize();

let mode='ready',time=0,distance,speed,x,dx,bank,boost,damage,lives,points,chain,gates,objects,stars,bonusTime;
let barrierOrder;
let best=0,keyL=false,keyR=false,pointer=null,target=0,synth;
try{best=Number(localStorage.getItem('slipstream-best'))||0}catch{}
function reset(){
  distance=0;speed=36;x=dx=bank=boost=damage=points=gates=chain=bonusTime=0;
  lives=3;stars=[];objects=[];mode='ready';seed=912;
  for(let i=0;i<12;i++)spawn(i);
  $('#pause').hidden=$('#dialog').hidden=true;$('#hint').hidden=false;
  $('#bonus').textContent=''; hud()
}
function spawn(i){
  const lanes=[-.55,0,.55];
  let lane=[0,1,1,2,2,0,0,1,1,2][i]??Math.floor(random()*3);
  const gate=i<2||i%2===1;
  // Each triple of barriers covers all lanes, so a parked ship can't survive.
  if(i>=10 && !gate){
    if((i-10)%6===0){
      const a=Math.floor(random()*3),b=(a+1+Math.floor(random()*2))%3;
      barrierOrder=[a,b,3-a-b];
    }
    lane=barrierOrder[((i-10)%6)/2];
  }
  objects.push({i,lane,gate,x:lanes[lane],z:32+i*44,done:false})
}
function hud(){
  $('#score').textContent=String(Math.floor(points)).padStart(6,'0');
  $('#best').textContent=Math.max(best,Math.floor(points));
  $('#speed').textContent=mode==='ready'?0:Math.floor(speed*3.6);
  $('#tach i').style.width=mode==='ready'?0:100*speed/83+'%';
  $('#chain').textContent=gates+(gates===1?' gate':' gates')+(chain>1?'  ×'+chain:'');
  $('#hull').setAttribute('aria-label',lives+' shields');
  document.querySelectorAll('#hull i').forEach((e,i)=>e.classList.toggle('empty',i>=lives));
}
function tone(freq,end,length,type='sine'){
  if(!synth)return;
  const osc=synth.createOscillator(),gain=synth.createGain(),t=synth.currentTime;
  osc.type=type;osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+length);
  gain.gain.value=.07;gain.gain.exponentialRampToValueAtTime(.001,t+length);
  osc.connect(gain).connect(synth.destination);osc.start();osc.stop(t+length)
}
function start(){
  if(mode==='over')reset();
  if(!synth && window.AudioContext)try{synth=new AudioContext()}catch{}
  if(synth?.state==='suspended')synth.resume();
  mode='racing';$('#hint').hidden=$('#dialog').hidden=true;$('#pause').hidden=false;
  tone(100,380,.38)
}
function stop(dead){
  if(mode!=='racing')return;
  mode=dead?'over':'paused';keyL=keyR=false;pointer=null;
  $('#pause').hidden=true;$('#dialog').hidden=false;
  $('#bonus').style.opacity=0;
  $('#title').textContent=dead?'Run over':'Paused';
  $('#label').textContent=dead?(points>=best?'New best':'Shields depleted'):'Slipstream';
  $('#stats').textContent=Math.floor(points)+' points  •  '+Math.floor(distance)+' m  •  '+gates+(gates===1?' gate':' gates');
  $('#resume').textContent=dead?'Race again':'Resume';
  best=Math.max(best,Math.floor(points));
  try{localStorage.setItem('slipstream-best',String(best))}catch{}
}
$('#pause').onclick=()=>stop(false);
window.addEventListener('pagehide',()=>stop(false));
$('#resume').onclick=start;
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),l=k==='arrowleft'||k==='a',r=k==='arrowright'||k==='d';
  if(l||r||['p',' ','enter'].includes(k))e.preventDefault();
  else return;
  if(e.repeat)return;
  if(l||r){
    if(mode==='ready')start();
    if(l)keyL=true;else keyR=true;
    pointer=null;
  }else if(mode==='racing')stop(false);
  else if(k!=='p'||mode==='paused')start()
});
window.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')keyL=false;
  if(k==='arrowright'||k==='d')keyR=false;
});
window.addEventListener('blur',()=>stop(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)});
canvas.onpointermove=e=>{if(pointer===e.pointerId)target=clamp((e.clientX-W*.5)/road,-.838,.838)};
canvas.onpointerdown=e=>{
  if(mode==='ready')start();
  if(mode!=='racing')return;
  canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;canvas.onpointermove(e)
};
canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null};
function reward(text,color){
  $('#bonus').textContent=text;$('#bonus').style.color=color;bonusTime=.66;
  for(let i=0;i<32;i++){
    const ang=Math.random()*PI*2,v=road*(.3+Math.random()*.7);
    stars.push({x:W/2+x*road,y:playerY-.07*road,vx:v*cos(ang),vy:v*sin(ang),life:.23+Math.random()*.34,color})
  }
}
function tick(dt){
  if(mode==='paused'||mode==='over')return;
  time+=dt;
  if(mode==='ready')return;
  boost=Math.max(0,boost-dt);damage=Math.max(0,damage-dt);bonusTime=Math.max(0,bonusTime-dt);
  $('#bonus').style.opacity=Math.min(1,bonusTime*5);
  const desired=pointer===null?(Number(keyR)-Number(keyL))*2.15:clamp((target-x)*14,-2.6,2.6);
  dx+=(desired-dx)*(1-Math.exp(-dt*21));x=clamp(x+dx*dt,-.838,.838);
  bank+=(dx*.1-bank)*(1-Math.exp(-dt*10));
  speed+=(36+Math.min(29,distance*.011)+(boost>0?18:0)-speed)*(1-Math.exp(-dt*3));
  distance+=speed*dt;points+=speed*dt*.65;
  for(const o of objects){
    if(o.z>distance||o.done)continue;
    o.done=true;
    const d=Math.abs(o.x-x);
    if(o.gate){
      if(d<.36){
        gates++;chain=Math.min(5,chain+1);points+=100*chain;boost=1.55;
        reward('Boost  +'+100*chain,'#8cfff5');tone(350+chain*64,1300,.38)
      }else chain=0;
    }else if(d<.31){
      damage=.52;boost=0;speed=20;chain=0;lives--;
      reward('Shield lost','#ff8176');tone(125,28,.52,'sawtooth');
      if(!lives)stop(true)
    }
  }
  if(objects[0].z<distance-13)spawn(objects.shift().i+12);
  for(const s of stars){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt}
  stars=stars.filter(s=>s.life>0);hud()
}

// A continuous road strip, projected from the chase camera.
function project(z){
  const scale=24/(24+z),w=road*scale;
  const bend=(.45*sin(distance*.009)+.23*sin(distance*.018+2))*sin(z*.009)+.16*(1-cos(z*.022));
  return {x:W*.5+road*bend*Math.min(1,Math.max(0,z/72)),y:horizon+(playerY-horizon)*scale,w}
}
function strip(a,b,l,r,color){
  poly(color,[a.x+l*a.w,a.y,b.x+l*b.w,b.y,b.x+r*b.w,b.y,a.x+r*a.w,a.y])
}
function track(){
  const phase=distance%8;
  let a=project(552-phase);
  for(let i=68;i>=-2;i--){
    const z=i*8-phase,b=project(Math.max(z,-13));
    const even=(i+Math.floor(distance/8))%2;
    c.globalAlpha=clamp((550-z)/280,0,1);
    strip(a,b,-1.07,1.07,even?'#252054':'#271f53');
    strip(a,b,-.32,.32,even?'#33255d':'#35255e');
    for(const side of [1,-1]){
      strip(a,b,.96*side,1.07*side,even?'#f950a0':'#8d286e');
      strip(a,b,.938*side,.96*side,'#ffb5c5');
      strip(a,b,.87*side,.878*side,'#ad478d');
      strip(a,b,.32*side,.33*side,even?'#bd90ff':'#6055a0');
      strip(a,b,1.05*side,1.07*side,'#f8bddd');
    }
    box('#c689fe45',b.x-b.w,b.y,b.w*2,b.w*.003);
    a=b
  }
  c.globalAlpha=1
}
function palm(p,side,i){
  const x=p.x+side*p.w*(1.48+.18*sin(i*24));
  c.save();c.translate(x,p.y);
  const scale=p.w*(.79+.29*cos(i*11));
  c.scale(side*scale,scale);
  poly('#221343',[-.053,0,.053,0,.035,-.57,-.1,-1,-.129,-.98,-.027,-.55]);
  c.translate(-.11,-.97);
  for(let j=0;j<12;j++){
    const a=-1.6+j*.49+.19*sin(i+j);
    c.save();c.rotate(a);c.scale(.7+.28*sin(i*j+1),1);
    poly('#21113f',[0,0,.14,-.127,.34,-.17,.51,-.13,.61,-.065,.71,.044,.581,-.027,.544,-.078,.551,-.041,.478,-.071,.43,-.122,.45,-.08,.382,-.085,.345,-.126,.345,-.085,.292,-.083,.26,-.132,.255,-.073,.207,-.061,.17,-.085,.179,-.056]);
    c.restore()
  }
  c.restore()
}
function gate(){
  poly('#48faff22',[-.34,0,-.34,-.4,-.25,-.5,.25,-.5,.34,-.4,.34,0]);
  poly('#1cf7ff58',[-.35,0,.35,0,.43,.068,-.43,.068]);
  for(const side of [1,-1]){
    c.save();c.scale(side,1);
    poly('#064677',[.36,0,.413,0,.413,-.42,.29,-.553,-.002,-.553,-.002,-.49,.25,-.49,.36,-.389]);
    poly('#00dff8',[.35,0,.391,0,.391,-.405,.28,-.53,-.002,-.53,-.002,-.486,.25,-.486,.35,-.38]);
    poly('#cafff8',[.347,0,.364,0,.364,-.386,.258,-.5,-.002,-.5,-.002,-.478,.247,-.478,.347,-.375]);
    poly('#9fffff',[.37,-.065,.43,-.065,.43,0,.313,0,.313,-.04]);
    c.restore()
  }
  for(let i=0;i<2;i++){
    const y=-.176-i*.095-.017*sin(time*6);
    poly('#cafffb',[-.117,y,0,y-.066,.117,y,.117,y+.05,0,y-.009,-.117,y+.05])
  }
}
function barrier(){
  poly('#fe285544',[-.21,0,.21,0,.31,.12,-.31,.12]);
  poly('#ff345c',[-.21,0,-.21,-.184,-.162,-.228,.162,-.228,.21,-.184,.21,0]);
  box('#6b1642',-.186,-.164,.372,.14);
  for(let i=0;i<4;i++){
    const l=-.186+i*.09;
    poly('#ff512e',[l,-.024,l+.046,-.164,l+.091,-.164,l+.045,-.024])
  }
  box('#fff0ce',-.166,-.211,.332,.027)
}
function craft(){
  const s=Math.min(road*.31,H*.245),cx=W*.5+x*road;
  c.save();c.translate(cx,playerY);
  c.scale(s,s);
  c.fillStyle='#100a2980';c.beginPath();c.ellipse(0,0,.55,.11,0,0,PI*2);c.fill();
  c.translate(0,-.17+.013*sin(time*5));c.rotate(bank);
  const thrust=boost>0?.91:.37;
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const len=thrust*(.86+.14*sin(time*50));
    poly(gradient(c,.05,len,'#bdfffc','#28d4ff88','#657bff00'),[.155,.05,.35,.05,.294,len,.244,len]);
    poly('#211e51',[-.01,-.34,.24,-.24,.63,-.07,.62,.012,.19,.114,-.01,.11]);
    poly('#b6badf',[0,-.38,.154,-.34,.634,-.07,.32,.032,.01,.08]);
    poly('#fff5e4',[.072,-.35,.26,-.27,.594,-.09,.302,-.04]);
    poly('#fb3856',[.24,-.27,.356,-.212,.49,-.052,.395,-.034]);
    poly('#57154a',[.469,-.04,.562,-.32,.634,-.07,.624,.011]);
    poly('#ff594f',[.469,-.04,.562,-.32,.563,-.076]);
    poly('#ffefb0',[.463,.018,.61,-.034,.61,-.006,.467,.047]);
    poly('#484182',[.072,-.274,.35,-.091,.387,.052,.347,.12,.149,.129,.113,.055]);
    box('#18163c',.143,-.035,.213,.147);box('#55e4ff',.161,-.013,.18,.103);
    box('#f3ffff',.169,.002,.164,.059);glow(.25,.06,.18,'#00f6ffa1');
    c.restore()
  }
  poly('#fff8dc',[-.14,.056,-.107,-.331,-.044,-.456,.044,-.456,.107,-.331,.14,.056,0,.138]);
  poly('#252257',[-.099,-.079,-.082,-.28,-.042,-.354,.042,-.354,.082,-.28,.099,-.079]);
  poly('#29accb',[-.068,-.253,-.033,-.334,.033,-.334,.069,-.253,.009,-.186]);
  poly('#fa4251',[-.126,.019,.126,.019,.083,.098,-.083,.098]);
  box('#ffeeaa',-.08,.035,.16,.029);c.restore()
}
function scene(){
  c.drawImage(sky,-.022*W+.018*W*sin(distance*.009),0,1.044*W,H);
  c.save();
  if(damage>0)c.translate(sin(time*116)*damage*12,cos(time*121)*damage*8);
  track();
  for(let i=20;i>=0;i--){
    const z=i*15-distance%15;
    if(z<-6)continue;
    c.globalAlpha=clamp((296-z)/116,0,1);
    const p=project(z),n=i+Math.floor(distance/15);
    for(const side of [-1,1]){
      if(n%3===1)palm(p,side,n+side);
      const bx=p.x+1.08*side*p.w;
      box('#392350',bx-.023*p.w,p.y-.24*p.w,p.w*.046,p.w*.24);
      box('#ff5597',bx-.023*p.w,p.y-.24*p.w,p.w*.046,p.w*.122);
      box('#fffad4',bx-.014*p.w,p.y-.232*p.w,p.w*.028,p.w*.093);
    }
  }
  c.globalAlpha=1;
  for(let i=objects.length-1;i>=0;i--){
    const o=objects[i],z=o.z-distance;
    if(o.done||z>315)continue;
    const p=project(z);
    c.save();c.globalAlpha=clamp((315-z)/130,0,1);c.translate(p.x+o.x*p.w,p.y);c.scale(p.w,p.w);
    if(o.gate)gate();else barrier();
    c.restore()
  }
  if(boost>0){
    for(let i=0;i<38;i++){
      const a=i*2.4,r=(i*.31+time*2.5)%1+.4,t=r+.13;
      const u=cos(a)*W*.58,v=sin(a)*H*.7;
      poly('#c5ffff88',[W/2+u*r,H/2+v*r,W/2+u*t,H/2+v*t,W/2+u*t+2,H/2+v*t+1])
    }
  }
  craft();
  for(const s of stars)box(s.color,s.x,s.y,3,5);
  c.restore();
  if(damage>0)box('rgba(255,39,75,'+damage*.53+')',0,0,W,H)
}
let last=performance.now();
function frame(t){
  const dt=clamp((t-last)*.001,0,.065);last=t;
  tick(dt);scene();requestAnimationFrame(frame)
}
reset();requestAnimationFrame(frame)
