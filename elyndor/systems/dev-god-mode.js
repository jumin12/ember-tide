// Developer fly camera. The current scene and simulation stay where they are.
const devFlight={session:null,position:V3(),angles:new THREE.Euler(0,0,0,'YXZ'),direction:V3(),right:V3(),velocity:V3(),keys:new Set(),touches:new Map(),drag:null,touchTap:null,lastTap:null,hideUI:false,speed:0};
const devFlightProfiles={
 overworld:{speed:78,margin:48,height:880,far:2400,focusRange:550},
 poi:{speed:42,margin:22,height:155,far:650,focusRange:130},
 interior:{speed:13,margin:6,height:32,far:180,focusRange:34},
 battle:{speed:25,margin:12,height:110,far:950,focusRange:105}
};
const flightCanvas=$('#world');
const flightBar=document.createElement('aside');
flightBar.id='dev-flight-controls';flightBar.hidden=true;flightBar.setAttribute('aria-label','God Mode controls');
flightBar.innerHTML=`<div class="dev-flight-heading"><strong>God Mode</strong>
 <div class="dev-flight-playback" role="group" aria-label="Scene playback">
  <button type="button" data-flight-playback="play" aria-pressed="false">Play</button>
  <button type="button" data-flight-playback="pause" aria-pressed="true">Pause</button>
 </div><button type="button" data-flight-exit>Exit flight</button></div>
 <p class="dev-flight-desktop">WASD or arrows to fly · Q / E to descend / rise<br>Right-drag to look · Scroll to set speed · Shift to boost<br>P to play or pause · H to toggle UI · Esc to exit</p>
 <p class="dev-flight-mobile">Drag to look. Hold a direction to fly. Double-tap the view to toggle UI.</p>
 <div class="dev-flight-pad" aria-label="Touch flight movement">
  <button type="button" data-fly-axis="KeyW" aria-label="Fly forward">↑</button><button type="button" data-fly-axis="KeyA" aria-label="Fly left">←</button><button type="button" data-fly-axis="KeyS" aria-label="Fly back">↓</button><button type="button" data-fly-axis="KeyD" aria-label="Fly right">→</button>
  <button type="button" data-fly-axis="KeyQ" aria-label="Descend">−</button><button type="button" data-fly-axis="KeyE" aria-label="Rise">+</button>
 </div>`;
document.body.append(flightBar);
const flightPlayback=flightBar.querySelectorAll('[data-flight-playback]');
for(const button of flightPlayback)button.addEventListener('click',()=>setDevFlightPlaying(button.dataset.flightPlayback==='play'));
flightBar.querySelector('[data-flight-exit]').addEventListener('click',event=>{
 event.stopPropagation();
 if(devFlight.session)void toggleDevFlight();
});

function clearFlightInput(){
 devFlight.keys.clear();devFlight.touches.clear();
 const pointer=devFlight.drag?.id;
 devFlight.drag=devFlight.touchTap=devFlight.lastTap=null;
 if(pointer!==undefined&&flightCanvas.hasPointerCapture(pointer))flightCanvas.releasePointerCapture(pointer);
}
window.addEventListener('blur',clearFlightInput);
document.addEventListener('visibilitychange',clearFlightInput);

