// Build the connected continent only when travel or the atlas requests it.
// Retained-continent still reuses that exact world after its first visit.


// Warm-up cameras render unrelated geometry. Only the live mirror camera owns
// river pixels; a small target with the same output format compiles the same program.
function warmupRenderTarget(source){
 const t=source.texture;
 return new THREE.WebGLRenderTarget(2,2,{type:t.type,format:t.format,colorSpace:t.colorSpace,samples:source.samples});
}
async function compileVisible136(){
 if(!renderer.compile)return;
 const target=renderer.getRenderTarget(),clip=renderer.clippingPlanes,empty=new THREE.Scene(),stage=new THREE.Group();
 const mainFrustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
 const objects=[],programs=new Set(),leaves=new Set(perf.plants);
 scene.updateMatrixWorld();camera.updateMatrixWorld();
 mainFrustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 scene.traverseVisible(o=>{if(o.material&&o.layers.test(camera.layers))objects.push(o);});
 const within=(o,frustum)=>!o.frustumCulled||(o.isSprite?frustum.intersectsSprite(o):frustum.intersectsObject(o));
 const visibleWater=[water,...world?.userData.waterPools??[]].filter(o=>o?.visible&&(
  (o===water?world.userData.waterPatches:o.userData.poolPatches)?.some(box=>mainFrustum.intersectsBox(box))||within(o,mainFrustum)));
 const colour=warmupRenderTarget(post.target),mirror=visibleWater.length?warmupRenderTarget(reflectionTarget):null;
 const queue=(view,buffer,planes,accept)=>{
  renderer.setRenderTarget(buffer);renderer.clippingPlanes=planes;
  // Enter the correct HDR and clipping state while rendering no geometry.
  renderer.render(empty,view);
  stage.traverse=fn=>{for(const object of objects)if(accept(object))fn(object);};
  for(const material of renderer.compile(stage,view,scene)){
   const program=renderer.properties.get(material).currentProgram;
   if(program)programs.add(program);
  }
 };
 try{
  // Warm the main material families throughout the playable scene. On a
  // narrow mobile view, the first step can expose a whole new set of meshes.
  queue(camera,colour,clip,()=>true);
  if(mirror){
   const plane=setWaterMirrorCamera(visibleWater[0].position.y);
   queue(reflectionCamera,mirror,plane?[...clip,plane]:clip,o=>!o.userData.water62&&!leaves.has(o));
  }
  // Poll the captured programs for both passes together. The material's
  // currentProgram changes between passes, but each program stays usable.
  for(const program of renderer.info.programs??[])programs.add(program);
  while([...programs].some(program=>program.isReady&&!program.isReady())&&!renderer.getContext().isContextLost()){
   await new Promise(resolve=>setTimeout(resolve,10));
  }
 }finally{renderer.clippingPlanes=clip;renderer.setRenderTarget(target);mirror?.dispose();colour.dispose();}
}

let worldData136=null,vegetationData138=null;
async function ensureWorldData136(full=false){
 if(full?BAKED_WORLD36.vegetation64:BAKED_WORLD36.grid)return;
 if(full&&!BAKED_WORLD36.grid)await ensureWorldData136();
 if(full?vegetationData138:worldData136)return full?vegetationData138:worldData136;
 const task=(async()=>{
  async function read(url,compressed){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
   try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Could not load the world data. Reload to retry.');
    return compressed?await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json():await response.json();
   }finally{clearTimeout(timer);}
  }
  const files=full?(WORLD_DATA136.vegetation??WORLD_DATA136):(WORLD_DATA136.initial??WORLD_DATA136);let data;
  if(typeof DecompressionStream==='function'){try{data=await read(files.gzip,true);}catch{data=await read(files.plain,false);}}
  else data=await read(files.plain,false);
  if(full?!data.vegetation64?.trees?.data||!data.vegetation64?.plants:!data.grid?.data)throw Error('Incomplete world data. Reload to retry.');
  Object.assign(BAKED_WORLD36,data);
 })();if(full)vegetationData138=task;else worldData136=task;
 try{return await task;}catch(error){if(full)vegetationData138=null;else worldData136=null;throw error;}
}
const assetLoadBefore136=loadAssets;
loadAssets=async function(...args){const [result]=await Promise.all([assetLoadBefore136(...args),ensureWorldData136()]);return result;};

// Link only visible battle materials against their real HDR output. The old
// full-scene compile also linked the hidden town with combat light counts.
async function prepareBattlePrograms137(c){
 const effects=prepareBrenEffects116();
 const old=renderer.getRenderTarget(),visible=new THREE.Group();
 visible.traverse=fn=>c.scene.traverseVisible(o=>{if(o.layers.test(camera.layers))fn(o);});visible.traverseVisible=()=>{};
 let ready;
 try{
  renderer.setRenderTarget(makeArenaPost89().target);
  if(renderer.compileAsync)ready=renderer.compileAsync(visible,camera,c.scene);
  else renderer.compile(visible,camera,c.scene);
 }finally{renderer.setRenderTarget(old);}
 await Promise.all([ready,effects]);
}
const coverStartBefore137=startEncounterCover53;
startEncounterCover53=function(phase,duration){
 // Manual tester switches use a brief covered handoff. Selected cinematic
 // camera reveals still run in full; ordinary encounters are unchanged.
 if(devConsole60.active&&devConsole60.running)duration=Math.min(duration,devConsole60.motion==='full'&&phase==='enter'?.35:.14);
 return coverStartBefore137(phase,duration);
};

// Wait for the complete material/crop chain, not only the panorama download.
// Short tester covers must never reveal a partially prepared physical set.
const battleReady137=new Set(),battlePreparing137=new Map(),paintingBefore137=preparePainting90;
preparePainting90=function(stage,phase){
 const key=paintingKey90(stage,phase);if(battlePreparing137.has(key))return battlePreparing137.get(key);
 battleReady137.delete(key);const task=paintingBefore137(stage,phase).then(texture=>{battleReady137.add(key);return texture;}).finally(()=>battlePreparing137.delete(key));battlePreparing137.set(key,task);return task;
};
const battleCoverBefore137=advanceEncounterCover53;
advanceEncounterCover53=function(dt){
 const c=encounter53;if(c.phase==='enter'&&!c.swapped&&!battleReady137.has(paintingKey90(c.selected,battlePhase55()))&&c.time+dt>c.duration*.44){if(c.time<c.duration*.44)battleCoverBefore137(c.duration*.44-c.time);return;}
 return battleCoverBefore137(dt);
};
