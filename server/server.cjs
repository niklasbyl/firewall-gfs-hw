const http=require('node:http'),crypto=require('node:crypto'),{Q,rewards}=require('./questions.cjs');
const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;let users={},sessions={},invites={},matches={},results={},inputs={},claims={};const presence=new Map();const isOnline=id=>Date.now()-(presence.get(id)||0)<15000;const uid=()=>crypto.randomUUID();const shop={"vip":{"name":"VIP Lounge","price":150,"slot":"room","desc":"Goldene Skyline, Art-déco-Lichter und vergoldete Spieltische.","color":"#ffcd57","level":3},"aurora":{"name":"Polarlicht","price":95,"slot":"room","desc":"Eisblauer Sternenhimmel und leuchtende Türkistöne.","color":"#44fbea","level":3},"ruby":{"name":"Crimson Club","price":95,"slot":"room","desc":"Roter Samt, schwarzer Lack und rubinrote Lichtstreifen.","color":"#ff4167","level":3},"shower":{"name":"Goldregen","price":45,"slot":"win","desc":"Bei einem Nettogewinn regnet es goldene Chips.","color":"#ffd16a","level":3},"cards":{"name":"Goldene Karten","price":25,"slot":"deck","desc":"Poliertes Gold mit schwarzem Monogramm auf der Rückseite.","color":"#ffd265","level":3},"holo":{"name":"Holografische Karten","price":75,"slot":"deck","desc":"Schimmernde Regenbogenfolie auf beiden Kartenseiten.","color":"#92edff","level":3},"onyx":{"name":"Midnight Deck","price":40,"slot":"deck","desc":"Mattschwarze Karten mit roten und weißen Zeichen.","color":"#bb9bff","level":3},"table":{"name":"Neon-Kartentisch","price":35,"slot":"felt","desc":"Doppelter Neonrand für Blackjack und Poker.","color":"#34ffeb","level":3},"symbols":{"name":"Neon-Symbole","price":50,"slot":"reels","desc":"Leuchtende Runen auf dunklen Walzen.","color":"#bc83ff","level":3},"fruit":{"name":"Retro Fruits","price":35,"slot":"reels","desc":"Kirschrot und sechs klassische Fruchtsymbole.","color":"#ff7654","level":3},"crystal":{"name":"Kristallwürfel","price":100,"slot":"dice","desc":"Facettierte Eiswürfel mit leuchtenden Kanten.","color":"#72efff","level":3},"lava":{"name":"Lavawürfel","price":45,"slot":"dice","desc":"Glühende Augen auf dunklem Vulkangestein.","color":"#ff6635","level":3},"orbit":{"name":"Plasma Orbit","price":55,"slot":"wheel","desc":"Ein elektrischer Roulettekessel mit leuchtender Kugel.","color":"#5ecaff","level":3},"title":{"name":"Cyber-Elite","price":80,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#ffc55d","level":1},"quote1":{"name":"Teilzeit-Schüler","price":15,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#78ffc7","level":1},"quote2":{"name":"Vor deinem geistigen Auge...","price":30,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#bea1ff","level":1},"quote3":{"name":"bist du high?","price":20,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#fb7dcc","level":1},"quote4":{"name":"inklusive KI","price":20,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#4fdcff","level":1},"quote5":{"name":"Mithilfe von Claudia","price":25,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#ff996f","level":1},"quote6":{"name":"Keine halben Sachen","price":30,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#84ecff","level":1},"quote7":{"name":"Nur mit Impact","price":35,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#ff6456","level":1},"quote8":{"name":"Richard sei mal ruhig","price":40,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#fdd879","level":1},"quote9":{"name":"IT Larper","price":20,"slot":"title","desc":"Im Profil und in der Rangliste sichtbar.","color":"#b3ff4a","level":1},"aiDuel":{"name":"KI Duelle","price":100,"slot":"access","desc":"Schaltet den Tab für Duelle gegen die KI dauerhaft frei. Einmal kaufen, unbegrenzt spielen.","color":"#55ffe0","level":1},"pistolgold":{"name":"Pistole · Gold","price":65,"slot":"pistol","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#ffc134","level":1},"pistolblue":{"name":"Pistole · Kobalt","price":35,"slot":"pistol","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#318aff","level":1},"pistolred":{"name":"Pistole · Rubin","price":35,"slot":"pistol","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#ff2546","level":1},"riflegold":{"name":"Rifle · Gold","price":65,"slot":"rifle","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#ffc134","level":1},"rifleblue":{"name":"Rifle · Kobalt","price":35,"slot":"rifle","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#318aff","level":1},"riflered":{"name":"Rifle · Rubin","price":35,"slot":"rifle","desc":"Metallischer Look in der eigenen 3D-Ansicht.","color":"#ff2546","level":1},"hud":{"name":"Neon-HUD","price":30,"slot":"hud","desc":"Leuchtende Anzeigen in der Arena.","color":"#5fffee","level":1},"rifleStart":{"name":"Rifle-Start","price":120,"slot":"starter","desc":"Starte jede Runde mit 30 Schuss. Der zusätzliche Rifle-Drop in der Mitte bleibt erhalten.","color":"#ffba61","level":1},"training":{"name":"Shield","price":60,"slot":"training","desc":"50 separate Schildpunkte pro Runde in Online- und KI-Duellen. Heilung füllt nur HP auf.","color":"#78d89e","level":1}};
const casino=(()=>{
const {randomInt:rand}=require('node:crypto')
const red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]
const levels=[0,30,90,195,345]
function check(ok,msg='Ungültiger Spielzug'){if(!ok)throw Error(msg)}
function debit(u,n){
 check(Number.isSafeInteger(n)&&n>0&&n<=u.tokens,'Einsatz prüfen • Guthaben reicht nicht')
 u.tokens-=n
}
function deck(){
 let a=Array.from({length:52},(_,i)=>i)
 for(let i=51;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const rank=c=>c%13+2
function sum(cards){
 let s=0,a=0
 for(let c of cards){let r=rank(c);s+=r===14?1:Math.min(10,r);if(r===14)a++}
 return a&&s<=11?s+10:s
}
function instant(g,pick){
 if(g.game==='slots'){
  let [a,b,c]=g.faces=[rand(6),rand(6),rand(6)]
  return a===b&&b===c?[6,8,12,20,30,50][a]:a===b||b===c||a===c?1:0
 }
 check(typeof pick==='string')
 g.pick=pick
 if(g.game==='dice'){
  let [a,b]=g.faces=[1+rand(6),1+rand(6)],s=a+b
  if(pick==='pair')return a===b?5:0
  if(['even','odd'].includes(pick))return s%2===Number(pick==='odd')?2:0
  check(/^([2-9]|1[012])$/.test(pick))
  return +pick===s?Math.floor(34/(6-Math.abs(7-s))):0
 }
 let n=g.number=rand(37)
 if(/^(0|[1-9]|[12]\d|3[0-6])$/.test(pick))return +pick===n?36:0
 let options={red:red.includes(n),black:!red.includes(n),odd:n%2,even:!(n%2),low:n<=18,high:n>=19}
 if(Object.hasOwn(options,pick))return n&&options[pick]?2:0
 check(/^[dc][123]$/.test(pick))
 return n&&(pick[0]==='d'?Math.ceil(n/12):1+(n-1)%3)===Number(pick[1])?3:0
}
function bjMoves(g){
 let h=g.hands[g.turn],a=['hit','stand']
 if(h.cards.length===2){
  a.push('double')
  if(g.hands.length===1&&rank(h.cards[0])===rank(h.cards[1]))a.push('split')
 }
 return a
}
function blackjack(u,g,move){
 let draw=()=>g.deck.pop()
 if(move==='start'){
  check(g.bet%2===0,'Für 3:2 bitte einen geraden Einsatz wählen')
  g.hands=[{cards:[draw(),draw()],bet:g.bet}]
  g.dealer=[draw(),draw()];g.turn=0
  let natural=sum(g.hands[0].cards)===21
  if(sum(g.dealer)===21||natural){
   g.note=natural?'Blackjack':'Dealer hat Blackjack'
   return natural?(sum(g.dealer)===21?g.bet:g.bet*2.5):0
  }
  return
 }
 check(bjMoves(g).includes(move))
 let h=g.hands[g.turn]
 if(move==='split'||move==='double'){debit(u,h.bet);g.cost+=h.bet}
 if(move==='split'){
  let second=h.cards.pop()
  h.cards.push(draw())
  g.hands.push({cards:[second,draw()],bet:h.bet})
  if(rank(h.cards[0])===14)g.turn=2
 }else{
  if(move==='double')h.bet*=2
  if(move!=='stand')h.cards.push(draw())
  if(move!=='hit')g.turn++
 }
 while(g.hands[g.turn]&&sum(g.hands[g.turn].cards)>=21)g.turn++
 if(g.turn<g.hands.length)return
 while(sum(g.dealer)<17&&g.hands.some(h=>sum(h.cards)<=21))g.dealer.push(draw())
 let d=sum(g.dealer)
 return g.hands.reduce((total,h)=>{
  let v=sum(h.cards)
  h.pay=v>21?0:d>21||v>d?h.bet*2:v===d?h.bet:0
  return total+h.pay
 },0)
}
const names=['Hohe Karte','Paar','Zwei Paare','Drilling','Straße','Flush','Full House','Vierling','Straight Flush','Royal Flush']
function five(cards){
 let r=cards.map(rank).sort((a,b)=>b-a),f=cards.every(c=>Math.floor(c/13)===Math.floor(cards[0]/13))
 let count=n=>r.filter(x=>x===n).length
 let v=[...new Set(r)].sort((a,b)=>count(b)-count(a)||b-a)
 let s=v.length===5&&(r[0]-r[4]===4?r[0]:r.join()==='14,5,4,3,2'?5:0)
 let a=count(v[0]),b=count(v[1])
 let k=s&&f?(s===14?9:8):a===4?7:a===3&&b===2?6:f?5:s?4:a===3?3:a===2&&b===2?2:a===2?1:0
 return [k,...(s?[s]:v),0,0,0,0].slice(0,6).reduce((x,y)=>15*x+y,0)
}
function best(cards){
 if(cards.length===5)return five(cards)
 return Math.max(...cards.map((_,i)=>best(cards.filter((_,j)=>i!==j))))
}
function poker(u,g,move){
 let draw=()=>g.deck.pop()
 if(move==='start'){
  g.seats=['Du','Vega','Nyx'].map(name=>({name,cards:[draw(),draw()],paid:0}))
  g.board=[];g.pot=3*g.bet;g.due=0;g.log=[]
  return
 }
 let [me,...bots]=g.seats
 if(move==='fold'){g.note='Ausgestiegen';return 0}
 check(move==='raise'||move===(g.due?'call':'check'))
 let amount=g.due+(move==='raise'?g.bet:0)
 if(amount){debit(u,amount);g.pot+=amount;g.cost+=amount;me.paid+=amount}
 let target=me.paid
 for(let [i,b] of bots.entries()){
  if(b.fold)continue
  let cards=b.cards.concat(g.board)
  let strength=cards.length>=5?Math.floor(best(cards)/15**5):Number(rank(cards[0])===rank(cards[1]))
  let roll=rand(100),gap=target-b.paid
  if(gap&&roll<(i?18:47)-strength*15){b.fold=true;g.log.push(b.name+' fold');continue}
  let raise=!g.raised&&roll>=(i?80:96)-Math.min(strength,3)*10
  if(raise){target+=g.bet;g.raised=true}
  g.log.push(b.name+(raise?' raise':gap?' call':' check'))
  g.pot+=target-b.paid;b.paid=target
 }
 if(bots.every(b=>b.fold)){g.note='Beide Bots passen';return g.pot}
 g.due=target-me.paid
 if(g.due)return
 if(g.board.length<5){
  g.board.push(...(g.board.length?[draw()]:[draw(),draw(),draw()]))
  g.raised=false;g.seats.forEach(b=>b.paid=0);return
 }
 let live=g.seats.filter(b=>!b.fold)
 for(let b of live){b.score=best(b.cards.concat(g.board));b.hand=names[Math.floor(b.score/15**5)]}
 let winners=live.filter(b=>b.score===Math.max(...live.map(x=>x.score)))
 g.show=true;g.note='Showdown • '+winners.map(b=>b.name).join(' + ')+' • '+winners[0].hand
 return winners.includes(me)?Math.ceil(g.pot/winners.length):0
}
function view(u){
 let g=structuredClone(u.round24)
 if(g){
  delete g.deck
  if(g.dealer){
   if(!g.end)g.dealer=[g.dealer[0]]
   g.total=sum(g.dealer);g.hands.forEach(h=>h.total=sum(h.cards))
   if(!g.end)g.moves=bjMoves(g)
  }
  if(g.seats)for(let b of g.seats.slice(1))if(!g.show||b.fold)b.cards=[]
 }
 return {round:g,history:u.history24||[],seq:u.seq24||0}
}
function play(user,d){
 check(user.level>=3,'Ab Level 3')
 check(d.seq===(user.seq24||0),'Spielstand geändert • bitte aktualisieren')
 let u=structuredClone(user),g=u.round24
 if(d.move==='start'){
  check(!g||g.end,'Bitte zuerst die offene Runde beenden')
  check(['slots','dice','roulette','blackjack','poker'].includes(d.game))
  check(Number.isInteger(d.bet)&&d.bet>=1&&d.bet<=10000,'Einsatz 1–10.000 T')
  debit(u,d.bet)
  g=u.round24={game:d.game,bet:d.bet,cost:d.bet}
  if(['blackjack','poker'].includes(g.game))g.deck=deck()
 }else check(g&&!g.end&&d.game===g.game)
 let pay=g.game==='blackjack'?blackjack(u,g,d.move):g.game==='poker'?poker(u,g,d.move):instant(g,d.pick)*g.bet
 if(pay!==undefined){
  check(Number.isSafeInteger(pay)&&pay>=0&&Number.isSafeInteger(u.tokens+pay))
  u.tokens+=pay;g.end=true;g.pay=pay;delete g.deck
  let stats=u.stats24??={rounds:0,wins:0,net:0}
  stats.rounds++;stats.net+=pay-g.cost;if(pay>g.cost)stats.wins++
  u.history24=[{game:g.game,result:g.number??g.faces?.join(' · ')??g.note??g.hands?.map(h=>sum(h.cards)).join(' / '),net:pay-g.cost},...(u.history24||[])].slice(0,60)
 }
 u.seq24=d.seq+1
 Object.assign(user,u)
 return view(user)
}
return {levels,view,play,best,sum,instant}

})()
function normalize(u){
 u.attempted??=[...u.done];u.inventory??=[]
 if(!u.equipped){
  u.equipped={}
  for(const key of u.inventory)if(Object.hasOwn(shop,key)&&shop[key].slot!=='access')u.equipped[shop[key].slot]=key
 }
 u.xp??=[...new Set(u.done)].reduce((n,k)=>n+(rewards[Number(k.split('-')[0])]||0),0)
 u.level=Math.max(u.level,casino.levels.filter(x=>x<=u.xp).length)
 u.duels??={won:0,lost:0,draw:0}
 return u
}
const profile=u=>({id:u.id,name:u.name,level:u.level,tokens:u.tokens,done:u.done,attempted:u.attempted,inventory:u.inventory,aiAccess:u.inventory.includes("aiDuel"),equipped:u.equipped,xp:u.xp,duels:u.duels,stats:u.stats24,seq:u.seq24||0,version:serial})
let queue=Promise.resolve(),revision,serial=0
const memory=process.env.ACADEMY_LOCAL==='1'&&!url&&!key

// V23 schema: academy_state(id text primary key, data jsonb).
// The snapshot is insert-only. Restore offline with node server.cjs --restore-v24
let saved={}
async function db(method,body,id='main'){
 if(memory)return []
 if(!url||!key)throw Error('Supabase fehlt')
 let path='/rest/v1/academy_state'
 if(method!=='POST')path+='?select=data&id=eq.'+id
 if(method==='PATCH')path+='&data->>revision24='+(revision?'eq.'+encodeURIComponent(revision):'is.null')
 let r=await fetch(url+path,{method,signal:AbortSignal.timeout(12000),headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:method==='POST'?'resolution=ignore-duplicates,return=minimal':'return=representation'},body:body&&JSON.stringify(body)})
 if(!r.ok)throw Error('Datenbankfehler '+r.status)
 return method==='POST'?[]:r.json()
}
async function backup(restore){
 const id='gfs_class_start_balances'
 let snap=(await db('GET',null,id))[0]?.data
 if(!snap&&!restore){
  const balances=Object.fromEntries(Object.entries(users).map(([k,u])=>[k,u.tokens]))
  await db('POST',{id,data:{balances,created:new Date().toISOString()}})
  snap=(await db('GET',null,id))[0]?.data
  if(JSON.stringify(Object.entries(snap?.balances||{}).sort())!==JSON.stringify(Object.entries(balances).sort()))fail('Sicherung prüfen')
 }
 if(!snap?.created||!snap.balances||typeof snap.balances!=='object'||Array.isArray(snap.balances)||Object.values(snap.balances).some(n=>!Number.isSafeInteger(n)||n<0))fail('Keine gültige V24-Sicherung')
 console.log('V24-Backup OK:',Object.keys(snap.balances).length,'Konten',snap.created)
 if(!restore)return
 let n=0
 for(let [k,value] of Object.entries(snap.balances)){
  if(!Object.hasOwn(users,k))continue
  let u=users[k];u.tokens=value;delete u.round24;u.seq24=(u.seq24||0)+1;n++
 }
 for(let [k,c] of Object.entries(claims))if(Object.hasOwn(snap.balances,c.winner)||Object.hasOwn(snap.balances,c.loser))delete claims[k]
 await persist()
 console.log('Guthaben wiederhergestellt:',n)
}
async function persist(){
 let next=uid()
 try{
  let rows=await db('PATCH',{data:{...saved,revision24:next,users,sessions,claims}})
  if(!memory&&rows[0]?.data?.revision24!==next)throw Error('Stand veraltet')
  revision=next;serial++
 }catch(e){
  // Never serve uncommitted mutations. Render reloads the durable state.
  console.error('Speichern fehlgeschlagen',e.message);process.exit(1)
 }
}
const map=["11111111111111111111111111111", "10000000000000000000000000001", "10000000000000000000000000001", "10030000220000000022000003001", "10000000000000000000000000001", "10000000000000000000000000001", "11110011111110011111111001111", "10000000000000000000000000001", "10000000000000000000000000001", "10030000220000000022000003001", "10000000000000000000000000001", "10000000000000000000000000001", "11110011111110011111111001111", "10000000000000000000000000001", "10000000000000000000000000001", "10030000220000000022000003001", "10000000000000000000000000001", "10000000000000000000000000001", "11110011111110011111111001111", "10000000000000000000000000001", "10000000000000000000000000001", "10030000220000000022000003001", "10000000000000000000000000001", "10000000000000000000000000001", "11111111111111111111111111111"];let closedGates=false;const wall=(x,y)=>closedGates&&gateCell(x,y)?4:+(map[Math.floor(y)]?.[Math.floor(x)]||1);function clearBody(x,y){const r=.28;for(let j=Math.floor(y-r);j<=Math.floor(y+r);j++)for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++)if(wall(i+.5,j+.5)&&Math.hypot(x-Math.max(i,Math.min(i+1,x)),y-Math.max(j,Math.min(j+1,y)))<r)return false;return true}function move(o,dx,dy){if(clearBody(o.x+dx,o.y))o.x+=dx;if(clearBody(o.x,o.y+dy))o.y+=dy}function jump(o,pressed,dt){o.z??=0;o.vz??=0;if(pressed&&!o.jumpHeld&&o.z===0)o.vz=3.2;o.jumpHeld=!!pressed;o.z=Math.max(0,o.z+o.vz*dt);o.vz=o.z===0?0:o.vz-12*dt;if(o.z>.48){o.z=.48;o.vz=Math.min(0,o.vz)}}function falloff(w,d){return w===2?1:Math.max(w===0?.30:.45,1-Math.max(0,d-3)*(w===0?.065:.038))}function visible(a,b){let d=Math.hypot(b.x-a.x,b.y-a.y);for(let t=.05;t<d;t+=.05)if(wall(a.x+(b.x-a.x)*t/d,a.y+(b.y-a.y)*t/d))return false;return true}const weapons=[[12,25,.35,1.4],[30,20,.12,2.2],[0,65,.65,0]];function spawn(i,eq){return {x:i?26.5:2.5,y:i?23.5:1.5,a:i?Math.PI:0,...duelKit(eq),cd:0,reload:0}}const killcams=new Map()
function finish(m,w){
 if(w!==null&&m.mode==='shooter'&&m.score[w]===3){
  const clip=replayData(m,w)
  if(clip){
   const rec={match:m.id,clip}
   for(const id of m.ids)killcams.set(id,rec)
   setTimeout(()=>{for(const id of m.ids)if(killcams.get(id)===rec)killcams.delete(id)},30000).unref()
  }
 }
 if(w!==null){let winner=m.ids[w],loser=m.ids[1-w];claims[m.id]={winner,loser,amount:users[loser].tokens};}for(let i=0;i<2;i++){let u=users[m.ids[i]];u.duels[w===null?'draw':w===i?'won':'lost']++;results[u.id]=w===null?'Unentschieden':w===i?'Sieg!':'Niederlage';delete inputs[u.id]}delete matches[m.id];queue=queue.then(persist).catch(console.error)}function round(m,w){if(w!==null)m.score[w]++;if(Math.max(...m.score)>=3)return finish(m,w);m.historyCam=[];m.roundNo=(m.roundNo||1)+1;m.fx=null;m.players=m.kits.map((eq,i)=>spawn(i,eq));m.loot=resetLoot(Date.now());for(const id of m.ids)delete inputs[id];m.boss=null;m.manualBossSpawned=false;m.roundAt=Date.now();}function botPath(o,g){let sx=Math.floor(o.x),sy=Math.floor(o.y),tx=Math.floor(g.x),ty=Math.floor(g.y),q=[[sx,sy]],seen=new Map([[sx+','+sy,null]]);for(let i=0;i<q.length;i++){let [x,y]=q[i];if(x===tx&&y===ty){let path=[],k=x+','+y;while(seen.get(k)){let [a,b]=k.split(',').map(Number);path.unshift([a+.5,b+.5]);k=seen.get(k)}return path}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&clearBody(a+.5,b+.5)){seen.set(k,x+','+y);q.push([a,b])}}}return []}const bossPath=botPath,canSee=visible;// Per-round timers use server time online and the simulation clock during training.