const devOpenBeforeFlight=openDevConsole60;
openDevConsole60=function(...args){clearFlightInput();return devOpenBeforeFlight(...args);};
function devFlightAvailable(){
 return devConsole60.unlocked&&!devConsole60.running&&!!(player&&world&&activeScene&&camera)&&
  state.mode!=='title'&&$('#title').classList.contains('hidden')&&!gameLoading&&!loading36.active&&
  !sceneSwitchPending&&!poiFade.active&&encounter53.phase==='idle'&&!introLocked58()&&!transition&&!menu;
}
const devRenderBeforeFlight=renderDevConsole60;
renderDevConsole60=function(...args){
 const result=devRenderBeforeFlight(...args),q=devConsole60;
 if(q.unlocked){
  const options=document.createElement('div');options.className='dev-flight-options';
  options.setAttribute('role','group');options.setAttribute('aria-label','God Mode options');
  const button=document.createElement('button');
  button.type='button';button.dataset.devAction='god-mode';
  button.textContent='God Mode';button.setAttribute('aria-pressed',String(!!devFlight.session));
  const hide=document.createElement('button');
  hide.type='button';hide.dataset.devAction='god-hide-ui';hide.textContent='Hide UI';
  hide.setAttribute('aria-pressed',String(devFlight.hideUI));
  hide.title='Toggle the flight overlays. Press H or double-tap the view to show them again.';
  options.append(button,hide);q.root.querySelector('.dev-footer60').before(options);
  syncDevFlightButtons();
 }
 return result;
};
function syncDevFlightButtons(){
 const q=devConsole60,options=q.root?.querySelector('.dev-flight-options');if(!options)return;
 const disabled=!devFlightAvailable();
 for(const button of options.children)if(button.disabled!==disabled)button.disabled=disabled;
}
function syncDevFlightUI(){
 document.body.classList.toggle('dev-flight-ui-hidden',!!devFlight.session&&devFlight.hideUI);
 devConsole60.root?.querySelector('[data-dev-action="god-hide-ui"]')?.setAttribute('aria-pressed',String(devFlight.hideUI));
}
function toggleDevFlightUI(){
 devFlight.hideUI=!devFlight.hideUI;syncDevFlightUI();
 if(devFlight.session&&devFlight.hideUI&&devConsole60.open)hideDevConsole60();
}

function syncDevFlightPlayback(){
 const playing=!!devFlight.session?.playing;
 for(const button of flightPlayback)button.setAttribute('aria-pressed',String((button.dataset.flightPlayback==='play')===playing));
}
function setDevFlightPlaying(playing){
 const session=devFlight.session;
 if(!session||session.playing===playing)return;
 session.playing=playing;
 if(playing&&!session.idled){session.idled=true;drawDevFlightIdle(session);}
 syncDevFlightPlayback();
}
function flightActorPose(actor,defeated){
 const meta=assets.sprites[actor.visualId??actor.id],{mesh,frame}=actor;
 const still=actor.subdued||actor.pixelReleased||defeated.has(actor)||
  battle&&actor.party&&state.characters[actor.characterId]?.hp===0;
 const battleIdle=battle&&(actor.party||actor.enemy)?[actor.enemy?'enemyIdle':'battleIdle','battleIdle']:[];
 const idle=still?null:[...battleIdle,'idle_'+actor.face,actor.face,'idle_south','south'].find(name=>meta?.frames[name]?.length);
 return {actor,frame,rotation:mesh.quaternion.clone(),scaleY:mesh.scale.y,idle,
  frames:idle?meta.frames[idle].length:0,rate:idle?(meta.frameRate?.[idle]??6):0};
}
function drawDevFlightIdle(session){
 for(const [i,pose] of session.actors.entries()){
  const {actor,idle,frames,rate,scaleY}=pose;
  if(!idle||!actor.mesh.visible)continue;
  const frame=Math.floor(session.elapsed*rate)%frames;
  if(actor.frame?.action!==idle||actor.frame.index!==frame)setActorFrame(actor,idle,frame);
  // Single-cell idle art can breathe gently around its existing foot anchor.
  if(frames===1)actor.mesh.scale.y=scaleY*(1+.012*Math.sin(session.elapsed*3+i*.67)*Math.min(1,session.elapsed*3));
 }
}
function devFlightVisualTime(time,wall=false){
 const session=devFlight.session;
 return session?(wall?session.wallTime:time)+session.elapsed:time;
}

