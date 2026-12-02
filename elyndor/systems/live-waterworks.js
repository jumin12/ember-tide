// A working undershot mill: radial paddles cross the real river surface, and
// water, wheel, planar mirrors and their shadows use this presented frame.
const mill111={world:null,angle:0,previous:0,speed:0,wake:{value:new THREE.Vector4()},contact:{value:new THREE.Vector3()},spray:null};
function wheelPit111(x,z,y){
 const center=brookChannel(91)+brookWidth(91)-1.9,r=Math.max(Math.abs(x-center)/1.65,Math.abs(z-91)/3.15);if(r>=1)return y;return mix(y,Math.min(y,.25),1-smooth(.70,1,r));
}
const millGroundBefore111=groundAt;
groundAt=function(x,z,...args){const y=millGroundBefore111(x,z,...args);return activeScene?.key==='brookstead'?wheelPit111(x,z,y):y;};
// The cottage's terrain grading used to fill the channel around its wheel.
// Cut a small wheelpit in the actual riverbed, leaving the bank and mill alone.
const millSeatingBefore111=seatTerrain45;
seatTerrain45=function(...args){const r=millSeatingBefore111(...args);if(activeScene?.key!=='brookstead'||world.userData.wheelPit111)return r;
 const point=V3(),inverse=new THREE.Matrix4(),seen=new Set();let changed=0;
 for(const m of world.userData.terrainChunks??[]){m.updateMatrixWorld(true);inverse.copy(m.matrixWorld).invert();for(const g of new Set([m.geometry,m.userData.fullGeometry].filter(Boolean))){if(seen.has(g))continue;seen.add(g);const p=g.attributes.position;let dirty=false;
  for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const y=wheelPit111(point.x,point.z,point.y);if(y>=point.y-.00001)continue;point.y=y;point.applyMatrix4(inverse);p.setXYZ(i,point.x,point.y,point.z);dirty=true;changed++;}
  if(dirty){p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();}
 }}delete world.userData.terrainSampler64;heightCache41.cells.clear();world.userData.wheelPit111={vertices:changed,floor:.25};return r;};