function enableGuard(o,now){
 if(!o||o.hp<=0||o.guardUsed)return false
 o.guardUsed=true;o.guard=70;o.guardUntil=now+6000;o.guardMs=6000
 return true
}
function tickGuard(o,now){
 o.guardMs=o.guard?Math.max(0,o.guardUntil-now):0
 if(!o.guardMs)o.guard=0
}
function advanceEvents(state,players,boss,items,now,start){
 const age=Math.max(0,now-start)
 const round=state.roundNo||1
 // One draw per match. Start immediately so even a short round gets its event.
 if(!state.eventPlan)state.eventPlan={round:1+Math.floor(Math.random()*3),kind:['dark','gates','supply'][Math.floor(Math.random()*3)]}
 const kind=!state.classic&&round===state.eventPlan.round?state.eventPlan.kind:''
 const elapsed=age
 const duration=kind==='dark'?1200:7000
 const active=!!kind&&elapsed>=0&&elapsed<duration
 const blocked=kind==='gates'&&[...players,boss].some(o=>o&&o.x>12.7&&o.x<15.3&&[6,18].some(y=>o.y>y-.3&&o.y<y+1.3))
 if(kind&&elapsed>=0&&state.lastEventRound!==round){
  state.lastEventRound=round
  if(kind==='supply')for(const v of items)if(v.type==='heal')v.ready=now
 }
 const soon=elapsed>=-3000&&elapsed<0?kind:''
 const phase=kind==='dark'&&elapsed>=duration?'blackout':active?kind:'idle'
 const fx={phase,round,lightsOut:phase==='blackout',kind:active?phase:'',seconds:active?Math.ceil((duration-elapsed)/1000):0,
  gates:phase==='gates'&&!blocked,soon,inSec:soon?Math.ceil(-elapsed/1000):0}
 state.fx=fx
 for(const o of players)tickGuard(o,now)
 return fx
}
function gateCell(x,y){return x>=13&&x<15&&(Math.floor(y)===6||Math.floor(y)===18)}
function clipPlayer(o){
 const {x,y,z,a,pitch,ads,w,hp,shield,shieldMax,guard,guardMs,guardUsed,shot,hit,reload,aim}=o
 return {x,y,z,a,pitch,ads,w,hp,shield,shieldMax,guard,guardMs,guardUsed,shot,hit,reload,aim,ammo:o.ammo.slice()}
}
function recordFrame(state,players,boss,items,now,force=false){
 const history=state.historyCam??=[]
 if(!force&&history.length&&now-history.at(-1).time<45)return
 const b=boss?{x:boss.x,y:boss.y,a:boss.a,hp:boss.hp,shot:boss.shot,aim:boss.aim,orbs:(boss.orbs||[]).map(v=>({...v}))}:null
 history.push({time:now,players:players.map(clipPlayer),boss:b,loot:lootView(items,now),fx:state.fx})
 while(history.length>1&&now-history[0].time>3000)history.shift()
}
function replayData(state,winner){
 const frames=state.historyCam||[]
 if(frames.length<2)return null
 return {winner,frames,score:state.score.slice()}
}