function drawFlightCamera(){
 const q=devFlight,session=q.session;
 camera.position.copy(q.position);camera.quaternion.setFromEuler(q.angles);
 camera.aspect=innerWidth/innerHeight;camera.near=.12;camera.far=session.far;camera.fov=50;camera.zoom=1;
 if(camera.view?.enabled)camera.clearViewOffset();
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 camera.getWorldDirection(q.direction);
 const altitude=q.position.y-groundAt(q.position.x,q.position.z);
 const distance=q.direction.y<-.09?clamp(altitude/-q.direction.y,2,session.focusRange):session.focusRange*.6;
 cameraTarget.copy(q.position).addScaledVector(q.direction,distance);focusPoint.copy(cameraTarget);
 for(const {actor} of session.actors)actor.mesh.quaternion.copy(camera.quaternion);
 if(session.fog){const [fog,near,far]=session.fog;fog.near=Math.max(near,altitude*.9);fog.far=Math.max(far,altitude+900);}
 post.material.uniforms.nearFar.value.set(camera.near,camera.far);
 post.material.uniforms.focus.value=distance;
}
function sameDevFlightScene(session){return session.world===world&&session.scene===activeScene&&session.battle===battle;}
const cameraBeforeDevFlight=updateCamera;
updateCamera=function(...args){
 if(!devFlight.session||!sameDevFlightScene(devFlight.session))return cameraBeforeDevFlight(...args);
 drawFlightCamera();
};
function advanceDevFlight(dt){
 const q=devFlight;
 if(devConsole60.open)return;
 if(q.session.playing){q.session.elapsed+=dt;drawDevFlightIdle(q.session);}
 const controls=new Set(q.keys);for(const code of q.touches.values())controls.add(code);
 const held=(...codes)=>codes.some(code=>controls.has(code));
 const forward=Number(held('KeyW','ArrowUp'))-Number(held('KeyS','ArrowDown'));
 const strafe=Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft'));
 const height=Number(held('KeyE','Space'))-Number(held('KeyQ','KeyC'));
 if(forward||strafe||height){
  q.direction.set(0,0,-1).applyEuler(q.angles);
  q.right.set(1,0,0).applyAxisAngle(axis24,q.angles.y);
  q.velocity.copy(q.direction).multiplyScalar(forward).addScaledVector(q.right,strafe);
  q.velocity.y+=height;
  q.position.addScaledVector(q.velocity.normalize(),dt*q.speed*(held('ShiftLeft','ShiftRight')?4:1));
  const [left,right,top,bottom]=q.session.bounds;
  q.position.x=clamp(q.position.x,left,right);q.position.z=clamp(q.position.z,top,bottom);
  const floor=groundAt(q.position.x,q.position.z);
  q.position.y=clamp(q.position.y,floor+.55,floor+q.session.height);
  q.dirty=true;
 }
 if(q.dirty){drawFlightCamera();q.dirty=false;}
}
const tickBeforeDevFlight=tick;
tick=function(dt){
 if(devFlight.session&&!sameDevFlightScene(devFlight.session))detachDevFlight();
 if(!devFlight.session)return tickBeforeDevFlight(dt);
 advanceDevFlight(dt);
};
const renderBeforeDevFlight=render;
render=function(...args){
 if(devConsole60.open)syncDevFlightButtons();
 const session=devFlight.session;
 if(!session?.elapsed)return renderBeforeDevFlight(...args);
 // Shared shader uniforms borrow preview time for this draw only.
 for(const [uniform,base] of session.drawTimes)uniform.value=base+session.elapsed;
 try{return renderBeforeDevFlight(...args);}
 finally{for(const [uniform,base] of session.drawTimes)uniform.value=base;}
};
const combatPointerBeforeFlight=updateCombatPointer;
updateCombatPointer=function(...args){
 if(!devFlight.session)return combatPointerBeforeFlight(...args);
 if(combatPointer.ring)combatPointer.ring.visible=false;
};
const storyMarginBeforeFlight=updateStoryMargin;
updateStoryMargin=function(){if(!devFlight.session)storyMarginBeforeFlight();};