function groundTriangle111(x,z){
 const ray=new THREE.Raycaster(V3(x,500,z),V3(0,-1,0),0,1000),hits=ray.intersectObjects(world.userData.terrainChunks??[],false);return hits[0]?.point.y??groundAt(x,z);
}
function buildMillRail111(parent){
 world.updateMatrixWorld(true);const posts=[],records=[];
 for(let i=0;i<=8;i++){
  const z=96.25+i*1.1;let x=brookChannel(z)+brookWidth(z)+mix(1.4,2.5,smooth(96,101,z)),samples;
  const sample=()=>[-.145,0,.145].flatMap(dx=>[-.145,0,.145].map(dz=>groundTriangle111(x+dx,z+dz)));
  for(let move=0;move<5;move++){samples=sample();if(Math.max(...samples)-Math.min(...samples)<.4)break;x+=.25;}samples=sample();
  const ground=groundTriangle111(x,z),bottom=Math.min(...samples)-.12,top=ground+1.17;
  box(x,(bottom+top)/2,z,.17,top-bottom,.17,'wood','#a18a6b',parent);
  const footingTop=Math.max(...samples)+.035;box(x,(bottom+footingTop)/2,z,.29,footingTop-bottom,.29,'wall','#b9bbb0',parent);
  posts.push(V3(x,ground,z));records.push({x,z,ground,bottom,footingTop,samples});
 }
 for(let i=1;i<posts.length;i++)for(const h of[.48,1.01])beam(posts[i-1].clone().add(V3(0,h,0)),posts[i].clone().add(V3(0,h,0)),.065,'wood','#b19b7c',parent);
 world.userData.rail111={posts:records,groundSource:'rendered terrain triangles',maxFloatingGap:Math.max(...records.map(p=>p.bottom-Math.min(...p.samples)))};
}
const workingMillBefore111=buildWorkingCanal;
buildWorkingCanal=function(...args){
 const r=workingMillBefore111(...args);if(activeScene?.key!=='brookstead')return r;
 const old=world.userData.waterwheel,shared=new Set(Object.values(sharedGeo));old.removeFromParent();const unused=new Set();old.traverse(o=>{if(o.geometry&&!shared.has(o.geometry))unused.add(o.geometry);});for(const g of unused)g.dispose();
 const wheel=new THREE.Group();wheel.name='River-driven oak waterwheel';wheel.userData.liveWheel111=true;world.add(wheel);world.userData.waterwheel=wheel;
 wheel.position.set(brookChannel(91)+brookWidth(91)-1.9,2.95,91);wheel.matrixAutoUpdate=true;mill111.wake.value.set(wheel.position.x,91,0,0);
 const rim=new THREE.TorusGeometry(2.02,.105,8,64),band=new THREE.TorusGeometry(2.035,.034,6,64);
 for(const x of[-.48,.48]){
  const ring=mesh(rim,material('wood','#a89373'),x,0,0,wheel);ring.rotation.y=Math.PI/2;
  const iron=mesh(band,material('metal','#69716c',{roughness:.56,metalness:.72}),x,0,0,wheel);iron.rotation.y=Math.PI/2;
  for(let i=0;i<10;i++){const a=i*TAU/10;beam(V3(x,Math.cos(a)*.25,Math.sin(a)*.25),V3(x,Math.cos(a)*1.97,Math.sin(a)*1.97),.075,'wood','#9f8a68',wheel);}
 }
 // The broad paddle faces are radial, so the lower blades catch the current.
 // The previous tangential, oppositely rotated boards could not do this.
 for(let i=0;i<24;i++){const a=i*TAU/24,g=new THREE.Group();g.position.set(0,Math.cos(a)*1.98,Math.sin(a)*1.98);g.rotation.x=a;wheel.add(g);
  box(0,0,0,1.13,.44,.12,'wood','#a49173',g);for(const x of[-.39,.39])box(x,0,.071,.045,.45,.033,'metal','#626b65',g);
 }
 const hub=mesh(new THREE.CylinderGeometry(.245,.245,1.65,16),material('wood','#8b775d'),0,0,0,wheel);hub.rotation.z=Math.PI/2;
 for(const x of[-.60,.60]){const collar=mesh(new THREE.CylinderGeometry(.32,.32,.10,16),material('metal','#69716c',{roughness:.54,metalness:.72}),x,0,0,wheel);collar.rotation.z=Math.PI/2;}
 mergeGroup(wheel);wheel.matrixAutoUpdate=true;mill111.world=world;mill111.angle=mill111.previous=mill111.speed=0;
 world.userData.mill111={radius:2.20,paddles:24,axis:'x',currentDirection:'+z',rotationDirection:'-x',submerged:0,speed:0};return r;
};
const millFxBefore111=updateWorldFX;
updateWorldFX=function(dt){
 millFxBefore111(dt);if(activeScene?.key!=='brookstead'||mill111.world!==world)return;
 const wheel=world.userData.waterwheel;if(!wheel?.userData.liveWheel111)return;
 const q=riverState17(),fill=world.userData.waterPools.find(p=>p.userData.waterRole==='millrace')?.userData.fill17;
 const level=fill?sampleCurrent18(fill,wheel.position.z,q):1.55,depth=Math.max(0,level-(wheel.position.y-2.20)),wet=q.released?smooth(.10,.65,depth)*smooth(0,.7,q.age-arrival108(wheel.position.z)):0;
 const wanted=wet*clamp(brookHydraulics.flow.value/.72,0,1)*1.32;
 mill111.previous=mill111.angle;mill111.speed=mix(mill111.speed,wanted,1-Math.exp(-Math.max(0,dt)*1.8));mill111.angle-=Math.max(0,dt)*mill111.speed;
 wheel.rotation.x=mill111.angle;wheel.updateMatrix();wheel.updateMatrixWorld(true);
 const exit=Math.sqrt(Math.max(0,2.08**2-(level-wheel.position.y)**2));mill111.contact.value.set(wheel.position.x,level+.025,wheel.position.z+exit);
 mill111.wake.value.set(wheel.position.x,wheel.position.z,wet,mill111.speed);Object.assign(world.userData.mill111,{submerged:depth,waterLevel:level,speed:mill111.speed,angle:mill111.angle});
};
const millPresentationBefore111=renderSimulation;
renderSimulation=function(alpha){
 const wheel=mill111.world===world?world.userData.waterwheel:null;if(!wheel?.userData.liveWheel111)return millPresentationBefore111(alpha);
 wheel.rotation.x=mix(mill111.previous,mill111.angle,alpha);wheel.updateMatrix();try{return millPresentationBefore111(alpha);}finally{wheel.rotation.x=mill111.angle;wheel.updateMatrix();}
};