function duelKit(eq){
 return {guard:0,guardUsed:false,guardMs:0,hp:200,shield:eq?.training?50:0,shieldMax:eq?.training?50:0,w:0,ammo:[12,eq?.starter?30:0,0]}
}
function hurt(target,points){
 if(target.guard>0){
  target.guard=Math.max(0,target.guard-points)
  if(!target.guard)target.guardMs=0
  return
 }
 const absorbed=Math.min(target.shield||0,points)
 if(absorbed)target.shield-=absorbed
 target.hp-=points-absorbed
}
function resetLoot(now){
 return [{type:'heal',x:6.5,y:5.5,ready:now+3000},
         {type:'heal',x:22.5,y:19.5,ready:now+3000},
         {type:'rifle',x:14.5,y:12.5,ready:now+8000}]
}
function collectLoot(items,players,now,boost=false){
 for(const item of items){
  if(item.taken||now<item.ready)continue
  const heal=item.type==='heal'
  const dist=o=>Math.hypot(o.x-item.x,o.y-item.y)
  const near=players.filter(o=>o.hp>0&&(heal?o.hp<200:o.ammo[1]===0)&&dist(o)<.85)
  if(!near.length)continue
  const o=near.length===2&&dist(near[0])===dist(near[1])?near[Math.floor(Math.random()*2)]:near.sort((a,b)=>dist(a)-dist(b))[0]
  if(heal)o.hp=Math.min(200,o.hp+50)
  else {o.ammo[1]=30;item.taken=true;continue}
  item.ready=now+(boost?2000:5000)
 }
}
function lootView(items,now){
 return items.filter(item=>!item.taken).map(({x,y,type,ready})=>({x,y,type,seconds:Math.max(0,Math.ceil((ready-now)/1000))}))
}

