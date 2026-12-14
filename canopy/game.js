const $ = selector => document.querySelector(selector)
let state, historyStack, bags, busy=false, hovered=-1, sound=true, synth
let record=0
try {record=Number(localStorage.getItem('canopy.best'))||0}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const pause=ms=>new Promise(resolve=>setTimeout(resolve,reduced?0:ms))
function tone(n) {
  if(!sound || !window.AudioContext) return
  synth ||= new AudioContext()
  if(synth.state==='suspended') synth.resume().catch(()=>{})
  const osc=synth.createOscillator(),gain=synth.createGain(),t=synth.currentTime
  osc.frequency.value=[260,330,392,494,587,784,988][n]
  gain.gain.setValueAtTime(.001,t)
  gain.gain.exponentialRampToValueAtTime(.085,t+.012)
  gain.gain.exponentialRampToValueAtTime(.001,t+.5)
  osc.connect(gain).connect(synth.destination)
  osc.start()
  osc.stop(t+.55)
}

// Resolve each connected component around the newly planted square.
// Every stage stays at that square, so the player controls where the next chain starts.
function connected(board,index) {
  const group=new Set([index])
  for(const i of group) {
    const adjacent=[i-5,i+5]
    if(i%5>0) adjacent.push(i-1)
    if(i%5<4) adjacent.push(i+1)
    for(const j of adjacent) if(board[j]===board[index]) group.add(j)
  }
  return [...group]
}
// Cache each shuffled bag for the round, so undo can't reroll a draw.
function nextPlant(other) {
  if(!state.bag.some(n=>n!==other)) {
    if(!bags[state.bagIndex]){
      const bag=[1,1,1,1,1,2,2,2,3]
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[bag[i],bag[j]]=[bag[j],bag[i]]
      }
      bags.push(bag)
    }
    state.bag.push(...bags[state.bagIndex++])
  }
  return state.bag.splice(state.bag.findIndex(n=>n!==other),1)[0]
}
function start() {
  state={
    board:[0,1,0,2,0, 3,0,1,0,1, 0,1,0,2,0, 4,0,2,0,3, 0,2,0,1,0],
    hand:[1,2], active:0, bag:[], bagIndex:0, points:0
  }
  historyStack=[]
  bags=[]
  hovered=-1
  $('aside').hidden=true
  render()
}
const cells=Array.from({length:25},(_,i)=>{
  const b=document.createElement('button')
  b.onclick=()=>plantAt(i)
  b.onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=i;preview()}}
  b.onpointerleave=()=>{hovered=-1;preview()}
  $('#board').append(b)
  return b
})
const cards=[0,1].map(i=>{
  const b=document.createElement('button')
  b.onclick=()=>choose(i)
  $('#hand').append(b)
  return b
})
$('#path').innerHTML=[1,2,3,4,5].map(plant).join('<i></i>')