function attachDevFlight(){
 const q=devFlight,kind=battle?'battle':activeScene.kind,isolated=battle&&encounter53.active;
 const {speed,margin,height,far,focusRange}=devFlightProfiles[kind];
 const {x,z}=encounter53.center??player;
 const bounds=isolated?[x-86,x+86,z-88,z+86]:activeScene.bounds.map((edge,i)=>edge+(i%2?margin:-margin));
 const {position,quaternion,aspect,near,fov,zoom,view}=camera,uniforms=post.material.uniforms;
 const defeated=new Set((battle?.enemies??[]).filter(e=>e.hp<=0).map(e=>e.actor));
 const drawTimes=new Set([windUniforms.time,weather.time,interior66.time,world.userData.roomFlame29?.material.uniforms.time,
  ...(world.userData.homePortals139??[]).map(portal=>portal.material.uniforms.time)]);
 bounds[0]=Math.min(bounds[0],position.x);bounds[1]=Math.max(bounds[1],position.x);
 bounds[2]=Math.min(bounds[2],position.z);bounds[3]=Math.max(bounds[3],position.z);
 q.session={kind,world,scene:activeScene,battle,bounds,height,far,focusRange,viewport:[innerWidth,innerHeight],
  pose:{position:position.clone(),quaternion:quaternion.clone(),target:cameraTarget.clone(),focus:focusPoint.clone(),
   projection:{aspect,near,far:camera.far,fov,zoom,view:view&&{...view}},focusDepth:uniforms.focus.value,clip:uniforms.nearFar.value.clone()},
  actors:actors.map(actor=>flightActorPose(actor,defeated)),
  playing:false,idled:false,elapsed:0,wallTime:performance.now()*.001,
  drawTimes:[...drawTimes].filter(Boolean).map(uniform=>[uniform,uniform.value]),
  fog:kind==='overworld'&&scene.fog?.isFog?[scene.fog,scene.fog.near,scene.fog.far]:null};
 q.position.copy(position);q.angles.setFromQuaternion(quaternion,'YXZ');q.speed=speed;
 hideDevConsole60();clearFlightInput();
 document.body.classList.add('dev-flight-active');flightBar.hidden=false;syncDevFlightUI();syncDevFlightPlayback();
 drawFlightCamera();updateRenderBudget(true);
}
function detachDevFlight(){
 const q=devFlight,resume=q.session;
 if(!resume)return null;
 q.session=null;clearFlightInput();keys.clear();
 flightBar.hidden=true;document.body.classList.remove('dev-flight-active');syncDevFlightUI();
 if(resume.fog){const [fog,near,far]=resume.fog;fog.near=near;fog.far=far;}
 if(sameDevFlightScene(resume)){
  const {pose,viewport}=resume,uniforms=post.material.uniforms;
  Object.assign(camera,pose.projection);camera.position.copy(pose.position);camera.quaternion.copy(pose.quaternion);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  cameraTarget.copy(pose.target);focusPoint.copy(pose.focus);
  uniforms.nearFar.value.copy(pose.clip);uniforms.focus.value=pose.focusDepth;
  for(const {actor,rotation,frame,scaleY,idle} of resume.actors){
   actor.mesh.quaternion.copy(rotation);
   if(!resume.idled||!idle)continue;
   actor.mesh.scale.y=scaleY;
   if(frame){setActorFrame(actor,frame.action,frame.index);actor.frame=frame;}
  }
  if(viewport[0]!==innerWidth||viewport[1]!==innerHeight)updateCamera(1,true);
  updateRenderBudget(true);
 }
 resetSimulation();
}
function toggleDevFlight(){
 const q=devConsole60;
 if(devFlight.session){detachDevFlight();q.status='God Mode off';}
 else if(devFlightAvailable()){attachDevFlight();q.status='God Mode on';}
 else return;
 q.error='';renderDevConsole60();
}
const devActionBeforeFlight=runDevAction60;
runDevAction60=async function(action,...args){
 if(action==='god-mode')return toggleDevFlight();
 if(action==='god-hide-ui'){
  if(devFlightAvailable())toggleDevFlightUI();
  return;
 }
 if(devFlight.session&&devConsole60.unlocked&&!devConsole60.running)detachDevFlight();
 return devActionBeforeFlight(action,...args);
};

const flightKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyE','KeyQ','Space','KeyC','ShiftLeft','ShiftRight']);
function handleFlightKey(event){
 if(!devFlight.session||devConsole60.open||event.target.closest?.('input,select,textarea,[contenteditable]'))return;
 if(event.altKey||event.ctrlKey||event.metaKey)return;
 if(event.key==='Tab'||(event.code==='Space'||event.code==='Enter')&&event.target.closest?.('#dev-flight-controls button,.dev-badge60'))return;
 if(flightKeys.has(event.code)){
  if(event.type==='keydown')devFlight.keys.add(event.code);else devFlight.keys.delete(event.code);
  event.preventDefault();event.stopImmediatePropagation();
 }else if(event.code==='KeyH'){
  event.preventDefault();event.stopImmediatePropagation();
  if(event.type==='keydown'&&!event.repeat)toggleDevFlightUI();
 }else if(event.code==='KeyP'){
  event.preventDefault();event.stopImmediatePropagation();
  if(event.type==='keydown'&&!event.repeat)setDevFlightPlaying(!devFlight.session.playing);
 }else if(event.code==='Escape'&&event.type==='keydown'){
  event.preventDefault();event.stopImmediatePropagation();
  if(!event.repeat)void toggleDevFlight();
 }else if(event.key.length===1||event.key==='Enter'){
  event.preventDefault();event.stopImmediatePropagation();
 }
}
window.addEventListener('keydown',handleFlightKey,true);window.addEventListener('keyup',handleFlightKey,true);