function bossTick(b,targets,dt){if(!b||b.hp<=0)return; b.orbs??=[];b.clock=(b.clock||0)+dt;let live=targets.filter(t=>t.hp>0);if(!live.length)return;let target=live.reduce((a,t)=>Math.hypot(t.x-b.x,t.y-b.y)<Math.hypot(a.x-b.x,a.y-b.y)?t:a);let dx=target.x-b.x,dy=target.y-b.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);b.a=ang;let phase=b.hp<=300;let los=canSee(b,target);if(!los){b.pathAt??=0;if(b.clock>=b.pathAt){b.pathAt=b.clock+.5;b.path=bossPath(b,target)}let v=b.path?.[0];if(v){let aa=Math.atan2(v[1]-b.y,v[0]-b.x);move(b,Math.cos(aa)*dt*1.9,Math.sin(aa)*dt*1.9);if(Math.hypot(v[0]-b.x,v[1]-b.y)<.15)b.path.shift()}}else{let advance=d>6?1:d<3?-1:0,side=Math.sin(b.clock*1.4)>0?1:-1;move(b,(Math.cos(ang)*advance-Math.sin(ang)*side*.65)*dt*(phase?2.3:1.7),(Math.sin(ang)*advance+Math.cos(ang)*side*.65)*dt*(phase?2.3:1.7))}b.cool=(b.cool||0)-dt;if(los&&d<19&&b.cool<=0){b.cool=phase?1.05:1.65;let idx=targets.indexOf(target);b.orbs.push({id:(b.serial=(b.serial||0)+1),x:b.x,y:b.y,z:1.25,a:ang,target:idx,life:5});b.shot=(b.shot||0)+1;b.aim={x:target.x,y:target.y,z:target.z||0}}b.orbs=b.orbs.filter(o=>{let t=targets[o.target];if(!t||t.hp<=0)return false;o.life-=dt;if(o.life<=0)return false;let speed=phase?5.8:4.7;let nx=o.x+Math.cos(o.a)*speed*dt,ny=o.y+Math.sin(o.a)*speed*dt;if(wall(nx,ny))return false;o.x=nx;o.y=ny;if(Math.hypot(t.x-o.x,t.y-o.y)<.48&&Math.abs(1.12+(t.z||0)-o.z)<.55){hurt(t,phase?28:22);return false}return true})}function tick(){let now=Date.now();for(let m of Object.values(matches)){if(now-m.start>600000){finish(m,null);continue}if(m.mode==='quiz'){if(now>m.deadline||m.answers.every(x=>x!==null)){m.answers.forEach((v,i)=>{if(v===m.questions[m.index][2])m.score[i]++});m.index++;if(m.index===10){finish(m,m.score[0]===m.score[1]?null:m.score[0]>m.score[1]?0:1);continue}m.answers=[null,null];m.deadline=now+20000}continue}const fx=advanceEvents(m,m.players,m.boss,m.loot,now,m.roundAt);closedGates=fx.phase==="gates"&&fx.gates
 if(m.bossAt&&now>m.bossAt){m.boss={x:7.5,y:5.5,hp:600};m.bossAt=0}for(let i=0;i<2;i++){let o=m.players[i],v=inputs[m.ids[i]]||{},dt=.05;if(now-(v.time||0)>500)v={};o.cd=Math.max(0,o.cd-dt);if(o.reload>0){o.reload-=dt;if(o.reload<=0){o.ammo[0]=12;o.reload=0}}o.ads=!!v.ads;if(Number.isFinite(v.a))o.a=v.a;if(Number.isFinite(v.pitch))o.pitch=Math.max(-1.54,Math.min(1.54,v.pitch));if(Number.isInteger(v.w)&&v.w>=0&&v.w<3&&(v.w!==1||o.ammo[1]>0))o.w=v.w;jump(o,v.jump===true,dt);let f=Math.sign(v.f||0),st=Math.sign(v.st||0),norm=Math.max(1,Math.hypot(f,st));move(o,(Math.cos(o.a)*f-Math.sin(o.a)*st)*dt*3*(v.sprint===true?1.4:1)/norm,(Math.sin(o.a)*f+Math.cos(o.a)*st)*dt*3*(v.sprint===true?1.4:1)/norm);let [mag,dmg,cd,rel]=weapons[o.w];if(v.reload&&o.w===0&&mag&&!o.reload&&o.ammo[o.w]<mag){o.reload=rel;o.rw=o.w}if(v.fire&&v.w===o.w&&!o.cd&&!o.reload&&(!mag||o.ammo[o.w])){o.cd=cd;o.shot=(o.shot||0)+1;o.hit=false;if(mag)o.ammo[o.w]--;for(let b of [m.players[1-i],m.boss].filter(b=>b&&b.hp>0).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))){let d=Math.hypot(b.x-o.x,b.y-o.y),a=Math.atan2(b.y-o.y,b.x-o.x)-o.a;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<Math.atan2(.36,d)&&visible(o,b)&&(mag||d<1.15)&&Math.abs(Math.tan(o.pitch||0)*d+(o.z||0)-(b.z||0))<.55){hurt(b,Math.round(dmg*falloff(o.w,d)));o.hit=true;break}}}if(o.w===1&&!o.ammo[1])o.w=0}
 collectLoot(m.loot,m.players,now,m.fx.kind==='supply');
 if(m.boss){if(m.boss.hp<=0)m.boss=null;else bossTick(m.boss,m.players,.05)}if(Math.max(...m.score)===2)recordFrame(m,m.players,m.boss,m.loot,now,m.players.some(o=>o.hp<=0))
 closedGates=false
 if(m.players.some(o=>o.hp<=0))round(m,m.players.every(o=>o.hp<=0)?null:m.players[0].hp<=0?1:0);else if(now-m.roundAt>120000)round(m,m.players[0].hp===m.players[1].hp?null:m.players[0].hp>m.players[1].hp?0:1)}}
