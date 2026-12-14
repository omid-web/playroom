// Plant artwork uses a 100 × 100 viewBox so the same drawings work in the hand and on the soil.
const plantNames = ['', 'Sprout', 'Daisy', 'Tulip', 'Hydrangea', 'Cherry tree']
const svg = body => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
const place = (x,y,s,angle,body) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
function leaf(x,y,angle,s=1) {
  return place(x,y,s,angle,`
    <path fill="#81cb43" stroke="#285e32" stroke-width="3.6" d="M0 2Q-26 -20 0 -46Q26 -20 0 2Z"/>
    <path fill="#3c973f" d="M0 0L0 -43Q22 -20 0 0"/>
    <path stroke="#285e32" d="M0 0L0 -25" stroke-linecap="round" stroke-width="2.6"/>
    <path stroke="#d1ef61" d="M-7 -19Q-7 -26 -3 -31" fill="none" stroke-linecap="round" stroke-width="3.8"/>`)
}
function flower(x,y,s,n,palette,angle=0) {
  const [dark,light,shine] = palette
  const ring = (r,fill) => repeat(n, i => place(0,0,1,360*i/n,circle(0,-13,r,fill)))
  return place(x,y,s,angle,ring(12,dark)+ring(9,light)+repeat(n,i=>place(0,0,1,360*i/n,circle(-2,-17,3,shine)))+circle(0,0,10,dark)+circle(0,0,7,'#ffb025')+circle(-2,-2,3,'#fff889'))
}
const coral=['#973953','#ff7790','#ffcdb8'], purple=['#503d90','#ae8fff','#dfcbff']
const petals = (x,y,s) => place(x,y,s,0,`<path d="M-17 -10Q-33 -35 -19 -42L-9 -36Q0 -58 9 -36L19 -42Q33 -35 17 -10Q0 8 -17 -10Z" fill="#ff5753" stroke="#973942" stroke-width="3.8"/><path d="M-18 -39Q-4 -30 0 -16Q6 -32 18 -39Q24 -20 12 -11Q0 -1 -12 -11Q-22 -20 -18 -39" fill="#ff9670"/><path d="M-14 -30L-11 -23" stroke="#ffe5a5" stroke-width="5" stroke-linecap="round"/>`)
const stems = d => `<path d="${d}" fill="none" stroke="#235c32" stroke-width="6" stroke-linecap="round"/>`
const crown = (x,y,s) => place(x,y,s,0,repeat(6,i=>place(0,0,1,60*i,circle(0,-12,13,'#873e56')))+repeat(6,i=>place(0,-1,1,60*i,circle(0,-12,10.5,'#f6788a')))+circle(0,-3,16,'#ffa5a6')+flower(-8,-10,.45,5,coral)+flower(9,0,.31,5,coral))
const illustrations=[
  '',
  stems('M50 81Q54 65 47 51')+leaf(50,61,-53,.95)+leaf(50,59,39,1.08),
  stems('M51 83Q42 63 52 39')+leaf(48,77,-61,.78)+leaf(50,78,49,.83)+flower(53,37,1.14,8,['#a9581b','#ffd02b','#fff694'],15),
  stems('M49 83Q65 69 71 54M49 83Q43 54 36 47')+leaf(46,82,-50,.91)+leaf(50,81,27,1.05)+leaf(52,83,63,.85)+petals(69,65,.75)+petals(37,54,.94),
  leaf(49,85,-62,1)+leaf(52,82,55,1.05)+leaf(55,86,-27,1.1)+leaf(49,87,13,1.15)+flower(30,51,.87,5,purple)+flower(69,50,.89,5,purple,15)+flower(50,30,.98,5,purple)+flower(47,58,.72,5,purple,25),
  `<path d="M34 86Q48 78 42 59L29 44H37L48 52L54 39L56 57L74 44L58 66Q53 80 67 86Q49 91 34 86Z" fill="#94522f" stroke="#62322a" stroke-width="3"/><path d="M46 82L50 66" stroke="#efa95e" stroke-width="4" stroke-linecap="round"/>`+crown(26,42,.92)+crown(73,40,.96)+crown(48,26,1.1)+flower(46,47,.56,5,coral)+leaf(42,86,-70,.46)+leaf(56,86,60,.38)
]
const plant = n => n ? svg('<ellipse cx="50" cy="85" rx="32" ry="7" fill="#764925" opacity=".25"/>'+illustrations[n]) : ''
const lily=angle => place(50,50,.97,angle,`
 <path d="M0 0 44 -12A46 46 0 1 0 44 12Z" transform="translate(0 5)" fill="#298676"/>
 <path d="M0 0 44 -12A46 46 0 1 0 44 12Z" fill="#78bf62"/>
 <path d="M-39 -12A41 41 0 0 1 26 -32" fill="none" stroke-width="5" stroke-linecap="round" stroke="#b4db72"/>
 ${repeat(7,i=>place(0,0,1,(i+1)*45,'<path d="M0 0-3 -31 0 -38Z" fill="#549f57"/>'))}`)
const koi=angle => place(50,50,1,angle,`
  <path d="M-10 -20Q-36 -8 -24 -1L-8 -6M16 -12Q31 2 23 8L9 3M-10 26Q-25 27 -30 42L-15 36L-11 48L-3 27Z" fill="#fff5cb"/>
  <path d="M-11 37Q4 15 -9 -3C-29 -33 1 -59 15 -31Q32 4 -11 37Z" fill="#fffcdf"/>
  <path d="M-13 -21Q-8 -46 15 -31Q11 -16 0 -23ZM-8 -3Q0 -16 15 -10L12 3Q2 1 -2 10Z M-1 12L9 10L-4 25Z" fill="#f78749"/>
  ${circle(-9,-30,2,'#3b4943')}${circle(10,-35,2,'#3b4943')}`)
const pond=document.querySelector('.pond')
function floatArt(x,y,w,art,cls=''){
  pond.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="${cls}" viewBox="0 0 100 100" style="left:${x}%;top:${y}%;width:${w}vmin;animation-delay:-${(x+y)%7}s">${art}</svg>`)
}
for(let i=0;i<64;i++) {
  const x=(i*47)%103, y=(i*79)%99
  if(x>5&&x<41&&y>11&&y<90)continue
  floatArt(x,y,i%3===0?2:5,i%3===0?'<path fill="#faffd8" d="M50 0L61 39 100 50 61 61 50 100 39 61 0 50 39 39Z"/>':'<path d="M0 40Q50 51 100 40M23 54Q44 59 62 54" fill="none" stroke-width="4" stroke-linecap="round" stroke="#efffd9" opacity=".5"/>','wave')
}
floatArt(88,80,18,koi(-16),'koi')
floatArt(95,68,12,koi(-22),'koi')
floatArt(0,36,13,koi(-22),'koi leftFish')
for(const [x,y,w,a,f] of [[-7,83,19,-50,1],[4,95,11,6],[-3,-5,18,40],[91,-7,24,136,1],[89,10,9,155],[94,89,17,187],[45,94,8,-77]])floatArt(x,y,w,lily(a)+(f?flower(39,42,.95,8,['#b76071','#ffd0cc','#fff9dc']):''), y>50?'lower':'upper')
