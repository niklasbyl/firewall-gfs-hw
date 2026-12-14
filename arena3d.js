import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const loader=new GLTFLoader(); const models=new Map();
function attachModel(group,name){const fallback=[...group.children]; if(!models.has(name))models.set(name,loader.loadAsync(new URL('./assets/'+name+'.glb',import.meta.url).href)); models.get(name).then(g=>{const mesh=g.scene.clone(true);mesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});fallback.forEach(o=>group.remove(o));group.add(mesh);delete group.userData.finish;}).catch(e=>console.warn('GLB fallback',name,e));return group;}
window.makeArena3D=(old,map)=>{const canvas=document.createElement('canvas');canvas.style.cssText=old.style.cssText;old.after(canvas);old.style.display='none';window.arenaInputCanvas=canvas;canvas.oncontextmenu=e=>e.preventDefault();canvas.onclick=()=>{if(!window.arenaTouchMode)canvas.requestPointerLock?.()};canvas.addEventListener('mousedown',e=>old.dispatchEvent(new MouseEvent('mousedown',{button:e.button,bubbles:true})));canvas.addEventListener('mouseup',e=>old.dispatchEvent(new MouseEvent('mouseup',{button:e.button,bubbles:true}))); const mobile=/iPad|iPhone|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);const r=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:"high-performance"});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.35;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;const s=new T.Scene();s.background=new T.Color(0x101b28);s.fog=new T.FogExp2(0x101b28,.018);const c=new T.PerspectiveCamera(72,1,.015,90);s.add(c);s.add(new T.HemisphereLight(0xcdeaff,0x35404a,2));const mat=(color,metalness=.35,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness});const metal=mat(0x344653),dark=mat(0x151f29),trim=mat(0x8294a0),blue=mat(0x167b90),orange=mat(0x9b653b),glow=new T.MeshStandardMaterial({color:0x50eacb,emissive:0x39cdb5,emissiveIntensity:2});function surfaceTexture(){const a=document.createElement('canvas');a.width=a.height=512;const k=a.getContext('2d');k.fillStyle='#b8b8b8';k.fillRect(0,0,512,512);let seed=42;for(let i=0;i<18000;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%512;seed=(seed*1664525+1013904223)>>>0;let y=seed%512;k.fillStyle=i%2?'#ffffff18':'#00000018';k.fillRect(x,y,2,1)}k.strokeStyle='#555';k.lineWidth=3;k.strokeRect(4,4,504,504);const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return tex}metal.map=surfaceTexture();dark.map=metal.map;const floorMats=[mat(0x303f49),mat(0x293943)];function box(p,w,h,d,x,y,z,m){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}function label(text,x,y,z){let a=document.createElement('canvas');a.width=512;a.height=96;let k=a.getContext('2d');k.fillStyle='#102331';k.fillRect(0,0,512,96);k.fillStyle='#79fce1';k.font='bold 34px monospace';k.textAlign='center';k.fillText(text,256,59);let o=new T.Mesh(new T.PlaneGeometry(1.8,.34),new T.MeshBasicMaterial({map:new T.CanvasTexture(a),side:T.DoubleSide}));o.position.set(x,y,z);s.add(o)}
for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){let v=+map[y][x];box(s,.99,.08,.99,x+.5,-.05,y+.5,floorMats[(x+y)%2]);if(v){const solid=(xx,yy)=>{const n=Number(map[yy]?.[xx]);return n===1||n===2};if((v===1||v===2)&&solid(x-1,y)&&solid(x+1,y)&&solid(x,y-1)&&solid(x,y+1))continue;let h=v===3?1.05:2.5;box(s,1,h,1,x+.5,h/2,y+.5,v===2?dark:v===3?orange:metal);for(let z of [y+.005,y+.995]){box(s,.94,.06,.025,x+.5,.16,z,trim);box(s,.94,.06,.025,x+.5,h-.13,z,trim);if(v===2)for(let j=0;j<7;j++){box(s,.8,.19,.035,x+.5,.35+j*.28,z,dark);box(s,.08,.045,.045,x+.78,.35+j*.28,z,glow)}}}else if(x%4===2&&y%3===1){box(s,.75,.05,.22,x+.5,2.7,y+.5,glow);let l=new T.PointLight(y<4?0xffba79:0x65dfff,5,5);l.position.set(x+.5,2.4,y+.5);s.add(l)}}
for(let y=1;y<map.length-1;y++){for(let x=1;x<map[y].length-1;x++){if(map[y][x]==='0'){box(s,.99,.08,.99,x+.5,2.85,y+.5,dark);if(x%3===0)box(s,.035,.012,.98,x+.12,.005,y+.5,glow);}}} for(let y of [4,8]){for(let x of [4,9]){box(s,.12,2.7,.12,x,1.35,y+.5,trim);box(s,.045,2.4,.045,x+.08,1.35,y+.5,glow);}}
label('OUTSIDE / DROP ALL',7.5,2.2,3.98);label('DMZ / 403 FORBIDDEN',7.5,2.2,7.98);label('INSIDE / 127.0.0.1',7.5,2.2,11.98);
// Static spatial batches: identical surfaces and lighting, fewer draw calls.
const batches=new Map();for(const o of [...s.children]){if(!o.isMesh||o.geometry.type!=='BoxGeometry')continue;const key=[o.material.uuid,Math.floor(o.position.x/4),Math.floor(o.position.z/4)].join(':');if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)}
for(const group of batches.values()){if(group.length<2)continue;const geometries=group.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)});const geo=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());if(!geo)continue;geo.computeBoundingSphere();const mesh=new T.Mesh(geo,group[0].material);mesh.castShadow=true;mesh.receiveShadow=true;s.add(mesh);for(const o of group){s.remove(o);o.geometry.dispose()}}
function weapon(i){let p=new T.Group();if(i===2){box(p,.055,.07,.24,0,0,-.18,trim);box(p,.08,.08,.13,0,0,.01,dark);box(p,.12,.035,.035,0,0,-.06,orange)}else{let len=i===0?.27:.49;box(p,.10,.10,len,0,0,-len/2,dark);box(p,.085,.045,len*.8,0,.065,-len/2,trim);box(p,.075,.16,.085,0,-.09,-.06,metal).rotation.x=-.25;box(p,.045,.045,.19,0,.01,-len-.06,metal);box(p,.035,.035,.04,0,.09,-len*.8,glow);if(i===1){box(p,.075,.19,.11,0,-.12,-.24,dark).rotation.x=.18;box(p,.09,.08,.18,0,0,.08,metal);for(let j=0;j<5;j++)box(p,.11,.015,.025,0,.02,-.25-j*.035,trim)}}const detail=new T.Group();if(i!==2){let tube=new T.Mesh(new T.CylinderGeometry(.026,.032,i===1?.18:.10,20),trim);tube.rotation.x=Math.PI/2;tube.position.set(0,.01,i===1?-.58:-.32);detail.add(tube);for(let j=0;j<5;j++)box(detail,.008,.045,.009,.052,.025,-.04-j*.017,trim)}attachModel(p,['pistol','rifle','knife'][i]);p.add(detail);return p}const view=new T.Group();c.add(view);let guns=[0,1,2].map(i=>{let o=weapon(i);view.add(o);return o});box(view,.12,.13,.25,.04,-.11,.07,blue);const offArm=box(view,.12,.13,.25,-.13,-.11,-.16,blue);function actor(boss){let p=new T.Group(),body=new T.Group(),m=boss?mat(0x842f45):orange;p.add(body);box(body,.36,.48,.23,0,.76,0,m);box(body,.29,.26,.27,0,1.14,0,dark);box(body,.25,.065,.025,0,1.17,-.145,glow);attachModel(body,boss?'boss':'robot');let limbs=[];for(let x of [-.23,.23]){let a=new T.Group(),b=new T.Group();a.position.set(x,.94,0);b.position.set(x*.55,.46,0);p.add(a,b);box(a,.12,.32,.14,0,-.16,0,m);box(b,.14,.40,.16,0,-.20,0,dark);attachModel(a,'arm');attachModel(b,'leg');limbs.push(a,b)}for(let x of [-.23,.23]){let shoulder=new T.Mesh(new T.SphereGeometry(.115,20,12),m);shoulder.scale.set(1.15,.85,1);shoulder.position.set(x,.96,0);p.add(shoulder);let joint=new T.Mesh(new T.SphereGeometry(.075,16,10),trim);joint.position.set(x*.55,.26,-.04);p.add(joint)}p.userData.held=(boss?[1]:[0,1,2]).map(i=>{let gun=weapon(i);gun.position.set(.23,.72,-.18);p.add(gun);return gun});p.userData.limbs=limbs;if(boss)p.scale.setScalar(1.45);s.add(p);return p}let enemy=actor(false),boss=actor(true),heal=new T.Group();box(heal,.42,.35,.42,0,.2,0,blue);box(heal,.24,.035,.07,0,.39,0,glow);box(heal,.07,.035,.24,0,.39,0,glow);s.add(heal);// Reusable hologram texture, grip and emissive map props.
const shieldSheet=document.createElement('canvas')
shieldSheet.width=512;shieldSheet.height=640
{
 const k=shieldSheet.getContext('2d')
 k.beginPath()
 for(const [x,y] of [[256,14],[490,92],[484,395],[416,510],[256,624],[96,510],[28,395],[22,92]])k.lineTo(x,y)
 k.closePath();k.fillStyle='#05a6de42';k.fill()
 k.lineWidth=11;k.strokeStyle='#bcffff';k.shadowColor='#12eeff';k.shadowBlur=14;k.stroke()
 k.clip();k.shadowBlur=0;k.lineWidth=2;k.strokeStyle='#7afeff99'
 for(let i=0;i<13;i++)for(let j=0;j<14;j++){
  k.beginPath()
  for(let n=0;n<6;n++)k.lineTo(45*i+30*Math.cos(n*Math.PI/3),52*j+(i%2)*26+30*Math.sin(n*Math.PI/3))
  k.closePath();k.stroke()
 }
 k.fillStyle='#d3ffff';k.textAlign='center';k.font='bold 34px monospace';k.fillText('◆ AEGIS ◆',256,140)
}
const guardTexture=new T.CanvasTexture(shieldSheet)
function guardPanel(parent,width,height){
 const material=new T.MeshBasicMaterial({map:guardTexture,transparent:true,side:T.DoubleSide,depthWrite:false})
 const plane=new T.Mesh(new T.PlaneGeometry(width,height),material)
 plane.renderOrder=4;parent.add(plane);return plane
}
const handRig=new T.Group();c.add(handRig)
const myPanel=guardPanel(handRig,.53,.66)
myPanel.position.set(-.275,-.045,-.66);myPanel.rotation.y=.18;myPanel.material.depthTest=false;myPanel.renderOrder=10
const cyanBar=new T.MeshBasicMaterial({color:0x76ffff})
box(handRig,.045,.27,.044,-.29,-.15,-.54,cyanBar)
const forearm=box(handRig,.115,.115,.33,-.26,-.26,-.35,blue)
forearm.rotation.x=.52
box(handRig,.11,.13,.09,-.29,-.16,-.50,dark)
for(let j=0;j<4;j++)box(handRig,.083,.022,.042,-.266,-.117-j*.026,-.538,trim)
const theirPanel=guardPanel(enemy,1.22,1.66)
theirPanel.position.set(-.08,.93,-.42)
const warningMat=new T.MeshBasicMaterial({color:0xff9a32})
const gates=[6.5,18.5].map(z=>{
 const part=new T.Group();s.add(part)
 box(part,2,2.7,.98,14,1.35,z,metal)
 for(const sign of [-1,1]){
  for(let y=.22;y<2.6;y+=.35)box(part,1.96,.07,.035,14,y,z+sign*.50,dark)
  for(const x of [13.15,14.85])box(part,.08,2.48,.04,x,1.33,z+sign*.52,warningMat)
  for(let j=0;j<6;j++)box(part,.10,.46,.04,13.43+j*.23,1.35,z+sign*.52,warningMat).rotation.z=-.42
 }
 return part
})
const lightMemory=s.children.filter(v=>v.isLight).map(l=>({l,color:l.color.clone(),power:l.intensity}))
const normalSky=s.background.clone(),normalFog=s.fog.color.clone(),normalDensity=s.fog.density
const baseGlow=glow.emissive.clone(),baseColor=glow.color.clone()
const beam=new T.SpotLight(0xfff4dc,0,9,.37,.52,1.65)
beam.position.set(0,.06,-.12)
beam.target.position.set(0,0,-5)
c.add(beam,beam.target)
const originalPower=glow.emissiveIntensity
let lighting='normal'
function syncEvents(g,t){
 const phase=g.fx?.phase||(g.fx?.lightsOut?'blackout':g.fx?.kind)
 const mode=phase==='blackout'?'lamp':phase==='dark'?'red':'normal'
 if(lighting!==mode){
  lighting=mode
  const lamp=mode==='lamp',red=mode==='red'
  beam.intensity=lamp?36:0
  if(lamp){
   s.background.set(0);s.fog.color.set(0);s.fog.density=.19
   glow.emissive.set(0);glow.color.set(0x3e4547)
  }else if(red){
   s.background.set(0x160509);s.fog.color.set(0x190509);s.fog.density=.067
   glow.emissive.set(0xff1410);glow.color.set(0xee3011)
  }else{
   s.background.copy(normalSky);s.fog.color.copy(normalFog);s.fog.density=normalDensity
   glow.emissive.copy(baseGlow);glow.color.copy(baseColor)
  }
  glow.emissiveIntensity=lamp?0:originalPower
  for(const {l,color,power} of lightMemory){
   if(lamp)l.intensity=0
   else if(red){l.color.set(l.isPointLight?0xff3222:0xb991a3);l.intensity=l.isPointLight?3.5:.65}
   else{l.color.copy(color);l.intensity=power}
  }
 }
 for(const door of gates)door.visible=phase==="gates"&&!!g.fx?.gates
 offArm.visible=!g.guard;handRig.visible=!!g.guard
 handRig.position.y=Math.sin(t*3)*.008
 handRig.position.z=g.ads?-.08:0
 theirPanel.visible=!!g.bot?.guard
 if(handRig.visible)myPanel.material.color.set(g.guard<=20?0xff8274:0xffffff)
 if(theirPanel.visible)theirPanel.material.color.set(g.bot.guard<=20?0xff8274:0xffffff)
}