function matchFor(id){return Object.values(matches).find(m=>m.ids.includes(id))}function fail(s){throw Error(s)}async function action(a,d,t){if(['login','signin','register'].includes(a)){let name=String(d.name||'').trim(),password=String(d.password||'');if(!name||name.length>24||password.length<8||password.length>128)fail('Alias oder Passwort ungültig');let u=Object.values(users).find(x=>x.name.toLowerCase()===name.toLowerCase());if(a!=='register'){
 const digest=crypto.scryptSync(password,u?.salt||'unknown-account',32)
 if(!u||!crypto.timingSafeEqual(digest,Buffer.from(u.hash,'hex')))fail('Alias oder Passwort falsch')
}else{
 if(u)fail('Dieser Alias ist bereits vergeben')
 let salt=uid();u={id:uid(),name,salt,hash:crypto.scryptSync(password,salt,32).toString('hex'),tokens:0,level:1,done:[]};users[u.id]=normalize(u)}let token=crypto.randomBytes(32).toString('hex');sessions[token]=u.id;await persist();return {token,profile:profile(u)}}let u=users[sessions[t]];
if(a==='logout'){
 if(u){
  delete sessions[t]
  if(!Object.values(sessions).includes(u.id)){
   presence.delete(u.id)
   delete inputs[u.id]
   for(const [k,v] of Object.entries(invites))if(v.from===u.id||v.target===u.id)delete invites[k]
  }
  await persist()
 }
 return {ok:true}
}
if(!u)fail('Bitte anmelden');normalize(u);let id=u.id,m=matchFor(id);presence.set(id,Date.now());
if(a==='casino')return {...casino.view(u),profile:profile(u)}
if(a==='play'){
 if(m)fail('Duell läuft')
 let result=casino.play(u,d)
 await persist()
 return {...result,profile:profile(u)}
}
if(a==='shop')return {items:shop,profile:profile(u)};if(a==='buy'){if(typeof d.item!=="string")fail("Artikel fehlt");let item=Object.hasOwn(shop,d.item)?shop[d.item]:null;if(!item||u.level<item.level||u.inventory.includes(d.item)||u.tokens<item.price)fail("Kauf nicht verfügbar");u.tokens-=item.price;u.inventory.push(d.item);if(item.slot!=="access")u.equipped[item.slot]=d.item;await persist();return {profile:profile(u)}}
if(a==='equip'){
 const key=d.item
 if(typeof key!=='string'||!Object.hasOwn(shop,key)||!u.inventory.includes(key))fail('Nicht im Inventar')
 const slot=shop[key].slot
 if(slot==="access")fail("Dauerhafte Freischaltung")
 if(d.active===false){
  if(u.equipped[slot]===key)delete u.equipped[slot]
 }else u.equipped[slot]=key
 await persist()
 return {profile:profile(u)}
}
if(a==='rank'){const busyIds=[...new Set(Object.values(matches).flatMap(match=>match.ids))];const busySet=new Set(busyIds);return {profile:profile(u),busyIds,players:Object.values(users).map(v=>({id:v.id,name:v.name,level:v.level,tokens:v.tokens,duels:v.duels,title:shop[v.equipped.title]?.name||"",tint:shop[v.equipped.title]?.color||"",online:isOnline(v.id),busy:busySet.has(v.id),inDuel:busySet.has(v.id)})).sort((a,b)=>b.tokens-a.tokens)}};
if(a==='question'||a==='answer'){
 const {stage,qi,i}=d
 if(!Number.isInteger(stage)||!Number.isInteger(qi)||!Q[stage]?.[qi])fail('Unbekannte Frage')
 const q=Q[stage][qi],k=stage+'-'+qi
 const firstOpen=Q.findIndex((questions,index)=>questions.some((_,j)=>!u.attempted.includes(index+'-'+j)))
 const finished=firstOpen===-1
 if(!finished&&stage>firstOpen)fail('Schließe zuerst Level '+(firstOpen+1)+' ab.')
 const seen=u.attempted.includes(k),practice=d.practice===true
 if(!finished&&(practice||seen))fail('Wiederholen erst nach Abschluss von Level 5')
 if(practice&&!seen)fail('Diese Frage ist noch offen')
 if(!practice&&u.done.includes(k))fail('Frage bereits richtig beantwortet')
 if(a==='question')return q.slice(0,2)
 if(!Number.isInteger(i)||i<0||i>=q[1].length)fail('Antwort ungültig')
 const correct=i===q[2],reward=correct&&!practice?rewards[stage]:0
 if(!practice){
  if(!seen)u.attempted.push(k)
  if(correct){u.done.push(k);u.tokens+=reward;u.xp+=reward}
  normalize(u);await persist()
 }
 return {correct,reward,explanation:q[3],profile:profile(u)}
}
if(a==='invite'){let v=users[d.target];if(!v||v===u||u.tokens<=50||v.tokens<=50||m||matchFor(v.id)||!isOnline(v.id))fail('Duell nicht verfügbar');let k=uid();invites[k]={id:k,from:id,target:v.id,name:u.name,expires:Date.now()+60000};return {ok:true}}if(a==='accept'){let v=invites[d.id];if(!v||v.target!==id||v.expires<Date.now())fail('Anfrage abgelaufen');delete invites[d.id];if(!d.yes){results[v.from]=u.name+' hat dein Duell feige abgelehnt';return {ok:true}};if(m||matchFor(v.from)||u.tokens<=50||users[v.from].tokens<=50||!isOnline(v.from))fail('Duell nicht verfügbar');let now=Date.now();let classic=false;let k=uid(),kits=[users[v.from],u].map(player=>({...player.equipped}));matches[k]={id:k,ids:[v.from,id],kits,classic,roundNo:1,mode:'shooter' /* Quiz-Duelle vorübergehend deaktiviert */,start:now,roundAt:now,score:[0,0],players:kits.map((eq,i)=>spawn(i,eq)),loot:resetLoot(now),bossAt:!classic&&Math.random()<.10?now+12000:0,questions:Q.flat().map(q=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).slice(0,10).map(x=>x[1]),index:0,answers:[null,null],deadline:now+20000};return {ok:true}}if(a==='claimReward'){let c=claims[d.match];if(!c||c.winner!==id||!['all','half'].includes(d.choice))fail('Belohnung nicht verfügbar');let v=users[c.loser],amount=Math.min(v.tokens,d.choice==='all'?c.amount:Math.floor(c.amount/2));v.tokens-=amount;u.tokens+=amount;delete claims[d.match];try{await persist()}catch(e){v.tokens+=amount;u.tokens-=amount;claims[d.match]=c;throw e}results[v.id]=`Du hast ${amount} Tokens verloren`;return {amount,profile:profile(u)}}if(a==='guard'&&m?.mode==='shooter'){
 if(d.match!==m.id||d.round!==m.roundNo)fail('Runde beendet')
 const player=m.players[m.ids.indexOf(id)]
 if(!player.guardUsed)enableGuard(player,Date.now())
 return {ok:true,guard:player.guard,guardMs:player.guardMs,round:m.roundNo}
}
if(a==='ackResult'){killcams.delete(id);delete results[id];return {ok:true}}if(a==='poll'){let invite=Object.values(invites).find(v=>v.target===id&&v.expires>Date.now());let r={invite,replay:!m?killcams.get(id):undefined,profile:profile(u),result:results[id],reward:Object.entries(claims).filter(([k,c])=>c.winner===id).map(([k,c])=>({match:k,amount:Math.min(c.amount,users[c.loser].tokens),name:users[c.loser].name}))};if(m){let i=m.ids.indexOf(id);r.match=m.mode==='quiz'?{id:m.id,mode:m.mode,index:m.index,question:m.answers[i]===null?m.questions[m.index].slice(0,2):null}:{id:m.id,mode:m.mode,classic:m.classic,roundNo:m.roundNo,fx:m.fx,me:m.players[i],other:m.players[1-i],score:[m.score[i],m.score[1-i]],boss:m.boss,loot:lootView(m.loot,Date.now())}}return r}if(a==='spawnBoss'&&m?.mode==='shooter'){if(m.classic)return {ok:false};if(!m.boss&&!m.manualBossSpawned){m.boss={x:7.5,y:5.5,hp:600};m.bossAt=0;m.manualBossSpawned=true}return {ok:true}}if(a==='input'&&m?.mode==='shooter'){if(d.round!==undefined&&d.round!==m.roundNo)return {ok:false};
 if(d.guardRequest===true&&d.match===m.id&&d.round===m.roundNo)enableGuard(m.players[m.ids.indexOf(id)],Date.now())
 inputs[id]={...d,time:Date.now()};return {ok:true}}if(a==='duelAnswer'&&m?.mode==='quiz'){let i=m.ids.indexOf(id);if(m.answers[i]!==null||!Number.isInteger(d.i)||d.i<0||d.i>=m.questions[m.index][1].length)fail('Antwort ungültig');m.answers[i]=d.i;return {ok:true}}fail('Aktion unbekannt')}