// Real moving water retains its native color. Only the wheel's short wake and
// the corrugated falling sheets aerate, with no bright stationary mist cards.
const mirrorReprojection111=`
 uniform mat4 reflectionMatrix62,upperMatrix62,mirrorInverse111,upperInverse111;
 uniform sampler2D mirrorDepth111,upperDepth111;
 uniform vec3 mirrorEye111,upperEye111;
 uniform vec2 mirrorDepthReady111;
 vec4 reprojectMirror111(vec4 projected,sampler2D depthMap,mat4 inverseProjection,mat4 projection,vec3 sourceEye,float ready){
  vec3 movement=cameraPosition-sourceEye;
  if(ready<.5||projected.w<=.001||dot(movement,movement)<.000001)return projected;
  vec2 uv=projected.xy/projected.w;
  if(any(lessThan(uv,vec2(.005)))||any(greaterThan(uv,vec2(.995))))return projected;
  float depth=texture2D(depthMap,uv).x;
  if(depth>=.99999)return projected;
  vec4 reflectedPoint=inverseProjection*vec4(uv,depth,1.);
  vec3 ray=worldWater62-cameraPosition;ray.y=-ray.y;
  if(reflectedPoint.w<=.000001||ray.y<=.001)return projected;
  float distance=(reflectedPoint.y/reflectedPoint.w-worldWater62.y)/ray.y;
  if(distance<=0.)return projected;
  vec4 current=projection*vec4(worldWater62+ray*distance,1.);
  if(current.w<=.001)return projected;
  vec2 change=clamp(current.xy/current.w-uv,vec2(-.022),vec2(.022));
  return vec4(projected.xy+change*projected.w,projected.zw);
 }
`;
const movingWaterBefore111=waterMaterial62;
waterMaterial62=function(o,...args){
 const m=movingWaterBefore111(o,...args),before=m.onBeforeCompile,key=m.customProgramCacheKey(),brook=activeScene?.key==='brookstead',u=waterUniforms62.get(m);
 Object.assign(u,{mirrorDepth111:{value:null},upperDepth111:{value:null},mirrorInverse111:{value:new THREE.Matrix4()},upperInverse111:{value:new THREE.Matrix4()},
  mirrorEye111:{value:V3()},upperEye111:{value:V3()},mirrorDepthReady111:{value:new THREE.Vector2()}});
 m.userData.liveWater111=true;m.onBeforeCompile=function(s,...a){before.call(this,s,...a);
  // A small wave displacement keeps a reflected face sharp, while moving it
  // with the surface. The former offset displaced it by tens of screen pixels.
  s.fragmentShader=s.fragmentShader.replace('vec2 ripple62=vec2(waveX62,waveZ62)*.04','vec2 ripple62=vec2(waveX62,waveZ62)*.0035');
  // The stored depth lets a cached image follow the current reflected ray
  // between captures. Fresh captures take the exact planar projection.
  s.fragmentShader=s.fragmentShader.replace('float mirrorCoverage62(vec4 p)',mirrorReprojection111+'float mirrorCoverage62(vec4 p)')
   .replace(',uv62=reflected62.xy/max(.001,reflected62.w)+ripple62;',`;vec4 lower111=reprojectMirror111(reflected62,mirrorDepth111,mirrorInverse111,reflectionMatrix62,mirrorEye111,mirrorDepthReady111.x);vec2 uv62=lower111.xy/max(.001,lower111.w)+ripple62;`)
   .replace('mirrorCoverage62(reflected62);','mirrorCoverage62(lower111);')
   .replace('vec2 up62=upperReflected62.xy/max(.001,upperReflected62.w)+ripple62;',`vec4 upper111=reprojectMirror111(upperReflected62,upperDepth111,upperInverse111,upperMatrix62,upperEye111,mirrorDepthReady111.y);vec2 up62=upper111.xy/max(.001,upper111.w)+ripple62;`)
   .replace('mirrorCoverage62(upperReflected62),','mirrorCoverage62(upper111),');
  if(brook){s.uniforms.millWake111=mill111.wake;s.fragmentShader='uniform vec4 millWake111;\n'+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('foam62=clamp(foam62,0.,.7);',`float wakeAlong111=worldWater62.z-millWake111.y;float wakeWidth111=.55+max(0.,wakeAlong111)*.13;float wake111=exp(-pow((worldWater62.x-millWake111.x)/wakeWidth111,2.))*smoothstep(-.6,1.,wakeAlong111)*(1.-smoothstep(2.,6.,wakeAlong111))*millWake111.z;
    foam62+=wake111*smoothstep(.47,.76,foamGrain62)*.22;
    if(cascade62>.5){float sheet111=1.-abs(normalize(cross(dFdx(worldWater62),dFdy(worldWater62))).y);float bubbles111=texture2D(foamArt103,stream62*vec2(.80,1.6)).r;foam62+=sheet111*smoothstep(.48,.82,bubbles111)*.25*opening108;}
    foam62=clamp(foam62,0.,.78);`);
  }
 };m.customProgramCacheKey=()=>key+'-live-water-depth111-'+brook;return m;
};
const shapedFallsBefore111=updateCascadeJoins18;
updateCascadeJoins18=function(q){
 shapedFallsBefore111(q);if(activeScene?.key!=='brookstead')return;
 world.userData.fallsPhase111=damState108().phase.value;
 for(const fall of world.userData.brookFallObjects??[]){if(!fall.visible)continue;const j=fall.userData.join,p=fall.geometry.attributes.position,n=fall.geometry.attributes.normal,ys=j.rows108,phase=damState108().phase.value;
  for(let row=0;row<=32;row++){const t=row/32,envelope=Math.sin(t*Math.PI)**2,z=mix(j.z-j.halfSpan,j.z+j.halfSpan,t),lo=Math.max(0,row-1),hi=Math.min(32,row+1),slope=(ys[hi]-ys[lo])/((hi-lo)*j.halfSpan/16);
   for(let col=0;col<13;col++){const i=row*13+col,x=p.getX(i)+fall.position.x,a=x*3.1-phase*2.4,wave=Math.sin(a)*.024*envelope,dx=Math.cos(a)*3.1*.024*envelope,dz=Math.sin(a)*.024*Math.sin(t*TAU)*Math.PI/(j.halfSpan*2),inv=1/Math.hypot(dx,1,slope+dz);p.setY(i,ys[row]-j.top+wave);n.setXYZ(i,-dx*inv,inv,-(slope+dz)*inv);}
  }p.needsUpdate=n.needsUpdate=true;
 }
};

