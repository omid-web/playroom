'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), backdrop=document.createElement('canvas');
const ctx=canvas.getContext('2d'), bg=backdrop.getContext('2d');
const switches=[...document.querySelectorAll('.point')];
const colors=['#e84232','#2179d6','#9d42bb','#078668'], letters='ABCD';
const ink='#393323', light='#fff9df', shadow='#343d243b', tau=Math.PI*2;
let c, width,height, scale, vertical, H, seed, elapsed=0;
const W=1040;
function rnd(){ seed=(1664525*seed+1013904223)>>>0; return seed/4294967296 }
function pos(u,v){return vertical ? [width/2+(v-.5)*H,height/2+(.5-u)*W] : [width/2+(u-.5)*W,height/2+(v-.5)*H]}
function at(x,y,rotation=0){c.save();c.translate(x,y);c.rotate(rotation)}
function paint(fill,stroke,line=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function box(x,y,w,h,r,...p){c.beginPath();c.roundRect(x,y,w,h,r);paint(...p)}
function dot(x,y,r,fill,stroke,line,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);paint(fill,stroke,line)}
function path(points,fill,stroke,line){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill)c.closePath();paint(fill,stroke,line)
}
function label(s,x,y,size,color){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font='900 '+size+'px system-ui';c.fillText(s,x,y)
}
const forks=[[.324,.5],[.58,.26],[.58,.74]], ends=[.115,.38,.62,.885];
function track(u,side,stop){
  let a,b;
  if(u<forks[0][0])return pos(u,.5);
  if(u<forks[1][0]){a=forks[0];b=forks[side+1]}
  else {a=forks[side+1];b=[.816,ends[stop]]}
  let t=Math.min(1,(u-a[0])/(b[0]-a[0]));
  return pos(u,a[1]+(b[1]-a[1])*t*t*(3-2*t))
}
function tangent(u,s,d){
  const [x,y]=track(u-.001,s,d),[a,b]=track(u+.001,s,d);
  return Math.atan2(b-y,a-x)
}
const lines=[[0,.324,0,0],[.324,.58,0,0],[.324,.58,1,2],...ends.map((_,i)=>[.58,.98,i>>1,i])];
function rails(line,color,size){
  let [a,b,s,d]=line;
  const points=[];
  a=Math.max(.055,a);b=Math.min(.839,b);
  for(let i=0;i<=70;i++)points.push(...track(a+(b-a)*i/70,s,d));
  path(points,null,color,size)
}
function riverX(v){return .445+.026*Math.cos(v*9)}
function tree(x,y,size){
  at(x,y);c.scale(size,size);
  dot(4,1,15,shadow,null,0,7);
  box(-3,-13,6,14,1,'#775339');
  if(rnd()<.6){
    for(let i=0;i<3;i++){
      const a=14-i*2,b=-6-i*10;
      path([-a,b,0,b-23,a,b],['#315937','#3c7040','#558c43'][i],'#365934',1);
      path([-a,b,0,b-23,-3,b-4],['#588442','#7a9c45','#a3b84c'][i])
    }
  }else{
    dot(0,-18,15,'#456c36','#315b33',1);
    dot(-2,-22,14,'#779b36');dot(-6,-25,9,'#a8bf45');
    for(let i=0;i<6;i++)dot(-10+rnd()*18,-27+rnd()*14,2,'#e67b35')
  }
  c.restore()
}
function cottage(x,y,size){
  at(x,y);c.scale(size,size);
  box(-17,-7,44,16,5,shadow);box(-18,-20,36,24,2,'#f7dfab','#675436',2);
  box(-4,-10,9,14,1,'#73472d');
  for(const dx of [-13,8])box(dx,-9,6,7,1,'#476668','#fff3c1',1);
  box(8,-37,6,17,0,'#a26742','#5c3a25',1);
  path([-23,-14,-15,-31,15,-31,23,-14],'#c0502d','#703921',2);
  path([-14,-29,14,-29],null,'#ff9961',3);c.restore()
}
function station(i){
  const [x,y]=pos(.89,ends[i]);
  at(x,y,vertical?-Math.PI/2:0);
  box(-49,-35,104,76,8,shadow);
  box(-53,-39,104,75,7,'#967454','#544632',2);
  box(-53,-42,104,74,6,'#ffdf9c','#544632',2);
  for(let n=-46;n<50;n+=9)path([n,-41,n,31],null,'#b98a53',1);
  box(-42,-28,80,57,3,'#7f492d',ink,2);
  box(-42,-29,80,53,3,'#fff1c5',ink,2);
  for(let n of [-32,17])box(n,10,13,11,2,'#384f54','#79572a',2);
  box(-48,-33,92,43,4,colors[i],ink,2.5);
  for(let n=-43;n<=41;n+=8)path([n,-30,n,7],null,'#0002',2);
  path([-45,-28,41,-28],null,'#fff7',4);
  box(-47,3,90,6,1,'#0003');
  box(-32,-42,10,12,1,'#79583f',ink,2);
  box(-35,-46,16,6,1,'#f5d3a4',ink,2);
  c.restore();
  at(x,y);dot(0,-3,23,light,ink,2);dot(0,-3,19,colors[i]);label(letters[i],0,-3,24,'white');c.restore()
}
function landscape(){
  c=bg;seed=239341;
  box(0,0,width,height,0,'#bbce6b');
  for(let n=0;n<600;n++)dot(rnd()*width,rnd()*height,4+rnd()*50,n%2?'#689b3212':'#ffff871c');
  for(let n=0;n<2800;n++){
    const x=rnd()*width,y=rnd()*height;
    if(n%6===0)path([x-3,y-3,x,y,x+2,y-5],null,'#5277354d',1.6);
    else dot(x,y,rnd()*2,n%4?'#66812e50':'#fff489')
  }
  // Ploughed fields
  for(const [u,v] of [[.08,.2],[.22,.87],[.69,.47],[.26,.02],[.55,.99]]){
    at(...pos(u,v),u*4);
    box(-72,-44,144,88,9,'#ddd269','#a4aa46',4);
    for(let j=-64;j<=64;j+=8){
      box(j,-39,5,78,2,'#c6a041');
      for(let k=-35;k<38;k+=8)box(j-1,k,5,6,2,'#ffe17b')
    }
    c.restore()
  }
  const river=[];
  for(let v=-.2;v<=1.2;v+=.003)river.push(...pos(riverX(v),v));
  for(const [size,color] of [[90,'#7eaa50'],[76,'#e9d582'],[64,'#388c88'],[57,'#60bbb0'],[37,'#53b4ab']])path(river,null,color,size);
  for(let n=0;n<80;n++){
    const v=rnd(),[x,y]=pos(riverX(v)+(rnd()-.5)*.047,v);
    box(x,y,3+rnd()*10,1.7,1,'#d4fff59c')
  }
  const trees=[];
  for(const [u,v,count] of [[.19,.06,23],[.02,.68,18],[.08,.99,17],[.34,.68,10],[.33,.2,13],[.56,.08,12],[.78,.02,12],[.81,.51,8],[.59,.91,12],[.92,.99,8],[1,.26,8],[1,.75,11],[.68,.65,7],[.11,.34,8]]){
    for(let i=0;i<count;i++){
      const a=u+.16*(rnd()-.5),b=v+.21*(rnd()-.5);
      const [x,y]=pos(a,b);
      if(lines.some(([l,r,s,d])=>a>l-.02&&a<r+.02&&Math.hypot(...track(a,s,d).map((p,i)=>p-[x,y][i]))<49))continue;
      if(Math.abs(a-riverX(b))<.047)continue;
      trees.push([x,y,.58+rnd()*.79])
    }
  }
  trees.sort((a,b)=>a[1]-b[1]).forEach(t=>tree(...t));
  for(let [u,v] of [[.227,.23],[.095,.82],[.15,.79],[.635,.49],[.29,.1]]) cottage(...pos(u,v),.92);
  for(const [w,color] of [[33,'#725c45'],[28,'#b79769']])for(const l of lines)rails(l,color,w);
  for(let [a,b,s,d] of lines){
    let length=0,prev=track(a,s,d);
    for(let u=Math.max(a,.055);u<Math.min(b,.839);u+=.002){
      const p=track(u,s,d);
      length+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);prev=p;
      if(length<11)continue;length=0;
      at(...p,tangent(u,s,d));
      box(-3,-13,6,26,1,'#61432f');box(-2,-13,3,26,1,'#996843');c.restore()
    }
  }
  for(const [w,color] of [[19,'#473d34'],[16,'#e5dcc3'],[12,'#695440']])for(const l of lines)rails(l,color,w);
  ends.forEach((_,i)=>station(i));
  // Entrance tunnel
  at(...pos(.012,.5),vertical?-Math.PI/2:0);
  for(let i=0;i<32;i++)dot(-45+rnd()*63,(rnd()-.5)*108,13+rnd()*14,i%2?'#8c8c60':'#676e4b','#525736',1);
  box(-4,-42,46,85,8,'#7b715b',ink,3);box(5,-31,37,62,9,'#221f1d',ink,2);
  for(let i=-1;i<=1;i+=2)for(let x=-4;x<34;x+=15)box(x,i*36-7,15,14,2,'#c3aa80',ink,1.5);
  c.restore();
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  vertical=h>w;
  scale=Math.min(Math.max(w,h)/W,Math.min(w,h)/440);
  width=w/scale;height=h/scale;H=Math.min(width,height);
  const pixelRatio=Math.min(2,devicePixelRatio);
  for(const layer of [canvas,backdrop]){
    layer.width=w*pixelRatio;layer.height=h*pixelRatio;
    const brush=layer.getContext('2d');brush.scale(scale*pixelRatio,scale*pixelRatio);
    brush.lineCap=brush.lineJoin='round'
  }
  switches.forEach((button,i)=>{
    const [x,y]=pos(...forks[i]);
    button.style.cssText='left:'+x*scale+'px;top:'+y*scale+'px;--size:'+64*scale+'px'
  });
  landscape()
}
let mode, switchesDown, trains, effects, schedule, next, score, lives, n, best=0;
let audio, muted=false, beforePause;
try {best=Number(localStorage.getItem('switchyard-best'))||0}catch{}
function note(hz,duration=.14,delay=0){
  if(muted||!audio)return;
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=hz;g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration)
}
function hud(focusAction=true){
  $('#score').textContent=score;$('#best').textContent=best;
  $('#lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
  $('#lives').setAttribute('aria-label',lives+' lives');
  const guide=mode==='ready'?'Tap the flashing arrow to send the red train to A.':
    'Match trains to stations by letter or color. Three misses end your shift.';
  $('footer').textContent=guide;
  const blocked=mode==='paused'||mode==='over';
  switches.forEach(b=>b.disabled=blocked);
  $('#overlay').hidden=!blocked;
  $('#pause').disabled=mode==='over';
  $('#pause').setAttribute('aria-label',mode==='paused'?'Resume':'Pause');
  if(blocked){
    $('h2').textContent=mode==='paused'?'On break':'Shift complete';
    $('p').textContent=score+' correct arrival'+(score===1?'':'s')+' · Best '+best;
    $('#go').textContent=mode==='paused'?'Resume':'Play again';
    if(focusAction)$('#go').focus()
  }
}
function spawn(target){
  trains.push({u:n===0?.199:.014,side:null,stop:null,target});
  next=Math.max(1.28,4.15-n*.23);n++
}
function reset(){
  mode='ready';switchesDown=[1,0,1];trains=[];effects=[];schedule=[3,1,2];lives=3;score=0;n=0;
  spawn(0);hud()
}
function flip(i){
  if(mode!=='ready'&&mode!=='playing')return;
  if(!audio&&window.AudioContext&&!muted)audio=new AudioContext();
  switchesDown[i]^=1;note(switchesDown[i]?370:490,.09);
  if(mode==='ready'){mode='playing';hud()}
}
function pause(){
  if(mode==='over')return;
  if(mode==='paused')mode=beforePause;
  else {beforePause=mode;mode='paused'}
  hud()
}
switches.forEach((b,i)=>b.onclick=()=>flip(i));
$('#pause').onclick=pause;
$('#go').onclick=()=>mode==='paused'?pause():reset();
$('#sound').onclick=()=>{
  muted=!muted;
  $('#sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
  $('#waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')
};
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['1','2','3'].includes(e.key))flip(Number(e.key)-1);
  if(e.key==='p'||e.key==='Escape')pause();
  if(e.key==='r')reset()
});
// When the parent opens its notes, do not move focus back into the game.
function autoPause(){
  if(mode!=='playing')return;
  beforePause=mode;mode='paused';hud(false)
}
window.addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
function update(dt){
  if(mode==='paused'||mode==='over')return;
  elapsed+=dt;if(mode==='ready')return;
  next-=dt;
  if(next<=0){
    if(!schedule.length){
      schedule=[0,1,2,3];
      for(let i=3;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));[schedule[i],schedule[j]]=[schedule[j],schedule[i]]
      }
    }
    spawn(schedule.shift())
  }
  effects=effects.filter(f=>(f.age+=dt)<1.1);
  for(const t of trains){
    t.u+=dt*Math.min(.115,.075+.002*n);
    if(t.u>=.324&&t.side==null)t.side=switchesDown[0];
    if(t.u>=.58&&t.stop==null)t.stop=2*t.side+switchesDown[1+t.side];
    if(t.u>.85){
      const good=t.stop===t.target;
      if(good){
        score++;note(523);note(784,.3,.095);
        if(score>best){
          best=score;
          try{localStorage.setItem('switchyard-best',String(best))}catch{}
        }
      }else {lives--;note(220,.32);note(138,.45,.15)}
      effects.push({stop:t.stop,age:0,good});
      if(!lives)mode='over';
      hud()
    }
  }
  trains=trains.filter(t=>t.u<=.85)
}
function windmill(){
  at(...pos(.158,.233));
  dot(7,0,28,shadow,null,0,7);
  path([-19,0,-12,-43,12,-43,19,0],'#fff3c3',ink,2);
  path([-19,-38,0,-58,19,-38],'#c4502b',ink,2);
  box(-5,-14,10,14,2,'#684326');
  at(0,-35,elapsed*.56);
  for(let i=0;i<4;i++){
    path([0,0,38,0],null,ink,3);
    path([12,0,38,0,38,9,12,7],'#fff7d5','#5b4529',1.5);
    for(let k=17;k<38;k+=6)path([k,1,k,7],null,'#b7956a',1);
    c.rotate(Math.PI/2)
  }
  dot(0,0,5,'#c4502b',ink,2);c.restore();c.restore()
}
function point(i){
  const [x,y]=pos(...forks[i]), pulse=Math.cos(elapsed*5);
  at(x,y);
  if(mode==='ready'&&i===0){
    dot(0,0,39+pulse*4,'#fff5bd80','#fff7d0',4);
    dot(0,0,49+pulse*5,null,'#fff7d0',2)
  }
  const r=Math.max(28, Math.min(38,21/scale));
  dot(0,4,r+1,ink);
  dot(0,0,r,switches[i].matches(':hover')?'#ffe585':'#ffc13b',ink,3);
  dot(0,-1,r-4,null,'#ffe786',2);
  at(0,0,(vertical?-Math.PI/2:0)+(switchesDown[i]?1:-1)*.71);
  path([-13,0,13,0,3,-10,13,0,3,10],null,ink,6);
  c.restore();
  if(scale>.8){
    dot(-23,-25,10,ink);
    label(i+1,-23,-25,13,light)
  }
  c.restore()
}
function train(t){
  const color=colors[t.target];
  // Keep the couplings together around the tight bends of a tall map.
  const cars=[t.u];
  let u0=t.u;
  for(let j=1;j<=2;j++){
    const [x,y]=track(u0,t.side,t.stop);
    let lo=u0-.046,hi=u0;
    for(let k=0;k<6;k++){
      const mid=(lo+hi)/2,[a,b]=track(mid,t.side,t.stop);
      if(Math.hypot(x-a,y-b)>46)lo=mid;else hi=mid
    }
    u0=(lo+hi)/2;cars.push(u0)
  }
  for(let j=2;j>=0;j--){
    const u=cars[j];
    if(u<.048)continue;
    const [x,y]=track(u,t.side,t.stop);
    at(x,y,tangent(u,t.side,t.stop));
    box(-22,-13,46,34,9,shadow);
    box(-28,-4,31,8,3,ink);
    box(-20,-15,41,30,5,ink,light,1.5);
    box(-19,-12,40,24,4,color,ink,1.5);
    if(j){
      box(-16,-9,33,18,3,color,'#fff9',1.4);
      for(let k=-10;k<16;k+=8)box(k,-7,3,14,1,'#0002')
    }else{
      path([19,-6,46,-16,46,16,19,6],'#fff8ac77');
      box(19,-6,5,12,2,'#fff4ab',ink,1.5);
      dot(11,0,7,ink);dot(11,0,4,'#8b8064');
      box(-19,-14,22,28,3,color,ink,2);
      box(-17,-10,18,4,2,'#fff7')
    }
    c.restore()
  }
  const [x,y]=track(t.u,t.side,t.stop);
  if(t.u<.05)return;
  for(let j=0;j<5;j++){
    let t0=(elapsed*1.1+j*.2)%1;
    dot(x+8-40*t0,y-8-28*t0,3+t0*7,'rgba(255,251,223,'+(.7*(1-t0))+')')
  }
  const off=vertical?[36,0]:[-12,-36];
  at(x+off[0],y+off[1]);
  dot(0,2,18,ink);dot(0,0,18,color,light,3);label(letters[t.target],0,0,21,'white');c.restore()
}
function draw(){
  c=ctx;c.drawImage(backdrop,0,0,width,height);
  const active=[0,1+switchesDown[0],3+switchesDown[1],5+switchesDown[2]];
  windmill();
  for(const line of active){
    rails(lines[line],'#ffe673',5);
    const [start,end,s,d]=lines[line];
    for(let u=start+.08*(elapsed*1.35%1);u<Math.min(end,.829);u+=.08){
      if(u<.055)continue;
      const [x,y]=track(u,s,d);
      at(x,y,tangent(u,s,d));
      path([-3,-5,3,0,-3,5],null,'#fff9d6',3);c.restore()
    }
  }
  for(let i=0;i<3;i++)point(i);
  trains.forEach(train);
  for(let f of effects){
    const [x,y]=pos(.89,ends[f.stop]);
    c.save();c.globalAlpha=Math.min(1,(1.1-f.age)*3);
    dot(x,y,26+f.age*26,null,light,4);
    dot(x,y-20*f.age,25,f.good?'#266e42':'#b93312',light,3);
    label(f.good?'+1':'×',x,y-20*f.age,27,light);c.restore()
  }
}
let last=performance.now();
function loop(time){
  const dt=Math.min(.06,(time-last)/1000);
  last=time;update(dt);draw();requestAnimationFrame(loop)
}
new ResizeObserver(resize).observe(canvas);
reset();resize();requestAnimationFrame(loop)