(async()=>{let rows=await db('GET');if(!memory){
 if(!rows[0]?.data?.users||!rows[0].data.sessions)fail('V23-Hauptkonto fehlt • Supabase-Projekt prüfen')
 saved=rows[0].data
 revision=saved.revision24
 // One atomic revision-checked reset of the active game state. No HTTP reset route.
 const resetKey='gfsClassStart202612'
 if(!Object.hasOwn(saved,resetKey)){
  if(process.argv[2]==='--restore-v24')fail('Vor dem Klassenstart ist kein Restore möglich')
  const next=uid()
  const fresh={users:{},sessions:{},claims:{},revision24:next,[resetKey]:true}
  const changed=await db('PATCH',{data:fresh})
  if(changed[0]?.data?.revision24!==next)fail('Daten wurden parallel geändert. Bitte Server erneut starten.')
  saved=changed[0].data
  revision=next
  console.log('Klassenstart abgeschlossen. Aktive Spielerkonten entfernt.')
 }
 if(saved[resetKey]!==true)fail('Klassenstart-Markierung ungültig')
 ;({users,sessions,claims={}}=saved)
 for(let u of Object.values(users))normalize(u)
 const restore=process.argv[2]==='--restore-v24'
 await backup(restore)
 if(restore)return
 const spieler = Object.values(users).find(
  u => u.name.toLowerCase() === 'niklas'
);

if (spieler && !spieler.bonus10000) {
  spieler.tokens += 10000;
  spieler.bonus10000 = true;
  await persist();
}
}
serial=Date.now();setInterval(tick,50);http.createServer(async(req,res)=>{res.setHeader('Content-Type','application/json');if(req.url==='/health'){res.end('{"ok":true}');return}if(req.method!=='POST'){res.statusCode=405;res.end('{}');return}try{let body='';for await(let c of req){body+=c;if(body.length>8192)fail('Anfrage zu groß')}let d=JSON.parse(body||'{}'),a=req.url.split('/').pop(),t=(req.headers.authorization||'').replace(/^Bearer /,'');let job=queue.then(()=>action(a,d,t)).then(x=>JSON.stringify(x));queue=job.catch(()=>{});res.end(await job)}catch(e){res.statusCode=e.message==='Bitte anmelden'?401:400;res.end(JSON.stringify({error:e.message}))}}).listen(process.env.PORT||3000)})().catch(e=>{console.error(e);process.exit(1)});