// Nearby foliage retains its main-view geometry in shadows and mirrors. Only
// distant batches use a cheaper silhouette; the mill and actors stay exact.
secondaryForest106=function(fn,shadow=false){
 const saved=[],objects=encounter53.active&&arena88.current?arena88.current.secondaryForests106??[]:scenery.forestMeshes;
 for(const o of objects){const low=o.userData.shadowGeometry106??o.userData.nativeLods30?.[2],c=o.userData.center;if(!o.visible||!o.userData.botany104||!low||shadow&&!o.castShadow)continue;
  if(c&&player&&Math.hypot(c.x-player.x,c.z-player.z)<(activeScene.kind==='overworld'?80:38))continue;saved.push([o,o.geometry]);o.geometry=low;
 }try{return fn();}finally{for(const[o,g]of saved)o.geometry=g;}
};
const shadowFitBefore111=fitVisibleShadows;
fitVisibleShadows=function(...args){
 const outdoor=world&&!encounter53.active&&['poi','overworld'].includes(activeScene?.kind);if(outdoor)shadow36.last=-100;
 const r=shadowFitBefore111(...args);if(outdoor){sun.shadow.radius=.35;renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true;}return r;
};
const liveCapabilityBefore111=applyCapabilityBudget;let liveCapabilityKey111='';
applyCapabilityBudget=function(...args){
 if(!renderer||!sun)return liveCapabilityBefore111(...args);const low=state.settings.quality==='low'||softwareBudget(),desired=low?1024:touchDevice33()?1536:profile33()===3?3072:2048,key=[world?.uuid,state.settings.quality,profile33(),innerWidth,innerHeight,devicePixelRatio].join('|');
 if(liveCapabilityKey111===key&&sun.shadow.mapSize.x===desired)return;const r=liveCapabilityBefore111(...args);liveCapabilityKey111=key;
 if(sun.shadow.mapSize.x!==desired){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(desired,desired);renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true;}return r;
};

