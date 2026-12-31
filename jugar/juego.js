const $=id=>document.getElementById(id), ctx=$('board').getContext('2d',{alpha:false})
let companionDirty=true,companionReady=false
const colors=['#ff286b','#21c2ff','#ffae09','#1cdda1','#ab53fb']
// Una textura por color. Los símbolos animados se pintan encima.
const gemSprites=[]
// Paletas de cristal, del canto en sombra al reflejo del foco superior.
const crystalTones=[
 ['#670f47','#c40855','#fc185f','#ff6f94','#ffb8cb'],
 ['#12276e','#075dcc','#00b9ff','#48f4ff','#c5faff'],
 ['#923510','#e35f00','#ffa600','#ffe452','#fff6b8'],
 ['#013a55','#00796a','#00d584','#60ffbe','#c9ffe1'],
 ['#40147c','#6a19ca','#ad40ff','#d893ff','#f2d3ff']
]
const rubyJewels=Array.from({length:5},(_,k)=>{
 const image=new Image()
 image.onload=()=>{gemSprites.length=0;if(!document.getElementById('game').hidden&&piece)draw()}
 image.src='g3'+k+'.svg'
 return image
})
function paintSkin(c,x,y,k,style){
 const jewel=rubyJewels[k]
 if(style==='classic'&&jewel?.naturalWidth){c.drawImage(jewel,x,y,100,100);return}
 const [deep,low,base,light,high]=crystalTones[k]
 c.save()
 c.translate(x+50,y+50)
 c.lineJoin='round';c.lineCap='round'
 function stops(g,list){
  list.forEach((v,i)=>g.addColorStop(i/(list.length-1),v))
  return g
 }
 const linear=(list,a=-13,b=-42,u=10,v=43)=>stops(c.createLinearGradient(a,b,u,v),list)
 function polygon(pts){
  const p=new Path2D()
  for(const [a,b] of pts)p.lineTo(a,b)
  p.closePath()
  return p
 }
 function paint(shape,color,edge,width=1){
  if(color){c.fillStyle=color;c.fill(shape)}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(shape)}
 }
 function oval(a,b,w,h,angle,color){
  const p=new Path2D()
  p.ellipse(a,b,w,h,angle,0,Math.PI*2)
  paint(p,color)
 }
 function gleam(a,b,r){
  c.save();c.translate(a,b);c.scale(r,r)
  paint(new Path2D('M0-1Q.1-.12.83 0Q.1.12 0 1Q-.1.12-.83 0Q-.1-.12 0-1Z'),'white')
  c.restore()
 }
 const rim=linear(['#fff',high,light,low,high])
 let shape
 if(style==='classic'||style==='sunPrism'){
  // Cinco siluetas distintas para reconocer el color también por el corte.
  const points=[
   [[-18,-43],[18,-43],[42,-20],[42,18],[18,42],[-18,42],[-42,18],[-42,-20]],
   [[-23,-39],[23,-39],[46,0],[23,39],[-23,39],[-46,0]],
   [[0,-46],[46,0],[0,46],[-46,0]],
   [[-30,-42],[30,-42],[41,-30],[41,30],[30,42],[-30,42],[-41,30],[-41,-30]],
   [[0,-45],[40,-23],[40,20],[0,45],[-40,20],[-40,-23]]
  ][k]
  shape=polygon(points)
  paint(shape,linear([light,base,low]),deep,6)
  const inner=points.map(([a,b])=>[a*(k===3?.67:.56),b*(k===3?.71:.56)-3])
  for(let i=0;i<points.length;i++){
   const j=(i+1)%points.length,a=points[i],b=points[j],p=inner[i],q=inner[j]
   const mid=[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
   const shade=mid[0]*.39+mid[1]
   const side=shade<-12?high:shade<5?light:shade<24?low:deep
   paint(polygon([a,b,q,p]),side)
   if(k===3){
    paint(polygon([a,b,q,p]),linear([high,base,low,light],mid[0],mid[1],mid[0]*.65,mid[1]*.65))
   }else{
    paint(polygon([p,mid,q]),shade<0?light:base)
    paint(polygon([a,mid,p]),shade<0?'#ffffff72':'#26034732')
    paint(polygon([mid,b,q]),shade<0?base:low)
   }
  }
  paint(polygon(inner),linear([high,base,low,light],-9,-30,10,29),'#ffffff9c',1.8)
  paint(polygon(inner.map(([a,b])=>[a*.9,b*.86])),linear(['#ffffff75','#ffffff00','#ffffff21']))
  oval(-11,-17,9,3.8,-.52,'#ffffffe6')
  gleam(k===2?-18:-23,k===2?-25:-27,9)
 }else if(style==='heart'){
  shape=new Path2D('M0 43C-9 37-45 12-45-14C-45-40-18-49 0-26C18-49 45-40 45-14C45 12 9 37 0 43Z')
  paint(shape,linear([high,base,low,deep]),deep,6)
  c.save();c.clip(shape)
  paint(new Path2D('M0-26L-14-12L-43-23L-20-42Z M0-26L14-12L43-23L20-42Z'),'#fff5')
  paint(new Path2D('M-45-13L-24 0L0 43L-42 17Z M45-13L24 0L0 43L42 17Z'),low)
  paint(new Path2D('M-43-7L-26 6L0 42L-31 16Z M43-7L26 6L0 42L31 16Z'),light)
  paint(new Path2D('M0 43L-25 1L0 23L25 1Z'),base)
  paint(new Path2D('M0 26C-60-6-21-46 0-13C21-46 60-6 0 26Z'),linear([high,base,low,light],0,-26,0,27),'#fff7',1.6)
  paint(new Path2D('M-36-8Q-37-35-16-29Q-3-24 0-16Q14-32 27-25Q42-14 32-6Q5-14-10-2Q-34 9-36-8Z'),'#fff3')
  oval(-24,-22,10,5,-.58,'white');oval(-34,-11,3,3,0,'#fffa')
  gleam(23,-22,10)
  c.restore()
 }else if(style==='star'){
  const points=Array.from({length:10},(_,i)=>{
   const a=(i/5-.5)*Math.PI,r=i%2?26:46
   return [Math.cos(a)*r,Math.sin(a)*r+2]
  })
  shape=polygon(points)
  paint(shape,base,deep,6)
  for(let i=0;i<10;i++){
   const a=points[i],b=points[(i+1)%10]
   paint(polygon([[0,-1],a,b]),[base,high,low,light,low,base,deep,base,light,high][i])
  }
  paint(polygon(points.map(([a,b])=>[a*.59,b*.59])),linear([high,base,low],0,-25,0,21),'#fffa',2)
  gleam(-3,-4,14);gleam(-23,-10,7)
 }else{
  shape=new Path2D();shape.arc(0,0,43,0,2*Math.PI)
  paint(shape,stops(c.createRadialGradient(-13,-17,1,0,0,43),['#fff',high,light,base,low,deep]),deep,6)
  c.save();c.clip(shape)
  // Reflejos nacarados curvos, limitados al borde para mantener el color base.
  paint(shape,stops(c.createRadialGradient(2,-7,15,0,-4,48),['#fff0','#fff0','#fbd1ff26','#87fdff94','#fff2']))
  paint(new Path2D('M-40 3Q-22 49 34 12Q18 47-13 36Q-37 27-40 3Z'),linear(['#86ffff40','#fff7cbca','#f5a6fd91'],0,12,0,39))
  oval(14,24,13,4,-.54,'#fff9')
  oval(-14,-20,16,9,-.6,'#ffffffe6')
  oval(-29,-4,4,5,.34,'white')
  gleam(18,-21,8)
  c.restore()
 }
 if(style==='sunPrism'){
  const gold=linear(['#fff9ce','#ffbd32','#fffac2','#cf6814','#ffe179'])
  paint(shape,null,deep,8)
  paint(shape,null,gold,5)
  c.save()
  c.clip(shape)
  for(let i=0;i<8;i++){
   paint(polygon([[0,-16],[9,-37],[0,-30],[-9,-37]]),i%2?'#ffffff66':'#fff4c596')
   c.rotate(Math.PI/4)
  }
  paint(new Path2D('M0-29L7-8L24 0L7 7L0 28L-7 7L-24 0L-7-8Z'),gold,deep,2)
  paint(polygon([[0,-14],[6,0],[0,14],[-6,0]]),linear([high,base,deep],0,-14,0,14),'#fffbdd',2)
  gleam(-20,-26,10);gleam(23,20,6)
  c.restore()
 }else paint(shape,null,rim,3)
 c.restore()
}
function gem(c,x,y,k){
 let sprite=gemSprites[k]
 if(!sprite){
  sprite=document.createElement('canvas')
  sprite.width=sprite.height=100
  paintSkin(sprite.getContext('2d'),0,0,k,inventory.gem)
  gemSprites[k]=sprite
 }
 c.drawImage(sprite,x,y)
}
const earlyText=(es,en)=>gemEnglish?localWord(en):es
let markGems=false,holdLesson='',holdShown=false
try{markGems=localStorage.getItem('gemita.symbols.v1')==='1'}catch{}
const markSet=['●','◆','▲','■','✚']
function markGem(c,x,y,k,power){
 if(!markSet[k])return
 c.save()
 c.translate(x+(power?23:50),y+(power?22:50))
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+(power?32:44)+'px sans-serif'
 c.strokeStyle='#1f1437';c.lineWidth=9;c.lineJoin='round'
 c.fillStyle='#fff'
 c.strokeText(markSet[k],0,0);c.fillText(markSet[k],0,0)
 c.restore()
}
function holdAdvice(){
 return holdUsed&&holdLesson===runId&&state==='running'?
  earlyText('Coloca una pieza para volver a usar Reserva.','Place a piece to use Hold again.'):''
}
function teachHold(){
 if(holdShown)return
 holdShown=true;holdLesson=runId
}
function previewLabels(){
 const tip=holdAdvice()
 const live=$('holdStatus')
 if(live&&live.textContent!==tip)live.textContent=tip
 if(!holdUsed)holdLesson=''
 const queueTitle=$('queue').firstElementChild
 const label=earlyText('Siguiente','Next')
 const names=gemEnglish?[localWord('pink'),localWord('blue'),localWord('orange'),localWord('green'),localWord('purple'),localWord('stone'),localWord('cracked stone')]:['rosa','azul','naranja','verde','morada','piedra','piedra agrietada']
 for(const [i,id] of ['next','second','third'].entries()){
  const node=$(id),item=queue[i]
  if(node.previewItem===item&&node.previewEnglish===gemEnglish)continue
  node.previewItem=item;node.previewEnglish=gemEnglish
  node.setAttribute('aria-label',earlyText('Próxima pieza ','Upcoming piece ')+(i+1)+'. '+item.cells.map(v=>names[v[2]]).join(', '))
 }
 if(queueTitle.textContent!==label)queueTitle.textContent=label
}
function helpCard(id,tip){
 const card=$(id)
 card.open=false
 card.hidden=!tip
 card.querySelector('summary').textContent=earlyText('¿Qué puedo probar?','What can I try?')
 card.querySelector('p').textContent=tip
}
function classicOptions(){
 helpCard('classicHelp',earlyText('La siguiente pieza no tenía espacio para entrar. Mantén bajo el centro y usa Reserva si la pieza no encaja.','The next piece had no room to enter. Keep the middle low and use Hold if a piece does not fit.'))
 $('finish').prepend($('endTitle'),$('finalPoints'),$('replay'))
 $('replay').textContent=earlyText('↻ Reintentar','↻ Retry')
 $('classicMap').textContent=earlyText('Mapa de Aventura','Adventure map')
 $('finish').scrollTop=0
}
function missionOptions(won,limit){
 helpCard('questHelp',won?'':limit?
  earlyText('Agotaste las piezas. Prioriza el objetivo y usa Reserva antes de gastar un movimiento.','Out of pieces. Focus on the goal and use Hold before spending a move.'):
  earlyText('Deja espacio en el centro y busca una cascada para despejar varias alturas.','Leave room in the centre and set up a cascade to clear multiple heights.'))
}
function installFirstMinutes(){
 const status=document.createElement('span')
 status.id='holdStatus';status.setAttribute('role','status')
 $('levelCard').append(status)
 $('hold').setAttribute('aria-describedby',status.id)
 const labels=()=>{
  $('gemMarks').textContent=earlyText('Símbolos en las gemas','Gem symbols')+' · '+(markGems?earlyText('Sí','On'):earlyText('No','Off'))
  $('gemMarks').setAttribute('aria-pressed',String(markGems))
  $('chainLab').textContent=earlyText('Practicar una cascada','Practise a cascade')
  $('duoLab').textContent=earlyText('Laboratorio · Dos gemas','Lab · Two gems')
  for(const [i,id] of ['next','second','third'].entries()){
   $(id).setAttribute('role','img')
   $(id).setAttribute('aria-label',earlyText('Próxima pieza ','Upcoming piece ')+(i+1))
  }
 }
 labels()
 window.addEventListener('gem-language',labels)
 $('classicMap').onclick=()=>{saveResult();showMap(canPlay(selectedQuest)?selectedQuest:0)}
 $('gemMarks').onclick=()=>{
  markGems=!markGems
  try{localStorage.setItem('gemita.symbols.v1',markGems?'1':'0')}catch{progressWarning()}
  trimBoardCache();labels()
 }
}

let queue,held,holdUsed,lockResets
function advanceQueue(){
 const active=queue.shift()
 queue.push(create())
 next=queue[0]
 return active
}
function reserve(){
 if(state!=='running'||holdUsed)return
 const incoming=held||next
 if(!fits(incoming.x,incoming.y,incoming.cells))return
 const previous=held
 held={x:piece.startX,y:0,cells:piece.original,startX:piece.startX,original:piece.original}
 piece=previous||advanceQueue()
 holdUsed=true
 teachHold()
 lockResets=0
 actionSound('turn')
 schedule()
 draw()
 animateUI($('heldPiece'),[{transform:'translateY(-15%) scale(.6)',opacity:.4},{transform:'translateY(3%) scale(1.05)',offset:.7},{transform:'none',opacity:1}],220)
}
$('hold').onclick=reserve
let coachRun=false,firstClassic=false
let grid,piece,next,state,points,timer,chain=0,runId,effectsOff=false
function leagueRules(){
 const modes=['classic','adventure','assisted'],levels=['easy','normal','hard']
 const validName=n=>typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,17}$/u.test(n)
 const profile=p=>p&&validName(p.name)&&[0,1,5,8,12,16].includes(p.avatar)&&[0,1,2,3].includes(p.frame)&&typeof p.country==='string'&&/^(?:[A-Z]{2})?$/.test(p.country)
 const score=r=>r&&typeof r.run==='string'&&/^[a-z0-9]{1,20}-[a-z0-9]{1,20}$/.test(r.run)&&modes.includes(r.mode)&&levels.includes(r.level)&&Number.isSafeInteger(r.points)&&r.points>=0&&r.points<=1e9&&Number.isSafeInteger(r.time)&&r.time>0&&Number.isInteger(r.stars)&&r.stars>=0&&r.stars<=3
 function rank(entries,filter,now=Date.now()){
  const d=new Date(now),mid=d.setUTCHours(0,0,0,0)
  const start={day:mid,week:mid-((d.getUTCDay()+6)%7)*86400000,month:Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1),all:0}[filter.period]
  const best=new Map()
  for(const r of entries){
   if(r.level!==filter.level||r.mode!==filter.mode||r.time<start||r.time>now||filter.country&&r.country!==filter.country)continue
   const prev=best.get(r.id)
   if(!prev||r.points>prev.points||r.points===prev.points&&r.time<prev.time)best.set(r.id,r)
  }
  return [...best.values()].sort((a,b)=>b.points-a.points||a.time-b.time||a.id.localeCompare(b.id))
 }
 return {modes,levels,validName,profile,score,rank}
}
if(typeof module!=='undefined')module.exports=leagueRules

const rules5=leagueRules(),tr5=(es,en)=>gemEnglish?localWord(en):es
const user5='gemita.profile.v1.',game5='gemita.match.v1.',active5='gemita.active.v1'
const lab5=location.protocol==='http:'&&location.hostname==='127.0.0.1'
function read5(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function list5(prefix){
 const values=[]
 try{for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)
  if(k?.startsWith(prefix))values.push(read5(k))
 }}catch{}
 return values
}
function getPlayer(id){
 const p=id&&read5(user5+id)
 return rules5.profile(p)&&p.id===id?p:null
}
let activePlayer=getPlayer(read5(active5))?.id||'',runPlayer='',draft5,remote5=false,version5=0
const club5=$('club'),status5=$('status5')
function clubLabels(){
 $('openPlayer').textContent='✦ '+(getPlayer(activePlayer)?.name||tr5('Mi perfil','My profile'))
 $('openLeague').textContent=tr5('Clasificación','Leaderboard')
 $('back5').textContent=tr5('Volver','Back')
}
// Rebuild from the durable log once. Keep pending submissions separately.
let history5=null,historySize5=-1
const pending5=new Map()
function indexMatch5(key,row){
 if(rules5.score(row))history5.set(key,row)
 else history5.delete(key)
 if(rules5.score(row)&&row.pendingGames)pending5.set(key,row)
 else pending5.delete(key)
}
function ensureHistory5(){
 try{
  if(history5&&historySize5===localStorage.length)return
  history5=new Map();pending5.clear()
  const size=localStorage.length
  for(let i=0;i<size;i++){
   const k=localStorage.key(i)
   if(k?.startsWith(game5))indexMatch5(k,read5(k))
  }
  historySize5=size
 }catch{history5=new Map();historySize5=-1;pending5.clear()}
}
function saveMatch5(row){
 const key=game5+row.run
 const before=localStorage.length
 localStorage.setItem(key,JSON.stringify(row))
 if(history5){
  indexMatch5(key,row)
  if(historySize5===before)historySize5=localStorage.length
 }
}
window.addEventListener('storage',e=>{
 if(e.key===null||e.key.startsWith(game5))history5=null
})
function matches5(){ensureHistory5();return Array.from(history5.values())}
function record5(mode,stars=0){
 if(!getPlayer(runPlayer))return
 const r={id:runPlayer,run:runId,points,mode,level:difficulty,time:Date.now(),stars}
 if(!rules5.score(r)||read5(game5+runId))return
 try{
  if(mode==='classic'&&gameBinding&&gameBinding===bindingFor(runPlayer)&&startingLevel===1&&points>0){
   r.pendingGames=gameBinding;r.start=1
  }
  saveMatch5(r)
  if(r.pendingGames)drainGames()
  if(lab5&&read5('league.on.'+runPlayer))sync5(runPlayer).catch(()=>{})
 }catch{progressWarning()}
}
function select5(id,title,items,selected){
 const el=$(id)
 el.setAttribute('aria-label',title)
 el.replaceChildren(...items.map(([value,label])=>new Option(label,value)))
 el.value=selected
 if(el.selectedIndex<0)el.selectedIndex=0
}
function countries5(){
 const codes='AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BM BN BO BQ BR BS BT BW BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS YE YT ZA ZM ZW'.split(' ')
 const n=Intl.DisplayNames&&new Intl.DisplayNames([uiLanguage],{type:'region'})
 return codes.map(c=>[c,n?.of(c)||c]).sort((a,b)=>a[1].localeCompare(b[1]))
}
function portrait5(p){
 const img=new Image()
 img.className='p5pic ring'+p.frame
 img.src='coco-'+p.avatar+'.webp';img.alt='Coco'
 return img
}
function frame5(){
 const labels=gemEnglish?[localWord('Classic'),localWord('Ruby'),localWord('Aurora'),localWord('Gold')]:['Clásico','Rubí','Aurora','Dorado']
 const open=[true,chestWon(0),chestWon(1),totalStars()>=100]
 $('portrait').replaceChildren(portrait5(draft5))
 $('avatars5').replaceChildren(...[0,1,5,8,12,16].map((avatar,i)=>{
  const b=document.createElement('button')
  b.append(portrait5({avatar,frame:0}));b.setAttribute('aria-label','Coco '+(i+1))
  b.setAttribute('aria-pressed',String(avatar===draft5.avatar))
  b.onclick=()=>{draft5.avatar=avatar;frame5();$('avatars5').children[i].focus()}
  return b
 }))
 $('frames5').replaceChildren(...labels.map((label,i)=>{
  const b=document.createElement('button')
  b.disabled=!open[i]&&i!==getPlayer(draft5.id)?.frame
  b.textContent=(b.disabled?'🔒 ':'')+label
  b.setAttribute('aria-pressed',String(draft5.frame===i))
  b.onclick=()=>{draft5.frame=i;frame5();$('frames5').children[i].focus()}
  return b
 }))
 $('frameRule').textContent=tr5('Rubí y Aurora al completar sus islas · Dorado con 100 ★','Ruby and Aurora for clearing each island · Gold at 100 ★')
}
function profile5(id){
 const p=getPlayer(id)
 draft5=p?{...p}:{id:'',name:'',country:'',avatar:0,frame:0}
 const nick=tr5('Apodo','Nickname')
 $('alias5').value=draft5.name;$('alias5').placeholder=nick;$('alias5').setAttribute('aria-label',nick)
 const country=tr5('País opcional','Optional country')
 select5('nation5',country,[['',country],...countries5()],draft5.country)
 const runs=matches5().filter(r=>r.id===draft5.id)
 let best=0
 for(const r of runs)best=Math.max(best,r.points)
 $('stats5').textContent=tr5('Partidas ','Games ')+runs.length+tr5(' · Récord ',' · Best ')+best+' · '+runs.filter(r=>r.stars>0).length+tr5(' victorias',' wins')+'\n'+tr5('Dispositivo · ','Device · ')+stars.filter(Boolean).length+'/40 · '+totalStars()+'/120 ★'
 $('save5').textContent=tr5('Guardar y usar','Save and use')
 $('guest5').textContent=tr5('Jugar como invitado','Play as guest')
 status5.textContent=tr5('Solo en este dispositivo. Usa un apodo sin datos personales.','On this device only. Avoid personal details.')
 frame5()
}
$('openPlayer').onclick=()=>{
 ++version5 // Discard leaderboard replies before reusing the status area.
 $('identity').hidden=false;$('league').hidden=true
 $('clubTitle').textContent=tr5('Perfil de jugador','Player profile')
 select5('who',$('clubTitle').textContent,[['',tr5('＋ Nuevo perfil','＋ New profile')],...list5(user5).filter(rules5.profile).map(p=>[p.id,p.name])],activePlayer)
 profile5($('who').value)
 club5.showModal();club5.scrollTop=0
}
$('who').onchange=()=>profile5($('who').value)
function activate5(p){
 try{
  if(p)localStorage.setItem(user5+p.id,JSON.stringify(p))
  localStorage.setItem(active5,JSON.stringify(p?.id||''))
  activePlayer=p?.id||''
  clubLabels();club5.close();if(gamesBridge)drainGames()
 }catch{status5.textContent=tr5('No se pudo guardar','Unable to save')}
}
$('save5').onclick=()=>{
 const name=$('alias5').value.trim().normalize('NFC')
 if(!rules5.validName(name)){status5.textContent=tr5('Usa de 1 a 18 letras o números, espacios, punto, guion o guion bajo.','Use 1–18 letters or numbers, spaces, dots, dashes or underscores.');return}
 if(list5(user5).some(p=>p?.id!==draft5.id&&p?.name?.toLowerCase()===name.toLowerCase())){status5.textContent=tr5('Apodo en uso','Nickname taken');return}
 activate5({...draft5,name,id:draft5.id||crypto.randomUUID(),country:$('nation5').value})
}
$('guest5').onclick=()=>activate5(null)
$('back5').onclick=()=>club5.close()

function sync5(id,filter=null,remove=false){
 return navigator.locks.request('league.test.'+id,async()=>{
  if(!remove&&!read5('league.on.'+id))throw Error('disabled')
  const result=await send5(id,filter,remove)
  if(remove)localStorage.removeItem('league.on.'+id)
  return result
 })
}
async function send5(id,filter,remove){
 if(!lab5)throw Error('offline')
 const p=getPlayer(id)
 if(!p)throw Error('player')
 let key=read5('league.key.'+id)
 if(!key){key=crypto.randomUUID();localStorage.setItem('league.key.'+id,JSON.stringify(key))}
 const {name,avatar,frame,country}=p
 const runs=remove?[]:matches5().filter(r=>r.id===id).map(({id,...r})=>r)
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),7000)
 try{
  const res=await fetch('/league',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({name,avatar,frame,country,runs,filter,remove}),signal:controller.signal})
  if(!res.ok)throw Error('sync')
  return await res.json()
 }finally{clearTimeout(timeout)}
}
function drawRanks5(rows,position){
 $('position5').textContent=position?tr5('Tu puesto · #','Your place · #')+position:tr5('Sin puesto','Unranked')
 $('rows5').replaceChildren()
 if(!rows.length)$('rows5').textContent=tr5('Sin resultados para estos filtros.','No results for these filters.')
 for(const [j,p] of rows.entries()){
  const row=document.createElement('div'),nick=document.createElement('span'),score=document.createElement('b')
  row.className='r5'+(position===j+1?' my5':'')
  nick.textContent=p.name+(p.country?' · '+p.country:'')
  score.textContent=p.points.toLocaleString(uiLanguage)
  row.append(String(j+1),portrait5(p),nick,score)
  $('rows5').append(row)
 }
}
async function league5(force=false){
 const token=++version5
 const filter={mode:$('division5').value,level:$('level5').value,period:$('period5').value,country:$('region5').value}
 $('local5').setAttribute('aria-pressed',String(!remote5))
 $('world5').setAttribute('aria-pressed',String(remote5))
 $('connect5').hidden=true
 $('rows5').replaceChildren();$('position5').textContent='';status5.textContent=''
 gameFilters(!!gamesBridge&&remote5)
 const n=$('notice5')
 if(!remote5){
  n.textContent=tr5('Perfiles locales · Partidas terminadas · UTC','Local profiles · Finished games · UTC')
  const rows=rules5.rank(matches5().flatMap(r=>{
   const p=getPlayer(r.id);return p?[{...p,...r}]:[]
  }),filter)
  drawRanks5(rows,rows.findIndex(r=>r.id===activePlayer)+1)
  return
 }
 if(gamesBridge)return gamesPanel(token,force===true)
 n.textContent=tr5('Prototipo · Sin clasificación pública','Prototype · No public leaderboard')
 if(!lab5){status5.textContent=tr5('Tus récords siguen en este dispositivo. El servicio mundial aún no está conectado.','Records stay on this device. The global service is not connected yet.');return}
 if(!activePlayer){status5.textContent=tr5('Elige un perfil primero.','Select a profile first.');return}
 const enabled=read5('league.on.'+activePlayer)
 $('connect5').hidden=false
 $('connect5').textContent=enabled?tr5('Retirar mis resultados','Remove my results'):tr5('Compartir en la prueba local','Join local test')
 if(!enabled){status5.textContent=tr5('Solo en este equipo. Comparte apodo, avatar, marco, país y resultados de tu perfil.','This computer only. Share nickname, avatar, frame, country and results.');return}
 status5.textContent=tr5('Sincronizando…','Syncing…')
 try{
  const {rows,position}=await sync5(activePlayer,filter)
  if(token!==version5)return
  status5.textContent=tr5('Prueba local · UTC','Local test · UTC')
  drawRanks5(rows,position)
 }catch{if(token===version5)status5.textContent=tr5('Sin conexión. Reintentaremos al volver.','Offline. Will retry on reconnect.')}
}
$('connect5').onclick=async()=>{
 if(gamesBridge)return linkGames()
 const id=activePlayer,key='league.on.'+id
 $('connect5').disabled=true
 try{
  if(read5(key)){await sync5(id,null,true)}
  else localStorage.setItem(key,'true')
  await league5()
 }catch{status5.textContent=tr5('No se pudo completar. Reintenta.','Could not finish. Retry.')}
 finally{$('connect5').disabled=false}
}
$('openLeague').onclick=()=>{
 $('identity').hidden=true;$('league').hidden=false;remote5=false
 $('clubTitle').textContent=tr5('Clasificación','Leaderboard')
 $('local5').textContent=tr5('Dispositivo','Device');$('world5').textContent=tr5('Mundial','World')
 const options=(id,title,keys,labels,value)=>select5(id,title,keys.map((k,j)=>[k,labels[j]]),value)
 options('division5',tr5('Modo','Mode'),rules5.modes,gemEnglish?[localWord('Classic'),localWord('Adventure'),localWord('With powers')]:['Clásico','Aventura','Con poderes'],'classic')
 options('level5',tr5('Dificultad','Difficulty'),rules5.levels,gemEnglish?[localWord('Easy'),localWord('Normal'),localWord('Hard')]:['Fácil','Normal','Difícil'],difficulty)
 options('period5',tr5('Periodo','Period'),['all','day','week','month'],gemEnglish?[localWord('All time'),localWord('Today'),localWord('This week'),localWord('This month')]:['Histórico','Hoy','Semana','Mes'],'all')
 select5('region5',tr5('País','Country'),[['',tr5('Todos','All')],...countries5()],'')
 league5();club5.showModal();club5.scrollTop=0
}
$('local5').onclick=()=>{remote5=false;league5()}
$('world5').onclick=()=>{remote5=true;league5()}
for(const id of ['division5','level5','period5','region5'])$(id).onchange=league5
function retry5(){
 if(!lab5)return
 for(const p of list5(user5).filter(rules5.profile))if(read5('league.on.'+p.id))sync5(p.id).catch(()=>{})
 if(club5.open&&!$('league').hidden&&remote5)league5()
}
window.addEventListener('online',retry5)
window.addEventListener('load',retry5)
window.addEventListener('storage',e=>{
 if(e.key?.startsWith(user5)||e.key?.startsWith(game5)){
  if(!$('records').hidden)clubLabels()
  if(club5.open&&!$('league').hidden&&!remote5)league5()
 }
})


// The native bridge exists only in the isolated Play Games build.
const gamesBridge=window.GemitasPGS
const bindingKey='gemita.pgs.v1'
let gameBinding=null,requestId=0,retryCount=0,retryTimer,draining=null
const responses=new Map()
function bindingFor(id){
 const b=read5(bindingKey)
 return gamesBridge&&id&&b?.profile===id?b.link:null
}
if(gamesBridge)gamesBridge.onmessage=e=>{
 try{
  const data=JSON.parse(e.data)
  responses.get(data.request)?.(data)
 }catch{}
}
function callGames(op,profile,link,fields={}){
 return new Promise(resolve=>{
  const request=++requestId
  function finish(data){clearTimeout(timer);responses.delete(request);resolve(data)}
  const timer=setTimeout(()=>finish({status:'unavailable'}),op==='link'?120000:20000)
  responses.set(request,finish)
  try{gamesBridge.postMessage(JSON.stringify({...fields,op,request,profile,link}))}
  catch{finish({status:'unavailable'})}
 })
}
function queuedGames(id,link){
 ensureHistory5()
 return Array.from(pending5.values()).filter(r=>r.id===id&&r.mode==='classic'&&r.start===1&&r.points>0&&r.pendingGames===link)
}
function drainGames(){
 if(!gamesBridge||document.hidden)return Promise.resolve('offline')
 if(draining)return draining
 const id=activePlayer,link=bindingFor(id)
 if(!link)return Promise.resolve('local')
 clearTimeout(retryTimer)
 draining=(async()=>{
  for(const r of queuedGames(id,link)){
   if(id!==activePlayer||bindingFor(id)!==link||document.hidden)return 'local'
   const {level,run,points,mode,start}=r
   const response=await callGames('score',id,link,{level,run,points,mode,start})
   if(response.status!=='ok')return response.status
   const sent={...r,sentGames:true}
   delete sent.pendingGames
   saveMatch5(sent)
  }
  return 'ok'
 })().catch(()=>'unavailable').then(status=>{
  draining=null
  if(status==='ok')retryCount=0
  if(bindingFor(activePlayer)&&!document.hidden&&(activePlayer!==id||status==='ok'&&queuedGames(id,link).length))queueMicrotask(drainGames)
  if(status==='unavailable'&&retryCount<4)retryTimer=setTimeout(drainGames,15000*2**retryCount++)
  return status
 })
 return draining
}
function gameNotice(code){
 if(code==='occupied')return tr5('Desvincula primero el otro perfil local.','Unlink the other local profile first.')
 if(code==='signin'||code==='mismatch')return tr5('Revisa la cuenta de Play Juegos vinculada. Envío detenido.','Check the linked Play Games account. Uploads stopped.')
 return tr5('Play Juegos no disponible. Tus récords siguen en el dispositivo.','Play Games unavailable. Your records stay on this device.')
}
function gameFilters(on){
 for(const id of ['division5','region5'])$(id).hidden=on
 const month=$('period5').querySelector('option[value="month"]')
 if(month){month.hidden=month.disabled=on;if(on&&$('period5').value==='month')$('period5').value='all'}
 for(const id of ['openPGS','refreshPGS','unlinkPGS'])$(id).hidden=true
}
let gamesRankStatus=null
async function gamesPanel(token,force){
 const id=activePlayer,link=bindingFor(id)
 $('notice5').textContent=tr5('Play Juegos · Clásico desde nivel 1','Play Games · Classic from level 1')
 if(!id){status5.textContent=tr5('Crea o selecciona un perfil en Mejores puntuaciones.','Select or create a profile in High scores.');return}
 if(!link){
  $('connect5').hidden=false
  $('connect5').textContent=tr5('Vincular con Play Juegos','Link Play Games')
  status5.textContent=read5(bindingKey)?.profile&&read5(bindingKey).profile!==id?gameNotice('occupied'):
   tr5('Al vincular, se enviarán automáticamente tus nuevas puntuaciones de Clásico a Google con tu identidad de Play Juegos.','Linking automatically sends your new Classic scores to Google under your Play Games identity.')
  return
 }
 const query={force,level:$('level5').value,period:$('period5').value}
 $('openPGS').textContent=tr5('Ver tabla en Play Juegos','Open Play Games leaderboard')
 $('refreshPGS').textContent=tr5('Actualizar','Refresh')
 $('unlinkPGS').textContent=tr5('Desvincular','Unlink')
 for(const k of ['openPGS','refreshPGS','unlinkPGS'])$(k).hidden=false
 status5.textContent=tr5('Consultando tu puesto…','Checking rank…')
 const sync=await drainGames()
 if(token!==version5||bindingFor(id)!==link)return
 const answer=await callGames('rank',id,link,query)
 if(token!==version5||bindingFor(id)!==link)return
 const pending=queuedGames(id,link).length
 const state=answer.status==='ok'?(answer.stale?tr5('Último dato guardado','Cached result'):tr5('Clasificación de Play Juegos','Play Games leaderboard')):gameNotice(answer.status)
 if(answer.status==='ok'){
  $('position5').textContent=answer.rank>0?tr5('Tu puesto · #','Your place · #')+answer.rank:answer.points>0?tr5('Sin puesto público','No public rank'):tr5('Sin puntuación en este periodo','No score for this period')
  if(answer.points>0)$('rows5').textContent=answer.points.toLocaleString(uiLanguage)+localWord(' pts')
 }
 const hint=answer.status==='ok'&&!answer.stale&&answer.points>0&&answer.rank===0?tr5('Google ha registrado tus puntos. Los perfiles privados no aparecen en la tabla mundial.','Google recorded your score. Private profiles do not appear on the global leaderboard.'):state
 status5.textContent=hint+(pending?' · '+pending+tr5(' pendientes',' pending'):'')+(sync==='mismatch'?' · '+gameNotice(sync):'')
 gamesRankStatus={token,text:status5.textContent}
}
async function linkGames(){
 const id=activePlayer
 if(!id||$('connect5').disabled)return
 if(read5(bindingKey)?.profile&&read5(bindingKey).profile!==id){status5.textContent=gameNotice('occupied');return}
 $('connect5').disabled=true
 const result=await callGames('link',id,'')
 $('connect5').disabled=false
 if(result.status!=='ok'){if(club5.open&&!$('league').hidden&&remote5)status5.textContent=gameNotice(result.status);return}
 try{localStorage.setItem(bindingKey,JSON.stringify({profile:id,link:result.link}))}
 catch{await callGames('unlink',id,result.link);status5.textContent=tr5('No se pudo guardar.','Unable to save.');return}
 if(club5.open&&!$('league').hidden&&remote5)league5()
}
$('refreshPGS').onclick=()=>league5(true)
$('openPGS').onclick=async()=>{
 const button=$('openPGS')
 if(button.disabled)return
 const token=version5
 button.disabled=true
 try{
  const resp=await callGames('open',activePlayer,bindingFor(activePlayer),{level:$('level5').value,period:$('period5').value})
  if(token!==version5)return
  if(resp.status!=='ok')status5.textContent=gameNotice(resp.status)
  else if(gamesRankStatus?.token===token)status5.textContent=gamesRankStatus.text
 }finally{button.disabled=false}
}
$('unlinkPGS').onclick=async()=>{
 const id=activePlayer,link=bindingFor(id)
 if(!link||!await gemConfirm(tr5('¿Detener futuros envíos y cancelar los pendientes? Conservas tus récords locales y los ya enviados.','Stop uploads and cancel pending scores? Local records and previous uploads remain.')))return
 if((await callGames('unlink',id,link)).status==='ok'){
  localStorage.removeItem(bindingKey)
  league5()
 }
}
if(gamesBridge){
 const resumeGames=()=>{if(!document.hidden){retryCount=0;drainGames()}}
 window.addEventListener('online',resumeGames)
 window.addEventListener('load',resumeGames)
 document.addEventListener('visibilitychange',resumeGames)
}


const rankings={}
for(const mode of ['easy','normal','hard','legacy']){
 const board=rankings[mode]={scores:[],lastResult:null}
 try{
  const saved=mode==='legacy'
   ?{scores:JSON.parse(localStorage.gemitaScores||'[]'),lastResult:JSON.parse(localStorage.gemitaLast||'null')}
   :JSON.parse(localStorage.getItem('gemitaRanking.'+mode)||'{}')
  if(Array.isArray(saved.scores))board.scores=saved.scores.filter(r=>Number.isFinite(r?.points)&&r.points>=0)
  if(Number.isFinite(saved.lastResult?.points))board.lastResult=saved.lastResult
 }catch{}
}
try{
 effectsOff=localStorage.gemitaEffectsOff==='1'
 const oldBest=Number(localStorage.gemitaBest)
 const old=rankings.legacy.scores
 if(oldBest>(old[0]?.points||0))old.unshift({id:'legacy',points:oldBest})
}catch{}
if(rankings.legacy.scores.length||rankings.legacy.lastResult){
 $('rankMode').add(new Option((gemEnglish?localWord("History without difficulty"):'Historial sin dificultad'),'legacy'))
}
function updateBest(){
 const best=rankings[difficulty].scores[0]?.points??0
 $('best').textContent=$('homeBest').textContent=best
}
// Cada documento escribe solo su propia copia, incluso si se duplica una pestaña
// con la misma partida en sessionStorage. Nunca se reemplaza una copia ajena.
const progressPrefix='gemita.classic.v2.'
const progressWriter=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
const levelSize=Number($('progress').max)
let startingLevel=1
const level=()=>questRun?startingLevel:startingLevel+Math.floor(points/levelSize)
const fallIntervals={easy:1200,normal:850,hard:500}
const highestLevel={easy:1,normal:1,hard:1}
function validResult(r){
 return Number.isSafeInteger(r?.points)&&r.points>=0
}
function newerResult(a,b){
 return (a.savedAt||0)-(b.savedAt||0)||String(a.id).localeCompare(String(b.id))
}
function mergeProgress(mode,saved){
 const board=rankings[mode],byId=new Map()
 for(const entry of [...board.scores,...(Array.isArray(saved?.scores)?saved.scores:[])]){
  if(!validResult(entry))continue
  const id=entry.id||'old-'+entry.points+'-'+(entry.name||'')
  const old=byId.get(id)
  if(!old||entry.points>old.points||entry.points===old.points&&newerResult(entry,old)>0)
   byId.set(id,{...entry,id})
 }
 board.scores=[...byId.values()].sort((a,b)=>b.points-a.points||String(a.id).localeCompare(String(b.id))).slice(0,5)
 const last=saved?.lastResult
 if(validResult(last)&&(!board.lastResult||newerResult(last,board.lastResult)>0))board.lastResult=last
 const unlocked=Number.isSafeInteger(saved?.highest)?saved.highest:1
 highestLevel[mode]=Math.max(highestLevel[mode],unlocked,1+Math.floor((board.scores[0]?.points||0)/levelSize))
}
function readProgress(key,value){
 if(!value)return
 const mode=key.slice(progressPrefix.length).split('.')[0]
 if(!Object.hasOwn(fallIntervals,mode))return
 try{mergeProgress(mode,JSON.parse(value));return mode}catch{return}
}
// Los clasificadores anteriores son una base de solo lectura.
for(const mode of Object.keys(fallIntervals)){
 try{mergeProgress(mode,{highest:Number(localStorage.getItem('gemitaHighestLevel.'+mode))})}
 catch{mergeProgress(mode,{})}
}
function syncProgress(){
 try{
  for(const key of Object.keys(localStorage)){
   if(key.startsWith(progressPrefix))readProgress(key,localStorage.getItem(key))
  }
  // Otra pestaña puede haber consolidado su copia mientras enumerábamos.
  for(const mode of Object.keys(fallIntervals)){
   const key=progressPrefix+mode
   readProgress(key,localStorage.getItem(key))
  }
 }catch{progressWarning()}
}
function progressWarning(){
 $('saveNotice').textContent=(gemEnglish?localWord("Some progress could not be saved. Keep this tab open."):'No se pudo guardar todo el progreso. Evita recargar esta pestaña.')
 $('saveNotice').hidden=false
 $('progressWarning').hidden=false
}
function progressSnapshot(mode){
 return JSON.stringify({...rankings[mode],highest:highestLevel[mode]})
}
const pendingProgress=new Set()
function consolidateProgress(mode,key,ownKey){
 // La copia síncrona sigue siendo válida si se cierra la página antes del bloqueo.
 // Solo el propietario puede retirar su copia y solo después de guardar la unión.
 if(!navigator.locks||pendingProgress.has(mode))return
 pendingProgress.add(mode)
 navigator.locks.request(key,()=>{
  pendingProgress.delete(mode)
  const previous=localStorage.getItem(key)
  if(previous&&!readProgress(key,previous))return
  const merged=progressSnapshot(mode)
  if(merged!==previous)localStorage.setItem(key,merged)
  localStorage.removeItem(ownKey)
  refreshProgress(mode)
 }).catch(()=>pendingProgress.delete(mode))
}
function persistProgress(mode){
 const key=progressPrefix+mode,ownKey=key+'.'+progressWriter
 try{
  localStorage.setItem(ownKey,progressSnapshot(mode))
  consolidateProgress(mode,key,ownKey)
  return true
 }catch{progressWarning();return false}
}
syncProgress()
function saveScore(name=(gemEnglish?localWord("Anonymous"):'Anónimo'),final=false){
 if(questRun)return
 const board=rankings[difficulty]
 const score={id:runId,points,name}
 if(final)score.savedAt=Math.max(Date.now(),(board.lastResult?.savedAt||0)+1)
 mergeProgress(difficulty,{scores:[score],lastResult:final?score:null})
 updateBest()
 return persistProgress(difficulty)
}
function refreshProgress(mode){
 if(!mode||mode===difficulty)updateBest()
 if(!$('records').hidden&&(!mode||$('rankMode').value===mode))renderRanking()
 if(!$('gallery').hidden&&(!mode||galleryMode.querySelector('input:checked').value===mode))renderLevels(true)
}
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(progressPrefix)||!e.newValue)return
 const mode=readProgress(e.key,e.newValue)
 if(mode)refreshProgress(mode)
})
window.addEventListener('pageshow',e=>{
 if(e.persisted){syncProgress();refreshProgress()}
})
let levelTimer
function clearLevelUp(){
 clearTimeout(levelTimer)
 $('levelCard').classList.remove('up')
 $('levelUp').textContent=''
}
function announceLevel(){
 clearLevelUp()
 if(level()>highestLevel[difficulty]){
  highestLevel[difficulty]=level()
  persistProgress(difficulty)
 }
 changeTheme()
 $('levelUp').textContent=(gemEnglish?localWord("★ Level "):'★ ¡Nivel ')+level()+'! ★'
 void $('levelCard').offsetWidth
 $('levelCard').classList.add('up')
 levelTimer=setTimeout(clearLevelUp,1400)
}
const shapes={
 I:['1111'], O:['11','11'], T:['111','010'], L:['001','111'],
 J:['100','111'], S:['011','110'], Z:['110','011'],
 trio:['111'], corner:['11','10']
}
let owners,serial,bag,specials,untilSpecial
const specialGap=()=>5+Math.floor(Math.random()*5)
const powerHints={
 cross:(gemEnglish?localWord("✚ Match to clear its row and column."):'✚ Al formar línea, borra su fila y su columna.'),
 burst:(gemEnglish?localWord("✴ Match to blast a 3 × 3 area."):'✴ Al formar línea, explota en una zona de 3 × 3.'),
 color:(gemEnglish?localWord("◎ Match to clear all gems of its color."):'◎ Al formar línea, elimina todas las gemas de su color.')
}
const powers=Object.keys(powerHints)
const STONE=colors.length,CRACKED=STONE+1
const stoneGap=()=>9+Math.floor(Math.random()*5)
let untilStone
function drawStone(c,x,y,cracked){
 c.save()
 c.translate(x,y)
 function slab(a,b,w,h,r,fill){
  c.fillStyle=fill;c.beginPath();c.roundRect(a,b,w,h,r);c.fill()
 }
 slab(4,4,92,92,17,'#3a354d')
 slab(6,5,88,84,15,'#bbbfd2')
 slab(10,12,80,74,12,'#66687e')
 const face=c.createLinearGradient(0,15,0,85)
 face.addColorStop(0,'#e1e3eb');face.addColorStop(1,'#979bb0')
 for(const [a,b,w] of [[15,17,31],[53,17,32],[15,40,70],[15,63,38],[60,63,25]]){
  slab(a,b,w,17,4,face)
 }
 if(cracked){
  c.lineJoin='round'
  const crack=new Path2D('M61 5L39 35L58 43L35 65L46 72L33 91M55 46L72 51L85 39M38 61L16 52')
  c.strokeStyle='#fff1bc';c.lineWidth=11;c.stroke(crack)
  c.strokeStyle='#2e213b';c.lineWidth=7;c.stroke(crack)
 }
 c.restore()
}
function drawGem(c,x,y,k,power){
 if(k===STONE||k===CRACKED)return drawStone(c,x,y,k===CRACKED)
 gem(c,x,y,k)
 if(markGems)markGem(c,x,y,k,power)
 if(!power)return
 const phase=reducedMotion.matches?0:performance.now()/1000
 const pulse=(1+Math.sin(phase*4))/2
 c.save()
 c.beginPath();c.rect(x,y,100,100);c.clip()
 c.translate(x+50,y+50)
 const accent=power==='cross'?'#75ffff':power==='burst'?'#ffda48':'#fff'
 // Un medallón pequeño deja a la vista las puntas y el color de la gema.
 c.strokeStyle=accent;c.lineWidth=3.5
 c.save()
 c.globalAlpha*=.28+.32*pulse
 c.lineWidth=5
 c.beginPath();c.arc(0,0,35+3*pulse,0,Math.PI*2);c.stroke()
 c.restore()
 c.scale(.87,.87)
 c.fillStyle='#1b103c'
 c.beginPath();c.arc(0,0,30,0,Math.PI*2);c.fill();c.stroke()
 c.fillStyle='white'
 if(power==='ruby'){
   c.fillStyle='#ffce39'
   c.fill(new Path2D('M-21 -12L-11 -3L0 -19L11 -3L21 -12L16 14H-16Z'))
 }else if(power==='cross'){
  // Los cuatro rayos siguen los ejes de la fila y la columna.
  const reach=19+6*pulse
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2)
   c.fillStyle='white'
   c.fillRect(-6,-reach,12,reach+1)
   c.fillStyle=accent
   c.beginPath();c.moveTo(-9,-32);c.lineTo(0,-42-12*pulse);c.lineTo(9,-32);c.fill()
  }
 }else if(power==='color'){
  c.beginPath();c.arc(0,0,19,0,2*Math.PI);c.stroke()
  c.fillStyle=colors[k]
  c.beginPath();c.arc(0,0,10+4*pulse,0,2*Math.PI);c.fill()
  c.rotate(phase*1.7)
  for(let i=0;i<3;i++){
   c.rotate(2*Math.PI/3)
   c.fillStyle='white'
   c.beginPath();c.moveTo(48,0);c.lineTo(41,3);c.lineTo(38,11);c.lineTo(35,3)
   c.lineTo(28,0);c.lineTo(35,-3);c.lineTo(38,-11);c.lineTo(41,-3);c.fill()
  }
 }else{
  c.rotate(phase*.85)
  c.fillStyle='#ffe46c'
  for(let i=0;i<16;i++){
   const r=i%2?11:21+6*pulse
   if(i===0)c.beginPath()
   c.lineTo(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8))
  }
  c.fill()
  c.fillStyle='white'
  c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fill()
  for(let i=0;i<8;i++){
   c.rotate(Math.PI/4)
   c.beginPath();c.arc(42,0,3+1.5*pulse,0,Math.PI*2);c.fill()
  }
 }
 c.restore()
}
function takeShape(){
 if(!bag.length)bag=Object.keys(shapes)
 // Una barra entre las dos primeras piezas, sin duplicarla en la bolsa.
 if(questRun?.m.index===35&&questRun.balance===2&&questRun.used===0&&bag.length===Object.keys(shapes).length-1&&bag.includes('I')){
  return bag.splice(bag.indexOf('I'),1)[0]
 }
 return bag.splice(Math.floor(Math.random()*bag.length),1)[0]
}
function create(shape=takeShape()){
 const rows=shapes[shape],cells=[],palette=colors.map((_,i)=>i)
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v!=='1')return
  const [color]=palette.splice(Math.floor(Math.random()*palette.length),1)
  cells.push([x,y,color])
 }))
 untilStone--
 if(--untilSpecial===0){
  const prism=['types','ritual'].includes(questRun?.m.key)
  cells[Math.floor(Math.random()*cells.length)][3]=powers[prism?questRun.powerIndex++%powers.length:Math.floor(Math.random()*powers.length)]
  untilSpecial=prism||[24,26,36,37].includes(questRun?.m.index)?4:specialGap()
 }else if(untilStone<=0){
  cells[Math.floor(Math.random()*cells.length)][2]=STONE
  untilStone=stoneGap()
 }
 const startX=Math.floor((8-rows[0].length)/2)
 return {x:startX,y:0,cells,startX,original:cells}
}
const raidGap=()=>7+Math.floor(Math.random()*6)
let untilRaid
function reset(fromLevel=1){
 pendingStep=null
 piecesSeen=0
 untilRaid=raidGap()
 startingLevel=fromLevel
 clearLevelUp()
 runId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 grid=Array.from({length:14},()=>Array(8).fill(null))
 runPlayer=activePlayer;bag=[];serial=0;comboDrop=comboDate=0
 untilSpecial=specialGap()
 untilStone=stoneGap()
 specials=grid.map(row=>row.slice())
 piece=create();queue=[create(),create(),create()];next=queue[0]
 held=null;holdUsed=false;lockResets=0;points=0;state='ready'
 changeTheme()
 owners=grid.map(row=>row.slice())
 draw()
}
function fits(x,y,cells=piece.cells){return cells.every(([a,b])=>grid[y+b]?.[x+a]===null)}
function landing(){let y=piece.y;while(fits(piece.x,y+1))y++;return y}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let motionFrame,lastNext
function animateUI(element,frames,duration){
 if(reducedMotion.matches)return
 element.animate(frames,{duration,easing:'ease-out'})
}
function impact(distance){
 if(reducedMotion.matches)return
 const layer=$('effectsLayer')
 const batch=document.createDocumentFragment()
 function particle(tag,x,y){
  const node=document.createElement(tag)
  node.style.left=x*12.5+'%'
  node.style.top=y*100/14+'%'
  batch.append(node)
  return node
 }
 for(const [a,b,k] of piece.cells){
  const x=piece.x+a,y=piece.y+b
  const tint=colors[k]||'#ced0dc'
  if(!piece.cells.some(([i,j])=>i===a&&j===b+1)){
   const edge=particle('span',x+.5,y+.94)
   edge.className='contactArc'
   edge.style.setProperty('--spark',tint)
   edge.animate([{transform:'scaleX(.2)'},{transform:'scaleX(1)',opacity:1,offset:.24},{transform:'scaleX(1.45)',opacity:0}],260).onfinish=()=>edge.remove()
  }
  if(distance>1&&!piece.cells.some(([i,j])=>i===a&&j<b)){
   const trail=particle('i',x+.14,y-distance)
   trail.style.cssText+=';width:9%;height:'+distance*100/14+'%;--tint:'+(colors[k]||'#ced0dc')
   trail.animate([{opacity:.62},{opacity:0,transform:'scaleY(.04)'}],180).onfinish=()=>trail.remove()
  }
  for(const sign of [-1,1]){
   const star=particle('b',x+.5,y+.5)
   star.textContent='✦'
   star.style.color=sign<0?'#fff5b0':tint
   star.animate([{transform:'translate(-50%,-50%) scale(.4)'},{opacity:1,offset:.3},{opacity:0,transform:'translate('+sign*145+'%,-185%) rotate(80deg)'}],330).onfinish=()=>star.remove()
  }
 }
 layer.append(batch)
}
let activeBoard=null

// Un único fondo opaco para el tablero. Las miniaturas usan el mismo dibujo a su escala.
const boardSurface=document.createElement('canvas')
boardSurface.width=boardSurface.height=0
let surfaceReady=false
function paintBoardSurface(c,cols,rows,style){
 const w=cols*100,h=rows*100,id=style?.id
 if(!style||id==='level'){
 const wash=c.createLinearGradient(0,0,w,h)
 wash.addColorStop(0,'#082e34');wash.addColorStop(1,'#03151e')
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 c.strokeStyle='#94dacc36';c.lineWidth=3
 for(let x=0;x<w;x+=100)for(let y=0;y<h;y+=100)c.strokeRect(x,y,100,100)
 return
 }
 const [base,light,shade]=style.tiles||theme.tiles
 c.save()
 const wash=c.createLinearGradient(0,0,w*.32,h)
 wash.addColorStop(0,light);wash.addColorStop(.52,base);wash.addColorStop(1,shade)
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y-r)
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])c.quadraticCurveTo(x,y,x+r*a,y+r*b)
  c.fill()
 }
 // Semilla fija para que los motivos no cambien al volver a equipar el diseño.
 let seed=127
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 c.lineCap='round'
 if(id==='ocean'){
  glow(w*.2,0,w*.74,'#39fff644')
  c.fillStyle='#92fff812'
  for(const x of [0,.16,.24,.68]){
   c.beginPath();c.moveTo(w*x,0);c.lineTo(w*(x+.06),0);c.lineTo(w*(x-.3),h*.6);c.fill()
  }
  c.strokeStyle='#6beae845';c.lineWidth=3
  for(let j=0;j<4;j++)for(let i=-1;i<=5;i++){
   for(let r=1;r<=4;r++){
    c.beginPath();c.arc((i+j%2*.5)*w/5,h-j*w/20,r*w/40,Math.PI,2*Math.PI);c.stroke()
   }
  }
  // Crestas en la superficie, visibles incluso cuando la base se llena.
  c.strokeStyle='#9bfff94d'
  for(let i=0;i<5;i++)for(let r=1;r<=4;r++){
   c.beginPath();c.arc((i+.5)*w/5,0,r*w/40,0,Math.PI);c.stroke()
  }
  for(let i=0;i<rows*2;i++){
   const x=(i%2?1:-1)*rand()**2*w*.36+(i%2?0:w),y=rand()*h,r=4+rand()*19
   c.strokeStyle='#84ffff47';c.lineWidth=2.5
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
   c.strokeStyle='#dfffff85';c.beginPath();c.arc(x,y,r*.75,3.55,4.35);c.stroke()
  }
 }else if(id==='sky'){
  for(let i=0;i<16;i++)glow(w*(1-i/15),h*(i/15+.1*rand()),w*.34,i%2?'#b049ff21':'#418bff22')
  for(let i=0;i<cols*rows*3;i++){
   const x=rand()*w,y=rand()*h
   if(i%11===0)star(x,y,6+rand()*9,'#e1eaff88')
   else {c.fillStyle='#c9ddff80';c.beginPath();c.arc(x,y,1+rand()*2.5,0,7);c.fill()}
  }
  function constellation(points){
   c.strokeStyle='#acccff68';c.lineWidth=2.5;c.beginPath()
   for(const [x,y] of points)c.lineTo(x*w,y*h)
   c.stroke()
   for(const [x,y] of points){glow(x*w,y*h,30,'#7fcaff99');star(x*w,y*h,16,'#dbedffcc')}
  }
  constellation([[.04,.22],[.14,.11],[.32,.15],[.39,.06],[.56,.09]])
  constellation([[.96,.29],[.81,.38],[.9,.46],[.75,.56]])
  constellation([[.06,.79],[.23,.7],[.15,.62],[.05,.65]])
 }else if(id==='petal'){
  glow(w,0,w*.7,'#ff93b84d')
  function flower(x,y,r){
   c.save();c.translate(x,y);c.rotate(rand()*3)
   for(let i=0;i<5;i++){
    c.rotate(Math.PI*.4);c.fillStyle='#ffa4c865'
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.7,-r*.54,-r*.3,-r*1.25,0,-r*.9)
    c.bezierCurveTo(r*.3,-r*1.25,r*.7,-r*.54,0,0);c.fill()
   }
   c.fillStyle='#ffdc9fab';c.beginPath();c.arc(0,0,r*.17,0,7);c.fill();c.restore()
  }
  function branch(){
   c.scale(w/800,w/800);c.strokeStyle='#210d28ae';c.lineWidth=15
   c.beginPath();c.moveTo(820,16);c.quadraticCurveTo(703,175,361,144);c.stroke()
   c.lineWidth=7;c.beginPath();c.moveTo(660,114);c.lineTo(568,217);c.lineTo(472,254);c.stroke()
   for(const p of [[744,83,56],[681,141,32],[622,98,43],[571,202,48],[503,238,28],[526,139,27],[430,150,44],[374,122,22]])flower(...p)
  }
  c.save();branch();c.restore()
  c.save();c.translate(0,h*.78);c.scale(-.68,.68);c.translate(-800,0);branch();c.restore()
  for(let i=0;i<rows*2;i++){
   c.save();c.translate(rand()*w,rand()*h);c.rotate(rand()*6)
   c.fillStyle='#ffa5c254';c.beginPath();c.moveTo(0,-17);c.bezierCurveTo(-24,0,0,35,6,9);c.fill();c.restore()
  }
 }else{
  glow(0,0,w*.83,'#dabbff39');glow(w,h,w*.72,'#63dcff2a')
  for(let i=0;i<rows;i++)star((i%2?1-rand()*.19:rand()*.19)*w,rand()*h,8+rand()*10,'#fff2ca4a')
 }
 if(!id||id==='level'){
  const depth=c.createLinearGradient(0,0,w,h)
  depth.addColorStop(0,'#1d144970');depth.addColorStop(.55,'#0e102e96');depth.addColorStop(1,'#0d194557')
  c.fillStyle=depth;c.fillRect(0,0,w,h)
 }
 const bevel=c.createLinearGradient(0,0,0,100)
 bevel.addColorStop(0,'#ffffff14');bevel.addColorStop(.45,'#ffffff04');bevel.addColorStop(1,'#09051f1c')
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  c.save();c.translate(x*100,y*100)
  c.beginPath();c.roundRect(2,2,96,96,13)
  c.fillStyle=(x+y)%2?'#0c092629':'#0c09260a';c.fill()
  c.fillStyle=bevel;c.fill()
  c.lineWidth=4;c.strokeStyle='#08072085';c.stroke()
  c.beginPath();c.roundRect(6,6,88,88,10);c.lineWidth=2;c.strokeStyle='#ffffff15';c.stroke()
  c.restore()
 }
 c.restore()
}
function backgroundGrid(){
 if(!surfaceReady){
  if(!boardSurface.width){boardSurface.width=800;boardSurface.height=1400}
  paintBoardSurface(boardSurface.getContext('2d'),8,14,activeBoard)
  surfaceReady=true
 }
 return boardSurface
}
function drawTile(x,y){
 ctx.drawImage(backgroundGrid(),x*100,y*100,100,100,x*100,y*100,100,100)
}
function applySkins(){
 gemSprites.length=0
 surfaceReady=false
 $('frame').dataset.board=inventory.board
 activeBoard=catalog.board.find(p=>p.id===inventory.board)
}
// Guardar las casillas cubiertas por el fotograma anterior, incluso si
// otro gesto interrumpe el giro. Al cambiar el tablero se repinta entero.
function motionCenters(to,from){
 const center=p=>[0,1].map(i=>100*((i?p.y:p.x)+(1+Math.max(...p.cells.map(v=>v[i])))/2))
 return [...center(to),...center(from)]
}
const covered=new Set()
function restoreTile(x,y){
 drawTile(x,y);lightTile(x,y)
 if(grid[y][x]!==null)drawGem(ctx,x*100,y*100,grid[y][x],specials[y][x])
}
function drawBoard(from,t=1){
 if(!ctx.canvas.width){ctx.canvas.width=800;from=null}
 if(from){
  for(const id of covered)restoreTile(id%8,Math.floor(id/8))
 }else{
  ctx.drawImage(backgroundGrid(),0,0)
  if(questRun?.lit)for(const id of lightPlans[islandOf(questRun.m.index)].targets)lightTile(id%8,Math.floor(id/8))
  grid.forEach((row,y)=>row.forEach((k,x)=>{
   if(k!==null)drawGem(ctx,x*100,y*100,k,specials[y][x])
  }))
 }
 covered.clear()
 if(piece&&state!=='over'){
  ctx.save()
  if(from&&t<1){
   const [x,y,ox,oy]=from.centers??(from.centers=motionCenters(piece,from))
   ctx.translate(ox+(x-ox)*t,oy+(y-oy)*t)
   if(from.cells!==piece.cells)ctx.rotate(from.direction*(t-1)*Math.PI/2)
   ctx.translate(-x,-y)
  }
  const m=from&&t<1?ctx.getTransform():null
  for(const [a,b,k,power] of piece.cells){
   const col=piece.x+a,row=piece.y+b
   if(m){
    const cx=m.a*(col+.5)+m.c*(row+.5)+m.e/100
    const cy=m.b*(col+.5)+m.d*(row+.5)+m.f/100
    const radius=(Math.abs(m.a)+Math.abs(m.b))*.5
    for(let y=Math.max(0,Math.floor(cy-radius));y<Math.min(14,cy+radius);y++)
     for(let x=Math.max(0,Math.floor(cx-radius));x<Math.min(8,cx+radius);x++)covered.add(y*8+x)
   }else covered.add(row*8+col)
   drawGem(ctx,col*100,row*100,k,power)
  }
  ctx.restore()
 }
}
const homeDog=$('dogArt').content.firstElementChild.cloneNode(true)
const gameDog=cloneCoco(homeDog)
gameDog.setAttribute('viewBox','60 14 395 282')
$('mascot').append(homeDog)
 const livePortrait=()=>homeDog.classList.toggle('hasSurface',!!homeDog.querySelector(':scope > .cocoSurface'))
 new MutationObserver(livePortrait).observe(homeDog,{childList:true})
 livePortrait()
$('buddy').prepend(gameDog)
// Aventura. Los límites indican las piezas para obtener 1, 2 y 3 estrellas.
// Objetivos y límites anteriores, solo para recuperar partidas en curso.
const originalGoals=[
 [2,18,12,8],
 [32,24,18,13],
 [2,30,22,14],
 [2,26,18,12],
 [1,27,17,10],
 [1,32,22,14],
 [600,38,28,21],
 [2,42,30,20],
 [2,44,32,22],
 [1,35,25,16],
 [6,28,21,16],
 [4,35,26,18],
 [3,31,24,18],
 [2,31,22,14],
 [1,32,20,12],
 [3,40,30,20],
 [2,50,37,24],
 [1050,43,35,27],
 [18,45,32,21],
 [3,48,34,22],
 [8,30,24,19],
 [5,52,39,29],
 [4,32,23,15],
 [4,34,29,23],
 [1,36,26,16],
 [2,45,34,23],
 [5,43,33,24],
 [3,55,43,32],
 [1500,52,43,34],
 [5,46,34,24],
 [10,35,29,24],
 [2,45,33,23],
 [5,31,22,15],
 [5,38,34,29],
 [6,47,37,29],
 [1,42,30,18],
 [2,48,38,27],
 [24,52,40,28],
 [1800,56,47,39],
 [7,50,37,26]
]
const missions=[
 [(gemEnglish?localWord("The first trail"):'El primer rastro'),(gemEnglish?localWord("Complete 2 rows of any color."):'Completa 2 filas de cualquier color.'),(gemEnglish?localWord("Rows"):'Filas'),'rows',2,24,15,9],
 [(gemEnglish?localWord("The lost bag"):'La bolsa perdida'),(gemEnglish?localWord("Clear 32 gems of any color."):'Elimina 32 gemas de cualquier color.'),(gemEnglish?localWord("Gems"):'Gemas'),'gems',32,26,17,12],
 [(gemEnglish?localWord("Color tracks"):'Huellas de color'),(gemEnglish?localWord("Make 2 lines of 3 or more gems of one color."):'Forma 2 líneas de 3 o más gemas del mismo color.'),(gemEnglish?localWord("Color matches"):'Líneas de color'),'colors',2,32,20,10],
 [(gemEnglish?localWord("Stay, Coco!"):'¡Quietecita, Coco!'),(gemEnglish?localWord("Catch Coco twice before she steals. Press F or tap her."):'Atrapa a Coco 2 veces antes de que robe. Usa F o toca a Coco.'),(gemEnglish?localWord("Catches"):'Capturas'),'caught',2,28,20,14],
 [(gemEnglish?localWord("The flash"):'El destello'),(gemEnglish?localWord("Activate a special gem in a full row or color match."):'Activa una gema especial al completar una fila o línea de color.'),(gemEnglish?localWord("Powers"):'Poderes'),'powers',1,23,13,7],
 [(gemEnglish?localWord("Stone gate"):'La puerta de piedra'),(gemEnglish?localWord("Break a stone by filling its row twice."):'Rompe una piedra completando su fila dos veces.'),(gemEnglish?localWord("Stones"):'Piedras'),'stones',1,30,16,8],
 [(gemEnglish?localWord("The big haul"):'El gran botín'),(gemEnglish?localWord("Score 600 points. Catching Coco counts too."):'Consigue 600 puntos. Las capturas de Coco también suman.'),(gemEnglish?localWord("Score"):'Puntos'),'points',600,34,23,17],
 [(gemEnglish?localWord("Chain reaction"):'La reacción en cadena'),(gemEnglish?localWord("Earn 2 sparks. A ×2 combo earns 2 and a double row earns 1."):'Suma 2 chispas. Un combo ×2 vale 2 y eliminar dos filas a la vez vale 1.'),(gemEnglish?localWord("Sparks"):'Chispas'),'sparks',2,44,31,18],
 [(gemEnglish?localWord("The secret vault"):'La cámara secreta'),(gemEnglish?localWord("Activate 2 special gems in one run."):'Activa 2 gemas especiales en una misma partida.'),(gemEnglish?localWord("Powers"):'Poderes'),'powers',2,30,18,11],
 [(gemEnglish?localWord("Recover the ruby"):'Recupera el rubí'),(gemEnglish?localWord("Clear the crowned red gem under the stones. Coco cannot steal it."):'Elimina la gema roja con corona, bajo las piedras. Coco no puede robarla.'),(gemEnglish?localWord("Ruby"):'Rubí'),'ruby',1,32,18,10],
 [(gemEnglish?localWord("Ice pass"):'El paso helado'),(gemEnglish?localWord("Complete 6 rows before the pass closes."):'Completa 6 filas antes de que se cierre el paso.'),(gemEnglish?localWord("Rows"):'Filas'),'rows',6,32,24,19],
 [(gemEnglish?localWord("Northern lights"):'Luces del norte'),(gemEnglish?localWord("Make 4 color matches with gems from different pieces."):'Forma 4 líneas de color con gemas de piezas diferentes.'),(gemEnglish?localWord("Lines"):'Líneas'),'colors',4,38,27,17],
 [(gemEnglish?localWord("On the trail"):'Tras las huellas'),(gemEnglish?localWord("Catch Coco 3 times before she gets away."):'Pilla a Coco 3 veces antes de que se lleve las gemas.'),(gemEnglish?localWord("Catches"):'Capturas'),'caught',3,33,26,20],
 [(gemEnglish?localWord("Ice wall"):'La muralla de hielo'),(gemEnglish?localWord("Break the 2 bottom stones or new ones. Each needs two rows."):'Rompe las 2 piedras de la base o las que caigan después. Cada piedra necesita dos filas.'),(gemEnglish?localWord("Stones"):'Piedras'),'stones',2,26,14,7],
 [(gemEnglish?localWord("Double tide"):'Doble marea'),(gemEnglish?localWord("Clear two rows at once. Consecutive clears do not count."):'Completa dos filas a la vez. No cuentan dos eliminaciones sucesivas.'),(gemEnglish?localWord("Double"):'Doble'),'double',1,40,28,16],
 [(gemEnglish?localWord("Polar prism"):'El prisma polar'),(gemEnglish?localWord("Activate all three special types. They appear in turn."):'Activa los tres tipos de gema especial. Aparecen por turnos.'),(gemEnglish?localWord("Types"):'Tipos'),'types',3,36,23,15],
 [(gemEnglish?localWord("Avalanche"):'Avalancha'),(gemEnglish?localWord("Earn 3 sparks. A ×2 combo earns 2 and a double row earns 1."):'Suma 3 chispas. Cada combo ×2 da 2 y cada eliminación doble de filas da 1.'),(gemEnglish?localWord("Sparks"):'Chispas'),'sparks',3,54,40,26],
 [(gemEnglish?localWord("Northern vault"):'La bóveda boreal'),(gemEnglish?localWord("Score 1,050 points. Catching Coco counts too."):'Suma 1050 puntos. Pillar a Coco también cuenta.'),(gemEnglish?localWord("Score"):'Puntos'),'points',1050,40,31,25],
 [(gemEnglish?localWord("The great fracture"):'La gran fractura'),(gemEnglish?localWord("Clear 16 gems in one move using powers or chains."):'Elimina 16 gemas en una jugada. Usa poderes o reacciones en cadena.'),(gemEnglish?localWord("Best"):'Máximo'),'burstBest',16,46,34,21],
 [(gemEnglish?localWord("Heart of Aurora"):'El corazón de Aurora'),(gemEnglish?localWord("Recover 3 crowned gems under the stone barrier. Coco cannot steal them."):'Recupera las 3 gemas con corona bajo la barrera de piedra. Coco no puede robarlas.'),(gemEnglish?localWord("Crowns"):'Coronas'),'ruby',3,36,21,15],
 [(gemEnglish?localWord("Burning shore"):'Orilla ardiente'),(gemEnglish?localWord("Complete 8 rows of any color."):'Completa 8 filas de cualquier color.'),(gemEnglish?localWord("Rows"):'Filas'),'rows',8,34,27,23],
 [(gemEnglish?localWord("Colorful ashes"):'Cenizas de colores'),(gemEnglish?localWord("Match at least 3 identical gems at a time. Use 4 different colors."):'Forma líneas de 3 o más gemas iguales. Usa al menos 4 colores distintos.'),(gemEnglish?localWord("Colors"):'Colores'),'palette',4,50,38,26],
 [(gemEnglish?localWord("Black quarry"):'La cantera negra'),(gemEnglish?localWord("Break 4 stones. Filling a row cracks its stones the first time."):'Rompe 4 piedras. Las de la base se agrietan al completar su fila por primera vez.'),(gemEnglish?localWord("Stones"):'Piedras'),'stones',4,25,13,6],
 [(gemEnglish?localWord("Tracks in the ashes"):'Huellas en la ceniza'),(gemEnglish?localWord("Catch Coco 4 times before she escapes with a gem."):'Atrapa a Coco 4 veces antes de que escape con una gema.'),(gemEnglish?localWord("Catches"):'Capturas'),'caught',4,36,31,26],
 [(gemEnglish?localWord("Magma fusion"):'Fusión de magma'),(gemEnglish?localWord("Activate two powers in one clear. You can use two simultaneous rows."):'Activa dos poderes a la vez en la misma eliminación. Puedes usar dos filas simultáneas.'),(gemEnglish?localWord("Fusion"):'Fusión'),'fusion',1,42,28,13],
 [(gemEnglish?localWord("Double fault"):'La falla doble'),(gemEnglish?localWord("Clear at least two rows at once on two different moves."):'Completa al menos dos filas a la vez en dos jugadas diferentes.'),(gemEnglish?localWord("Doubles"):'Dobles'),'twins',2,55,41,29],
 [(gemEnglish?localWord("Rivers of fire"):'Ríos de fuego'),(gemEnglish?localWord("Activate 5 special gems in lines. One appears every 4 pieces."):'Activa 5 gemas especiales formando líneas. Aparece una cada 4 piezas.'),(gemEnglish?localWord("Powers"):'Poderes'),'powers',5,38,27,21],
 [(gemEnglish?localWord("Chain eruption"):'Erupción en cadena'),(gemEnglish?localWord("Earn 4 sparks. A ×2 combo earns 2 and a double row earns 1."):'Suma 4 chispas. Cada combo ×2 da 2 y cada eliminación doble de filas da 1.'),(gemEnglish?localWord("Sparks"):'Chispas'),'sparks',4,62,47,33],
 [(gemEnglish?localWord("Volcano vault"):'La cámara del volcán'),(gemEnglish?localWord("Score 1,500 points. Catches, powers and combos all count."):'Reúne 1500 puntos. Las capturas, los poderes y los combos también cuentan.'),(gemEnglish?localWord("Score"):'Puntos'),'points',1500,46,39,34],
 [(gemEnglish?localWord("Heart of Ember"):'El corazón de Brasa'),(gemEnglish?localWord("Rescue 5 crowned gems from the bottom two layers using rows or powers."):'Rescata las 5 gemas coronadas de las dos capas inferiores. Completa filas o usa poderes para llegar hasta ellas.'),(gemEnglish?localWord("Crowns"):'Coronas'),'ruby',5,39,25,18],
 [(gemEnglish?localWord("Kapok trail"):'La senda de las ceibas'),(gemEnglish?localWord("Complete 10 rows of any color."):'Completa 10 filas de cualquier color.'),(gemEnglish?localWord("Rows"):'Filas'),'rows',10,41,34,28],
 [(gemEnglish?localWord("Color vines"):'Lianas de colores'),(gemEnglish?localWord("Make two matches of at least 5 gems of one color. Diagonals count too."):'Forma dos líneas de al menos 5 gemas del mismo color. También cuentan las diagonales.'),(gemEnglish?localWord("Long lines"):'Líneas largas'),'longLines',2,48,34,19],
 [(gemEnglish?localWord("Stone roots"):'Raíces de piedra'),(gemEnglish?localWord("Break 5 stones by filling their rows twice."):'Rompe 5 piedras. Completa dos veces la fila que las contiene.'),(gemEnglish?localWord("Stones"):'Piedras'),'stones',5,34,19,11],
 [(gemEnglish?localWord("Jungle thief"):'La ladrona de la jungla'),(gemEnglish?localWord("Catch Coco 5 times. She first appears after 5 pieces."):'Atrapa a Coco 5 veces. Se asoma por primera vez tras colocar 5 piezas.'),(gemEnglish?localWord("Catches"):'Capturas'),'caught',5,42,36,32],
 [(gemEnglish?localWord("Flower ritual"):'El ritual de las flores'),(gemEnglish?localWord("Activate each power twice. Cross, Blast and Color appear in turn."):'Activa dos veces cada poder. Cruz, explosión y color aparecen por turnos.'),(gemEnglish?localWord("Powers"):'Poderes'),'ritual',6,44,34,26],
 [(gemEnglish?localWord("The great waterfall"):'La gran cascada'),(gemEnglish?localWord("Complete 3 rows at once. Hold a bar and rotate it to fill the gap on the right."):'Completa 3 filas a la vez. Reserva una barra y gírala para llenar el hueco derecho.'),'Triple','triple',1,46,27,17],
 [(gemEnglish?localWord("Twin flowers"):'Flores gemelas'),(gemEnglish?localWord("Activate at least two powers in the same clear on two separate moves."):'En dos jugadas diferentes, activa al menos dos poderes en la misma eliminación.'),(gemEnglish?localWord("Fusions"):'Fusiones'),'pairPowers',2,52,37,24],
 [(gemEnglish?localWord("Stampede"):'La estampida'),(gemEnglish?localWord("Clear 20 gems in one move using blasts and combos."):'Elimina 20 gemas en una jugada. Aprovecha las explosiones y los combos.'),(gemEnglish?localWord("Best"):'Máximo'),'burstBest',20,55,40,27],
 [(gemEnglish?localWord("Lost temple"):'El templo perdido'),(gemEnglish?localWord("Score 1,800 points before running out of pieces."):'Consigue 1800 puntos antes de agotar las piezas.'),(gemEnglish?localWord("Score"):'Puntos'),'points',1800,51,44,40],
 [(gemEnglish?localWord("Seven emeralds"):'Las siete esmeraldas'),(gemEnglish?localWord("Rescue the 7 crowned green gems among the roots using rows, matches or powers."):'Rescata las 7 gemas verdes coronadas entre las raíces del templo. Usa filas, líneas de color o poderes.'),(gemEnglish?localWord("Crowns"):'Coronas'),'ruby',7,44,30,21]
].map(([name,goal,label,key,target,limit,two,three],index)=>{
 const minScore=key==='ruby'?[400,650,950,1250][Math.floor(index/10)]:index===32?600:key==='triple'?900:0
 if(minScore)goal+=(gemEnglish?localWord(" Also score "):' Alcanza también ')+minScore+(gemEnglish?" points.":' puntos.')
 return {name,goal,label,key,target,limit,two,three,index,minScore}
})
// Adornos ligeros para el retrato y la figura completa.
function pin(x,y,fill='#fff5a2',size=1){
 return '<g transform="translate('+x+' '+y+') scale('+size+')" stroke-width="3"><path fill="'+fill+'" d="M0-29L9-10L29 0L9 9L0 29L-9 9L-29 0L-9-10Z"/><circle fill="white" r="6" stroke="none"/></g>'
}
function ribbon(right,color,fold,stone,mark){
 return '<g transform="translate('+(right?'323 101) rotate(34)':'169 104) rotate(-13)')+'">'+
 '<path fill="'+fold+'" d="M-18 6L-46 41L-24 39L-20 53L3 15L21 48L27 35L52 39L14 0Z"/>'+
 '<g transform="scale(1 .94)">'+backBow(0,0,color,fold,stone,1.08)+'</g>'+mark+'</g>'
}
function bandana(color,edge,pattern){
 return '<path fill="'+color+'" d="M296 253Q342 221 358 255L325 266L350 301L295 277Z"/>'+
 '<path fill="'+color+'" d="M198 262Q255 288 307 237L323 264Q293 275 254 344L199 287Z"/>'+
 '<path fill="none" stroke="'+edge+'" stroke-width="6" d="M209 287L253 328Q286 278 311 266"/>'+
 '<path fill="none" stroke="#fff9" stroke-width="5" d="M213 277Q255 292 303 254"/>'+pattern
}
function flower(right,color,inner){
 return '<g transform="translate('+(right?'327':'163')+' 100) rotate(14)"><path fill="#36c789" d="M-15 0Q-75-7-65-43Q-31-43-15 0M10 8Q46-28 64-14Q58 22 10 8Z"/>'+
 [0,72,144,216,288].map(a=>'<g transform="rotate('+a+')"><path fill="'+color+'" stroke-width="3" d="M0 0Q-38-37-15-47Q6-60 19-38Q27-18 0 0Z"/><path fill="none" stroke="#fff9" stroke-width="5" d="M-9-36L-4-20"/></g>').join('')+
 '<circle fill="'+inner+'" r="18"/><circle cx="-5" cy="-6" r="6" fill="white" stroke="none"/></g>'
}
function coronet(metal,shade,stone){
 return '<path fill="'+shade+'" d="M165 117L146 48L203 78L249 24L292 78L349 48L326 116Z"/>'+
 '<path fill="'+metal+'" d="M163 113L154 68Q213 138 247 43Q283 131 342 67L327 115Q247 96 163 113Z"/>'+
 '<path fill="none" stroke="'+metal+'" stroke-width="13" d="M164 116Q243 94 327 116"/>'+
 '<path fill="none" stroke="#fffadd" stroke-width="7" stroke-dasharray="1 13" d="M170 112Q243 92 320 112"/>'+
 [148,247,346].map(x=>'<circle cx="'+x+'" cy="'+(x===247?29:48)+'" r="11" fill="'+metal+'" stroke-width="4"/>').join('')+jewel(246,83,stone)
}
function featherFan(x,y,colors){
 return '<g transform="translate('+x+' '+y+')">'+colors.map((color,i)=>'<g transform="rotate('+(i*45-45)+')"><path fill="'+color+'" d="M0 0C-30-28-21-66 3-81Q43-32 0 0Z"/><path fill="none" stroke="#ffffffb0" stroke-width="5" d="M0-9L2-57M0-29L13-41"/></g>').join('')+jewel(0,0,colors[1])+'</g>'
}
const looks=[
 [0,(gemEnglish?localWord("No accessory"):'Sin accesorio'),''],
 [1,(gemEnglish?localWord("Strawberry bow"):'Lazo fresa'),ribbon(true,'#ff4979','#ae154d','#ffec7d','<path fill="#fff4dd" stroke="none" d="M-10-6Q-8-14 0-7Q8-14 10-6Q9 2 0 9Q-9 2-10-6"/>')],
 [4,(gemEnglish?localWord("Sailor scarf"):'Pañuelo marino'),bandana('#0089c4','#abfff4','<path fill="none" stroke="white" stroke-width="5" d="M257 285L257 313M243 302Q257 322 272 297M247 294L268 290"/><circle cx="257" cy="284" r="5" fill="#ffca48"/>')],
 [7,(gemEnglish?localWord("Honey flower"):'Flor de miel'),flower(false,'#ffc035','#ff7035')],
 [10,(gemEnglish?localWord("Violet hat"):'Sombrero violeta'),'<g transform="rotate(-12 249 90)"><path fill="#743fd2" d="M200 94L192 34H300L294 96Z"/><path fill="#f453aa" d="M198 70H296L294 92H201Z"/><ellipse cx="246" cy="96" rx="83" ry="11" fill="#a772ff"/></g>'+'<path stroke="#e1beff" stroke-width="8" d="M198 56L206 80M171 109L235 96"/>'+jewel(278,70,'#f64492')],
 [14,(gemEnglish?localWord("Ruby crown"):'Corona de rubí'),coronet('#ffd35d','#c56629','#ef1655')],
 [1,(gemEnglish?localWord("North Star"):'Estrella polar'),'<g transform="translate(328 103)"><path fill="#85f5ff" stroke="#3965c6" d="M-40-40L0-21L40-40L24 0L41 40L0 24L-40 40L-23 0Z"/>'+pin(0,0,'#fff7dd',2)+jewel(0,0,'#378aff')+'</g>',1],
 [4,(gemEnglish?localWord("Snow scarf"):'Bufanda de nieve'),'<path fill="#6945ba" d="M293 255L369 307L338 318L329 349L270 277Z"/><path fill="none" stroke="#bcefff" stroke-width="7" d="M300 294L325 269M318 318L342 289M334 330L344 338M345 319L357 328"/><path fill="#994eec" d="M194 260Q255 285 306 237Q334 235 321 269Q262 322 198 293Q184 285 194 260Z"/><path fill="none" stroke="#ffeaff" stroke-width="10" stroke-dasharray="2 18" d="M207 279Q256 300 309 252"/>'+pin(307,268,'#99fcff',.85),1],
 [7,(gemEnglish?localWord("Ski goggles"):'Gafas de esquí'),'<g transform="rotate(-5 244 112)"><path d="M144 99L345 99" stroke="#522495" stroke-width="24"/><path fill="#2cbffe" stroke="#f25590" stroke-width="10" d="M167 86Q239 66 318 86L312 120Q296 146 258 122L241 111L225 122Q185 145 171 121Z"/><path fill="none" stroke="white" stroke-width="8" d="M195 111L214 91M276 108L291 93"/></g>'+'<path fill="none" stroke="#bafffa" stroke-width="5" d="M179 92Q240 71 306 88M208 115L221 98M289 112L303 95"/><path stroke="#fbff9c" stroke-width="7" d="M152 95L154 106M329 84L333 95"/>',1],
 [10,(gemEnglish?localWord("Aurora beanie"):'Gorro de aurora'),'<path fill="#df458b" d="M165 108Q183 32 239 48Q306 30 326 108Z"/><circle cx="244" cy="43" r="23" fill="white"/><path fill="#983ebd" d="M182 89L209 63L229 88L257 62L283 86L298 68L314 92Z"/><rect x="160" y="91" width="172" height="33" rx="15" fill="#ffeaff"/>'+'<path fill="none" stroke="#cda0f2" stroke-width="6" stroke-dasharray="1 13" d="M174 108H316"/><path fill="none" stroke="#fff9" stroke-width="5" d="M199 77L213 63L227 77L240 60L255 76L269 60L288 74"/>'+pin(290,103,'#8deaff',.74),1],
 [15,(gemEnglish?localWord("Crystal headband"):'Diadema de cristal'),'<path fill="#76faff" stroke="#4b339c" d="M158 127L151 67L199 90L191 42L224 76L245 22L268 75L300 42L293 90L338 65L327 126Q244 92 158 127Z"/><path fill="#b347fc" stroke="white" d="M245 51L267 89L245 119L222 89Z"/><path stroke="white" d="M176 111Q245 86 315 111" fill="none"/>'+'<path fill="#ffffff85" stroke="none" d="M162 78L176 103L201 96ZM200 56L211 93L225 84ZM289 60L266 87L283 94ZM317 83L293 97L316 107Z"/>'+pin(242,81,'#efffff',.58),1],
 [1,(gemEnglish?localWord("Lava bow"):'Lazo de lava'),ribbon(false,'#ff592c','#892140','#ffe642',pin(0,0,'#ffcb36',.65)),2],
 [4,(gemEnglish?localWord("Obsidian collar"):'Collar de obsidiana'),'<path d="M201 259Q247 288 307 237L315 255Q253 307 203 280Z" fill="#41345e"/><path d="M217 282L241 265L266 280L241 315Z" fill="#ff6022" stroke="#ffca48"/><path fill="#fff2a1" stroke="none" d="M228 283L242 273L250 281L240 301Z"/>'+'<path fill="none" stroke="#ffcd64" stroke-width="7" stroke-dasharray="1 15" d="M213 274Q254 287 302 252"/><path fill="#25152f" stroke="#fc9140" d="M224 284L242 268L262 283L242 309Z"/><path stroke="#fff" d="M233 285L242 277"/>',2],
 [7,(gemEnglish?localWord("Miner’s helmet"):'Casco de minera'),'<path fill="#ff9d16" d="M158 117Q158 43 245 43Q326 43 329 117Z"/><path fill="#ffd935" d="M216 48Q236 27 268 46L273 99H211Z"/><rect x="144" y="95" width="196" height="24" rx="12" fill="#ffce39"/><circle cx="242" cy="93" r="31" fill="#4a375f"/><circle cx="242" cy="93" r="21" fill="#fff8b5" stroke="#fff"/>'+'<path stroke="#ffe47a" fill="none" stroke-width="7" d="M183 82L199 63M291 64L308 82M158 105H195M288 105H326"/><path fill="#fff" stroke="none" d="M242 55L248 85L277 92L248 100L242 130L235 100L206 92L235 85Z"/>',2],
 [10,(gemEnglish?localWord("Phoenix crest"):'Cresta de fénix'),featherFan(174,109,['#ff6231','#ffbc27','#f82536']),2],
 [16,(gemEnglish?localWord("Magma crown"):'Corona de magma'),'<path fill="#4b2748" stroke="#ff962d" stroke-width="8" d="M160 121L142 52L195 83L211 42L242 81L276 38L292 83L345 52L326 121Q245 92 160 121Z"/><path fill="#ff481f" d="M239 117Q196 87 233 42L234 66L258 21Q296 95 239 117Z"/><path fill="#ffed65" stroke="none" d="M242 110Q222 89 248 68Q267 97 242 110Z"/>'+'<path fill="none" stroke="#ffc334" stroke-width="9" d="M168 119L200 107L212 112M279 110L300 105L324 116"/>'+pin(193,96,'#ff553b',.58)+pin(295,94,'#ff553b',.58),2],
 [1,(gemEnglish?localWord("Hibiscus"):'Flor de hibisco'),flower(true,'#ff3978','#ffe559'),3],
 [4,(gemEnglish?localWord("Jaguar scarf"):'Pañuelo de jaguar'),bandana('#ffae35','#ffeb98','<path fill="none" stroke="#6b3119" stroke-width="7" d="M228 288l6 9 6-7M251 310l6 2 4-7M267 280l3 9 9-5M288 269l5 4 5-6M320 242l6 11 8-7"/>'),3],
 [7,(gemEnglish?localWord("Explorer hat"):'Sombrero de exploradora'),'<path d="M170 112Q171 42 204 44L245 54L279 42Q315 43 320 111Z" fill="#ffce78"/><path d="M173 78Q235 97 310 78L319 110H169Z" fill="#277757"/><ellipse cx="244" cy="111" rx="120" ry="15" fill="#df9452"/><path fill="#59de79" d="M288 94Q280 44 345 37Q326 89 288 94Z"/>'+'<path stroke="#94532b" fill="none" stroke-dasharray="5 9" stroke-width="4" d="M145 112Q229 132 342 113"/><path stroke="#fff1bc" d="M197 67L222 62M296 86L322 58"/>'+jewel(252,94,'#109573'),3],
 [10,(gemEnglish?localWord("Macaw feathers"):'Plumas de guacamayo'),featherFan(167,108,['#0ecde0','#f43752','#ffcd47']),3],
 [17,(gemEnglish?localWord("Jade crown"):'Corona de jade'),'<path fill="#1bb77e" d="M244 105Q151 129 136 57Q188 52 207 92L190 34Q227 38 244 78Q259 35 299 34L280 92Q303 54 350 57Q338 124 244 105Z"/><path d="M159 113Q245 86 329 113" stroke="#ffd442" stroke-width="17" fill="none"/><path d="M244 27L274 79L244 119L214 79Z" fill="#00d78c" stroke="#ffde47" stroke-width="8"/><path d="M244 44L230 79" stroke="white" stroke-width="8"/>'+'<path fill="none" stroke="#b9ff9d" stroke-width="5" d="M156 73L192 101M209 58L219 83M325 73L293 98M282 53L270 81"/>'+pin(256,67,'#fff',.56),3]
]
// Fechas civiles locales. UTC solo numera los días para que los cambios de hora
// de verano no rompan una racha.
const dayNumber=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
const dailyPrefix='gemita.daily.v1.',weekBonus=[1,1,3,1,2,2,5]
const dailyLooks=looks.length
looks.push(
 [5,(gemEnglish?localWord("Moon bow"):'Lazo de luna'),ribbon(true,'#a587ff','#552794','#4a228b','<path fill="#fff397" stroke="none" d="M2-12A12 12 0 1 0 11 4Q-4 9 2-12Z"/>'),-1,'paws'],
 [3,(gemEnglish?localWord("Lucky sun"):'Sol de la suerte'),'<g transform="translate(164 103)"><path fill="#ffb02c" d="M0-53L13-30L39-39L31-12L56 0L31 12L39 39L12 30L0 53L-13 30L-39 39L-31 12L-56 0L-31-12L-39-39L-13-30Z"/><circle r="26" fill="#fff387" stroke="#fc7945" stroke-width="6"/><path d="M-12 3Q0 21 12 3" stroke="#783147" fill="none" stroke-width="4"/></g>'+'<circle cx="155" cy="97" r="4" fill="#6a2547"/><circle cx="175" cy="97" r="4" fill="#6a2547"/>'+pin(121,66,'#fff',.58)+pin(208,74,'#ffad19',.54),-1,'best'],
 [35,(gemEnglish?localWord("Sky bandana"):'Bandana celeste'),bandana('#2978f9','#fff',pin(255,296,'#ffd34d',.73)),-1,'paws'],
 [7,(gemEnglish?localWord("Streak tiara"):'Tiara de la racha'),coronet('#ffb949','#e13874','#f846b2')+pin(162,73,'#fff',.55)+pin(321,71,'#fff',.55),-1,'best'],
 [100,(gemEnglish?localWord("Star glasses"):'Gafas estelares'),'<g fill="#431b81" fill-opacity=".72" stroke="#5af6ff" stroke-width="7"><path d="M144 153H222V185Q186 229 151 190Z M237 153H322L314 190Q277 227 241 185Z M222 163H237"/><path stroke="white" d="M167 164L157 176M265 164L253 179"/></g>'+pin(166,165,'#fff095',.57)+pin(301,160,'#fff095',.57)+'<path stroke="#bba5ff" stroke-width="6" d="M188 184L203 168M263 189L282 168"/>',-1,'paws']
)
// Los identificadores y precios pagados son estables aunque cambie el catálogo.
const shopKey='gemita.shop.v1'
const shopLooks=looks.length
const superRules={
 super_burst:[(gemEnglish?localWord("Magma sun"):'Sol de magma'),'#ff9943'],
 super_cross:[(gemEnglish?localWord("Tempest"):'Tempestad'),'#65ecff'],
 super_color:[(gemEnglish?localWord("Rainbow vortex"):'Vórtice iris'),'#ff80e9'],
 super_mix:['Eclipse','#ffdc67']
}
function superKey(types){
 const majority=types.find((k,i)=>types.indexOf(k)!==i)
 return 'super_'+(majority||'mix')
}
const fusionRules={
 burst_burst:[(gemEnglish?localWord("Double blast"):'Doble estallido'),'#ffaf56',(gemEnglish?localWord("Two 5 × 5 blasts, one at each gem."):'Dos explosiones de 5 × 5, una en cada gema.')],
 burst_cross:[(gemEnglish?localWord("Giant cross"):'Cruz gigante'),'#ffda64',(gemEnglish?localWord("The Cross clears three rows and columns. The Blast also explodes."):'La Cruz barre tres filas y tres columnas. La Explosiva también estalla.')],
 cross_cross:[(gemEnglish?localWord("Twin star"):'Estrella doble'),'#75edff',(gemEnglish?localWord("Each Cross also fires along both diagonals."):'Cada Cruz dispara también en las dos diagonales.')],
 burst_color:['Supernova','#ff95dc',(gemEnglish?localWord("Each gem matching the Color special triggers a 3 × 3 blast."):'Cada gema del color de la especial Color provoca una explosión de 3 × 3.')],
 color_cross:[(gemEnglish?localWord("Lightning storm"):'Tormenta de rayos'),'#92dbff',(gemEnglish?localWord("Each gem matching the Color special fires a cross."):'Cada gema del color de la especial Color dispara una cruz.')],
 color_color:[(gemEnglish?localWord("Full rainbow"):'Arcoíris total'),'#fff69c',(gemEnglish?localWord("Clears every gem on the board."):'Elimina todas las gemas del tablero, de cualquier color.')]
}
const albumPrefix='gemita.fusion.v1.'
const collectionKeys=Object.keys({...fusionRules,...superRules})
function canUseItem(item){
 if(item.vaultOnly)return vaultComplete()
 return !item.legendary||collectionKeys.every(key=>localStorage.getItem(albumPrefix+key)==='1')
}
const sunGems={id:'sunPrism',name:(gemEnglish?localWord("Solar Prisms"):'Prismas solares'),price:0,legendary:true}
const catalog={
 coco:[
  {id:'bare',name:(gemEnglish?localWord("No accessory"):'Sin accesorio'),price:0,look:0},
  {id:'mint',name:(gemEnglish?localWord("Mint bow"):'Lazo de menta'),price:4,art:ribbon(false,'#39f5c5','#009f9b','#ffc83a',pin(0,0,'#fff5b4',.55))},
  {id:'pirate',name:(gemEnglish?localWord("Captain Coco"):'Capitana Coco'),price:12,art:'<g transform="rotate(-9 248 90)" stroke="#160e37" stroke-width="6"><path fill="#31204d" d="M155 103L117 45L180 66Q243-55 311 66L369 43L337 103Q248 80 155 103Z"/><path fill="none" stroke="#ffd04f" stroke-width="12" d="M146 91Q247 68 343 91"/><path fill="#ff4987" stroke="#fff9cd" d="M216 48L231 30H260L277 48L246 74Z"/></g>'+'<path fill="#ff4181" d="M296 66Q316 11 362 42L339 51L347 60Z"/><path fill="none" stroke="#fff8b6" stroke-width="5" d="M300 65L338 40M153 80Q188 68 215 68"/>'+pin(244,49,'#fff',.48)},
  {id:'halo',name:(gemEnglish?localWord("Saturn halo"):'Halo de Saturno'),price:24,art:'<g transform="rotate(10 248 58)"><ellipse cx="248" cy="58" rx="115" ry="23" stroke="#8c52fe" stroke-width="16" fill="none"/><ellipse cx="248" cy="54" rx="115" ry="23" stroke="#a3ffff" stroke-width="7" fill="none"/><circle cx="168" cy="68" r="20" fill="#ff70b8" stroke="#fff" stroke-width="5"/><path fill="#ffec89" d="M317 41L324 65L348 72L324 80L317 105L310 80L284 72L310 65Z"/></g>'+'<ellipse cx="168" cy="68" rx="35" ry="7" fill="none" stroke="#ffe892" stroke-width="7" transform="rotate(-27 168 68)"/>'+pin(230,81,'#fff',.68)+pin(291,43,'#ffb5fa',.48)}
 ],
 gem:[
  {id:'classic',name:(gemEnglish?localWord("Classic"):'Clásicas'),price:0},
  {id:'heart',name:(gemEnglish?localWord("Hearts"):'Corazones'),price:6},
  {id:'star',name:(gemEnglish?localWord("Stars"):'Estrellas'),price:14},
  {id:'pearl',name:(gemEnglish?localWord("Light pearls"):'Perlas de luz'),price:22},sunGems
 ],
 board:[
  {id:'level',name:(gemEnglish?localWord("Match level"):'Según el nivel'),price:0},
  {id:'ocean',name:(gemEnglish?localWord("Reef"):'Arrecife'),price:8,tiles:['#041b38','#07546b','#085670']},
  {id:'sky',name:(gemEnglish?localWord("Milky Way"):'Vía Láctea'),price:16,tiles:['#0d1033','#242e75','#442778']},
  {id:'petal',name:(gemEnglish?localWord("Cherry blossom"):'Flor de cerezo'),price:26,tiles:['#33102a','#782e57','#64204e']}
 ]
}
for(const item of catalog.coco.slice(1)){
 item.look=looks.length
 looks.push([item.price,item.name,item.art,-2,item.id])
}
// Mantener los índices de los accesorios antiguos para los conjuntos guardados.
const chestRewards=[
 {paws:10,name:(gemEnglish?localWord("Ruby bow"):'Lazo de rubí'),art:ribbon(true,'#ed1454','#990640','#ffd356',pin(0,0,'#ff3159',.63))},
 {paws:15,name:(gemEnglish?localWord("Aurora tiara"):'Tiara boreal'),art:coronet('#9fffff','#596de6','#3183ff')},
 {paws:20,name:(gemEnglish?localWord("Ember plume"):'Penacho de brasas'),art:featherFan(163,102,['#ff2856','#ff7914','#ffd443'])},
 {paws:25,name:(gemEnglish?localWord("Jade flower"):'Flor de jade'),art:flower(true,'#16d699','#ffd34a')}
]
for(const [i,reward] of chestRewards.entries()){
 reward.look=looks.length
 looks.push([0,reward.name,reward.art,-3,i])
}
// Las prendas y objetos se dibujan sobre el cuerpo, detrás de la cabeza.
catalog.dress=[
 {id:'plain',name:(gemEnglish?localWord("No clothing"):'Sin ropa')},
 {id:'roseDress',name:(gemEnglish?localWord("Party dress"):'Vestido de fiesta'),art:partyDress()},
 {id:'cape',name:(gemEnglish?localWord("Hero cape"):'Capa de heroína'),art:heroCape()},
 {id:'sailor',name:(gemEnglish?localWord("Sailor suit"):'Traje marinero'),art:sailorOutfit()}
]
// Los objetos se superponen a la ropa y quedan por detrás del hocico.
function propGlint(x,y,size=1){
 return '<g transform="translate('+x+' '+y+') scale('+size+')"><path class="propGlint" fill="#fffde1" stroke="none" d="M0-22Q2-3 17 0Q2 3 0 22Q-3 3-17 0Q-3-3 0-22Z"/></g>'
}
function propStrap(path,color,width=14){
 return '<g fill="none"><path d="'+path+'" stroke="#2b152e" stroke-width="'+(width+6)+'"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'"/><path d="'+path+'" stroke="#fff4c4" stroke-width="3" stroke-dasharray="6 8"/></g>'
}
function jewelSatchel(){
 return propStrap('M307 262Q332 306 366 335M426 312L433 286','#a3532c')+
 '<g transform="rotate(-8 397 351)"><path fill="none" stroke="#ffe096" stroke-width="10" d="M354 323V301Q360 286 374 305M425 309Q434 278 446 308V322"/>'+
 '<rect x="337" y="309" width="128" height="96" rx="26" fill="#612148"/><rect x="333" y="306" width="121" height="93" rx="22" fill="#bc4361"/>'+
 '<path fill="none" stroke="#ffdc90" stroke-width="4" stroke-dasharray="5 7" d="M343 355V369Q343 389 366 389H427Q445 389 445 373V352"/>'+
 '<path fill="#ed7857" d="M332 321Q334 302 351 302H438Q456 303 456 323V339Q397 380 333 340Z"/>'+
 '<path fill="none" stroke="#ffca7b" stroke-width="6" d="M343 332Q392 367 446 331"/>'+
 '<path fill="#7e2143" d="M454 343L469 379H446Z"/><circle cx="455" cy="339" r="8" fill="#ffd74c"/>'+
 '<g transform="translate(394 350) scale(1.16)">'+jewel(0,0,'#1af3fa')+'</g>'+propGlint(415,331,.86)+'</g>'
}
function fairyWings(){
 return propStrap('M319 264Q341 287 357 329','#7064cc',10)+
 '<g stroke="#432985" stroke-width="5"><g class="fairyFlutter">'+
 '<path fill="#b790ff" d="M360 307Q317 246 353 198Q393 181 383 258Z"/>'+
 '<path fill="url(#propWing)" d="M355 305C339 229 410 166 457 182C502 207 426 291 355 305Z"/>'+
 '<path fill="url(#propWing)" d="M360 309Q431 266 471 281C510 300 469 323 469 344Q464 376 432 362Q407 385 360 309Z"/>'+
 '<path fill="none" stroke="#5956be" stroke-width="5" d="M362 302Q404 239 449 205M395 257L397 215M398 252L441 248M371 311Q432 303 454 339M409 310L450 291M407 311L427 349"/>'+
 '<path fill="none" stroke="white" stroke-width="9" stroke-dasharray="1 17" d="M377 235Q410 184 455 196M428 350Q460 359 461 322"/>'+
 propGlint(432,208,1.05)+propGlint(452,305,.69)+'</g>'+
 '<circle cx="359" cy="308" r="23" fill="url(#propGold)"/>'+jewel(359,307,'#ff41a6')+'</g>'
}
function treasureKeyArt(){
 return propStrap('M214 265Q206 287 173 305M272 268Q252 302 177 306','#ea9b2f',8)+
 '<g transform="translate(175 317) rotate(26)"><path fill="url(#propGold)" d="M-12 22H12V74H35V96H22V109H36V125H-12Z"/>'+
 '<path fill="none" stroke="#fff1a7" stroke-width="5" d="M-4 44V114M-17 41H17"/>'+
 '<path fill="url(#propGold)" d="M0-37C22-57 39-35 33-19C61-7 41 29 24 22Q0 41-24 22C-49 26-55-8-33-19Q-37-52 0-37Z"/>'+
 '<circle cy="-5" r="24" fill="#873461"/>'+jewel(0,-5,'#ff447b')+propGlint(25,-26,.86)+'</g>'
}
function luckBottle(){
 return propStrap('M215 269Q220 303 246 326Q295 299 303 258','#3c785d',10)+
 '<g transform="rotate(10 240 374)"><path fill="#c6fcff" stroke="#154961" d="M224 332H263V352C321 375 285 451 227 433C180 420 184 367 224 352Z"/>'+
 '<path fill="url(#seaSilk)" stroke="none" d="M202 383C222 368 262 399 279 375C298 429 198 453 202 383Z"/>'+
 '<path fill="none" stroke="#95ff9c" stroke-width="6" d="M206 384Q222 376 241 384T279 378"/>'+
 '<rect x="225" y="308" width="38" height="28" rx="7" fill="#c37a3f"/><rect x="216" y="326" width="57" height="16" rx="7" fill="url(#propGold)"/>'+
 '<path fill="none" stroke="white" stroke-width="8" d="M211 394Q206 378 225 367"/>'+
 '<path fill="#ecff9c" stroke="none" d="M238 387A17 17 0 1 0 264 407Q239 413 238 387Z"/>'+
 '<g fill="#fff" stroke="none"><circle cx="261" cy="395" r="4"/><circle cx="253" cy="367" r="5"/></g>'+
 propGlint(276,365,1.2)+'</g>'
}
function retroCamera(){
 return propStrap('M209 274L205 352M305 261L293 354','#e96342',13)+
 '<g transform="rotate(-9 248 371)"><rect x="205" y="308" width="29" height="20" rx="6" fill="#ff5154"/>'+
 '<path fill="url(#propChrome)" d="M181 346Q181 322 199 322H239L250 304H283L294 322H304Q320 322 320 346V402Q320 418 301 418H196Q181 418 181 400Z"/>'+
 '<path fill="#eb583b" d="M182 350H318V402H182Z"/><path fill="#552644" d="M182 338H208V403H183Z"/>'+
 '<rect x="284" y="328" width="25" height="14" rx="3" fill="#fffaab"/>'+
 '<circle cx="253" cy="373" r="44" fill="#2c1e49"/><circle cx="253" cy="373" r="34" fill="url(#propLens)" stroke="#ffdc6b" stroke-width="7"/>'+
 '<circle cx="242" cy="361" r="10" fill="#fff" stroke="none"/>'+propGlint(298,333,.97)+'</g>'
}
function pirateChest(){
 return propStrap('M333 266L361 367Q409 395 443 345','#964923')+
 '<g transform="rotate(-7 396 302)"><path fill="#a34925" d="M337 292L320 253Q317 219 345 218H423Q447 218 456 266L449 295Z"/>'+
 '<path fill="#44162e" stroke="#ffd04c" stroke-width="7" d="M346 282L334 241H436L446 284Z"/>'+
 '<g fill="#ffd349" stroke="#c76626" stroke-width="4"><circle cx="356" cy="271" r="19"/><circle cx="401" cy="268" r="20"/><circle cx="426" cy="275" r="15"/></g>'+
 jewel(377,261,'#22eeed')+jewel(427,261,'#fc3580')+
 '<path fill="#b54528" d="M326 280H464L453 361H337Z"/><path stroke="#782c24" stroke-width="7" d="M344 328H449"/>'+
 '<path stroke="url(#propGold)" stroke-width="13" d="M352 288L357 354M440 288L435 354"/>'+
 '<rect x="322" y="277" width="145" height="16" rx="5" fill="#ffcd55"/><rect x="377" y="299" width="37" height="40" rx="8" fill="url(#propGold)"/>'+
 '<path fill="#3c1736" stroke="none" d="M392 318A7 7 0 1 1 400 318L403 330H389Z"/>'+propGlint(349,247)+propGlint(433,229,.76)+'</g>'
}
function rocketPack(){
 return propStrap('M321 263L352 336L418 355','#3e4692')+
 '<g transform="rotate(-27 391 286)"><path fill="#515192" d="M344 253H430L461 342L396 321L327 342Z"/>'+
 '<g class="propFlame"><path fill="#ff5127" d="M364 338Q349 368 391 420Q426 380 416 338Z"/>'+
 '<path fill="#ffef67" stroke="none" d="M378 343Q368 364 391 397Q411 363 402 342Z"/></g>'+
 '<rect x="355" y="321" width="72" height="28" rx="8" fill="#64649e"/>'+
 '<path fill="url(#propChrome)" d="M354 329Q329 233 390 176Q453 232 427 329Z"/>'+
 '<path fill="#f33866" d="M357 221Q363 198 390 176Q414 195 424 221ZM350 305H431L427 326H354Z"/>'+
 '<circle cx="391" cy="263" r="31" fill="#2a305e"/><circle cx="391" cy="263" r="21" fill="url(#propLens)" stroke="#7cfaff"/>'+
 propGlint(383,254,.78)+'</g>'
}
catalog.prop=[
 {id:'empty',name:(gemEnglish?localWord("No prop"):'Sin objeto')},
 {id:'satchel',name:(gemEnglish?localWord("Jewel bag"):'Bolso de joyas'),art:jewelSatchel()},
 {id:'wings',name:(gemEnglish?localWord("Fairy wings"):'Alas de hada'),art:fairyWings()},
 {id:'key',name:(gemEnglish?localWord("Treasure key"):'Llave del tesoro'),art:treasureKeyArt()}
]
catalog.scene=[{id:'auto',name:(gemEnglish?localWord("Match level"):'Según el nivel')},...['sky','reef','dusk','night','ice','grove','flight','desert','neon','orbit'].map(id=>({id}))]
for(const type of ['dress','prop','scene'])for(const item of catalog[type])item.price=0
// Las dos colecciones de ropa comparten el mismo espacio del probador.
// El escote sigue el cuello de Coco y la sisa deja libre la pata delantera.
function bodice(fabric,edge,collar='round'){
 const neckline=collar==='round'
  ? '<path fill="'+edge+'" d="M202 267Q248 293 315 245L330 260Q312 313 265 291Q226 326 202 286Z"/>'
  : '<path fill="none" stroke="'+edge+'" stroke-width="10" d="M204 278Q252 307 319 256"/>'
 return '<g stroke="#381932" stroke-width="4"><path fill="'+fabric+'" d="M202 261Q251 281 303 242Q319 262 361 272L344 372C320 316 262 341 271 398Q226 400 205 371Q189 345 202 261Z"/>'+
 '<path fill="#24073b" opacity=".17" stroke="none" d="M205 311Q216 380 265 377L268 396Q187 389 205 311Z"/>'+
 '<path fill="none" stroke="'+edge+'" stroke-width="7" d="M265 391C255 341 316 313 343 361"/>'+neckline+'</g>'
}
function backBow(x,y,fill,shade,center,size=1){
 return '<g transform="translate('+x+' '+y+') rotate(-12) scale('+size+')" stroke="#4a1834" stroke-width="4">'+
 '<path fill="'+shade+'" d="M-9 4L-42 55L-21 49L-12 64L2 15L19 60L29 45L49 53L8 1Z"/>'+
 '<path fill="'+fill+'" d="M0-4C-62-64-69-27-52 15Q-45 38 0 7Q56 42 57 4C62-46 43-45 0-4Z"/>'+
 '<path fill="'+shade+'" stroke="none" d="M-9 0L-42-10Q-39 9-9 6M8 1L41-14Q43 8 8 7"/>'+
 '<path fill="none" stroke="#fff9" stroke-width="6" d="M-50-17Q-52-38-24-19M22-15Q47-34 47-19"/>'+
 '<circle r="14" fill="'+center+'"/><circle cx="-4" cy="-4" r="5" fill="#fff" stroke="none"/></g>'
}
function daisy(x,y,r){
 return '<g transform="translate('+x+' '+y+') scale('+r+')" stroke="none">'+[0,72,144,216,288].map(a=>'<ellipse transform="rotate('+a+')" cy="-13" rx="9" ry="13" fill="#fffdf5"/>').join('')+'<circle r="9" fill="#ff9d1c"/></g>'
}
function partyDress(){
 return bodice('url(#pinkSatin)','#ffe4f2','strap')+
 '<g stroke="#9e235c" stroke-width="4">'+
 '<path fill="#ffcee9" d="M345 277Q449 246 495 354Q518 379 491 389Q469 416 439 400Q407 427 378 403Q337 419 326 383Z"/>'+
 '<path fill="url(#pinkSatin)" d="M344 269Q459 241 500 356Q493 380 461 370Q444 402 408 379Q376 402 354 376Q328 386 322 355Z"/>'+
 '<path fill="#ff92bf" d="M349 272Q444 244 486 327Q476 349 453 340Q437 363 409 346Q379 366 359 341Q338 353 328 336Z"/>'+
 '<path fill="none" stroke="#fff1f7" stroke-width="7" d="M332 332Q345 348 360 334Q380 359 410 340Q430 357 453 333Q469 345 481 325"/>'+
 '<path fill="#fff6" stroke="none" d="M385 274L368 330L396 334ZM404 273L418 333L437 326ZM424 280L452 321L466 318Z"/></g>'+
 '<path fill="none" stroke="#fff9ed" stroke-width="10" stroke-dasharray="1 13" d="M210 297Q265 323 314 269"/>'+
 backBow(351,281,'#ff4386','#b61659','#fff2bf',.89)
}
function lemonDress(){
 return bodice('#5fa5db','#fffcdf')+
 '<path fill="none" stroke="#e0f9ff" stroke-width="4" stroke-dasharray="6 7" d="M211 308Q208 366 255 378M314 284L287 326"/>'+
 '<path fill="#fff5c3" d="M346 272Q441 238 477 315L502 370Q492 386 464 380Q430 407 399 387Q378 404 348 389L319 364Z"/>'+
 '<path fill="url(#lemonCheck)" stroke="#874624" stroke-width="4" d="M348 272Q432 242 467 301L495 351Q447 396 324 355Z"/>'+
 '<path fill="none" stroke="#fff9e0" stroke-width="8" d="M330 349Q426 386 488 348"/>'+
 '<path fill="#16847e" d="M323 263L346 271L330 364L311 340Z"/>'+
 '<path fill="#fffcdd" d="M224 314H270L263 343Q243 362 225 342Z"/>'+
 daisy(345,290,1.08)+daisy(380,273,.72)+daisy(243,327,.51)
}
function strawberryDress(){
 return bodice('#ec3261','#fff7ed')+
 '<path fill="#fffbed" d="M352 276Q456 243 483 336L494 387Q472 408 449 398Q435 416 409 404Q383 420 366 403Q340 412 327 391Z"/>'+
 '<path fill="url(#berrySatin)" d="M347 271Q393 255 439 279Q471 296 491 376Q422 403 325 374Z"/>'+
 '<path fill="#890039" opacity=".4" stroke="none" d="M367 279L343 375L372 383ZM390 273L395 388H424ZM413 279L453 382L476 376Z"/>'+
 '<g fill="#fff7eb" stroke="none">'+[[224,324],[245,356],[273,317],[304,290],[361,362],[388,329],[418,368],[447,318],[465,351],[418,292]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="8"/>').join('')+'</g>'+
 '<path fill="#fff4e6" d="M330 264L356 270L341 376L316 346Z"/>'+
 backBow(348,278,'#fffdf1','#ffafc4','#f52c4e',.86)+
 '<path fill="#3ba776" stroke="#155737" stroke-width="3" d="M333 271L342 260L348 266L359 255L363 273L351 271L348 278L344 271Z"/>'
}
function lagoonDress(){
 return bodice('url(#seaSilk)','#c7fff9','strap')+
 '<path fill="#8561d7" d="M345 268Q440 246 471 312Q490 336 509 341Q508 370 482 373Q471 405 442 392Q416 422 387 400Q354 416 326 379Z"/>'+
 '<path fill="#50ecdc" stroke="#155074" d="M347 268Q442 246 472 311L496 338Q478 358 455 346Q462 388 418 366Q396 400 373 370Q332 394 321 358Z"/>'+
 '<path fill="url(#seaSilk)" stroke="#135764" d="M348 267Q439 249 474 320Q457 336 434 324Q428 351 400 337Q381 362 363 342Q339 360 326 334Z"/>'+
 '<path fill="none" stroke="#efffff" stroke-width="9" stroke-dasharray="1 12" d="M212 294Q263 320 316 268M327 342Q363 288 392 268"/>'+
 '<g transform="translate(356 301)" stroke="#662b7c" stroke-width="4"><path fill="#ffa8e6" d="M-10 26Q-62 1-36-14Q-39-37-15-30Q0-53 16-30Q40-35 37-12Q60 5 10 26Z"/><path stroke="#b851a3" fill="none" d="M0 17L0-28M-4 18L-26-16M4 18L27-16"/><circle cy="20" r="13" fill="#fff8d8"/></g>'
}
function royalDress(){
 return bodice('#282266','#ffcc57')+
 '<path fill="#ffcc5e" d="M345 268Q448 244 475 324L509 393Q446 443 321 385Z"/>'+
 '<path fill="url(#royalVelvet)" d="M345 269Q441 243 466 313Q488 373 505 380Q432 434 320 373Z"/>'+
 '<path fill="#aa68ec" stroke="#ffda79" stroke-width="7" d="M344 273Q420 252 462 307Q393 300 336 370Z"/>'+
 '<path fill="#ffe99c" stroke="none" d="M418 321Q398 369 452 369Q427 400 400 373Q378 344 418 321Z"/>'+
 '<path fill="#fff0b0" stroke="none" d="M450 319L456 335L470 341L455 346L450 361L444 346L431 341L444 335ZM367 348L371 362L385 366L371 371L367 384L362 371L350 366L362 362Z"/>'+
 '<path fill="#fff8eb" d="M202 265Q258 300 312 241L335 266Q297 324 262 309Q224 340 201 293Z"/>'+
 jewel(260,300,'#e62985')+backBow(350,269,'#ffc752','#d97d23','#70e8ff',.78)
}
// Conjuntos de Coco. Los puños siguen el contorno de las patas y dejan libres las patitas.
function cuffs(base,trim){
 return '<g class="foreJoint"><path fill="'+base+'" d="M288 427L337 420L327 482L289 488Z"/><path fill="none" stroke="'+trim+'" stroke-width="8" d="M294 461L326 456M294 474L324 469"/></g>'+
 '<g class="hips"><g class="hock"><path fill="'+base+'" d="M464 431L492 425L498 476L470 479Z"/><path fill="none" stroke="'+trim+'" stroke-width="8" d="M471 455L491 452M473 468L492 465"/></g></g>'
}
function heroCape(){
 return '<path fill="#42238a" d="M298 246C375 213 415 286 513 244L480 295L515 326Q415 308 355 386Z"/>'+
 '<path fill="#a16bff" d="M300 246Q356 215 435 253Q464 267 504 252Q459 289 389 275Q417 302 475 313Q411 304 362 348Z"/>'+
 '<path fill="none" stroke="#ffca4c" stroke-width="9" d="M360 370Q414 312 499 321L469 294"/>'+
 bodice('#5932af','#ffc74d','strap')+
 '<path fill="#f34173" d="M198 266Q257 294 316 242L333 269Q265 325 203 295Z"/>'+
 '<path fill="#ffcf39" stroke="#fff1a7" d="M255 288L268 314L299 316L277 337L283 367L255 352L227 367L233 338L212 317L242 314Z"/>'+
 '<path fill="#fff9dc" stroke="none" d="M254 298L256 335L227 321L247 320Z"/>'
}
function sailorOutfit(){
 return '<path fill="#143576" d="M204 264L305 244Q353 289 423 268L445 366L333 397Q316 327 275 389Q174 392 204 264Z"/>'+
 '<path fill="none" stroke="#fffdf3" stroke-width="14" d="M352 281L364 379M384 282L397 373M417 281L429 364M208 339L275 354M218 366L262 377"/>'+
 '<path fill="#fffdf4" d="M201 259Q252 279 305 241L369 275L339 334L278 303L232 334Z"/>'+
 '<path fill="none" stroke="#305db6" stroke-width="6" d="M211 277L233 321L274 294L335 320L355 281"/>'+
 '<path fill="#eb2443" d="M251 291L285 288L272 308L294 354L266 344L245 365L253 310Z"/>'+
 '<path fill="none" stroke="#ffe47b" stroke-width="6" d="M392 307L397 350M379 326L408 322M375 338Q398 365 418 331"/><circle cx="392" cy="305" r="7" fill="#ffe47b"/>'
}
function raceOutfit(){
 return cuffs('#be1242','#fff7ca')+
 '<path fill="url(#berrySatin)" d="M199 267Q268 290 312 245Q351 282 410 268Q475 284 470 366L362 381L341 418L280 427L259 383L208 388Q189 351 199 267Z"/>'+
 '<path fill="#691c48" d="M206 336L269 366L345 341L466 323L470 366L357 381L341 415L285 422L254 381L209 388Z"/>'+
 '<path stroke="#fff2bd" stroke-width="10" fill="none" d="M331 270L283 391M350 274L303 393M284 413L338 403M214 376L248 372M355 368L464 351"/>'+
 '<path fill="#ee3652" d="M290 257Q331 198 382 267Q345 300 288 290L229 302L208 272Z"/>'+
 '<path fill="#8f1645" stroke="none" d="M307 262Q332 227 364 260Q344 280 307 262Z"/>'+
 '<path fill="#fff" d="M366 285L443 282L442 301L408 348L381 350L414 303L366 306Z"/><path stroke="#ffd04a" stroke-width="7" d="M234 302L225 338M252 301L255 341"/>'
}
function trailOutfit(){
 return '<path fill="#2c6758" d="M202 271L310 246Q334 278 413 266L446 359L355 397Q318 341 270 398Q186 383 202 271Z"/>'+
 '<path fill="#dd9c46" d="M202 266L245 295L267 398Q184 385 202 266ZM312 240L263 299L277 371Q310 321 348 386L435 368L430 266Q371 284 312 240Z"/>'+
 '<path fill="none" stroke="#fff1a6" stroke-width="8" d="M205 315L243 346M312 253L278 306L290 338M344 310L429 302"/>'+
 '<path fill="#278574" d="M195 264Q263 288 304 239L328 259L248 331Z"/>'+
 '<g transform="rotate(-7 390 315)"><rect x="346" y="270" width="102" height="96" rx="19" fill="#92502c"/><path fill="#f1bc64" d="M343 287Q351 260 391 265L446 267L452 304L399 323L344 309Z"/><rect x="388" y="294" width="22" height="50" rx="5" fill="#623629"/><rect x="383" y="306" width="32" height="20" rx="4" fill="none" stroke="#ffdb74" stroke-width="7"/></g>'+
 '<circle cx="266" cy="288" r="20" fill="#ffdc72"/><path fill="#b82b2d" stroke="none" d="M276 272L269 293L255 302L260 281Z"/>'
}
function jadeOutfit(){
 return cuffs('#242044','#2edcb8')+
 '<path fill="#232342" d="M198 261L319 248Q349 278 409 270L439 372L358 383L340 419L279 425L259 382L210 399Q188 355 198 261Z"/>'+
 '<path stroke="#5d5994" stroke-width="9" fill="none" d="M355 291L400 363M379 282L422 352M365 341L401 292M287 409L340 399"/>'+
 '<path fill="url(#seaSilk)" d="M197 261L221 266L332 391L294 397ZM299 239L327 259L222 379L205 352Z"/>'+
 '<path fill="#f74365" d="M330 267L362 271L372 382L338 393Z"/>'+
 '<path fill="#fe5974" d="M338 298Q397 256 425 280L402 295L443 301Q397 329 351 315Z"/>'+
 '<path fill="#197568" d="M200 259Q256 288 314 237L327 259Q258 318 201 290Z"/>'+jewel(349,306,'#29edb8')
}
function moonOutfit(){
 return cuffs('#f0f8ff','#3ebbf4')+
 '<path fill="#effaff" d="M198 260Q248 277 305 239Q328 276 412 266Q470 280 476 380L409 397L359 375L342 425L280 432L260 394L206 398Q179 320 198 260Z"/>'+
 '<path fill="#7f9ad1" d="M200 264Q277 291 313 237L341 267Q285 328 195 298Z"/>'+
 '<path fill="none" stroke="#29dfff" stroke-width="10" d="M207 282Q278 299 321 256M287 407L338 400M413 384L468 369"/>'+
 '<rect x="213" y="314" width="63" height="54" rx="10" fill="#31355d"/><path stroke="#57ebff" stroke-width="9" d="M225 329H260"/><circle cx="234" cy="349" r="8" fill="#ff6943"/><circle cx="257" cy="349" r="8" fill="#ffe563"/>'+
 '<circle cx="390" cy="319" r="51" fill="#35307e" stroke="#8195cd" stroke-width="9"/><circle cx="390" cy="319" r="26" fill="#f38bbf"/><ellipse cx="390" cy="319" rx="43" ry="10" transform="rotate(-28 390 319)" stroke="#ffe089" stroke-width="7" fill="none"/><path stroke="#ff754d" stroke-width="12" d="M298 367L340 354M297 385L341 374"/>'
}
function jewel(cx,cy,color){
 return '<g transform="translate('+cx+' '+cy+')"><path fill="'+color+'" stroke="#fff1ba" d="M-23 -7L-12 -20H12L23 -7L0 22Z"/><path stroke="white" fill="none" stroke-width="3" d="M-12-10H7L-1 7"/></g>'
}
const dresses=[
 {id:'lemonSilk',name:(gemEnglish?localWord("Lemon sun"):'Sol de limón'),price:5,art:lemonDress()},
 {id:'berryBall',name:(gemEnglish?localWord("Strawberries & cream"):'Fresa y nata'),price:11,art:strawberryDress()},
 {id:'lagoonGown',name:(gemEnglish?localWord("Turquoise mermaid"):'Sirena turquesa'),price:18,art:lagoonDress()},
 {id:'royalGown',name:(gemEnglish?localWord("Midnight queen"):'Reina de medianoche'),price:28,art:royalDress()}
]
const eclipseSuit={id:'eclipseGuard',name:(gemEnglish?localWord("Eclipse Guardian"):'Guardiana del Eclipse'),price:0,legendary:true,
 art:cuffs('#241653','#ffcd57')+bodice('#281954','#ffda7d','strap')+
 '<path fill="#41238a" stroke="#ffda76" stroke-width="6" d="M296 249Q369 228 412 249Q469 281 494 253L474 299L506 336Q434 319 375 392L342 354Z"/>'+
 '<path fill="#874add" d="M309 254Q385 238 416 265L470 272Q414 276 383 342L369 370Z"/>'+
 '<path fill="#25174d" d="M322 261Q396 256 470 311Q416 305 378 357Z"/>'+
 '<path fill="none" stroke="#ffc451" stroke-width="6" d="M207 293Q270 326 327 263M216 327Q244 354 287 320"/>'+
 '<circle cx="390" cy="298" r="36" fill="#ffdd70"/><circle cx="401" cy="289" r="29" fill="#30185f"/>'+
 '<path fill="#fff6c1" d="M412 258L418 280L437 287L418 292L412 312L406 292L387 287L406 280ZM362 306L366 317L376 321L366 325L362 336L358 325L347 321L358 317Z"/>'+
 jewel(254,307,'#46f8ee')+backBow(330,260,'#44e8e2','#007898','#ffdf61',.68)}
const islandSuit={id:'islandQueen',name:(gemEnglish?localWord("Queen of the Islands"):'Soberana de las Islas'),price:0,vaultOnly:true,
 art:cuffs('#004c60','#ffda63')+bodice('#004c60','#ffda63','strap')+
 '<path fill="#017c91" stroke="#ffda63" stroke-width="8" d="M296 249Q369 228 412 249Q469 281 494 253L474 299L506 336Q434 319 375 392L342 354Z"/>'+
 '<path fill="#10c6b0" d="M309 254Q385 238 416 265L470 272Q414 276 383 342L369 370Z"/>'+
 '<path fill="none" stroke="#fff4cc" stroke-width="8" stroke-dasharray="2 10" d="M207 293Q270 326 327 263"/>'+
 jewel(254,307,'#ff2663')+pin(397,295,'#ffe898',.91)}
const suits=[islandSuit,eclipseSuit,
 {id:'trackSuit',name:(gemEnglish?localWord("Racing gear"):'Equipo veloz'),price:7,art:raceOutfit()},
 {id:'explorerSuit',name:(gemEnglish?localWord("Explorer"):'Exploradora'),price:13,art:trailOutfit()},
 {id:'ninjaSuit',name:(gemEnglish?localWord("Jade ninja"):'Ninja de jade'),price:20,art:jadeOutfit()},
 {id:'cosmicSuit',name:(gemEnglish?localWord("Lunar pilot"):'Piloto lunar'),price:30,art:moonOutfit()}
]
catalog.dress.push(...dresses,...suits)
catalog.prop.push(
 {id:'potion',name:(gemEnglish?localWord("Lucky potion"):'Poción de suerte'),price:6,art:luckBottle()},
 {id:'camera',name:(gemEnglish?localWord("Retro camera"):'Cámara retro'),price:12,art:retroCamera()},
 {id:'treasureBox',name:(gemEnglish?localWord("Pirate chest"):'Cofre pirata'),price:19,art:pirateChest()},
 {id:'jetpack',name:(gemEnglish?localWord("Rocket pack"):'Mochila cohete'),price:25,art:rocketPack()}
)
// Escenarios exclusivos. Una sola ilustración alimenta la tienda, el probador y la partida.
const specialScenes=[
 {id:'lotusLake',name:(gemEnglish?localWord("Lotus lake"):'Lago de lotos'),price:9,sky:'linear-gradient(#54369c,#ff99aa 60%,#ffdd88)'},
 {id:'sugarKeep',name:(gemEnglish?localWord("Sugar castle"):'Castillo de azúcar'),price:16,sky:'linear-gradient(#3da4f5,#8ce5ff 45%,#ffcbe9)'},
 {id:'crystalHollow',name:(gemEnglish?localWord("Crystal cave"):'Gruta de cristal'),price:24,sky:'radial-gradient(ellipse at 50% 45%,#2795be,#282066 62%,#120c31)'},
 {id:'ringWorld',name:(gemEnglish?localWord("Golden orbit"):'Órbita dorada'),price:32,sky:'linear-gradient(145deg,#160e45,#653599 56%,#e65990)'}
]
const sceneryMarkup=new Map(),retireScene=new WeakMap()
function fillScene(svg){
 const markup=sceneryMarkup.get(svg.id)
 if(markup&&!svg.firstChild)svg.innerHTML=markup
 return svg
}
function copyScene(svg){
 const copy=svg.cloneNode(false)
 copy.innerHTML=sceneryMarkup.get(svg.id)
 return copy
}
function buildScenery(){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const group=(cls,art)=>`<g class="${cls}">${art}</g>`
 const at=(x,y,s,art,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`
 const path=(fill,d,extra='')=>`<path fill="${fill}" d="${d}" ${extra}/>`
 const line=(color,w,d)=>path('none',d,`stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`)
 const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
 const dot=(x,y,r,c)=>oval(x,y,r,r,c)
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const defs=$('cocoFur').parentNode
 function grad(id,list,radial=''){
  const tag=radial?'radialGradient':'linearGradient'
  defs.insertAdjacentHTML('beforeend',`<${tag} id="bg-${id}" ${radial||'x2="0" y2="1"'}>${list.map((c,i)=>`<stop offset="${i/(list.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`)
  return `url(#bg-${id})`
 }
 const glow=grad('glow',['#fffce7c9','#fff1ad40','#fff3ba00'],'cx=".5" cy=".5" r=".5"')
 const orb=grad('orb',['#fffdd3','#ffbd5b','#fc5b63','#a23375','#382358'],'cx=".28" cy=".16" r=".9"')
 const blue=grad('blue',['#ecffff','#44eaff','#4185ff','#41278e','#0f1746'],'cx=".34" cy=".23" r=".8"')
 const icing=grad('icing',['#fffef7','#ffe2ed','#ffb8da'])
 const sun=(x,y,r,c='#fff7bd')=>dot(x,y,r*3.4,glow)+dot(x,y,r,c)
 const spark=path('#fffce7','M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12')
 const stars=(n,h=500)=>group('skyGlint',repeat(n,i=>{
  const x=9+(i*433)%1191
  const body=at(x,9+(i*i*31+43*i)%h,.25+(i%6)*.12,i%3?dot(0,0,2.4,'#ffffffcd'):spark)
  return x<360||x>840?group('outerSky',body):body
 }))
 const side=(sign,art)=>group(sign?'skyRight':'skyLeft',art)
 const cloud=path('#fff','M-132 0Q-141-23-98-28Q-86-66-45-52C-19-121 70-94 72-40Q115-50 128-13Q168-14 177 0Z')
 const clouds=(opacity=.6)=>`<g opacity="${opacity}">`+group('skyBreeze',group('outerSky',at(75,197,.91,cloud))+at(451,95,.48,cloud)+at(941,296,1.22,cloud)+group('outerSky',at(1150,117,.66,cloud)))+group('skySlow',at(354,333,.8,cloud)+at(704,159,.6,cloud)+group('outerSky',at(1150,342,.48,cloud)))+'</g>'
 const hills=(far,near)=>path(far,'M0 413Q122 251 339 437T716 444Q995 237 1200 405V700H0Z')+path(near,'M0 482Q211 372 489 512Q799 602 971 455Q1111 384 1200 443V700H0Z')
 const dune=(c,y)=>path(c,`M0 ${y}Q194 ${y-101} 460 ${y+14}T907 ${y-8}Q1064 ${y-90} 1200 ${y-50}V730H0Z`)
 const pine=c=>path(c,'M-7 51V-32H-60L-30-76H-49L-16-127H-32L0-193L32-127H16L49-76H30L60-32H7V51Z')
 const wood=(y,c,s)=>repeat(22,i=>at(i*60-25,y+Math.round(Math.sin(i*.48)*32),s*(.55+(i*7%11)/17),pine(c)))
 const water=(y,c1,c2,id)=>box(0,y,1200,710-y,grad(id,[c1,c2]))+group('skyRipple',repeat(49,i=>box((i*317)%1200,y+7+(i*73)%(693-y),14+(i*29)%80,2+i%4,'#fff6ee4a',4)))
 const reflections=(x,y,color)=>group('skyGlint',repeat(13,i=>box(x-95+(i*23)%74,y+12*i,155-(i*33)%104,7-i%4,color,6)))
 const birds=group('skySlow',repeat(5,i=>at(90+i*51,150+Math.abs(i-2)*22,.5+(i%3)*.17,line('#6f2e55',6,'M-31-9Q-14-14 0 5Q15-16 30-10'))))
 const lolli=(x,y,s,a)=>at(x,y,s,group('skySway',box(-10,0,20,343,'#fff3d4',9)+dot(0,0,95,'#d72f84')+dot(0,-6,92,icing)+line('#ff4283',22,'M0-6C23-33 40 14 9 23C-30 37-54-18-22-43C25-79 86-27 56 26C17 93-78 57-77-5Q-78-63-22-82')+oval(-32,-64,23,9,'#ffffff99')),a)
 const bonbon=(x,y,s,c)=>at(x,y,s,path(c,'M-19 0L-64-30V30ZM19 0L64-30V30Z')+oval(0,0,36,28,c)+line('#fffcdf',9,'M-19 16L-6-21M5 22L19-15'),-19)

 // Capas del paisaje en coordenadas 1200 × 700. Las animaciones se agrupan por plano.
 const ring=(r,c,w)=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 const rainbow=at(610,550,1,repeat(6,i=>line(['#ff699f','#ffb04e','#ffed88','#63f1c5','#6ddafa','#cf93ff'][i],19,`M-${478-i*18} 0a${478-i*18} ${478-i*18} 0 0 1 ${956-i*36} 0`)))
 const cookie=dot(0,0,50,'#ae4976')+dot(0,-6,48,'#ffb96b')+dot(0,-9,43,'#ffdda0')+
  repeat(6,i=>at(0,-7,1,dot(0,-29,6,'#894359'),i*60))+path('#df3976','M0 13C-42-13-11-31 0-17C11-31 42-13 0 13')
 const jellyColor=grad('jelly',['#ffebff','#f896edb8','#9675ff55'])
 const jelly=group('skyFloat',dot(0,0,115,glow)+repeat(5,i=>line('#ffe0fbac',5,`M${i*20-40} 0q-19 25 0 51t-6 ${38+i%3*13}`))+
  path(jellyColor,'M-63 2C-58-93 58-93 63 2Q48 24 31 4Q16 24 0 4Q-16 24-31 4Q-48 24-63 2Z','stroke="#ffcdfb" stroke-width="3"')+
  line('#fff5fe',6,'M-42-26Q-34-45-14-50')+dot(28,-26,5,'#fff'))
 const fan=(color,accent)=>repeat(9,i=>at(0,0,.7+(i*7%5)*.11,path(i%2?color:accent,'M0 0Q-53-77 0-165Q28-79 0 0'),i*18-72))
 const sand=repeat(27,i=>oval(i*53%1200,662+i*17%44,7+i%8,4,'#aaaafa57'))
 const streaks=group('skySlow',repeat(11,i=>oval((i*347)%1200,64+i*19,46+(i*87)%149,2+i%4,'#ffe9b439')))
 const beacon=group('skyGlint',path('#fff0ad56','M0 0L846-131V42Z')+line('#fff6deaa',2,'M0 0L846-131'))
 const wheel=line('#281548',15,'M-69 190L0 0L69 190')+group('turnWheel',
  ring(140,'#211451',12)+ring(140,'#ff91cd',5)+ring(108,'#baa4ff',3)+
  repeat(16,i=>at(0,0,1,line('#ffbeddab',3,'M0 0V-140')+dot(0,-140,14,'#291459')+dot(0,-140,9,i%2?'#ffcd76':'#7efcff'),22.5*i))+
  dot(0,0,44,glow)+ring(28,'#ffacdd',6)+at(0,0,1.8,spark))
 const bridgeLights=repeat(24,i=>dot(i*51,555,22,glow)+dot(i*51,555,4,'#ffe690'))
 const curtains=group('skySlow',path(grad('polar',['#843cff00','#69ffff24','#7bffc899']),'M-80-30H1260V136Q980 25 709 168T-80 95Z')+
  repeat(36,i=>box(36*i-35,-80,6+i%4*3,181+49*Math.sin(i/4),'#a2ffd91a',6)))
 const lodge=box(-76,-87,150,90,'#743e64')+box(29,-134,23,60,'#502f62')+path('#412955','M-99-81L0-164L100-81Z')+
  line('#efffff',19,'M-100-80L0-164L100-80')+box(-14,-49,28,52,'#34274c')+
  repeat(2,i=>at(i?47:-47,-43,1,dot(0,0,67,glow)+box(-15,-18,30,36,'#ffdf76',4)+line('#a55a55',4,'M0-18V18M-15 0H15')))+
  dot(0,-103,14,'#ffd172')+line('#f6feff',9,'M-80 1Q-25-10 0 0T79-1')
 const lamp=group('skyLotus',line('#1a4b41',4,'M0-277V-20')+dot(0,0,104,glow)+path('#ffcd56','M-21-26H21L15 25H-15Z')+
  path('#11333f','M-29-24L0-51L29-24ZM-20 22H20V31H-20Z')+dot(0,2,12,'#fffee6'))
 const vane=group('turnWheel',repeat(4,i=>at(0,0,1,path('#fffcdf','M0-5L-12-71L9-94L13-40Z','stroke="#9c4961" stroke-width="4"'),i*90))+dot(0,0,10,'#824972'))
 const mill=path('#fff6db','M-36 0L-19-127H19L36 0Z')+path('#db4467','M-35-124L0-164L35-124Z')+box(-9,-32,18,32,'#633966',8)+at(0,-105,1,vane)
 const oasis=path(grad('lagoon',['#f3d996','#40cbca','#326597']),'M-8 565Q117 519 371 570T731 548Q981 483 1204 545V650H-8Z')+
  group('skyRipple',repeat(17,i=>box(i*317%1200,558+i*13%45,30+i*11%94,3,'#fff7bd9c',2)))
 const neonPalm=path('#271040','M0 0Q-33-97 0-203Q-64-205-106-137Q-97-204-43-220Q-111-244-149-209Q-106-276-15-236Q-81-309-122-288Q-75-340 8-242Q78-324 114-276Q72-286 37-231Q117-262 147-204Q106-232 51-210Q111-182 87-131Q59-200 22-199Q-13-131 22 0Z','stroke="#ff69d8" stroke-width="5"')
 const mist=grad('mist',['#ffb78796','#e840b84a','#7f44d000'],'cx=".5" cy=".5" r=".5"')
 const nebula=repeat(20,i=>oval(65*i,524-20*i+Math.sin(i)*68,220,155+i%4*16,mist))+
  repeat(148,i=>dot(i*479%1200,(i*733)%700,1+i%3*.45,'#ffe4d5a6'))
 const satellite=group('skyFloat',line('#ffcb81',9,'M-94 0H94')+repeat(2,i=>at(i?72:-72,0,1,box(-39,-24,78,48,'#8fe6ff',5)+repeat(3,j=>box(-35+j*24,-20,21,40,'#4b50c6',2))))+
  box(-25,-36,50,72,'#e6efff',9)+box(-25,13,50,16,'#ff9964')+path('#99c9ff','M-43-59Q0 3 43-59Z')+line('#fff',5,'M0-41V-78')+dot(0,-78,9,'#ff9379'))
 const art={}
 art.sky=rainbow+stars(56)+clouds(.85)+hills('#b683ec','#f789c4')+dune('#ffb8d5',514)+
 side(0,lolli(160,343,1,-14))+side(1,lolli(1052,386,.87,13))+
 dune('#ec509e',607)+path(icing,'M0 607Q194 506 460 621T907 599Q1064 517 1200 557V610Q1165 651 1134 605Q1082 579 1075 637Q1064 686 1027 631Q1008 591 943 632Q649 760 366 646Q312 623 283 656Q248 691 227 633Q201 588 137 619Q84 665 63 620L0 657Z')+
 repeat(35,i=>at((i*139)%1200,590+(i*97)%109,1,box(-10,-4,20,8,['#fc539c','#58cec4','#ffbe43','#9354ca'][i%4],4),i*37))+bonbon(308,535,.88,'#30cfc7')+bonbon(854,551,.7,'#ffb222')
 art.sky+=side(0,at(63,543,.86,cookie,-20))+side(1,at(1112,507,.7,cookie,16))
 const fish=(x,y,s,c)=>at(x,y,s,path(c,'M-38 0L-75-30Q-60 0-75 29Z')+oval(0,0,50,27,c)+path('#fff4bc','M-22-24Q-40 0-22 24L-7 27Q-20 1-7-27ZM10-26Q-1 0 10 26L21 24Q10 0 21-24Z')+dot(33,-5,6,'#163454')+dot(35,-7,2,'white'))
 const coral=(x,y,s,c)=>at(x,y,s,line(c,23,'M0 0Q6-68-8-137M-1-62Q-63-54-58-133M-49-91Q-90-86-89-118M-5-101Q41-105 32-166M-1-39Q66-44 66-123M59-79Q100-77 96-121M-9-124L-28-164')+line('#fff5',5,'M-6-12L-7-61M-66-117L-64-129M23-145L24-161'))
 art.reef=group('skyRipple',repeat(23,i=>oval(i*169%1200,i*27%62,45+i%7*9,3+i%3,'#dafff986')))+group('skySlow',repeat(8,i=>path('#cefffc24',`M${i*191} 0h${29+i%4*32}l-164 583h-153Z`)))+hills('#0b7396','#16588b')+
 group('skyShoal',fish(160,210,1,'#ff9760')+fish(266,281,.66,'#ffb341')+fish(78,324,.54,'#ff796a')+at(1060,315,1,'<g transform="scale(-1 1)">'+fish(0,0,1.05,'#e778cf')+fish(110,75,.62,'#ffab3d')+'</g>'))+
 dune('#103c75',593)+coral(51,631,1.32,'#cf60ac')+coral(1122,594,1.43,'#ff6879')+coral(950,683,.8,'#26c7be')+coral(355,657,.68,'#ff9b67')+dune('#112354',679)+
 group('skyRise',repeat(34,i=>`<circle cx="${(i*137)%1200}" cy="${(i*i*53+i*91)%850}" r="${4+i%12}" fill="#b9ffff15" stroke="#dcffff99" stroke-width="2"/>`))
 art.reef+=at(923,164,.75,jelly,12)+at(1031,91,.38,jelly,-9)+sand+at(172,709,.89,fan('#047e90','#12b9ae'))+at(1150,720,1.1,fan('#0d769c','#31b6c0'))
 art.dusk=streaks+sun(955,333,104)+clouds(.21)+path('#cf5771','M0 288L153 335L267 307L475 421L687 380L845 405L1200 308V700H0Z')+water(409,'#fd956c','#763976','bay')+reflections(949,418,'#ffe09daa')+birds+
 path('#682659','M0 398L133 360L213 387L259 445L439 487L0 504ZM1200 426L1137 439L1095 484L988 504L1200 513Z')+
 side(0,at(154,376,1,at(0,-144,1,beacon)+path('#ffedd3','M-30 0L-16-130H16L31 0Z')+path('#e14a57','M-25-37L-21-66L22-86L24-55Z')+box(-19,-157,38,31,'#ffde6e')+path('#592350','M-33-157L0-186L33-157ZM-31-131H31V-120H-31Z')+dot(0,-144,40,glow)))+
 dune('#391b48',667)+at(1010,541,.93,group('skyFloat',path('#512054','M-44 0H44L26 16H-25Z')+path('#ffebc1','M-4-89V-6H-42ZM3-67L38-7H3Z')))


 art.dusk+=repeat(9,i=>at(i%2?1220-i*22:i*18,671+i%3*13,1.27-i*.097,pine('#32163e')))
 const city=(y,c,windows)=>repeat(22,i=>{
  const h=65+(i*109)%206,x=59*i-12
  const panes=repeat(3,j=>repeat(Math.floor(h/28),k=>(i*j+k*3)%5<3?`M${10+17*j} ${10+26*k}h8v12h-8Z`:''))
  return at(x,y-h,1,box(0,0,65,h+9,c)+box(9,-12,39,16,c)+box(16,-33,3,33,c)+path(windows,panes))
 })
 const crescent=path('#fff0ad','M21-74A83 83 0 1 0 76 48A85 85 0 0 1 21-74')
 art.night=stars(121)+side(1,at(1004,151,1,dot(0,0,188,glow)+crescent))+clouds(.085)+city(528,'#653886','#ffabce88')+city(628,'#261958','#ffdc78')+group('cityWheel',at(183,360,1,wheel))+
 water(616,'#8244a3','#251e57','canal')+reflections(1005,619,'#ffe09e85')+
 line('#190e35',16,'M0 567H1200')+line('#190e35',7,'M0 456Q143 553 213 339Q575 696 982 339Q1065 534 1200 456M213 296V580M982 296V580')+bridgeLights
 const peak=(x,y,s,a,b)=>at(x,y,s,path(a,'M-291 378L0 0L295 378Z')+path(b,'M0 0L295 378L-26 378L41 207L-17 173Z')+path('#e9feff','M-123 161L0 0L118 152L47 121L21 156L-28 97L-82 155L-74 115Z'))
 art.ice=curtains+stars(82,297)+group('skySlow',path(grad('aurora',['#74f5ff00','#72ffd8b8']),'M-100-100H1300V156C889 357 765-63 390 176Q173 287-100 139Z')+path('#fbdbff30','M0 112Q327 229 627 62Q438 265 0 163Z'))+
 peak(480,248,1.3,'#7ebee8','#548bdd')+peak(830,205,1.28,'#72bdfc','#4373c7')+peak(178,168,1.27,'#70a4ef','#4354ab')+peak(1102,112,1.49,'#7cbafc','#4348a7')+
 dune('#b8f5ff',565)+wood(661,'#253e8c',.84)+path('#253e8c','M0 650Q316 611 571 650T1200 620V700H0Z')+dune('#eefcff',680)+side(1,at(1010,616,.98,lodge))+group('skySnow',repeat(105,i=>dot((i*1777)%1200,(i*133)%875-175,2+i%4,'#fff9')))
 const mushroom=(x,y,s,c)=>at(x,y,s,dot(0,0,126,glow)+path('#ffe3b8','M-18 17Q-14 50-30 98H29Q13 42 21 15Z')+oval(0,15,73,25,'#ffc399')+path(c,'M-79 14Q-21-118 58-26L82 14Q-9-3-79 14Z')+dot(-24,-24,14,'#fff3be')+dot(26,-30,10,'#fff3be'))
 const trunk=path('#07374b','M-10-10H125Q174 98 119 246L263 108L154 282Q88 577 277 695H-10Z')+repeat(7,i=>dot(i*49,-13+(i%3)*36,126-i*7,'#085144'))+line('#227550',9,'M138 70Q195 457 258 72Q305 334 355 16')
 art.grove=box(0,346,1200,152,'#167366')+group('skyBreeze',repeat(7,i=>path('#fff39920',`M${260+i*117} 0h39l-190 545h-91Z`)))+wood(495,'#167366',1.6)+path('#167366','M0 425Q260 393 513 451T966 425L1200 458V700H0Z')+dune('#258369',529)+path('#93edcf','M615 487Q376 530 609 591Q735 634 392 700H812Q847 626 640 566Q461 521 615 487Z')+trunk+'<g transform="translate(1200 0) scale(-1 1)">'+trunk+'</g>'+dune('#063e4d',666)+side(0,mushroom(158,565,1,'#ff4967')+mushroom(263,593,.7,'#ff9590'))+side(1,mushroom(1022,552,1.2,'#ac78ff'))+
 group('skyFloat',repeat(40,i=>at(i*337%1200,120+(i*i*73+i*19)%540,1,dot(0,0,27,glow)+dot(0,0,4,'#fffda5'))))


 art.grove+=side(0,at(183,232,.94,lamp))+side(1,at(941,154,.75,lamp)+at(1067,263,1.1,lamp))+
  repeat(6,i=>at(i<3?i*139:1200-(i-3)*139,729,.52+i%3*.22,fan('#06545b','#118470')))
 const balloon=(x,y,s,c)=>at(x,y,s,group('skyFloat',path(c,'M-21 98C-38 49-104 32-104-39C-104-166 104-166 104-39C104 32 38 49 21 98Z')+path('#fff1bc','M-13 96C-25 34-65 18-65-43Q-64-117 0-132Q-53-81-4 96ZM13 96C25 34 65 18 65-43Q64-117 0-132Q53-81 4 96Z')+path('#92297c42','M-102-20Q0 68 102-20Q90 21 21 98H-21Q-91 20-102-20Z')+line('#fff2d6',4,'M-98-8Q-76 25-53 6Q0 55 53 6Q76 25 98-8')+oval(-48,-81,14,24,'#ffffff8c')+line('#68324f',5,'M-19 96L-14 126H14L19 96')+box(-20,122,40,29,'#ac5241',6)+box(-23,120,46,9,'#ffb554',3)))
 art.flight=sun(698,268,87)+clouds()+hills('#92b7ed','#7688d7')+dune('#4795a5',554)+dune('#62c99b',671)+side(0,balloon(171,209,1,'#f34d84'))+side(1,balloon(1042,330,.89,'#8e51de'))+balloon(813,111,.43,'#ff7844')+balloon(441,356,.32,'#1bc4bf')+group('skySlow',at(21,586,1.8,cloud)+at(1145,600,1.98,cloud))
 art.flight+=at(214,674,.86,mill)+at(357,649,.49,mill)+at(1074,675,.68,mill)+repeat(18,i=>at(i*153%1200,687+i%3*9,.14+i%4*.055,pine('#197d82')))
 const pyramid=(x,y,s)=>at(x,y,s,path('#ffca69','M0 0L-244 264H183Z')+path('#a64256','M0 0L183 264H-33Z')+path('#fff7ab','M0 0L-54 59H40Z')+line('#e78947',5,'M-140 160H-93M-101 176H-60M-87 119H-49'))
 const palm=path('#542349','M-8 0L-30-13Q19-101-10-209Q-86-233-112-171Q-106-225-48-229Q-102-252-138-210Q-96-276-15-236Q-36-286-92-275Q-9-306 0-248Q78-307 105-256Q41-273 16-230Q101-264 131-194Q74-236 18-208Q44-86-8 0')
 art.desert=streaks+stars(53,150)+sun(955,231,123)+clouds(.13)+pyramid(743,287,.89)+pyramid(968,210,1.25)+pyramid(224,176,1.55)+dune('#fcac55',505)+oasis+dune('#df6750',608)+path('#ffc373','M0 608Q133 494 449 620Q120 537 0 654Z')+dune('#8e354d',691)+at(100,697,1.06,palm,-8)+at(1110,665,.84,palm,7)+group('skyBreeze',repeat(12,i=>box((i*329)%1190,520+i*13,91,3,'#ffdc8a8c',2)))
 const gridLines=repeat(27,i=>`M600 416L${(i-13)*160+600} 738`)+repeat(10,i=>`M0 ${423+i*i*3.4}H1200`)
 art.neon=stars(109,381)+side(0,at(226,265,1,dot(0,0,240,glow)+dot(0,0,154,grad('disc',['#ffed7e','#ff4189']))+repeat(9,i=>{const y=i*16-39,w=Math.sqrt(154*154-y*y);return box(-w,y,w*2,i+1,'#9b267e')})))+city(489,'#31136d','#30e1fd')+box(0,437,1200,265,'#170e47')+line('#794de0',3,gridLines)+line('#57edff',5,'M0 437H1200')+line('#ff48b7',7,'M0 660L585 438M1200 660L615 438')+group('skyGlint',line('#51ffff',6,'M25 393L123 293L219 393M900 403L1016 287L1132 403M982 348L1110 203L1238 348'))
 art.neon+=at(88,684,1.25,neonPalm,10)+at(1121,686,1.37,neonPalm,-8)+group('skyGlint',repeat(3,i=>at(600,474+i*54,.6+i*.28,line('#ffabfc',6,'M-90 23L0 0L90 23'))))
 const rings=(x,y,s,angle)=>at(x,y,s,`<ellipse rx="364" ry="78" fill="none" stroke="#ffbf70" stroke-width="33"/>`+dot(0,0,190,orb)+path('#77164766','M-189 8Q0 77 187 15L176 70Q-10 153-182 50Z')+path('#ffedac77','M-156-105Q0-45 152-110Q30-19-178-66Z')+line('#ffcd84',35,'M-364 0A364 78 0 0 0 364 0')+line('#fff2bd',9,'M-364 0A364 78 0 0 0 364 0')+line('#ffa569',4,'M-407 0A407 95 0 0 0 407 0'),angle)
 const comet=group('skyComet',at(1024,132,1,path('#b6fcff99','M0 0L170-78L0 6Z')+dot(0,0,8,'#fff')+dot(0,0,53,glow)))
 art.orbit=nebula+stars(240,698)+group('skySlow',path('#b372ff24','M0 200C330 760 931 65 1200 28C900 290 310 756 0 440Z'))+side(1,rings(995,214,.66,-24))+side(0,dot(134,574,184,blue))+group('skyFloat',dot(265,344,39,orb)+dot(836,581,67,blue))+at(179,170,.8,satellite,-23)+comet


 const lotus=(x,y,s)=>at(x,y,s,oval(0,0,131,18,'#143c69')+oval(0,-5,116,17,'#24a79d')+group('skyLotus',repeat(5,i=>at(0,-9,1,path(i%2?'#ff88bc':icing,'M0 0Q-48-37 0-98Q48-37 0 0'),i*34-68))+oval(0,-24,36,13,'#fff78e')))
 art.lotusLake=stars(56,240)+sun(604,245,132)+clouds(.17)+hills('#a75590','#5b3b8c')+wood(438,'#382864',.7)+path('#382864','M0 400Q200 371 452 408T876 395Q1061 369 1200 396V425H0Z')+water(420,'#a265aa','#252062','lotus')+reflections(620,429,'#ffd3b488')+
 side(0,lotus(159,575,1.19))+lotus(375,491,.43)+lotus(678,667,.8)+side(1,lotus(1019,618,1.2))+lotus(885,485,.55)+birds
 const tower=(x,y,s,c)=>at(x,y,s,box(-73,-4,146,358,icing,12)+box(35,-2,38,343,'#ac65d846')+path(c,'M-96 0Q-11-97 0-174Q25-88 96 0Z')+line('#fff3b7',12,'M-65-38L42-69M-28-92L19-108')+dot(0,-166,17,'#ffb927')+repeat(5,i=>dot(i*35-70,5,20,'#fff9e9'))+box(-31,71,62,93,'#c581c7',30)+box(-20,83,40,67,'#62469b',20)+line('#ffebcf',6,'M0 86V148M-21 118H19'))
 art.sugarKeep=clouds()+stars(56)+hills('#9169cf','#e391d9')+tower(588,218,1.18,'#ed4299')+tower(406,322,.81,'#608df2')+tower(767,318,.83,'#8e5ce6')+box(343,421,513,216,icing)+repeat(14,i=>dot(347+i*39,420,22,'#fff6dd'))+box(519,441,141,214,'#ad4e8d',72)+box(534,455,111,203,'#733977',55)+side(0,tower(181,324,.97,'#e2398b'))+side(1,tower(1026,270,1.09,'#f34c72'))+dune('#f978ad',599)+dune('#ab58c7',682)+lolli(89,478,.57,12)+lolli(1124,441,.62,-10)+bonbon(372,624,.89,'#ffcb41')
 const gemRock=(x,y,s,angle,c)=>at(x,y,s,path(c,'M-62 0V-191L0-298L65-208V0Z')+path('#ffffffa8','M-62-191L0-298L65-208L-9-143Z')+path('#0e166376','M-9-143L65-208V0H-9Z')+line('#cdffffa1',4,'M-62-191L-9-143V0M-9-143L0-298')+at(-47,-184,2,spark),angle)
 const arch=path('#1e184b','M0 0H1200V326L1028 173L909 189L833 87L635 152L432 63L355 137L184 117L0 385Z')
 art.crystalHollow=dot(598,378,354,glow)+arch+repeat(9,i=>gemRock(140*i,0,-(.19+i%3*.13),i%2?7:-12,'#5735ad'))+hills('#4e59b9','#3a2679')+water(493,'#10adcf','#381582','cave')+
 repeat(20,i=>gemRock(i<10?i*45:1200-(i-10)*45,690,(1.48-i%10*.12)*(i%2?.64:1),i<10?15:-16,['#9154f3','#14ced6','#446aff'][i%3]))+dune('#23144b',712)+group('skyFloat',gemRock(607,357,.4,8,'#ed6fe4'))+stars(70,675)
 art.ringWorld=stars(230,680)+dot(663,287,578,glow)+rings(692,258,1.19,-17)+side(0,group('skyFloat',dot(146,360,87,blue)))+comet+path('#6e3268','M0 509L140 413L330 589L595 511L711 564L1044 425L1200 480V700H0Z')+path('#231448','M0 441L115 588L265 532L480 664L766 554L902 615L1200 486V700H0Z')+repeat(14,i=>at(i*91,660-(i%4)*19,1,path('#100d29','M-66 53L0-22L50 11L87 130H-70Z')))

 // En móvil el campo de juego ocupa el centro y deja dos franjas libres.
 const portrait={
  sky:group('skyFloat',bonbon(539,79,.62,'#fa4988')+bonbon(664,52,.4,'#16b6bf')),
  reef:at(707,102,.46,jelly)+group('skyShoal',fish(509,68,.65,'#ffb73a')+fish(614,107,.46,'#ff694b')+fish(648,46,.52,'#ea7799'))+coral(478,728,.8,'#f07983')+coral(729,717,.65,'#52dcca'),
  dusk:at(450,-22,.49,birds)+at(651,665,.76,group('skyLotus',path('#512054','M-44 0H44L26 16H-25Z')+path('#ffebc1','M-4-89V-6H-42ZM3-67L38-7H3Z'))),
  night:city(732,'#140f3c','#ffc676'),
  ice:peak(543,69,.62,'#73bcfc','#5183ca')+peak(692,123,.4,'#a8defa','#5097cb'),
  grove:at(399,-17,.77,trunk)+at(793,0,.7,'<g transform="scale(-1 1)">'+trunk+'</g>')+at(514,108,.65,lamp),
  flight:balloon(636,85,.39,'#ff793d'),
  desert:sun(664,98,57)+pyramid(523,74,.68)+pyramid(632,124,.54)+at(732,715,.57,palm,5),
  neon:line('#ed6fff',5,'M457 105L518 43L584 105L650 43L716 105')+group('skyGlint',line('#46efff',4,'M457 120L518 58L584 120L650 58L716 120')),
  orbit:at(532,93,.49,satellite,-16)+group('skyFloat',dot(659,615,59,orb)),
  lotusLake:stars(26,104),
  sugarKeep:bonbon(567,653,.63,'#50cebe')+bonbon(683,635,.39,'#ff8046'),
  crystalHollow:gemRock(531,711,.37,12,'#27d1fb')+gemRock(652,723,.58,-14,'#9753ee')+gemRock(712,715,.34,11,'#75aefd'),
  ringWorld:group('skyFloat',dot(498,100,36,blue))
 }
 for(const [id,content] of Object.entries(art)){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.id=id
  if(id!=='sky')svg.setAttribute('class','scene')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('viewBox','0 0 1200 700')
  svg.setAttribute('preserveAspectRatio','xMidYMid slice')
  const special=specialScenes.find(scene=>scene.id===id)
  if(special)svg.style.backgroundImage=special.sky
  sceneryMarkup.set(id,content+group('portraitDetail',portrait[id]))
  $('veil').before(svg)
 }

}
buildScenery()
catalog.scene.push(...specialScenes)
const exclusiveShelves={dress:dresses,suit:suits,prop:catalog.prop.filter(item=>item.price),scene:specialScenes}
function decorateBody(dog,choice){
 const body=dog.querySelector('.cocoBody')
 body.querySelector('.clothing')?.remove()
 dog.dataset.prop=choice.prop||'empty'
 dog.dataset.outfit=choice.dress||'plain'
 if(!Number(dog.dataset.hat))putAccessory(dog,'')
 const outfit=catalog.dress.find(item=>item.id===choice.dress)?.art||''
 const prop=catalog.prop.find(item=>item.id===choice.prop)?.art||''
 const art=(outfit?'<g class="hips garment">'+outfit+'</g>':'')+prop
 if(art){
  body.insertAdjacentHTML('beforeend','<g class="clothing">'+art+'</g>')
  const clothing=body.querySelector('.clothing')
  for(const cuff of clothing.querySelectorAll(':scope > .hips > .foreJoint,:scope > .hips > .hips'))clothing.append(cuff)
 }
}
function chosenScene(choice=inventory){return !choice.scene||choice.scene==='auto'?theme.scene:choice.scene}
function loadShop(){
 const raw=localStorage.getItem(shopKey)
 const data=raw===null?{paid:{},gem:'classic',board:'level'}:JSON.parse(raw)
 if(!data?.paid||Array.isArray(data.paid)||typeof data.paid!=='object'||
   !Object.values(data.paid).every(n=>Number.isSafeInteger(n)&&n>0))throw Error((gemEnglish?localWord("Invalid inventory"):'Inventario inválido'))
 for(const type of ['gem','board','dress','prop','scene']){
  if(!catalog[type].some(p=>p.id===data[type]&&canUseItem(p)&&(!p.price||Object.hasOwn(data.paid,p.id))))data[type]=catalog[type][0].id
 }
 return data
}
let inventory={paid:{},gem:'classic',board:'level'},shopOK=true

const purchased=id=>Object.hasOwn(inventory.paid,id)

const discoveries=new Set()
const discoveryPrize=key=>key.startsWith('super_')?10:5
const albumEarnings=()=>[...discoveries].reduce((sum,key)=>sum+discoveryPrize(key),0)
// Las diez marcas de misión son el comprobante permanente de cada cofre.
const chestWon=i=>islandScores(i).every(Boolean)
const vaultComplete=()=>chestRewards.every((_,i)=>chestWon(i))
const chestEarnings=()=>chestRewards.reduce((sum,r,i)=>sum+(chestWon(i)?r.paws:0),0)
// The balance is the sum of unique durable receipts, never a read/modify/write counter.
const prizePrefix='gemita.bonus.v1.'
const prizes={day:5,week:25}
const receipts=new Map()
function readPrizes(){
 const found=new Map()
 try{
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i)
   if(!k?.startsWith(prizePrefix))continue
   const [kind,period]=k.slice(prizePrefix.length).split('.')
   const value=Number(localStorage.getItem(k))
   if(Object.hasOwn(prizes,kind)&&/^\d+$/.test(period)&&k===prizePrefix+kind+'.'+period&&value===prizes[kind])found.set(k,value)
  }
  receipts.clear()
  found.forEach((v,k)=>receipts.set(k,v))
  return true
 }catch{return false}
}
readPrizes()
function bonusTotal(){let total=0;for(const value of receipts.values())total+=value;return total}
const weekStart=day=>day-((day+3)%7)
function prizeStatus(today){
 const monday=weekStart(today)
 const completed=new Set()
 const totals=new Map()
 for(const r of dailyRuns.values()){
  if(r.day<monday||r.day>today)continue
  const sum=totals.get(r.day)||emptyDay(r.day)
  for(const [key] of dailyTasks(r.day))sum[key]+=r[key]
  totals.set(r.day,sum)
 }
 for(const [d,sum] of totals)if(dailyTasks(d).every(([k,,goal])=>sum[k]>=goal))completed.add(d)
 const day=daily.tasks.filter(([key,,goal])=>daily.sum[key]>=goal).length
 const blocked=Array.from(receipts.keys()).some(k=>Number(k.split('.').pop())>today)
 return {day,week:completed.size,monday,completed,blocked}
}
function displayPrizes(){
 const today=daily.today,progress=prizeStatus(today)
 const earned=Array.from(receipts.keys()).some(k=>k.startsWith(prizePrefix+'week.'))
 $('bonusCoco').hidden=!earned
 $('bonusCoco').alt=gemEnglish?localWord('Coco · Weekly champion'):'Coco · Campeona semanal'
 for(const kind of ['day','week']){
  const weekly=kind==='week',max=weekly?7:daily.tasks.length
  const id=weekly?progress.monday:today,button=$(kind+'Claim')
  const claimed=receipts.has(prizePrefix+kind+'.'+id)
  const count=progress[kind]
  const title=weekly?(gemEnglish?localWord('Full days'):'Días completos'):(gemEnglish?localWord('Today’s goals'):'Retos de hoy')
  $(kind+'Progress').textContent=title+' · '+count+'/'+max
  $(kind+'Due').textContent=weekly?(gemEnglish?localWord('Mon–Sun · +25 & Coco badge'):'Lun–dom · +25 e insignia de Coco'):(gemEnglish?localWord('Until midnight · +5 paw prints'):'Hasta medianoche · +5 huellas')
  button.disabled=claimed||count!==max||!dailyOK||progress.blocked
  button.textContent=claimed?(gemEnglish?localWord('✓ Claimed'):'✓ Cobrado'):(gemEnglish?localWord('Claim'):'Reclamar')
  button.setAttribute('aria-label',button.textContent+' · '+title)
  button.dataset.period=String(id)
 }
 $('bonusClock').hidden=!progress.blocked
 $('bonusClock').textContent=gemEnglish?localWord('Check your device date.'):'Comprueba la fecha del dispositivo.'
}
function claimBonus(kind){
 const today=dayNumber(),button=$(kind+'Claim')
 if(today!==daily.today){refreshDaily();scheduleDay();return}
 const progress=prizeStatus(today),id=kind==='week'?progress.monday:today
 const key=prizePrefix+kind+'.'+id
 if(button.dataset.period!==String(id)||!dailyOK||progress.blocked||progress[kind]!== (kind==='week'?7:daily.tasks.length))return
 try{
  if(localStorage.getItem(key)!==null){readPrizes();refreshDaily();return}
  localStorage.setItem(key,String(prizes[kind]))
  if(localStorage.getItem(key)!==String(prizes[kind]))throw Error('receipt')
 }catch{
  $('dailySave').hidden=false
  return
 }
 receipts.set(key,prizes[kind])
 refreshDaily()
 $('prizeMessage').textContent=(gemEnglish?localWord('Great job! +'):'¡Bien hecho! +')+pawsText(prizes[kind])
 $('claimCoco').src='coco-'+wear+'.webp'
 $('closePrize').textContent=gemEnglish?localWord('Continue'):'Continuar'
 const dog=shopPreview('coco',{art:looks[wear][2]})
 dog.querySelector('.cocoSurface')?.remove()
 dog.classList.add('happy')
 $('claimModel').replaceChildren(dog)
 $('champion').textContent=kind==='week'?(gemEnglish?localWord('★ Coco · Weekly champion'):'★ Coco · Campeona semanal'):(gemEnglish?localWord('All daily goals complete'):'Retos diarios completados')
 $('claimDialog').showModal()
 if(!calmEffects())animateUI($('claimStage'),[{transform:'translateY(0)'},{transform:'translateY(-13px) rotate(6deg)'},{transform:'translateY(0)'}],460)
 if(!muted&&!effectsOff)chime(kind==='week'?3:1,true)
}
$('dayClaim').onclick=()=>claimBonus('day')
$('weekClaim').onclick=()=>claimBonus('week')
$('claimDialog').onclose=()=>$('claimModel').replaceChildren()
$('closePrize').onclick=()=>$('claimDialog').close()
window.addEventListener('storage',e=>{
 if(e.key?.startsWith(prizePrefix)){readPrizes();refreshDaily();if(!$('shop').hidden)renderShop()}
})

let comboDate=0,comboDrop=0
const comboLimit=30,prices=[50,30],bankKey='gemita.powers.v1'
const powerText=(es,en)=>gemEnglish?localWord(en):es
const powerName=i=>i?powerText('Coco Piloto','Pilot Coco'):powerText('Coco Dorada','Golden Coco')
const emptyBank=()=>({day:0,total:0,days:{},events:{},bought:[0,0],used:[0,0],runs:{}})
let bank=emptyBank(),bankOK=true
const todayBank=()=>bank.day===dayNumber()?Object.values(bank.events).reduce((a,b)=>a+b,0):0
const comboBank=()=>bank.total
const powerCost=()=>prices.reduce((sum,c,i)=>sum+c*bank.bought[i],0)
const stock=i=>bank.bought[i]-bank.used[i]
function syncBank(){
 try{
  const raw=localStorage.getItem(bankKey)
  const b=raw===null?emptyBank():JSON.parse(raw)
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  const credits=Object.entries(b.days)
  if(credits.some(([d,v])=>!nat(Number(d))||Number(d)>b.day||!nat(v)||v>comboLimit)||
   credits.reduce((sum,[,v])=>sum+v,0)!==b.total||
   Object.values(b.events).reduce((a,v)=>a+v,0)!==(b.days[b.day]||0))throw Error('credits')
  if(!nat(b.day)||!nat(b.total)||!b.events||!b.runs||
   ![b.bought,b.used].every(a=>Array.isArray(a)&&a.length===2&&a.every(nat))||
   b.used.some((n,i)=>n>b.bought[i]||n!==Object.values(b.runs).filter(v=>v===i).length)||
   Object.values(b.events).some(n=>!nat(n)||n>6)||
   Object.values(b.events).reduce((a,v)=>a+v,0)>Math.min(comboLimit,b.total))throw Error('bank')
  bank=b;bankOK=true
 }catch{bankOK=false}
 return bankOK
}
syncBank()
function storeBank(b){
 localStorage.setItem(bankKey,JSON.stringify(b))
 bank=b
}
function walletLock(fn){
 if(!navigator.locks)return Promise.reject(Error('locks'))
 return navigator.locks.request(shopKey,()=>{
  if(!syncBank())throw Error('wallet')
  return fn()
 })
}
function creditCombo(){
 const day=comboDate||dayNumber(),id=runId+'.'+(comboDrop||serial),value=[0,0,1,2,4,6][Math.min(chain,5)]
 return walletLock(()=>{
  if(day<bank.day||day!==dayNumber())return
  const events=day===bank.day?{...bank.events}:{}
  const prior=events[id]||0,delta=Math.min(comboLimit-todayBank(),value-prior)
  if(delta<=0)return
  events[id]=prior+delta
  storeBank({...bank,day,days:{...bank.days,[day]:todayBank()+delta},events,total:bank.total+delta})
  if(!$('shop').hidden)shopBalance()
  if(!$('daily').hidden)refreshDaily()
  if($('powerBox').open)powerRender()
 }).catch(()=>{bankOK=false;progressWarning()})
}
window.addEventListener('storage',e=>{
 if(e.key!==bankKey)return
 syncBank()
 if(!$('shop').hidden)shopBalance()
 if(!$('daily').hidden)refreshDaily()
 if($('powerBox').open&&!powerBusy)powerRender()
})
// The last use and the resulting board share a single durable commit.
function recoveredSession(raw){
 if(!raw||!bank.after)return raw
 const saved=JSON.parse(raw)
 return saved.runId===bank.after.runId&&saved.mission&&saved.mission.helper==null?
 JSON.stringify(bank.after):raw
}
let powerIndexUI=0,powerPlaying=false,powerBusy=false,powerConfirm=false,aim=null
const boxPower=$('powerBox')
function eligiblePower(){
 return questRun&&!questRun.lit&&questRun.helper==null&&!Object.hasOwn(bank.runs,runId)
}
function powerHint(){
 const b=$('buddy'),active=!!eligiblePower()&&state==='running'
 b.classList.toggle('hasPower',active)
 if(active){
  b.setAttribute('role','button');b.tabIndex=0
  b.setAttribute('aria-label',powerText('Usar poder de Coco','Use Coco power'))
 }else{b.removeAttribute('role');b.removeAttribute('tabindex');b.removeAttribute('aria-label')}
}
$('buddy').addEventListener('keydown',e=>{
 if(eligiblePower()&&state==='running'&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();openPowers(true)}
})
$('buddy').addEventListener('click',()=>{if(eligiblePower()&&state==='running')openPowers(true)})
$('powerShop').onclick=()=>openPowers(false)
function openPowers(play){
 syncBank()
 powerPlaying=play;powerConfirm=false;aim=null
 powerIndexUI=stock(0)||!stock(1)?0:1
 if(play){releaseControls();toggle()}
 boxPower.classList.toggle('targeting',play)
 powerRender()
 boxPower.showModal()
}
boxPower.oncancel=e=>{if(powerBusy)e.preventDefault()}
boxPower.onclose=()=>{
 if(boxPower.open)return
 powerMap.width=0
 closeTryPower()
 $('powerActor').replaceChildren()
 for(const k of ['goldChoice','airChoice'])$(k).replaceChildren()
 if(powerPlaying&&!document.hidden&&state==='paused'&&$('home').hidden)toggle()
 powerPlaying=false
}
$('powerClose').onclick=()=>boxPower.close()
function powerDog(i){
 const dog=shopPreview('coco',{art:looks[i?8:5][2]})
 dog.querySelector('.cocoSurface')?.remove()
 const wrap=document.createElement('span')
 wrap.className='powerDog'
 const img=document.createElement('img');img.src='coco-'+(i?8:5)+'.webp';img.alt=''
 wrap.append(img,dog)
 return wrap
}
function powerRender(note=''){
 renderTryPower()
 const i=powerIndexUI,cost=prices[i],play=powerPlaying
 $('powerTitle').textContent=play?powerText('Elige el objetivo','Choose a target'):powerText('Poderes de Coco','Coco powers')
 $('powerWallet').textContent=pawsText(available())+' · '+powerText('Combos hoy ','Combos today ')+todayBank()+'/'+comboLimit
 ;['goldChoice','airChoice'].forEach((id,j)=>{
  const el=$(id)
  el.disabled=powerBusy
  el.setAttribute('aria-pressed',String(i===j))
  if(!el.children.length)el.append(powerDog(j),document.createElement('strong'),document.createElement('small'))
  el.children[1].textContent=powerName(j)
  el.children[2].textContent=(play?'':pawsText(prices[j])+' · ')+powerText('Tienes ','Owned ')+stock(j)
  el.onclick=()=>{powerIndexUI=j;powerConfirm=false;powerRender()}
 })
 $('powerEffect').textContent=i?powerText('Sobrevuela y limpia una fila.','Fly across and clear a row.'):powerText('Limpia una fila y una columna.','Clear a row and a column.')
 $('powerStage').hidden=!play
 $('powerRules').textContent=play?powerText('Toca el tablero. Solo gemas fijas.','Tap the board. Settled gems only.'):powerText('1 uso por misión normal. Toca a Coco junto al progreso.','Once per regular mission. Tap Coco by the progress bar.')
 const hits=play?targetPower():[]
 if(play)paintPower(hits)
 const error=!bankOK||!dailyOK||!shopOK||!navigator.locks?powerText('Guardado no disponible','Saving unavailable'):bank.day>dayNumber()?powerText('Revisa la fecha','Check the date'):play?
 !stock(i)?powerText('Sin unidades · Visita la tienda','Out of stock · Visit the shop'):!hits.length?powerText('Elige una zona con gemas','Choose an area with gems'):
 '':available()<cost?powerText('Te faltan ','You need ')+pawsText(cost-available()):''
 $('powerStatus').textContent=note||error||(play?hits.length+powerText(' gemas',' gems'):powerConfirm?powerText('Saldo final · ','Balance after · ')+pawsText(available()-cost):'×2 +1  ·  ×3 +2  ·  ×4 +4  ·  ×5+ +6')
 $('powerOK').disabled=!!error||powerBusy
 $('powerOK').textContent=play?powerText('Usar ','Use ')+powerName(i): (powerConfirm?powerText('Confirmar · ','Confirm · '):powerText('Canjear · ','Redeem · '))+pawsText(cost)
 $('powerClose').textContent=powerText('Volver','Back')
 $('powerClose').disabled=powerBusy
}

function targetPower(){
 const hits=[]
 if(aim)grid.forEach((row,y)=>row.forEach((v,x)=>{
  if(v!==null&&(y===aim.y||(!powerIndexUI&&x===aim.x)))hits.push(y*8+x)
 }))
 return hits
}
const powerMap=$('powerMap')
function paintPower(hits){
 if(!powerMap.width)powerMap.width=800
 const c=powerMap.getContext('2d')
 c.clearRect(0,0,800,1400)
 grid.forEach((row,y)=>row.forEach((v,x)=>{
  const mark=aim&&(aim.y===y||(!powerIndexUI&&aim.x===x))
  c.fillStyle=mark?'#947539':'#302554';c.fillRect(x*100+3,y*100+3,94,94)
  if(v!==null)drawGem(c,x*100,y*100,v,specials[y][x])
  if(hits.includes(y*8+x)){c.strokeStyle='#ffec87';c.lineWidth=7;c.strokeRect(x*100+4,y*100+4,92,92)}
 }))
 powerMap.setAttribute('aria-label',powerText('Objetivo · Flechas para elegir','Target · Arrow keys to select')+(aim?' · '+(aim.x+1)+', '+(aim.y+1):''))
}
powerMap.onclick=e=>{
 if(questRun?.helper===2)return
 if(powerBusy)return
 const r=powerMap.getBoundingClientRect()
 aim={x:Math.min(7,Math.floor((e.clientX-r.left)*8/r.width)),y:Math.min(13,Math.floor((e.clientY-r.top)*14/r.height))}
 powerRender()
}
powerMap.onkeydown=e=>{
 if(questRun?.helper===2)return
 if(powerBusy||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 aim??={x:3,y:13}
 aim.x=Math.min(7,Math.max(0,aim.x+(e.key==='ArrowRight')-(e.key==='ArrowLeft')))
 aim.y=Math.min(13,Math.max(0,aim.y+(e.key==='ArrowDown')-(e.key==='ArrowUp')))
 powerRender()
}
function useHelper(i){
 const hits=targetPower()
 if(!hits.length||!stock(i)||!eligiblePower()||state!=='paused'||!piece||!$('home').hidden)throw Error('target')
 const after=JSON.parse(runSnapshot())
 const saved=JSON.parse(tabRevision||localStorage.getItem(sessionKey))
 if(saved?.runId!==runId||saved.mission?.helper!=null||saved.serial!==serial)throw Error('session')
 for(const n of hits){
  const y=Math.floor(n/8),x=n%8
  if(questRun.m.key==='ruby'&&after.specials[y][x]==='ruby'||
     questRun.m.key==='stones'&&after.grid[y][x]>=STONE||
     questRun.m.key==='gems'&&after.grid[y][x]<STONE)after.mission.value++
  for(const a of [after.grid,after.owners,after.specials])a[y][x]=null
 }
 for(let x=0;x<8;x++){
  let dest=13
  for(let y=13;y>=0;y--)if(after.grid[y][x]!==null){
   if(dest!==y)for(const a of [after.grid,after.owners,after.specials]){
    a[dest][x]=a[y][x];a[y][x]=null
   }
   dest--
  }
 }
 if(!piece.cells.every(([x,y])=>after.grid[piece.y+y][piece.x+x]===null))throw Error('blocked')
 after.mission.helper=i
 const used=bank.used.slice();used[i]++
 storeBank({...bank,used,runs:{...bank.runs,[runId]:i},after})
 grid=after.grid;owners=after.owners;specials=after.specials
 questRun.helper=i;questRun.value=after.mission.value
 checkpoint()
}
$('powerOK').onclick=async()=>{
 if(powerBusy)return
 const i=powerIndexUI,play=powerPlaying
 if(!play&&!powerConfirm){powerConfirm=true;powerRender();$('powerOK').disabled=true;setTimeout(()=>{if(powerConfirm&&!powerBusy&&boxPower.open)powerRender()},380);return}
 powerBusy=true;powerRender()
 try{
  await walletLock(()=>{
   if(!boxPower.open||!dailyOK||!shopOK||dayNumber()<bank.day)throw Error('closed')
   if(play)return useHelper(i)
   inventory=loadShop()
   if(!shopOK||available()<prices[i])throw Error('balance')
   const bought=bank.bought.slice();bought[i]++
   storeBank({...bank,bought})
  })
 }catch{
  powerBusy=false;powerConfirm=false
  powerRender(powerText('No se aplicó. Revisa saldo, espacio y objetivo.','Not applied. Check balance, space and target.'))
  return
 }
 try{
  if(!muted&&!effectsOff)chime(i?2:3,true)
  if(play){
   const actor=$('powerActor')
   actor.replaceChildren(powerDog(i))
   actor.style.top=(aim.y+.5)/14*100+'%'
   actor.style.left=(aim.x+.5)/8*100+'%'
   if(!calmEffects()){
    const frames=i?[{left:'-10%'},{left:'110%'}]:[{scale:'.45'},{scale:'1.3'},{scale:'1'}]
    await Promise.all([actor.animate(frames,780).finished,powerMap.animate([{filter:'brightness(1)'},{filter:'brightness(1.35)'},{filter:'brightness(1)'}],740).finished]).catch(()=>{})
   }
  }else shopBalance()
 }finally{
  powerBusy=false;powerConfirm=false
  if(play)boxPower.close()
  else powerRender(powerText('✓ Añadida al inventario','✓ Added to inventory'))
 }
}


const earnings=()=>(lessonPaid()?5:0)+comboBank()+bonusTotal()+daily.paws+albumEarnings()+chestEarnings()
const available=()=>Math.max(0,earnings()-powerCost()-Object.values(inventory.paid).reduce((a,b)=>a+b,0))
const pawsText=n=>n+(n===1?(gemEnglish?localWord(" paw print"):' huella'):(gemEnglish?localWord(" paw prints"):' huellas'))
let shopType='coco',shopping=false
function dailyTasks(day){
 const i=day%7
 return [
  ['pieces',(gemEnglish?localWord("Place pieces"):'Coloca piezas'),[8,10,12,10,8,12,10][i],2],
  i%2?['gems',(gemEnglish?localWord("Clear gems"):'Elimina gemas'),16+4*i,3]:['points',(gemEnglish?localWord("Score points"):'Suma puntos'),200+50*i,3],
  [['rows',(gemEnglish?localWord("Complete rows"):'Completa filas'),3],['caught',(gemEnglish?localWord("Catch Coco"):'Atrapa a Coco'),2],['powers',(gemEnglish?localWord("Activate special gems"):'Activa gemas especiales'),1],['rows',(gemEnglish?localWord("Complete rows"):'Completa filas'),5],['caught',(gemEnglish?localWord("Catch Coco"):'Atrapa a Coco'),1],['combo',(gemEnglish?localWord("Get a ×2 combo"):'Consigue un combo ×2'),1],['rows',(gemEnglish?localWord("Complete rows"):'Completa filas'),4]][i].concat(5)
 ]
}
const dailyRuns=new Map()
let daily,dailyOK=true,dailyTimer,toastTimer
function readDaily(key,raw){
 try{
  const data=JSON.parse(raw)
  if(data&&Number.isSafeInteger(data.day)&&['pieces','gems','rows','powers','points','caught','combo','last','wave'].every(k=>Number.isSafeInteger(data[k])&&data[k]>=0))dailyRuns.set(key,data)
 }catch{}
}
try{
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(key?.startsWith(dailyPrefix))readDaily(key,localStorage.getItem(key))
 }
}catch{dailyOK=false}
function emptyDay(day){return {day,pieces:0,gems:0,points:0,rows:0,caught:0,powers:0,combo:0,last:0,wave:0}}
function summarizeDays(today){
 const days=new Map()
 for(const run of dailyRuns.values()){
  if(run.day>today)continue
  const sum=days.get(run.day)||emptyDay(run.day)
  for(const key of ['pieces','gems','points','rows','powers','caught','combo'])sum[key]+=run[key]
  days.set(run.day,sum)
 }
 let previous=-Infinity,streak=0,best=0,paws=0
 for(const day of [...days.keys()].sort((a,b)=>a-b)){
  const sum=days.get(day)
  if(sum.pieces){
   streak=day===previous+1?streak+1:1
   best=Math.max(best,streak)
   previous=day
   paws+=weekBonus[(streak-1)%7]
  }
  for(const [key,,goal,prize] of dailyTasks(day))if(sum[key]>=goal)paws+=prize
 }
 if(previous<today-1)streak=0
 const sum=days.get(today)||emptyDay(today),tasks=dailyTasks(today)
 return {today,sum,tasks,paws,best,streak,done:tasks.filter(([k,,goal])=>sum[k]>=goal).length}
}
daily=summarizeDays(dayNumber())
function recordDay(kind,amounts){
 const day=dayNumber()
 if(day!==daily.today)daily=summarizeDays(day)
 if(daily.done===3&&daily.sum.pieces)return
 // Una partida por clave. Las pestañas suman sin reescribir el progreso ajeno.
 const key=dailyPrefix+day+'.'+runId
 const run=dailyRuns.get(key)||emptyDay(day)
 const wave=kind==='drop'?0:kind==='catch'?1000:chain
 if(serial<run.last||serial===run.last&&wave<=run.wave)return
 run.last=serial;run.wave=wave
 for(const k in amounts)run[k]+=amounts[k]
 dailyRuns.set(key,run)
 try{localStorage.setItem(key,JSON.stringify(run))}catch{dailyOK=false}
 const old=daily
 // Actualizar solo el día de hoy durante la partida.
 const sum={...old.sum}
 for(const k in amounts)sum[k]+=amounts[k]
 let {paws,streak,best,done}=old
 if(!old.sum.pieces&&sum.pieces){
  streak++
  best=Math.max(best,streak)
  paws+=weekBonus[(streak-1)%7]
 }
 for(const [k,,goal,prize] of old.tasks){
  if(old.sum[k]<goal&&sum[k]>=goal){done++;paws+=prize}
 }
 daily={...old,paws,streak,best,done,sum}
 const gain=daily.paws-old.paws
 if(gain){
  const unlocks=looks.slice(dailyLooks,shopLooks).filter(([cost,,,,stat])=>old[stat]<cost&&daily[stat]>=cost)
  const title=daily.done>old.done?(gemEnglish?localWord("Daily challenge "):'Reto diario ')+daily.done+'/3':(gemEnglish?localWord("Streak of "):'Racha de ')+daily.streak+(daily.streak===1?(gemEnglish?localWord(" day"):' día'):(gemEnglish?localWord(" days"):' días'))
  const toast=$('dailyToast')
  toast.textContent=title+' · +'+gain+' 🐾'+unlocks.map(a=>' · '+a[1]).join('')
  toast.hidden=false
  animateUI(toast,[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],220)
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>toast.hidden=true,2400)
 }
}
function refreshDaily(){
 const today=dayNumber()
 if(today!==daily.today)daily=summarizeDays(today)
 const {streak,best,sum,tasks,paws,done}=daily
 shopBalance()
 $('dayCount').textContent=(done===3?'✓ ':'')+done+'/3 · 🔥 '+streak
 if($('fitting').open)drawFitting()
 if($('daily').hidden)return
 refreshCompanion()
 $('dailyDate').textContent=new Date().toLocaleDateString(uiLanguage,{day:'numeric',month:'long'})+(gemEnglish?localWord(" · Until midnight"):' · Hasta medianoche')
 $('pawTotal').textContent=available()+(gemEnglish?localWord(" · Shop →"):' · Tienda →')
 $('streakLabel').textContent='🔥 '+streak+(streak===1?(gemEnglish?localWord(" day"):' día'):(gemEnglish?localWord(" days"):' días'))+(gemEnglish?localWord(" · Best "):' · Récord ')+best
 const filled=streak&&sum.pieces?(streak-1)%7+1:streak%7
 $('week').replaceChildren(...weekBonus.map((bonus,i)=>{
  const box=document.createElement('span')
  box.className=i<filled?'earned':!sum.pieces&&i===filled?'today':''
  box.textContent=earlyText('Día','Day');box.append(document.createElement('br'),String(i+1))
  const value=document.createElement('b')
  value.textContent=(i<filled?'✓ ':'+')+bonus
  box.append(value)
  return box
 }))
 $('tasks').replaceChildren(...tasks.map(([key,label,goal,prize])=>{
  const item=document.createElement('div'),count=Math.min(goal,sum[key])
  const text=document.createElement('span'),reward=document.createElement('b'),bar=document.createElement('progress')
  text.textContent=label+' · '+count+'/'+goal
  bar.max=goal;bar.value=count;bar.setAttribute('aria-label',label)
  reward.textContent=(count===goal?'✓ ':'')+'+'+prize
  if(count===goal)item.className='earned'
  item.append(text,reward,bar)
  return item
 }))
 const next=looks.slice(dailyLooks,shopLooks).find(([cost,,,,stat])=>stat==='paws'&&cost>paws)
 $('dailyPrize').textContent=next?next[1]+(gemEnglish?localWord(" at "):' a las ')+next[0]+(gemEnglish?localWord(" paw prints"):' huellas'):(gemEnglish?localWord("Paw print collection complete!"):'¡Colección de huellas completa!')
 displayPrizes()
 $('dailySave').hidden=dailyOK
 $('dailyPlay').textContent=state==='paused'?(gemEnglish?localWord("▶ Continue game"):'▶ Continuar partida'):(gemEnglish?localWord("▶ Play Classic"):'▶ Jugar en Clásico')
}
function scheduleDay(){
 clearTimeout(dailyTimer)
 const next=new Date()
 next.setHours(24,0,0,100)
 dailyTimer=setTimeout(()=>{refreshDaily();scheduleDay()},Math.max(100,next-Date.now()))
}
scheduleDay()
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshDaily();scheduleDay()}})
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(dailyPrefix))return
 readDaily(e.key,e.newValue)
 daily=summarizeDays(dayNumber())
 refreshDaily()
 if(!$('wardrobe').hidden)wardrobe()
})
$('dailyButton').onclick=()=>showPanel('daily')
$('dailyPlay').onclick=()=>$('start').click()
$('dailyCloset').onclick=()=>wardrobe(true)

let questRun=null,selectedQuest=0,wear=0,stars=missions.map(()=>0),storageOK=true
const totalStars=()=>stars.reduce((a,b)=>a+b,0)
const islandScores=island=>stars.slice(island*10,island*10+10)
const islandStars=island=>islandScores(island).reduce((a,b)=>a+b,0)
const islandNames=[(gemEnglish?localWord("Ruby Island"):'Isla Rubí'),(gemEnglish?localWord("Aurora Island"):'Isla Aurora'),(gemEnglish?localWord("Ember Island"):'Isla Brasa'),(gemEnglish?localWord("Jade Island"):'Isla Jade')]
const islandOf=i=>Math.floor(i/10)
const islandOpen=island=>stars.slice(0,island*10).every(Boolean)
const canPlay=i=>!!missions[i]&&islandOpen(islandOf(i))&&(!i||!!stars[i-1])
const currentStop=island=>{
 const first=islandScores(island).findIndex(n=>!n)
 return island*10+(first<0?9:first)
}
const unlockedLook=([cost,,,island=0,stat])=>island===-3?chestWon(stat):island===-2?purchased(stat):stat?daily[stat]>=cost:islandStars(island)>=cost&&islandOpen(island)
const starsText=n=>'★'.repeat(n)+'☆'.repeat(3-n)
// Las marcas de estrellas solo se añaden. Dos pestañas nunca sustituyen la
// misma marca por un resultado menor, aunque escriban a la vez.
const treasureKey='gemitaTreasure.v1',starPrefix='gemita.star.',wearKey='gemita.wear'
const mark=(i,n)=>starPrefix+i+'.'+n
function mergeTreasure(loadInventory=false){
 let legacy
 try{legacy=JSON.parse(localStorage.getItem(treasureKey))}catch{legacy=null}
 for(let i=0;i<stars.length;i++){
  const prior=legacy?.stars?.[i]
  if([1,2,3].includes(prior))stars[i]=Math.max(stars[i],prior)
  for(let n=3;n>stars[i];n--)if(localStorage.getItem(mark(i,n))==='1'){
   stars[i]=n
   break
  }
 }
 // Comprobar el traje de los cuatro cofres después de leer las estrellas guardadas.
 if(loadInventory)try{inventory=loadShop()}catch{shopOK=false}
 const stored=localStorage.getItem(wearKey)
 const choice=stored===null?legacy?.wear:Number(stored)
 if(Number.isInteger(choice)&&looks[choice]&&unlockedLook(looks[choice]))wear=choice
}
function saveQuest(accessory=false){
 const choice=wear
 try{
  mergeTreasure()
  stars.forEach((n,i)=>{
   if(n&&localStorage.getItem(mark(i,n))!=='1')localStorage.setItem(mark(i,n),'1')
  })
  if(accessory){
   wear=choice
   localStorage.setItem(wearKey,String(wear))
  }
  // Mantener la copia anterior para versiones que todavía la leen.
  localStorage.setItem(treasureKey,JSON.stringify({stars,wear}))
  storageOK=true
 }catch{storageOK=false;if(accessory)wear=choice}
 $('starCount').textContent='★ '+totalStars()+'/'+missions.length*3
}
try{mergeTreasure(true)}catch{storageOK=false;shopOK=false}
let treasureRefresh
window.addEventListener('storage',e=>{
 if(e.key!==treasureKey&&e.key!==wearKey&&!e.key?.startsWith(starPrefix))return
 if(e.key?.startsWith(starPrefix)&&e.newValue==='1'){
  const [i,n]=e.key.slice(starPrefix.length).split('.').map(Number)
  if(Number.isInteger(i)&&i>=0&&i<stars.length&&[1,2,3].includes(n))stars[i]=Math.max(stars[i],n)
 }
 clearTimeout(treasureRefresh)
 treasureRefresh=setTimeout(()=>{
  try{mergeTreasure()}catch{storageOK=false;return}
  dress()
   refreshDaily()
   if(!$('shop').hidden)renderShop()
  $('starCount').textContent='★ '+totalStars()+'/'+missions.length*3
  if($('home').hidden)return
  if(!$('vault').hidden&&!vaultRun)renderVault()
  else if(!$('quest').hidden)showMap()
  else if(!$('wardrobe').hidden)wardrobe()
 },25)
})
// Anclajes de los accesorios según el patrón de cada pieza del catálogo.
const accessoryMounts=new Map()
for(const [mount,indices] of Object.entries({
 neck:[2,7,12,17,23],leftEar:[3,11,14,19,22,26],rightEar:[1,6,16,21],glasses:[25],goggles:[8]
}))for(const index of indices)accessoryMounts.set(looks[index][2],mount)
function cocoStill(dog){
 const box=dog.viewBox.baseVal
 const id=Number(dog.dataset.hat)||0
 let image=dog.querySelector(':scope > .cocoStill')
 if(!image){
  image=document.createElementNS(dog.namespaceURI,'image')
  image.setAttribute('class','cocoStill')
  image.setAttribute('aria-hidden','true')
  dog.append(image)
 }
 for(const key of ['x','y','width','height'])image.setAttribute(key,box[key])
 const src=box.height<350?'face-'+id+'.webp':id?'coco-'+id+'.webp':'homeCoco.webp'
 if(image.getAttribute('href')!==src)image.setAttribute('href',src)
}
function cloneCoco(source){
 const dog=source.cloneNode(true)
 dog.querySelector(':scope > .cocoSurface')?.remove()
 dog.classList.remove('hasSurface')
 return dog
}
function putAccessory(dog,art){
 dog.dataset.hat=Math.max(0,looks.findIndex(l=>l[2]===art))
 cocoStill(dog)
 dog.querySelector('.accessory')?.remove()
 if(!art&&dog.dataset.outfit==='islandQueen')art=coronet('#ffda63','#007c83','#ff2663')+pin(186,86,'#47dfff',.47)+pin(303,86,'#21f795',.47)+pin(247,39,'#ff5609',.48)
 if(!art)return
 const mount=accessoryMounts.get(art)||'head'
 const accessory='<g class="accessory" data-mount="'+mount+'">'+art+'</g>'
 if(mount==='neck')dog.querySelector('.neckJoint').insertAdjacentHTML('beforebegin',accessory)
 else dog.querySelector('.cocoHead').insertAdjacentHTML('beforeend',accessory)
}
function dress(){
 const poster=wear===0?'homeCoco.webp':'coco-'+wear+'.webp'
 $('mascot').style.setProperty('--home-portrait','url("'+poster+'")')
 for(const dog of [homeDog,gameDog]){
  decorateBody(dog,inventory)
  putAccessory(dog,looks[wear][2])
 }
}
function shopPreview(type,item){
 if(type==='scene'){
  const image=copyScene($(item.id))
  image.removeAttribute('id')
  image.removeAttribute('class')
  image.setAttribute('preserveAspectRatio','xMidYMid slice')
  image.classList.add('exclusivePreview')
  return image
 }
 if(type==='dress'||type==='prop'){
  const dog=shopPreview('coco',{art:looks[wear][2]})
  decorateBody(dog,{...inventory,[type]:item.id})
  return dog
 }
 if(type==='coco'){
  const dog=cloneCoco(homeDog)
  dog.classList.remove('spinJoy','sitJoy')
  dog.querySelector('.turnFrames')?.remove()
  dog.removeAttribute('tabindex')
  dog.setAttribute('aria-hidden','true')
  putAccessory(dog,item.art)
  return dog
 }
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=400;canvas.height=300
 if(type==='gem'){
  c.translate(10,6);c.scale(1.18,1.18)
  ;[0,1,2,3,4].forEach((k,i)=>paintSkin(c,i<3?3+i*108:57+(i-3)*108,i<3?18:122,k,item.id))
 }else{
  paintBoardSurface(c,4,3,item)
  for(const [x,y,k] of [[0,2,1],[1,2,0],[1,1,0],[3,2,2]])gem(c,x*100,y*100,k)
 }
 return canvas
}
function shopBalance(){
 $('powerShop').textContent=powerText('✦ Poderes de Coco','✦ Coco powers')+' · '+todayBank()+'/'+comboLimit
 $('shopCount').textContent=pawsText(available())
 $('balance').textContent=pawsText(available())
 $('shopHistory').textContent=earnings()+(gemEnglish?localWord(" earned · "):' ganadas · ')+chestEarnings()+(gemEnglish?localWord(" from chests · "):' de cofres · ')+ (powerCost()+Object.values(inventory.paid).reduce((a,b)=>a+b,0))+(gemEnglish?localWord(" spent"):' gastadas')
}
function renderShop(message=''){
 shopBalance()
 $('shopStatus').textContent=!shopOK||!dailyOK?(gemEnglish?localWord("Saving unavailable. Purchases disabled."):'Guardado no disponible. Las compras están desactivadas.'):message||(gemEnglish?localWord("Choose a design to buy or equip."):'Elige un diseño para comprarlo o equiparlo.')
 for(const btn of $('shopTabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.type===shopType))
 const type=shopType==='suit'?'dress':shopType
 const shelf=exclusiveShelves[shopType]||catalog[type]
 $('products').replaceChildren(...shelf.filter(canUseItem).map(item=>{
  const btn=document.createElement('button'),name=document.createElement('strong'),tag=document.createElement('span')
  const active=type==='coco'?wear===item.look:inventory[type]===item.id
  const owned=!item.price||purchased(item.id)
  btn.dataset.product=item.id
  btn.disabled=active||shopping||!shopOK||!dailyOK
  btn.className=active?'equipped':owned?'owned':''
  name.textContent=item.name
  tag.textContent=active?(gemEnglish?localWord("✓ Equipped"):'✓ En uso'):item.legendary?(gemEnglish?localWord("★ Equip"):'★ Equipar'):owned?(gemEnglish?localWord("Equip"):'Equipar'):pawsText(item.price)
  btn.append(shopPreview(type,item),name,tag)
  btn.onclick=()=>{
   if(owned)return useProduct(type,item)
   const left=available()-item.price
   if(left<0){
    $('shopStatus').textContent=(gemEnglish?localWord("You need"):'Te falta')+(left===-1?' ':(gemEnglish?" ":'n '))+pawsText(-left)+(gemEnglish?localWord(" to buy "):' para comprar ')+item.name+'.'
    return
   }
   $('orderName').textContent=item.name
   $('orderInfo').textContent=(gemEnglish?localWord("Price of "):'Precio de ')+pawsText(item.price)+' · '+earlyText('Saldo final','Remaining balance')+' '+pawsText(left)+'.'
   $('orderPreview').replaceChildren(shopPreview(type,item))
   $('buyNow').onclick=()=>{$('order').close();useProduct(type,item,left)}
   $('order').showModal()
  }
  return btn
 }))
}
const fitMenus={coco:$('fitCoco'),dress:$('fitDress'),prop:$('fitProp'),scene:$('fitBackdrop'),gem:$('fitGem'),board:$('fitBoardStyle')}
let fitOptions,fitChoice
// Una clave independiente por conjunto conserva los guardados de otras pestañas.
const favoritePrefix='gemita.favorite.v1.'
function readFavorites(){
 const entries=[]
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(!key?.startsWith(favoritePrefix))continue
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(typeof saved?.name!=='string'||!saved.items)continue
   const items={}
   for(const [type,options] of Object.entries(fitOptions)){
    items[type]=options.find(item=>item.id===saved.items[type])
   }
   if(Object.values(items).every(Boolean))entries.push({key,name:saved.name.slice(0,30),items})
  }catch{}
 }
 return entries.sort((a,b)=>b.key.localeCompare(a.key))
}
function outfitDog(items){
 const dog=shopPreview('coco',items.coco)
 decorateBody(dog,{dress:items.dress.id,prop:items.prop.id})
 return dog
}
function fitBackground(node,scene){
 const id=chosenScene({scene:scene.id})
 if(node.dataset.scene===id)return
 node.dataset.scene=id
 const source=$(id),image=copyScene(source)
 image.removeAttribute('id');image.removeAttribute('class')
 image.querySelectorAll('defs,[id]').forEach(part=>part.tagName==='defs'?part.remove():part.removeAttribute('id'))
 node.style.backgroundImage=getComputedStyle(id==='sky'?document.body:source).backgroundImage
 node.replaceChildren(image)
}
function renderFavorites(){
 const list=$('favoriteList')
 list.replaceChildren()
 try{
  const entries=readFavorites()
  $('viewFavorites').textContent=(gemEnglish?localWord("♥ Favorites · "):'♥ Favoritos · ')+entries.length
  if(!entries.length)list.textContent=(gemEnglish?localWord("Save a look in the fitting room to see it here."):'Guarda una combinación en el probador para verla aquí.')
  for(const entry of entries){
   const {items,name,key}=entry,price=costOf(items)
   const row=document.createElement('div'),equip=document.createElement('button'),remove=document.createElement('button')
   const info=document.createElement('span'),title=document.createElement('b'),detail=document.createElement('small'),action=document.createElement('em')
   title.textContent=name
   detail.textContent=Object.values(items).map(item=>item.name).join(' · ')
   action.textContent=price?(gemEnglish?localWord("Try · "):'Probar · ')+pawsText(price):(gemEnglish?localWord("Equip"):'Equipar')
   info.append(title,detail,action)
   equip.className='equipFavorite'
   equip.append(outfitDog(items),info)
   equip.onclick=()=>{
    if(shopping)return
    fitChoice={...items}
    $('fitName').value=name
    for(const [type,menu] of Object.entries(fitMenus))menu.value=items[type].id
    $('favorites').close()
    drawFitting()
    if(!costOf(items)){
     $('fitting').close()
     applyProducts(items)
    }
   }
   remove.textContent='×'
   remove.setAttribute('aria-label',(gemEnglish?localWord("Remove "):'Eliminar ')+name)
   remove.onclick=async()=>{
    if(!await gemConfirm((gemEnglish?localWord("Remove “"):'¿Eliminar «')+name+(gemEnglish?localWord("” from favorites? You will keep the items."):'» de favoritos? Conservarás los artículos.')))return
    try{localStorage.removeItem(key);renderFavorites()}catch{$('favNotice').textContent=(gemEnglish?localWord("Could not remove."):'No se pudo eliminar.')}
   }
   row.append(equip,remove);list.append(row)
  }
 }catch{list.textContent=(gemEnglish?localWord("Could not access favorites in this browser."):'No se pudo acceder a los favoritos de este navegador.')}
}
$('saveFavorite').onclick=()=>{
 const items=Object.fromEntries(Object.entries(fitChoice).map(([type,item])=>[type,item.id]))
 try{
  const duplicate=readFavorites().find(entry=>Object.keys(items).every(type=>entry.items[type].id===items[type]))
  const name=$('fitName').value.trim()||duplicate?.name||(gemEnglish?localWord("Outfit "):'Conjunto ')+(readFavorites().length+1)+' · '+fitChoice.dress.name
  const key=duplicate?.key||favoritePrefix+Date.now()+'.'+Math.random().toString(36).slice(2)
  localStorage.setItem(key,JSON.stringify({name,items}))
  $('fitName').value=''
  renderFavorites()
  $('fitCost').textContent='♥ '+name+(gemEnglish?localWord(" · Saved without spending paw prints"):' · Guardado sin gastar huellas')
 }catch{$('fitCost').textContent=(gemEnglish?localWord("Could not save this outfit."):'No se ha podido guardar el conjunto.')}
}
$('viewFavorites').onclick=()=>{
 $('favNotice').textContent=(gemEnglish?localWord("Tap to equip. Try unowned items before buying."):'Toca para equipar. Si faltan artículos, podrás probarlos antes de comprar.')
 renderFavorites()
 $('favorites').showModal()
}
$('backFitting').onclick=()=>$('favorites').close()
window.addEventListener('storage',e=>{
 if($('fitting').open&&(e.key===shopKey||e.key?.startsWith(favoritePrefix)))renderFavorites()
})
let fit3D=true
$('fitMode').onclick=()=>{fit3D=!fit3D;previewFitMotion()}
let fitSeated=false,fitAngle=null,fitDrag=null,fitPaint=0
const fitRotate=$('fitRotate')
function initialFitAngle(){return fit3D?326:300}
function setFitAngle(degrees){
 const next=degrees===null?null:((Math.round(degrees)%360)+360)%360
 if(next===fitAngle&&!$('fitSpin').classList.contains('playing'))return
 fitAngle=next
 if(!fit3D)fitSeated=false
 if(fitPaint)return
 fitPaint=requestAnimationFrame(()=>{
  fitPaint=0
  if(!$('fitting').open)return
  if(fitAngle!==null&&!$('fitReset').hidden&&fit3D&&window.cocoModel?.rotate(fitAngle)){
   updateFitAngle(true)
  }else previewFitMotion()
 })
}
fitRotate.onpointerdown=e=>{
 if(fitDrag||!e.isPrimary||e.button!==0)return
 fitDrag={id:e.pointerId,x:e.clientX,angle:fitAngle??initialFitAngle(),width:fitRotate.clientWidth}
 fitRotate.setPointerCapture(e.pointerId)
 fitRotate.classList.add('dragging')
}
fitRotate.onpointermove=e=>{
 if(fitDrag?.id!==e.pointerId)return
 const distance=e.clientX-fitDrag.x
 if(Math.abs(distance)<3&&!fitDrag.moved)return
 fitDrag.moved=true
 setFitAngle(fitDrag.angle+distance*360/fitDrag.width)
}
fitRotate.onpointerup=fitRotate.onpointercancel=fitRotate.onlostpointercapture=e=>{
 if(fitDrag?.id!==e.pointerId)return
 fitDrag=null
 fitRotate.classList.remove('dragging')
}
fitRotate.onkeydown=e=>{
 const angle=fitAngle??initialFitAngle(),step=e.shiftKey?1:15
 const target={ArrowLeft:angle-step,ArrowRight:angle+step,ArrowDown:angle-step,ArrowUp:angle+step,Home:0,End:359}[e.key]
 if(target===undefined)return
 e.preventDefault()
 setFitAngle(target)
}
$('fitReset').onclick=()=>setFitAngle(null)
function updateFitAngle(manual){
 if(manual)$('fitReset').firstElementChild.textContent=fitAngle+'°'
 fitRotate.setAttribute('aria-valuenow',manual?fitAngle:initialFitAngle())
 fitRotate.setAttribute('aria-valuetext',manual?fitAngle+(gemEnglish?localWord(" degrees"):' grados'):(gemEnglish?localWord("Default view"):'Vista inicial'))
}
function previewFitMotion(spin=false){
 cancelAnimationFrame(fitPaint)
 fitPaint=0
 const possible=!!window.cocoModel&&!window.cocoModel.failed
 const model=fit3D&&possible
 const manual=fitAngle!==null&&!spin&&(model||!fitSeated)
 const mode=$('fitMode')
 mode.textContent=model?'3D':'2D'
 mode.disabled=!possible
 mode.title=window.cocoModel?.failed?(gemEnglish?localWord("3D unavailable on this device"):'3D no disponible en este dispositivo'):(gemEnglish?localWord("Switch between 3D and original art"):'Alternar 3D y dibujo original')
 mode.setAttribute('aria-pressed',String(model))
 $('fitHint').hidden=manual||spin
 $('fitReset').hidden=!manual
 updateFitAngle(manual)
 const sit=$('fitSit'),turn=$('fitSpin')
 sit.textContent=fitSeated?(gemEnglish?localWord("Stand up"):'Levantarse'):(gemEnglish?localWord("Sit"):'Sentarse')
 sit.setAttribute('aria-pressed',String(fitSeated))
 turn.classList.toggle('playing',spin)
 turn.textContent=spin&&reducedMotion.matches?(gemEnglish?localWord("Front"):'De frente'):(gemEnglish?localWord("Spin"):'Pirueta')
 if(window.cocoModel?.show(model?{host:$('fitDog'),dress:fitChoice.dress.id,hat:fitChoice.coco.look,prop:fitChoice.prop.id,
  angle:fitAngle??initialFitAngle(),seated:fitSeated,spin,reduced:reducedMotion.matches,
  done:()=>turn.classList.remove('playing'),fallback:()=>{fit3D=false;previewFitMotion()}}:null))return
 const dog=outfitDog(fitChoice)
 $('fitDog').replaceChildren(dog)
 if(manual&&!fitSeated){
  turn.textContent=(gemEnglish?localWord("Spin"):'Pirueta')
  buildTurn(dog,fitAngle)
  return
 }
 if(!spin&&!fitSeated)return
 cocoTrick(dog,spin,0,true)
 if(reducedMotion.matches){
  // Mostrar la postura final o la vista trasera sin reproducir el giro.
  for(const a of dog.getAnimations({subtree:true})){
   a.pause()
   a.currentTime=spin?930:750
  }
  turn.textContent=spin?(gemEnglish?localWord("Front"):'De frente'):(gemEnglish?localWord("Spin"):'Pirueta')
 }else if(spin){
  dog.addEventListener('animationend',event=>{
   if(event.animationName==='turnRest'&&dog.parentNode===$('fitDog'))previewFitMotion()
  })
 }
}
$('fitSit').onclick=()=>{
 fitSeated=!fitSeated
 $('fitSpin').textContent=(gemEnglish?localWord("Spin"):'Pirueta')
 previewFitMotion()
}
$('fitSpin').onclick=()=>{
 fitSeated=false
 const turn=!(reducedMotion.matches&&$('fitSpin').classList.contains('playing'))
 $('fitSpin').textContent=(gemEnglish?localWord("Spin"):'Pirueta')
 previewFitMotion(turn)
}
// A paused CSS animation can keep a separate compositor layer per cloud.
// Keep its exact transform and opacity while the fitting room covers the sky.
let stillSky=[]
function freezeSky(){
 if(window.CSS?.supports?.('selector(body:has(#fitting[open]))'))return
 const sky=document.querySelector('body>svg.living')
 if(!sky?.getAnimations||stillSky.length)return
 const nodes=new Map()
 for(const animation of sky.getAnimations({subtree:true})){
  const node=animation.effect?.target
  if(!node||node===sky||!animation.animationName)continue
  if(!nodes.has(node))nodes.set(node,new Map())
  nodes.get(node).set(animation.animationName,animation.currentTime)
 }
 for(const [node,times] of nodes){
  const {transform,opacity}=getComputedStyle(node)
  stillSky.push({node,times,transform,opacity,previous:node.getAttribute('style')})
 }
 for(const {node,transform,opacity} of stillSky){
  node.style.transform=transform
  node.style.opacity=opacity
  node.dataset.still=''
 }
}
$('fitting').addEventListener('close',()=>{
 for(const {node,previous} of stillSky){
  delete node.dataset.still
  if(previous===null)node.removeAttribute('style')
  else node.setAttribute('style',previous)
 }
 for(const {node,times} of stillSky){
  for(const animation of node.getAnimations()){
   const time=times.get(animation.animationName)
   if(time!=null)animation.currentTime=time
  }
 }
 stillSky=[]
 fitSeated=false
 cancelAnimationFrame(fitPaint)
 fitPaint=0
 window.cocoModel?.show(null)
 fitAngle=fitDrag=null
 $('fitDog').replaceChildren()
 $('fitBoard').width=0
 $('fitSky').replaceChildren()
 delete $('fitSky').dataset.scene
})
function drawFitting(changed){
 const {coco,gem,board}=fitChoice
 if(!changed||changed==='board'||changed==='gem'){
 if(!$('fitBoard').width)$('fitBoard').width=600
 const c=$('fitBoard').getContext('2d')
 paintBoardSurface(c,6,5,board)
 const sample=[[null,null,0,0,0],[null,null,null,0], [1], [1,1,null,4,4,2],[3,3,3,4,null,2]]
 sample.forEach((row,y)=>row.forEach((k,x)=>{if(k!==null)paintSkin(c,x*100,y*100,k,gem.id)}))
 }
 if(!changed||changed==='scene')fitBackground($('fitSky'),fitChoice.scene)
 if(!changed||['coco','dress','prop'].includes(changed)){
  const updated=changed&&fit3D&&window.cocoModel?.restyle?.(fitChoice.dress.id,coco.look,fitChoice.prop.id)
  if(!updated)previewFitMotion()
 }
 const price=costOf(fitChoice),left=available()-price
 $('fitCost').textContent=(gemEnglish?localWord("Balance of "):'Saldo de ')+pawsText(available())+' · '+(left<0?(gemEnglish?localWord("Need"):'Falta')+(left===-1?' ':(gemEnglish?" ":'n '))+pawsText(-left):price?(gemEnglish?localWord("Total of "):'Total de ')+pawsText(price):(gemEnglish?localWord("Free"):'Sin coste'))
 $('fitApply').textContent=price?(gemEnglish?localWord("Review purchase"):'Revisar compra'):(gemEnglish?localWord("Equip"):'Equipar')
 $('fitApply').disabled=left<0||shopping||!shopOK||!dailyOK
}
function costOf(items){
 return Object.values(items).reduce((sum,item)=>sum+(purchased(item.id)?0:item.price),0)
}
$('trySet').onclick=()=>{
 fitAngle=null
 fitSeated=false
 catalog.scene.slice(1,names.length+1).forEach((item,i)=>item.name=names[i])
 $('fitName').value=''
 const extras=looks.slice(1).flatMap((look,i)=>look[3]!==-2&&unlockedLook(look)?[{id:'look'+(i+1),name:look[1],look:i+1,art:look[2],price:0}]:[])
 fitOptions={...catalog,dress:catalog.dress.filter(canUseItem),gem:catalog.gem.filter(canUseItem),coco:[...catalog.coco,...extras]}
 fitChoice={}
 for(const [type,menu] of Object.entries(fitMenus)){
  const items=fitOptions[type]
  menu.replaceChildren(...items.map(item=>new Option(item.name+(item.price&&!purchased(item.id)?' · '+item.price:''),item.id)))
  fitChoice[type]=items.find(p=>type==='coco'?p.look===wear:p.id===inventory[type])||items[0]
  menu.value=fitChoice[type].id
  menu.onchange=()=>{fitChoice[type]=items[menu.selectedIndex];drawFitting(type)}
 }
 renderFavorites()
 drawFitting()
 freezeSky()
 $('fitting').showModal()
}
$('fitClose').onclick=()=>$('fitting').close()
$('fitApply').onclick=()=>{
 const selection={...fitChoice},price=costOf(selection),left=available()-price
 if(left<0){drawFitting();return}
 if(!price){$('fitting').close();applyProducts(selection);return}
 $('orderName').textContent=(gemEnglish?localWord("Buy outfit"):'Comprar conjunto')
 $('orderPreview').replaceChildren(...Object.values(selection).filter(item=>costOf({item})).map(item=>{
  const line=document.createElement('div')
  line.textContent=item.name+' · '+(costOf({item})?pawsText(item.price):(gemEnglish?localWord("Free"):'Sin coste'))
  return line
 }))
 $('orderInfo').textContent=(gemEnglish?localWord("Total of "):'Total de ')+pawsText(price)+' · '+earlyText('Saldo final','Remaining balance')+' '+pawsText(left)+'.'
 $('buyNow').onclick=()=>{
  $('order').close();$('fitting').close()
  applyProducts(selection,left,price)
 }
 $('order').showModal()
}
function useProduct(type,item,confirmedBalance=null){
 return applyProducts({[type]:item},confirmedBalance,confirmedBalance===null?0:item.price)
}
async function applyProducts(items,confirmedBalance=null,confirmedPrice=0){
 if(shopping)return
 shopping=true
 let result=''
 function commit(){
  // Leer el inventario dentro del bloqueo, también si otra pestaña acaba de comprar.
  inventory=loadShop()
  if(!syncBank())throw Error("wallet")
  if(!Object.values(items).every(canUseItem)){
   result=items.dress?.vaultOnly?(gemEnglish?localWord("Open all four chests to equip this outfit."):'Abre los cuatro cofres para equipar este conjunto.'):(gemEnglish?localWord("Complete the fusion collection to equip the reward."):'Completa la colección de fusiones para equipar el premio.')
   return
  }
  const price=costOf(items)
  if(price!==confirmedPrice||price&&(available()<price||available()-price!==confirmedBalance)){
   result=(gemEnglish?localWord("Your balance or purchase changed. Check your selection."):'El saldo o la compra ha cambiado. Revisa tu selección.')
   return
  }
  const next={...inventory,paid:{...inventory.paid}}
  for(const [type,item] of Object.entries(items)){
   if(item.price&&!purchased(item.id))next.paid[item.id]=item.price
   if(type!=='coco')next[type]=item.id
  }
  localStorage.setItem(shopKey,JSON.stringify(next))
  inventory=next
  if(items.coco){
   wear=items.coco.look;saveQuest(true);dress()
  }
  if(!items.coco&&(items.dress||items.prop))dress()
  if(items.gem||items.board)applySkins()
  if(items.scene)showScene(chosenScene())
  const name=Object.keys(items).length===1?Object.values(items)[0].name:(gemEnglish?localWord("Outfit"):'Conjunto')
  result=name+(price?(gemEnglish?localWord(" · Purchased and equipped."):' · Compra realizada y equipada.'):(gemEnglish?localWord(" · Design equipped."):' · Diseño equipado.'))
  if(items.coco&&!storageOK)result=(gemEnglish?localWord("Item saved. Equip it again after reloading."):'Artículo guardado. Vuelve a equiparlo al recargar.')
 }
 try{
  if(navigator.locks)await navigator.locks.request(shopKey,commit)
  else commit()
 }catch{
  shopOK=false
 }finally{
  shopping=false
  if(!$('shop').hidden)renderShop(result)
  else shopBalance()
 }
}
$('shopButton').onclick=()=>{showPanel('shop');renderShop()}
$('pawTotal').onclick=()=>$('shopButton').click()
$('shopDaily').onclick=()=>showPanel('daily')
$('cancelBuy').onclick=()=>$('order').close()
for(const btn of $('shopTabs').children)btn.onclick=()=>{shopType=btn.dataset.type;renderShop()}
window.addEventListener('storage',e=>{
 if(e.key!==shopKey&&e.key!==wearKey)return
 try{
  mergeTreasure(true)
  updateLegend()
  dress()
  if(e.key===shopKey){
   if($('gallery').hidden)showScene(chosenScene())
   applySkins()
   if(state==='running'&&!$('game').hidden){
    cancelAnimationFrame(motionFrame);motionFrame=null
    drawBoard();drawPreview()
   }
  }
  shopBalance()
  if(!$('daily').hidden)refreshDaily()
  if($('fitting').open)drawFitting()
  if(!$('shop').hidden)renderShop()
 }catch{shopOK=false}
})
let dailyWardrobe=false
const wardrobeFrame=document.createElement('canvas')
wardrobeFrame.className='wardrobeArt'
wardrobeFrame.width=370
wardrobeFrame.height=414
wardrobeFrame.setAttribute('role','img')
const wardrobeBuffer=document.createElement('canvas')
let wardrobeKey='',wardrobeWait=0
const initialLook=$('modelDog').firstElementChild
initialLook.src='coco-'+wear+'.webp'
initialLook.alt='Coco · '+looks[wear][1]
function showWardrobeCoco(){
 const host=$('modelDog'),id=wear
 const key=JSON.stringify([id,inventory.dress,inventory.prop])
 const title='Coco · '+looks[id][1]
 host.setAttribute('aria-label',title)
 if(wardrobeKey===key&&host.contains(wardrobeFrame))return
 function present(source){
  const c=wardrobeFrame.getContext('2d')
  c.globalCompositeOperation='copy'
  c.drawImage(source,0,0,370,414)
  c.globalCompositeOperation='source-over'
  wardrobeFrame.setAttribute('aria-label',title)
  if(!host.contains(wardrobeFrame))host.replaceChildren(wardrobeFrame)
 }
 const request=++wardrobeWait
 wardrobeKey=''
 if(window.cocoModel?.ready){
  try{
   wardrobeBuffer.width=370;wardrobeBuffer.height=414
   if(window.cocoModel.portrait(wardrobeBuffer,inventory.dress||'plain',id,inventory.prop||'empty')&&
      wardrobeBuffer.getContext('2d').getImageData(160,170,48,64).data.some((v,i)=>i%4===3&&v>128)){
    present(wardrobeBuffer)
    wardrobeKey=key
    host.dataset.render='live'
    return
   }
  }catch(error){console.warn('Coco portrait',error)}
  finally{wardrobeBuffer.width=0}
 }
 // No conservar un clon de foreignObject. Los respaldos se generan con el mismo modelo.
 const photo=new Image()
 photo.onload=()=>{
  if(request!==wardrobeWait||wear!==id)return
  present(photo);wardrobeKey='';host.dataset.render='still'
 }
 photo.onerror=()=>{if(request===wardrobeWait&&!host.contains(wardrobeFrame))host.dataset.render='waiting'}
 photo.src='coco-'+id+'.webp'
}
window.addEventListener('coco-ready',()=>{if(!$('wardrobe').hidden)showWardrobeCoco()})
function wardrobe(fromDaily=false){
 if($('wardrobe').hidden)dailyWardrobe=fromDaily===true
 $('backMap').textContent=dailyWardrobe?(gemEnglish?localWord("← Daily challenges"):'← Desafíos diarios'):(gemEnglish?localWord("← Missions"):'← Misiones')
 const scroll=$('wardrobe').hidden?null:$('outfits').scrollTop
 showPanel('wardrobe')
 showWardrobeCoco()
 $('wardrobeTotal').textContent=dailyWardrobe?(gemEnglish?localWord("Daily rewards · "):'Premios diarios · ')+daily.paws+(gemEnglish?localWord(" paw prints · Best "):' huellas · Récord ')+daily.best:'★ '+totalStars()+' / '+missions.length*3+' · '+(storageOK?(gemEnglish?localWord("Choose an accessory"):'Elige un accesorio'):(gemEnglish?localWord("This session only"):'Solo en esta sesión'))
 $('outfits').replaceChildren()
 looks.forEach(([cost,name,,island=0],i)=>{
  if(dailyWardrobe&&i&&island!==-1)return
  if(!dailyWardrobe&&(!i||island!==(looks[i-1][3]||0))){
   const heading=document.createElement('b')
   heading.textContent=island===-3?(gemEnglish?localWord("Chest exclusives"):'Exclusivos de los cofres'):island===-2?(gemEnglish?localWord("Coco’s shop"):'Tienda de Coco'):island===-1?(gemEnglish?localWord("Daily rewards · "):'Premios diarios · ')+daily.paws+(gemEnglish?localWord(" paw prints · Best "):' huellas · Récord ')+daily.best:islandNames[island]+' · ★ '+islandStars(island)+'/30'
   $('outfits').append(heading)
  }
  const btn=document.createElement('button')
  btn.disabled=!unlockedLook(looks[i])
  btn.setAttribute('aria-pressed',String(i===wear))
  btn.textContent=name
  const tag=document.createElement('span')
  tag.textContent=btn.disabled?(island===-3?(gemEnglish?localWord("🔒 Chest of "):'🔒 Cofre de ')+islandNames[looks[i][4]].replace(/^Isla | Island$/g,''):island===-2?pawsText(cost)+(gemEnglish?localWord(" in shop"):' en tienda'):island===-1?cost+(looks[i][4]==='best'?(gemEnglish?localWord(" consecutive days"):' días seguidos'):(gemEnglish?localWord(" paw prints"):' huellas')):!islandOpen(island)?'🔒 '+islandNames[island]:'★ '+cost+(gemEnglish?localWord(" on this island"):' de esta isla')):i===wear?(gemEnglish?localWord("✓ Equipped"):'✓ En uso'):(gemEnglish?localWord("Equip"):'Equipar')
  btn.append(tag)
  btn.dataset.look=i
  btn.onclick=()=>{wear=i;saveQuest(true);dress();wardrobe();$('outfits').querySelector('[data-look="'+i+'"]').focus({preventScroll:true})}
  $('outfits').append(btn)
 })
 const list=$('outfits')
 if(dailyWardrobe){list.scrollTop=scroll??0;return}
 const section=list.querySelectorAll('b')[islandOf(selectedQuest)]
 list.scrollTop=scroll??(section.offsetTop-list.firstElementChild.offsetTop)
}
const rubyStops=[[49,306],[141,280],[232,309],[342,278],[306,182],[199,201],[78,196],[59,92],[155,108],[249,86],[345,88]]
const rubyBends=[[88,335],[190,260],[305,341],[387,214],[253,225],[140,236],[12,142],[96,136],[205,123],[290,53]]
// El sendero sale del oeste, cruza el glaciar y termina junto al cofre.
const auroraStops=[[54,297],[158,269],[243,300],[342,255],[252,205],[160,178],[61,206],[58,92],[157,113],[250,91],[345,88]]
const auroraBends=[[102,246],[186,314],[326,331],[309,199],[186,224],[124,221],[112,156],[107,149],[182,58],[311,111]]
const brasaStops=[[55,300],[158,313],[246,266],[342,297],[311,182],[213,197],[103,208],[52,110],[147,91],[247,105],[345,88]]
const brasaBends=[[100,265],[218,344],[294,250],[380,222],[258,226],[157,159],[29,193],[105,128],[210,132],[305,62]]
const jadeStops=[[52,301],[142,266],[236,314],[339,273],[275,189],[172,170],[94,201],[53,106],[149,92],[247,105],[345,88]]
const jadeBends=[[85,240],[195,259],[313,347],[386,186],[233,146],[139,221],[17,174],[105,64],[186,140],[299,69]]
const routes=[[rubyStops,rubyBends],[auroraStops,auroraBends],[brasaStops,brasaBends],[jadeStops,jadeBends]]
// El lienzo comparte las coordenadas del sendero, debajo de los botones y de Coco.
function pawTrail(island){
 const canvas=$('pawTrail')
 if(!canvas.width)canvas.width=800
 const ctx=canvas.getContext('2d')
 const marks=[],dust=[]
 const print=new Path2D()
 for(const [x,y,rx,ry] of [[0,1.8,3.2,2.4],[-3.6,-1.2,1.15,1.5],[-1.3,-3.3,1.15,1.55],[1.3,-3.3,1.15,1.55],[3.6,-1.2,1.15,1.5]]){
  print.moveTo(x+rx,y);print.ellipse(x,y,rx,ry,0,0,Math.PI*2)
 }
 // Only erase the area painted on the previous frame. 12 units cover
 // the longest rotated leaf, including its outline and antialiasing.
 let left=400,right=0,top=365,bottom=0
 function include(x,y){
  left=Math.min(left,x);right=Math.max(right,x)
  top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 const [ink,rim,...colors]=[
  ['#8d461c','#ffe9ac','#ffb33f','#ffe18b','#fff1bb'],
  ['#3877ac','#d9ffff','#ffffff','#b8edff','#efffff'],
  ['#44283d','#ffb977','#634d60','#a28c91','#e5c7ac'],
  ['#374522','#e9ed88','#57cb39','#c4e43c','#ffbe38']
 ][island]
 ctx.setTransform(2,0,0,2,0,0)
 function clear(){ctx.clearRect(0,0,400,365)}
 clear()
 function contact(p,a,b,n,now){
  const angle=Math.atan2(b.y-a.y,b.x-a.x)
  const dx=Math.cos(angle),dy=Math.sin(angle)
  const side=n%4<2?1:-1,front=n%2
  const along=front?13:-5
  const x=p.x+along*dx-4*side*dy,y=p.y-26+along*dy*.38+side*3*dx
  // Las patas traseras pisan el rastro delantero. Dejar una sola marca legible.
  if(!front)marks.push({x,y,angle,now})
  for(let i=0;i<(island===3?2:5);i++){
   const spread=(Math.random()-.5)*23
   const drift=15+Math.random()*22
   dust.push({x,y,now,vx:-dx*drift-dy*spread,vy:-dy*drift*.55+dx*spread,
    lift:5+Math.random()*(island===2?18:11),life:340+Math.random()*210+(island>=2?150:0),
    size:1.35+Math.random()*1.8,spin:Math.random()*6,color:colors[i%3]})
  }
 }
 function paint(now){
  if(!marks.length&&!dust.length)return false
  if(right>=left)ctx.clearRect(Math.floor(left)-12,Math.floor(top)-12,Math.ceil(right-left)+26,Math.ceil(bottom-top)+26)
  left=400;right=0;top=365;bottom=0
  if(reducedMotion.matches||document.hidden||$('outcome').hidden)return false
  while(marks.length&&now-marks[0].now>=1850)marks.shift()
  for(const m of marks){
   include(m.x,m.y)
   ctx.save()
   ctx.translate(m.x,m.y)
   ctx.rotate(m.angle+Math.PI/2)
   ctx.globalAlpha=Math.min(.94,1-(now-m.now-1000)/850)
   ctx.fillStyle=ink;ctx.strokeStyle=rim;ctx.lineWidth=1.35
   ctx.stroke(print);ctx.fill(print);ctx.restore()
  }
  for(let i=dust.length-1;i>=0;i--){
   const d=dust[i],t=(now-d.now)/d.life
   if(t>=1){dust.splice(i,1);continue}
   ctx.save()
   const arc=4*t*(1-t)
   const x=d.x+d.vx*t*(2-t),y=d.y+d.vy*t*(2-t)-d.lift*(island===2?1-Math.exp(-4*t):arc)
   include(x,y)
   ctx.translate(x,y)
   ctx.globalAlpha=(1-t*t)*(island===2?.77:1)
   ctx.fillStyle=d.color
   ctx.rotate(d.spin+t*5)
   ctx.beginPath()
   if(island===3){
    ctx.scale(1.6+d.size,1.6+d.size)
    ctx.moveTo(-1.5,0);ctx.quadraticCurveTo(0,-1.65,1.5,0);ctx.quadraticCurveTo(0,1.65,-1.5,0)
    ctx.strokeStyle='#38672a';ctx.lineWidth=.25;ctx.stroke();ctx.fill()
    ctx.fillStyle='#538120';ctx.fillRect(-1.6,-.07,2.3,.14)
   }else{
    const r=d.size*(1-.5*t)
    if(island===2)ctx.fillRect(-r,-r*.6,2*r,1.2*r)
    else{
     ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()
     if(island===1){ctx.strokeStyle='#97ddff';ctx.lineWidth=.6;ctx.stroke()}
    }
   }
   ctx.restore()
  }
  return !!(marks.length||dust.length)
 }
 return {contact,paint,clear}
}
// El tesoro es una celebración visual. Las recompensas se conceden al resolver la misión.
// Preview the chest look without changing the saved outfit.
function showChestPrize(island,traveller,replay=false){
 const card=$('chestPrize'),reward=chestRewards[island]
 const look=looks[reward.look]
 const preview=shopPreview('coco',{art:look[2]})
 preview.classList.remove('happy','hungry')
 const equip=$('chestEquip')
 function refresh(){
  equip.disabled=wear===reward.look
  equip.textContent=equip.disabled?(gemEnglish?localWord("✓ Equipped"):'✓ Equipado'):(gemEnglish?localWord("Equip"):'Equipar')
 }
 equip.onclick=replay?closeChestReplay:()=>{
  if(!unlockedLook(look))return
  wear=reward.look
  saveQuest(true)
  dress()
  refresh()
 }
 if(replay){
  equip.disabled=false
  equip.textContent=(gemEnglish?localWord("Back to map"):'Volver al mapa')
 }else refresh()
 $('chestAmount').textContent=replay?(gemEnglish?localWord("Already earned"):'Ya conseguido'):'+'+pawsText(reward.paws)
 $('chestName').textContent=reward.name
 $('chestModel').replaceChildren(preview)
 card.hidden=false
 const start=performance.now()
 let tried=false
 function pose(now){
  if(!preview.isConnected||card.hidden||$(vaultRun?'vault':replay?'quest':'outcome').hidden)return
  const t=reducedMotion.matches?2:Math.max(0,(now-start)/1000)
  if(t>=.22&&!tried){
   tried=true
   putAccessory(traveller,look[2])
   putAccessory(preview,look[2])
  }
  if(t>=1.72){
   window.cocoModel?.stride(preview,null)
   if(vaultRun)finishVaultScene()
   else if(!replay&&vaultComplete()){
    setTimeout(()=>{
     if(preview.isConnected&&!card.hidden&&!$('outcome').hidden&&!document.hidden)showVaultFinal()
    },reducedMotion.matches?2200:900)
   }
   return
  }
  const u=Math.max(0,Math.min(1,(t-.22)/.42))
  const v=Math.max(0,Math.min(1,(t-.64)/1.08))
  const drop=.65*(1-u*u)-.055*Math.sin(Math.PI*u)
  window.cocoModel?.stride(preview,{angle:-34+360*v*v*(3-2*v),drop})
  requestAnimationFrame(pose)
 }
 putAccessory(preview,'')
 pose(start)
}
function openIslandChest(island,dog){
 const group=$('treasureBurst')
 const gems=['#ff2866','#22beff','#ff6726','#19df97']
 const pieces=Array.from({length:18},(_,i)=>{
  const coin=i%2===0
  const el=document.createElementNS(group.namespaceURI,'g')
  const color=gems[(island+Math.floor(i/2))%4]
  el.innerHTML=coin?
   '<circle r="6.8" fill="#ffb01c" stroke="#984523" stroke-width="1.4"/><circle r="5.6" fill="#ffcf32" stroke="#fff591" stroke-width="1.6"/><path d="M0-4L2.5 0 0 4-2.5 0Z" fill="#eb7e0e"/><path d="M-5-3L-2-5" stroke="white" stroke-width="1.6"/>':
   '<path d="M-8-2L-4-7H4L8-2 0 7Z" fill="'+color+'" stroke="#512463" stroke-width="1.6"/><path d="M-8-2H8L4-7H-4Z" fill="white" opacity=".58"/><path d="M-4-2L0 7 4-2 0-7Z" fill="white" opacity=".4"/><path d="M4-2H8L0 7Z" fill="#281144" opacity=".38"/><path d="M-6-2L-3-6H1" stroke="white" stroke-width="1.5" fill="none"/>'
  group.append(el)
  const k=(i*7)%18
  return {el,coin,delay:.58+i*.032,life:1.04+.065*(i%5),dx:-118+155*k/17,height:32+((i*19)%36)}
 })
 return time=>{
  const turn=Math.min(1,Math.max(0,(time-1.08)/.61))
  window.cocoModel?.stride(dog,time<1.7?{angle:72-106*turn*turn*(3-2*turn),openTime:time}:null)
  for(const {el,coin,delay,life,dx,height} of pieces){
   const f=(time-delay)/life
   if(f<=0||f>=1){el.setAttribute('opacity','0');continue}
   const x=dx*f,y=34*f*f-4*height*f*(1-f)
   const size=Math.min(1,f*9,(1-f)*5)
   const spin=coin?.2+.8*Math.abs(Math.cos(f*13)):1
   el.setAttribute('opacity',Math.min(1,(1-f)*6))
   el.setAttribute('transform','translate('+x+' '+y+') rotate('+(dx*f*(coin?2:3))+') scale('+(size*spin)+' '+size+')')
  }
  if(time<2.5)return true
  group.replaceChildren()
  return false
 }
}
function chestSounds(bus,instant,movie=false){
 if(!bus||muted||effectsOff||!audio||document.hidden)return
 const now=audio.currentTime,release=now+(movie?1.5:instant?0:.38)
 // Toques de las patas, pestillo y golpe amortiguado de la tapa.
 if(!instant)for(const dt of movie?[.64,1.04]:[.19,.28])note(bus,now+dt,'sine',310,.065,.24,127)
 note(bus,release,'triangle',1080,.052,.25,480)
 note(bus,release+.054,'sine',256,.16,.34,90)
 note(bus,release+.11,'triangle',360,.21,.17,840)
 // Tintineos con un segundo parcial más agudo y una cola corta.
 const pitches=[1320,1980,1580,2360,1760,2640,2110,3150]
 pitches.forEach((hz,i)=>{
  const t=release+.22+(movie?.245:.072)*i
  note(bus,t,'sine',hz,.31,.19)
  note(bus,t,'sine',hz*2.08,.12,.064)
 })
 bark(true,bus,movie?[[3.71,585,.15],[3.96,705,.13]]:[[1.17,585,.15],[1.39,705,.13],[1.77,760,.21]])
}
// The gallery borrows the map, never the active mission or its reward logic.
let vaultRun=null,vaultTimer
const openedChests=()=>chestRewards.map((_,i)=>i).filter(chestWon)
function renderVault(message=''){
 const opened=openedChests()
 $('vaultCount').textContent=opened.length+(gemEnglish?localWord(" of "):' de ')+chestRewards.length+(gemEnglish?localWord(" open"):' abiertos')
 $('vaultPaws').textContent=pawsText(chestEarnings())+(gemEnglish?localWord(" earned"):' ganadas')
 $('vaultAll').disabled=!opened.length
 $('vaultFinal').disabled=!vaultComplete()
 $('vaultFinal').querySelector('span').textContent=vaultComplete()?(gemEnglish?localWord("★ Outfit unlocked · Watch celebration"):'★ Conjunto desbloqueado · Ver celebración'):(gemEnglish?localWord("Open all four chests to unlock the outfit"):'Abre los cuatro cofres para conseguir el conjunto')
 $('vaultHint').textContent=message||(opened.length?(gemEnglish?localWord("Replay scenes without earning rewards again."):'Puedes repetir las escenas sin volver a recibir premios.'):(gemEnglish?localWord("Complete an island’s 10 missions to open its chest."):'Completa las 10 misiones de una isla para abrir su cofre.'))
 $('vaultGrid').replaceChildren(...chestRewards.map((r,i)=>{
  const won=chestWon(i),btn=document.createElement('button')
  const tint=['#ff4076','#37c7ff','#ff823c','#30e6a3'][i]
  btn.style.setProperty('--glow',tint)
  btn.disabled=!won
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','-45 -48 90 81')
  svg.setAttribute('aria-hidden','true')
  const art=$('chest').cloneNode(true)
  art.removeAttribute('transform')
  const lid=art.querySelector('#lid'),loot=art.querySelector('#loot')
  lid.firstElementChild.setAttribute('fill',tint)
  if(won){
   lid.setAttribute('transform','translate(0 -16)')
   loot.children[1].setAttribute('fill',tint)
  }else loot.remove()
  art.removeAttribute('id')
  art.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'))
  svg.append(art)
  const title=document.createElement('strong'),detail=document.createElement('span'),status=document.createElement('b')
  title.textContent=islandNames[i]
  detail.textContent=won?r.name:islandScores(i).filter(Boolean).length+(gemEnglish?localWord(" of 10 missions"):' de 10 misiones')
  status.textContent=won?'▶ '+pawsText(r.paws):(gemEnglish?localWord("🔒 Locked"):'🔒 Cerrado')
  btn.append(title,svg,detail,status)
  if(won){
   btn.setAttribute('aria-label',(gemEnglish?localWord("Replay "):'Reproducir ')+islandNames[i]+', '+r.name+', '+pawsText(r.paws))
   btn.onclick=()=>beginVault([i],i)
  }
  return btn
 }))
}
$('vaultButton').onclick=()=>{renderVault();showPanel('vault')}
$('vaultAll').onclick=()=>beginVault(openedChests())
function beginVault(items,source=null){
 if(!items.length||vaultRun)return
 vaultRun={items,source,index:0}
 $('vaultShelf').hidden=true
 $('vaultPlayer').hidden=false
 $('vaultMap').append($('atlas'))
 playVault(0)
 $('vaultExit').focus({preventScroll:true})
}
function playVault(index){
 if(!vaultRun)return
 clearTimeout(vaultTimer)
 const {items}=vaultRun
 if(index>=items.length){endVault(true);return}
 if(index<0)return
 vaultRun.index=index
 const island=items[index]
 $('vaultPlaying').textContent=(index+1)+(gemEnglish?localWord(" of "):' de ')+items.length+' · '+islandNames[island]
 $('vaultPrev').disabled=index===0
 $('vaultNext').textContent=index===items.length-1?(items.length===4?(gemEnglish?localWord("Celebrate"):'Celebrar'):(gemEnglish?localWord("Finish"):'Finalizar')):(gemEnglish?localWord("Next ›"):'Siguiente ›')
 drawMap(null,false,true,island)
}
// Start the reading delay only when the accessory animation has finished.
function finishVaultScene(){
 if(!vaultRun)return
 clearTimeout(vaultTimer)
 vaultTimer=setTimeout(()=>{
  if(vaultRun&&!document.hidden)playVault(vaultRun.index+1)
 },reducedMotion.matches?3400:1500)
}
document.addEventListener('visibilitychange',()=>{
 if(!vaultRun)return
 if(document.hidden)clearTimeout(vaultTimer)
 else playVault(vaultRun.index)
})
function endVault(finished=false){
 cancelTreasureMovie?.()
 cancelTreasureMovie=null
 if(!vaultRun)return
 const {source,items}=vaultRun
 vaultRun=null
 clearTimeout(vaultTimer)
 cancelAnimationFrame(walkFrame)
 replayBus?.disconnect()
 replayBus=null
 $('atlas').classList.remove('cheering')
 $('treasureBurst').replaceChildren()
 $('chestPrize').hidden=true
 $('chestModel').replaceChildren()
 $('journey').after($('atlas'))
 $('vaultPlayer').hidden=true
 $('vaultShelf').hidden=false
 syncMapAudio()
 renderVault(finished?(gemEnglish?localWord("Playback complete."):'Reproducción terminada.'):'')
 const origin=source===null?$('vaultAll'):$('vaultGrid').children[source]
 origin.focus({preventScroll:true})
 if(finished&&items.length===chestRewards.length)showVaultFinal()
}
$('vaultPrev').onclick=()=>playVault(vaultRun.index-1)
$('vaultNext').onclick=()=>playVault(vaultRun.index+1)
$('vaultExit').onclick=()=>endVault()
let walkFrame,replayBus
const chestReplay=$('chestReplay')
function closeChestReplay(){
 if(!chestReplay.classList.contains('playing'))return
 drawMap(selectedQuest)
 chestReplay.focus({preventScroll:true})
}
chestReplay.onclick=()=>{
 if(chestReplay.hidden||$('quest').hidden||!chestWon(islandOf(selectedQuest)))return
 if(chestReplay.classList.contains('playing'))closeChestReplay()
 else drawMap(selectedQuest,false,true)
}
let cancelTreasureMovie
function drawMap(index,advance=false,replay=false,island=islandOf(selectedQuest)){
 cancelTreasureMovie?.()
 cancelTreasureMovie=null
 replayBus?.disconnect()
 replayBus=null
 cancelAnimationFrame(walkFrame)
 $('treasureBurst').replaceChildren()
 $('chestPrize').hidden=true
 $('chestModel').replaceChildren()
 let treasure,startChest
 const map=$('atlas'),walker=$('traveller'),line=$('walked')
 const offset=island*10
 const done=islandScores(island).filter(Boolean).length
 chestReplay.hidden=index===null||done!==10
 chestReplay.classList.toggle('playing',replay&&!vaultRun)
 chestReplay.firstElementChild.textContent=replay?'×':'▶'
 chestReplay.title=replay?(gemEnglish?localWord("Close replay"):'Cerrar repetición'):(gemEnglish?localWord("Replay chest of "):'Volver a ver el cofre de ')+islandNames[island]
 chestReplay.setAttribute('aria-label',chestReplay.title)
 const [stops,bends]=routes[island]
 const tracks=pawTrail(island)
 const pathTo=count=>'M'+stops[0].join(' ')+bends.slice(0,count).map(([x,y],i)=>' Q'+x+' '+y+' '+stops[i+1].join(' ')).join('')
 map.classList.toggle('aurora',island===1)
 map.classList.toggle('brasa',island===2)
 map.classList.toggle('jade',island===3)
 map.firstElementChild.setAttribute('viewBox',island?'0 -48 400 413':'0 0 400 365')
 syncMapAudio()
 $('trail').setAttribute('d',pathTo(10))
 $('dotted').setAttribute('d',pathTo(10))
 const dog=shopPreview('coco',{art:looks[wear][2]})
 dog.removeAttribute('tabindex')
 dog.classList.remove('hungry','happy')
 walker.replaceChildren(dog)
 map.classList.remove('moving','found','cheering')
 $('route').inert=index===null||replay
 $('route').replaceChildren()
 for(const q of missions.slice(offset,offset+10)){
  const btn=document.createElement('button'),j=q.index
  const [x,y]=stops[j-offset]
  btn.style.left=x/4+'%'
  btn.style.top=y/365*100+'%'
  btn.disabled=!canPlay(j)
  btn.setAttribute('aria-pressed',String(j===index))
  btn.setAttribute('aria-label',(j+1)+'. '+q.name+(btn.disabled?(gemEnglish?localWord(" locked"):' bloqueada'):' · '+stars[j]+(gemEnglish?localWord(" stars"):' estrellas'))+(j-offset===done?(gemEnglish?localWord(" · Coco is here"):' · Coco está aquí'):''))
  btn.innerHTML=(j+1)+'<span>'+(btn.disabled?'🔒':starsText(stars[j]))+'</span>'
  btn.onclick=()=>showMap(j)
  $('route').append(btn)
 }
 function mapPoint(x,y){
  // En Jade, separar las orejas de Coco del candado de la misión 40.
  if(island===3){
   const [cx,cy]=stops[4]
   x+=23*Math.max(0,1-Math.hypot(x-cx,y-cy)/54)
  }
  return {x,y}
 }
 function position(x,y){
  walker.style.transform=''
  walker.style.left=x/4+'%'
  walker.style.top=(y-19)/365*100+'%'
 }
 function arrive(){
  window.cocoModel?.stride(dog,null)
  map.classList.remove('moving')
  map.classList.toggle('found',done===10)
  if((advance||replay)&&done===10&&!reducedMotion.matches&&!document.hidden&&map.getClientRects().length&&$('treasureFilm').canPlayType('video/mp4')){
   line.style.strokeDasharray=''
   const end=mapPoint(...stops[done])
   position(end.x,end.y)
   $('treasureIsland').textContent=islandNames[island]
   $('treasureTitle').style.setProperty('--islandGold',['#ffbfd2','#aefaff','#ffe391','#aeffd7'][island])
   cancelTreasureMovie=playCelebration($('treasureMovie'),$('treasureFilm'),$('skipTreasureFilm'),()=>{
    cancelTreasureMovie=null
    if(walker.contains(dog)&&map.getClientRects().length)showChestPrize(island,dog,replay)
   },bus=>chestSounds(bus,false,true))
   return
  }
  if((advance||replay)&&done===10){
   if(!reducedMotion.matches){
    map.classList.add('cheering')
    startChest=performance.now()
    treasure=openIslandChest(island,dog)
   }else showChestPrize(island,dog,replay)
  }
  if(replay&&mapAudio){
   replayBus=audio.createGain()
   replayBus.connect(mapAudio.bus)
   chestSounds(replayBus,reducedMotion.matches)
  }
  if(advance&&done&&mapAudio&&!$('outcome').hidden&&map.parentElement===$('outcome')){
   // El saludo del cofre se retrasa hasta que la tapa está abierta.
   if(done===10)chestSounds(mapAudio.bus,reducedMotion.matches)
   else bark(true,mapAudio.bus,[[.075,610,.125],[.255,735,.155]])
  }
  line.style.strokeDasharray=''
  const end=mapPoint(...stops[done])
  position(end.x,end.y)
 }
 line.setAttribute('d',pathTo(done))
 // La repetición parte del cofre y nunca ejecuta el cierre de misión.
 if(replay){
  arrive()
  if(treasure)fade(startChest)
  return
 }
 if(!advance||!done||reducedMotion.matches){arrive();return}
 const length=line.getTotalLength()
 line.setAttribute('d',pathTo(done-1))
 const start=line.getTotalLength()
 line.setAttribute('d',pathTo(done))
 // Muestrear el camino visible, incluidas las desviaciones de Jade y del cofre.
 function sample(u){
  const p=line.getPointAtLength(start+(length-start)*u)
  const approach=done===10?u:0
  return mapPoint(p.x-46*approach,Math.max(86,p.y+32*approach))
 }
 const path=Array.from({length:41},(_,i)=>sample(i/40))
 // Use the same arc-length samples for the route, heading and footfalls.
 // Reading SVG geometry after moving the traveller would force layout.
 function along(u){
  const i=Math.min(39,Math.floor(u*40)),f=u*40-i
  const a=path[i],b=path[i+1]
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,distance:a.distance+(b.distance-a.distance)*f}
 }
 let total=0
 path.forEach((p,i)=>{
  if(i)total+=Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y)
  p.distance=total
 })
 const begin=performance.now()
 const duration=Math.max(1430,total*20)
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 let facing=-34,lastContact=0,arrivalAngle,lastU
 // One presentation clock for the path, skeleton, prints and audio.
 // Spread intermittent late frames over several steps, without accumulating
 // drift. A suspended tab resumes at the actual point in the journey.
 let elapsed=0,previous=begin,interval=1000/60
 map.classList.add('moving')
 const translate=CSS.supports('container-type:inline-size')&&CSS.supports('width:1cqw')
 if(translate)position(0,19)
 function step(now){
  if(reducedMotion.matches){tracks.clear();arrive();return}
  const target=Math.max(0,now-begin)
  const delta=now-previous
  if(delta<500){
   if(delta>0)interval+=.12*(delta-interval)
   const remaining=Math.max(0,target-elapsed)
   elapsed+=Math.min(remaining*.45,Math.max(50,interval*1.6))
  }else elapsed=target
  previous=now
  const t=Math.max(0,Math.min(1,(elapsed-310)/duration))
  // Aceleración corta y velocidad constante durante el tramo central.
  const ramp=.15
  const u=(t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2)/(1-ramp)
  const p=along(u),before=along(Math.max(0,u-.1)),after=along(Math.min(1,u+.1))
  if(u!==lastU){
   lastU=u
   const distance=start+(length-start)*u
   line.style.strokeDasharray=distance+' '+(length+1)
   // The marker layer spans 400 x 365 units under the island header.
   if(translate)walker.style.transform='translate('+p.x/4+'cqw,'+(p.y-19)/4+'cqw) translate(-50%,-100%)'
   else position(p.x,p.y)
  }
  const yaw=Math.atan2(after.x-before.x,(after.y-before.y)*.65)*180/Math.PI
  facing=yaw+360*Math.round((facing-yaw)/360)
  // Keep the chosen direction through the entire turn, even across ±180°.
  if(elapsed>=duration+170&&arrivalAngle===undefined){
   const idle=done===10?72:-34
   arrivalAngle=idle+360*Math.round((facing-idle)/360)
  }
  const rest=arrivalAngle??-34
  const turn=smooth(elapsed/420)*(1-smooth((elapsed-duration-170)/440))
  const cycles=p.distance/20.5
  // Cada cuarto de ciclo entra una pata en apoyo. Tras un salto de fotogramas,
  // solo suena el contacto más reciente, sin acumular golpes atrasados.
  const contact=Math.floor(cycles*4)
  if(contact>lastContact){
   lastContact=contact
   if(t<1&&!document.hidden)tracks.contact(p,before,after,contact,now)
   if(t<1&&map.parentElement===$('outcome')&&!$('outcome').hidden)
    mapFootstep(island,contact)
  }
  window.cocoModel?.stride(dog,{
   angle:rest+(facing-rest)*turn,
   cycles,
   weight:smooth(t/.14)*smooth((1-t)/.14)
  },now)
  if(elapsed<duration+615){
   tracks.paint(now)
   walkFrame=requestAnimationFrame(step)
  }else{
   arrive()
   fade(now)
  }
 }
 function fade(now){
  const panel=vaultRun?$('vaultMap'):$(replay?'quest':'outcome')
  if(treasure&&$('chestPrize').hidden&&!panel.hidden&&map.parentElement===panel&&
    (reducedMotion.matches||document.hidden||now-startChest>=1720))showChestPrize(island,dog,replay)
  if(treasure){
   if(reducedMotion.matches||document.hidden||!map.getClientRects().length){
    $('treasureBurst').replaceChildren()
    window.cocoModel?.stride(dog,null)
    map.classList.remove('cheering')
    treasure=null
   }else if(!treasure(Math.max(0,(now-startChest)/1000))){
    map.classList.remove('cheering')
    treasure=null
   }
  }
  if(tracks.paint(now)||treasure)walkFrame=requestAnimationFrame(fade)
 }
 step(performance.now())
}
const islandButtons=Array.from($('islands').children)
islandButtons.forEach((btn,j)=>btn.onclick=()=>showMap(currentStop(j)))
// Bonus boards share the existing drop, hold, scoring and cascade engine.
// x and y identify a known landing, in order. Only locked cells count.
const lightPlans=[
 {name:['Puente de Rubí','Ruby bridge'],seed:[0,1,2,5,6,7],parts:[['O',3,12]]},
 {name:['Arco de hielo','Ice arch'],seed:[3,7],parts:[['trio',0,13],['L',4,12]]},
 {name:['Torres de lava','Lava towers'],seed:[7],parts:[['O',0,12],['L',2,12],['O',5,12]]},
 {name:['Pasarela de Jade','Jade walkway'],seed:[7],parts:[['O',0,12],['L',2,12],['I',0,11],['O',5,12]]}
].map((p,i)=>{
 const targets=[]
 const pieces=p.parts.map(([shape,x,y])=>{
  const cells=[]
  shapes[shape].forEach((row,b)=>[...row].forEach((v,a)=>{
   if(v==='1'){
    targets.push((y+b)*8+x+a)
    let k=(x+a+2*(13-y-b)+i)%5
    while(cells.some(cell=>cell[2]===k))k=(k+1)%5
    cells.push([a,b,k])
   }
  }))
  const startX=Math.floor((8-shapes[shape][0].length)/2)
  return {x:startX,y:0,startX,cells,original:cells}
 })
 return {...p,targets,pieces}
})
function lightMission(index){
 const p=lightPlans[islandOf(index)]
 return {index,name:earlyText(p.name[0],p.name[1]),key:'lights',label:gemEnglish?localWord('Lights'):'Luces',
  target:p.targets.length,limit:p.parts.length+2,minScore:0,three:p.parts.length,two:p.parts.length+1}
}
function lightWon(i){
 try{return localStorage.getItem('gemita.light.v1.'+i)==='1'}catch{return false}
}
function setupLight(i){
 const p=lightPlans[islandOf(i)]
 questRun.lit=[]
 questRun.m=lightMission(i)
 reset(i+1)
 untilRaid=99
 for(const x of p.seed){grid[13][x]=(x+islandOf(i))%5;owners[13][x]=++serial}
 const opening=p.pieces.map(item=>JSON.parse(JSON.stringify(item)))
 piece=opening.shift()
 opening.forEach((v,j)=>queue[j]=v)
 next=queue[0]
 $('start').click()
}
function lightTile(x,y){
 if(!questRun?.lit)return
 const id=y*8+x
 if(!lightPlans[islandOf(questRun.m.index)].targets.includes(id)||questRun.lit.includes(id))return
 ctx.save();ctx.translate(x*100,y*100)
 ctx.fillStyle='#dafbff49';ctx.strokeStyle='#fff';ctx.lineWidth=6
 ctx.beginPath();ctx.roundRect(6,6,88,88,17);ctx.fill();ctx.stroke()
 ctx.fillStyle='#fff';ctx.beginPath()
 ctx.moveTo(50,19);ctx.lineTo(59,41);ctx.lineTo(81,50);ctx.lineTo(59,59)
 ctx.lineTo(50,81);ctx.lineTo(41,59);ctx.lineTo(19,50);ctx.lineTo(41,41);ctx.fill()
 ctx.restore()
}
function lockLights(){
 const q=questRun
 if(!q?.lit)return
 const p=lightPlans[islandOf(q.m.index)]
 for(const [a,b] of piece.cells){
  const id=(piece.y+b)*8+piece.x+a
  if(p.targets.includes(id)&&!q.lit.includes(id))q.lit.push(id)
 }
 q.value=q.lit.length
}
function lightEntry(i){
 const island=islandOf(i)
 $('openLights').textContent=(lightWon(island)?'✓ ':'✦ ')+(gemEnglish?localWord('Light board'):'Tablero de luces')
}
function previewLights(){
 const i=selectedQuest,island=islandOf(i),p=lightPlans[island],m=lightMission(i)
 $('lightsTitle').textContent=m.name
 $('lightsInfo').textContent=gemEnglish?
 localWord('Cover all ')+m.target+localWord(' white stars in ')+m.limit+localWord(' pieces. Each counts once when a piece locks, even if the row clears.'):
 'Cubre las '+m.target+' estrellas blancas en '+m.limit+' piezas. Cuentan al colocar la pieza, incluso si se borra la fila.'
 $('lightsRule').textContent=gemEnglish?localWord('Optional · Your mission stars stay intact.'):'Opcional · Conservas tus estrellas de misión.'
 $('lightsStart').textContent=gemEnglish?localWord('▶ Play board'):'▶ Jugar tablero'
 $('lightsBack').textContent=gemEnglish?localWord('Back to map'):'Volver al mapa'
 const c=$('lightsPlan').getContext('2d')
 c.clearRect(0,0,800,400)
 for(let y=10;y<=13;y++)for(let x=0;x<8;x++){
  const mark=p.targets.includes(y*8+x)
  c.fillStyle=mark?'#6a74ba':'#130f32'
  c.beginPath();c.roundRect(x*100+4,(y-10)*100+4,92,92,18);c.fill()
  if(mark){c.fillStyle='white';c.font='bold 68px sans-serif';c.textAlign='center';c.fillText('✦',x*100+50,(y-10)*100+74)}
  if(y===13&&p.seed.includes(x))drawGem(c,x*100,300,(x+island)%5,null)
 }
 $('lightsDialog').showModal()
}
function endLights(){
 const q=questRun,i=q.m.index,won=objectiveMet(q),island=islandOf(i)
 missionOptions(won,false)
 let saved=true
 if(won)try{localStorage.setItem('gemita.light.v1.'+island,'1')}catch{saved=false}
 discardRun()
 clearTimeout(timer);state='over';menuPending=false;questRun=null;syncMusic()
 $('game').hidden=true;$('home').hidden=false
 $('journey').after($('atlas'))
 $('outcomeTitle').textContent=won?(gemEnglish?localWord('All lit up!'):'¡Todo iluminado!'):(gemEnglish?localWord('Try again'):'Otro intento')
 $('wonStars').textContent=won?'✦':'◇'
 $('wonStars').setAttribute('aria-label',$('outcomeTitle').textContent)
 $('summary').textContent=q.m.name+' · '+q.value+'/'+q.m.target+' · '+points+localWord(' pts')
 $('prize').textContent=!saved?(gemEnglish?localWord('Could not save this badge.'):'No se pudo guardar la insignia.'):won?(gemEnglish?localWord('Island badge earned'):'Insignia de la isla conseguida'):(gemEnglish?localWord('Try holding a piece to change the order.'):'Prueba a reservar una pieza para cambiar el orden.')
 $('nextReward').hidden=$('nextQuest').hidden=true
 $('againQuest').textContent=gemEnglish?localWord('↻ Retry board'):'↻ Repetir tablero'
 $('againQuest').onclick=()=>startQuest(i,true)
 $('viewMap').textContent=gemEnglish?localWord('Back to map'):'Volver al mapa'
 $('viewMap').onclick=()=>showMap(i)
 showPanel('outcome')
 if(won){chime(1,false);animateUI($('wonStars'),[{transform:'scale(.6)'},{transform:'scale(1)'}],380)}
}
$('openLights').onclick=previewLights
$('lightsStart').onclick=()=>{$('lightsDialog').close();startQuest(selectedQuest,true)}
$('lightsBack').onclick=()=>$('lightsDialog').close()

function showMap(i=selectedQuest){
 if(!canPlay(i))return
 selectedQuest=i
 const m=missions[i],island=islandOf(i)
 islandButtons.forEach((btn,j)=>{
  btn.setAttribute('aria-pressed',String(j===island))
  btn.disabled=!islandOpen(j)
  btn.textContent=(btn.disabled?'🔒 ':'')+islandNames[j].replace(/^Isla | Island$/g,'')
  btn.title=btn.disabled?(gemEnglish?localWord("Complete "):'Completa ')+islandNames[j-1]+(gemEnglish?localWord(" to enter"):' para entrar'):islandNames[j]
 })
 const locked=islandNames.findIndex((_,j)=>!islandOpen(j))
 $('journey').textContent='★ '+islandStars(island)+'/30 · '+islandScores(island).filter(Boolean).length+(gemEnglish?localWord("/10 missions"):'/10 misiones')+(locked>0?' · '+islandNames[locked].replace(/^Isla | Island$/g,'')+(gemEnglish?localWord(" after "):' tras la ')+locked*10:'')+(storageOK?'':(gemEnglish?localWord(" · This session only"):' · Solo esta sesión'))
 $('journey').after($('atlas'))
 drawMap(i)
 lightEntry(i)
 $('missionName').textContent=(i+1)+'. '+m.name
 $('objective').textContent=m.goal
 $('limits').textContent='★ '+m.limit+' · ★★ '+m.two+' · ★★★ '+m.three+(gemEnglish?localWord(" pieces"):' piezas')
 $('beginQuest').textContent=(gemEnglish?localWord("▶ Play · "):'▶ Jugar · ')+$('difficulty').querySelector(':checked').nextElementSibling.textContent
 if($('quest').hidden||$('home').hidden)showPanel('quest')
 $('route').children[i%10].focus({preventScroll:true})
}
let leavingAtlas=false
 async function retireAtlas(){
  const map=$('atlas'),walker=$('traveller')
  const panel=map.closest('#quest,#outcome')
  if(!panel||panel.hidden||$('home').hidden)return true
  leavingAtlas=true
  try{
   panel.inert=true
   panel.style.display='none'
   cancelAnimationFrame(walkFrame)
   if(walker.firstElementChild)window.cocoModel?.stride(walker.firstElementChild,null)
   walker.replaceChildren()
   $('route').replaceChildren()
   $('pawTrail').width=0
   $('treasureBurst').replaceChildren()
   $('chestModel').replaceChildren()
   map.classList.remove('moving','cheering')
   syncMapAudio()
   // Submit a frame without island textures before allocating the board.
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   return !panel.hidden&&!$('home').hidden
  }finally{
   panel.style.removeProperty('display')
   panel.inert=false
   leavingAtlas=false
  }
 }
async function startQuest(i,lights=false){
 if(leavingAtlas)return
 if(!canPlay(i))return
 if(state==='paused'&&!await gemConfirm((gemEnglish?localWord("End the paused game to start this mission?"):'¿Terminar la partida en pausa para empezar esta misión?')))return
 closeChestReplay()
 if(!await retireAtlas())return
 selectedQuest=i
 questRun={balance:2,m:missions[i],used:0,value:0,types:new Set(),powerIndex:0,removed:0,powerCounts:[0,0,0]}
 if(lights)return setupLight(i)
 reset(i+1)
 if([3,12,23,33].includes(i))untilRaid=5
 if(i===15||i===34){queue[0].cells[0][3]=powers[0];questRun.powerIndex=1;untilSpecial=4}
 if(i===4||i===8)queue[0].cells[0][3]='cross'
 function seed(x,y,k,mark=null){
  grid[y][x]=k;owners[y][x]=++serial;specials[y][x]=mark
 }
 if(i===0)for(let x=0;x<4;x++)seed(x,13,x)
 if(i===5||i===9){
  const y=i===5?13:12
  if(i===9)for(let x=0;x<8;x++)if(x!==2&&x!==5)seed(x,13,x===3?0:(x%4)+1,x===3?'ruby':null)
  for(const x of [0,1,2,3,4,5])seed(x,y,x===3||i===9&&x===4?STONE:x%5)
 }
 if(i===13||i===19){
  if(i===19)for(const x of [0,1,2,4,5,7]){
   const crown=[1,4,7].includes(x)
   seed(x,13,crown?1:x%5,crown?'ruby':null)
  }
  for(const x of [0,1,2,3,4,5])seed(x,i===13?13:12,x===1||x===4?STONE:x%5)
 }
 // Un hueco de dos columnas permite practicar la primera doble.
 if([7,16,27].includes(i)){
  for(let y=12;y<=13;y++)for(let x=0;x<6;x++)seed(x,y,(2*y+x)%5)
 }
 if(i===14)for(const y of [12,13])for(let x=0;x<5;x++)seed(x,y,(x+y)%5)
 if(i===18)queue[0].cells[0][3]='color'
 if(i===22){
  for(const x of [0,1,2,3,4,5])seed(x,13,[0,2,3,5].includes(x)?STONE:x)
 }
 if([24,26,36,37].includes(i)){
  queue[0].cells[0][3]='cross'
  untilSpecial=2
  if(i===36)queue[1].cells[0][3]='burst'
 }
 if(i===25)for(const y of [12,13])for(let x=0;x<6;x++)seed(x,y,(x+y)%5)
 if(i===29){
  for(const y of [12,13])for(let x=0;x<8;x++){
   if((y===13?[2,6]:[3,5]).includes(x))continue
   const crown=(y===13?[0,4,7]:[1,6]).includes(x)
   seed(x,y,crown?2:(x+y)%5,crown?'ruby':null)
  }
  for(const x of [0,1,2,4,6,7])seed(x,11,[1,4,6].includes(x)?STONE:(x+3)%5)
 }
 if(i===32){
  for(let x=0;x<6;x++){
   seed(x,13,x%2===0?STONE:x%5)
   seed(x,12,x===1||x===3?STONE:(x+2)%5)
  }
 }
 if(i===35){
  for(let y=11;y<=13;y++)for(let x=0;x<7;x++)seed(x,y,(2*y+x)%5)
 }
 if(i===39){
  const layers=[
   [3,0,2,null,3,1,4,3],
   [1,3,null,4,3,2,null,0],
   [3,2,1,null,0,4,3,null],
   [STONE,null,STONE,1,STONE,null,2,STONE]
  ]
  layers.forEach((row,d)=>row.forEach((k,x)=>{
   if(k!==null)seed(x,13-d,k,k===3?'ruby':null)
  }))
 }
 $('start').click()
}
function missionProgress(key,n=1){
 if(questRun?.m.key!==key)return
 questRun.value=key==='combo'?Math.max(questRun.value,n):questRun.value+n
}
const starsFor=(m,cost)=>cost<=m.three?3:cost<=m.two?2:1
function objectiveMet({m,value}){
 return value>=m.target&&points>=m.minScore
}
// Unload only at the end of playback. A paused or scrubbed replay keeps its decoder.
function releaseMovie(video){
 video.pause()
 if(!video.hasAttribute('src'))return
 video.dataset.asset=video.getAttribute('src')
 video.removeAttribute('src')
 video.load()
}
function prepareMovie(video){
 if(!video.hasAttribute('src')&&video.dataset.asset)video.src=video.dataset.asset
}
function playCelebration(modal,film,skip,done,sounds){
 if(reducedMotion.matches||document.hidden||!modal.showModal||!film.canPlayType('video/mp4'))return done()
 let finished=false,bus
 const deadline=setTimeout(finish,8500)
 function finish(event){
  if(finished)return
  finished=true
  clearTimeout(deadline)
  film.onended=film.onerror=film.onplaying=modal.oncancel=skip.onclick=null
  releaseMovie(film)
  bus?.disconnect()
  if(modal.open)modal.close()
  if(event!==false)done()
 }
 film.onended=film.onerror=modal.oncancel=skip.onclick=finish
 film.onplaying=()=>{
  film.onplaying=null
  if(!volume||muted||effectsOff||document.hidden)return
  bus=audio.createGain()
  bus.connect(volume)
  sounds(bus)
 }
 prepareMovie(film)
 modal.showModal()
 film.currentTime=0
 film.play().catch(finish)
 return ()=>finish(false)
}
function celebrateMission(done){
 playCelebration($('missionMovie'),$('missionFilm'),$('skipMissionFilm'),done,bus=>{
  bark(true,bus,[[.65,590,.15],[.86,700,.16],[2.48,755,.2]])
  for(const beat of [1.23,2.7]) [1047,1319,1568,2093].forEach((hz,i)=>note(bus,audio.currentTime+beat+i*.065,'sine',hz,.35,.15))
 })
}
function endQuest(){
 if(questRun.lit)return endLights()
 $('againQuest').textContent=gemEnglish?localWord('↻ Retry mission'):'↻ Repetir misión'
 $('againQuest').onclick=()=>startQuest(selectedQuest)
 const {m,used,value}=questRun
 selectedQuest=m.index
 const won=objectiveMet(questRun)
 const earned=won?starsFor(m,used):0
 missionOptions(won,used>=m.limit)
 const guided=questRun.helper!=null
 record5(questRun.helper==null?'adventure':'assisted',earned)
 const advance=won&&!stars[m.index]
 const previousLooks=looks.map(unlockedLook)
 stars[m.index]=Math.max(earned,stars[m.index])
 companionDirty=true
 saveQuest()
 discardRun()
 const prizes=looks.filter((look,j)=>!previousLooks[j]&&unlockedLook(look)).map(item=>item[1])
 state='over';clearTimeout(timer);menuPending=false
 questRun=null
 syncMusic()
 $('game').hidden=true;$('home').hidden=false
 $('outcomeTitle').textContent=won?(m.index===39?(gemEnglish?localWord("Jade conquered!"):'¡Jade conquistada!'):m.index===29?(gemEnglish?localWord("Ember treasure found!"):'¡Tesoro de Brasa recuperado!'):m.index===19?(gemEnglish?localWord("Aurora conquered!"):'¡Aurora conquistada!'):m.index===9?(gemEnglish?localWord("Treasure found!"):'¡Tesoro recuperado!'):(gemEnglish?localWord("Mission complete!"):'¡Misión superada!')):(gemEnglish?localWord("Almost there!"):'¡Casi lo tienes!')
 $('wonStars').textContent=starsText(earned)
 $('wonStars').setAttribute('aria-label',earned+(gemEnglish?localWord(" of 3 stars"):' de 3 estrellas'))
 $('summary').textContent=(guided?earlyText('Asistida · ','Assisted · '):'')+m.name+' · '+points+' pts\n'+m.label+' '+value+'/'+m.target+' · '+used+(gemEnglish?localWord(" of "):' de ')+m.limit+(gemEnglish?localWord(" pieces"):' piezas')
 $('prize').textContent=(prizes.length?(gemEnglish?localWord("New accessory! "):'¡Nuevo accesorio! ')+prizes.join(', '):won?(gemEnglish?localWord("Best result "):'Mejor resultado ')+starsText(stars[m.index])+' · ★ '+totalStars()+'/'+missions.length*3:m.goal)+(storageOK?'':(gemEnglish?localWord(" · This session only"):' · Solo en esta sesión'))
 if(advance&&m.index%10===9)$('prize').textContent='+'+pawsText(chestRewards[islandOf(m.index)].paws)+' · '+$('prize').textContent
 const destination=m.index%10===9?islandNames[islandOf(m.index)+1]:null
 if(advance&&destination)$('prize').textContent=(gemEnglish?'':'¡')+destination+(gemEnglish?localWord(" unlocked! "):' desbloqueada! ')+$('prize').textContent
 const island=islandOf(m.index),collected=islandStars(island)
 const gift=looks.find(([cost,,,zone=0])=>zone===island&&cost>collected)
 const tips=[]
 if(won&&stars[m.index]<3){
  const best=stars[m.index]
  tips.push((gemEnglish?localWord("For "):'Para ')+(best+1)+(gemEnglish?localWord(" stars, use "):' estrellas, usa ')+(best===1?m.two:m.three)+(gemEnglish?localWord(" pieces or fewer."):' piezas o menos.'))
 }
 if(gift){
  const missing=gift[0]-collected
  tips.push(gift[1]+' · '+(missing===1?(gemEnglish?localWord("1 more star needed"):'falta 1 estrella'):(gemEnglish?localWord("need "):'faltan ')+missing+(gemEnglish?localWord(" stars"):' estrellas'))+(gemEnglish?localWord(" on "):' en ')+islandNames[island]+'.')
 }
 $('nextReward').textContent=tips.join(' ')
 $('nextReward').hidden=!tips.length
 $('nextQuest').hidden=!won||m.index===missions.length-1
 $('nextQuest').textContent=destination?(gemEnglish?localWord("Explore "):'Explorar ')+destination+' →':(gemEnglish?localWord("Next mission →"):'Siguiente misión →')
 $('viewMap').textContent=prizes.length?(gemEnglish?localWord("View accessories"):'Ver accesorios'):(gemEnglish?localWord("Missions & accessories"):'Misiones y accesorios')
 $('viewMap').onclick=()=>prizes.length?wardrobe():showMap(advance?Math.min(m.index+1,missions.length-1):m.index)
 if(advance)$('wonStars').after($('atlas'))
 else $('journey').after($('atlas'))
 if(!won)return showPanel('outcome')
 celebrateMission(()=>{
  showPanel('outcome')
  if(advance)drawMap(null,true)
  animateUI($('wonStars'),[{transform:'scale(.4)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],540)
  chime(earned,false)
 })
}
$('quitQuest').onclick=async()=>{
 if(!await gemConfirm((gemEnglish?localWord("End this run? Your high scores and stars will be kept."):'¿Terminar el intento actual? Se conservarán tus récords y estrellas.')))return
 discardRun()
 questRun=null
 reset()
 showPanel('welcome')
}
$('adventure').onclick=()=>{
 const first=stars.findIndex(n=>!n)
 showMap(questRun?.m.index??(first<0?missions.length-1:first))
}
$('beginQuest').onclick=()=>startQuest(selectedQuest)
$('againQuest').onclick=()=>startQuest(selectedQuest)
$('nextQuest').onclick=()=>showMap(selectedQuest+1)
$('closet').onclick=wardrobe
$('backMap').onclick=()=>dailyWardrobe?showPanel('daily'):showMap()
$('starCount').textContent='★ '+totalStars()+'/'+missions.length*3
dress()

let dogTimer,dogLine='',barkIndex=0,piecesSeen=0
const wishes=[(gemEnglish?localWord("I want those gems!"):'¡Quiero esas gemas!'),(gemEnglish?localWord("That one’s mine!"):'¡Esa es para mí!'),(gemEnglish?localWord("Can I have one?"):'¿Me das una?'),(gemEnglish?localWord("Let’s grab the loot!"):'¡A por el botín!')]
function lickLips(dog){
 if(reducedMotion.matches)return
 dog.classList.remove('hungry')
 dog.getBoundingClientRect()
 dog.classList.add('hungry')
}
for(const dog of [homeDog,gameDog]){
 dog.addEventListener('animationend',e=>{
  if(e.animationName==='lickLips')dog.classList.remove('hungry')
 })
}
function dogHint(){
 const power=piece?.cells.find(cell=>cell[3])?.[3]||next.cells.find(cell=>cell[3])?.[3]
 const tip=piece?.cells.some(cell=>cell[2]===STONE)?(gemEnglish?localWord("Stone · Fill its row twice to break it."):'Piedra · Completa su fila dos veces para romperla.'):powerHints[power]
 $('buddy').classList.toggle('tip',!!tip)
 $('hint').textContent=holdAdvice()||tip||dogLine||coachTip()||wishes[0]
}
let nextJoySpin=false
// El giro se dibuja en el plano del suelo. Las vistas se comparten entre todas las Cocos.
const turnCount=48
let turnReady=false,turnId=0
function prepareTurn(){
 if(turnReady)return
 turnReady=true
 const defs=$('cocoEye').parentNode
 const css=document.createElement('style')
 let rules=''

 for(let i=0;i<turnCount;i++){
  const {markup,...view}=turnPose(i)
  defs.insertAdjacentHTML('beforeend',markup)
  turnViews.push(view)
  for(const [prefix,start,length] of [['turn',4,92],['preview',10,46]]){
   const name=prefix+'Pose'+i
   rules+=(prefix==='preview'?'#albumResume ':'')+'.spinJoy>.turnFrames>.pose'+i+'{animation-name:'+name+'}@keyframes '+name+'{'+(start+length*i/turnCount)+'%{visibility:visible}'+(start+length*(i+1)/turnCount)+'%{visibility:hidden}}'
  }
 }
 css.textContent=rules
 document.head.append(css)
}
function turnBlend(value,from,to){
 const u=Math.min(1,Math.max(0,(value-from)/(to-from)))
 return u*u*(3-2*u)
}
function turnPose(i,angle=null){
 const use=(id,x,y,sx=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+sx+' 1)"/>'
 const sin=Math.sin,cos=Math.cos,round=Math.round
 const tau=2*Math.PI
 const manual=angle!==null
 const t=manual?0:(i+.5)/turnCount
 const p=manual?0:t-.32*sin(t*tau)/tau
 const a=manual?angle*Math.PI/180:-1.05+tau*p,look=a-.29*sin(a)*(1+cos(a))+(manual?0:.18*sin(t*tau))
 const dx=sin(a),z=cos(a),face=sin(look),front=cos(look)
 const cx=287,bob=manual?0:round(5*cos(6*tau*p)-4)
 const shoulder=round(cx+81*dx),hip=round(cx-92*dx)
 const hx=round(shoulder+21*face),hy=round(181+bob+7*sin(3*tau*p))
 const fur='url(#cocoFur)',tan='url(#cocoTan)'
 const oval=(x,y,w,h,fill,stroke='none')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>'
 // Project paired features on the skull. Foreshorten each eye at the silhouette.
 let ears='',eyes=''
 for(const side of [-1,1]){
  const offset=round(side*(28+Math.abs(front)*53)-face*29)
  const earAngle=round(4*sin(3*tau*p+side)-side*6)
  const width=.56+.44*Math.abs(front)
  ears+='<g transform="translate('+offset+' -36) rotate('+earAngle+') scale('+side*width+' 1)"><path fill="'+fur+'" d="M-41 -17 Q-4 -80 85 -106 Q110 -110 88 -49 Q65 21 3 27Z"/>'
  ears+='<path opacity="'+turnBlend(front,-.16,.54)+'" fill="url(#cocoEar)" stroke="none" d="M-21 -12Q-1 -65 81 -95Q68 -3 9 10L17 -13L2 -6Z"/></g>'
  const normal=.81*front-side*.59*face
  const eyeX=round(64*face+side*51*front)
  const w=Math.min(1,normal*1.35)
  if(w>0)eyes+='<g transform="translate('+eyeX+' 0) scale('+w+' 1)">'+oval(0,-19,16,10,tan)+use('cocoEye',0,10)+'</g>'
 }
 const cheek=oval(round(face*40),51,61,29,tan)
 const nose=round(face*23)
 const snout='<g transform="translate('+round(face*81)+' 52)">'+
  oval(0,0,45,29,'url(#cocoCream)','#502733')+
  '<path fill="none" stroke-width="4" d="M-39 9 Q-32 21 '+nose+' 14 Q32 21 39 9 M'+nose+' 14v-17"/>'+
  '<g transform="translate('+nose+' -12)"><path fill="#24191e" d="M-19 -3C-22 -19 22 -19 19 -3Q0 24 -19 -3Z"/><path stroke="#f8d7c6" stroke-width="4" d="M-11 -7l12 -2"/></g></g>'
 const skull=oval(0,-4,94,92,fur,'#130e18')+'<path d="M-66 -64Q-26 -102 24 -90" stroke="#777989" stroke-width="3" fill="none"/>'
 const visibility=turnBlend(front,-.27,.18)
 const head='<g transform="translate('+hx+' '+hy+') rotate('+round(4*sin(3*tau*p))+')">'+ears+
  '<g opacity="'+turnBlend(front,-.69,-.38)+'">'+snout+'</g>'+skull+
  '<g opacity="'+visibility+'">'+cheek+'</g>'+eyes+'<g opacity="'+visibility+'">'+snout+'</g></g>'
 const legs=[]
 const limbs=[]
 for(const fore of [-1,1])for(const side of [-1,1]){
  const depth=fore*75*z-side*40*dx
  const x=round((fore>0?shoulder:hip)+side*(46*z+fore*10*dx))
  const phase=(3*p+(fore===side?0:.5))%1
  const planted=phase<.55
  const stride=manual?0:.68*Math.min(1,9*t,9*(1-t))
  const footAngle=a+stride*(planted?(.275-phase)*1.72:.946*(phase-.775)/.45)
  const lift=planted?0:stride*Math.sin(Math.PI*(phase-.55)/.45)
  const fx=round(cx+fore*(fore>0?76:107)*sin(footAngle)+side*(51*cos(footAngle)+fore*29*dx))
  const fy=round(474+depth*.235-lift*31)
  const knee=round((x+fx)/2+dx*(fore<0?-13:4))
  legs.push({knee,fx,fy,depth})
  const path='M'+x+' '+(347+bob)+' Q'+x+' 384 '+knee+' 417 L'+fx+' '+fy
  const limb='<path d="'+path+'" stroke="#110f1b" stroke-width="46" fill="none"/><path d="'+path+'" stroke="#211e29" stroke-width="37" fill="none"/><path d="M'+knee+' 425L'+fx+' '+fy+'" stroke="'+(depth<0?'#9c5e39':'#e79c60')+'" stroke-width="30"/>'+oval(round(fx+7*dx),fy+9,24,14,tan,'#17111d')+'<path d="M'+round(fx+7*dx-7)+' '+(fy+21)+'l2 -7m10 7l1 -7" stroke-width="2"/>'
  limbs.push({depth,limb})
 }
 const paws=limbs.sort((a,b)=>a.depth-b.depth).map(l=>l.limb).join('')
 const root=hip-55*dx
 const curl=-68*dx+57*z+(manual?0:14*sin(5*tau*p))
 const tail='<g transform="translate('+root+' '+(302+bob)+') rotate('+(Math.atan2(curl,110)*180/Math.PI)+')"><path fill="'+fur+'" d="M-13 0 Q-38 -53 0 -130 Q-9 -70 13 0 Q0 18 -13 0Z"/></g>'
 const rear=turnBlend(-z,.24,.63)
 // A continuous contour from neck to rump avoids overlapping shoulder and hip circles.
 const length=Math.abs(hip-shoulder)
 const rump=length+72
 const neck=turnBlend(z,-.95,.4)
 const backHeight=233+38*Math.abs(dx)
 const outline='M-48 233 Q0 '+(217-29*neck)+' 48 233 C86 282 91 382 44 400 Q'+(-length*.5)+' 429 '+(-length-44)+' 400 C'+(-rump-19)+' 382 '+(-rump-14)+' '+backHeight+' '+(-length-48)+' '+backHeight+' Q-51 '+backHeight+' -48 233Z'
 const blaze='<path fill="url(#cocoCream)" stroke="none" d="M-39 235 Q-27 279 -37 310 Q-34 365 6 386 L-1 365 Q25 382 43 323 Q29 291 42 233Z"/>'
 const trunk='<g transform="translate('+shoulder+' '+bob+') scale('+(dx<0?-1:1)+' 1)"><path d="'+outline+'" fill="'+fur+'" stroke="#110e18"/><g transform="translate('+Math.abs(dx)*25+' 0)" opacity="'+turnBlend(z,-.18,.48)+'">'+blaze+'</g></g>'
 const frame=(id,content)=>'<g id="turn'+id+i+'" stroke="#130e18" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+content+'</g>'
 const markup=frame('Body',paws+tail+trunk)+frame('Head',head)+frame('Tail','<g opacity="'+rear+'">'+tail+'</g>')
 const flip=dx>0?-1:1
 return {markup,back:z<-.55,dx,z,hx,hy,face,front,flip,shoulder,hip,bob,legs,
  tilt:round(4*sin(3*tau*p)),earTilt:7*sin(3*tau*p)}
}
const turnViews=[]
// Vistas frontal y trasera. El tejido sigue el tronco y los adornos conservan su tamaño.
const turnFabric={
 roseDress:['url(#pinkSatin)','#ffcee9','#ff4386'],
 lemonSilk:['#5fa5db','url(#lemonCheck)','#fffcdf'],
 berryBall:['#ec3261','url(#berrySatin)','#fffbed'],
 lagoonGown:['url(#seaSilk)','#50ecdc','#ffa8e6'],
 royalGown:['#282266','url(#royalVelvet)','#ffcc57'],
 cape:['#5932af','#7841ce','#ffc74d'],
 sailor:['#143576','#143576','#fffdf4'],
 islandQueen:['#004c60','#017c91','#ffda63','#004c60'],
 eclipseGuard:['#281954','#41238a','#ffda7d','#241653'],
 trackSuit:['#df254d','url(#berrySatin)','#fff7ca','#be1242'],
 explorerSuit:['#2c6758','#dd9c46','#ffda70'],
 ninjaSuit:['#232342','#242044','#2edcb8','#242044'],
 cosmicSuit:['#effaff','#7f9ad1','#29dfff','#f0f8ff']
}
function turnGarment(id,outfit,v){
 const colors=turnFabric[outfit]
 if(!colors)return ''
 const [fabric,back,trim,cuff]=colors
 const {dx,flip,shoulder,hip,bob,legs}=v
 let boots=''
 if(cuff)for(const {knee,fx,fy} of [...legs].sort((a,b)=>a.depth-b.depth)){
  const angle=Math.atan2(knee-fx,fy-417)*180/Math.PI
  boots+='<g transform="translate('+fx+' '+fy+') rotate('+angle+')"><rect x="-19" y="-35" width="38" height="32" rx="6" fill="'+cuff+'" stroke="#231935" stroke-width="3"/><path d="M-17 -12H17M-17 -23H17" stroke="'+trim+'" stroke-width="5"/></g>'
 }
 const side=Math.abs(dx)
 const skirt=['roseDress','lemonSilk','berryBall','lagoonGown','royalGown'].includes(outfit)
 const span=Math.abs(hip-shoulder)
 const radius=skirt?94:77
 const hem=skirt?'Q70 421 46 406Q22 427 0 412Q-22 427 -46 406Q-70 421 -94 390':'Q0 422 -77 390'
 const y=390-8*side
 const collar='<path fill="none" stroke="'+trim+'" stroke-width="10" d="M-60 270Q0 307 60 270M-54 '+y+'Q0 '+(y+24)+' 54 '+y+'"/>'
 const bib='<g opacity="'+turnBlend(v.z,-.6,.02)+'" transform="translate('+dx*29+' 0)"><use href="#'+id+'Badge"/></g>'
 const chest='<g transform="translate('+shoulder+' '+bob+')"><path fill="'+fabric+'" d="M-61 258Q0 234 61 258Q94 341 55 '+y+'Q0 '+(y+28)+' -55 '+y+'Q-94 341 -61 258Z"/>'+collar+bib+'</g>'
 const extra=skirt?backBow(51*dx,278,trim,'#cb6125','#6fe9ff',.62*side):''
 const moon='<path fill="#fff49c" stroke="none" d="M12 -32A32 32 0 1 0 30 18Q-19 20 12 -32Z"/>'+pin(21,-12,'#fff49c',.66)
 const emblem=outfit==='royalGown'?'<g transform="translate(0 345)">'+moon+'</g>':'<use href="#'+id+'Back"/>'
 const panel='<g transform="translate('+hip+' '+bob+')"><path fill="'+back+'" stroke="#261b40" d="M-'+radius+' 390Q-77 263 0 268Q77 263 '+radius+' 390'+hem+'Z"/><path d="M-61 308Q0 270 61 308M-'+(radius-11)+' 385Q0 412 '+(radius-11)+' 385" fill="none" stroke="'+trim+'" stroke-width="7"/>'+emblem+extra+'</g>'
 const middle='<rect fill="'+fabric+'" stroke="none" x="'+Math.min(hip,shoulder)+'" y="'+(274+bob)+'" width="'+span+'" height="116"/>'
 return boots+middle+(v.z<0?chest+panel:panel+chest)
}
function turnDecor(outfit){
 if(!turnFabric[outfit])return ['','']
 const [,back,trim]=turnFabric[outfit]
 const emblem={
  islandQueen:pin(0,0,'#ffda63',1),
  eclipseGuard:'<circle r="33" fill="#ffda7d"/><circle cx="11" cy="-7" r="26" fill="#41238a"/>'+pin(20,-4,'#fffdb9',.64),
  royalGown:jewel(0,0,'#e62985'),lemonSilk:daisy(0,0,1.05),lagoonGown:flower(false,'#ffa8e6','#fff8d8').replace('163 100','0 0'),
  sailor:'<path d="M0 -23V24M-23 3Q0 40 23 3M-14 -12H14" stroke="#ffe47b" fill="none" stroke-width="7"/>',
  cape:pin(0,0,trim,1.3),trackSuit:'<path fill="white" d="M-27 -28H26V-11L-6 28H-27L5 -12H-27Z"/>',
  explorerSuit:'<rect x="-35" y="-26" width="70" height="52" rx="11" fill="#ab6230"/><path d="M-34 -8H34M0 -7V8" stroke="#ffde88" stroke-width="8"/>',
  ninjaSuit:jewel(0,0,trim),cosmicSuit:'<circle r="28" fill="#35307e"/><circle r="15" fill="#f38bbf"/><ellipse rx="34" ry="7" stroke="#ffd484" stroke-width="5" fill="none" transform="rotate(-18)"/>'
 }[outfit]||backBow(0,0,trim,'#bb2554','#ffcb5b',.72)
 const bib={
  roseDress:backBow(0,0,'#ff4386','#b61659','#fff2bf',.55),
  lemonSilk:daisy(0,0,.66),
  berryBall:pin(0,0,'#fffbed',.65),
  lagoonGown:jewel(0,0,'#ffa8e6'),
  royalGown:jewel(0,0,'#e62985'),
  cape:pin(0,0,'#ffcf39',1.2),
  sailor:backBow(0,0,'#eb2443','#981435','#ffd65a',.67),
  islandQueen:jewel(0,0,'#ff2663'),
  eclipseGuard:jewel(0,0,'#46f8ee'),
  trackSuit:'<path d="M-39 -21L0 21L39 -21" fill="none" stroke="#fff2bd" stroke-width="12"/>',
  explorerSuit:pin(0,0,'#ffda70',.72),
  ninjaSuit:jewel(0,0,'#f74365'),
  cosmicSuit:'<rect x="-32" y="-18" width="64" height="38" rx="8" fill="#31355d"/><path d="M-19 -5H19" stroke="#57ebff" stroke-width="7"/>'
 }[outfit]
 return ['<g transform="translate(0 322)">'+bib+'</g>','<g transform="translate(0 335)">'+emblem+'</g>']
}
function turnAccessory(id,mount,v){
 const {hx,hy,face,front,tilt,shoulder,bob}=v
 if(!mount)return ''
 const attach=(part,matrix)=>'<use href="#'+id+part+'" transform="'+matrix+'"/>'
 if(mount==='neck'){
  if(v.back)return ''
  return attach('Hat','translate('+shoulder+' '+bob+') scale('+v.flip+' 1) translate(-250 12)')
 }
 const anchor='translate('+hx+' '+hy+') rotate('+tilt+') '
 if(mount==='leftEar'||mount==='rightEar'){
  const side=mount==='rightEar'?1:-1
  const x=side*85*front-face*32
  return attach('Hat',anchor+'translate('+x+' -78) rotate('+v.earTilt+') translate('+(side>0?-325:-167)+' -103)')
 }
 if(mount==='glasses'||mount==='goggles'){
  if(front<=0)return ''
  if(Math.abs(face)>.67)return attach('Lens',anchor+'translate('+(face*38)+' '+(mount==='glasses'?4:-63)+')')
 }
 return attach('Hat',anchor+'translate('+(face*18-246)+' -182)')
}
function buildTurn(dog,angle=null){
 prepareTurn()
 const id='turnLook'+(++turnId)
 const outfit=dog.dataset.outfit
 const accessory=dog.querySelector('.accessory')
 const mount=accessory?.dataset.mount
 const [badge,backArt]=turnDecor(outfit)
 const lens='<rect x="-35" y="-22" rx="12" width="70" height="44" fill="#431b81" stroke="#5af6ff" stroke-width="7"/><path d="M-15 9L4 -10" stroke="white" stroke-width="5"/>'
 const parts={Hat:accessory?.innerHTML||'',Badge:badge,Back:backArt,Lens:lens}
 const defs=Object.entries(parts).map(([key,art])=>'<g id="'+id+key+'">'+art+'</g>').join('')
 function frame(v,i){
  const adorn=turnAccessory(id,mount,v)
  const behind=(v.front<-.22&&mount!=='neck')||(mount==='leftEar'&&v.face<-.72)||(mount==='rightEar'&&v.face>.72)
  const head=(behind?adorn:'')+'<use href="#turnHead'+i+'"/>'+(!behind&&mount!=='neck'?adorn:'')
  const body='<use href="#turnBody'+i+'"/>'+turnGarment(id,outfit,v)+(mount==='neck'?adorn:'')
  return '<g class="pose'+i+'">'+(v.back?head+body:body+head)+'<use href="#turnTail'+i+'"/></g>'
 }
 if(angle!==null){
  const pose=turnPose(id,angle)
  dog.querySelector('.cocoGround').setAttribute('cx',287)
  dog.querySelector(':scope > g').setAttribute('display','none')
  dog.insertAdjacentHTML('beforeend','<g stroke="#24132e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+pose.markup+'</defs>'+frame(pose,id)+'</g>')
  return
 }
 const frames=turnViews.map(frame).join('')
 dog.insertAdjacentHTML('beforeend','<g class="turnFrames" stroke="#24132e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+frames+'</g>')
}
function cocoTrick(dog,spin,delay,preview=false){
 dog.classList.remove('spinJoy','sitJoy')
 dog.querySelector('.turnFrames')?.remove()
 dog.querySelector(':scope > g').classList.add('restPose')
 if(reducedMotion.matches&&!preview)return
 if(spin&&(preview||!window.cocoModel?.ready))buildTurn(dog)
 dog.style.setProperty('--trickDelay',delay+'ms')
 dog.classList.add(spin?'spinJoy':'sitJoy')
}
function cheer(line){
 nextJoySpin=!nextJoySpin
 clearTimeout(dogTimer)
 dogLine=line
 dogHint()
 for(const dog of [homeDog,gameDog]){
  dog.classList.add('happy')
  if(dog.getClientRects().length){
   if(calmEffects())continue
   if(dog===gameDog)animateUI(dog,[{transform:'translateY(0)'},{transform:'translateY(-10%) rotate(5deg)'},{transform:'none'}],460)
   else cocoTrick(dog,nextJoySpin,0)
  }
 }
 dogTimer=setTimeout(()=>{
  dogLine=''
  for(const dog of [homeDog,gameDog]){
   dog.classList.remove('happy','spinJoy','sitJoy')
   dog.querySelector('.turnFrames')?.remove()
  }
  dogHint()
 },1250)
}
for(const dog of [homeDog,gameDog]){
 dog.onclick=()=>{cheer(wishes[++barkIndex%wishes.length]);lickLips(dog)}
 dog.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();dog.click()}
 }
}
document.addEventListener('pointermove',e=>{
 if($('welcome').hidden||$('home').hidden||reducedMotion.matches)return
 const rect=homeDog.getBoundingClientRect()
 const angle=Math.atan2(e.clientY-rect.top-rect.height/2,e.clientX-rect.left-rect.width/2)
 homeDog.style.setProperty('--lookX',4*Math.cos(angle)+'px')
 homeDog.style.setProperty('--lookY',4*Math.sin(angle)+'px')
})
function draw(from){
 powerHint()
 if(state!=='running'||press&&piece!==press.piece||drag&&piece!==drag.piece)releaseControls()
 if(piece&&(state==='running'||state==='paused'))checkpoint()
 document.body.classList.toggle('resting',state==='paused'&&$('home').hidden)
 cancelAnimationFrame(motionFrame)
 if(from&&!reducedMotion.matches){
  const start=performance.now(),duration=from.cells===piece.cells?76:124
  function move(now){
   const t=Math.min(1,Math.max(0,(now-start)/duration))
   drawBoard(from,1-(1-t)**3)
   motionFrame=t<1?requestAnimationFrame(move):null
  }
  motionFrame=requestAnimationFrame(move)
 }else{motionFrame=null;if(state!=='ready'||!$('game').hidden)drawBoard()}
 syncPowerAnimation()
 if(piece&&!reducedMotion.matches){
  gameDog.style.setProperty('--lookY',(piece.y-9)*.47+'px')
  gameDog.style.setProperty('--lookX',(-4+piece.x*.42)+'px')
 }
 // Un desplazamiento o giro no cambia los objetivos ni la reserva.
 if(from)return
 if(lastNext!==next){
  lastNext=next
  if(state==='running'&&piece){
   piecesSeen++
   if(piecesSeen%4===0||piece.cells.some(cell=>cell[3]))lickLips(gameDog)
  }
  for(const id of ['next','second','third']){
   animateUI($(id),[{transform:'translateY(12%) scale(.88)',opacity:.55},{transform:'translateY(-3%) scale(1.03)',offset:.7},{transform:'none',opacity:1}],205)
  }
 }
 if(Number($('score').textContent)<points)animateUI($('score'),[{transform:'scale(1)'},{transform:'scale(1.18)',color:'#ff2677'},{transform:'scale(1)'}],310)
 drawPreview()
 dogHint()
 $('score').textContent=points;$('level').textContent=(gemEnglish?localWord("Level "):'Nivel ')+level()
 const earned=points%levelSize
 $('progress').max=levelSize
 $('progress').value=earned
 $('remaining').removeAttribute('aria-label')
 $('remaining').textContent=(gemEnglish?localWord("Needed: "):'Faltan ')+(levelSize-earned)+localWord(' pts')
 $('recordLine').hidden=!!questRun
 $('moves').hidden=!questRun
 if(questRun){
  const {m,used,value}=questRun
  $('level').textContent=(gemEnglish?localWord("Mission "):'Misión ')+(m.index+1)
  $('progress').max=m.target
  $('progress').value=m.key==='points'?points:value
  $('remaining').textContent=m.label+' '+$('progress').value+'/'+m.target
  if(m.minScore){
   const left=Math.max(0,m.minScore-points)
   $('remaining').textContent=m.label+' '+Math.min(value,m.target)+'/'+m.target+' · '+(left?left+(gemEnglish?localWord(" more pts"):' pts más'):(gemEnglish?localWord("Score ✓"):'Puntos ✓'))
   $('progress').max=100
   $('progress').value=50*(Math.min(1,value/m.target)+Math.min(1,points/m.minScore))
  }
  if(m.key==='ritual'){
   const counts=questRun.powerCounts
   $('remaining').textContent=['✚','✴','◎'].map((icon,j)=>icon+' '+counts[j]+'/2').join('  ')
   $('remaining').setAttribute('aria-label',[(gemEnglish?localWord("Cross"):'Cruz'),(gemEnglish?localWord("Blast"):'Explosión'),'Color'].map((name,j)=>name+' '+counts[j]+(gemEnglish?localWord(" of 2"):' de 2')).join(', '))
  }
  if(m.key==='palette'){
   const names=[(gemEnglish?localWord("pink"):'rosa'),(gemEnglish?localWord("blue"):'azul'),(gemEnglish?localWord("orange"):'naranja'),(gemEnglish?localWord("green"):'verde'),(gemEnglish?localWord("purple"):'violeta')]
   const markers=document.createElement('span')
   markers.className='paletteProgress'
   colors.forEach((color,k)=>{
    const dot=document.createElement('span'),done=questRun.types.has(k)
    dot.style.backgroundColor=color
    dot.textContent=done?'✓':''
    dot.title=names[k]+(done?(gemEnglish?localWord(" earned"):' conseguido'):(gemEnglish?" pending":' pendiente'))
    dot.setAttribute('role','img')
    dot.setAttribute('aria-label',dot.title)
    markers.append(dot)
   })
   $('remaining').append(markers)
  }
  if(questRun.lit)$('level').textContent=gemEnglish?localWord('Light board'):'Luces'
  const cost=used+(piece?1:0)
  $('moves').textContent=(gemEnglish?localWord("Pieces "):'Piezas ')+used+'/'+m.limit+(questRun.lit?'':' · '+'★'.repeat(starsFor(m,cost)))
 }
 $('play').textContent={ready:(gemEnglish?localWord("▶ Play"):'▶ Jugar'),running:(gemEnglish?localWord("Ⅱ Pause"):'Ⅱ Pausa'),paused:(gemEnglish?localWord("▶ Resume"):'▶ Seguir'),over:(gemEnglish?localWord("↻ Retry"):'↻ Otra vez'),clearing:(gemEnglish?localWord("Combo!"):'¡Combo!')}[state]
 $('msg').textContent=state==='paused'?(gemEnglish?localWord("Pause"):'Pausa'):state==='over'?(gemEnglish?localWord("Game over\n"):'Fin de partida\n')+points+(gemEnglish?localWord(" points"):' puntos'):''
}
const previewRatios=new Map()
const miniCache=new Map()
function drawMini(id,item,animated=false){
 if(!animated){
  const node=$(id), width=node.clientWidth,height=node.clientHeight
  const old=miniCache.get(id)
  if(old&&old.item===item&&width===old.width&&height===old.height&&old.skin===inventory.gem)return
  miniCache.set(id,{item,width,height,skin:inventory.gem})
 }
 const canvas=$(id),c=canvas.getContext('2d')
 c.clearRect(0,0,canvas.width,canvas.height)
 if(!item)return
 const w=1+Math.max(...item.cells.map(v=>v[0])),h=1+Math.max(...item.cells.map(v=>v[1]))
 let ratio=animated&&previewRatios.get(id)
 if(!ratio){
  ratio=canvas.clientWidth/canvas.clientHeight||1.6
  previewRatios.set(id,ratio)
 }
 const size=Math.min(.94/h,.96*ratio/w)
 c.save()
 c.translate(canvas.width/2,canvas.height/2)
 c.scale(size*canvas.width/ratio/100,size*canvas.height/100)
 for(const [a,b,k,power] of item.cells)drawGem(c,(a-w/2)*100,(b-h/2)*100,k,power)
 c.restore()
}
function drawPreview(){
 if($('game').hidden)return
 previewLabels()
 $('heldPiece').hidden=!held
 $('hold').disabled=state!=='running'||holdUsed||!fits((held||next).x,0,(held||next).cells)
 $('holdHint').textContent=holdUsed?(gemEnglish?localWord("Active"):'En uso'):held?(gemEnglish?localWord("Swap"):'Cambiar'):(gemEnglish?localWord("Hold"):'Guardar')
 drawMini('heldPiece',held)
 drawMini('next',queue[0])
 drawMini('second',queue[1])
 drawMini('third',queue[2])
}
new ResizeObserver(drawPreview).observe($('pieces'))
let difficulty='normal'
try{
 const saved=localStorage.gemitaDifficulty
 if(Object.hasOwn(fallIntervals,saved))difficulty=saved
}catch{}
const galleryMode=$('difficulty').cloneNode(true)
galleryMode.id='galleryMode'
for(const option of galleryMode.querySelectorAll('input'))option.name='galleryMode'
$('galleryTitle').after(galleryMode)
function checkMode(field,mode){
 for(const option of field.querySelectorAll('input'))option.checked=option.value===mode
}
function setDifficulty(mode){
 difficulty=mode
 checkMode($('difficulty'),mode)
 updateBest()
 try{localStorage.gemitaDifficulty=mode}catch{}
}
checkMode($('difficulty'),difficulty)
$('difficulty').onchange=e=>setDifficulty(e.target.value)
galleryMode.onchange=()=>renderLevels()
function schedule(){
 gemSession.start();
 clearTimeout(timer)
 // Descenso suave en aventura. Clásico conserva su curva original.
 const base=questRun&&questRun.balance===2?Math.round(850*Math.pow(.962,level()-1))
  :questRun&&level()>30?154-(level()-31)
  :questRun&&level()>20?182-3*(level()-21)
  :questRun&&level()>10?260-8*(level()-11):Math.max(180,850-65*(level()-1))
 const delay=fits(piece.x,piece.y+1)?Math.round(base*fallIntervals[difficulty]/850*introPace()):300
 timer=setTimeout(down,delay)
}
const rubyMix={music:26,effects:80}
 for(const key of Object.keys(rubyMix))try{
  const v=localStorage.getItem('gemitas.mix.'+key)
  if(v!==null&&Number.isInteger(+v)&&+v>=0&&+v<=100)rubyMix[key]=+v
 }catch{}
 let audio,volume,muted=false,musicOff=false,musicBus,beatTimer,step=0,nextBeat
try{muted=localStorage.gemitaMuted==='1';musicOff=localStorage.gemitaMusicOff==='1'}catch{}
function updateSound(){
 const button=$('sound')
 button.textContent=muted?(gemEnglish?localWord("🔇 All"):'🔇 Todo'):(gemEnglish?localWord("🔊 All"):'🔊 Todo')
 button.title=muted?(gemEnglish?localWord("Enable sound"):'Activar sonido'):(gemEnglish?localWord("Mute all"):'Silenciar todo')
 button.setAttribute('aria-pressed',String(!muted))
 if(volume)volume.gain.setTargetAtTime(muted?0:.32*rubyMix.effects/100,audio.currentTime,.01)
}
function enableAudio(forPreview=false){
 if(gemSession.blocked)return;
 if((muted&&!forPreview)||!window.AudioContext)return
 try{
  if(!audio){
   audio=new AudioContext()
   volume=audio.createGain()
   volume.gain.value=muted?0:.32*rubyMix.effects/100
   volume.connect(gemSession.destination(audio))
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{audio=null;volume=null}
}
function note(bus,time,type,hz,length,gain,endHz=hz){
 const osc=audio.createOscillator(),env=audio.createGain()
 osc.type=type
 osc.frequency.setValueAtTime(hz,time)
 osc.frequency.exponentialRampToValueAtTime(endHz,time+length)
 env.gain.setValueAtTime(0,time)
 env.gain.linearRampToValueAtTime(gain,time+.005)
 env.gain.exponentialRampToValueAtTime(.0001,time+length)
 osc.connect(env).connect(bus)
 osc.start(time);osc.stop(time+length)
}
function actionSound(action){
 if(muted||effectsOff||!volume)return
 const t=audio.currentTime
 if(action==='move')note(volume,t,'triangle',510,.055,.18,350)
 if(action==='crack'||action==='break'){
  note(volume,t,'triangle',190,.16,.52,65)
  const chips=action==='break'?[760,450,630,330,210]:[640,370]
  chips.forEach((f,i)=>note(volume,t+i*.039,'square',f,.068,.09,f*.32))
 }
 if(action==='turn'){
  note(volume,t,'square',660,.065,.065)
  note(volume,t+.038,'triangle',990,.11,.21)
 }
 if(action==='lock'){
  note(volume,t,'sine',210,.19,.52,58)
  note(volume,t,'triangle',870,.055,.21,240)
 }
}
// Cada compás contiene ocho corcheas. El cero indica un silencio.
const melody=[
 [76,0,79,81,0,79,76,72],[74,0,76,0,79,0,74,0],
 [72,76,0,81,84,0,83,79],[81,0,0,76,77,0,72,0],
 [76,79,84,0,83,79,0,76],[74,0,79,83,86,0,83,0],
 [81,79,0,76,77,81,0,77],[74,0,71,74,79,0,0,72]
]
const roots=[36,31,33,29,36,31,29,31]
const themes=[
 {scene:'sky',tiles:['#321453','#401d61','#452066'],bpm:124,wave:'square',melody,roots,bass:[0,null,7,null,12,7,null,null]},
 {scene:'reef',tiles:['#042947','#09395c','#0a4165'],bpm:112,wave:'sine',
  roots:[38,33,35,31,38,33,31,33],bass:[0,null,null,7,null,12,7,null],
  melody:[[78,81,0,86,0,81,78,0],[76,0,73,76,81,0,0,76],[74,78,0,83,0,81,78,0],[79,0,74,0,71,74,0,0],
  [78,81,86,0,88,86,81,0],[85,81,0,76,0,73,76,0],[79,83,0,86,0,83,79,0],[81,0,76,73,0,76,81,0]]},
 {scene:'dusk',tiles:['#421937','#542244','#5c274b'],bpm:136,wave:'triangle',
  roots:[41,36,38,34,41,38,34,36],bass:[0,12,null,7,0,null,7,12],
  melody:[[81,0,81,84,89,0,84,81],[79,0,84,0,83,79,76,0],[77,81,86,0,81,0,77,74],[77,0,82,81,77,0,74,0],
  [84,81,0,77,81,84,89,0],[86,0,81,77,74,77,81,0],[82,0,77,82,86,0,84,82],[79,76,0,79,84,0,0,0]]},
 {scene:'night',tiles:['#130e39','#251951','#2b205a'],bpm:144,wave:'square',
  roots:[33,29,36,31,33,29,38,40],bass:[0,0,12,null,0,7,12,null],
  melody:[[69,76,72,76,0,81,79,76],[65,72,69,72,77,0,76,72],[72,79,76,79,0,84,83,79],[71,74,79,0,74,0,71,0],
  [81,0,76,81,84,83,81,76],[77,72,0,77,81,0,79,77],[74,77,81,86,0,81,77,74],[76,80,83,0,80,76,0,0]]},
 {scene:'ice',tiles:['#132348','#203662','#253e6a'],bpm:118,wave:'sine',
  roots:[31,38,40,36,31,40,36,38],bass:[0,null,12,null,7,null,12,7],
  melody:[[83,0,86,0,91,0,86,0],[81,86,0,90,0,86,81,0],[79,83,88,0,86,83,0,79],[76,0,79,84,0,83,79,0],
  [86,0,83,0,79,83,86,0],[88,86,83,0,79,0,76,0],[84,0,79,76,79,0,84,0],[81,78,74,0,81,86,0,0]]},
 {scene:'grove',tiles:['#06272b','#123e40','#174847'],bpm:108,wave:'triangle',
  roots:[40,38,36,35,40,43,33,35],bass:[0,null,7,12,null,7,null,12],kick:[0,5],
  melody:[[76,79,83,0,0,79,76,0],[78,0,81,0,86,81,78,0],[79,76,0,72,76,79,83,0],[78,0,75,78,83,0,0,0],
  [88,0,83,79,76,0,79,83],[86,0,83,86,0,79,0,74],[81,84,0,83,81,76,72,0],[75,78,83,0,78,75,0,0]]},
 {scene:'flight',tiles:['#16234c','#243966','#2d4171'],bpm:132,wave:'sine',
  roots:[34,41,43,39,34,36,41,41],bass:[0,null,12,7,null,0,7,null],kick:[0,3,6],
  melody:[[74,77,82,0,0,86,84,82],[81,0,77,0,72,77,81,0],[79,82,86,0,89,86,82,0],[87,86,82,0,79,0,75,0],
  [77,82,0,86,0,89,86,82],[84,0,79,75,72,0,75,79],[81,84,0,89,0,84,81,77],[79,81,84,0,77,0,0,0]]},
 {scene:'desert',tiles:['#33192b','#492435','#542b3d'],bpm:128,wave:'triangle',
  roots:[38,39,38,33,38,43,39,33],bass:[0,12,null,0,7,null,12,null],kick:[0,3,4],
  melody:[[74,75,78,0,81,78,75,74],[75,0,79,82,0,79,75,0],[78,81,86,0,87,86,81,0],[82,81,0,76,73,0,76,0],
  [74,78,0,81,82,81,78,0],[79,82,86,0,82,79,0,74],[75,79,82,87,0,86,82,0],[81,0,76,73,76,0,73,0]]},
 {scene:'neon',tiles:['#180c3c','#311456','#3c1864'],bpm:152,wave:'square',
  roots:[42,38,33,40,42,38,35,37],bass:[0,12,0,7,0,12,7,12],kick:[0,2,4,6],
  melody:[[78,0,73,78,81,78,0,85],[86,81,78,0,74,78,81,0],[76,0,81,85,81,0,76,73],[80,83,0,88,83,80,76,0],
  [90,85,81,78,0,81,85,0],[86,0,81,78,81,86,0,81],[83,78,74,0,78,83,86,0],[85,80,77,73,0,80,85,0]]},
 {scene:'orbit',tiles:['#0d1233','#1c2250','#25295c'],bpm:140,wave:'sine',
  roots:[36,32,39,34,36,41,32,31],bass:[0,null,7,null,12,null,19,7],kick:[0,4,7],
  melody:[[72,79,0,87,0,84,79,0],[80,0,84,87,0,91,87,84],[82,0,87,0,86,82,79,0],[77,82,86,89,0,86,0,82],
  [84,0,79,75,79,84,87,0],[89,84,80,0,77,80,84,0],[87,0,84,80,75,0,80,84],[83,86,0,91,0,86,83,79]]}
]
let theme=themes[0]
const names=[(gemEnglish?localWord("Candy world"):'Mundo de caramelo'),(gemEnglish?localWord("Under the sea"):'Fondo marino'),(gemEnglish?localWord("Sunset"):'Atardecer'),(gemEnglish?localWord("City lights"):'Ciudad nocturna'),(gemEnglish?localWord("Frozen peaks"):'Montañas heladas'),(gemEnglish?localWord("Enchanted forest"):'Bosque encantado'),(gemEnglish?localWord("Balloons in the sky"):'Globos en el cielo'),(gemEnglish?localWord("Pyramid desert"):'Desierto de las pirámides'),(gemEnglish?localWord("Neon universe"):'Universo neón'),(gemEnglish?localWord("Outer space"):'Espacio exterior')]
let previewIndex=0,listening=false,gameStep=0
function showScene(sceneId){
 const target=$(sceneId)
 clearTimeout(retireScene.get(target))
 fillScene(target)
 for(const svg of document.querySelectorAll('body>svg.living')){
  if(svg===target||!sceneryMarkup.has(svg.id))continue
  clearTimeout(retireScene.get(svg))
  retireScene.set(svg,setTimeout(()=>{
   if(!svg.classList.contains('living'))svg.replaceChildren()
  },620))
 }
 for(const scene of document.querySelectorAll('.scene'))scene.classList.toggle('active',scene.id===sceneId)
 for(const scene of document.querySelectorAll('body>svg'))scene.classList.toggle('living',scene.id===sceneId)
}
function changeTheme(){
 theme=themes[(level()-1)%themes.length]
 applySkins()
 showScene(chosenScene())
 stopMusic()
 step=0
 syncMusic()
}
function stopMusic(){
 if(!musicBus)return
 clearInterval(beatTimer)
 const old=musicBus
 old.gain.setTargetAtTime(0,audio.currentTime,.025)
 setTimeout(()=>old.disconnect(),160)
 musicBus=null
}
const hz=n=>440*2**((n-69)/12)
function playBeat(){
 const theme=listening?themes[previewIndex]:themes[(level()-1)%themes.length]
 const now=audio.currentTime
 if(nextBeat<now)nextBeat=now+.01
 while(nextBeat<now+.12){
  const bar=Math.floor(step/8),i=step%8,t=nextBeat
  const lead=theme.melody[bar][i],root=theme.roots[bar]
  if(lead){
   note(musicBus,t,theme.wave,hz(lead),.29,theme.wave==='square'?.072:.19)
   note(musicBus,t+.12,'triangle',hz(lead),.24,.052)
  }
  if(theme.bass[i]!==null)note(musicBus,t,'triangle',hz(root+theme.bass[i]),.39,.38)
  if(theme.kick ? theme.kick.includes(i) : i%4===0)note(musicBus,t,'sine',148,.2,.29,44)
  if(i%4===2)note(musicBus,t,'triangle',320,.13,.14,130)
  if(i%2)note(musicBus,t,'square',6400,.038,.019,3200)
  step=(step+1)%64
  nextBeat+=30/theme.bpm
 }
}
function syncMusic(){
 $('music').setAttribute('aria-pressed',String(!musicOff))
 $('music').title=musicOff?(gemEnglish?localWord("Enable music"):'Activar música'):(gemEnglish?localWord("Mute music"):'Silenciar música')
 const active=volume&&!$('victory').open&&!document.hidden&&(listening||(!muted&&!musicOff&&['running','clearing'].includes(state)))
 if(active&&!musicBus){
  musicBus=audio.createGain()
  musicBus.gain.value=.42*.32*rubyMix.music/100
  musicBus.connect(gemSession.destination(audio))
  nextBeat=audio.currentTime+.02
  playBeat()
  beatTimer=setInterval(playBeat,50)
 }else if(!active)stopMusic()
 if(state==='over'&&!listening)step=0
}
$('music').onclick=()=>{
 musicOff=!musicOff
 try{localStorage.gemitaMusicOff=musicOff?'1':'0'}catch{}
 if(!musicOff)enableAudio()
 syncMusic()
}
function chime(rows,match){
 if(muted||effectsOff||!volume)return
 const start=audio.currentTime, pitch=2**(Math.min(6,chain-1)/12)
 function tone(hz,delay,length,type){
  note(volume,start+delay,type,hz*pitch,length,.32)
 }
 if(rows)[392,494,587,784,988,1175,1568].slice(0,3+rows).forEach((hz,i)=>tone(hz,i*.055,.32,'triangle'))
 if(match)[1047,1319,1568].forEach((hz,i)=>tone(hz,i*.075+(rows?.12:0),.42,'sine'))
}
updateSound()
syncMusic()
$('sound').onclick=()=>{
 muted=!muted
 try{localStorage.gemitaMuted=muted?'1':'0'}catch{}
 updateSound()
 syncMapAudio()
 if(!muted){enableAudio();chime(0,true)}
 syncMusic()
}
const activationNames={cross:(gemEnglish?localWord("Cross beam!"):'¡Rayo en cruz!'),burst:(gemEnglish?localWord("Blast!"):'¡Explosión!'),color:(gemEnglish?localWord("Color sweep!"):'¡Barrido de color!')}
function playPowers(types){
 if(muted||effectsOff||!volume)return
 const start=audio.currentTime
 types.forEach((type,i)=>{
  const t=start+i*.095
  if(type==='cross'){
   note(volume,t,'triangle',410,.21,.38,2320)
   note(volume,t+.085,'sine',1810,.36,.33,195)
   note(volume,t+.13,'triangle',1320,.31,.16,280)
  }else if(type==='burst'){
   note(volume,t,'sine',225,.52,.73,36)
   note(volume,t,'triangle',680,.22,.38,64)
   const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.32),audio.sampleRate)
   const samples=buffer.getChannelData(0)
   for(let j=0;j<samples.length;j++)samples[j]=(Math.random()*2-1)*.43*(1-j/samples.length)**4
   const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
   noise.buffer=buffer
   filter.frequency.setValueAtTime(4200,t)
   filter.frequency.exponentialRampToValueAtTime(240,t+.3)
   noise.connect(filter).connect(volume)
   noise.start(t)
  }else{
   const pitch=2**(Math.min(4,chain-1)/12)
   ;[523,659,784,1047,1319,1568].forEach((freq,j)=>{
    note(volume,t+j*.067,'sine',freq*pitch,.43,.27)
    note(volume,t+j*.067,'triangle',freq*pitch*2,.18,.07)
   })
  }
 })
}
// Efectos sintetizados en el mismo bus que las demás acciones del juego.
let fusionNoise
function fusionSound(key,start,gain,bus=volume){
 const sweep=(at,type,from,to,length,level)=>note(bus,start+at,type,from,length,level*gain,to)
 function air(at,from,to,length,level,q=1){
  if(!fusionNoise){
   fusionNoise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
   const data=fusionNoise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain()
  const t=start+at
  src.buffer=fusionNoise
  filter.type='bandpass';filter.Q.value=q
  filter.frequency.setValueAtTime(from,t)
  filter.frequency.exponentialRampToValueAtTime(to,t+length)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(level*gain,t+.018)
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.connect(filter).connect(env).connect(bus)
  src.start(t);src.stop(t+length)
 }
 switch(key){
  case 'super_burst':
  case 'super_cross':
  case 'super_color':
  case 'super_mix':{
   // Tres cargas convergen a los 325 ms, al mismo tiempo que los haces.
   const electric=key==='super_cross',solar=key==='super_burst'
   for(let i=0;i<3;i++)sweep(i*.056,electric?'sawtooth':'triangle',160+i*95,solar?760:1720,.325-i*.056,.18)
   air(0,320,5200,.34,.42)
   sweep(.325,'sine',235,32,.78,.85)
   air(.325,4600,130,.72,.95,.62)
   if(solar){
    for(const t of [.43,.62,.81]){
     sweep(t,'triangle',280,42,.35,.44)
     air(t,1250,85,.39,.61)
    }
   }else if(electric){
    for(let i=0;i<7;i++){
     const t=.345+i*.086
     air(t,8000,470,.13,.74,2)
     sweep(t,'square',2050-i*130,102,.102,.105)
    }
   }else if(key==='super_color'){
    for(let i=0;i<12;i++)sweep(.34+i*.05,'sine',750+i*159,3400-i*97,.29,.2)
   }else{
    sweep(.34,'triangle',1280,48,.42,.35)
    air(.53,150,6200,.28,.7)
    sweep(.78,'sine',355,44,.49,.73)
    for(let i=0;i<5;i++)sweep(.78+i*.034,'sine',530+i*415,3100+i*210,.35,.18)
   }
   break
  }
  case 'burst_burst':
   // Dos impactos separados, con un segundo golpe más grave.
   gain*=.71
   for(const at of [.12,.29]){
    sweep(at,'sine',at<.2?240:162,34,.56,.82)
    sweep(at,'triangle',640,72,.19,.32)
    air(at,3100,95,.52,.86,.54)
   }
   break
  case 'burst_cross':
   sweep(0,'triangle',185,1700,.24,.31)
   air(.12,600,4800,.31,.52)
   sweep(.17,'sine',280,42,.53,.73)
   for(let i=0;i<3;i++)sweep(.18+i*.068,'sawtooth',1260-i*150,100,.32,.16)
   break
  case 'cross_cross':
   // Dos destellos metálicos con parciales inarmónicos.
   gain*=1.13
   for(const at of [.08,.24]){
    const f=at<.2?725:1060
    sweep(at,'sine',f,f*.96,.61,.36)
    sweep(at,'sine',f*2.71,f*2.63,.37,.14)
    sweep(at,'triangle',f*.44,f*2,.21,.23)
   }
   break
  case 'burst_color':
   air(0,3200,175,.45,.43,2)
   sweep(.12,'sine',95,410,.62,.49)
   for(let i=0;i<9;i++){
    const f=400+(i*313)%990
    sweep(.17+i*.055,'sine',f,f*2.45,.18,.27)
   }
   break
  case 'color_cross':
   gain*=1.16
   for(const at of [.1,.16,.29,.45,.51]){
    air(at,5900,610,.17,.55,.72)
    sweep(at,'sawtooth',1980-at*1400,130,.14,.18)
   }
   sweep(.22,'triangle',120,46,.65,.41)
   break
  case 'color_color':
   gain*=1.12
   air(.04,390,5800,.86,.51,.73)
   for(const f of [185,192,370,558])sweep(.09,'sine',f,f*7,.83,.21)
   sweep(.41,'sine',1620,1560,.49,.21)
   sweep(.43,'sine',2440,2320,.42,.12)
   break
 }
}
function playFusions(fusions){
 if(muted||effectsOff||!volume||document.hidden)return
 const keys=[...new Set(fusions.map(f=>f.key))]
 const gain=1/Math.sqrt(keys.length)
 const start=audio.currentTime
 keys.forEach((key,i)=>fusionSound(key,start+i*.024,gain))
}
// Brillos de cuatro puntas y esquirlas. Coordenadas del lienzo, 100 unidades por casilla.
const boardContext=ctx
function jewelSpark(x,y,r,color='#fff9cc',ctx=boardContext){
 ctx.fillStyle=color
 ctx.beginPath();ctx.moveTo(x,y-r)
 ctx.quadraticCurveTo(x+r*.1,y-r*.1,x+r*.82,y)
 ctx.quadraticCurveTo(x+r*.1,y+r*.1,x,y+r)
 ctx.quadraticCurveTo(x-r*.1,y+r*.1,x-r*.82,y)
 ctx.quadraticCurveTo(x-r*.1,y-r*.1,x,y-r)
 ctx.fill()
}
function clearJewels(cells,t,light,reduced){
 // Borrar primero todas las casillas para que los fragmentos crucen sus bordes.
 const surface=backgroundGrid()
 for(const {x,y,delay} of cells){
  if(t<delay&&!reduced)continue
  if(reduced){
   ctx.strokeStyle='#fff4a8';ctx.lineWidth=5
   ctx.beginPath();ctx.roundRect(x-46,y-46,92,92,15);ctx.stroke()
  }else ctx.drawImage(surface,x-50,y-50,100,100,x-50,y-50,100,100)
 }
 if(reduced)return
 ctx.save()
 for(const {x,y,color,delay,kind,power} of cells){
  const p=(t-delay)/(1-delay)
  if(p<0)continue
  if(p<.44){
   const u=p/.44,scale=1-u*u
   ctx.globalAlpha=1
   ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
   drawGem(ctx,-50,-50,kind,power)
   ctx.restore()
  }
  const fade=(1-p)**1.4
  ctx.globalAlpha=fade
  ctx.strokeStyle=color;ctx.lineWidth=9*(1-p)+1
  ctx.beginPath();ctx.arc(x,y,28+48*Math.sqrt(p),0,Math.PI*2);ctx.stroke()
  if(p<.32)jewelSpark(x,y,39*Math.sin(p/.32*Math.PI),'#fff')
  const count=light?3:6
  for(let i=0;i<count;i++){
   const angle=i*2*Math.PI/count+(x+y*7)*.003
   const radius=23+(70+i%3*13)*(1-(1-p)**2)
   const dx=x+radius*Math.cos(angle),dy=y+radius*Math.sin(angle)-44*p+72*p*p
   const size=(1-p)*Math.min(1,p*9)*(i%2?18:22)
   if(i%3===0){jewelSpark(dx,dy,size);continue}
   ctx.save();ctx.translate(dx,dy);ctx.rotate(angle+p*4)
   ctx.fillStyle=color;ctx.beginPath()
   ctx.moveTo(-size,0);ctx.lineTo(0,-size*.68);ctx.lineTo(size,0);ctx.lineTo(0,size*.68);ctx.fill()
   ctx.fillStyle='#fffb';ctx.beginPath()
   ctx.moveTo(-size,0);ctx.lineTo(0,-size*.68);ctx.lineTo(size,0);ctx.fill()
   ctx.restore()
  }
 }
 ctx.restore()
}
function sweepRow(y,t){
 const x=t*1100-150
 ctx.save();ctx.translate(x,100*y+50)
 ctx.globalAlpha=Math.min(1,t*8,3*(1-t))
 const tail=ctx.createLinearGradient(-340,0,95,0)
 tail.addColorStop(0,'#ffb03d00');tail.addColorStop(.7,'#ffc851ab')
 tail.addColorStop(.82,'#fffacc');tail.addColorStop(1,'#ffc22f00')
 ctx.fillStyle=tail
 ctx.beginPath();ctx.moveTo(-335,0);ctx.lineTo(0,-14);ctx.lineTo(92,0);ctx.lineTo(0,14);ctx.fill()
 ctx.fillRect(-340,-33,435,4);ctx.fillRect(-340,29,435,4)
 jewelSpark(0,0,61,'#fff');jewelSpark(-82,-31,17);jewelSpark(-148,31,11)
 ctx.restore()
}
function drawActivation({x,y,power},cells,t){
 ctx.save()
 ctx.translate(100*x+50,100*y+50)
 ctx.lineCap='round'
 ctx.globalAlpha=Math.min(1,(1-t)*2)
 const circle=(a,b,r)=>{
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.stroke()
 }
 if(power==='cross'){
  const r=1450*Math.min(1,t*2.7)
  ctx.beginPath()
  ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,-r);ctx.lineTo(0,r)
  for(const [color,width] of [['#00edff44',88],['#2cf9ff',38],['white',15]]){
   ctx.strokeStyle=color;ctx.lineWidth=width*(1-t)+2;ctx.stroke()
  }
  ctx.strokeStyle='#cfffff';ctx.lineWidth=6
  for(let i=0;i<4;i++){
   ctx.rotate(Math.PI/2)
   for(let j=0;j<3;j++){
    const d=t*1450-j*116
    if(d<0)continue
    if(!j)jewelSpark(d,0,42,'#edffff')
    ctx.beginPath();ctx.moveTo(d-19,-32);ctx.lineTo(d,0);ctx.lineTo(d-19,32);ctx.stroke()
   }
  }
 }else if(power==='burst'){
  const r=165*(1-(1-t)**3)
  const fire=ctx.createRadialGradient(0,0,0,0,0,r+1)
  fire.addColorStop(0,'#fffcd9');fire.addColorStop(.55,'#ffb200af');fire.addColorStop(1,'#ff410000')
  ctx.fillStyle=fire;ctx.fillRect(-r,-r,2*r,2*r)
  ctx.lineWidth=17*(1-t)+2;ctx.strokeStyle='#ff8927';circle(0,0,r)
  ctx.strokeStyle='#fff099';circle(0,0,r*.78)
  ctx.strokeStyle='#ffcb73';ctx.lineWidth=5
  ctx.beginPath();ctx.roundRect(-148,-148,296,296,28);ctx.stroke()
  for(const dx of [-123,123])for(const dy of [-123,123])jewelSpark(dx,dy,27*(1-t))
  for(let i=0;i<20;i++){
   ctx.rotate(Math.PI/10)
   const d=r*(.84+i%3*.24)
   ctx.strokeStyle=i%2?'#ff8b18':'#fff7ab'
   ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+55*(1-t),0);ctx.stroke()
  }
 }else{
  const color=colors[grid[y][x]],progress=Math.min(1,t*1.95)
  // Los arcos se acortan desde el origen una vez alcanzado el objetivo.
  const tail=Math.max(0,(t-.36)/.64)
  for(const cell of cells){
   if(cell.color!==color)continue
   const dx=cell.x-100*x-50,dy=cell.y-100*y-50
   const bend=Math.min(95,Math.hypot(dx,dy)*.22)*(dx<0?-1:1)
   const a=dx*progress,b=dy*progress-4*bend*progress*(1-progress)
   const ox=dx*tail,oy=dy*tail-4*bend*tail*(1-tail)
   ctx.beginPath();ctx.moveTo(ox,oy)
   ctx.quadraticCurveTo((a+ox)/2,(b+oy)/2-2*bend*(progress-tail)**2,a,b)
   ctx.strokeStyle=color;ctx.lineWidth=14*(1-t)+2;ctx.stroke()
   ctx.strokeStyle='#fff8';ctx.lineWidth=3;ctx.stroke()
   jewelSpark(a,b,17+10*Math.sin(t*Math.PI))
   ctx.strokeStyle=color;ctx.lineWidth=6
   circle(dx,dy,49-20*progress)
   if(progress===1){ctx.strokeStyle='#fff9';ctx.lineWidth=3;circle(dx,dy,30+(t-.51)*90)}
  }
 }
 ctx.restore()
}
const comboStyles=[
 {color:'#65faff',wave:'sine',notes:[76,83],beat:.135},
 {color:'#ff91ee',wave:'triangle',notes:[72,79,84],beat:.09},
 {color:'#ffdc52',wave:'square',notes:[79,83,86,91],beat:.07},
 {color:'#fff7c0',wave:'triangle',notes:[72,76,79,84,88,91],beat:.055}
]
let comboCalm=false,comboHaptic=false
try{
 comboCalm=localStorage.getItem('gemita.calm.v1')==='1'
 comboHaptic=localStorage.getItem('gemita.haptic.v1')==='1'
}catch{}
const calmEffects=()=>reducedMotion.matches||comboCalm
function comboSettings(){
 const reduced=$('calmCombo'),touch=$('touchCombo')
 reduced.disabled=reducedMotion.matches
 touch.disabled=calmEffects()
 touch.hidden=!window.DavilaAds&&!navigator.vibrate
 for(const [button,on,label] of [[reduced,calmEffects(),gemEnglish?localWord('Reduce effects'):'Reducir efectos'],[touch,comboHaptic&&!calmEffects(),gemEnglish?localWord('Combo vibration'):'Vibración de combos']]){
  button.textContent=label+' · '+(on?(gemEnglish?localWord('On'):'Sí'):(gemEnglish?localWord('Off'):'No'))
  button.setAttribute('aria-pressed',String(on))
 }
}
function setComboPref(kind){
 const calm=kind==='calm'
 if(calm)comboCalm=!comboCalm
 else comboHaptic=!comboHaptic
 try{localStorage.setItem('gemita.'+kind+'.v1',(calm?comboCalm:comboHaptic)?'1':'0')}
 catch{$('fxSave').hidden=false;$('fxSave').textContent=gemEnglish?localWord('Session only'):'Solo esta sesión'}
 comboSettings()
}
$('calmCombo').onclick=()=>setComboPref('calm')
$('touchCombo').onclick=()=>setComboPref('haptic')
reducedMotion.addEventListener('change',comboSettings)
function comboPulse(){
 if(!comboHaptic||document.hidden||calmEffects())return
 if(window.DavilaAds)window.DavilaAds.postMessage('combo-tick')
 else navigator.vibrate?.(Math.min(30,8+chain*3))
}
// Existing canvas and clock only. The same chain always uses the same trails.
function comboTrails(cells,rows,t,accent,light){
 if(calmEffects())return
 const energy=Math.min(5,chain)
 const count=light?6:Math.min(24,4+energy*4)
 const fade=Math.sin(Math.PI*t)
 const tone=['#ff83be','#90eaff','#ffd082','#81ffe0'][Math.floor((level()-1)/10)%4]||accent
 ctx.save()
 ctx.globalAlpha=fade*.72
 for(const y of rows){
  ctx.strokeStyle=tone;ctx.lineWidth=6*(1-t)+2
  ctx.beginPath();ctx.ellipse(400,y*100+50,30+t*525,12+t*70,0,0,Math.PI*2);ctx.stroke()
 }
 for(let i=0;i<count;i++){
  const origin=cells[(i*7+Math.floor(i/7))%cells.length],angle=i*2.4+chain*.7
  const radius=(45+energy*21)*(1-(1-t)**2)
  const x=origin.x+Math.cos(angle)*radius,y=origin.y+Math.sin(angle)*radius-55*t
  const size=(5+i%4*2)*fade
  ctx.fillStyle=i%3===0?'#fffbd9':i%2?tone:accent
  ctx.beginPath();ctx.moveTo(x,y-1.6*size);ctx.lineTo(x+size,y)
  ctx.lineTo(x,y+1.6*size);ctx.lineTo(x-size,y);ctx.fill()
 }
 ctx.restore()
}

function startCombo(duration,hasPower,earned){
 comboPulse()
 const style=comboStyles[Math.min(chain-2,3)]
 const accent=chain>5?'hsl('+((chain*67)%360)+' 100% 74%)':style.color
 const badge=$('combo'),number=document.createElement('b')
 number.textContent='×'+chain
 badge.style.setProperty('--accent',accent)
 const label=document.createElement('span')
 label.textContent='COMBO · +'+earned+localWord(' pts')
 badge.replaceChildren(label,number)
 if(!calmEffects())animateUI(badge,[
  {transform:'scale(.55) rotate(-8deg)',opacity:0},
  {transform:'scale(1.13) rotate(3deg)',opacity:1,offset:.21},
  {transform:'scale(1)',opacity:1,offset:.72},
  {transform:'translateY(-14px) scale(.96)',opacity:0}
 ],duration)
 if(!muted&&!effectsOff&&volume){
  const start=audio.currentTime+(hasPower?.18:0)
  const shift=Math.max(0,chain-5)%12
  const gain=(style.wave==='square'?.11:.32)*(hasPower?.67:1)
  style.notes.forEach((key,i)=>{
   const at=start+i*style.beat
   note(volume,at,style.wave,hz(key+shift),.32,gain)
   if(chain>=4)note(volume,at,'sine',hz(key+shift-12),.36,.14)
  })
  if(chain>=5)note(volume,start,'triangle',130,.36,.33,520)
 }
 return accent
}
function drawCombo(t,accent){
 ctx.save()
 ctx.translate(400,458)
 ctx.globalAlpha=Math.min(1,7*t,4*(1-t))
 const halo=ctx.createRadialGradient(0,0,45,0,0,260)
 halo.addColorStop(0,'#1c053aef');halo.addColorStop(1,'#1c053a00')
 ctx.fillStyle=halo;ctx.fillRect(-260,-260,520,520)
 ctx.strokeStyle=accent;ctx.lineCap='round'
 if(chain===2){
  for(const delay of [0,.16]){
   const p=Math.max(0,t-delay)
   ctx.lineWidth=11*(1-p)+1
   ctx.beginPath();ctx.arc(0,0,127+165*p,0,Math.PI*2);ctx.stroke()
   const angle=p*4+delay*20
   jewelSpark((127+165*p)*Math.cos(angle),(127+165*p)*Math.sin(angle),24)
  }
 }else if(chain===3){
  ctx.rotate(t*3)
  for(let i=0;i<3;i++){
   ctx.rotate(2*Math.PI/3)
   for(let j=0;j<14;j++){
    const a=-j*.071
    ctx.fillStyle=j?'#ff88e7':'white'
    ctx.beginPath();ctx.arc(196*Math.cos(a),196*Math.sin(a),16-j,0,Math.PI*2);ctx.fill()
   }
  }
 }else{
  const count=chain===4?20:32
  ctx.rotate(t*.42)
  for(let i=0;i<count;i++){
   ctx.rotate(2*Math.PI/count)
   const r=130+Math.sqrt(t)*(i%2?118:204)
   ctx.strokeStyle=chain===4?(i%2?accent:'#fff9d8'):'hsl('+(i*360/count+t*180+chain*30)+' 100% 71%)'
   ctx.lineWidth=(i%2?9:17)*(1-t)+3
   ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+70*(1-t),0);ctx.stroke()
   if(chain>=5){
    ctx.fillStyle=ctx.strokeStyle
    jewelSpark(r+84,0,16,ctx.strokeStyle)
   }
  }
 }
 ctx.restore()
}
// Las eliminaciones se resuelven en serie. Reutilizar la captura entre cadenas.
let clearSnapshot
function celebrate(hits,rows,blasts,done,rewards=[],fusions=[],earned=0){
 if(!clearSnapshot){
  clearSnapshot=document.createElement('canvas')
  clearSnapshot.width=800;clearSnapshot.height=0
 }
 const still=clearSnapshot
 const cells=Array.from(hits,id=>{
  const x=id%8,y=Math.floor(id/8)
  return {x:x*100+50,y:y*100+50,kind:grid[y][x],power:specials[y][x],color:colors[grid[y][x]]||'#a7a9bd',delay:rows.includes(y)?x*.032:0}
 })
 const reduced=calmEffects()
 const start=performance.now(),duration=reduced?350:fusions[0]?.super?1300:fusions.length?940:blasts.length?760:chain>1?680:560
 const toast=$('msg')
 toast.style.setProperty('--fxTime',duration+'ms')
 toast.style.setProperty('--fxTone',fusions[0]?.tone||({cross:'#74faff',burst:'#ffba51',color:'#ff9cfc'})[blasts[0]?.power]||'#ffe38b')
 const accent=chain>1?startCombo(duration,blasts.length>0,earned):null
 if(accent){
  const suffix='+'+earned
  if(toast.textContent.endsWith(suffix))toast.textContent=toast.textContent.slice(0,-suffix.length).trim()
 }
 // Los destellos locales no salen de esta franja. Los poderes sí pueden cruzar el tablero.
 // Un barrido por color basta aunque coincidan varias gemas especiales.
 const swept=new Set(),paired=new Set(fusions.flatMap(f=>f.members))
 const visibleBlasts=blasts.filter(blast=>{
  if(paired.has(blast))return false
  const {x,y,power}=blast
  if(power!=='color')return true
  const k=grid[y][x]
  if(swept.has(k))return false
  swept.add(k)
  return true
 })
 const wide=blasts.length||accent
 const top=wide?0:Math.max(0,Math.min(...cells.map(c=>c.y))-150)
 const bottom=wide?1400:Math.min(1400,Math.max(...cells.map(c=>c.y))+150)
 const height=bottom-top
 if(still.height<height)still.height=Math.min(1400,Math.ceil(height/200)*200)
 still.getContext('2d').drawImage(ctx.canvas,0,top,800,height,0,0,800,height)
 let lastPaint=0,light=cells.length>24
 if(toast.textContent)toast.classList.add('reward')
 if(!reduced)animateUI($('scoreCard'),[{boxShadow:'0 0 0 2px #ffda7c,0 0 20px #ffcf5977'},{boxShadow:'0 0 0 3px #ffd55c00,0 0 0 #ffda7500'}],duration)
 function frame(now){
  const t=Math.max(0,(now-start)/duration)
  if(t>=1){
   toast.classList.remove('reward')
   toast.style.removeProperty('--fxTime')
   toast.style.removeProperty('--fxTone')
   $('combo').replaceChildren()
   done()
   return
  }
  if(reduced&&lastPaint){requestAnimationFrame(frame);return}
  if(lastPaint&&now-lastPaint>26)light=true
  lastPaint=now
  ctx.drawImage(still,0,0,800,height,0,top,800,height)
  clearJewels(cells,t,light,reduced)
  if(!reduced)for(const y of rows)sweepRow(y,t)
  if(!reduced){
   for(const blast of visibleBlasts)drawActivation(blast,cells,fusions.length?Math.min(1,t*1.65):t)
   for(const fusion of fusions)drawFusion(fusion,t,light||fusions.length>1)
  }
  if(accent&&!reduced)drawCombo(t,accent)
   if(!reduced&&(accent||rows.length))comboTrails(cells,rows,t,accent||'#ffdc86',light)
  if(!reduced&&t>.55)for(const {x,y,kind,power} of rewards){
   const p=(t-.55)/.45,scale=1-(1-p)**3+.16*Math.sin(Math.PI*p)
   ctx.save()
   ctx.translate(x*100+50,y*100+50)
   ctx.scale(scale,scale)
   drawGem(ctx,-50,-50,kind,power)
   jewelSpark(30,-29,24*Math.sin(Math.PI*p))
   ctx.restore()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
// El mapa comparte un único búfer de ruido entre el mar y el viento.
let eruptionTimer,bubbleTimer
function lavaBubbles(){
 bubbleTimer=null
 if(!mapAudio?.brasa)return
 const now=audio.currentTime
 const count=1+Math.floor(Math.random()*3)
 for(let i=0;i<count;i++){
  const t=now+i*.14,pitch=95+Math.random()*165
  const pop=audio.createOscillator(),env=audio.createGain()
  pop.frequency.setValueAtTime(pitch*.68,t)
  pop.frequency.exponentialRampToValueAtTime(pitch*1.65,t+.065)
  pop.frequency.exponentialRampToValueAtTime(pitch*1.27,t+.105)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(.105,t+.018)
  env.gain.exponentialRampToValueAtTime(.0001,t+.14)
  pop.connect(env).connect(mapAudio.bus)
  pop.start(t);pop.stop(t+.15)
 }
 bubbleTimer=setTimeout(lavaBubbles,650+Math.random()*1450)
}
function erupt(){
 if(mapAudio?.brasa){
  const t=audio.currentTime,roar=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain()
  roar.buffer=ambientNoise
  filter.type='lowpass'
  filter.frequency.setValueAtTime(130,t)
  filter.frequency.exponentialRampToValueAtTime(850,t+.35)
  filter.frequency.exponentialRampToValueAtTime(115,t+2.55)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(.85,t+.36)
  env.gain.exponentialRampToValueAtTime(.001,t+2.75)
  roar.connect(filter).connect(env).connect(mapAudio.bus)
  roar.start(t);roar.stop(t+2.8)
 }
 if(!reducedMotion.matches){
  $('eruption').animate([
   {opacity:0,transform:'scale(.4,.1)'},{opacity:1,transform:'scale(1)',offset:.18},
   {opacity:.85,transform:'scale(.9,.6)',offset:.4},{opacity:1,transform:'scale(1.1,.95)',offset:.54},
   {opacity:0,transform:'scale(.7,.05)'}
  ],{duration:2250,easing:'ease-in-out'})
  for(let i=0;i<32;i++){
   const drop=document.createElementNS('http://www.w3.org/2000/svg','circle')
   drop.setAttribute('r',1.8+Math.random()*2.9)
   drop.setAttribute('fill',i%2?'#ff6023':'#ffce44')
   drop.setAttribute('stroke','#fff091')
   drop.setAttribute('opacity',0)
   $('lavaDrops').append(drop)
   const dx=(i%2?1:-1)*(29+Math.random()*89),height=15+Math.random()*19
   const frames=Array.from({length:25},(_,j)=>{
    const u=j/24
    return {transform:'translate('+dx*u+'px,'+(4*height*u*(u-1)+42*u**3)+'px)',opacity:Math.min(1,5*(1-u))}
   })
   const flight=drop.animate(frames,{duration:950+Math.random()*620,delay:150+i*38})
   flight.onfinish=()=>drop.remove()
  }
 }
 eruptionTimer=setTimeout(erupt,12000+Math.random()*10000)
}
function syncVolcano(active){
 if(active&&(!reducedMotion.matches||(!muted&&!effectsOff))){
  if(!eruptionTimer)eruptionTimer=setTimeout(erupt,3500)
 }else{
  clearTimeout(eruptionTimer)
  eruptionTimer=null
 }
 if(!active||reducedMotion.matches){
  for(const a of $('eruption').getAnimations())a.cancel()
  $('lavaDrops').replaceChildren()
 }
}
// Cantos breves con pausas irregulares sobre el sonido continuo del agua.
let jungleTimer
function jungleCalls(){
 if(!mapAudio?.jade)return
 const now=audio.currentTime
 const voice=Math.random()
 const phrases=voice<.21
  ?[[0,270,172,.17,.066],[.26,290,184,.16,.05]]
  :voice<.52
   ?[[0,1480,2340,.13,.048],[.16,2190,1610,.18,.04],[.4,1840,2540,.12,.028]]
   :[[0,2120,1540,.15,.043],[.2,1650,2470,.22,.038],[.48,2150,1970,.11,.027]]
 const pitch=.88+Math.random()*.23
 const out=audio.createStereoPanner?audio.createStereoPanner():audio.createGain()
 if(out.pan)out.pan.value=Math.random()*1.4-.7
 out.connect(mapAudio.bus)
 for(const [offset,start,end,length,gain] of phrases){
  const t=now+offset
  const tone=audio.createOscillator(),env=audio.createGain()
  tone.type=voice<.21?'triangle':'sine'
  tone.frequency.setValueAtTime(start*pitch,t)
  tone.frequency.exponentialRampToValueAtTime(start*pitch*1.12,t+length*.22)
  tone.frequency.exponentialRampToValueAtTime(end*pitch,t+length)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(gain,t+.022)
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  tone.connect(env).connect(out)
  if(offset===phrases[phrases.length-1][0])tone.onended=()=>out.disconnect()
  tone.start(t);tone.stop(t+length)
 }
 jungleTimer=setTimeout(jungleCalls,1900+Math.random()*3400)
}
let mapAudio,ambientNoise
function mapFootstep(island,contact){
 if(!mapAudio||muted||effectsOff||document.hidden||audio?.state!=='running')return
 const {bus}=mapAudio,now=audio.currentTime
 const pitch=.94+Math.random()*.12
 const strength=(contact%2?1:.78)*(.92+Math.random()*.16)
 // Usar distintos fragmentos del ruido del mar para el roce de cada pisada.
 function rub(delay,hz,q,length,gain,attack=.003){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain()
  const t=now+delay
  src.buffer=ambientNoise
  filter.type='bandpass'
  filter.frequency.value=hz*pitch
  filter.Q.value=q
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(gain*strength,t+attack)
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.connect(filter).connect(env).connect(bus)
  src.start(t,Math.random()*(ambientNoise.duration-length),length)
 }
 function tap(hz,length,gain){
  note(bus,now,'sine',hz*pitch,length,gain*strength,hz*.48*pitch)
 }
 switch(island){
  case 0: // Rubí, arena húmeda
   tap(235,.058,.22)
   rub(0,830,.76,.081,.44)
   rub(.009,2950,.9,.072,.15)
   break
  case 1: // Aurora, nieve que se compacta
   rub(0,460,.8,.123,.68,.009)
   rub(.012,1760,1.3,.105,.39,.016)
   rub(.034,3300,1.8,.062,.22)
   break
  case 2: // Brasa, uñas sobre piedra volcánica
   tap(490,.039,.25)
   rub(0,2400,2.4,.032,.56,.001)
   rub(.009,4250,3,.023,.24,.001)
   break
  case 3: // Jade, tierra blanda cubierta de hojas
   tap(175,.078,.22)
   rub(0,640,.7,.088,.43)
   rub(.008,4150,.9,.09,.18)
   rub(.029+Math.random()*.014,5900,1.3,.063,.17)
   break
 }
}
function syncMapAudio(){
 const shown=!document.hidden&&$('atlas').getClientRects().length>0
 const visible=shown&&!muted&&!effectsOff
 const jade=$('atlas').classList.contains('jade')
 const wind=$('atlas').classList.contains('aurora'),brasa=$('atlas').classList.contains('brasa')
 syncVolcano(shown&&brasa)
 if(mapAudio&&(!visible||wind!==mapAudio.wind||brasa!==mapAudio.brasa||jade!==mapAudio.jade)){
  clearTimeout(jungleTimer)
  jungleTimer=null
  clearTimeout(bubbleTimer)
  bubbleTimer=null
  const {bus,sources}=mapAudio
  mapAudio=null
  const now=audio.currentTime
  bus.gain.cancelScheduledValues(now)
  bus.gain.setTargetAtTime(0,now,.035)
  for(const node of sources)node.stop(now+.2)
  sources[0].onended=()=>bus.disconnect()
 }
 if(!visible||mapAudio)return
 enableAudio()
 if(!volume)return
 if(!ambientNoise||ambientNoise.sampleRate!==audio.sampleRate){
  ambientNoise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate)
  const data=ambientNoise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const bus=audio.createGain(),sources=[],now=audio.currentTime
 mapAudio={bus,sources,wind,brasa,jade}
 bus.gain.value=0
 bus.gain.linearRampToValueAtTime(1,now+.65)
 bus.connect(volume)
 if(jade)jungleTimer=setTimeout(jungleCalls,850)
 if(brasa)bubbleTimer=setTimeout(lavaBubbles,550)
 // Caída de agua, espuma y roce de hojas.
 const layers=jade?[[8,85,660,85,.33,0],[4.3,720,3850,470,.12,2.4],[6.8,2350,6000,880,.038,3.8]]:brasa?[[5.4,48,180,85,.64,0],[2.7,210,520,250,.16,2],[1.3,800,2300,600,.038,3.7]]:wind
  ?[[10.2,65,315,120,.44,0],[6.3,250,890,380,.21,1.3],[4.1,490,1380,310,.105,3.8]]
  :[[7.6,85,470,290,.48,0],[5.3,590,2250,1350,.13,2.1]]
 for(const [period,low,high,swell,gain,offset] of layers){
  const noise=audio.createBufferSource(),wash=audio.createGain()
  const bass=audio.createBiquadFilter(),foam=audio.createBiquadFilter()
  noise.buffer=ambientNoise
  noise.loop=true
  bass.type='highpass'
  bass.frequency.value=low
  const whistle=wind&&offset>0
  foam.type=whistle?'bandpass':'lowpass'
  foam.frequency.value=high
  foam.Q.value=whistle?(offset>2?9:3):-3
  wash.gain.value=gain
  noise.connect(bass).connect(foam).connect(wash).connect(bus)
  const wave=audio.createOscillator(),depth=audio.createGain(),brightness=audio.createGain()
  wave.frequency.value=1/period
  depth.gain.value=gain*(jade&&offset<3?.16:wind?.56:.78)
  brightness.gain.value=swell
  wave.connect(depth).connect(wash.gain)
  wave.connect(brightness).connect(foam.frequency)
  noise.start(now,offset)
  wave.start(now)
  sources.push(noise,wave)
 }
}
document.addEventListener('visibilitychange',syncMapAudio)
reducedMotion.addEventListener('change',syncMapAudio)
function bark(joy=false,bus=joy?mapAudio?.bus:volume,calls){
 if(muted||effectsOff||!volume||document.hidden)return
 // Dos notas vocales cortas con un ataque áspero y una caída de tono.
 const now=audio.currentTime
 if(!bus)return
 calls??=joy?[[.18,585,.15],[.39,705,.13],[.82,760,.21]]:[[0,510,.18],[.235,635,.14]]
 for(const [offset,pitch,duration] of calls){
  const t=now+offset
  const voice=audio.createOscillator(),throat=audio.createBiquadFilter(),env=audio.createGain()
  voice.type='sawtooth'
  voice.frequency.setValueAtTime(pitch*.63,t)
  voice.frequency.exponentialRampToValueAtTime(pitch*1.35,t+.027)
  voice.frequency.exponentialRampToValueAtTime(pitch*(joy?.82:.57),t+duration)
  throat.type='bandpass'
  throat.Q.value=1.6
  throat.frequency.setValueAtTime(1900,t)
  throat.frequency.exponentialRampToValueAtTime(730,t+duration)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(.9,t+.014)
  env.gain.exponentialRampToValueAtTime(.41,t+duration*.62)
  env.gain.exponentialRampToValueAtTime(.001,t+duration)
  voice.connect(throat).connect(env).connect(bus)
  voice.start(t);voice.stop(t+duration)
 }
}
function stealGem(){
 const targets=[]
 grid.forEach((row,y)=>row.forEach((k,x)=>{
  if(k!==null&&k<STONE&&!specials[y][x]&&y>=2&&grid[y-1][x]===null)targets.push({x,y,k})
 }))
 if(!targets.length)return false
 const {x,y,k}=targets[Math.floor(Math.random()*targets.length)]
 untilRaid=questRun?.m.key==='caught'?6:raidGap()
 state='clearing'
 draw()
 $('play').textContent=(gemEnglish?localWord("Coco!"):'¡Coco!')
 $('game').classList.add('raiding')
 $('hint').textContent=(gemEnglish?localWord("Tap Coco or press F · +100"):'Toca a Coco o pulsa F · +100')
 const thief=document.createElement('div'),dog=cloneCoco(gameDog)
 dog.setAttribute('viewBox',homeDog.getAttribute('viewBox'))
 cocoStill(dog)
 thief.id='cocoRaid'
 thief.setAttribute('role','button')
 thief.setAttribute('aria-label',(gemEnglish?localWord("Catch Coco for 100 points"):'Pillar a Coco y ganar 100 puntos'))
 thief.tabIndex=0
 thief.setAttribute('aria-keyshortcuts','F')
 $('effectsLayer').removeAttribute('aria-hidden')
 $('game').classList.add('canCatch')
 function closeCatch(){
  halo.remove()
  $('game').classList.remove('canCatch')
  $('effectsLayer').setAttribute('aria-hidden','true')
  thief.tabIndex=-1
 }
 dog.setAttribute('aria-hidden','true')
 dog.removeAttribute('tabindex')
 dog.classList.remove('happy','hungry')
 dog.style.setProperty('--lookY','4px')
 const loot=document.createElement('canvas')
 loot.width=loot.height=100
 gem(loot.getContext('2d'),0,0,k)
 loot.hidden=true
 thief.append(dog,loot)
 $('effectsLayer').append(thief)
 const side=x<4?-1:1,edge=side<0?-36:102,peek=side<0?1:65
 const target=Math.max(1,Math.min(65,(x+.5)*12.5-17))
 const height=34*520/465*8/14
 const top=Math.max(1,Math.min(99-height,(y+.5)/14*100-height*.49))
 const start=performance.now(),reduced=reducedMotion.matches
 const halo=document.createElement('span')
 halo.style.cssText='position:absolute;pointer-events:none;border:2px solid #ffed87;border-radius:50%;width:11.5%;aspect-ratio:1;left:'+(x+.5)*12.5+'%;top:'+(y+.5)*100/14+'%;translate:-50% -50%'
 halo.className='raidTarget'
 thief.before(halo)
 if(!reduced)halo.animate([{transform:'scale(.9)'},{transform:'scale(1.11)'}],{duration:165,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
 let raidX=reduced?target:edge
 thief.style.top=top+'%'
 thief.style.left='0'
 thief.style.translate=raidX*100/34+'% 0'
 const ease=n=>n*n*(3-2*n)
 let taken=false,caught=false,licked=false
 function catchCoco(){
  if(taken||caught||!thief.isConnected)return
  caught=true
  closeCatch()
  thief.style.pointerEvents='none'
  dog.classList.remove('hungry')
  thief.classList.add('scared')
  const previousLevel=level()
  points+=100
  recordDay('catch',{caught:1,points:100})
  missionProgress('caught')
  checkpoint('resolve')
  if(level()>previousLevel)announceLevel()
  saveScore()
  draw()
  $('play').textContent=(gemEnglish?localWord("Coco!"):'¡Coco!')
  $('hint').textContent=(gemEnglish?localWord("You caught me!"):'¡Me pillaste!')
  $('msg').classList.add('caught')
  $('msg').textContent=(gemEnglish?localWord("Caught!\n+100"):'¡Pillada!\n+100')
  animateUI($('msg'),[{transform:'scale(.7)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.38},{transform:'scale(1)'}],300)
  dog.style.setProperty('--lookY','-3px')
  if(!muted&&!effectsOff&&volume){
   const t=audio.currentTime
   note(volume,t,'triangle',530,.16,.36,1550)
   note(volume,t+.13,'sine',988,.24,.28)
   note(volume,t+.22,'sine',1319,.32,.28)
  }
  const inward=(33-raidX)*.78
  const jump='translate('+inward+'%,'+(top<10?23:-18)+'%)'
  animateUI(thief,[
   {transform:thief.style.transform},
   {transform:jump+' scale(1.34)',offset:.17},
   {transform:jump+' scale(1.23)',offset:.55},
   {transform:jump+' rotate('+side*14+'deg)',offset:.68},
   {transform:'translate('+side*370+'%,-20%) rotate('+side*25+'deg)'}
  ],870)
  setTimeout(()=>{
   thief.remove()
   $('game').classList.remove('raiding')
   $('msg').classList.remove('caught')
   resolve()
  },900)
 }
 thief.onpointerdown=e=>{if(e.button===0){e.preventDefault();catchCoco()}}
 thief.onclick=catchCoco
 thief.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();catchCoco()}
 }
 function frame(now){
  if(caught)return
  // Mantener a Coco visible un instante antes de lanzarse hacia la gema.
  const elapsed=Math.max(0,now-start)
  if(!licked&&elapsed>=300&&elapsed<1100){
   licked=true
   lickLips(dog)
  }
  const t=(elapsed-Math.min(650,Math.max(0,elapsed-315)))/1370
  if(t>=.54&&!taken){
   taken=true
   thief.style.pointerEvents='none'
   closeCatch()
   grid[y][x]=owners[y][x]=specials[y][x]=null
   checkpoint('compact')
   drawBoard()
   loot.hidden=false
   dog.classList.remove('hungry')
   thief.classList.add('gotIt')
   dog.style.setProperty('--lookY','0px')
   $('hint').textContent=(gemEnglish?localWord("Woof! Mine!"):'¡Guau! ¡Es mía!')
   bark()
  }
  if(t>=1){
   thief.remove()
   $('game').classList.remove('raiding')
   settleColumns()
   return
  }
  const left=reduced?target:t<.23?edge+(peek-edge)*ease(t/.23)
   :t<.54?peek+(target-peek)*ease((t-.23)/.31)
   :t<.7?target:target+(edge-target)*ease((t-.7)/.3)
  const lift=reduced?0:Math.min(1,Math.abs(t-.54)*5)
  raidX=left
  thief.style.translate=left*100/34+'% 0'
  thief.style.transform='translateY('+(-Math.min(1,top/4)*lift*8)+'%) rotate('+(-side*lift*4)+'deg)'
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return true
}
// Las fusiones añaden alcance a los dos poderes originales. La guía y el
// tablero comparten la misma lista de parejas y nombres.
const powerLabels={burst:(gemEnglish?localWord("Blast"):'Explosiva'),cross:(gemEnglish?localWord("Cross"):'Cruz'),color:'Color'}
const demoDialog=$('fxDemo'),demoList=[]
let demoIndex=0,demoFrame,demoBus,demoSound=true
function buildDemos(){
 demoList.length=0
 $('superGuide').replaceChildren()
 $('fusionGuide').replaceChildren()
 for(const [key,[name,tone,description]] of Object.entries({...fusionRules,...superRules})){
 const superPower=!!superRules[key]
 const kind=key.split('_')[1]
 const types=!superPower?key.split('_'):kind==='mix'?['burst','cross','color']:[kind,kind,kind]
 const recipe=superPower&&kind!=='mix'?'2 × '+powerLabels[kind]+(gemEnglish?localWord(" + any special"):' + cualquier especial'):types.map(k=>powerLabels[k]).join(' + ')
 const info=description||(gemEnglish?localWord("Clears every gem and earns 300 bonus points."):'Elimina todas las gemas y suma 300 puntos extra.')
 const index=demoList.length
 demoList.push({key,name,tone,types,recipe,info})
 const card=document.createElement('button')
 card.style.setProperty('--tone',tone)
 card.innerHTML='<strong>'+name+(gemEnglish?"</strong><span>"+localWord("▶ Try")+"</span><small>":'</strong><span>▶ Probar</span><small>')+recipe+'</small><small>'+info+'</small>'
 const prize=document.createElement('small')
 prize.className='prize'
 card.append(prize)
 demoList[index].card=card
 card.onclick=()=>{
  demoSound=!muted&&!effectsOff
  demoDialog.showModal()
  runDemo(index)
 }
 const replay=document.createElement('button')
 replay.className='replayDiscovery'
 replay.style.setProperty('--tone',tone)
 replay.hidden=true
 replay.textContent=(gemEnglish?localWord("↻ Replay discovery with Coco"):'↻ Ver descubrimiento con Coco')
 replay.setAttribute('aria-label',(gemEnglish?localWord("Replay discovery of "):'Ver descubrimiento de ')+name+(gemEnglish?localWord(" with Coco"):' con Coco'))
 replay.onclick=()=>replayDiscovery(demoList[index])
 demoList[index].replay=replay
 $(superPower?'superGuide':'fusionGuide').append(card,replay)
}
}
buildDemos()
// Una marca independiente por efecto. Dos pestañas nunca suman dos veces la misma recompensa.
let victoryPending=false
const victory=$('victory')

const speedBar=$('albumSpeed').cloneNode(true)
speedBar.id='discoverySpeed'
$('replayTimeline').before(speedBar)
const replayRateKey='gemita.replayRate.v1'
let replayRate=1
try{
 const saved=localStorage.getItem(replayRateKey)
 if([...speedBar.children].some(button=>button.dataset.rate===saved))replayRate=Number(saved)
}catch{}
function setReplayRate(rate,save=true){
 replayRate=rate
 $('albumResume').style.setProperty('--previewRate',rate)
 if(save){
  try{localStorage.setItem(replayRateKey,String(rate))}catch{}
 }
 for(const button of document.querySelectorAll('.replaySpeed button')){
  button.setAttribute('aria-pressed',String(Number(button.dataset.rate)===rate))
 }
}
for(const button of $('albumSpeed').children)button.onclick=()=>setReplayRate(Number(button.dataset.rate))
setReplayRate(replayRate,false)
function setAnimationRate(root,rate){
 for(const animation of root.getAnimations({subtree:true}))animation.playbackRate=rate
}
function fireworks(rate){
 const c=victory.querySelector('canvas').getContext('2d')
 const start=performance.now(),still=reducedMotion.matches
 const bursts=[
  [0,135,330,'#ffcb51'],[.38,697,365,'#56eeff'],[.72,245,225,'#fe79d0'],
  [1.05,668,530,'#ad8cff'],[1.33,128,536,'#62ffcf'],[1.64,413,252,'#fff09a'],
  [1.72,72,365,'#ff9145'],[1.78,770,305,'#f578ed'],[2.26,180,422,'#7aeaff'],[2.55,691,407,'#ffcf67']
 ]
 let frame
 function paint(now){
  const t=(now-start)*rate/1000
  c.clearRect(0,0,840,1000)
  c.globalCompositeOperation='lighter'
  for(const [delay,x,y,color] of bursts){
   const age=still ? .38 : t-delay
   if(age<-.25||age>1.3)continue
   c.strokeStyle=color
   if(age<0){
    c.globalAlpha=1+age*4
    c.lineWidth=5
    c.beginPath();c.moveTo(x,y-age*1600);c.lineTo(x,y-age*1600+60);c.stroke()
    continue
   }
   c.globalAlpha=(still ? .55 : 1)*(1-age/1.3)**1.15
   c.lineWidth=5
   c.beginPath()
   for(let i=0;i<42;i++){
    const a=2*Math.PI*i/42+delay,v=220+(i*137%340)
    for(const dt of [0,.13]){
     const p=Math.max(0,age-dt),r=v*(1-Math.exp(-2*p))*.56
     const u=x+r*Math.cos(a),w=y+r*Math.sin(a)+135*p*p
     if(dt)c.lineTo(u,w)
     else c.moveTo(u,w)
    }
   }
   c.stroke()
   c.lineWidth=14
   c.globalAlpha*=.25
   c.stroke()
   c.globalAlpha*=4
   c.fillStyle='#fffbdb'
   for(let i=0;i<42;i+=2){
    const a=2*Math.PI*i/42+delay
    const r=(220+(i*137%340))*(1-Math.exp(-2*age))*.56
    const d=still?5:5+3*Math.sin(age*20+i)
    c.fillRect(x+r*Math.cos(a)-d/2,y+r*Math.sin(a)+135*age*age-d/2,d,d)
   }
  }
  if(!still&&t<3.9)frame=requestAnimationFrame(paint)
 }
 paint(start)
 return ()=>cancelAnimationFrame(frame)
}
function showVaultFinal(){
 if(!vaultComplete()||victory.open)return
 showVictory(null,true)
}
$('vaultFinal').onclick=showVaultFinal
function updateVaultWear(){
 const equipped=inventory.dress===islandSuit.id
 $('vaultWear').disabled=equipped||shopping||!shopOK
 $('vaultWear').textContent=equipped?(gemEnglish?localWord("✓ Outfit equipped"):'✓ Conjunto equipado'):!shopOK?(gemEnglish?localWord("Saving unavailable"):'Guardado no disponible'):(gemEnglish?localWord("Equip outfit"):'Equipar conjunto')
}
$('vaultWear').onclick=async()=>{
 if(!vaultComplete())return
 $('vaultWear').disabled=true
 await applyProducts({dress:islandSuit})
 updateVaultWear()
}
// The same portrait clip is used in both orientations. Continue to the
// interactive award if playback is blocked, interrupted or skipped.
function playFinale(vault,rate){
 const film=$(vault?'cocoFilm':'eclipseFilm'),skip=$('skipCoco')
 let timer,finished=false
 victory.classList.add('cinema')
 function finish(){
  if(finished)return
  finished=true
  clearTimeout(timer)
  film.onended=film.onerror=skip.onclick=null
  releaseMovie(film)
  victory.classList.remove('cinema')
  if(victory.open)$('victoryDone').focus({preventScroll:true})
 }
 skip.onclick=film.onended=film.onerror=finish
 skip.focus({preventScroll:true})
 timer=setTimeout(finish,3000+5100/rate)
 prepareMovie(film)
 film.playbackRate=rate
 film.muted=true
 film.currentTime=0
 film.play().catch(finish)
 return finish
}
let fusionCaption=victory.querySelector('p').innerHTML
function showVictory(resume,vault=false){
 victory.classList.toggle('vaultWin',vault)
 victory.querySelector('.victoryText').textContent=vault?(gemEnglish?localWord("★ 4 OF 4 CHESTS ★"):'★ 4 DE 4 COFRES ★'):(gemEnglish?localWord("★ 10 OF 10 ★"):'★ 10 DE 10 ★')
 $('victoryTitle').textContent=vault?(gemEnglish?localWord("All four islands!"):'¡Las cuatro islas!'):(gemEnglish?localWord("Collection complete!"):'¡Colección completa!')
 victory.querySelector('strong').textContent=vault?islandSuit.name:eclipseSuit.name
 victory.querySelector('p').innerHTML=vault?(wear?(gemEnglish?localWord("Choose “No accessory” to show the headband."):'Elige «Sin accesorio» para lucir la diadema.'):(gemEnglish?localWord("Exclusive outfit unlocked"):'Conjunto exclusivo desbloqueado')):fusionCaption
 $('vaultWear').hidden=!vault
 if(vault)updateVaultWear()
 const dog=shopPreview('coco',{art:looks[wear][2]})
 if(vault)putAccessory(dog,'')
 decorateBody(dog,vault?{dress:islandSuit.id}:{dress:eclipseSuit.id,prop:inventory.prop})
 cocoTrick(dog,true,2200)
 $('victoryCoco').replaceChildren(dog)
 $('victoryDone').textContent=resume||vault&&$('vault').hidden?(gemEnglish?localWord("Continue"):'Continuar'):(gemEnglish?localWord("Back to collection"):'Volver a la colección')
 victory.showModal()
 stopMusic()
 const rate=resume||vault?1:replayRate
 setAnimationRate(victory,rate)

 const stopFireworks=fireworks(rate)
 const finishIntro=reducedMotion.matches?null:playFinale(vault,rate)
 if(!musicOff&&!muted&&!document.hidden)chime(4,true)
 victory.onclose=()=>{
  finishIntro?.()
  stopFireworks()

  if(resume)resume()
  syncMusic()
 }
}
$('legendReplay').onclick=()=>showVictory(null)
$('victoryDone').onclick=()=>victory.close()
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&victory.open)victory.close()
})
function updateLegend(){
 const complete=discoveries.size===collectionKeys.length
 const equipped=inventory.gem===sunGems.id&&inventory.dress===eclipseSuit.id
 $('legendTitle').textContent=complete?(gemEnglish?localWord("★ Legendary reward unlocked"):'★ Premio legendario desbloqueado'):(gemEnglish?localWord("Legendary reward · Locked"):'Premio legendario · Bloqueado')
 $('legendHint').textContent=complete?(gemEnglish?localWord("Equip them separately in the fitting room too."):'También puedes equiparlos por separado en el probador.'):(gemEnglish?localWord("Discover every effect to earn the outfit and gems."):'Descubre todos los efectos para conseguir el conjunto y las gemas.')
 $('legendReplay').hidden=!complete
 $('legendEquip').hidden=!complete
 $('legendEquip').disabled=equipped||shopping||!shopOK
 $('legendEquip').textContent=equipped?(gemEnglish?localWord("✓ Both equipped"):'✓ Ambos equipados'):(gemEnglish?localWord("Equip both"):'Equipar ambos')
}
$('legendArt').replaceChildren(shopPreview('dress',eclipseSuit),shopPreview('gem',sunGems))
$('legendEquip').onclick=async()=>{
 $('legendEquip').disabled=true
 await applyProducts({dress:eclipseSuit,gem:sunGems})
 updateLegend()
 if(!shopOK)$('legendHint').textContent=(gemEnglish?localWord("Could not save your change."):'No se ha podido guardar el cambio.')
}
function paintAlbum(){
 updateLegend()
 const count=discoveries.size,total=demoList.length
 $('albumCount').textContent=count===total?(gemEnglish?localWord("★ Collection complete"):'★ Colección completa'):count+(gemEnglish?localWord(" of "):' de ')+total+(gemEnglish?localWord(" discovered"):' descubiertas')
 $('albumProgress').max=total
 $('albumProgress').value=count
 refreshReplayResume()
 $('albumPlayAll').disabled=!count
 $('albumPlayAll').textContent=count?(gemEnglish?localWord("▶ Watch all with Coco · "):'▶ Ver todas con Coco · ')+count:(gemEnglish?localWord("▶ Watch all with Coco"):'▶ Ver todas con Coco')
 $('albumPaws').textContent=albumEarnings()+(gemEnglish?localWord(" of "):' de ')+demoList.reduce((n,d)=>n+discoveryPrize(d.key),0)+(gemEnglish?localWord(" paw prints earned"):' huellas ganadas')
 for(const {card,key,replay} of demoList){
  const found=discoveries.has(key)
  replay.hidden=!found
  card.classList.toggle('found',found)
  card.querySelector('.prize').textContent=(found?(gemEnglish?localWord("✓ Earned · +"):'✓ Conseguida · +'):(gemEnglish?localWord("Undiscovered · +"):'Por descubrir · +'))+discoveryPrize(key)+(gemEnglish?localWord(" paw prints"):' huellas')+(found?(gemEnglish?localWord(" received"):' recibidas'):'')
 }
}
function loadAlbum(){
 try{
  for(const {key} of demoList){
   if(localStorage.getItem(albumPrefix+key)==='1')discoveries.add(key)
   else discoveries.delete(key)
  }
  $('albumWarning').hidden=true
 }catch{$('albumWarning').hidden=false}
 paintAlbum()
}
const memoryPrefix='gemita.discovery.v1.'
const replayPositionKey='gemita.replayPosition.v1'
function readReplayPosition(){
 try{
  const saved=JSON.parse(localStorage.getItem(replayPositionKey))
  if(!saved||typeof saved.series!=='boolean'||!Number.isFinite(saved.elapsed)||saved.elapsed<0)return
  const items=demoList.filter(item=>discoveries.has(item.key))
  const index=items.findIndex(item=>item.key===saved.key)
  if(index<0||saved.elapsed>=discoveryDuration(items[index].types.length===3))return
  return {item:items[index],series:saved.series?{items,index}:null,elapsed:saved.elapsed}
 }catch{}
}
function refreshReplayResume(){
 const saved=readReplayPosition()
 const button=$('albumResume')
 button.hidden=!saved
 if(!saved)return
 const {gems,name}=discoveryMemory(saved.item)
 const percent=Math.floor(100*saved.elapsed/discoveryDuration(gems.length===3))
 const art=button.querySelector('.resumeArt'),icons=art.querySelector('.resumeGems')
 const dog=shopPreview('coco',{art:looks[wear][2]})
 dog.classList.remove('happy','hungry')
 cocoTrick(dog,gems.length===3,0)
 art.replaceChildren(dog,icons)
 icons.replaceChildren()
 drawDiscoveryGems(icons,gems)
 button.querySelector('strong').textContent=name
 button.querySelector('.resumeRail i').style.width=percent+'%'
 const position=saved.series?(saved.series.index+1)+(gemEnglish?localWord(" of "):' de ')+saved.series.items.length+' · ':''
 button.querySelector('em').textContent=position+percent+(gemEnglish?localWord("% watched"):' % visto')
}
$('albumResume').onclick=()=>{
 const saved=readReplayPosition()
 if(saved)replayDiscovery(saved.item,saved.series,saved.elapsed)
 else refreshReplayResume()
}
window.addEventListener('storage',e=>{
 if(e.key===replayPositionKey)refreshReplayResume()
})
$('albumPlayAll').onclick=()=>{
 const items=demoList.filter(item=>discoveries.has(item.key))
 if(items.length)replayDiscovery(items[0],{items,index:0})
}
function discoveryMemory({key,name,tone,types}){
 // Las partidas anteriores guardaban solo la marca del logro.
 let gems=types.map(power=>({kind:{burst:0,cross:1,color:3}[power],power}))
 let count=discoveries.size
 try{
  const saved=JSON.parse(localStorage.getItem(memoryPrefix+key))
  if(Array.isArray(saved?.gems)&&saved.gems.length===types.length&&
    saved.gems.every(g=>Number.isInteger(g.kind)&&colors[g.kind]&&Object.hasOwn(powerLabels,g.power))){
   const powers=saved.gems.map(g=>g.power)
   if((powers.length===3?superKey(powers):powers.sort().join('_'))===key){
    gems=saved.gems
    if(Number.isInteger(saved.count)&&saved.count>0&&saved.count<=discoveries.size)count=saved.count
   }
  }
 }catch{}
 return {key,name,tone,prize:discoveryPrize(key),count,gems}
}
function replayDiscovery(item,series=null,elapsed=0){
 if(!discoveries.has(item.key)||discoveryDialog.open)return
 if(!effectsOff&&!muted)enableAudio()
 showDiscovery(discoveryMemory(item),true,series,elapsed)
}
const discoveryQueue=[]
const discoveryDialog=$('discovery')
function discoverFusions(fusions){
 for(const {key,name,tone,members} of fusions){
  if(discoveries.has(key))continue
  try{
   const mark=albumPrefix+key
   const fresh=localStorage.getItem(mark)!=='1'
   if(fresh)localStorage.setItem(mark,'1')
   discoveries.add(key)
   if(fresh){
    // Guardar el progreso de cada paso incluso si hay varios hallazgos en una jugada.
    const memory={count:discoveries.size,gems:members.map(({x,y,power})=>({kind:grid[y][x],power}))}
    discoveryQueue.push({name,tone,prize:discoveryPrize(key),...memory})
    // El recuerdo es opcional. Si falta espacio, conservar el premio y la animación.
    try{localStorage.setItem(memoryPrefix+key,JSON.stringify(memory))}catch{}
    if(discoveries.size===collectionKeys.length)victoryPending=true
   }
   $('albumWarning').hidden=true
  }catch{$('albumWarning').hidden=false}
 }
 paintAlbum()
 shopBalance()
}
function discoverySound(triple,rate=1,elapsed=0){
 if(muted||effectsOff||!volume||document.hidden)return
 const bus=audio.createGain(),now=audio.currentTime
 bus.gain.value=.78
 bus.connect(volume)
 // Ladridos al saltar y destellos en la órbita de las gemas.
 const calls=useFusionFilm()?[[1.49,565,.16],[1.81,695,.15]]:[[.205,565,.16],[.765,695,.15]]
 if(triple)calls.push([useFusionFilm()?2.14:1.325,775,.19])
 bark(true,bus,calls.filter(([offset])=>offset>=elapsed).map(([offset,hz,duration])=>
  [(offset-elapsed)/rate,hz,duration/Math.sqrt(rate)]))
 // Destellos de cristal, golpe de la insignia y brillo al llenar la barra.
 function ping(offset,hz,end,length,level,type='sine'){
  if(offset>=elapsed)note(bus,now+(offset-elapsed)/rate,type,hz,length/Math.sqrt(rate),level,end)
 }
 ping(0,triple?185:340,1250,.19,.32,'triangle')
 if(triple){
  ping(.02,220,48,.43,.48)
  ping(.09,580,2470,.25,.19)
 }
 ping(.46,1130,1760,.24,.31)
 ping(.49,2240,2310,.26,.12)
 ping(.94,1460,1840,.32,.25)
 if(useFusionFilm())for(let i=0;i<(triple?9:5);i++)ping(3.08+i*(triple?.17:.31),1350+i*155,2450,.23,.085)
 if(triple)for(let i=0;i<5;i++)ping(1.04+i*.053,1980+i*311,3270-i*156,.21,.115)
 return ()=>{
  bus.gain.setTargetAtTime(0,audio.currentTime,.008)
  setTimeout(()=>bus.disconnect(),50)
 }
}
function drawDiscoveryGems(art,gems){
 gems.forEach(({kind,power},i)=>{
  const icon=document.createElement('canvas')
  icon.width=icon.height=100
  icon.style.setProperty('--from',((gems.length-1)/2-i)*110+'%')
  drawGem(icon.getContext('2d'),0,0,kind,power)
  art.append(icon)
 })
}
function useFusionFilm(){return !reducedMotion.matches&&!!$('fusionFilm').canPlayType('video/mp4')}
function discoveryDuration(triple){return useFusionFilm()?5042:triple?2850:2500}
function showDiscovery({key,name,tone,prize,count,gems},replay=false,series=null,elapsed=0){
 const more=series&&series.index+1<series.items.length
 const finale=series&&!more&&series.items.length===collectionKeys.length
 const film=$('fusionFilm'),cinema=useFusionFilm()
 discoveryDialog.classList.toggle('cinema',cinema)
 discoveryDialog.returnValue=''
 $('discoveryControls').classList.toggle('series',!!series)
 $('discoveryPrev').hidden=$('discoveryPause').hidden=!series
 $('discoveryPrev').disabled=!series?.index
 $('discoveryPause').textContent=(gemEnglish?localWord("Pause"):'Pausar')
 $('discoveryStop').hidden=!series
 const triple=gems.length===3
 discoveryDialog.style.setProperty('--tone',tone)
 $('discoveryType').textContent=series?(gemEnglish?localWord("✦ Replay "):'✦ Repetición ')+(series.index+1)+(gemEnglish?localWord(" of "):' de ')+series.items.length+' ✦':replay?(gemEnglish?localWord("✦ Replay ✦"):'✦ Repetición ✦'):triple?(gemEnglish?localWord("✦ New super fusion ✦"):'✦ Nueva superfusión ✦'):(gemEnglish?localWord("✦ New fusion ✦"):'✦ Nueva fusión ✦')
 $('discoveryName').textContent=name
 $('discoveryPrize').querySelector('span').textContent='+'+pawsText(prize)
 $('discoveryCount').textContent=(gemEnglish?localWord("Collection · "):'Colección · ')+count+(gemEnglish?localWord(" of "):' de ')+collectionKeys.length
 $('discoveryTrack').replaceChildren(...collectionKeys.map((_,i)=>{
  const segment=document.createElement('i')
  segment.className=i===count-1?'latest':i<count?'filled':''
  return segment
 }))
 const art=$('discoveryArt')
 art.replaceChildren()
 drawDiscoveryGems(art,gems)
 const stars=triple?22:14
 for(let i=0;i<stars;i++){
  const star=document.createElement('i')
  star.textContent=i%2?'✦':'✧'
  const a=i*2*Math.PI/stars
  star.style.setProperty('--a',a+'rad')
  star.style.setProperty('--r',(triple?150:125)/(1+1.55*Math.abs(Math.sin(a)))+'px')
  art.append(star)
 }
 $('discoveryNext').textContent=more?(gemEnglish?localWord("Next"):'Siguiente'):finale?(gemEnglish?localWord("Celebrate"):'Celebrar'):replay?(gemEnglish?localWord("Back"):'Volver'):discoveryQueue.length?(gemEnglish?localWord("Next"):'Siguiente'):victoryPending?(gemEnglish?localWord("Celebrate"):'Celebrar'):(gemEnglish?localWord("Continue"):'Continuar')
 const dog=shopPreview('coco',{art:looks[wear][2]})
 dog.querySelector('.snout').insertAdjacentHTML('beforeend',
  '<g class="yip"><path d="M206 251Q232 264 263 247Q244 298 206 251Z" fill="#441733" stroke="#31182a" stroke-width="3"/><path d="M221 264Q238 256 250 263Q236 289 221 264Z" fill="#ff7397"/></g>')
 $('discoveryDog').style.setProperty('--hops',triple?3:2)
 if(!cinema)cocoTrick(dog,triple,triple?1680:1120)
 $('discoveryDog').replaceChildren(dog)
 speedBar.hidden=!replay
 discoveryDialog.showModal()
 const duration=discoveryDuration(triple)
 let rate=replay?replayRate:1
 if(cinema){prepareMovie(film);film.currentTime=elapsed/1000}
 if(replay)setAnimationRate(discoveryDialog,rate)
 if(elapsed)for(const animation of discoveryDialog.getAnimations({subtree:true}))animation.currentTime=elapsed
 let stopDiscoverySound=discoverySound(triple,rate,elapsed/1000)
 let autoClose,started=performance.now(),remaining=duration-elapsed
 let manualPause=false,paused=false,seeking=false
 // Guardar tiempo de animación, independiente de la velocidad y de las pausas.
 let checkpointTimer,lastPosition
 function rememberReplay(){
  if(!replay)return
  const played=duration-remaining+(paused?0:(performance.now()-started)*rate)
  const value=JSON.stringify({key,series:!!series,elapsed:Math.min(duration-1,Math.floor(played))})
  if(value===lastPosition)return
  try{
   if(lastPosition&&localStorage.getItem(replayPositionKey)!==lastPosition)return
   localStorage.setItem(replayPositionKey,value)
   lastPosition=value
  }catch{}
 }
 if(replay){
  rememberReplay()
  checkpointTimer=setInterval(rememberReplay,500)
  window.addEventListener('pagehide',rememberReplay)
 }
 const seek=$('replaySeek')
 $('replayTimeline').hidden=!series
 if(series){
  const total=series.items.length
  seek.max=total
  seek.disabled=total===1
  const preview=$('seekPreview')
  let previewIndex=-1
  function previewPosition(){
   const index=seek.valueAsNumber-1
   const title=series.items[index].name
   seek.style.setProperty('--played',(total===1?100:100*index/(total-1))+'%')
   seek.setAttribute('aria-valuetext',(index+1)+(gemEnglish?localWord(" of "):' de ')+total+' · '+title)
   seek.labels[0].textContent=total===1?(gemEnglish?localWord("1 of 1"):'1 de 1'):(gemEnglish?localWord("Jump to animation"):'Saltar a una animación')
   preview.hidden=!seeking
   if(!seeking||previewIndex===index)return
   previewIndex=index
   const {gems,tone}=discoveryMemory(series.items[index])
   preview.style.setProperty('--tone',tone)
   preview.style.setProperty('--position',100*index/Math.max(1,total-1)+'%')
   preview.querySelector('small').textContent=(index+1)+' · '+(gems.length===3?(gemEnglish?localWord("Super fusion"):'Superfusión'):(gemEnglish?localWord("Fusion"):'Fusión'))
   preview.querySelector('strong').textContent=title
   if(!$('seekScene').querySelector('svg')){
    const previewDog=cloneCoco(dog)
    previewDog.querySelector('.turnFrames')?.remove()
    previewDog.classList.remove('spinJoy','sitJoy')
    $('seekScene').prepend(previewDog)
   }
   $('seekGems').replaceChildren()
   drawDiscoveryGems($('seekGems'),gems)
   setAnimationRate(preview,rate)
  }
  function resetSeek(){
   seeking=false
   seek.value=series.index+1
   previewPosition()
  }
  resetSeek()
  seek.onpointerdown=seek.oninput=()=>{
   seeking=true
   scheduleClose()
   previewPosition()
  }
  seek.onchange=()=>{
   if(seek.valueAsNumber!==series.index+1)discoveryDialog.close('seek')
   else {resetSeek();scheduleClose()}
  }
  // Al soltar en el mismo punto el navegador no emite change.
  seek.onpointerup=seek.onlostpointercapture=()=>{
   if(seeking&&seek.valueAsNumber===series.index+1){resetSeek();scheduleClose()}
  }
  seek.onpointercancel=()=>{resetSeek();scheduleClose()}
 }
 function tickReplay(){
  const now=performance.now()
  if(!paused)remaining=Math.max(0,remaining-(now-started)*rate)
  started=now
 }
 for(const button of speedBar.children)button.onclick=()=>{
  const selected=Number(button.dataset.rate)
  if(selected===rate||!replay)return
  tickReplay()
  rate=selected
  setReplayRate(rate)
  setAnimationRate(discoveryDialog,rate)
  stopDiscoverySound?.()
  stopDiscoverySound=discoverySound(triple,rate,(duration-remaining)/1000)
  scheduleClose()
 }
 function scheduleClose(){
  clearTimeout(autoClose)
  tickReplay()
  const hold=(!!series&&(manualPause||seeking))||(replay&&document.hidden)
  if(hold!==paused){
   paused=hold
   discoveryDialog.classList.toggle('paused',paused)
   if(paused){
    if(stopDiscoverySound)audio.suspend().catch(()=>{})
   }else{
    started=performance.now()
    if(stopDiscoverySound)audio.resume().catch(()=>{})
   }
  }
  if(cinema){
   film.playbackRate=rate
   if(paused||document.hidden)film.pause()
   else if(film.paused&&!film.ended)film.play().catch(error=>{
    if(error.name!=='AbortError')discoveryDialog.classList.remove('cinema')
   })
  }
  if(paused)rememberReplay()
  if(document.hidden&&!replay)stopDiscoverySound?.()
  if(!document.hidden&&!paused)autoClose=setTimeout(()=>discoveryDialog.close('next'),remaining/rate)
 }
 $('discoveryPause').onclick=()=>{
  manualPause=!manualPause
  $('discoveryPause').textContent=manualPause?(gemEnglish?localWord("Resume"):'Reanudar'):(gemEnglish?localWord("Pause"):'Pausar')
  scheduleClose()
 }
 document.addEventListener('visibilitychange',scheduleClose)
 scheduleClose()
 discoveryDialog.onclose=()=>{
  releaseMovie(film)
  discoveryDialog.classList.remove('cinema')
  if(replay){
   clearInterval(checkpointTimer)
   window.removeEventListener('pagehide',rememberReplay)
   if(discoveryDialog.returnValue==='next'&&!more){
    try{
     if(lastPosition&&localStorage.getItem(replayPositionKey)===lastPosition)localStorage.removeItem(replayPositionKey)
    }catch{}
   }else rememberReplay()
   refreshReplayResume()
  }
  $('seekPreview').hidden=true
  $('seekScene').querySelector('svg')?.remove()
  stopDiscoverySound?.()
  if(paused&&stopDiscoverySound)audio.resume().catch(()=>{})
  discoveryDialog.classList.remove('paused')
  document.removeEventListener('visibilitychange',scheduleClose)
  clearTimeout(autoClose)
  if(series&&discoveryDialog.returnValue==='seek'){
   series.index=seek.valueAsNumber-1
   replayDiscovery(series.items[series.index],series)
   seek.focus({preventScroll:true})
  }else if(series?.index>0&&discoveryDialog.returnValue==='previous'){
   series.index--
   replayDiscovery(series.items[series.index],series)
  }else if(more&&discoveryDialog.returnValue==='next'){
   series.index++
   replayDiscovery(series.items[series.index],series)
  }else if(finale&&discoveryDialog.returnValue==='next'&&discoveries.size===collectionKeys.length){
   showVictory(null)
  }else if(!replay)continueDiscoveries()
 }
}
$('discoveryPrev').onclick=()=>discoveryDialog.close('previous')
$('discoveryNext').onclick=()=>discoveryDialog.close('next')
$('discoveryStop').onclick=()=>discoveryDialog.close('stop')
function continueDiscoveries(){
 if(discoveryQueue.length)return showDiscovery(discoveryQueue.shift())
 if(victoryPending){
  victoryPending=false
  return showVictory(finishCascade)
 }
 finishCascade()
}
loadAlbum()
window.addEventListener('storage',e=>{
 if(e.key!==null&&!e.key.startsWith(albumPrefix))return
 loadAlbum()
 refreshDaily()
 if(!$('shop').hidden)renderShop()
})
$('album').onclick=()=>{
 $('guide').classList.add('albumOnly')
 $('guideTitle').textContent=(gemEnglish?localWord("Fusion collection"):'Colección de fusiones')
 $('fusionLab').open=true
 showPanel('guide')
}
function stopDemo(){
 cancelAnimationFrame(demoFrame)
 demoBus?.disconnect()
 demoBus=null
}
function runDemo(index){
 stopDemo()
 demoIndex=(index+demoList.length)%demoList.length
 const {name,tone,types,recipe,info}=demoList[demoIndex]
 demoDialog.style.setProperty('--tone',tone)
 $('fxIndex').textContent=(types.length===3?(gemEnglish?localWord("Super fusion"):'Superfusión'):(gemEnglish?localWord("Fusion"):'Fusión'))+' · '+(demoIndex+1)+' / '+demoList.length
 $('fxName').textContent=name
 $('fxInfo').textContent=info
 $('fxRecipe').textContent=recipe
 $('fxSound').textContent=demoSound?(gemEnglish?localWord("🔊 Mute demo"):'🔊 Silenciar prueba'):(gemEnglish?localWord("🔇 Enable demo sound"):'🔇 Activar sonido de prueba')
 $('fxSound').setAttribute('aria-pressed',String(demoSound))
 // El audio de prueba tiene su propia salida y no modifica las preferencias.
 if(demoSound){
  enableAudio(true)
  if(audio){
   demoBus=audio.createGain()
   demoBus.gain.value=.32
   demoBus.connect(gemSession.destination(audio))
  }else $('fxSound').textContent=(gemEnglish?localWord("Audio unavailable"):'Audio no disponible')
 }
 const c=$('fxBoard').getContext('2d')
 c.setTransform(.6,0,0,.6,0,0)
 const board=Array.from({length:14},(_,y)=>Array.from({length:8},(_,x)=>
  y===8||(y>=4&&x!==(y+4)%8&&x!==(y+6)%8)?(x+2*y)%5:null))
 const blasts=types.map((power,i)=>({x:(types.length===2?[2,5]:[1,3,6])[i],y:8,power}))
 const line=board[8].map((_,x)=>64+x),hits=new Set(line)
 applyPowers(board,blasts,hits)
 const [fusion]=combinePowers([line],blasts,hits,board)
 const base=document.createElement('canvas'),layer=document.createElement('canvas')
 for(const canvas of [base,layer]){canvas.width=480;canvas.height=840;canvas.getContext('2d').scale(.6,.6)}
 const bg=base.getContext('2d'),fg=layer.getContext('2d')
 bg.fillStyle='#0c102b';bg.fillRect(0,0,800,1400)
 board.forEach((row,y)=>row.forEach((k,x)=>{
  const power=y===8&&blasts.find(b=>b.x===x)?.power
  if(power){fg.fillStyle=tone;fg.fillRect(x*100+2,y*100+2,96,96)}
  bg.fillStyle='#ffffff0d'
  bg.fillRect(x*100+2,y*100+2,96,96)
  if(k!=null)drawGem(hits.has(8*y+x)?fg:bg,x*100,y*100,k,power)
 }))
 const start=performance.now()+360,duration=fusion.super?1300:940
 if(demoBus)fusionSound(fusion.key,audio.currentTime+.36,1,demoBus)
 function paint(now){
  const t=Math.max(0,(now-start)/duration)
  c.drawImage(base,0,0,800,1400)
  c.globalAlpha=t>1.3?1:Math.max(0,Math.min(1,(.68-t)*3))
  c.drawImage(layer,0,0,800,1400)
  c.globalAlpha=1
  if(t>0&&t<1)drawFusion(fusion,reducedMotion.matches ? .41 : t,false,c)
  if(t<=1.3)demoFrame=requestAnimationFrame(paint)
 }
 paint(performance.now())
}
$('fxClose').onclick=()=>demoDialog.close()
demoDialog.onclose=stopDemo
$('fxPrev').onclick=()=>runDemo(demoIndex-1)
$('fxNext').onclick=()=>runDemo(demoIndex+1)
$('fxReplay').onclick=()=>runDemo(demoIndex)
$('fxSound').onclick=()=>{demoSound=!demoSound;runDemo(demoIndex)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&demoDialog.open)demoDialog.close()})
function applyPowers(grid,blasts,hits){
 for(const {x,y,power} of blasts){
  grid.forEach((row,j)=>row.forEach((k,i)=>{
   if(k===null||k>=STONE)return
   const affected=power==='color' ? k===grid[y][x]
    : power==='cross' ? i===x||j===y
    : Math.abs(i-x)<=1&&Math.abs(j-y)<=1
   if(affected)hits.add(j*8+i)
  }))
 }
}
function combinePowers(lines,blasts,hits,board=grid){
 if(blasts.length<2)return []
 // Solo pueden fusionarse las especiales activadas por las líneas originales.
 const available=new Map(blasts.map(b=>[b.y*8+b.x,b]))
 const fusions=[]
 // Resolver todos los tríos antes de consumir parejas en líneas cruzadas.
 if(blasts.length>=3)for(const line of lines){
  const ids=line.filter(id=>available.has(id))
  while(ids.length>=3){
   const members=ids.splice(0,3).map(id=>available.get(id))
   for(const b of members)available.delete(b.y*8+b.x)
   const key=superKey(members.map(b=>b.power))
   const [name,tone]=superRules[key]
   fusions.push({key,name,tone,members,super:true})
  }
 }
 if(fusions.length)board.forEach((row,y)=>row.forEach((k,x)=>{
  if(k!=null&&k<STONE)hits.add(y*8+x)
 }))
 for(const line of lines){
  let first=null
  for(const id of line){
   const second=available.get(id)
   if(!second)continue
   if(!first){first=second;continue}
   available.delete(first.y*8+first.x)
   available.delete(id)
   const pair=[first,second]
   first=null
   const key=pair.map(b=>b.power).sort().join('_')
   const [name,tone]=fusionRules[key]
   const zones=[],rows=new Set(),cols=new Set()
   const add=(x,y)=>{
    const k=board[y]?.[x]
    if(k!=null&&k<STONE)hits.add(y*8+x)
   }
   const area=(x,y,r)=>{
    zones.push({x,y,r})
    for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)add(i,j)
   }
   const cross=(x,y)=>{
    if(x>=0&&x<8)cols.add(x)
    if(y>=0&&y<14)rows.add(y)
   }
   if(key==='burst_burst'){
    for(const b of pair)area(b.x,b.y,2)
   }else if(key==='burst_cross'){
    const b=pair.find(b=>b.power==='cross')
    for(let d=-1;d<=1;d++)cross(b.x+d,b.y+d)
   }else if(key==='cross_cross'){
    for(const b of pair)for(let d=-7;d<=7;d++){
     add(b.x+d,b.y+d);add(b.x+d,b.y-d)
    }
   }else{
    const prism=pair.find(b=>b.power==='color')
    const color=board[prism.y][prism.x]
    board.forEach((row,y)=>row.forEach((k,x)=>{
     if(key==='color_color')add(x,y)
     else if(k===color){
      if(key==='burst_color')area(x,y,1)
      else cross(x,y)
     }
    }))
   }
   for(const y of rows)for(let x=0;x<8;x++)add(x,y)
   for(const x of cols)for(let y=0;y<14;y++)add(x,y)
   fusions.push({key,name,tone,members:pair,zones,rows,cols})
  }
 }
 return fusions
}
// Un único reloj para toda la fusión. El lienzo recorta los efectos al tablero.
function drawFusion({key,tone,members:pair,zones,rows,cols},t,light,ctx=boardContext){
 const spark=(x,y,r,c)=>jewelSpark(x,y,r,c,ctx)
 const [a,b]=pair,turn=2*Math.PI
 const x=50*(a.x+b.x+1),y=50*(a.y+b.y+1)
 const phase=(delay,duration)=>Math.min(1,Math.max(0,(t-delay)/duration))
 const expand=p=>1-(1-p)**3
 const px=g=>g.x*100+50,py=g=>g.y*100+50
 const fade=Math.min(1,t*12,(1-t)*3.2)
 ctx.save()
 ctx.globalAlpha=fade
 ctx.lineCap=ctx.lineJoin='round'
 function glow(u,v,r,c){
  if(r<1)return
  const g=ctx.createRadialGradient(u,v,0,u,v,r)
  g.addColorStop(0,'#fffbd9cc');g.addColorStop(.33,c+'99');g.addColorStop(1,c+'00')
  ctx.fillStyle=g;ctx.fillRect(u-r,v-r,r*2,r*2)
 }
 function neon(c,w){
  if(!light){ctx.lineWidth=w*3.4;ctx.strokeStyle=c+'38';ctx.stroke()}
  ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
  ctx.lineWidth=w*.26;ctx.strokeStyle='#fffcec';ctx.stroke()
 }
 function rays(u,v,angle,length){
  const dx=Math.cos(angle)*length,dy=Math.sin(angle)*length
  ctx.moveTo(u-dx,v-dy);ctx.lineTo(u+dx,v+dy)
 }
 function ring(u,v,r,c,w){
  ctx.beginPath();ctx.arc(u,v,r,0,turn);neon(c,w)
 }
 if(pair.length===3){
  const charge=phase(0,.25),p=phase(.25,.75)
  const spectrum=['#ff5984','#ffae35','#ffe85e','#53ffba','#55ddff','#b68aff']
  ctx.translate(400,700)
  if(t<.32)pair.forEach((b,i)=>{
   const u=px(b)-400,v=py(b)-700,a=turn*i/3+charge*2
   const c={burst:'#ff973e',cross:'#5defff',color:'#ff7de9'}[b.power]
   ring(u,v,68-40*charge,c,7)
   ctx.beginPath()
   for(let j=0;j<=16;j++){
    const q=charge*j/16,bend=155*Math.sin(q*Math.PI)
    ctx.lineTo(u*(1-q)+bend*Math.cos(a),v*(1-q)+bend*Math.sin(a))
   }
   neon(c,12)
  })
  glow(0,0,t<.25?125*charge:360*(1-p),tone)
  if(p>0){
   const r=810*expand(p)
   ring(0,0,r,tone,18*(1-p)+2)
   const n=light?12:24
   for(let i=0;i<n;i++){
    ctx.save()
    ctx.rotate(turn*i/n+p*.45)
    const d=r*(.35+.64*((i*17)%23)/22)
    const c=key==='super_color'?spectrum[i%6]:i%2?tone:'#fff4bb'
    if(key==='super_cross'&&i%2===0){
     ctx.beginPath();ctx.moveTo(0,0)
     for(let j=1;j<=12;j++)ctx.lineTo(j*r/12,37*Math.sin(j*47+i+Math.floor(p*14)))
     neon(c,10*(1-p)+2)
    }else if(key==='super_color'&&i%2===0){
     ctx.beginPath();ctx.moveTo(0,0)
     ctx.bezierCurveTo(0,-r*.55,r*.64,-r*.32,r,0);neon(spectrum[(i/2)%6],13*(1-p)+3)
    }else if(key==='super_burst'&&i%3===0){
     fire(d*.7,0,phase(.25+i%5*.055,.49),190)
    }
    ctx.translate(d,0)
    ctx.beginPath();rays(0,0,0,28);rays(0,0,turn/4,11);neon(c,5)
    ctx.restore()
   }
   if(key==='super_mix'){
    const collapse=phase(.25,.35),release=phase(.6,.4)
    const radius=144*Math.sin(Math.PI*collapse)
    ctx.beginPath();ctx.arc(0,0,radius,0,turn);ctx.fillStyle='#190e3d';ctx.fill()
    ring(0,0,radius+810*expand(release),tone,14)
    ctx.rotate(-.38)
    ctx.beginPath();ctx.ellipse(0,0,2.4*radius+1,radius*.42+1,0,0,turn);neon('#cf86ff',9)
    if(release>0){ctx.beginPath();rays(0,0,0,820*expand(release));neon(tone,36*(1-release))}
   }
  }
  ctx.restore()
  return
 }
 function fire(u,v,p,size){
  if(p<=0||p>=1)return
  ctx.save()
  ctx.globalAlpha*=Math.min(1,(1-p)*2.5)
  const r=size*expand(p)
  glow(u,v,r*1.14,'#ff6218')
  ring(u,v,r,'#ff8732',18*(1-p)+3)
  ring(u,v,r*.72,'#ffde60',7)
  const count=light?9:17
  ctx.beginPath()
  for(let i=0;i<count;i++){
   const angle=i*turn/count+.13,dx=Math.cos(angle),dy=Math.sin(angle)
   const d=r*(.88+i%4*.11)
   ctx.moveTo(u+dx*d,v+dy*d)
   ctx.lineTo(u+dx*(d+51*(1-p)),v+dy*(d+51*(1-p)))
  }
  neon('#ffb338',7)
  spark(u,v,94*(1-p))
  ctx.restore()
 }
 // Dos chispas convergen en el punto medio antes de liberar el poder.
 if(t<.32){
  const q=phase(0,.22)
  ctx.beginPath();ctx.moveTo(px(a),py(a));ctx.lineTo(px(b),py(b));neon(tone,6)
  for(const g of pair)spark(px(g)+(x-px(g))*q,py(g)+(y-py(g))*q,38)
  glow(x,y,135*Math.sin(t/.32*Math.PI),tone)
 }
 const p=phase(.12,.77)
 if(key==='burst_burst'){
  fire(px(a),py(a),phase(.12,.7),246)
  fire(px(b),py(b),phase(.3,.69),246)
 }else if(key==='burst_cross'){
  const cross=pair.find(g=>g.power==='cross')
  const u=px(cross),v=py(cross)
  const burst=pair.find(g=>g.power==='burst')
  fire(px(burst),py(burst),phase(.16,.66),146)
  for(let d=-1;d<=1;d++){
   const q=phase(.18+.07*(d+1),.47)
   if(!q)continue
   ctx.beginPath()
   if(rows.has(cross.y+d))rays(u,v+d*100,0,expand(q)*850)
   if(cols.has(cross.x+d))rays(u+d*100,v,Math.PI/2,expand(q)*1450)
   neon(d?'#ff8b38':'#ffdf45',10+34*(1-p))
  }
  spark(u,v,118*Math.sin(p*Math.PI))
 }else if(key==='cross_cross'){
  for(const g of pair){
   const u=px(g),v=py(g),q=phase(g===a ? .075 : .23,.65)
   if(!q)continue
   ctx.beginPath()
   for(let i=0;i<4;i++)rays(u,v,i*turn/8,1500*expand(q))
   neon(g===a?'#37cdff':'#ac8cff',21*(1-q)+4)
   glow(u,v,180*(1-q),'#50bfff')
   ctx.save();ctx.translate(u,v);ctx.rotate(q*turn*(g===a?1:-1))
   ctx.beginPath()
   for(let i=0;i<=16;i++){
    const r=(i%2?34:126)*Math.sin(q*Math.PI)
    ctx.lineTo(Math.cos(i*turn/16)*r,Math.sin(i*turn/16)*r)
   }
   ctx.closePath();neon('#90faff',6);ctx.restore()
  }
 }else if(key==='burst_color'){
  const prism=pair.find(g=>g.power==='color')
  const burst=pair.find(g=>g.power==='burst')
  fire(px(burst),py(burst),phase(.12,.58),146)
  if(!light)glow(px(prism),py(prism),225*Math.sin(p*Math.PI),'#f53da3')
  for(const [i,g] of zones.entries()){
   const q=phase(.16+(i*5%9)*.055,.43)
   if(!q||q===1)continue
   const u=px(g),v=py(g),r=147*expand(q)
   ctx.globalAlpha=fade*(1-q*q)
   ctx.beginPath()
   for(let j=0;j<=36;j++){
    const angle=j*turn/36,d=r*(.8+.2*Math.cos(angle*6))
    ctx.lineTo(u+Math.cos(angle)*d,v+Math.sin(angle)*d)
   }
   ctx.closePath();neon(i%2?'#ff73b7':'#da89ff',7)
   spark(u,v,65*(1-q))
  }
 }else if(key==='color_cross'){
  function bolt(pos,horizontal){
   const q=phase(.08+(pos%4)*.068,.43)
   if(!q)return
   const mid=100*pos+50,size=horizontal?800:1400
   const end=expand(q)*size
   ctx.moveTo(horizontal?0:mid,horizontal?mid:0)
   for(let v=25;v<end;v+=25){
    const wave=mid+Math.sin(v*.41+pos*8+t*24)*18
    ctx.lineTo(horizontal?v:wave,horizontal?wave:v)
   }
   ctx.lineTo(horizontal?end:mid,horizontal?mid:end)
  }
  ctx.beginPath()
  const cross=pair.find(g=>g.power==='cross')
  if(!rows.has(cross.y))bolt(cross.y,true)
  if(!cols.has(cross.x))bolt(cross.x,false)
  for(const row of rows)bolt(row,true)
  for(const col of cols)bolt(col,false)
  neon('#55cfff',6+10*(1-p))
  for(const row of rows)for(const col of cols){
   if((row*3+col)%5===Math.floor(t*8)%5)spark(100*col+50,100*row+50,30)
  }
 }else if(key==='color_color'){
  const spectrum=['#ff487c','#ff9943','#ffe657','#52efad','#38d8ff','#9281ff','#fc85fa']
  const r=1570*p*p
  glow(x,y,260*Math.sin(p*Math.PI),'#c678ff')
  for(const [i,c] of spectrum.entries()){
   const radius=r-i*24
   if(radius<=0)continue
   ctx.lineWidth=21;ctx.strokeStyle=c
   ctx.beginPath();ctx.arc(x,y,radius,0,turn);ctx.stroke()
  }
  const count=light?14:28
  for(let i=0;i<count;i++){
   const angle=i*turn/count+p*1.8,d=(80+(i%5)*72)*expand(p)
   const u=x+d*Math.cos(angle),v=y+d*Math.sin(angle)
   spark(u,v,11+14*Math.sin(Math.PI*p),spectrum[i%7])
  }
 }
 ctx.restore()
}
function lineRewards(lines,board=grid){
 // En los cruces, reservar primero el centro de la línea más larga.
 const used=new Set(),rewards=[]
 for(const line of lines.sort((a,b)=>b.length-a.length)){
  const mid=(line.length-1)/2
  let best=-1
  for(let i=0;i<line.length;i++){
   if(!used.has(line[i])&&Math.abs(i-mid)<Math.abs(best-mid))best=i
  }
  if(best<0)continue
  const id=line[best],x=id%8,y=Math.floor(id/8)
  used.add(id)
  const power=line.length===4?'burst':line.length===5?'cross':'color'
  rewards.push({x,y,kind:board[y][x],power})
 }
 return rewards
}
function resolve(){
 if(!piece)checkpoint('resolve')
 const hits=new Set(),fullRows=[],rewardLines=[],powerLines=[]
 const cracks=[]
 let broken=0
 let match=false
 grid.forEach((row,y)=>{
  if(row.every(k=>k!==null)){
   fullRows.push(y)
   powerLines.push(row.map((_,x)=>y*8+x))
   row.forEach((k,x)=>{
    if(k===STONE)cracks.push([x,y])
    else{
     if(k===CRACKED)broken++
     hits.add(y*8+x)
    }
   })
  }
 })
 grid.forEach((row,y)=>row.forEach((k,x)=>{
  if(k===null||k>=STONE)return
  for(const [a,b] of [[1,0],[0,1],[1,1],[-1,1]]){
   if(grid[y-b]?.[x-a]===k)continue
   const line=[]
   for(let i=x,j=y;grid[j]?.[i]===k;i+=a,j+=b){
    line.push(j*8+i)
   }
   if(line.length>=3){
    match=true
    powerLines.push(line)
    if(line.length>=4)rewardLines.push(line)
    missionProgress('colors')
    if(line.length>=5)missionProgress('longLines')
    if(questRun?.m.key==='palette'){
     questRun.types.add(k)
     questRun.value=questRun.types.size
    }
    for(const id of line)hits.add(id)
   }
  }
 }))
 // Solo cuentan las especiales que ya pertenecían a una línea.
 const blasts=[]
 for(const id of hits){
  const x=id%8,y=Math.floor(id/8),power=specials[y][x]
  if(power&&power!=='ruby')blasts.push({x,y,power})
 }
 applyPowers(grid,blasts,hits)
 const fusions=combinePowers(powerLines,blasts,hits)
 for(const [x,y] of cracks)grid[y][x]=CRACKED
 if(cracks.length||broken)actionSound(broken?'break':'crack')
 if(hits.size){
  const previousLevel=level()
  state='clearing'
  const triples=fusions.filter(f=>f.super).length
  const earned=hits.size*10*++chain+300*triples
  points+=earned
  if(chain>=2)creditCombo()
  recordDay('clear',{rows:fullRows.length,gems:hits.size-broken,powers:blasts.length,combo:chain===2?1:0,points:earned})
  missionProgress('rows',fullRows.length)
  missionProgress('gems',hits.size-broken)
  missionProgress('powers',blasts.length)
  missionProgress('stones',broken)
  missionProgress('combo',chain)
  if(fullRows.length>=2){
   missionProgress('double')
   if(questRun?.m.key==='twins'&&questRun.lastDouble!==questRun.used){
    questRun.lastDouble=questRun.used
    missionProgress('twins')
   }
  }
  if(fullRows.length>=3)missionProgress('triple')
  if(blasts.length>=2){
   missionProgress('fusion')
   if(questRun?.m.key==='pairPowers'&&questRun.lastPair!==questRun.used){
    questRun.lastPair=questRun.used
    missionProgress('pairPowers')
   }
  }
  if(questRun?.m.key==='ritual'){
   for(const {power} of blasts){
    const j=powers.indexOf(power)
    if(questRun.powerCounts[j]<2){
     questRun.powerCounts[j]++
     missionProgress('ritual')
    }
   }
  }
  if(chain===2)missionProgress('cascades')
  if(questRun?.m.key==='sparks'){
   if(chain===2)missionProgress('sparks',2)
   if(fullRows.length>=2&&questRun.lastSpark!==questRun.used){
    questRun.lastSpark=questRun.used
    missionProgress('sparks')
   }
  }
  if(questRun?.m.key==='types'){
   for(const b of blasts)questRun.types.add(b.power)
   questRun.value=questRun.types.size
  }
  if(questRun?.m.key==='burstBest'){
   questRun.removed+=hits.size-broken
   questRun.value=Math.max(questRun.value,questRun.removed)
  }
  if(questRun?.m.key==='ruby')for(const id of hits){
   if(specials[Math.floor(id/8)][id%8]==='ruby')missionProgress('ruby')
  }
  if(level()>previousLevel)announceLevel()
  saveScore()
  draw();$('msg').textContent=(fullRows.length ? (fullRows.length===1?(gemEnglish?localWord("Row!"):'¡Fila!'):fullRows.length+(gemEnglish?localWord(" rows"):' filas'))+'\n':'')+'+'+earned
  if(blasts.length){
   const types=[...new Set(blasts.map(b=>b.power))]
   if(fusions.length){
    discoverFusions(fusions)
    playFusions(fusions)
    const unpaired=blasts.filter(b=>!fusions.some(f=>f.members.includes(b)))
    if(unpaired.length)playPowers([...new Set(unpaired.map(b=>b.power))])
   }else playPowers(types)
   const title=triples?(triples>1?(gemEnglish?localWord("Super fusion ×"):'¡Superfusión ×')+triples+'!':(gemEnglish?localWord("Super fusion!"):'¡Superfusión!')):fusions.length>1?(gemEnglish?'':'¡')+fusions.length+(gemEnglish?localWord(" fusions!"):' fusiones!'):fusions.length?(gemEnglish?'':'¡')+fusions[0].name+'!':
    types.length>1?(gemEnglish?localWord("Combined powers!"):'¡Poderes combinados!'):activationNames[types[0]]
   $('msg').textContent=title+'\n+'+earned
  }else if(chain===1)chime(fullRows.length,match)
   if(!blasts.length&&(cracks.length||broken)){
    $('msg').textContent=(broken?(gemEnglish?localWord("Stone broken!"):'¡Piedra rota!'):(gemEnglish?localWord("Cracked!"):'¡Grieta!'))+'\n+'+earned
   }
  const rewards=lineRewards(rewardLines)
  const gift=rewards.length>1?(gemEnglish?'':'¡')+rewards.length+(gemEnglish?localWord(" specials!"):' especiales!'):rewards.length?
   {burst:(gemEnglish?localWord("Blast gem created!"):'¡Explosiva creada!'),cross:(gemEnglish?localWord("Cross gem created!"):'¡Cruz creada!'),color:(gemEnglish?localWord("Color gem created!"):'¡Gema de color creada!')}[rewards[0].power]:null
  cheer((firstClassic&&points>=30&&points-earned<30&&(gemEnglish?localWord('Goal reached! 30 pts'):'¡Objetivo logrado! 30 pts'))||(triples&&(gemEnglish?'':'¡')+fusions[0].name+'!')||gift||(chain>1?(gemEnglish?localWord("Loot ×"):'¡Botín ×')+chain+'!':blasts.length?(gemEnglish?localWord("That one sparkles!"):'¡Esa brilla más!'):(gemEnglish?localWord("Mine, mine!"):'¡Mías, mías!')))
  celebrate(hits,fullRows,blasts,()=>{
   for(const id of hits){
    const x=id%8,y=Math.floor(id/8)
    grid[y][x]=owners[y][x]=specials[y][x]=null
   }
   // Insertarlas después de resolver todos los impactos de esta ronda.
   for(const {x,y,kind,power} of rewards){
    grid[y][x]=kind
    owners[y][x]=++serial
    specials[y][x]=power
   }
   settleColumns()
  },rewards,fusions,earned);return
 }
 continueDiscoveries()
}
function finishCascade(){
 if(questRun){
  const q=questRun
  if(q.m.key==='points')q.value=points
  if(objectiveMet(q)){endQuest();return}
 }
 // Dejar que el último robo puntúe antes de agotar las piezas.
 if(untilRaid<=0&&!menuPending&&!document.hidden&&stealGem())return
 if(questRun&&questRun.used>=questRun.m.limit){
  state='over';menuPending=false;syncMusic();finalHeist();return
 }
 piece=advanceQueue();holdUsed=false;lockResets=0;state=fits(piece.x,piece.y)?(document.hidden?'paused':'running'):'over'
 if(state==='running')schedule()
 syncMusic()
 draw()
  if(state==='over'){menuPending=false;finalHeist()}
 else if(menuPending){menuPending=false;openMenu()}
}
function settleColumns(){
 // Recorrer de abajo arriba conserva el orden y los poderes de cada columna.
 const falling=[],strips=[]
 let farthest=0
 for(let x=0;x<8;x++){
  let dest=13,strip
  for(let y=13;y>=0;y--){
   if(grid[y][x]===null)continue
   if(dest!==y){
    if(!strip){
     strip={x,top:y,bottom:dest}
     strips.push(strip)
    }
    strip.top=y
    falling.push({x,y,dest})
    farthest=Math.max(farthest,dest-y)
    for(const board of [grid,owners,specials]){
     board[dest][x]=board[y][x]
     board[y][x]=null
    }
   }
   dest--
  }
 }
 if(!farthest||reducedMotion.matches||document.hidden){resolve();return}
 // Guardar el destino antes del primer fotograma evita repetir los puntos al recargar.
 checkpoint('resolve')
 $('msg').textContent=''
 drawBoard()
 const start=performance.now()
 function frame(now){
  const distance=(Math.max(0,now-start)/105)**2
  if(distance>=farthest||reducedMotion.matches){resolve();return}
  // Los destinos y las trayectorias solo atraviesan casillas vacías o en caída.
  for(const {x,top,bottom} of strips){
   const height=(bottom-top+1)*100
   ctx.drawImage(backgroundGrid(),x*100,top*100,100,height,x*100,top*100,100,height)
  }
  for(const {x,y,dest} of falling){
   drawGem(ctx,x*100,Math.min(dest,y+distance)*100,grid[dest][x],specials[dest][x])
  }
  requestAnimationFrame(frame)
 }
 frame(start)
}
function down(manual=false,distance=0){
 if(state!=='running')return
 if(fits(piece.x,piece.y+1)){const from={...piece};piece.y++;if(manual)actionSound('move');draw(from);schedule();return}
 if(manual)return
 releaseControls()
 clearTimeout(timer)
 impact(distance)
 actionSound('lock')
 const id=++serial
 for(const [a,b,k,power] of piece.cells){
  specials[piece.y+b][piece.x+a]=power||null
  grid[piece.y+b][piece.x+a]=k
  owners[piece.y+b][piece.x+a]=id
 }
 lockLights()
 if(questRun){questRun.used++;questRun.removed=0}
 recordDay('drop',{pieces:1})
 companionDirty=true
 piece=null;chain=0;comboDate=dayNumber();comboDrop=serial;untilRaid--;resolve()
}
function toggle(){
 if(skipHeist){skipHeist();return}
 enableAudio()
 if(state==='clearing')return
 if(state==='over')reset()
 if(state==='ready'){firstClassic=takeFirstClassic();coachRun=beginCoaching();runPlayer=activePlayer;gameBinding=!questRun&&startingLevel===1?bindingFor(runPlayer):null}
 if(state!=='running')$('board').focus({preventScroll:true})
 if(state==='running'){clearTimeout(timer);state='paused'}
 else if(pendingStep){
  const phase=pendingStep
  pendingStep=null
  state='clearing'
  if(phase==='compact')settleColumns()
  else resolve()
  return
 }else{state='running';schedule()}
 syncMusic()
 draw()
}
function input(key){
 if(state==='ready')toggle()
 if(state!=='running')return
 if(key===' '){const y=landing(),distance=y-piece.y;piece.y=y;down(false,distance);return}
 if(key==='ArrowDown'){down(true);return}
 if(key==='c'){reserve();return}
 const from={...piece},grounded=!fits(piece.x,piece.y+1)
 if(key==='ArrowUp'||key==='z'||key==='x'){
  const w=Math.max(...piece.cells.map(v=>v[0])),h=Math.max(...piece.cells.map(v=>v[1]))
  const clockwise=key!=='z'
  from.direction=clockwise?1:-1
  const rotated=piece.cells.map(([a,b,...gem])=>clockwise?[h-b,a,...gem]:[b,w-a,...gem])
  // Mantener el centro y probar primero el desplazamiento más corto.
  const shift=Math.floor(w/2)-Math.floor(h/2)
  const x=Math.max(0,Math.min(7-h,piece.x+shift)),y=Math.max(0,Math.min(13-w,piece.y-shift))
  for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[-1,-1],[1,-1],[-2,0],[2,0],[0,-2]]){
   if(lockResets>=8&&y+dy<piece.y&&dy<0)continue
   if(!fits(x+dx,y+dy,rotated))continue
   piece.x=x+dx;piece.y=y+dy;piece.cells=rotated
   actionSound('turn');break
  }
 }else{
  const x=piece.x+(key==='ArrowLeft'?-1:1)
  if(fits(x,piece.y)){piece.x=x;actionSound('move')}
 }
 if(from.x===piece.x&&from.cells===piece.cells)return
 const landed=!fits(piece.x,piece.y+1)
 if(grounded&&lockResets<8){lockResets++;schedule()}
 else if(!grounded&&landed&&lockResets<8)schedule()
 draw(from)
}
$('play').onclick=toggle
function trimBoardCache(){
 if(state==='clearing'||skipHeist)return
 if(clearSnapshot){clearSnapshot.width=0;clearSnapshot=null}
 if($('game').hidden&&ctx.canvas.width&&!pendingStep){
  cancelAnimationFrame(motionFrame);motionFrame=null
  ctx.canvas.width=0
  covered.clear()
 }
 if(boardSurface.width)boardSurface.width=0
 surfaceReady=false
 for(const tile of gemSprites)if(tile)tile.width=0
 gemSprites.length=0
 miniCache.clear()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)trimBoardCache()
})
function showPanel(panel){
 if(panel!=='shop'&&!$('fitting').open&&$('products').childElementCount)$('products').replaceChildren()
 if($('game').hidden)trimBoardCache()
 if(panel==='finish'||panel==='outcome')queueMicrotask(()=>gemSession.end(panel));
 if(vaultRun&&panel!=='vault')endVault()
 if(panel!=='quest')closeChestReplay()
 if(panel==='guide'){updateLegend();refreshReplayResume()}
 document.body.classList.remove('resting')
 if(!$('gallery').hidden&&panel!=='gallery'){
  listening=false
  stopMusic()
  step=gameStep
  showScene(chosenScene())
  $('landscape').replaceChildren()
 }
 for(const name of ['welcome','vault','daily','shop','options','records','finish','guide','gallery','quest','wardrobe','outcome'])$(name).hidden=name!==panel
 syncMapAudio()
 syncPowerAnimation()
 refreshDaily()
 updateBest()
 $('quitQuest').hidden=state!=='paused'
 $('quitQuest').textContent=questRun?(gemEnglish?localWord("Exit mission"):'Salir de la misión'):(gemEnglish?localWord("End game"):'Terminar partida')
 $('difficulty').disabled=state==='paused'
 $('difficulty').querySelector('legend').textContent=state==='paused'?(gemEnglish?localWord("Game difficulty"):'Dificultad de la partida'):(gemEnglish?localWord("Difficulty"):'Dificultad')
 $('start').classList.toggle('resumeGame',state==='paused')
 $('start').textContent=state==='paused'?(questRun?(gemEnglish?localWord("▶ Resume mission "):'▶ Seguir misión ')+(questRun.m.index+1):(gemEnglish?localWord("▶ Continue · "):'▶ Continuar · ')+points+localWord(' pts')):(gemEnglish?localWord("▶ Play"):'▶ Jugar')
 if(questRun?.lit&&state==='paused')$('start').textContent=gemEnglish?localWord('▶ Resume light board'):'▶ Seguir tablero de luces'
 const target=panel==='finish'?$('endTitle'):panel==='guide'?$('guideTitle'):$(panel).querySelector('button:not([hidden]):not(:disabled)')
 target.focus({preventScroll:true})
 window.scrollTo(0,0)
}
let skipHeist=null
function cocoLaugh(){
 if(!volume||muted||effectsOff||document.hidden)return
 const bus=audio.createGain()
 bus.connect(volume)
 const start=audio.currentTime
 for(const [i,pitch] of [560,690,620,740,580,480].entries()){
  const t=start+.12+i*.18
  const voice=audio.createOscillator(),vowel=audio.createBiquadFilter(),gain=audio.createGain()
  voice.type='sawtooth'
  voice.frequency.setValueAtTime(pitch*.72,t)
  voice.frequency.exponentialRampToValueAtTime(pitch,t+.035)
  voice.frequency.exponentialRampToValueAtTime(pitch*.55,t+.147)
  vowel.type='bandpass'
  vowel.frequency.value=1200
  vowel.Q.value=1.5
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.57,t+.026)
  gain.gain.exponentialRampToValueAtTime(.001,t+.16)
  voice.connect(vowel).connect(gain).connect(bus)
  voice.start(t);voice.stop(t+.17)
  note(bus,t,'sine',pitch,.14,.15,pitch*.62)
 }
 ;[784,988,1175,1568].forEach((f,i)=>note(bus,start+1.18+i*.06,'sine',f,.24,.18))
 return bus
}
function finalHeist(){
 if(!questRun&&gamesBridge)record5('classic')
 discardRun()
 clearLevelUp()
 $('msg').textContent=''
 $('game').classList.add('finale')
 $('play').textContent=(gemEnglish?localWord("Skip »"):'Saltar »')
 $('hint').textContent=(gemEnglish?localWord("Coco takes the loot!"):'¡Coco se lleva el botín!')
 const scene=document.createElement('div')
 scene.id='heist'
 scene.innerHTML=`${gemEnglish?"<strong>Ha ha ha!</strong><div class=\"bandit\">\n <svg class=\"sack\" viewBox=\"0 0 160 128\" aria-hidden=\"true\">\n <path fill=\"#c37a36\" stroke=\"#54283a\" stroke-width=\"5\" d=\"M56 34L38 8Q78 20 119 6L103 34C165 78 151 122 81 122S-8 80 56 34Z\"/>\n <path fill=\"#ffca68\" d=\"M52 51Q88 28 110 62T79 113Q11 106 52 51\"/>\n <path fill=\"none\" stroke=\"#693245\" stroke-width=\"10\" stroke-linecap=\"round\" d=\"M51 34H109\"/>\n <path fill=\"#ff4389\" stroke=\"#a72468\" stroke-width=\"3\" d=\"M53 72L64 58H96L107 72L80 99Z\"/>\n <path fill=\"#ffd7f2\" d=\"M66 61H82L72 72H57Z\"/>\n </svg></div>":"<strong>¡Ja, ja, ja!</strong><div class=\"bandit\">\n <svg class=\"sack\" viewBox=\"0 0 160 128\" aria-hidden=\"true\">\n <path fill=\"#c37a36\" stroke=\"#54283a\" stroke-width=\"5\" d=\"M56 34L38 8Q78 20 119 6L103 34C165 78 151 122 81 122S-8 80 56 34Z\"/>\n <path fill=\"#ffca68\" d=\"M52 51Q88 28 110 62T79 113Q11 106 52 51\"/>\n <path fill=\"none\" stroke=\"#693245\" stroke-width=\"10\" stroke-linecap=\"round\" d=\"M51 34H109\"/>\n <path fill=\"#ff4389\" stroke=\"#a72468\" stroke-width=\"3\" d=\"M53 72L64 58H96L107 72L80 99Z\"/>\n <path fill=\"#ffd7f2\" d=\"M66 61H82L72 72H57Z\"/>\n </svg></div>"}`
 const dog=cloneCoco(gameDog)
 dog.classList.remove('happy','hungry')
 dog.removeAttribute('tabindex')
 dog.setAttribute('aria-hidden','true')
 dog.querySelector('.snout').insertAdjacentHTML('afterend',`<g>
 <path d="M155 199Q172 169 191 199M253 196Q276 166 302 196" fill="none" stroke="#fdd29a" stroke-width="9"/>
 <path fill="#33132e" d="M190 230Q225 248 264 224Q250 272 220 270Q200 266 190 230Z"/>
 <path fill="#ff7899" stroke="none" d="M206 258Q222 241 242 259Q220 274 206 258Z"/>
 <ellipse cx="208" cy="219" rx="20" ry="12" fill="#130f14"/>
 </g>`)
 const bandit=scene.querySelector('.bandit')
 bandit.prepend(dog)
 $('effectsLayer').append(scene)
 const movie=$('heistMovie'),film=$('lootFilm')
 const withFilm=!reducedMotion.matches&&!document.hidden&&movie.showModal&&film.canPlayType('video/mp4')
 let sound=withFilm?null:cocoLaugh(),deadline
 if(withFilm)scene.querySelector('strong').textContent=(gemEnglish?localWord("The loot!"):'¡El botín!')
 const sprites=clearSnapshot||document.createElement('canvas')
 clearSnapshot=null
 const gems=[]
 let left=800,top=1400,right=0,bottom=0
 grid.forEach((row,y)=>row.forEach((k,x)=>{
  if(k===null||k>=STONE)return
  left=Math.min(left,x*100);right=Math.max(right,x*100+100)
  top=Math.min(top,y*100);bottom=Math.max(bottom,y*100+100)
  gems.push({x:x*100,y:y*100,delay:260+38*y+18*x})
  grid[y][x]=owners[y][x]=specials[y][x]=null
 }))
 // Preserve the neighbouring texels used by bilinear scaling during flight.
 if(gems.length&&!reducedMotion.matches){
  left=Math.max(0,left-1);top=Math.max(0,top-1)
  const w=Math.min(800,right+1)-left,h=Math.min(1400,bottom+1)-top
  if(sprites.width!==w)sprites.width=w
  if(sprites.height!==h)sprites.height=h
  sprites.getContext('2d',{alpha:false}).drawImage(ctx.canvas,-left,-top)
 }else sprites.width=0
 piece=null
 drawBoard()
 const empty=backgroundGrid();const stones=[];grid.forEach((row,y)=>row.forEach((k,x)=>{if(k!==null)stones.push([x,y,k])}))
 const reduced=reducedMotion.matches,start=performance.now()
 let frameId,announced=false
 let nativeClip=null
 const finish=skipHeist=()=>{
  if(skipHeist!==finish)return
  if(nativeClip){
   nativeClip.onmessage=null
   nativeClip.postMessage('cancel')
   nativeClip=null
  }
  clearTimeout(deadline)
  film.onended=film.onerror=film.onplaying=movie.oncancel=$('skipMovie').onclick=null
  releaseMovie(film)
  $('game').style.visibility=''
  if(movie.open)movie.close()
  cancelAnimationFrame(frameId)
  sprites.width=0
  sound?.disconnect()
  scene.remove()
  $('game').classList.remove('finale')
  skipHeist=null
  showFinish()
 }
 function frame(now){
  const elapsed=Math.max(0,now-start)*(withFilm?1.9:1)
  if(withFilm&&elapsed>=1640){
   sprites.width=0
   scene.remove()
   film.onended=film.onerror=movie.oncancel=$('skipMovie').onclick=finish
   film.onplaying=()=>{film.onplaying=null;sound=cocoLaugh()}
   deadline=setTimeout(finish,8000)
   nativeClip=window.GemitasHeist
   if(nativeClip)$('game').style.visibility='hidden'
   ctx.canvas.width=0
   boardSurface.width=0;surfaceReady=false
   for(const tile of gemSprites)if(tile)tile.width=0
   gemSprites.length=0
   miniCache.clear()
   if(clearSnapshot){clearSnapshot.width=0;clearSnapshot=null}
   const webClip=()=>{
    nativeClip=null
    $('game').style.visibility=''
    prepareMovie(film)
    movie.showModal()
    film.currentTime=0
    film.play().catch(finish)
   }
   if(!nativeClip)webClip()
   else{
    nativeClip.onmessage=({data})=>{
     if(skipHeist!==finish)return
     nativeClip.onmessage=null
     nativeClip=null
     if(data==='fallback'){
      clearTimeout(deadline)
      deadline=setTimeout(finish,8000)
      webClip()
     }else finish()
    }
    try{nativeClip.postMessage((gemEnglish?'en':'es')+(muted||effectsOff||gemSession.blocked?'':'-sound'))}catch{webClip()}
   }
   return
  }
  if(elapsed>=(reduced?1250:2200)){skipHeist();return}
  if(!reduced){
   ctx.drawImage(empty,0,0)
   for(const [x,y,k] of stones)drawGem(ctx,x*100,y*100,k,specials[y][x])
   for(const {x,y,delay} of gems){
    const t=Math.max(0,(elapsed-delay)/710)
    if(t>=1)continue
    const p=t*t,size=100-85*p
    const dx=(x+50)*(1-p)+400*p+Math.sin(Math.PI*t)*(x<400?-50:50)
    const dy=(y+50)*(1-p)+800*p-135*Math.sin(Math.PI*t)
    ctx.drawImage(sprites,x-left,y-top,100,100,dx-size/2,dy-size/2,size,size)
   }
   const exit=Math.max(0,(elapsed-1730)/470)
   bandit.style.transform='translate('+100*exit*exit+'%,'+(-12*Math.sin(exit*Math.PI))+'%) rotate('+exit*22+'deg)'
  }
  if(!withFilm&&elapsed>1130&&!announced){announced=true;scene.querySelector('strong').textContent=(gemEnglish?localWord("All mine!"):'¡Todas para mí!')}
  frameId=requestAnimationFrame(frame)
 }
 frameId=requestAnimationFrame(frame)
}
function showFinish(){
 if(questRun){endQuest();return}
 classicOptions()
 $('game').hidden=true
 $('home').hidden=false
 $('finalPoints').textContent=points.toLocaleString(uiLanguage)+localWord(' pts')
 $('player').value=getPlayer(runPlayer)?.name||''
 record5('classic')
 $('saved').textContent=(gemEnglish?localWord("Leave blank to play as Anonymous."):'Sin nombre aparecerás como Anónimo.')
 showPanel('finish')
}
function saveResult(){
 const name=$('player').value.trim()||(gemEnglish?localWord("Anonymous"):'Anónimo')
 const stored=saveScore(name,true)
 $('saved').textContent=stored?(gemEnglish?localWord("✓ Saved as "):'✓ Guardado como ')+name:(gemEnglish?localWord("Saved for this session only."):'Guardado solo durante esta sesión.')
}
$('finish').onsubmit=e=>{e.preventDefault();saveResult()}
$('player').oninput=()=>{$('saved').textContent=(gemEnglish?localWord("Your name will be saved when you leave."):'El nombre se guardará al salir.')}
$('replay').onclick=()=>{
  saveResult()
  if(!window.GemitasHeist||reducedMotion.matches){reset(startingLevel);$('start').click();return}
  const panel=$('finish')
  if(panel.inert)return
  panel.inert=true
  panel.style.visibility='hidden'
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   panel.inert=false
   panel.style.visibility=''
   if(!$('home').hidden&&!panel.hidden){
    reset(startingLevel);$('start').click()
   }
  }))
 }
$('returnHome').onclick=()=>{saveResult();showPanel('welcome')}
function openMenu(){
 if(skipHeist){skipHeist();return}
 if(state==='clearing'){menuPending=true;return}
 if(state==='running')toggle()
 $('game').hidden=true
 $('home').hidden=false
 showPanel('welcome')
}
let menuPending=false
$('menuButton').onclick=openMenu
$('start').onclick=()=>{
 if(questRun)selectedQuest=questRun.m.index
 $('home').hidden=true
 $('game').hidden=false
 syncMapAudio()
 toggle()
 window.scrollTo(0,0)
}
function soundLabels(){
 $('options').querySelector('h2').textContent=gemEnglish?localWord('Sound & effects'):'Sonido y efectos'
 comboSettings()
 for(const [id,title,on] of [['master',(gemEnglish?localWord("Game sound"):'Sonido general'),!muted],['track',(gemEnglish?localWord("Music"):'Música'),!musicOff],['effects',(gemEnglish?localWord("Effects"):'Efectos'),!effectsOff]]){
  const status=document.createElement('span')
  status.textContent=on?(gemEnglish?localWord("Yes"):'Sí'):'No'
  $(id).replaceChildren(title,status)
  $(id).setAttribute('aria-pressed',String(on))
 }
}
$('settings').onclick=()=>{soundLabels();showPanel('options')}
$('help').onclick=()=>{
 $('guide').classList.remove('albumOnly')
 $('guideTitle').textContent=(gemEnglish?localWord("How to play"):'Cómo jugar')
 showPanel('guide')
}
function updateListen(){
 $('listen').textContent=listening?(gemEnglish?localWord("Ⅱ Pause music"):'Ⅱ Pausar música'):(gemEnglish?localWord("▶ Play music"):'▶ Escuchar música')
}
function selectTrack(index){
 previewIndex=index
 $('playLevel').textContent=(gemEnglish?localWord("▶ Start at level "):'▶ Jugar desde el nivel ')+(index+1)
 const id=themes[index].scene
 showScene(id)
 const image=copyScene($(id))
 image.removeAttribute('id')
 image.setAttribute('class','living')
 image.querySelectorAll('defs').forEach(node=>node.remove())
 image.setAttribute('width',960)
 image.setAttribute('height',540)
 $('landscape').style.backgroundImage=getComputedStyle(id==='sky'?document.body:$(id)).backgroundImage
 $('landscape').replaceChildren(image)
 $('trackName').textContent=(gemEnglish?localWord("Level "):'Nivel ')+(index+1)+' · '+names[index]
 Array.from($('levelList').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
 stopMusic()
 step=0
 syncMusic()
 updateListen()
}
$('playLevel').onclick=async()=>{
 const selected=previewIndex+1
 const mode=galleryMode.querySelector('input:checked').value
 if(selected>highestLevel[mode])return
 if(state==='paused'&&!await gemConfirm((gemEnglish?localWord("End the paused game and start at level "):'¿Terminar la partida en pausa y empezar desde el nivel ')+selected+(gemEnglish?localWord(" with zero points?"):' con cero puntos?')))return
 questRun=null
 setDifficulty(mode)
 showPanel('welcome')
 reset(selected)
 $('start').click()
}
$('levels').onclick=()=>{
 gameStep=step
 checkMode(galleryMode,difficulty)
 renderLevels()
 showPanel('gallery')
 $('levelList').children[previewIndex].focus({preventScroll:true})
}
function renderLevels(preserve=false){
 const selectedMode=galleryMode.querySelector('input:checked')
 const count=Math.min(themes.length,highestLevel[selectedMode.value])
 const modeName=selectedMode.parentElement.textContent
 $('unlocked').textContent=modeName+' · '+count+(gemEnglish?localWord(" of "):' de ')+themes.length+(gemEnglish?localWord(" unlocked"):' desbloqueados')
 $('unlockInfo').textContent=count===themes.length?(gemEnglish?localWord("All scenes unlocked!"):'¡Has desbloqueado todos los escenarios!'):(gemEnglish?localWord("Earn "):'Consigue ')+levelSize+(gemEnglish?localWord(" points from level "):' puntos desde el nivel ')+count+(gemEnglish?localWord(" to unlock level "):' para desbloquear el nivel ')+(count+1)+'.'
 if(localPages[uiLanguage]&&count<themes.length)$('unlockInfo').textContent=localWord('Level goal').replace('{n}',levelSize).replace('{a}',count).replace('{b}',count+1)
 const list=$('levelList')
 if(preserve&&list.querySelectorAll('button:enabled').length===count)return
 const focusIndex=Array.from(list.children).indexOf(document.activeElement)
 list.replaceChildren()
 names.forEach((name,i)=>{
  const btn=document.createElement('button')
  btn.disabled=i>=count
  btn.textContent=(btn.disabled?'🔒':'')+(i+1)
  btn.title=btn.disabled?(gemEnglish?localWord("Complete level "):'Completa el nivel ')+i:name
  btn.setAttribute('aria-label',(gemEnglish?localWord("Level "):'Nivel ')+(i+1)+', '+btn.title)
  btn.onclick=()=>selectTrack(i)
  $('levelList').append(btn)
 })
 if(preserve){
  Array.from(list.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===previewIndex)))
  list.children[focusIndex]?.focus({preventScroll:true})
 }else selectTrack(count-1)
}
$('listen').onclick=()=>{
 if(!listening){
  enableAudio(true)
  if(!volume){$('listen').textContent=(gemEnglish?localWord("Audio unavailable"):'Audio no disponible');return}
 }
 listening=!listening
 syncMusic()
 updateListen()
}
const guideIcons=document.querySelectorAll('#guide canvas[data-power]')
const guidePowers=guideIcons[0].closest('details')
guidePowers.addEventListener('toggle',syncPowerAnimation)
for(const icon of document.querySelectorAll('#guide canvas[data-rock]')){
 drawStone(icon.getContext('2d'),0,0,icon.dataset.rock==='cracked')
}
function drawGuideIcons(){
 guideIcons.forEach((icon,i)=>{
  const c=icon.getContext('2d')
  c.clearRect(0,0,100,100)
  drawGem(c,0,0,[1,0,3][i],icon.dataset.power)
 })
}
let powerFrame,lastPowerPaint=0
function syncPowerAnimation(){
 cancelAnimationFrame(powerFrame)
 powerFrame=null
 const guideOpen=!$('home').hidden&&!$('guide').hidden&&guidePowers.open
 if(guideOpen)drawGuideIcons()
 if(document.hidden||reducedMotion.matches)return
 const cells=[]
 const animatedPreviews=[]
 if(!guideOpen){
  if(state!=='running'||$('game').hidden)return
  specials.forEach((row,y)=>row.forEach((power,x)=>{
   if(power)cells.push([x,y,grid[y][x],power])
  }))
  for(const [a,b,k,power] of piece.cells){
   if(power)cells.push([piece.x+a,piece.y+b,k,power])
  }
  const ids=['next','second','third','heldPiece']
  ;[...queue,held].forEach((p,i)=>{
   if(p?.cells.some(cell=>cell[3]))animatedPreviews.push([ids[i],p])
  })
  if(!cells.length&&!animatedPreviews.length)return
 }
 // Redibuja únicamente las casillas especiales entre movimientos.
 function frame(now){
  if(document.hidden||(!guideOpen&&($('game').hidden||state!=='running'))){powerFrame=null;return}
  if(now-lastPowerPaint>=32){
   lastPowerPaint=now
   if(guideOpen)drawGuideIcons()
   for(const [id,p] of animatedPreviews)drawMini(id,p,true)
   if(!motionFrame)for(const [x,y,k,power] of cells){
    drawTile(x,y)
    drawGem(ctx,x*100,y*100,k,power)
   }
  }
  powerFrame=requestAnimationFrame(frame)
 }
 powerFrame=requestAnimationFrame(frame)
}
reducedMotion.addEventListener('change',syncPowerAnimation)
reducedMotion.addEventListener('change',refreshReplayResume)
document.addEventListener('visibilitychange',syncPowerAnimation)
$('master').onclick=()=>{$('sound').click();soundLabels()}
$('track').onclick=()=>{$('music').click();soundLabels()}
$('effects').onclick=()=>{
 effectsOff=!effectsOff
 try{localStorage.gemitaEffectsOff=effectsOff?'1':'0'}catch{}
 soundLabels()
 syncMapAudio()
 if(!effectsOff){enableAudio();actionSound('turn')}
}
function renderRanking(){
 const {scores,lastResult}=rankings[$('rankMode').value]
 const list=$('ranking')
 $('lastResult').hidden=!lastResult||scores.some(s=>s.id===lastResult.id)
 if(!$('lastResult').hidden)$('lastResult').textContent=(gemEnglish?localWord("Last game · "):'Última partida · ')+lastResult.name+' · '+lastResult.points+localWord(' pts')
 list.replaceChildren()
 if(!scores.length){
  const empty=document.createElement('li')
  empty.className='emptyScores'
  empty.textContent=(gemEnglish?localWord("No scores yet. Save your score after a game."):'Aún no hay puntuaciones. Guarda tu resultado al terminar una partida.')
  list.append(empty)
 }
 scores.slice(0,5).forEach(({points,name},i)=>{
  const li=document.createElement('li'),value=document.createElement('b')
  const player=document.createElement('span')
  const place=document.createElement('strong')
  place.textContent=i+1
  player.textContent=name||(gemEnglish?localWord("Anonymous"):'Anónimo')
  value.textContent=points.toLocaleString(uiLanguage)+localWord(' pts')
  li.append(place,player,value);list.append(li)
 })
}
$('rankMode').onchange=renderRanking
$('scores').onclick=()=>{
 clubLabels()
 $('rankMode').value=difficulty
 renderRanking()
 showPanel('records')
 $('rankMode').focus({preventScroll:true})
}
const menuOrigins={vault:'vaultButton',options:'settings',quest:'adventure',shop:'shopButton',daily:'dailyButton',records:'scores',guide:'help',gallery:'levels'}
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{
 const origin=menuOrigins[b.closest('.card').id]
 showPanel('welcome')
 if(origin)($(origin).closest('#preferences')?$('preferencesButton'):$(origin)).focus({preventScroll:true})
})
// Una pulsación pertenece a una sola pieza, incluso si se mantiene al tocar fondo.
let press=null,drag=null
function releaseControls(){
 if(press){
  clearTimeout(press.timer)
  press.button.classList.remove('pressing')
  press=null
 }
 drag=null
}
function endPress(e){
 if(press?.id===e.pointerId)releaseControls()
}
for(const button of document.querySelectorAll('nav button')){
 const key=button.dataset.key
 button.setAttribute('aria-keyshortcuts',key===' '?'Space':key)
 button.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||state!=='running')return
  releaseControls()
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  const current=press={id:e.pointerId,button,piece}
  button.classList.add('pressing')
  input(key)
  if(!['ArrowLeft','ArrowRight','ArrowDown'].includes(key)||press!==current)return
  function again(){
   if(press!==current)return
   if(state!=='running'||piece!==current.piece||!fits(piece.x,piece.y+1)&&key==='ArrowDown'){
    releaseControls()
    return
   }
   input(key)
   current.timer=setTimeout(again,key==='ArrowDown'?62:92)
  }
  current.timer=setTimeout(again,key==='ArrowDown'?180:245)
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=endPress
 button.onpointermove=e=>{
  if(press?.id!==e.pointerId)return
  const b=button.getBoundingClientRect()
  if(e.clientX<b.left-10||e.clientX>b.right+10||e.clientY<b.top-10||e.clientY>b.bottom+10)releaseControls()
 }
 // El clic de teclado o lector de pantalla no genera pointerdown.
 button.onclick=e=>{if(e.detail===0)input(key)}
 button.oncontextmenu=e=>e.preventDefault()
}
const surface=$('board')
surface.onpointerdown=e=>{
 if(state!=='running'||e.pointerType==='mouse'||!e.isPrimary||e.button!==0)return
 releaseControls()
 surface.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,piece,x:e.clientX,y:e.clientY,step:Math.max(16,surface.getBoundingClientRect().width/8),tap:true,time:performance.now()}
}
function slide(e){
 const d=drag
 if(!d||d.id!==e.pointerId||state!=='running'||d.piece!==piece)return
 const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(Math.hypot(dx,dy)>8)d.tap=false
 const threshold=d.step*.65
 if(Math.abs(dx)>=threshold&&Math.abs(dx)>=Math.abs(dy)){
  const direction=Math.sign(dx)
  const count=Math.min(8,Math.max(1,Math.round(Math.abs(dx)/d.step)))
  for(let n=0;n<count;n++)input(direction<0?'ArrowLeft':'ArrowRight')
  d.x+=count*d.step*direction
  d.y=e.clientY
 }else if(Math.abs(dy)>=threshold){
  const count=Math.min(14,Math.max(1,Math.round(Math.abs(dy)/d.step)))
  if(dy>0)for(let n=0;n<count&&fits(piece.x,piece.y+1);n++)input('ArrowDown')
  d.y+=count*d.step*Math.sign(dy)
  d.x=e.clientX
 }
}
surface.onpointermove=slide
surface.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 slide(e)
 const d=drag
 drag=null
 if(d.tap&&performance.now()-d.time<400&&d.piece===piece&&state==='running')input('ArrowUp')
}
surface.onpointercancel=surface.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
surface.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',releaseControls)
window.addEventListener('resize',releaseControls)
function catchFromControl(){
 if(!$('home').hidden||!$('game').classList.contains('canCatch'))return
 $('cocoRaid')?.click()
}
$('catchCoco').onpointerdown=e=>{
 if(e.button===0){e.preventDefault();catchFromControl()}
}
$('catchCoco').onclick=e=>{if(e.detail===0)catchFromControl()}

document.addEventListener('keydown',e=>{
 if(e.key===' '&&e.repeat&&$('heistMovie').open){e.preventDefault();return}
 if(document.querySelector('dialog[open]'))return
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(!$('home').hidden){
  if(e.key==='Escape'){
    if(vaultRun)endVault()
   else if(chestReplay.classList.contains('playing'))closeChestReplay()
   else if(!$('finish').hidden)$('returnHome').click()
   else if(!$('wardrobe').hidden)showMap()
   else showPanel('welcome')
  }
  return
 }
 if(e.key==='Escape'){openMenu();return}
 if(e.key===' '&&e.target.closest?.('button,[role=button]'))return
 if(e.key.toLowerCase()==='p'){if(!e.repeat)toggle();return}
 const key=e.key.length===1?e.key.toLowerCase():e.key
 if(key==='f'&&$('game').classList.contains('canCatch')){
  e.preventDefault()
  if(!e.repeat)catchFromControl()
  return
 }
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','c','z','x'].includes(key)){
  e.preventDefault()
  if(state==='running'&&document.activeElement!==surface)surface.focus({preventScroll:true})
  if(!e.repeat||['ArrowLeft','ArrowRight','ArrowDown'].includes(key))input(key)
 }
})
// Cada pestaña conserva su propia partida. Durante una animación se guarda
// el paso lógico que falta, nunca el tablero a medio borrar.
const sessionKey='gemita.run.v1:'+location.pathname
let pendingStep=null
// The Android process can be killed without pagehide. Persist synchronously.
// A tab keeps its own last commit; only a matching revision can replace the disk slot.
const previousRunKey=sessionKey+'.previous', tabRunKey=sessionKey+'.tab'
let diskRevision=null, tabRevision=null, savingBlocked=false, restoringRun=false
// Reserve the shared slot for the lifetime of the first page. Other tabs can
// still play with their own mirror. Older WebViews use revision checks.
let secondaryRun=false
if(navigator.locks?.request){
 navigator.locks.request(sessionKey,{ifAvailable:true},lock=>{
  secondaryRun=!lock
  if(lock)return new Promise(release=>window.addEventListener('pagehide',()=>{secondaryRun=true;release()},{once:true}))
 }).catch(()=>{})
}
function runNotice(es,en){
 $('saveNotice').textContent=gemEnglish?localWord(en):es
 $('saveNotice').hidden=false
}
function readTabRun(){
 try{return sessionStorage.getItem(tabRunKey)}catch{return null}
}
function mirrorRun(raw){
 try{
  if(raw===null)sessionStorage.removeItem(tabRunKey)
  else sessionStorage.setItem(tabRunKey,raw)
  return true
 }catch{return false}
}
function discardRun(){
 pendingStep=null
 if(restoringRun||savingBlocked)return
 try{
  if(!secondaryRun&&tabRevision!==null&&localStorage.getItem(sessionKey)===tabRevision){
   // Remove the fallback first. A completed attempt must not be resurrected.
   localStorage.removeItem(previousRunKey)
   localStorage.removeItem(sessionKey)
   diskRevision=null
  }
  mirrorRun(null)
  tabRevision=null
 }catch{progressWarning()}
}
function checkpoint(phase){
 if(restoringRun)return
 if(savingBlocked){progressWarning();return}
 try{
  const raw=runSnapshot(phase)
  if(raw===tabRevision)return
  const current=localStorage.getItem(sessionKey)
  decodeRun(raw)
  if(secondaryRun||(current!==null&&current!==diskRevision)){
   // Another activity committed first. Don't replace its recovery point.
   if(!mirrorRun(raw))throw Error('tab storage')
   tabRevision=raw
   runNotice('Otra sesión está activa. Este intento solo se guarda en esta pestaña.','Another session is active. This run is saved only in this tab.')
   return
  }
  if(current!==null&&current===tabRevision){
   localStorage.setItem(previousRunKey,current)
  }else if(current===null||current===diskRevision){
   localStorage.setItem(previousRunKey,raw)
  }
  localStorage.setItem(sessionKey,raw)
  if(localStorage.getItem(sessionKey)!==raw)throw Error('concurrent write')
  diskRevision=tabRevision=raw
  if(!mirrorRun(raw)&&readTabRun()!==null)progressWarning()
 }catch{progressWarning()}
}
function restoreRun(){
 restoringRun=true
 try{
  const disk=localStorage.getItem(sessionKey)
  const tab=readTabRun()
  const previous=localStorage.getItem(previousRunKey)
  diskRevision=disk
  const candidates=[...new Set([tab,disk,previous].filter(x=>x!==null))]
  if(!candidates.length)return
  let valid=null,damaged=false
  for(const raw of candidates){
   try{
    const parsed=JSON.parse(raw)
    if(parsed?.format!=null&&parsed.format!==2){
     savingBlocked=true
     runNotice('Partida de otra versión protegida. Actualiza el juego para continuar.','Save from another version protected. Update the game to continue.')
     return
    }
    const value=decodeRun(recoveredSession(raw))
    if(!valid)valid={raw,value}
   }catch{
    if(raw===disk){
     damaged=true
     // Preserve the exact bytes before replacing an unreadable primary.
     const key=sessionKey+'.damaged'
     if(localStorage.getItem(key)===null)localStorage.setItem(key,raw)
     if(localStorage.getItem(key)!==raw)savingBlocked=true
    }
   }
  }
  if(!valid){
   if(savingBlocked)throw Error('invalid checkpoint')
   mirrorRun(null)
   runNotice('No se pudo recuperar el intento. Se conserva el original dañado.','Could not restore this run. The damaged original was preserved.')
   return
  }
  if(damaged&&!secondaryRun&&!savingBlocked&&localStorage.getItem(sessionKey)===disk){
   localStorage.setItem(sessionKey,valid.raw)
   diskRevision=valid.raw
  }
  tabRevision=valid.raw
  if(valid.raw!==diskRevision)diskRevision=null
  applyRun(valid.value)
  mirrorRun(valid.raw)
  if(damaged)runNotice('Se ha recuperado una copia de la partida.','A backup of your game was restored.')
  if(savingBlocked)progressWarning()
 }catch{
  savingBlocked=true
  questRun=null
  reset()
  runNotice('No se pudo leer la partida. Se conserva el original. Evita iniciar otra partida.','Could not read the save. The original is protected. Avoid starting another run.')
  $('progressWarning').hidden=false
 }finally{restoringRun=false}
}

function runSnapshot(phase='fall'){
 const mission=questRun&&{...questRun,m:questRun.m.index,types:[...questRun.types]}
 return JSON.stringify({
   format:2,phase,mission,firstClassic,coachRun,gameBinding,runPlayer,comboDate,comboDrop,runId,difficulty,startingLevel,points,grid,owners,specials,serial,
   piece,queue,held,holdUsed,lockResets,bag,untilSpecial,untilStone,untilRaid,chain,piecesSeen
  })
}
function decodeRun(raw){
  const s=JSON.parse(raw),q=s.mission
  const board=(b,valid)=>Array.isArray(b)&&b.length===14&&b.every(row=>Array.isArray(row)&&row.length===8&&row.every(valid))
  const natural=x=>Number.isSafeInteger(x)&&x>=0
  const gem=k=>natural(k)&&k<=CRACKED
  const cells=c=>Array.isArray(c)&&c.length>=3&&c.length<=4&&c.every(v=>Array.isArray(v)&&natural(v[0])&&natural(v[1])&&gem(v[2])&&(v[3]==null||powers.includes(v[3])))
  const valid=p=>p&&natural(p.x)&&natural(p.y)&&natural(p.startX)&&cells(p.cells)&&cells(p.original)
  if(!['fall','resolve','compact'].includes(s.phase)||!Object.hasOwn(fallIntervals,s.difficulty)||
     typeof s.runId!=='string'||!natural(s.startingLevel)||!s.startingLevel||
     ![s.points,s.serial,s.chain,s.lockResets,s.piecesSeen].every(natural)||
     ![s.untilRaid,s.untilStone,s.untilSpecial].every(Number.isSafeInteger)||
     !board(s.grid,k=>k===null||gem(k))||!board(s.owners,k=>k===null||natural(k))||
     !board(s.specials,k=>k===null||k==='ruby'||powers.includes(k))||
     !Array.isArray(s.queue)||s.queue.length!==3||!s.queue.every(valid)||
     (s.held!==null&&!valid(s.held))||typeof s.holdUsed!=='boolean'||
     !Array.isArray(s.bag)||!s.bag.every(k=>Object.hasOwn(shapes,k))||
     (s.phase==='fall'?(!valid(s.piece)||!s.piece.cells.every(([x,y])=>s.grid[s.piece.y+y]?.[s.piece.x+x]===null)):s.piece!==null)||
     (q!==null&&(!natural(q.m)||!missions[q.m]||!natural(q.used)||!natural(q.value)||
      !Array.isArray(q.types)||!Array.isArray(q.powerCounts)||q.powerCounts.length!==3||
      !q.powerCounts.every(natural)||!natural(q.removed)||!natural(q.powerIndex)||q.m+1!==s.startingLevel)))throw Error((gemEnglish?localWord("Incomplete game"):'Partida incompleta'))
  return s
}
function applyRun(s){
  const q=s.mission
  ;({runId,difficulty,startingLevel,points,grid,owners,specials,serial,piece,queue,held,
     holdUsed,lockResets,bag,untilSpecial,untilStone,untilRaid,chain,piecesSeen}=s)
  firstClassic=!q&&s.firstClassic===true;coachRun=!q&&s.coachRun===true;gameBinding=s.gameBinding||null;runPlayer=getPlayer(s.runPlayer)?.id||''
  comboDrop=Number.isSafeInteger(s.comboDrop)?s.comboDrop:s.serial
  comboDate=Number.isSafeInteger(s.comboDate)?s.comboDate:0
  next=queue[0]
  lastNext=next
  questRun=q&&{...q,m:missions[q.m],types:new Set(q.types)}
  // Respetar los objetivos y estrellas de los intentos guardados antes del ajuste.
  if(q&&q.balance!==2){
   const [target,limit,two,three]=originalGoals[q.m]
   const key=q.m===7?'combo':[16,27].includes(q.m)?'cascades':questRun.m.key
   const label=key==='combo'?'Combo':key==='cascades'?'Combos':questRun.m.label
   questRun.m={...questRun.m,key,label,target,limit,two,three,minScore:0,goal:(gemEnglish?localWord("Previous goal · "):'Objetivo del intento anterior · ')+label+' '+target}
  }
  if(q?.lit){
   questRun.m=lightMission(q.m)
   const targets=lightPlans[islandOf(q.m)].targets
   questRun.lit=targets.filter(id=>Array.isArray(q.lit)&&q.lit.includes(id))
   questRun.value=questRun.lit.length
  }
  selectedQuest=q?.m??0
  pendingStep=s.phase==='fall'?null:s.phase
  state='paused'
  checkMode($('difficulty'),difficulty)
  changeTheme()
  draw()
  showPanel('welcome')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='running')toggle();syncMusic()})
reset()
// The original portal edition kept an unversioned checkpoint in this tab.
;(()=>{
 try{
  const raw=sessionStorage.getItem(sessionKey)
  if(!raw||readTabRun()!==null||localStorage.getItem(sessionKey)!==null||localStorage.getItem(previousRunKey)!==null)return
  const old=decodeRun(raw)
  if(old.format!=null)return
  if(!mirrorRun(raw)||readTabRun()!==raw)throw Error('mirror')
  sessionStorage.setItem(sessionKey+'.legacy',raw)
  if(sessionStorage.getItem(sessionKey+'.legacy')===raw)sessionStorage.removeItem(sessionKey)
 }catch{progressWarning()}
})()

restoreRun()
refreshDaily()
const crown=$('crown').getContext('2d')
;[4,1,0,2,3].forEach((color,i)=>{
 crown.save()
 crown.translate(60+105*i,70+14*Math.abs(i-2)**2)
 crown.rotate((i-2)*.21)
 const size=i===2?1.46:1
 crown.scale(size,size)
 gem(crown,-50,-50,color)
 crown.restore()
})
updateBest()



;{
const hello=$('helloCoco'),introFilm=$('introFilm'),logo=$('brand').querySelector('h1')
let introTimer,introRun=0
function endIntro(){
 ++introRun
 introFilm.onplaying=introFilm.onended=introFilm.onerror=null
 introFilm.classList.remove('hasFrame')
 clearTimeout(introTimer)
 releaseMovie(introFilm)
 if(hello.open)hello.close()
}
function runIntro(){
 if(hello.open||$('welcome').hidden||$('home').hidden)return
 if(!hello.querySelector('canvas')){
  for(const [x,y,k] of [[10,18,1],[19,49,0],[7,74,3],[84,12,4],[91,41,2],[79,71,1]]){
   const el=document.createElement('canvas')
   el.width=el.height=100
   el.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+k*.35+'s'
   el.setAttribute('aria-hidden','true')
   paintSkin(el.getContext('2d'),0,0,k,'classic')
   hello.prepend(el)
  }
 }
 const token=++introRun
 hello.showModal()
 const current=()=>token===introRun&&hello.open
 const finish=()=>{if(current())endIntro()}
 const visible=()=>{
  if(!current())return
  introFilm.classList.add('hasFrame')
  try{sessionStorage.setItem('gemita.hello.v1','1')}catch{}
 }
 introFilm.onended=finish
 introFilm.onerror=finish
 introFilm.onplaying=()=>{
  if(!current())return
  if(introFilm.requestVideoFrameCallback)introFilm.requestVideoFrameCallback(visible)
  else requestAnimationFrame(()=>{if(introFilm.readyState>=2)visible()})
 }
 prepareMovie(introFilm)
 introFilm.muted=true
 introFilm.currentTime=0
 introTimer=setTimeout(finish,8500)
 try{introFilm.play().catch(finish)}catch{finish()}
}
$('enterGemita').onclick=endIntro
hello.oncancel=endIntro
document.addEventListener('visibilitychange',()=>{if(document.hidden&&hello.open)endIntro()})
logo.tabIndex=0
logo.title=gemEnglish?localWord('Replay Coco’s welcome'):'Repetir bienvenida de Coco'
logo.setAttribute('role','button')
logo.setAttribute('aria-label',logo.title)
logo.onclick=runIntro
logo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();runIntro()}}
if(state!=='paused'&&!reducedMotion.matches&&!document.hidden){
 let seen=false
 try{seen=sessionStorage.getItem('gemita.hello.v1')==='1'}catch{}
 if(!seen){
  runIntro()
 }
}

}
;{
const prefs=$('preferences'),gear=$('preferencesButton'),picker=$('gemLang'),choices=$('languageChoices')
const labels=[[["missions","0","name"],"El primer rastro","The first trail"],[["missions","0","goal"],"Completa 2 filas de cualquier color.","Complete 2 rows of any color."],[["missions","0","label"],"Filas","Rows"],[["missions","1","name"],"La bolsa perdida","The lost bag"],[["missions","1","goal"],"Elimina 32 gemas de cualquier color.","Clear 32 gems of any color."],[["missions","1","label"],"Gemas","Gems"],[["missions","2","name"],"Huellas de color","Color tracks"],[["missions","2","goal"],"Forma 2 líneas de 3 o más gemas del mismo color.","Make 2 lines of 3 or more gems of one color."],[["missions","2","label"],"Líneas de color","Color matches"],[["missions","3","name"],"¡Quietecita, Coco!","Stay, Coco!"],[["missions","3","goal"],"Atrapa a Coco 2 veces antes de que robe. Usa F o toca a Coco.","Catch Coco twice before she steals. Press F or tap her."],[["missions","3","label"],"Capturas","Catches"],[["missions","4","name"],"El destello","The flash"],[["missions","4","goal"],"Activa una gema especial al completar una fila o línea de color.","Activate a special gem in a full row or color match."],[["missions","4","label"],"Poderes","Powers"],[["missions","5","name"],"La puerta de piedra","Stone gate"],[["missions","5","goal"],"Rompe una piedra completando su fila dos veces.","Break a stone by filling its row twice."],[["missions","5","label"],"Piedras","Stones"],[["missions","6","name"],"El gran botín","The big haul"],[["missions","6","goal"],"Consigue 600 puntos. Las capturas de Coco también suman.","Score 600 points. Catching Coco counts too."],[["missions","6","label"],"Puntos","Score"],[["missions","7","name"],"La reacción en cadena","Chain reaction"],[["missions","7","goal"],"Suma 2 chispas. Un combo ×2 vale 2 y eliminar dos filas a la vez vale 1.","Earn 2 sparks. A ×2 combo earns 2 and a double row earns 1."],[["missions","7","label"],"Chispas","Sparks"],[["missions","8","name"],"La cámara secreta","The secret vault"],[["missions","8","goal"],"Activa 2 gemas especiales en una misma partida.","Activate 2 special gems in one run."],[["missions","8","label"],"Poderes","Powers"],[["missions","9","name"],"Recupera el rubí","Recover the ruby"],[["missions","9","goal"],"Elimina la gema roja con corona, bajo las piedras. Coco no puede robarla. Alcanza también 400 puntos.","Clear the crowned red gem under the stones. Coco cannot steal it. Also score 400 points."],[["missions","9","label"],"Rubí","Ruby"],[["missions","10","name"],"El paso helado","Ice pass"],[["missions","10","goal"],"Completa 6 filas antes de que se cierre el paso.","Complete 6 rows before the pass closes."],[["missions","10","label"],"Filas","Rows"],[["missions","11","name"],"Luces del norte","Northern lights"],[["missions","11","goal"],"Forma 4 líneas de color con gemas de piezas diferentes.","Make 4 color matches with gems from different pieces."],[["missions","11","label"],"Líneas","Lines"],[["missions","12","name"],"Tras las huellas","On the trail"],[["missions","12","goal"],"Pilla a Coco 3 veces antes de que se lleve las gemas.","Catch Coco 3 times before she gets away."],[["missions","12","label"],"Capturas","Catches"],[["missions","13","name"],"La muralla de hielo","Ice wall"],[["missions","13","goal"],"Rompe las 2 piedras de la base o las que caigan después. Cada piedra necesita dos filas.","Break the 2 bottom stones or new ones. Each needs two rows."],[["missions","13","label"],"Piedras","Stones"],[["missions","14","name"],"Doble marea","Double tide"],[["missions","14","goal"],"Completa dos filas a la vez. No cuentan dos eliminaciones sucesivas.","Clear two rows at once. Consecutive clears do not count."],[["missions","14","label"],"Doble","Double"],[["missions","15","name"],"El prisma polar","Polar prism"],[["missions","15","goal"],"Activa los tres tipos de gema especial. Aparecen por turnos.","Activate all three special types. They appear in turn."],[["missions","15","label"],"Tipos","Types"],[["missions","16","name"],"Avalancha","Avalanche"],[["missions","16","goal"],"Suma 3 chispas. Cada combo ×2 da 2 y cada eliminación doble de filas da 1.","Earn 3 sparks. A ×2 combo earns 2 and a double row earns 1."],[["missions","16","label"],"Chispas","Sparks"],[["missions","17","name"],"La bóveda boreal","Northern vault"],[["missions","17","goal"],"Suma 1050 puntos. Pillar a Coco también cuenta.","Score 1,050 points. Catching Coco counts too."],[["missions","17","label"],"Puntos","Score"],[["missions","18","name"],"La gran fractura","The great fracture"],[["missions","18","goal"],"Elimina 16 gemas en una jugada. Usa poderes o reacciones en cadena.","Clear 16 gems in one move using powers or chains."],[["missions","18","label"],"Máximo","Best"],[["missions","19","name"],"El corazón de Aurora","Heart of Aurora"],[["missions","19","goal"],"Recupera las 3 gemas con corona bajo la barrera de piedra. Coco no puede robarlas. Alcanza también 650 puntos.","Recover 3 crowned gems under the stone barrier. Coco cannot steal them. Also score 650 points."],[["missions","19","label"],"Coronas","Crowns"],[["missions","20","name"],"Orilla ardiente","Burning shore"],[["missions","20","goal"],"Completa 8 filas de cualquier color.","Complete 8 rows of any color."],[["missions","20","label"],"Filas","Rows"],[["missions","21","name"],"Cenizas de colores","Colorful ashes"],[["missions","21","goal"],"Forma líneas de 3 o más gemas iguales. Usa al menos 4 colores distintos.","Match at least 3 identical gems at a time. Use 4 different colors."],[["missions","21","label"],"Colores","Colors"],[["missions","22","name"],"La cantera negra","Black quarry"],[["missions","22","goal"],"Rompe 4 piedras. Las de la base se agrietan al completar su fila por primera vez.","Break 4 stones. Filling a row cracks its stones the first time."],[["missions","22","label"],"Piedras","Stones"],[["missions","23","name"],"Huellas en la ceniza","Tracks in the ashes"],[["missions","23","goal"],"Atrapa a Coco 4 veces antes de que escape con una gema.","Catch Coco 4 times before she escapes with a gem."],[["missions","23","label"],"Capturas","Catches"],[["missions","24","name"],"Fusión de magma","Magma fusion"],[["missions","24","goal"],"Activa dos poderes a la vez en la misma eliminación. Puedes usar dos filas simultáneas.","Activate two powers in one clear. You can use two simultaneous rows."],[["missions","24","label"],"Fusión","Fusion"],[["missions","25","name"],"La falla doble","Double fault"],[["missions","25","goal"],"Completa al menos dos filas a la vez en dos jugadas diferentes.","Clear at least two rows at once on two different moves."],[["missions","25","label"],"Dobles","Doubles"],[["missions","26","name"],"Ríos de fuego","Rivers of fire"],[["missions","26","goal"],"Activa 5 gemas especiales formando líneas. Aparece una cada 4 piezas.","Activate 5 special gems in lines. One appears every 4 pieces."],[["missions","26","label"],"Poderes","Powers"],[["missions","27","name"],"Erupción en cadena","Chain eruption"],[["missions","27","goal"],"Suma 4 chispas. Cada combo ×2 da 2 y cada eliminación doble de filas da 1.","Earn 4 sparks. A ×2 combo earns 2 and a double row earns 1."],[["missions","27","label"],"Chispas","Sparks"],[["missions","28","name"],"La cámara del volcán","Volcano vault"],[["missions","28","goal"],"Reúne 1500 puntos. Las capturas, los poderes y los combos también cuentan.","Score 1,500 points. Catches, powers and combos all count."],[["missions","28","label"],"Puntos","Score"],[["missions","29","name"],"El corazón de Brasa","Heart of Ember"],[["missions","29","goal"],"Rescata las 5 gemas coronadas de las dos capas inferiores. Completa filas o usa poderes para llegar hasta ellas. Alcanza también 950 puntos.","Rescue 5 crowned gems from the bottom two layers using rows or powers. Also score 950 points."],[["missions","29","label"],"Coronas","Crowns"],[["missions","30","name"],"La senda de las ceibas","Kapok trail"],[["missions","30","goal"],"Completa 10 filas de cualquier color.","Complete 10 rows of any color."],[["missions","30","label"],"Filas","Rows"],[["missions","31","name"],"Lianas de colores","Color vines"],[["missions","31","goal"],"Forma dos líneas de al menos 5 gemas del mismo color. También cuentan las diagonales.","Make two matches of at least 5 gems of one color. Diagonals count too."],[["missions","31","label"],"Líneas largas","Long lines"],[["missions","32","name"],"Raíces de piedra","Stone roots"],[["missions","32","goal"],"Rompe 5 piedras. Completa dos veces la fila que las contiene. Alcanza también 600 puntos.","Break 5 stones by filling their rows twice. Also score 600 points."],[["missions","32","label"],"Piedras","Stones"],[["missions","33","name"],"La ladrona de la jungla","Jungle thief"],[["missions","33","goal"],"Atrapa a Coco 5 veces. Se asoma por primera vez tras colocar 5 piezas.","Catch Coco 5 times. She first appears after 5 pieces."],[["missions","33","label"],"Capturas","Catches"],[["missions","34","name"],"El ritual de las flores","Flower ritual"],[["missions","34","goal"],"Activa dos veces cada poder. Cruz, explosión y color aparecen por turnos.","Activate each power twice. Cross, Blast and Color appear in turn."],[["missions","34","label"],"Poderes","Powers"],[["missions","35","name"],"La gran cascada","The great waterfall"],[["missions","35","goal"],"Completa 3 filas a la vez. Reserva una barra y gírala para llenar el hueco derecho. Alcanza también 900 puntos.","Complete 3 rows at once. Hold a bar and rotate it to fill the gap on the right. Also score 900 points."],[["missions","36","name"],"Flores gemelas","Twin flowers"],[["missions","36","goal"],"En dos jugadas diferentes, activa al menos dos poderes en la misma eliminación.","Activate at least two powers in the same clear on two separate moves."],[["missions","36","label"],"Fusiones","Fusions"],[["missions","37","name"],"La estampida","Stampede"],[["missions","37","goal"],"Elimina 20 gemas en una jugada. Aprovecha las explosiones y los combos.","Clear 20 gems in one move using blasts and combos."],[["missions","37","label"],"Máximo","Best"],[["missions","38","name"],"El templo perdido","Lost temple"],[["missions","38","goal"],"Consigue 1800 puntos antes de agotar las piezas.","Score 1,800 points before running out of pieces."],[["missions","38","label"],"Puntos","Score"],[["missions","39","name"],"Las siete esmeraldas","Seven emeralds"],[["missions","39","goal"],"Rescata las 7 gemas verdes coronadas entre las raíces del templo. Usa filas, líneas de color o poderes. Alcanza también 1250 puntos.","Rescue the 7 crowned green gems among the roots using rows, matches or powers. Also score 1250 points."],[["missions","39","label"],"Coronas","Crowns"],[["looks","0","1"],"Sin accesorio","No accessory"],[["looks","1","1"],"Lazo fresa","Strawberry bow"],[["looks","2","1"],"Pañuelo marino","Sailor scarf"],[["looks","3","1"],"Flor de miel","Honey flower"],[["looks","4","1"],"Sombrero violeta","Violet hat"],[["looks","5","1"],"Corona de rubí","Ruby crown"],[["looks","6","1"],"Estrella polar","North Star"],[["looks","7","1"],"Bufanda de nieve","Snow scarf"],[["looks","8","1"],"Gafas de esquí","Ski goggles"],[["looks","9","1"],"Gorro de aurora","Aurora beanie"],[["looks","10","1"],"Diadema de cristal","Crystal headband"],[["looks","11","1"],"Lazo de lava","Lava bow"],[["looks","12","1"],"Collar de obsidiana","Obsidian collar"],[["looks","13","1"],"Casco de minera","Miner’s helmet"],[["looks","14","1"],"Cresta de fénix","Phoenix crest"],[["looks","15","1"],"Corona de magma","Magma crown"],[["looks","16","1"],"Flor de hibisco","Hibiscus"],[["looks","17","1"],"Pañuelo de jaguar","Jaguar scarf"],[["looks","18","1"],"Sombrero de exploradora","Explorer hat"],[["looks","19","1"],"Plumas de guacamayo","Macaw feathers"],[["looks","20","1"],"Corona de jade","Jade crown"],[["looks","21","1"],"Lazo de luna","Moon bow"],[["looks","22","1"],"Sol de la suerte","Lucky sun"],[["looks","23","1"],"Bandana celeste","Sky bandana"],[["looks","24","1"],"Tiara de la racha","Streak tiara"],[["looks","25","1"],"Gafas estelares","Star glasses"],[["looks","26","1"],"Lazo de menta","Mint bow"],[["looks","27","1"],"Capitana Coco","Captain Coco"],[["looks","28","1"],"Halo de Saturno","Saturn halo"],[["looks","29","1"],"Lazo de rubí","Ruby bow"],[["looks","30","1"],"Tiara boreal","Aurora tiara"],[["looks","31","1"],"Penacho de brasas","Ember plume"],[["looks","32","1"],"Flor de jade","Jade flower"],[["catalog","coco","0","name"],"Sin accesorio","No accessory"],[["catalog","coco","1","name"],"Lazo de menta","Mint bow"],[["catalog","coco","2","name"],"Capitana Coco","Captain Coco"],[["catalog","coco","3","name"],"Halo de Saturno","Saturn halo"],[["catalog","gem","0","name"],"Clásicas","Classic"],[["catalog","gem","1","name"],"Corazones","Hearts"],[["catalog","gem","2","name"],"Estrellas","Stars"],[["catalog","gem","3","name"],"Perlas de luz","Light pearls"],[["catalog","gem","4","name"],"Prismas solares","Solar Prisms"],[["catalog","board","0","name"],"Según el nivel","Match level"],[["catalog","board","1","name"],"Arrecife","Reef"],[["catalog","board","2","name"],"Vía Láctea","Milky Way"],[["catalog","board","3","name"],"Flor de cerezo","Cherry blossom"],[["catalog","dress","0","name"],"Sin ropa","No clothing"],[["catalog","dress","1","name"],"Vestido de fiesta","Party dress"],[["catalog","dress","2","name"],"Capa de heroína","Hero cape"],[["catalog","dress","3","name"],"Traje marinero","Sailor suit"],[["catalog","dress","4","name"],"Sol de limón","Lemon sun"],[["catalog","dress","5","name"],"Fresa y nata","Strawberries & cream"],[["catalog","dress","6","name"],"Sirena turquesa","Turquoise mermaid"],[["catalog","dress","7","name"],"Reina de medianoche","Midnight queen"],[["catalog","dress","8","name"],"Soberana de las Islas","Queen of the Islands"],[["catalog","dress","9","name"],"Guardiana del Eclipse","Eclipse Guardian"],[["catalog","dress","10","name"],"Equipo veloz","Racing gear"],[["catalog","dress","11","name"],"Exploradora","Explorer"],[["catalog","dress","12","name"],"Ninja de jade","Jade ninja"],[["catalog","dress","13","name"],"Piloto lunar","Lunar pilot"],[["catalog","prop","0","name"],"Sin objeto","No prop"],[["catalog","prop","1","name"],"Bolso de joyas","Jewel bag"],[["catalog","prop","2","name"],"Alas de hada","Fairy wings"],[["catalog","prop","3","name"],"Llave del tesoro","Treasure key"],[["catalog","prop","4","name"],"Poción de suerte","Lucky potion"],[["catalog","prop","5","name"],"Cámara retro","Retro camera"],[["catalog","prop","6","name"],"Cofre pirata","Pirate chest"],[["catalog","prop","7","name"],"Mochila cohete","Rocket pack"],[["catalog","scene","0","name"],"Según el nivel","Match level"],[["catalog","scene","11","name"],"Lago de lotos","Lotus lake"],[["catalog","scene","12","name"],"Castillo de azúcar","Sugar castle"],[["catalog","scene","13","name"],"Gruta de cristal","Crystal cave"],[["catalog","scene","14","name"],"Órbita dorada","Golden orbit"],[["chestRewards","0","name"],"Lazo de rubí","Ruby bow"],[["chestRewards","1","name"],"Tiara boreal","Aurora tiara"],[["chestRewards","2","name"],"Penacho de brasas","Ember plume"],[["chestRewards","3","name"],"Flor de jade","Jade flower"],[["superRules","super_burst","0"],"Sol de magma","Magma sun"],[["superRules","super_cross","0"],"Tempestad","Tempest"],[["superRules","super_color","0"],"Vórtice iris","Rainbow vortex"],[["fusionRules","burst_burst","0"],"Doble estallido","Double blast"],[["fusionRules","burst_burst","2"],"Dos explosiones de 5 × 5, una en cada gema.","Two 5 × 5 blasts, one at each gem."],[["fusionRules","burst_cross","0"],"Cruz gigante","Giant cross"],[["fusionRules","burst_cross","2"],"La Cruz barre tres filas y tres columnas. La Explosiva también estalla.","The Cross clears three rows and columns. The Blast also explodes."],[["fusionRules","cross_cross","0"],"Estrella doble","Twin star"],[["fusionRules","cross_cross","2"],"Cada Cruz dispara también en las dos diagonales.","Each Cross also fires along both diagonals."],[["fusionRules","burst_color","2"],"Cada gema del color de la especial Color provoca una explosión de 3 × 3.","Each gem matching the Color special triggers a 3 × 3 blast."],[["fusionRules","color_cross","0"],"Tormenta de rayos","Lightning storm"],[["fusionRules","color_cross","2"],"Cada gema del color de la especial Color dispara una cruz.","Each gem matching the Color special fires a cross."],[["fusionRules","color_color","0"],"Arcoíris total","Full rainbow"],[["fusionRules","color_color","2"],"Elimina todas las gemas del tablero, de cualquier color.","Clears every gem on the board."],[["powerHints","cross"],"✚ Al formar línea, borra su fila y su columna.","✚ Match to clear its row and column."],[["powerHints","burst"],"✴ Al formar línea, explota en una zona de 3 × 3.","✴ Match to blast a 3 × 3 area."],[["powerHints","color"],"◎ Al formar línea, elimina todas las gemas de su color.","◎ Match to clear all gems of its color."],[["islandNames","0"],"Isla Rubí","Ruby Island"],[["islandNames","1"],"Isla Aurora","Aurora Island"],[["islandNames","2"],"Isla Brasa","Ember Island"],[["islandNames","3"],"Isla Jade","Jade Island"],[["wishes","0"],"¡Quiero esas gemas!","I want those gems!"],[["wishes","1"],"¡Esa es para mí!","That one’s mine!"],[["wishes","2"],"¿Me das una?","Can I have one?"],[["wishes","3"],"¡A por el botín!","Let’s grab the loot!"],[["names","0"],"Mundo de caramelo","Candy world"],[["names","1"],"Fondo marino","Under the sea"],[["names","2"],"Atardecer","Sunset"],[["names","3"],"Ciudad nocturna","City lights"],[["names","4"],"Montañas heladas","Frozen peaks"],[["names","5"],"Bosque encantado","Enchanted forest"],[["names","6"],"Globos en el cielo","Balloons in the sky"],[["names","7"],"Desierto de las pirámides","Pyramid desert"],[["names","8"],"Universo neón","Neon universe"],[["names","9"],"Espacio exterior","Outer space"],[["activationNames","cross"],"¡Rayo en cruz!","Cross beam!"],[["activationNames","burst"],"¡Explosión!","Blast!"],[["activationNames","color"],"¡Barrido de color!","Color sweep!"],[["powerLabels","burst"],"Explosiva","Blast"],[["powerLabels","cross"],"Cruz","Cross"],[["fusionCaption"],"Conjunto exclusivo y gemas<br>Prismas solares desbloqueados","Exclusive outfit and gems<br>Solar Prisms unlocked"]]

function refreshObjectives(){
 powerLabels.color=localWord("Color")
 superRules.super_mix[0]=localWord("Eclipse")
 fusionRules.burst_color[0]=localWord("Supernova")
 if(localPages[uiLanguage])for(const m of missions){
  m.goal=localWord('@goal'+(m.index+1))+(m.minScore?' · '+m.minScore+' '+localWord('pts'):'')
 }
}
refreshObjectives()
if(localPages[uiLanguage])buildDemos()
function reflectLanguage(){
 const current=uiLanguage
 for(const option of choices.children){
  const active=option.dataset.lang===current
  option.setAttribute('aria-pressed',String(active))
  if(active){
   $('activeLanguage').replaceChildren(...Array.from(option.childNodes,node=>node.cloneNode(true)))
   $('activeLanguage').lang=current
  }
 }
}
function expandLanguages(open){
 choices.hidden=!open
 picker.setAttribute('aria-expanded',String(open))
 if(open)choices.querySelector('[aria-pressed=true]').focus()
 else if(prefs.open)picker.focus()
}
function chooseLanguage(lang){
 const warning=$('languageWarning')
 try{
  localStorage.setItem('gemitas.locale',lang)
  warning.hidden=true
 }catch{
  warning.textContent=lang!=='es'?localWord('Language changed for this session only.'):'Idioma cambiado solo para esta sesión.'
  warning.hidden=false
 }
 if(uiLanguage!==lang){
  uiLanguage=lang
  try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}
  gemEnglish=lang!=='es'
  translateInterface()
  // Keep the same objects referenced by the saved game and the active mission.
  const data={missions,looks,catalog,chestRewards,superRules,fusionRules,powerHints,islandNames,wishes,names,activationNames,powerLabels,fusionCaption}
  for(const [keys,es,en] of labels){
   let target=data
   for(let i=0;i<keys.length-1;i++)target=target[keys[i]]
   target[keys[keys.length-1]]=gemEnglish?localWord(en):es
  }
  fusionCaption=data.fusionCaption
  refreshObjectives()
  const logo=$('brand').querySelector('h1')
  logo.title=gemEnglish?localWord('Replay Coco’s welcome'):'Repetir bienvenida de Coco'
  logo.setAttribute('aria-label',logo.title)
  const original=$('difficulty').querySelectorAll('span')
  galleryMode.querySelectorAll('span').forEach((el,i)=>el.textContent=original[i].textContent)
  galleryMode.querySelector('legend').textContent=gemEnglish?localWord('Difficulty'):'Dificultad'
  if(questRun?.lit)questRun.m=lightMission(questRun.m.index)
  else if(questRun&&questRun.m!==missions[questRun.m.index]){
   const m=questRun.m,source=missions[m.index]
   m.name=source.name
   m.label=m.key==='combo'?'Combo':m.key==='cascades'?'Combos':source.label
   m.goal=(gemEnglish?localWord('Previous goal · '):'Objetivo del intento anterior · ')+m.label+' '+m.target
  }
  daily=summarizeDays(dayNumber())
  buildDemos()
  paintAlbum()
  const speed=$('albumSpeed')
  speedBar.setAttribute('aria-label',speed.getAttribute('aria-label'))
  Array.from(speedBar.children).forEach((btn,i)=>btn.textContent=speed.children[i].textContent)
  updateSound()
  syncMusic()
  soundLabels()
  showPanel('welcome')
  window.dispatchEvent(new Event('gem-language'))
 }
 reflectLanguage()
 expandLanguages(false)
}
gear.onclick=()=>{prefs.showModal();prefs.scrollTop=0}
$('closePrefs').onclick=()=>prefs.close()
picker.onclick=()=>expandLanguages(choices.hidden)
for(const option of choices.children)option.onclick=()=>chooseLanguage(option.dataset.lang)
prefs.addEventListener('cancel',e=>{
 if(!choices.hidden){e.preventDefault();expandLanguages(false)}
})
prefs.addEventListener('close',()=>{
 if(prefs.open)return
 expandLanguages(false)
 if(!$('welcome').hidden&&!$('home').hidden)gear.focus({preventScroll:true})
})
prefs.addEventListener('click',e=>{
 if(e.target===prefs){
  const r=prefs.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)prefs.close()
 }
})
prefs.querySelector('.quickMenu').addEventListener('click',e=>{
 if(e.target.closest('button'))prefs.close()
},true)
reflectLanguage()

}

;
// Practice is independent of the live grid, score, timers and Play Games.
function takeFirstClassic(){
 if(questRun||startingLevel!==1)return false
 try{
  const k='gemita.lesson.firstClassic.v1'
  if(localStorage.getItem(k)!=='pending')return false
  localStorage.setItem(k,'started')
  return true
 }catch{return false}
}
function introPace(){
 return firstClassic&&!questRun?1+Math.max(0,8-piecesSeen)*.05:1
}
function lessonPaid(){
 try{return localStorage.getItem('gemita.lesson.reward.v1')==='1'}catch{return false}
}
function beginCoaching(){
 if(questRun||!lessonPaid())return false
 try{
  const k='gemita.lesson.tips.v1',runs=Number(localStorage.getItem(k)||0)
  if(!(runs>=0&&runs<3))return false
  localStorage.setItem(k,String(runs+1))
  return true
 }catch{return false}
}
function coachTip(){
 if(firstClassic&&state==='running'&&!questRun&&points<30&&piecesSeen<=2)
  return gemEnglish?localWord('Goal: 30 pts. Match 3!'):'Objetivo de 30 pts. ¡Alinea 3!'
 if(!coachRun||state!=='running'||questRun||piecesSeen>10)return ''
 const en=gemEnglish
 if(piecesSeen<=2)return en?'Line up 3 matching gems.':'Alinea 3 gemas iguales.'
 if(piecesSeen<=4)return en?'Fill a row with any colors.':'Completa una fila de cualquier color.'
 if(piecesSeen<=6)return en?'Hold saves a piece for later.':'Reserva guarda la pieza para luego.'
 if(piecesSeen<=8)return en?'Line up 4 to make a blast.':'Alinea 4 para crear una explosiva.'
 return en?'Cascades multiply points!':'¡Las cadenas multiplican los puntos!'
}
;(()=>{
 const dialog=$('lesson'),board=$('lessonBoard'),keys=$('lessonKeys')
 const text=(es,en)=>gemEnglish?localWord(en):es
 const seen='gemita.lesson.seen.v1',gift='gemita.lesson.reward.v1'
 const label=()=>{$('learnCoco').textContent=text('▶ Tutorial con Coco','▶ Learn with Coco')}
 label()
 window.addEventListener('gem-language',label)
 let queued=[]
 let first=true,route=null,step=0,busy=false,frame=0,token=0,gridDemo,active,once=false

 function returning(){
  if(state==='paused'||questRun||totalStars()||daily.paws||lessonPaid())return true
  if(Object.keys(rankings).some(k=>rankings[k].scores.length||rankings[k].lastResult||highestLevel[k]>1))return true
  try{
   if(localStorage.getItem(seen)||localStorage.getItem(sessionKey))return true
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i)
    if(key&&(key.startsWith(dailyPrefix)||key.startsWith(game5)))return true
   }
  }catch{}
  return false
 }
 first=!returning()
 const steps=['turn','right','drop','left','drop']
 const copy=()=>[
  [lessonPaid()?text('¡Hola! Soy Coco.','Hi! I’m Coco.'):text('¡Gana 5 huellas!','Earn 5 paw prints!'),text('Pulsa ↻ para girar. Vamos a crear una explosiva y encadenar un combo.','Tap ↻ to rotate the piece. Let’s make a blast gem!')],
  [text('Busca las rosas','Find the pink gems'),text('Mueve la pieza un paso a la derecha.','Move one space right.')],
  [text('¡Cuatro en línea!','Four in a row!'),text('Pulsa Soltar. Con 3 iguales las eliminas y con 4 creas una explosiva.','Tap Drop. Match 3 to clear them or 4 to make a blast gem.')],
  [text('¡Una explosiva!','A blast gem!'),text('Mueve la nueva pieza a la izquierda para unir la rosa con la explosiva y su vecina.','Move left to line up the pink gem with the blast gem and its neighbor.')],
  [text('Activa la explosión','Trigger the blast'),text('Suelta la pieza. Mira cómo las azules caen y se juntan solas.','Drop the piece. Watch the blue gems fall into a new match.')]
 ]
 function say(title,body){
  $('lessonLead').textContent=title
  $('lessonNote').textContent=body
 }
 // Keep keyboard focus on the next action without taking it from Skip.
 function cue(direction){
  for(const button of keys.children){
   const current=button.dataset.teach===direction
   button.classList.toggle('cue',current)
   if(current){
    button.setAttribute('aria-current','step')
    if(keys.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'))button.focus({preventScroll:true})
   }else button.removeAttribute('aria-current')
  }
 }
 function showStep(){
  const direction=steps[step]
  $('lessonCount').textContent=(step+1)+' / 5'
  $('lessonTrack').firstChild.style.width=(step*20)+'%'
  say(...copy()[step])
  cue(direction)
  board.setAttribute('aria-label',copy()[step].join(' '))
  paint()
 }
 function paint(){
  const c=board.getContext('2d')
  c.clearRect(0,0,800,700)
  for(let y=0;y<7;y++)for(let x=0;x<8;x++){
   c.fillStyle=(x+y)%2?'#241b4a':'#2e2458'
   c.fillRect(x*100+2,y*100+2,96,96)
  }
  for(const row of gridDemo)for(const v of row)if(v){
   c.globalAlpha=v.alpha??1
   drawGem(c,v.x*100,v.y*100,v.k,v.power)
  }
  c.globalAlpha=1
  if(!active)return
  for(const {x,y,k} of active){
   drawGem(c,x*100,y*100,k)
  }
 }
 function fall(){
  let d=0
  while(active.every(({x,y})=>y+d<6&&!gridDemo[y+d+1][x]))d++
  return d
 }
 function tween(ms,draw,done){
  const start=performance.now(),id=token
  function tick(now){
   if(id!==token||!dialog.open)return
   const t=calmEffects()?1:Math.min(1,Math.max(0,now-start)/ms)
   draw(t);paint()
   if(t===1)done()
   else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 function settle(done){
  const moves=[]
  for(let x=0;x<8;x++){
   let end=6
   for(let y=6;y>=0;y--){
    const v=gridDemo[y][x]
    if(!v)continue
    gridDemo[y][x]=null;gridDemo[end][x]=v
    moves.push([v,y,end--])
   }
  }
  tween(380,t=>{for(const [v,y,to] of moves)v.y=y+(to-y)*t*t},done)
 }
 function clearLine(combo){
  const row=gridDemo[6]
  let x=1
  while(x<8&&row[x]?.k===row[1].k)x++
  const line=Array.from({length:x-1},(_,i)=>49+i)
  const hits=new Set(line),blasts=line.map(id=>row[id%8]).filter(v=>v.power)
  applyPowers(gridDemo.map(r=>r.map(v=>v?.k??null)),blasts,hits)
  const reward=lineRewards(line.length>=4?[line]:[],gridDemo.map(r=>r.map(v=>v?.k??null)))[0]
  $('lessonFx').textContent=combo?'Combo ×2':blasts.length?text('¡Explosión!','Blast!'):text('¡Explosiva!','Blast gem!')
  actionSound(combo?'turn':'lock')
  tween(combo?720:460,t=>{
   for(const id of hits)gridDemo[Math.floor(id/8)][id%8].alpha=1-t*t
  },()=>{
   for(const id of hits)gridDemo[Math.floor(id/8)][id%8]=null
   if(reward)row[reward.x]={x:reward.x,y:6,k:reward.kind,power:reward.power}
   settle(()=>{
    $('lessonFx').textContent=''
    if(combo){complete();return}
    if(blasts.length){clearLine(true);return}
    active=[1,4,0].map((k,y)=>({k,x:2,y}))
    step=3;busy=false;showStep()
    const inputs=queued
    queued=[]
    for(const input of inputs)act(input)
   })
  })
 }
 function act(key){
  if(!dialog.open||step>=5)return
  if(busy){
   if(step===2&&key===steps[3+queued.length]){
    queued.push(key)
    cue(steps[3+queued.length])
    say(text('¡Listo!', 'Got it!'),queued.length===1?
     text('Moveré la pieza a la izquierda. Ya puedes pulsar Soltar.','I’ll move left. You can tap Drop now.'):
     text('La pieza caerá en cuanto termine la explosión.','The piece will drop right after the blast.'))
   }
   return
  }
  if(key!==steps[step]){
   say(text('Casi, prueba otra vez','Almost! Try again'),copy()[step][1]);return
  }
  enableAudio()
  if(key==='drop'){
   busy=true
   cue(step===2?'left':null)
   if(step===2){
    say(text('¡Cuatro en línea!','Four in a row!'),text('Siguiente pieza: pulsa ← y después Soltar.','Next piece: tap ← and then Drop.'))
   }else say(text('¡Mira las azules!','Watch the blues!'),text('Espera a que caigan para formar el combo.','Watch them fall into a combo.'))
   const d=fall(),from=active.map(v=>v.y)
   tween(240,t=>active.forEach((v,i)=>v.y=from[i]+d*t*t),()=>{
    for(const v of active)gridDemo[v.y][v.x]=v
    active=null;clearLine(false)
   })
   return
  }
  actionSound(key==='turn'?'turn':'move')
  for(const v of active){
   if(key==='turn'){v.x=5-v.y;v.y=1}
   else v.x+=key==='right'?1:-1
  }
  step++;showStep()
 }
 function complete(){
  step=5;busy=false
  const paid=lessonPaid()||once
  if(!paid)try{localStorage.setItem(gift,'1');once=lessonPaid()}catch{}
  if(lessonPaid())shopBalance()
  $('lessonGift').textContent=paid?text('✓ Premio ya recibido','✓ Reward already collected'):once?text('🐾 +5 huellas para la tienda','🐾 +5 paw prints for the shop'):text('No se pudo guardar el premio','Reward could not be saved')
  say(text('¡Combo ×2!','Combo ×2!'),text('Las azules se juntaron solas. Esa segunda combinación vale el doble. Toca cada gema para conocer su poder.','The blues lined up on their own. That second match scores double. Tap each gem to see its power.'))
  $('lessonTrack').firstChild.style.width='100%'
  $('lessonCount').textContent='5 / 5'
  $('lessonField').hidden=keys.hidden=true
  $('lessonEnd').hidden=false
  $('lessonSkip').textContent=text('Cerrar','Close')
  $('lessonPowers').replaceChildren()
  for(const [i,power] of ['burst','cross','color'].entries()){
   const button=document.createElement('button'),icon=document.createElement('canvas')
   icon.width=icon.height=100
   drawGem(icon.getContext('2d'),0,0,[0,1,4][i],power)
   button.append(icon,[text('4 · Explosiva','4 · Blast'),text('5 · Cruz','5 · Cross'),text('6+ · Color','6+ · Color')][i])
   button.onclick=()=>{
    for(const b of $('lessonPowers').children)b.setAttribute('aria-pressed',String(b===button))
    $('lessonDetail').textContent=powerHints[power]
   }
   $('lessonPowers').append(button)
  }
  $('lessonPowers').firstChild.click()
  $('lessonMap').hidden=state==='paused'
  $('lessonMap').textContent=text('Descubre Aventura · Isla Rubí','Discover Adventure · Ruby Island')
  if(!totalStars()){
   const goal=document.createElement('small')
   goal.textContent=missions[0].goal
   $('lessonMap').append(goal)
  }
  $('lessonPlay').textContent=route?text('Jugar en Clásico','Play Classic'):text('Volver a la guía','Back to guide')
  if(route&&localStoragePending()){
   const goal=document.createElement('small')
   goal.textContent=text('Primer objetivo · Consigue 30 puntos','First goal · Score 30 points')
   $('lessonPlay').append(goal)
  }
  $('lessonEnd').scrollIntoView({block:'nearest'})
  $('lessonPowers').firstChild.focus({preventScroll:true})
 }
 function close(destination){
  if(!dialog.open)return
  token++;cancelAnimationFrame(frame)
  dialog.close()
  board.width=0;active=gridDemo=null
  $('lessonPowers').replaceChildren()
  route=null
  if(destination&&state!=='paused'){
   if(destination==='adventure'&&$('welcome').hidden)showPanel('welcome')
   $(destination).click()
  }
 }
 function localStoragePending(){
  try{return localStorage.getItem('gemita.lesson.firstClassic.v1')==='pending'}catch{return false}
 }
 function open(target){
  if(dialog.open)return
  queued=[]
  if(first&&!returning())try{localStorage.setItem('gemita.lesson.firstClassic.v1','pending')}catch{}
  first=false
  try{localStorage.setItem(seen,'1')}catch{}
  route=target;busy=false;step=0;token++
  board.width=800;board.height=700
  gridDemo=Array.from({length:7},()=>Array(8).fill(null))
  for(const [x,y,k] of [[0,6,4],[1,6,0],[2,6,0],[3,6,0],[2,5,2],[2,4,1],[3,5,0],[3,4,3],[3,3,1]])gridDemo[y][x]={x,y,k}
  active=[2,3,0].map((k,y)=>({k,x:4,y}))
  $('lessonTitle').textContent=text('Aprende con Coco','Learn with Coco')
  $('lessonSkip').textContent=text('Saltar','Skip')
  $('lessonEnd').hidden=true
  $('lessonField').hidden=keys.hidden=false
  $('lessonFx').textContent=''
  const labels=[text('Izquierda','Left'),text('Girar','Rotate'),text('Derecha','Right'),text('Soltar','Drop')]
  Array.from(keys.children).forEach((b,i)=>b.setAttribute('aria-label',labels[i]))
  keys.lastElementChild.textContent='↓ '+labels[3]
  dialog.showModal();dialog.scrollTop=0;showStep()
  keys.querySelector('.cue').focus({preventScroll:true})
 }
 $('lessonMap').onclick=()=>close('adventure')
 $('lessonPlay').onclick=()=>close(route?'start':null)
 $('lessonSkip').onclick=()=>close(step===5?null:route)
 dialog.oncancel=e=>{e.preventDefault();close(null)}
 keys.onclick=e=>{if(e.target.dataset.teach)act(e.target.dataset.teach)}
 // Space drops a piece. Suppress the focused button's native click on release.
 dialog.onkeyup=e=>{
  if(e.key===' '&&keys.contains(e.target))e.preventDefault()
 }
 dialog.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Enter'&&e.repeat&&keys.contains(e.target)){e.preventDefault();return}
  const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'turn',x:'turn',X:'turn',' ':'drop'}[e.key]
  if(key&&step<5&&!(e.key===' '&&e.target===$('lessonSkip'))){e.preventDefault();e.stopPropagation();if(!e.repeat)act(key)}
 }
 $('learnCoco').onclick=()=>open(null)
 for(const name of ['start','adventure'])$(name).addEventListener('click',event=>{
  if($('home').hidden||$('welcome').hidden||state==='paused'||questRun)return
  if(first&&!returning()){
   event.stopImmediatePropagation();open(name);return
  }
  first=false
 },true)
 window.addEventListener('storage',e=>{if(e.key===gift)shopBalance()})
})()

requestAnimationFrame(()=>document.documentElement.classList.remove('gemBoot'))

;installFirstMinutes()
;(()=>{
 const box=$('practice'),canvas=$('drillGrid'),news=$('drillNews'),keys=$('drillKeys'),again=$('drillReset')
 const text=earlyText
 let duo,field,shape,left,busy,delay,origin,round=0
 const buttons=[...keys.querySelectorAll('button')]
 const blank=()=>Array(6).fill(null)
 function fitsAt(x,cells,y=0){
  return cells.every(([a,b])=>x+a>=0&&x+a<6&&field[y+b]?.[x+a]===null)
 }
 function landingRow(){
  let y=0
  while(fitsAt(left,shape,y+1))y++
  return y
 }
 function paint(){
  const c=canvas.getContext('2d')
  c.clearRect(0,0,600,600)
  for(let y=0;y<6;y++)for(let x=0;x<6;x++){
   c.fillStyle=(x+y)%2?'#ffffff0a':'#ffffff14'
   c.fillRect(x*100+2,y*100+2,96,96)
   if(field[y][x]!=null)drawGem(c,x*100,y*100,field[y][x])
  }
  if(!shape)return
  for(const [a,b,k] of shape){
   drawGem(c,(left+a)*100,b*100,k)
  }
  canvas.setAttribute('aria-label',text('Tablero de práctica. ','Practice board. ')+news.textContent)
 }
 function guide(){
  const x=duo?[2,1,3][round]:2
  const correct=duo?shape[0][1]===shape[1][1]:shape.some(([a,b,k])=>a===0&&b===0&&k===2)
  news.textContent=!correct?text('Gira la pieza ↻','Rotate the piece ↻'):
   left<x?text('Muévela a la derecha →','Move right →'):
   left>x?text('Muévela a la izquierda ←','Move left ←'):text('¡Encaja! Pulsa Soltar.','It fits! Press Drop.')
  paint()
 }
 function setup(){
  clearTimeout(delay)
  busy=false;left=1;field=Array.from({length:6},blank)
  if(duo){
   const gap=[2,1,3][round]
   field[5]=[1,2,3,4,1,2]
   field[5][gap-1]=0
   field[5][gap]=field[5][gap+1]=null
   shape=[[0,0,0],[0,1,0]]
  }else{
   field[5]=[1,1,null,null,0,null]
   shape=[[0,1,2],[1,1,1],[2,1,0],[2,0,0]]
  }
  keys.hidden=false;again.hidden=true
  $('drillTitle').textContent=duo?text('Dos gemas','Two gems')+' · '+(round+1)+'/3':text('Cascada con Coco','Cascade with Coco')
  $('drillGoal').textContent=duo?text('Rellena el hueco con la pieza corta.','Fill the gap with the short piece.'):text('Une las rosas para que caiga la azul y formes otra fila de tres.','Match the pink gems so the blue one falls into a second match.')
  guide()
  buttons[1].focus({preventScroll:true})
 }
 function finish(ok){
  news.textContent=!ok?text('Prueba otro giro.','Try another turn.'):
   duo?text('¡Hueco resuelto!','Gap filled!'):text('¡Cascada ×2! Dos grupos en una jugada.','Cascade ×2! Two matches in one move.')
  canvas.setAttribute('aria-label',news.textContent)
  again.textContent=duo&&ok&&round<2?text('Siguiente hueco','Next gap'):text('↻ Reintentar','↻ Retry')
  again.onclick=()=>{if(ok&&duo)round=(round+1)%3;setup()}
  again.hidden=false;again.focus({preventScroll:true})
 }
 function settle(n){
  // Both exercises use only horizontal triples and full rows.
  const row=field[5],hits=new Set()
  if(row.every(k=>k!==null))row.forEach((_,x)=>hits.add(x))
  for(let x=0;x<4;x++)if(row[x]!==null&&row[x]===row[x+1]&&row[x]===row[x+2])
   for(let j=x;j<x+3;j++)hits.add(j)
  if(!hits.size){finish(n===(duo?1:2));return}
  news.textContent=text('Grupo ','Match ')+(n+1)+' · '+hits.size+text(' gemas',' gems')
  delay=setTimeout(()=>{
   for(const x of hits)row[x]=null
   for(let x=0;x<6;x++){
    const col=field.map(r=>r[x]).filter(v=>v!==null)
    field.forEach((r,y)=>r[x]=col[y+col.length-6]??null)
   }
   paint();settle(n+1)
  },calmEffects()?200:580)
 }
 function act(key){
  if(busy||!box.open)return
  if(key===' '){
   busy=true;keys.hidden=true
   const y=landingRow()
   for(const [a,b,k] of shape)field[y+b][left+a]=k
   shape=null;paint();settle(0);return
  }
  if(key==='ArrowUp'){
   const h=Math.max(...shape.map(v=>v[1]))
   const turned=shape.map(([x,y,k])=>[h-y,x,k])
   left=Math.min(left,5-h);shape=turned
  }else{
   const x=left+(key==='ArrowLeft'?-1:1)
   if(fitsAt(x,shape))left=x
  }
  guide()
 }
 function open(short,button){
  if(box.open)return
  duo=short;origin=button;round=0
  canvas.width=canvas.height=600
  $('drillClose').setAttribute('aria-label',text('Cerrar práctica','Close practice'))
  $('drillNote').textContent=text('Sin límite de tiempo. No afecta a tus marcas ni premios.','No time limit. Scores and rewards stay unchanged.')
  buttons[3].textContent=text('Soltar','Drop')
  buttons.forEach((b,i)=>b.setAttribute('aria-label',text(['Izquierda','Girar','Derecha','Soltar'][i],['Left','Rotate','Right','Drop'][i])))
  box.showModal();setup();box.scrollTop=0
 }
 buttons.forEach(b=>b.onclick=()=>act(b.dataset.move))
 $('chainLab').onclick=e=>open(false,e.currentTarget)
 $('duoLab').onclick=e=>open(true,e.currentTarget)
 $('drillClose').onclick=()=>box.close()
 box.addEventListener('keydown',e=>{
  if(busy||e.target===$('drillClose')||!buttons.some(b=>b.dataset.move===e.key))return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)act(e.key)
 })
 box.addEventListener('close',()=>{
  clearTimeout(delay);canvas.width=canvas.height=0
  shape=field=null
  origin?.focus({preventScroll:true})
 })
})()

;// The existing play records and mission stars are authoritative. Never credit the wallet here.
const roomKey='gemita.room.v1.',room=$('cocoRoom')
let roomStats,roomDay,roomPose='stand',roomPlace='sky',photoGeneration=0
const roomText=earlyText
function companionStats(){
 const today=dayNumber()
 if(!companionDirty&&roomDay===today&&roomStats)return roomStats
 const days=new Set()
 let combo=false,caught=false
 for(const run of dailyRuns.values()){
  if(run.day>today)continue
  if(run.pieces)days.add(run.day)
  if(run.combo)combo=true
  if(run.caught)caught=true
 }
 const visits=days.size,missionsWon=stars.filter(Boolean).length
 const bond=visits+missionsWon,stage=bond>=10?2:bond>=3?1:0
 roomDay=today;companionDirty=false
 return roomStats={visits,combo,caught,bond,stage,missionsWon,returned:visits>Number(days.has(today))}
}
function roomRead(key){
 try{return localStorage.getItem(roomKey+key)}catch{return null}
}
function roomSave(key,value){
 try{
  localStorage.setItem(roomKey+key,value)
  if(roomRead(key)===value)return true
 }catch{}
 $('roomNotice').textContent=roomText('No se pudo guardar la elección.','Could not save your choice.')
 return false
}
function refreshCompanion(){
 if(!companionReady)return
 const {visits,returned}=companionStats()
 $('visitCoco').textContent=(returned?roomText('¡Has vuelto! · ','Welcome back! · '):'')+roomText('Rincón de Coco','Coco’s corner')+' · '+Math.min(7,visits)+'/7'
 if(room.open)renderRoom()
}
function memoryTiles(s){
 const t=roomText
 return [
  [!!stars[0],'◆',t('Foto en Rubí','Ruby photo'),t('Completa la primera misión de Rubí.','Finish the first Ruby mission.')],
  [s.visits>=2,'♥',t('Marco rosa','Rose frame'),t('Juega en dos días distintos.','Play on two different days.')],
  [s.combo,'×2',t('En cadena','Cascade'),t('Haz una cascada en una partida.','Make a cascade in a game.')],
  [s.caught,'🐾',t('¡Pillada!','Caught!'),t('Atrapa a Coco una vez.','Catch Coco once.')],
  [chestWon(0),'★',t('Tesoro de Rubí','Ruby treasure'),t('Completa las diez misiones de Rubí.','Complete all ten Ruby missions.')],
  [s.visits>=7,'✦',t('Siete días','Seven days'),t('Juega en siete días diferentes.','Play on seven different days.')]
 ]
}
function selectRoom(id,items,value){
 const select=$(id)
 select.replaceChildren(...items.map(([v,label])=>new Option(label,v)))
 select.value=items.some(i=>i[0]===value)?value:items[0][0]
 return select.value
}
function renderPet(celebrate=false){
 if(!room.open)return
 const host=$('roomPet'),s=companionStats()
 const fallback=()=>{
  if(!room.open)return
  const img=new Image()
  img.src='coco-'+wear+'.webp';img.alt='Coco'
  host.replaceChildren(img)
 }
 const model=window.cocoModel
 const seated=roomPose==='sit'
 if(!model||model.failed||!model.show({host,dress:inventory.dress||'plain',hat:wear,prop:inventory.prop||'empty',
   angle:roomPose==='front'?0:326,seated,spin:celebrate&&s.stage===2&&!calmEffects(),reduced:calmEffects(),done:()=>{},fallback}))fallback()
 if(celebrate&&s.stage===0&&!calmEffects())animateUI(host,[{opacity:.55},{opacity:1}],330)
 if(celebrate&&s.stage===1&&!calmEffects())animateUI(host,[{transform:'translateY(0)'},{transform:'translateY(-7px)'},{transform:'none'}],420)
}
function renderRoom(){
 const t=roomText,s=companionStats(),count=Math.min(7,s.visits)
 const prize=roomRead('chest')
 $('roomTitle').textContent=t('Rincón de Coco','Coco’s corner')
 $('leaveRoom').setAttribute('aria-label',t('Cerrar','Close'))
 $('bondStage').textContent=['♡ '+t('Conocidas','New pals'),'♥ '+t('Amigas','Friends'),'✦ '+t('Inseparables','Best friends')][s.stage]
 $('roomHello').textContent=calmEffects()&&s.stage?t('¡Me alegra verte de nuevo!','So glad you are back!'):[s.returned?t('¡Qué bien que hayas vuelto!','So glad you came back!'):t('¡Hola! Soy Coco.','Hi! I’m Coco.'),t('¡Un salto de alegría por ti!','A happy hop for you!'),t('¡Mi mejor pirueta para ti!','My best spin for you!')][s.stage]
 const goal=s.stage?10:3
 $('bondMeter').max=goal;$('bondMeter').value=Math.min(goal,s.bond)
 $('bondMeter').setAttribute('aria-label',$('bondStage').textContent)
 $('bondTip').textContent=Math.min(s.bond,goal)+'/'+goal+' · '+t('Un punto por día jugado y por misión distinta superada.','One point per day played and per unique mission cleared.')
 $('poseText').textContent=t('Pose','Pose')
 $('placeText').textContent=t('Escenario','Scene')
 roomPose=selectRoom('roomPose',[['stand',t('De pie','Standing')],['sit',t('Sentada','Sitting')],['front',t('De frente','Facing you')]],roomRead('pose'))
 const scenes=[['sky',t('Cielo','Sky')],['reef',t('Arrecife','Reef')]]
 if(s.combo)scenes.push(['dusk',t('Ocaso','Dusk')])
 if(s.caught)scenes.push(['grove',t('Bosque','Grove')])
 if(chestWon(0))scenes.push(['ice',t('Hielo','Ice')])
 if(s.visits>=7&&prize)scenes.push(prize==='moon'?['night',t('Luna','Moon')]:['desert',t('Sol','Sun')])
 if(inventory.scene&&inventory.scene!=='auto'&&$(inventory.scene)&&!scenes.some(([id])=>id===inventory.scene))scenes.push([inventory.scene,t('Equipado','Equipped')])
 roomPlace=selectRoom('roomPlace',scenes,roomRead('place'))
 fitBackground($('roomScene'),{id:roomPlace})
 $('roomCard').classList.toggle('rose',s.visits>=2)
 $('roomToken').textContent=(s.visits>=7&&prize?(prize==='moon'?'☾':'☀'):'')+'★'.repeat(openedChests().length)
 $('returnTitle').textContent=t('Cofre de siete días','Seven-day chest')+' · '+count+'/7'
 $('visitDays').replaceChildren(...Array.from({length:7},(_,i)=>{
  const cell=document.createElement('span')
  cell.textContent=i<count?'✓':i===6?'♛':String(i+1)
  cell.classList.toggle('visited',i<count)
  cell.setAttribute('aria-label',t('Día ','Day ')+(i+1)+(i<count?t(' conseguido',' earned'):''))
  return cell
 }))
 $('returnTip').textContent=count===7?(prize?t('Cofre abierto. Tu escenario está en el selector.','Chest opened. Choose your scene above.'):t('Elige un escenario permanente. Solo puedes elegir uno.','Choose one permanent scene. You can pick only one.')):t('Coloca una pieza al día. No tienen que ser días seguidos. Al volver ganas el marco rosa.','Place one piece per day. Days need not be consecutive. Return to earn the rose frame.')
 $('chestChoices').hidden=count<7||!!prize
 $('roomMoon').textContent=t('☾ Luna','☾ Moon')
 $('roomSun').textContent=t('☀ Sol','☀ Sun')
 const tiles=memoryTiles(s)
 $('albumTitle').textContent=t('Recuerdos','Memories')+' · '+tiles.filter(a=>a[0]).length+'/6'
 $('roomAlbum').replaceChildren(...tiles.map(([ok,icon,title,why],i)=>{
  const b=document.createElement('button')
  b.className=ok?'earned':'locked'
  b.textContent=(ok?icon:'◇')+' '+title
  b.setAttribute('aria-label',title+(ok?t(', conseguido',', earned'):t(', por conseguir',', locked')))
  b.onclick=()=>showMemory(i,ok,title,why)
  return b
 }))
}
function closeMemory(){
 photoGeneration++
 $('memoryDetail').hidden=true
 $('rubyPhoto').removeAttribute('src');$('rubyPhoto').hidden=true
}
async function showMemory(i,ok,title,why){
 closeMemory()
 const token=photoGeneration,t=roomText
 $('memoryDetail').hidden=false
 $('hideMemory').setAttribute('aria-label',t('Cerrar recuerdo','Close memory'))
 const gifts=['',t('Marco rosa','Rose frame'),t('Escenario Ocaso','Dusk scene'),t('Escenario Bosque','Grove scene'),t('Escenario Hielo','Ice scene'),t('Cofre de elección','Choice chest')]
 $('memoryWhy').textContent=title+' · '+why+(ok?' ✓':'')+(gifts[i]?' · '+gifts[i]:'')
 $('memoryDetail').scrollIntoView({block:'nearest'})
 if(!ok||i!==0)return
 const image=$('rubyPhoto')
 image.alt=t('Coco en Isla Rubí','Coco on Ruby Island')
 image.hidden=false
 image.src='coco-'+wear+'.webp'
 try{
  const src=await rubyPortrait()
  if(token===photoGeneration)image.src=src
 }catch{
  if(token===photoGeneration)$('roomNotice').textContent=t('Vista previa. No se pudo guardar la foto local.','Preview only. Could not save the local photo.')
 }
 if(token===photoGeneration)$('memoryDetail').scrollIntoView({block:'nearest'})
}
// Keep the photo outside the quota used for saves. add() never replaces another tab's first photo.
async function rubyPortrait(){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('gemita.memories',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 const get=()=>new Promise((resolve,reject)=>{
  const req=db.transaction('photos').objectStore('photos').get('ruby')
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 try{
  const prior=await get()
  if(prior)return prior
  const dog=new Image();dog.src='coco-'+wear+'.webp';await dog.decode()
  const c=document.createElement('canvas');c.width=480;c.height=380
  const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,380)
  sky.addColorStop(0,'#812568');sky.addColorStop(.58,'#ffb075');sky.addColorStop(.59,'#16baba');sky.addColorStop(1,'#064871')
  g.fillStyle=sky;g.fillRect(0,0,480,380)
  g.fillStyle='#ffedba';g.beginPath();g.arc(362,125,54,0,7);g.fill()
  g.fillStyle='#ffcf91';g.beginPath();g.ellipse(240,323,218,40,0,0,7);g.fill()
  g.drawImage(dog,96,12,288,322)
  drawGem(g,22,248,0);drawGem(g,360,264,0)
  g.fillStyle='#fff';g.font='bold 25px system-ui';g.fillText('COCO  /  RUBÍ',20,39)
  const data=c.toDataURL('image/webp',.9)
  c.width=0
  await new Promise(resolve=>{
   const tx=db.transaction('photos','readwrite')
   tx.oncomplete=tx.onabort=resolve
   tx.objectStore('photos').add(data,'ruby')
  })
  const saved=await get()
  if(!saved)throw Error('photo')
  return saved
 }finally{db.close()}
}
async function chooseRoomPrize(choice){
 if(!navigator.locks){$('roomNotice').textContent=roomText('Guardado no disponible.','Saving unavailable.');return}
 try{
  await navigator.locks.request(roomKey+'chest',()=>{
   if(companionStats().visits<7||localStorage.getItem(roomKey+'chest')!==null)return
   if(roomSave('chest',choice))roomSave('place',choice==='moon'?'night':'desert')
  })
  renderRoom()
 }catch{progressWarning()}
}
$('roomMoon').onclick=()=>chooseRoomPrize('moon')
$('roomSun').onclick=()=>chooseRoomPrize('sun')
$('roomPose').onchange=e=>{if(roomSave('pose',e.target.value)){roomPose=e.target.value;renderPet()}}
$('roomPlace').onchange=e=>{if(roomSave('place',e.target.value))renderRoom()}
$('visitCoco').onclick=()=>{
 $('roomNotice').textContent='';companionDirty=true
 renderRoom();room.showModal();room.scrollTop=0;renderPet(true)
}
$('hideMemory').onclick=closeMemory
$('leaveRoom').onclick=()=>room.close()
room.addEventListener('close',()=>{
 if(room.open)return
 closeMemory();window.cocoModel?.show(null)
 $('roomPet').replaceChildren()
 $('roomScene').replaceChildren()
 delete $('roomScene').dataset.scene
})
window.addEventListener('coco-ready',()=>renderPet(true))
window.addEventListener('storage',e=>{
 if(e.key===null||[dailyPrefix,starPrefix,roomKey].some(k=>e.key.startsWith(k))){
  companionDirty=true
  if(!$('daily').hidden)refreshCompanion()
 }
})
companionReady=true
refreshCompanion()

;// Preview on a separate miniature. Never run the purchase path from here.
function closeTryPower(){
 $('tryPower').setAttribute('aria-expanded','false')
 $('trialBoard').hidden=true
 $('trialBoard').replaceChildren()
}
function renderTryPower(){
 closeTryPower()
 $('tryPower').hidden=powerPlaying
 $('tryPower').disabled=powerBusy
 $('tryPower').textContent=earlyText('▶ Ver ejemplo gratis','▶ Free preview')
 $('scout').hidden=!powerPlaying
 $('scout').disabled=powerBusy||!eligiblePower()
 $('scout').textContent=earlyText('✧ Exploradora · Pista gratis (asistida)','✧ Scout · Free hint (assisted)')
}
$('tryPower').onclick=()=>{
 if(powerPlaying||powerBusy)return
 const demo=$('trialBoard')
 if(!demo.hidden){closeTryPower();return}
 demo.hidden=false
 $('tryPower').setAttribute('aria-expanded','true')
 demo.setAttribute('aria-label',$('powerEffect').textContent)
 for(let y=0;y<3;y++)for(let x=0;x<5;x++){
  const tile=document.createElement('span')
  tile.textContent='◆'
  tile.className=(y===1||(!powerIndexUI&&x===2))?'trialHit':''
  demo.append(tile)
 }
}
// Only suggest an unobstructed horizontal slide followed by a hard drop.
// No random draws, rotation, points or changes to the live board.
function scoutPlan(){
 let best=null
 for(const sign of [1,-1]){
  for(let x=piece.x;x>=0&&x<8&&fits(x,piece.y);x+=sign){
   let y=piece.y
   while(fits(x,y+1))y++
   const board=grid.map(row=>row.slice()),hits=new Set()
   const cells=piece.cells.map(([a,b,k])=>[x+a,y+b,k])
   for(const [a,b,k] of cells)board[b][a]=k
   for(const [a,b,k] of cells){
    if(k>=STONE)continue
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
     const line=[b*8+a]
     for(const d of [1,-1]){
      for(let i=1;board[b+dy*i*d]?.[a+dx*i*d]===k;i++)line.push((b+dy*i*d)*8+a+dx*i*d)
     }
     if(line.length>=3)line.forEach(n=>hits.add(n))
    }
   }
   if(hits.size&&(!best||hits.size>best.hits.size||hits.size===best.hits.size&&Math.abs(x-piece.x)<Math.abs(best.delta)))
    best={cells,hits,delta:x-piece.x}
  }
 }
 return best
}
$('scout').onclick=()=>{
 if(!powerPlaying||powerBusy||!boxPower.open||!eligiblePower()||state!=='paused'||!piece||!$('home').hidden)return
 const t=earlyText,plan=scoutPlan()
 if(!plan){$('powerStatus').textContent=t('No veo un trío sin girar. Conservas tu ayuda.','No match without rotating. Your assist is still available.');return}
 if(savingBlocked||secondaryRun||!tabRevision||diskRevision!==tabRevision){progressWarning();return}
 const prior=questRun.helper
 questRun.helper=2
 checkpoint()
 let valid=false
 try{valid=tabRevision===diskRevision&&localStorage.getItem(sessionKey)===tabRevision&&JSON.parse(tabRevision).mission.helper===2}catch{}
 if(!valid){questRun.helper=prior;progressWarning();return}
 powerRender()
 $('powerOK').disabled=true
 $('goldChoice').disabled=$('airChoice').disabled=true
 const c=powerMap.getContext('2d')
 for(const [x,y,k] of plan.cells)drawGem(c,x*100,y*100,k)
 c.strokeStyle='#fffb8c';c.lineWidth=8
 for(const n of plan.hits)c.strokeRect(n%8*100+5,Math.floor(n/8)*100+5,90,90)
 const direction=plan.delta===0?'':Math.abs(plan.delta)+(plan.delta<0?' ← ':' → ')+ ' · '
 const hint=direction+t('Soltar sin girar','Drop without rotating')
 $('powerStatus').textContent=hint
 $('powerMap').setAttribute('aria-label',hint)
 $('scout').textContent=t('✓ Exploradora · Partida asistida','✓ Scout · Assisted game')
 $('powerEffect').textContent=t('Cierra y sigue las flechas.','Close and follow the arrows.')
 $('powerRules').textContent=t('Las gemas marcadas forman una combinación.','The highlighted gems make a match.')
 $('powerClose').focus({preventScroll:true})
}

;(()=>{
 const sync=()=>document.body.classList.toggle('rubyHome',!$('home').hidden&&!$('welcome').hidden)
 const observer=new MutationObserver(sync)
 for(const id of ['home','welcome'])observer.observe($(id),{attributes:true,attributeFilter:['hidden']})
 sync()
})()

;;(function simpleMenu(){
 const top=document.createElement('div'),info=document.createElement('button')
 top.id='rubyTop'
 info.id='rubyInfo'
 info.textContent='ⓘ Info'
 info.onclick=()=>$('help').click()
 const best=$('homeBest').parentElement
 top.append(info,$('preferencesButton'))
 $('welcome').prepend(top)
 best.id='rubyBest'
 $('gemLang').before(best,$('difficulty'))
 const links=document.createElement('div')
 links.id='rubyLinks'
 const language=document.createElement('button')
 language.id='rubyLanguage';language.onclick=()=>{$('preferencesButton').click();if($('languageChoices').hidden)$('gemLang').click()}
 links.append(language)
 $('welcome').append(links)
 for(const id of ['adventure','dailyButton','shopButton']){
  const btn=$(id),label=document.createElement('span')
  label.className='shortName'
  btn.append(label)
  for(const node of [...btn.childNodes])if(node.nodeType===3)node.remove()
 }
 function localize(){
  $('adventure').querySelector('.shortName').textContent=earlyText('Aventura','Adventure')
  $('dailyButton').querySelector('.shortName').textContent=earlyText('Desafíos','Challenges')
  $('shopButton').querySelector('.shortName').textContent=earlyText('Tienda','Shop')
  info.setAttribute('aria-label',earlyText('Cómo jugar','How to play'))
  language.textContent='🌐 '+languages[uiLanguage];info.textContent='ⓘ '+earlyText('Info','Info')
  language.setAttribute('aria-label',earlyText('Idioma','Language'))
  if(!$('start').classList.contains('resumeGame'))$('start').textContent=earlyText('▶ Jugar','▶ Play')
 }
 localize()
 window.addEventListener('gem-language',localize)
})()

;;(function mixer(){
 const controls=[]
 function labels(){
  for(const [caption,es,en] of controls)caption.textContent=earlyText(es,en)
 }
 for(const [type,es,en] of [['music','Volumen de música','Music volume'],['effects','Volumen de efectos','Effects volume']]){
  const label=document.createElement('label'),caption=document.createElement('span'),slider=document.createElement('input'),value=document.createElement('output')
  label.className='rubyMixer'
  slider.id='mix'+type
  slider.type='range'
  slider.min=0;slider.max=100;slider.step=1
  slider.value=rubyMix[type]
  value.textContent=slider.value+'%'
  slider.oninput=()=>{
   rubyMix[type]=Number(slider.value)
   value.textContent=slider.value+'%'
   if(volume)volume.gain.setTargetAtTime(muted?0:.32*rubyMix.effects/100,audio.currentTime,.015)
   if(musicBus)musicBus.gain.setTargetAtTime(.32*.42*rubyMix.music/100,audio.currentTime,.015)
  }
  slider.onchange=()=>{try{localStorage.setItem('gemitas.mix.'+type,slider.value)}catch{}}
  label.append(caption,value,slider)
  $(type==='music'?'track':'effects').after(label)
  controls.push([caption,es,en])
 }
 labels()
 window.addEventListener('gem-language',labels)
})()