const secondHeal=heal.clone()
const rareDrop=new T.Group()
const amber=new T.MeshStandardMaterial({color:0xffae19,emissive:0xff9400,emissiveIntensity:1.6})
box(rareDrop,.68,.32,.5,0,.2,0,dark)
box(rareDrop,.71,.045,.53,0,.34,0,amber)
box(rareDrop,.71,.035,.53,0,.08,0,amber)
const preview=weapon(1)
preview.position.set(0,.70,.23)
rareDrop.add(preview)
s.add(rareDrop,secondHeal)
const markers=[heal,secondHeal,rareDrop].map((node,i)=>{
 const a=document.createElement('canvas');a.width=256;a.height=64
 const k=a.getContext('2d');k.fillStyle='#061322ec';k.fillRect(0,0,256,64)
 k.fillStyle=i===2?'#ffcd56':'#68ffae';k.textAlign='center';k.font='bold 34px monospace'
 k.fillText(i===2?'RIFLE · 30':'+50 HP',128,44)
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(a),depthTest:true}))
 tag.position.y=1.15;tag.scale.set(1.25,.31,1);node.add(tag)
 return node
})
function showDrops(loot,t){
 markers.forEach((node,i)=>{
  const d=loot?.[i];node.visible=!!d&&!d.seconds
  if(node.visible){node.position.set(d.x,.05+Math.sin(t*2.6+i)*.04,d.y);node.rotation.y=t}
 })
}