function handleFlightCanvas(event){
 if(event.target!==flightCanvas||!devFlight.session||devConsole60.open)return;
 event.preventDefault();event.stopImmediatePropagation();
 const q=devFlight,type=event.type;
 if(type==='wheel')q.speed=clamp(q.speed*Math.exp(-Math.sign(event.deltaY)*.18),4,450);
 if(type==='pointerdown'&&(event.button===2||event.pointerType==='touch')&&!q.drag){
  q.drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  flightCanvas.setPointerCapture(event.pointerId);
 }
 if(q.drag?.id!==event.pointerId)return;
 if(type==='pointermove'){
  q.angles.y-=(event.clientX-q.drag.x)*.004;
  q.angles.x=clamp(q.angles.x-(event.clientY-q.drag.y)*.004,-1.54,1.54);
  q.drag.x=event.clientX;q.drag.y=event.clientY;q.dirty=true;
 }else if(type==='pointerup'||type==='pointercancel'||type==='lostpointercapture')q.drag=null;
}
// Capture ahead of the battle and exploration canvas listeners.
for(const event of ['wheel','pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','dblclick','contextmenu'])window.addEventListener(event,handleFlightCanvas,{capture:true,passive:false});
function handleFlightTap(event){
 const q=devFlight;
 if(!q.session||devConsole60.open||event.target!==flightCanvas)return;
 event.stopImmediatePropagation();
 const touch=event.changedTouches[0];
 if(event.type==='touchstart'){
  q.touchTap=event.touches.length===1?{id:touch.identifier,x:touch.clientX,y:touch.clientY,time:event.timeStamp}:null;
  if(!q.touchTap)q.lastTap=null;
  return;
 }
 const start=q.touchTap;
 if(!start||start.id!==touch.identifier)return;
 if(event.type==='touchcancel'||Math.hypot(touch.clientX-start.x,touch.clientY-start.y)>12){q.touchTap=q.lastTap=null;return;}
 if(event.type!=='touchend')return;
 q.touchTap=null;
 if(event.timeStamp-start.time>600){q.lastTap=null;return;}
 const previous=q.lastTap,at={x:touch.clientX,y:touch.clientY,time:event.timeStamp};
 if(previous&&at.time-previous.time<760&&Math.hypot(at.x-previous.x,at.y-previous.y)<36){
  q.lastTap=null;toggleDevFlightUI();
 }else q.lastTap=at;
}
for(const event of ['touchstart','touchmove','touchend','touchcancel'])window.addEventListener(event,handleFlightTap,{capture:true,passive:true});
flightBar.addEventListener('pointerdown',event=>{
 const control=event.target.closest('[data-fly-axis]');if(!control||!devFlight.session)return;
 event.preventDefault();control.setPointerCapture(event.pointerId);devFlight.touches.set(event.pointerId,control.dataset.flyAxis);
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])flightBar.addEventListener(name,event=>devFlight.touches.delete(event.pointerId));

const engineBeforeDevFlight=installEngine;
installEngine=function(...args){
 const result=engineBeforeDevFlight(...args),previous=window.render_game_to_text;
 window.render_game_to_text=()=>{
  const data=JSON.parse(previous());
  data.godMode={active:!!devFlight.session};
  if(devFlight.session){
   data.godMode.scene=devFlight.session.kind;data.godMode.sceneKey=activeScene.key;
   data.godMode.stage=encounter53.active?encounter53.selected:null;
   data.godMode.eye=devFlight.position.toArray();data.godMode.speed=devFlight.speed;data.godMode.uiHidden=devFlight.hideUI;
   data.godMode.playing=devFlight.session.playing;data.godMode.idleSeconds=devFlight.session.elapsed;
  }
  return JSON.stringify(data);
 };
 return result;
};