function renderCell(i,animate=false){
  const b=cells[i],n=state.board[i]
  b.className='cell'+(n?' full':'')
  b.innerHTML=plant(n)
  if(animate)b.firstElementChild.classList.add('new')
  b.setAttribute('aria-label',`${plantNames[n]||'Plant here'}, row ${Math.floor(i/5)+1} column ${i%5+1}`)
  b.setAttribute('aria-disabled',!!n)
}
function render(){
  cells.forEach((_,i)=>renderCell(i))
  updateHand()
  preview()
}
function updateHand(){
  cards.forEach((b,i)=>{
    const n=state.hand[i]
    b.innerHTML=plant(n)+plantNames[n]
    b.setAttribute('aria-pressed',i===state.active)
  })
  $('#points').textContent=state.points.toLocaleString()+' pts'
  $('#undo').disabled=busy||!historyStack.length
}
function choose(i){
  if(busy||!$('aside').hidden)return
  state.active=i
  updateHand()
  preview()
  tone(1)
}
function preview(){
  if(busy||!$('aside').hidden)return
  cells.forEach((b,i)=>{
    if(b.matches('.hint,.preview'))renderCell(i)
    b.classList.remove('match')
  })
  const first=!historyStack.length&&state.active===0
  const target=hovered>=0&&!state.board[hovered]?hovered:first?12:-1
  if(target<0)return
  const look=state.board.slice()
  look[target]=state.hand[state.active]
  const matches=connected(look,target)
  if(matches.length>=3)for(const i of matches)if(i!==target)cells[i].classList.add('match')
  cells[target].classList.add(hovered===target?'preview':'hint')
  cells[target].innerHTML=plant(look[target])
}
function celebrate(i,score,chain){
  const bonus=document.createElement('span')
  bonus.className='bonus'
  bonus.textContent=(chain>1?chain+'× chain  ':'')+'+'+score
  cells[i].append(bonus)
  setTimeout(()=>bonus.remove(),1200)
  if(reduced)return
  for(let j=0;j<10;j++){
    const spark=document.createElement('i')
    spark.className='spark'
    cells[i].append(spark)
    spark.animate([{transform:'scale(0)'},{transform:`rotate(${36*j}deg) translateY(-380%) scale(1.4)`},{transform:`rotate(${36*j}deg) translateY(-680%) scale(0)`}],{duration:600,easing:'ease-out'}).onfinish=()=>spark.remove()
  }
}
async function plantAt(i){
  if(busy||!$('aside').hidden)return
  if(state.board[i]){
    if(!reduced)cells[i].animate([{transform:'rotate(-4deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],180)
    return
  }
  busy=true
  historyStack.push(structuredClone(state))
  state.board[i]=state.hand[state.active]
  render()
  renderCell(i,true)
  tone(0)
  let chain=0
  while(state.board[i]<5) {
    const group=connected(state.board,i)
    if(group.length<3) break
    chain++
    for(const j of group)cells[j].classList.add('match')
    await pause(180)
    if(!reduced) for(const j of group){
      if(i===j)continue
      const a=cells[i].getBoundingClientRect(), b=cells[j].getBoundingClientRect()
      cells[j].style.zIndex=2
      cells[j].firstElementChild.animate([{transform:'scale(1)'},{transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(.35)`}],{duration:200,fill:'forwards',easing:'ease-in'})
    }
    await pause(200)
    const result=state.board[i]+1
    const earned=chain*10*(group.length-2)*3**(result-2)
    for(const j of group){
      cells[j].style.zIndex=''
      state.board[j]=0
      renderCell(j)
    }
    state.board[i]=result
    state.points+=earned
    renderCell(i,true)
    tone(result+1)
    celebrate(i,earned,chain)
    $('#status').textContent=plantNames[result]+' grown. '+earned+' points.'
    updateHand()
    await pause(170)
  }
  state.hand[state.active]=nextPlant(state.hand[1-state.active])
  const won=state.board[i]===5
  if(won||state.board.every(Boolean)){
    await pause(won?550:160)
    finish(won)
  }
  busy=false
  updateHand()
  preview()
}
function finish(won){
  record=Math.max(record,state.points)
  try{localStorage.setItem('canopy.best',record)}catch{}
  $('#award').innerHTML=plant(Math.max(...state.board))
  $('.summary h2').textContent=won?'Cherry tree grown!':'Garden full'
  $('.summary p').textContent=`${state.points} points in ${historyStack.length} turns · Best ${record}`
  $('aside').hidden=false
  $('#replay').focus()
}
function undo(){
  if(busy||!historyStack.length)return
  state=historyStack.pop()
  $('aside').hidden=true
  tone(0)
  render()
}
$('#again').onclick=$('#undo').onclick=undo
$('#replay').onclick=start
$('#audio').onclick=()=>{
  sound=!sound
  $('#audio').setAttribute('aria-pressed',sound)
  tone(2)
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
  if(e.key==='1'||e.key==='2')choose(+e.key-1)
  if(e.key.toLowerCase()==='u')undo()
})
start()