function hpBar(){let a=document.createElement('canvas');a.width=256;a.height=64;let tex=new T.CanvasTexture(a),o=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true}));o.scale.set(1.25,.31,1);s.add(o);return {a,tex,o}}const bars=[hpBar(),hpBar()];let lastShot=-1,shotTime=0,hitTime=0,trace=null;const flash=new T.Mesh(new T.IcosahedronGeometry(.075,1),new T.MeshBasicMaterial({color:0xffdc75}));view.add(flash);flash.visible=false;let audio;function sound(hit){try{audio??=new AudioContext();let o=audio.createOscillator(),gain=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(hit?680:130,audio.currentTime);o.frequency.exponentialRampToValueAtTime(hit?350:45,audio.currentTime+.09);gain.gain.setValueAtTime(.12,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(gain);gain.connect(audio.destination);o.start();o.stop(audio.currentTime+.13)}catch{}}const enemyFx=[enemy,boss].map(o=>{let flash=new T.Mesh(new T.IcosahedronGeometry(.10,1),new T.MeshBasicMaterial({color:0xff7840}));flash.position.set(.23,.75,-.72);o.add(flash);flash.visible=false;return {flash,last:null,until:0,line:null}});let t=0;const cross=document.createElement("div");cross.textContent="+";cross.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:white;pointer-events:none;font:24px monospace";const wrap=document.createElement("div");wrap.style.position="relative";canvas.before(wrap);wrap.append(canvas,cross);const bossHud=document.createElement('div');bossHud.id='arenaBossHud';bossHud.style.cssText='position:absolute;top:76px;left:15%;width:70%;text-align:center;color:#fff;font:bold 15px monospace;text-shadow:0 2px 4px #000;pointer-events:none;display:none';bossHud.innerHTML='<div>HERR TEUFEL · BLACKOUT PROTOKOLL</div><div style="height:14px;background:#281329;border:2px solid #e8a4ff;margin-top:5px"><div style="height:100%;background:linear-gradient(90deg,#8e25d9,#ef78ff)"></div></div><div></div>';wrap.append(bossHud);const orbMeshes=new Map();const ringGeo=new T.TorusGeometry(.24,.025,8,24),orbGeo=new T.IcosahedronGeometry(.17,1),orbMat=new T.MeshBasicMaterial({color:0xd54dff});function renderBoss(g){bossHud.style.display=g.boss?'block':'none';if(g.boss){bossHud.children[1].firstChild.style.width=Math.max(0,g.boss.hp/600*100)+'%';bossHud.children[2].textContent=Math.ceil(g.boss.hp)+' / 600 HP'+(g.boss.hp<=300?' · OVERCLOCK':'')}let ids=new Set();for(let o of g.boss?.orbs||[]){ids.add(o.id);let mesh=orbMeshes.get(o.id);if(!mesh){mesh=new T.Mesh(orbGeo,orbMat);let ring=new T.Mesh(ringGeo,orbMat);mesh.add(ring);s.add(mesh);orbMeshes.set(o.id,mesh)}mesh.position.set(o.x,o.z,o.y);mesh.rotation.y=-o.a;mesh.rotation.x=0}for(let [id,m] of orbMeshes)if(!ids.has(id)){s.remove(m);orbMeshes.delete(id)}}// Keep original lighting, geometry and shadows. Optional mobile pixel budget only.
let scale=1,frames=0,stamp=performance.now();const nativeRatio=Math.min(devicePixelRatio,2);const perf=document.createElement('button');perf.textContent='HD';perf.style.cssText='position:absolute;top:48px;right:8px;z-index:20;pointer-events:auto;padding:6px;touch-action:manipulation';if(mobile)wrap.append(perf);let adaptive=mobile;perf.onclick=e=>{e.stopPropagation();adaptive=!adaptive;scale=1;r.setPixelRatio(nativeRatio);perf.textContent=adaptive?'AUTO':'HD';};if(mobile)perf.textContent='AUTO';return g=>{frames++;let tick=performance.now();if(tick-stamp>=1500){let fps=frames*1000/(tick-stamp);frames=0;stamp=tick;if(adaptive){let next=fps<27?Math.max(.35,scale*.75):fps>52?Math.min(1,scale*1.1):scale;if(next!==scale){scale=next;r.setPixelRatio(nativeRatio*scale)}perf.textContent='AUTO '+Math.round(scale*100)+'%';} }let w=Math.max(1,wrap.clientWidth),h=Math.max(1,wrap.parentElement.classList.contains("arenaFull")?wrap.parentElement.clientHeight:Math.round(w*9/16));if(canvas.dataset.renderSize!==w+"x"+h){canvas.dataset.renderSize=w+"x"+h;r.setSize(w,h);c.aspect=w/h;c.updateProjectionMatrix()}t+=.016;c.position.set(g.x,1.12+(g.z||0),g.y);let pitch=g.pitch||0;c.lookAt(g.x+Math.cos(g.a)*Math.cos(pitch),1.12+(g.z||0)+Math.sin(pitch),g.y+Math.sin(g.a)*Math.cos(pitch));let targetFov=g.ads?48:72;if(Math.abs(targetFov-c.fov)>.01){c.fov+=(targetFov-c.fov)*.22;c.updateProjectionMatrix();}view.position.set(g.ads?0:.23,g.ads?-.12:-.23,-.48);view.rotation.x=g.reload?-.65:0;guns.forEach((o,i)=>{
 o.visible=i===g.w
 if(o.visible&&i<2)applyFinish(o,window.academyFinish?.(i))
});view.position.z+=(g.flash>0?.06:0);syncEvents(g,t);showDrops(g.loot,t);for(let [o,v] of [[enemy,g.bot],[boss,g.boss]]){o.visible=!!v;if(v){o.position.set(v.x,v.z||0,v.y);if(o!==heal){if(o===enemy)o.userData.held.forEach((item,i)=>item.visible=i===(v.w||0));o.rotation.y=-(v.a??Math.atan2(g.y-v.y,g.x-v.x))-Math.PI/2;let moving=o.userData.last&&Math.hypot(v.x-o.userData.last.x,v.y-o.userData.last.y)>.002;o.userData.limbs.forEach((l,i)=>l.rotation.x=moving?Math.sin(t*12+i*Math.PI)*.35:0);o.userData.last={x:v.x,y:v.y}}else o.rotation.y=t}}let now=performance.now();[g.bot,g.boss].forEach((v,i)=>{let fx=enemyFx[i],o=i?boss:enemy;if(v&&v.shot>0&&v.shot!==fx.last){fx.last=v.shot;fx.until=now+180;if(fx.line){s.remove(fx.line);fx.line.geometry.dispose();fx.line.material.dispose()}o.updateMatrixWorld(true);let start=fx.flash.getWorldPosition(new T.Vector3()),aim=v.aim||{x:g.x,y:g.y,z:g.z||0},end=new T.Vector3(aim.x,1.12+(aim.z||0),aim.y);fx.line=new T.Line(new T.BufferGeometry().setFromPoints([start,end]),new T.LineBasicMaterial({color:0xff542e}));if(i===0)s.add(fx.line);sound(false)}fx.flash.visible=!!v&&now<fx.until;if(fx.line&&now>=fx.until){s.remove(fx.line);fx.line.geometry.dispose();fx.line.material.dispose();fx.line=null}if(!v||!v.shot)fx.last=null});if(g.shot!==undefined&&g.shot!==lastShot){if(lastShot!==-1||g.shot>0){shotTime=now;hitTime=g.hit?now:0;sound(g.hit);if(trace){s.remove(trace);trace.geometry.dispose();trace.material.dispose();trace=null}if(g.w!==2){let dir=new T.Vector3();c.getWorldDirection(dir);let start=c.position.clone().addScaledVector(dir,.65);let end=start.clone().addScaledVector(dir,45);let ray=new T.Raycaster(start,dir,0,45);let hits=ray.intersectObjects(s.children.filter(o=>o.isMesh||o===enemy||o===boss),true);if(hits.length)end.copy(hits[0].point);trace=new T.Line(new T.BufferGeometry().setFromPoints([start,end]),new T.LineBasicMaterial({color:0xffd26b}));s.add(trace)}}lastShot=g.shot}let age=now-shotTime;flash.visible=g.w!==2&&age<85;flash.position.set(0,.01,g.w===1?-.65:-.42);if(age<140){view.position.z+=.08*(1-age/140);if(g.w===2)view.rotation.x-=Math.sin(age/140*Math.PI)*.8}if(trace&&age>110){s.remove(trace);trace.geometry.dispose();trace.material.dispose();trace=null}cross.textContent=now-hitTime<220?'×':'+';cross.style.color=now-hitTime<220?'#ff6464':'white';[g.bot,g.boss].forEach((v,i)=>{let {a,tex,o}=bars[i];o.visible=!!v;if(!v)return;o.position.set(v.x,(i?2.35:1.65)+(v.z||0),v.y);let hp=Math.ceil(Math.max(0,v.hp));let cache=hp*100+(v.shield||0);if(bars[i].lastHp===cache)return;bars[i].lastHp=cache;let k=a.getContext('2d'),max=i?600:200;k.clearRect(0,0,256,64);k.fillStyle='#111c29';k.fillRect(0,26,256,24);k.fillStyle='#4fe3a1';k.fillRect(4,30,248*Math.max(0,Math.min(1,v.hp/max)),16);if(v.shieldMax){k.fillStyle='#172c44';k.fillRect(0,51,256,12);k.fillStyle='#59cfff';k.fillRect(4,53,248*v.shield/50,8)}k.fillStyle='white';k.font='bold 22px monospace';k.textAlign='center';k.fillText(Math.ceil(Math.max(0,v.hp))+' / '+max+' HP'+(v.shield?' +'+v.shield:''),128,21);tex.needsUpdate=true;o.position.set(v.x,(i?2.35:1.65)+(v.z||0),v.y)});renderBoss(g);r.render(s,c);}};

// Local cosmetic overrides. Do not recolor materials shared with other scene nodes.
const originals=new WeakMap()
function applyFinish(group,hex){
 const key=hex||'default'
 if(group.userData.finish===key)return
 group.userData.finish=key
 let index=0
 group.traverse(o=>{
  if(!o.isMesh)return
  if(!originals.has(o))originals.set(o,o.material)
  const base=originals.get(o)
  if(o.material!==base)for(const m of [].concat(o.material))m.dispose()
  const paint=mat=>{
   const m=mat.clone()
   if(m.color){
    const accent=index++%5===3
    m.color.set(accent?0x191b28:hex)
    m.map=null
    if(m.emissive){m.emissive.set(hex);m.emissiveIntensity=accent?.035:.22}
    m.metalness=.46;m.roughness=.28
   }
   return m
  }
  o.material=!hex?base:Array.isArray(base)?base.map(paint):paint(base)
 })
}