const mirrors111={world:null,owned:new Map(),frames:0,passes:0,shadowFrames:0,size:new THREE.Vector2(),bias:new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),frustum:new THREE.Frustum(),matrix:new THREE.Matrix4()};
const presentation111={depth:0,id:0,mirrored:-1},presentationBefore111=render;
render=function(...args){if(!presentation111.depth)presentation111.id++;presentation111.depth++;try{return presentationBefore111(...args);}finally{presentation111.depth--;}};
function mirrorSize111(target){
 renderer.getDrawingBufferSize(mirrors111.size);
 const phone=touchDevice33(),quality=state.settings.quality,high=quality==='high';
 // A balanced-tier change should resize one color buffer. Reallocating
 // five live water targets on the next walk frame can stall the GPU driver.
 if(quality==='balanced'&&!softwareBudget()){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),phoneRaster=usesPhoneRaster92(w,h);
  const ratio=Math.min(devicePixelRatio||1,phoneRaster?3:1.25,Math.sqrt((phoneRaster?4300000:2400000)/(w*h)));
  mirrors111.size.set(Math.max(160,Math.round(w*ratio)),Math.max(160,Math.round(h*ratio)));
 }
 const {x,y}=mirrors111.size;
 const scale=Math.min(phone?.5:high?.8:.625,Math.sqrt((phone?360000:high?1050000:640000)/(x*y)));
 const w=Math.max(1,Math.round(x*scale)),h=Math.max(1,Math.round(y*scale));
 if(target.width!==w||target.height!==h){target.setSize(w,h);target.texture.generateMipmaps=false;target.texture.minFilter=target.texture.magFilter=THREE.LinearFilter;}
}
function waterVisible111(o){
 if(!o?.visible)return false;const patches=o===water?world.userData.waterPatches:o.userData.poolPatches;if(patches?.length)return patches.some(b=>mirrors111.frustum.intersectsBox(b));
 if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();return mirrors111.frustum.intersectsObject(o);
}
const cascadeLevels111={70:['reservoir','headrace'],80:['headrace','millrace'],98:['millrace','lowerBrook']};
function cascadeRoles111(fall){return cascadeLevels111[fall.userData.join.z]??cascadeLevels111[98];}
// Reflect the main eye and basis across the actual surface. A slightly wider
// capture gives ripples and short camera moves room around the frame edges.
function setWaterMirrorCamera(level,source=camera){
 const c=reflectionCamera,plane=new THREE.Plane(V3(0,1,0),-level-.012);
 c.copy(source);c.position.setFromMatrixPosition(source.matrixWorld);c.position.y=2*level-c.position.y;
 const forward=source.getWorldDirection(V3());forward.y*=-1;
 c.up.setFromMatrixColumn(source.matrixWorld,1);c.up.y*=-1;
 c.lookAt(forward.add(c.position));c.updateMatrixWorld(true);
 const e=c.projectionMatrix.elements;
 for(const i of [0,5,8,9])e[i]*=.89;
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 const eyePlane=plane.clone().applyMatrix4(c.matrixWorldInverse),v=new THREE.Vector4(...eyePlane.normal.toArray(),eyePlane.constant);
 const q=new THREE.Vector4(Math.sign(v.x)||1,Math.sign(v.y)||1,1,1).applyMatrix4(c.projectionMatrixInverse);
 const denominator=v.dot(q);
 if(denominator>.0001){
  v.multiplyScalar(2/denominator);
  e[2]=v.x-e[3];e[6]=v.y-e[7];e[10]=v.z-e[11];e[14]=v.w-e[15];c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  // The near plane now clips at this exact water height; a matching shader
  // plane removed nothing more and linked a second program per material.
  return null;
 }
 return plane;
}
function presentShadow111(){
 // Enter through the renderer so its light/render state exists. Skip only
 // camera color draws; the real light-camera depth draws still execute once.
 const draw=renderer.renderBufferDirect,target=renderer.getRenderTarget(),clear=renderer.autoClear;
 renderer.renderBufferDirect=function(c,...args){if(c!==camera)return draw.call(this,c,...args);};renderer.autoClear=false;
 try{renderer.setRenderTarget(post.target);renderer.render(scene,camera);}finally{renderer.renderBufferDirect=draw;renderer.autoClear=clear;renderer.setRenderTarget(target);}
}
const previousMirrors111=updateReflection;
// Each level keeps the image and projection from the same draw. Continuous
// ripple time stays in the water shader; it is not a camera cut or a change
// to the reflected geometry. Refresh older images first on balanced/low.
const mirrorLevels111=new WeakMap();
Object.assign(mirrors111,{reuses:0});
function mirrorViewChanged111(s){
 const e=camera.projectionMatrix.elements,p=s?.projection.elements;
 return !s||s.world!==world||s.width!==innerWidth||s.height!==innerHeight||s.quality!==state.settings.quality||
  s.weather!==state.settings.weather||Math.abs(s.minutes-state.worldMinutes)>12||
  s.waterworks!==mirrorWaterworks111()||s.eye.distanceToSquared(camera.position)>4||
  Math.abs(s.rotation.dot(camera.quaternion))<.997||Math.abs(e[0]-p[0])>.05||Math.abs(e[5]-p[5])>.05||e[8]!==p[8]||e[9]!==p[9];
}
function mirrorWaterworks111(){return (state.flags.gate_open?1:0)+(state.flags.pump_repaired?2:0)+(state.river17?.released?4:0);}
function mirrorImageDue111(s,now,level,phone){
 const moving=s.eye.distanceToSquared(camera.position)>.020||Math.abs(s.rotation.dot(camera.quaternion))<.9999;
 return now-s.at>=(moving?(phone?39:30):(phone?82:67))||Math.abs(s.level-level)>.025;
}
function mirrorPoseExpired111(s){
 const travel=activeScene.kind==='overworld'?4:1.2;
 return s.eye.distanceToSquared(camera.position)>travel*travel||Math.abs(s.rotation.dot(camera.quaternion))<.9997;
}
function mirrorDepthTarget111(target){
 if(target.depthTexture)return;
 target.dispose();
 const depth=new THREE.DepthTexture(target.width,target.height,THREE.UnsignedIntType);
 depth.minFilter=depth.magFilter=THREE.NearestFilter;
 target.depthTexture=depth;
}
function bindMirror111(u,mirror,upper=false){
 if(upper){
  u.upperMirror62.value=mirror.target.texture;u.upperMatrix62.value=mirror.matrix;
  u.upperDepth111.value=mirror.target.depthTexture;u.upperInverse111.value=mirror.inverse;u.upperEye111.value=mirror.eye;
  u.mirrorDepthReady111.value.y=1;
 }else{
  u.mirror62.value=mirror.target.texture;u.reflectionMatrix62.value=mirror.matrix;
  u.mirrorDepth111.value=mirror.target.depthTexture;u.mirrorInverse111.value=mirror.inverse;u.mirrorEye111.value=mirror.eye;
  u.mirrorDepthReady111.value.x=1;u.reflect62.value=1;
 }
}
updateReflection=function(...args){
 installMirrorFootprint151();
 if(!world||encounter53.active||!['poi','overworld'].includes(activeScene?.kind)||!world.userData.water62)return previousMirrors111(...args);
 if((gameLoading||loading36.active)&&!loading36.presentingDestination)return previousMirrors111(...args);
 if(presentation111.depth){if(presentation111.mirrored===presentation111.id)return;presentation111.mirrored=presentation111.id;}
 const now=performance.now(),phone=touchDevice33(),brook=activeScene.key==='brookstead';
 const phase=brook?damState108().phase.value:null,high=state.settings.quality==='high',loading=gameLoading||loading36.active;
 const known=mirrors111.known,cut=loading||mirrorViewChanged111(known);
 if(!cut&&!high&&!brook&&known.owners.length&&known.owners.every(o=>{
  const s=mirrorLevels111.get(o);return s&&!mirrorPoseExpired111(s)&&!mirrorImageDue111(s,now,s.level,phone);
 })){mirrors111.reuses++;return;}
 camera.updateMatrixWorld(true);mirrors111.frustum.setFromProjectionMatrix(mirrors111.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const surfaces=[],excluded=[];
 if(brook&&world.userData.fallsPhase111!==damState108().phase.value)updateCascadeJoins18(riverState17());
 const falls=brook?world.userData.brookFallObjects??[]:[];
 const adjoining=new Set(falls.filter(waterVisible111).flatMap(cascadeRoles111));
 let candidates;
 if(brook){candidates=[water,...world.userData.waterPools??[]].filter(o=>waterVisible111(o)||o?.visible&&adjoining.has(o.userData.waterRole));if(!candidates.length)return;}
 world.traverseVisible(o=>{
  if(o.isMesh&&o.userData.water62)surfaces.push(o);
  if(brook&&o.material?.userData.distantArchitecture26)excluded.push(o);
 });
 candidates??=surfaces.filter(o=>!o.userData.waterfall&&waterVisible111(o));if(!candidates.length)return;
 // Group the visible surfaces by water level, exactly as 1.67 did.
 const groups=new Map();
 for(const o of candidates){
  let level=o.position.y;if(brook&&o.userData.fill17){const f=o.userData.fill17;level=sampleCurrent18(f,(f.start+f.end)/2,riverState17());}
  else if(activeScene.kind==='overworld'&&o.userData.freshwater38)level=traversalWaterHeight(cameraTarget.x,cameraTarget.z)+.035;
  const key=o.userData.waterRole==='fountain'?'fountain':level.toFixed(3);let g=groups.get(key);
  if(!g){g={key,level,owner:o,surfaces:[]};groups.set(key,g);}
  g.surfaces.push(o);
 }
 const list=[...groups.values()],usedTargets=new Set();
 if(cut)mirrors111.known={world,width:innerWidth,height:innerHeight,quality:state.settings.quality,weather:state.settings.weather,
  minutes:state.worldMinutes,waterworks:mirrorWaterworks111(),eye:camera.position.clone(),rotation:camera.quaternion.clone(),projection:camera.projectionMatrix.clone(),owners:[]};
 // Keep the cut reference at the previous view, so a teleport refreshes all
 // levels while ordinary walking can distribute them between frames.
 const view=mirrors111.known;view.eye.copy(camera.position);view.rotation.copy(camera.quaternion);view.projection.copy(camera.projectionMatrix);view.owners=list.map(g=>g.owner);
 let allWater=null;
 for(const g of list){
  // The legacy target is resized by the device budget. Keep the capture and
  // its depth attachment owned by this pass, including for the main river.
  const o=g.owner;g.target=mirrors111.owned.get(o)??o.userData.poolTarget??null;
  // A second plane cannot overwrite the pixels paired with the first plane's matrix.
  if(usedTargets.has(g.target))g.target=null;
  if(g.target)usedTargets.add(g.target);
  g.fountain=g.key==='fountain';g.anchor=g.fountain?fountainMirrorView124():null;
  const s=g.state=mirrorLevels111.get(o);
  const missing=!s||s.world!==world||g.target!==s.target||s.anchor!==g.anchor;
  // Walking translates the visible camera; the basin keeps its own view of
  // the square. Explicit camera views still track their actual eye.
  g.required=missing||(g.anchor
   ?s.weather!==state.settings.weather||Math.abs(s.minutes-state.worldMinutes)>=6
   :cut||mirrorPoseExpired111(s)||g.fountain&&(!s.eye.equals(camera.position)||!s.rotation.equals(camera.quaternion)||!s.projection.equals(camera.projectionMatrix)));
  // A surface that joined this level since its last redraw is not yet reading
  // its image; redraw the level now so the image is drawn for it too.
  if(!g.required)g.required=g.surfaces.some(surface=>{const u=waterUniforms62.get(surface.material);return u&&(u.mirror62.value!==g.state.target.texture||u.reflectionMatrix62.value!==g.state.matrix||u.reflect62.value!==1);});
 }
 const selected=new Set(list.filter(g=>g.required));
 // At reduced graphics tiers, spreading due levels over separate frames
 // avoids a spike even if the rolling CPU cost is low between mirror draws.
 const crowded=brook&&list.length>=4&&device33.cpu>13.5;
 const limit=high?list.length:crowded||profile33()<2?1:2;
 const due=list.filter(g=>!g.anchor&&!g.required&&(high?(g.state.phase!==phase||now-g.state.at>=(phone?90:65)||!g.state.projection.equals(camera.projectionMatrix)||g.state.eye.distanceToSquared(camera.position)>.02):mirrorImageDue111(g.state,now,g.level,phone)));
 for(const g of due.sort((a,b)=>a.state.at-b.state.at)){if(selected.size>=limit)break;selected.add(g);}
 if(!selected.size){mirrors111.reuses++;return;}
 // The reflection reads this frame's actual sharp shadow depth, rather than
 // combining yesterday's depth texture with the newly fitted light matrix.
 scene.updateMatrixWorld();if(shadow36.due&&renderer.shadowMap.needsUpdate&&sun.shadow.needsUpdate){presentShadow111();mirrors111.shadowFrames++;}
 const oldTarget=renderer.getRenderTarget(),oldClip=renderer.clippingPlanes,auto=renderer.shadowMap.autoUpdate,pending=renderer.shadowMap.needsUpdate,sunPending=sun.shadow.needsUpdate,hidden=new Map(),forestMain=forest30.main.value;
 const hide=o=>{if(o&&!hidden.has(o)){hidden.set(o,o.visible);o.visible=false;}};for(const o of surfaces)hide(o);
 for(const o of perf.plants)if(o.userData.plantKey==='grassBlades')hide(o);
 for(const o of [world.userData.weatherBatch36,world.userData.dust22?.mesh,world.userData.mist28,world.userData.damSpray108,world.userData.millSpray111,world.userData.current19,world.userData.releaseSpray18,world.userData.shafts24?.group])hide(o);
 // A distant skyline model is a backdrop. It must not acquire a second
 // life in Brookstead's canal, or appear through banks in an under-water view.
 for(const o of excluded)hide(o);
 const updateMatrices=scene.matrixWorldAutoUpdate;
 // Party-reveal cutouts are only appropriate in the player's direct view.
 const depths=cutawayUniforms.depths.value,savedDepths=depths.slice(),fades=[];
 depths.fill(0);
 for(const cut of world.userData.cutaways??[])if(cut.fade.value){fades.push([cut.fade,cut.fade.value]);cut.fade.value=0;}
 scene.matrixWorldAutoUpdate=false;
 forest30.main.value=0;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=false;const rows=[],byRole=new Map();
 try{for(const g of list){
  const o=g.owner;
  if(selected.has(g)){
   let target=g.target;if(!target){target=new THREE.WebGLRenderTarget(256,256,{depthBuffer:true});mirrors111.owned.set(o,target);}
   if(g.anchor){
    if(target.width!==384||target.height!==384)target.setSize(384,384);
   }else mirrorSize111(target);
   mirrorDepthTarget111(target);
   const source=g.anchor??camera,plane=setWaterMirrorCamera(g.level,source);
   const s=g.state??{eye:V3(),rotation:new THREE.Quaternion(),projection:new THREE.Matrix4(),matrix:new THREE.Matrix4(),inverse:new THREE.Matrix4()};
   const matrix=s.matrix;matrix.copy(mirrors111.bias).multiply(reflectionCamera.projectionMatrix).multiply(reflectionCamera.matrixWorldInverse);
   s.inverse.copy(matrix).invert();renderer.clippingPlanes=plane?[...oldClip,plane]:oldClip;
   // Every surface that can read this image: this level, anything still pointing
   // at it, and Brookstead's cascades (which read the levels above and below).
   if(footprintWorthy151(target)){
    if(!allWater){allWater=[];world.traverse(w=>{if(w.isMesh&&w.userData.water62)allWater.push(w);});}
    const readers=new Set(g.surfaces);for(const w of allWater){const u=waterUniforms62.get(w.material);if(u&&(u.mirror62.value===target.texture||u.upperMirror62?.value===target.texture))readers.add(w);}
    for(const fall of falls)if(cascadeRoles111(fall).some(role=>g.surfaces.some(surface=>surface.userData.waterRole===role)))readers.add(fall);
    armMirrorFootprint151(matrix,target,readers,.022);
   }
   // Camera-facing actor planes and their contact decals belong to the main view.
   const hiddenActors=[];
   if(g.fountain){
    const f=world.userData.fountain123,objects=[world.userData.contacts39?.mesh,...actors.flatMap(a=>[a.mesh,a.shadow])];
    if(g.anchor)objects.push(f.streams,f.drops);
    for(const o of objects)if(o?.visible){o.visible=false;hiddenActors.push(o);}
   }
   try{renderer.setRenderTarget(target);renderer.render(scene,reflectionCamera);}
   finally{for(const o of hiddenActors)o.visible=true;disarmMirrorFootprint151();}
   mirrors111.passes++;liveSurfaceStats.reflections++;
   Object.assign(s,{world,resizes:device33.resizes,phase,at:now,target,matrix,level:g.level,frame:mirrors111.frames+1,
    anchor:g.anchor,weather:state.settings.weather,minutes:state.worldMinutes});
   s.eye.copy(source.position);s.rotation.copy(source.quaternion);s.projection.copy(source.projectionMatrix);
   mirrorLevels111.set(o,s);g.state=s;
   for(const surface of g.surfaces){const u=waterUniforms62.get(surface.material);if(u)bindMirror111(u,s);}
  }
  const mirror=g.state;if(!mirror)continue;
  for(const surface of g.surfaces){
   if(surface.userData.waterRole)byRole.set(surface.userData.waterRole,mirror);
   surface.userData.mirror111={frame:mirror.frame,level:mirror.level,width:mirror.target.width,height:mirror.target.height};rows.push({role:surface.userData.waterRole??(surface.userData.freshwater38?'river':'ocean'),...surface.userData.mirror111});
  }
 }
 // Cascades read the current upper and lower pool images; the continuation
 // shares its reservoir material, so no separate stale horizon mirror exists.
 for(const o of falls){
  const u=waterUniforms62.get(o.material);if(!u)continue;
  const [upperRole,lowerRole]=cascadeRoles111(o),upper=byRole.get(upperRole),lower=byRole.get(lowerRole);
  const up=upper??lower,down=lower??upper;u.reflect62.value=up?1:0;
  if(up){bindMirror111(u,up,true);bindMirror111(u,down);}
 }
 mirrors111.frames++;world.userData.liveMirrors111={frame:mirrors111.frames,passes:[...selected].length,levels:rows,perPresentedFrame:selected.size===list.length,shadowFrame:mirrors111.shadowFrames};
 }finally{scene.matrixWorldAutoUpdate=updateMatrices;renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=oldClip;renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=pending;sun.shadow.needsUpdate=sunPending;for(const[o,v]of hidden)o.visible=v;forest30.main.value=forestMain;depths.set(savedDepths);for(const[fade,value]of fades)fade.value=value;}
};
const disposeMirrorsBefore111=disposeContinuousWorld;
disposeContinuousWorld=function(...args){for(const t of mirrors111.owned.values())t.dispose();mirrors111.owned.clear();mill111.world=null;mill111.spray=null;return disposeMirrorsBefore111(...args);};
