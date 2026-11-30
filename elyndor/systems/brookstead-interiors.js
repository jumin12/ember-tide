// Authored, navigable cutaway rooms. The footprint and fixtures stay
// identical through the solar cycle; daylight and practical lights do the work.
const brookRooms66=new Set(Object.keys(INTERIORS));
// Reading a record must keep the full authored passage. The ambient chatter
// shortcut otherwise reduces it to one bubble and immediately advances it.
const recordDialogueBefore67=startDialogue;
startDialogue=function(...args){if(activeScene?.key!=='archives'||ambientSpeaker?.type!=='records')return recordDialogueBefore67(...args);const speaker=ambientSpeaker;ambientSpeaker=null;try{return recordDialogueBefore67(...args)}finally{ambientSpeaker=speaker}};
const interior66={day:{value:1},time:{value:0},built:0};
const roomGlazing66=new WeakMap();
function roomWindowMaterial66(){
 if(roomGlazing66.has(world))return roomGlazing66.get(world);
 // Look out from the sash at standing eye height. The elevated gameplay
 // camera can then show the horizon even when it points down into the room.
 const m=new THREE.ShaderMaterial({uniforms:{
  map:weather.cloudMap,time:weather.time,cover:weather.cloud,cloudHeight:weather.height,
  solar:celestial31.sun,moon:celestial31.moon,solarColour:celestial31.colour,day:celestial31.day,
  night:celestial31.night,twilight:celestial31.twilight,horizon:celestial31.horizon,zenith31:celestial31.zenith,
  cloudLight:celestial31.cloudLight,cloudShade:celestial31.cloudShade
 },vertexShader:`varying vec3 skyRay31,sashWorld66;
  void main(){
   vec3 p=(modelMatrix*vec4(position,1.)).xyz;
   sashWorld66=modelMatrix[3].xyz;
   vec2 bearing=normalize(sashWorld66.xz-cameraPosition.xz+vec2(.0001)),across=vec2(-bearing.y,bearing.x);
   vec2 sight=bearing+across*dot(p.xz-sashWorld66.xz,across)*.48;
   skyRay31=vec3(sight.x,.09+(p.y-sashWorld66.y)*.48+clamp((sashWorld66.y-3.5)*.028,-.04,.08),sight.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:'varying vec3 sashWorld66;uniform vec3 cloudLight,cloudShade;\n'+skyFragment31
   .replace('cameraPosition.xz','sashWorld66.xz').replace('cloudHeight-cameraPosition.y','cloudHeight-sashWorld66.y')
   .replace('gl_FragColor=vec4(c,1.);',`
   c=mix(c,mix(cloudLight,cloudShade,cloud*.75),cloud*.78*smoothstep(.02,.12,d.y));
   float a=atan(d.x,d.z),ridge=.021+.026*sin(5.*a)+.013*sin(13.*a)+.005*cos(41.*a);
   float edge=max(.003,fwidth(d.y-ridge));
   vec3 distanceColour=mix(zenith31,horizon,.45)*mix(.31,.54,day);
   c=mix(distanceColour,c,smoothstep(ridge-edge,ridge+edge,d.y));
   gl_FragColor=vec4(c,1.);`)});
 m.name='Exterior sky through interior glass';m.userData.keepSolidForPlayerReveal=true;m.userData.preserveSurfaceShader=true;
 roomGlazing66.set(world,m);return m;
}
let roomSupportCapture66=false;
function captureRoomProp66(name,x,y,z,build){
 const start=world.children.length,result=build(),nodes=world.children.slice(start);if(!roomSupportCapture66)return result;
 for(const o of nodes)o.userData.roomProp66=true;world.userData.supportedProps66??=[];world.userData.supportedProps66.push({name,x,y,z,nodes});return result;
}
const bottleSupportBefore66=roomBottle29,mugSupportBefore66=roomMug29,booksSupportBefore66=roomBooks29,plantSupportBefore66=roomPlant29;
roomBottle29=function(x,y,z,...args){return captureRoomProp66('bottle',x,y,z,()=>bottleSupportBefore66(x,y,z,...args));};
roomMug29=function(x,y,z,...args){return captureRoomProp66('mug',x,y,z,()=>mugSupportBefore66(x,y,z,...args));};
roomBooks29=function(x,y,z,...args){return captureRoomProp66('books',x,y,z,()=>booksSupportBefore66(x,y,z,...args));};
roomPlant29=function(x,y,z,s=1,flowers=false){if(!roomSupportCapture66)return plantSupportBefore66(x,y,z,s,flowers);return captureRoomProp66('potted plant',x,y,z,()=>{
 const pot=mesh(geo16('room66-clay-pot',()=>new THREE.LatheGeometry([[.14,0],[.20,.04],[.24,.32],[.26,.36],[.23,.39]].map(([r,y])=>new THREE.Vector2(r,y)),12)),roomMaterial29('terracotta86','#ffffff'),x,y,z);pot.scale.setScalar(s);
 mesh(geo16('room66-soil',()=>new THREE.CircleGeometry(.22,12)),roomMaterial29('earth','#514a36'),x,y+.36*s,z).rotation.x=-Math.PI/2;
 const leafKey='room66-living-leaves';let leaf=matCache.get(leafKey);if(!leaf){leaf=new THREE.MeshStandardMaterial({map:textures.leafOak30,alphaTest:.35,side:THREE.DoubleSide,roughness:.96,color:'#c1cfaa',emissive:'#2c4427',emissiveMap:textures.leafOak30,emissiveIntensity:.11});matCache.set(leafKey,leaf);}
 for(let i=0;i<5;i++){const a=i*2.399963,xx=x+Math.cos(a)*.17*s,zz=z+Math.sin(a)*.17*s,h=(.50+(i%3)*.1)*s;roomPart66('Potted plant stem',xx,y+.32*s+h*.4,zz,.017*s,h*.8,.017*s,'bark','#6e8051');const crown=mesh(branchSpray66(10),leaf,xx,y+.38*s+h,zz);crown.scale.set(.25*s,.30*s,.27*s);crown.rotation.y=a;}
 });};
roomBottle29=function(x,y,z,k=0,s=1){return captureRoomProp66('glass bottle',x,y,z,()=>{const id='glass-bottle67-'+k;let m=matCache.get(id);if(!m){m=new THREE.MeshPhysicalMaterial({color:['#527d77','#81966e','#ad8a56','#697c96','#c2b899'][k%5],roughness:.20,metalness:0,clearcoat:.65,clearcoatRoughness:.15,transparent:true,opacity:.95});m.userData.surface67='glass67';matCache.set(id,m);}mesh(geo16('glass-bottle-body67',()=>new THREE.CylinderGeometry(.11,.16,.4,10)),m,x,y+.2*s,z).scale.setScalar(s);mesh(geo16('glass-bottle-neck67',()=>new THREE.CylinderGeometry(.055,.085,.2,8)),m,x,y+.49*s,z).scale.setScalar(s);roomPart66('Bottle cork',x,y+.60*s,z,.10*s,.08*s,.10*s,'wood','#a58a69');});};
const roomPaintingBefore67=roomPainting29;
roomPainting29=function(...args){if(roomSupportCapture66&&args[2]<-8)return;return roomPaintingBefore67(...args);};
function checkRoomSupports66(){
 world.updateMatrixWorld(true);const supports=world.children.filter(o=>o.isMesh&&!o.userData.roomProp66&&!o.userData.dynamicFX&&!actors.some(a=>a.mesh===o||a.shadow===o));
 const ray=new THREE.Raycaster(),rows=[];ray.ray.direction.set(0,-1,0);
 for(const prop of world.userData.supportedProps66??[]){ray.ray.origin.set(prop.x,prop.y+.025,prop.z);ray.near=0;ray.far=1;const hits=ray.intersectObjects(supports,false),hit=hits[0];rows.push({name:prop.name,x:prop.x,y:prop.y,z:prop.z,gap:hit?prop.y-hit.point.y:null,supported:!!hit&&Math.abs(prop.y-hit.point.y)<.075});}
 world.userData.propSupports66=rows;return rows;
}
// Keep the original PixelLab grain and rug weaving, with a restrained walnut
// and indigo palette. This material pass changes no source image pixels.
const roomMaterialBefore66=roomMaterial29;
roomMaterial29=function(key,color,opts={}){
 const m=roomMaterialBefore66(key,color,opts);
 if(!['panel29','rug29'].includes(key)||m.userData.room66)return m;
 m.userData.room66=true;const before=m.onBeforeCompile,cache=m.customProgramCacheKey();
 m.onBeforeCompile=s=>{before(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float value66=dot(diffuseColor.rgb,vec3(.25,.55,.20));
 ${key==='panel29'?'diffuseColor.rgb=vec3(1.04,.86,.65)*(.12+value66*.62);':'diffuseColor.rgb=mix(vec3(.025,.070,.10),vec3(.70,.52,.27),smoothstep(.14,.64,value66));'}
 `);};m.customProgramCacheKey=()=>cache+'-room66-'+key;return m;
};
function roomPart66(name,x,y,z,w,h,d,key='wood',color='#c8b28b'){
 const o=roomBox29(x,y,z,w,h,d,key,color);o.name=name;return o;
}
const cutawayFront66=10.5;
function windowedSideWall66(x,windows,key,color){
 let from=-7.95;for(const z of windows){const left=z-.85,right=z+.85;if(left>from)roomPart66('Solid cutaway wall pier',x,3.8,(from+left)/2,.4,7.6,left-from,key,color);roomPart66('Wall below open window',x,1.14,z,.4,2.28,1.7,key,color);roomPart66('Wall above open window',x,6.16,z,.4,2.88,1.7,key,color);from=right;}
 roomPart66('Solid cutaway wall pier',x,3.8,(from+cutawayFront66)/2,.4,7.6,cutawayFront66-from,key,color);
}
function backWall67(key,door){
 const holes=[{x:-3.8,y:6.5,w:1.28,h:1.08},{x:3.8,y:6.5,w:1.28,h:1.08},...(door?[{x:0,y:2.3,w:2.5,h:4.6}]:[])],xs=[-10.5,10.5,...holes.flatMap(q=>[q.x-q.w/2,q.x+q.w/2])].sort((a,b)=>a-b),ys=[0,7.6,...holes.flatMap(q=>[q.y-q.h/2,q.y+q.h/2])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){const x=(xs[i]+xs[i-1])/2,y=(ys[j]+ys[j-1])/2,w=xs[i]-xs[i-1],h=ys[j]-ys[j-1];if(w<.001||h<.001||holes.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(y-q.y)<q.h/2))continue;roomPart66('Solid back wall around opening',x,y,-7.9,w,h,.45,key,'#b5ad99');}
 world.userData.wallOpenings67=holes;
}
function backRail67(name,y,h,key,color,door){if(door&&y<4.7)for(const side of[-1,1])roomPart66(name,side*5.875,y,-7.57,9.25,h,.18,key,color);else roomPart66(name,0,y,-7.57,21,h,.18,key,color);}
function roomBag66(x,y,z,s=1,color='#aa926d'){
 const start=world.children.length;
 const m=roomMaterial29('canvas86',color),bag=mesh(geo16('room66-seated-sack',()=>new THREE.LatheGeometry([[.22,.01],[.30,.07],[.35,.28],[.32,.54],[.22,.70],[.095,.78],[.13,.9],[.065,.95]].map(([r,y])=>new THREE.Vector2(r,y)),12)),m,x,y,z);bag.scale.set(s,s,s*.88);bag.name='Grounded tied provision sack';
 mesh(geo16('room66-tie',()=>new THREE.TorusGeometry(.10,.018,4,12)),roomMaterial29('wood','#86704c'),x,y+.78*s,z).rotation.x=Math.PI/2;
 if(roomSupportCapture66){const nodes=world.children.slice(start);nodes.forEach(o=>o.userData.roomProp66=true);(world.userData.supportedProps66??=[]).push({name:'sack',x,y,z,nodes});}
}
function roomRoll66(x,y,z,s=1,color='#899281'){
 const start=world.children.length;
 const o=mesh(geo16('room66-roll',()=>new THREE.CylinderGeometry(.20,.20,1,10)),roomMaterial29('wool86',color),x,y+.21*s,z);o.rotation.z=Math.PI/2;o.scale.setScalar(s);o.name='Rolled travelling blanket';
 for(const dx of[-.27,.27]){const t=mesh(geo16('room66-roll-tie',()=>new THREE.TorusGeometry(.205,.016,4,12)),roomMaterial29('wood','#826f50'),x+dx*s,y+.21*s,z);t.rotation.y=Math.PI/2;t.scale.setScalar(s);}
 if(roomSupportCapture66){const nodes=world.children.slice(start);nodes.forEach(o=>o.userData.roomProp66=true);(world.userData.supportedProps66??=[]).push({name:'cloth roll',x,y,z,nodes});}
}
function stockedRoomShelf66(x,z,w=3.5,seed=1){
 for(const dx of[-w/2,w/2])roomPart66('Shelf upright',x+dx,2.1,z,.13,4.2,.53,'darkWood','#99836c');
 roomPart66('Recessed shelf back',x,2.1,z-.22,w,4.1,.10,'panel29','#a18a6c');
 for(let row=0;row<4;row++){const y=.30+row*1.05;roomPart66('Stocked timber shelf',x,y,z,w+.12,.11,.8,'wood','#beaa87');
  for(let i=0;i<Math.max(4,Math.floor(w*2.1));i++){const count=Math.max(4,Math.floor(w*2.1)),xx=x-w*.43+i*w*.86/(count-1),k=(i+row+seed)%4;if(k===0)roomBag66(xx,y+.055,z,.48,'#bcae83');else if(k===1)roomRoll66(xx,y+.055,z,.42,'#7e8d87');else if(k===2)roomBottle29(xx,y+.055,z,seed%5,.8);else roomPart66('Packed shelf provisions',xx,y+.24,z,.31,.36,.35,'crateFace','#b09a76');}
 }
}
function weaponRack66(x,z,w=4.4){
 roomPart66('Weapon display backing',x,3.15,z,w,3.8,.18,'darkWood','#8b7d68');
 for(const y of[1.5,4.9])roomPart66('Weapon rack crossbar',x,y,z+.13,w+.15,.13,.18,'wood','#c1a579');
 const bladeGeometry=geo16('tapered-sword67',()=>{const shape=new THREE.Shape();shape.moveTo(-.105,0);shape.lineTo(.105,0);shape.lineTo(.075,1.55);shape.lineTo(0,1.85);shape.lineTo(-.075,1.55);shape.closePath();return new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.018,bevelSize:.025,bevelSegments:1,steps:1});});
 for(let i=0;i<4;i++){
  const xx=x-w*.32+i*w*.64/3,g=new THREE.Group();g.position.set(xx,2.55,z+.29);g.rotation.z=(i%2?1:-1)*.025;g.name='Complete forged sword';g.userData.interiorFixture29=true;world.add(g);
  const blade=new THREE.Mesh(bladeGeometry,roomMaterial29('metal','#c5cdd0',{metalness:.88,roughness:.28}));blade.castShadow=blade.receiveShadow=true;g.add(blade);
  for(const[name,y,ww,hh,key,color]of[['Sword crossguard',0,.54,.10,'metal','#b8a37b'],['Leather-bound sword grip',-.30,.12,.49,'darkWood','#665042'],['Sword pommel',-.59,.22,.15,'metal','#b5a17d']]){const o=roomPart66(name,0,y,.03,ww,hh,.13,key,color);g.add(o);}
  roomPart66('Sword display support hook',xx,2.48,z+.24,.64,.065,.34,'metal','#9a947c');
 }
 world.userData.weaponRack67={x,z,width:w,swords:4,completeAssemblies:true};
}
function forgeTool66(x,y,z,angle=0){
 const ray=new THREE.Raycaster(V3(x,y+.04,z),V3(0,-1,0),0,.18),hit=ray.intersectObjects(world.children.filter(o=>o.isMesh&&!o.userData.roomProp66),false)[0];y=hit?.point.y??y;
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=angle;g.name='Complete forged smith hammer';g.userData.interiorFixture29=true;world.add(g);
 const part=(geometry,material,name,position)=>{const o=new THREE.Mesh(geometry,material);o.name=name;o.position.copy(position);o.castShadow=o.receiveShadow=true;g.add(o);return o},steel=roomMaterial29('metal','#9ca9b1',{metalness:.88,roughness:.34});
 const head=geo16('rounded-hammer-head67',()=>{const s=new THREE.Shape(),w=.28,h=.13,r=.045;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);const geo=new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false,curveSegments:3});geo.translate(0,0,-.11);return geo});part(head,steel,'Forged hammer head',V3(0,.13,-.34));
 for(const side of[-1,1])part(geo16('hammer-face67',()=>new THREE.BoxGeometry(.025,.21,.18)),roomMaterial29('metal','#c4cdd2',{metalness:.88,roughness:.26}),'Striking face',V3(side*.282,.13,-.34));
 const a=V3(0,.075,.49),b=V3(0,.13,-.34),delta=b.clone().sub(a),handle=part(geo16('hammer-ash-handle67',()=>new THREE.CylinderGeometry(.055,.065,1,10)),roomMaterial29('wood','#b49a71'),'Ash hammer handle',a.clone().add(b).multiplyScalar(.5));handle.scale.y=delta.length();handle.quaternion.setFromUnitVectors(V3(0,1,0),delta.clone().normalize());
 for(let i=0;i<5;i++){const t=.07+i*.045,p=a.clone().lerp(b,t),ring=part(geo16('hammer-grip67',()=>new THREE.TorusGeometry(.065,.009,4,10)),roomMaterial29('leather86','#ffffff'),'Bound leather grip',p);ring.quaternion.setFromUnitVectors(V3(0,0,1),delta.clone().normalize());}
 const collar=part(geo16('hammer-collar67',()=>new THREE.CylinderGeometry(.080,.080,.06,10)),steel,'Head socket ferrule',V3(0,.123,-.19));collar.quaternion.copy(handle.quaternion);g.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(g);
 (world.userData.hammers67??=[]).push({x,y,z,angle,bottom:bounds.min.y,parts:g.children.length,complete:true});if(roomSupportCapture66){g.userData.roomProp66=true;(world.userData.supportedProps66??=[]).push({name:'seated smith hammer',x,y,z,nodes:[g]});}
}
function anvil67(x,z){
 const start=world.children.length,metal=roomMaterial29('metal','#71808a',{metalness:.88,roughness:.38}),face=roomMaterial29('metal','#b6c2c9',{metalness:.9,roughness:.25});
 const stump=mesh(geo16('anvil-stump67',()=>new THREE.CylinderGeometry(.66,.73,.88,14)),roomMaterial29('bark','#8b785c'),x,.44,z);stump.name='Solid oak anvil stump';for(const y of[.14,.75]){const hoop=mesh(geo16('stump-hoop67',()=>new THREE.CylinderGeometry(.685,.685,.07,14,1,true)),metal,x,y,z);hoop.name='Stump iron hoop';}
 const body=geo16('forged-anvil-body67',()=>{const s=new THREE.Shape();s.moveTo(-.64,.02);s.lineTo(.60,.02);s.lineTo(.60,.14);s.quadraticCurveTo(.22,.19,.22,.32);s.quadraticCurveTo(.25,.46,.70,.50);s.lineTo(.70,.65);s.lineTo(-.72,.65);s.lineTo(-.72,.51);s.quadraticCurveTo(-.27,.44,-.27,.31);s.quadraticCurveTo(-.29,.20,-.64,.14);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.65,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:2,curveSegments:6});g.translate(0,0,-.325);return g});mesh(body,metal,x,.88,z).name='Forged anvil waist and feet';
 const plate=geo16('anvil-face67',()=>{const s=new THREE.Shape();s.moveTo(-.95,-.35);s.lineTo(.70,-.35);s.lineTo(.70,.35);s.lineTo(-.95,.35);s.closePath();const hole=new THREE.Path();hole.moveTo(-.84,-.02);hole.lineTo(-.84,.12);hole.lineTo(-.70,.12);hole.lineTo(-.70,-.02);hole.closePath();s.holes.push(hole);const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});g.rotateX(-Math.PI/2);return g});mesh(plate,face,x,1.56,z).name='Flat striking face with hardy hole';roomPart66('Anvil heel',x-.79,1.40,z,.31,.30,.63,'metal','#78868e');roomPart66('Recess beneath hardy hole',x-.77,1.552,z-.05,.14,.012,.14,'darkWood','#1f292e');
 const horn=geo16('rounded-anvil-horn67',()=>{const p=[],uv=[],indices=[],rows=12,sides=14;for(let i=0;i<=rows;i++){const t=i/rows,r=Math.pow(1-t,.80);for(let j=0;j<=sides;j++){const a=j/sides*TAU;p.push(.65+t*1.12,.50+t*.04+Math.sin(a)*Math.max(.003,r*.24),Math.cos(a)*Math.max(.003,r*.31));uv.push(t,j/sides);if(i<rows&&j<sides){const k=i*(sides+1)+j;indices.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g});mesh(horn,face,x,.88,z).name='Smoothly tapered anvil horn';
 obstacle(x+.35,z,2.95,1.55,'anvil and stump');world.userData.anvil67={x,z,base:0,face:1.62,horn:'rounded tapered',hardyHole:true,stumpTop:.88};
}
function roomLantern66(x,y,z){
 const start=world.children.length;
 const brass=roomMaterial29('metal','#917044',{metalness:.65,roughness:.38}),glass=roomMaterial29('plaster','#ffe9b8',{emissive:'#ffbc62',emissiveIntensity:1.4});
 const body=mesh(geo16('room66-lantern',()=>new THREE.CylinderGeometry(.17,.2,.52,6)),glass,x,y+.3,z);body.name='Amber glass lantern';body.userData.dynamicFX=true;body.userData.lanternCenter=0;
 for(const yy of[y,y+.60]){const cap=mesh(geo16('room66-lantern-cap',()=>new THREE.CylinderGeometry(.27,.24,.10,6)),brass,x,yy,z);cap.name='Lantern brass cap';}
 for(let i=0;i<4;i++){const a=i*Math.PI/2;roomPart66('Lantern metal frame',x+Math.cos(a)*.16,y+.3,z+Math.sin(a)*.16,.028,.6,.028,'metal','#7b684e');}
 const loop=mesh(geo16('room66-loop',()=>new THREE.TorusGeometry(.12,.022,5,12)),brass,x,y+.78,z);loop.name='Lantern hanging loop';
 if(roomSupportCapture66&&y<3){const nodes=world.children.slice(start);nodes.forEach(o=>o.userData.roomProp66=true);(world.userData.supportedProps66??=[]).push({name:'standing lantern',x,y,z,nodes});}
}
function ropeCoil66(x,y,z,s=1,vertical=false){
 const start=world.children.length;
 const m=roomMaterial29('canvas86','#c7bba1');for(let i=0;i<5;i++){const o=mesh(geo16('room66-rope-'+i,()=>new THREE.TorusGeometry(.28+i*.045,.028,5,24)),m,x,y+.04+i*.025,z);o.scale.setScalar(s);o.rotation.x=vertical?0:Math.PI/2;}
 if(roomSupportCapture66&&!vertical){const nodes=world.children.slice(start);nodes.forEach(o=>o.userData.roomProp66=true);(world.userData.supportedProps66??=[]).push({name:'rope coil on crate',x,y,z,nodes});}
}
function armorStand66(x,z){
 roomPart66('Armor oak plinth',x,.10,z,1.05,.20,.88,'darkWood','#b09b7b');roomPart66('Armor display post',x,1.69,z,.10,3.18,.10,'wood','#bca179');roomPart66('Shoulder support',x,2.48,z,.92,.10,.13,'darkWood','#a79173');
 const steel=roomMaterial29('metal','#c3ccd1',{metalness:.9,roughness:.29}),trim=roomMaterial29('metal','#ad9162',{metalness:.82,roughness:.34});
 const chest=mesh(geo16('cuirass67',()=>new THREE.LatheGeometry([[.24,-.58],[.25,-.32],[.37,.12],[.42,.36],[.33,.55],[.20,.65]].map(([r,y])=>new THREE.Vector2(r,y)),16)),steel,x,2.10,z);chest.scale.z=.63;chest.name='Shaped steel cuirass';
 for(let i=0;i<3;i++){const skirt=mesh(geo16('fauld67-'+i,()=>new THREE.CylinderGeometry(.26+i*.035,.30+i*.035,.13,12,1,true)),steel,x,1.55-i*.12,z);skirt.scale.z=.65;skirt.name='Overlapping fauld plate';}
 for(const side of[-1,1]){const g=geo16('pauldron67',()=>{const g=new THREE.SphereGeometry(.31,10,5,0,Math.PI*2,0,Math.PI*.53);g.scale(1,.75,.85);return g;});const p=mesh(g,steel,x+side*.47,2.45,z);p.rotation.z=side*.33;p.name='Shoulder plate';roomPart66('Pauldron leather strap',x+side*.45,2.30,z+.17,.10,.30,.06,'darkWood','#6d5341');}
 mesh(geo16('gorget67',()=>new THREE.CylinderGeometry(.18,.24,.18,12)),steel,x,2.83,z);
 const helm=mesh(geo16('armet67',()=>new THREE.LatheGeometry([[.24,0],[.27,.16],[.27,.34],[.22,.49],[.08,.59],[0,.60]].map(([r,y])=>new THREE.Vector2(r,y)),16)),steel,x,2.92,z);helm.scale.z=.87;helm.name='Forged armet helmet';
 roomPart66('Recessed helmet eye slit',x,3.18,z+.232,.37,.055,.025,'darkWood','#17232b');roomPart66('Helmet nose guard',x,3.10,z+.257,.045,.26,.04,'metal','#bac5ca');
 for(const side of[-1,1])roomPart66('Helmet cheek plate',x+side*.17,3.04,z+.21,.13,.25,.07,'metal','#c3ccd1');
 for(const y of[1.67,2.63]){const band=mesh(geo16('cuirass-trim67-'+y,()=>new THREE.TorusGeometry(y<2?.26:.23,.018,4,16)),trim,x,y,z);band.rotation.x=Math.PI/2;band.scale.y=.65;}
 roomPart66('Blue cloth under armor',x,1.15,z-.01,.50,.55,.14,'cloth','#385776');
 world.userData.armorDisplays67??=[];world.userData.armorDisplays67.push({x,z,parts:18,cuirass:'shaped shell',helmet:'armet',floor:0});
 obstacle(x,z,1.35,1.05,'armor display plinth');
}
function enrichRoom66(id){
 const type=INTERIORS[id].type;
 // The wall silhouette is a cutaway: all rails and braces terminate at the
 // wall. No roof members cross the playable room or the camera's sightline.
 for(const side of[-1,1])for(const z of[-6,-2,2,6])roomPart66('Wall oak pilaster',side*10.02,3.65,z,.23,7.3,.22,'darkWood','#9d8c73');
 for(const x of[-8.4,id==='brookForge'?-3.82:-4.8,type==='inn'?3.76:4.8,8.9]){const y=type==='inn'?6.05:5.20;roomPart66('Brass lantern wall bracket',x,y+.65,-7.42,.10,.14,.62,'metal','#9b8159');roomLantern66(x,y,-7.02);}
 for(const x of[-9.5,9.5]){roomPlant29(x,0,5.5,1.35,true);roomPart66('Wall planter shelf',Math.sign(x)*9.65,5.48,-1.3,1.2,.14,1,'wood','#a59377');roomPart66('Planter shelf wall bracket',Math.sign(x)*10.02,5.26,-1.3,.38,.45,.5,'wood','#a59377');roomPlant29(x,5.55,-1.3,1.0);}
 const counters=type==='inn'?[[-5.1,-4.9,8.5,1.36]]:id==='brookForge'?[[.2,-5,4.5,1.5]]:type==='shop'?[[-4.8,-4.2,7,1.46]]:[];
 for(const[x,z,w,h]of counters){const front=z+.74;for(const y of[.14,h-.11])roomPart66('Counter framed rail',x,y,front,w+.1,.13,.13,'darkWood','#a5906e');for(let i=0;i<5;i++)roomPart66('Counter panel stile',x-w*.48+i*w*.24,h*.5,front,.11,h-.2,.14,'wood','#ae9a79');}
 if(type==='inn'){
  roomBanner29(2.5,-7.48,'#723f45');stockedRoomShelf66(8.9,-2.8,1.8,7);obstacle(8.9,-2.8,2,1,'hearth dresser');
  roomPart66('Sideboard',8.7,.63,.9,2.2,1.26,1.1,'panel29','#b7a184');roomPart66('Sideboard top',8.7,1.32,.9,2.45,.14,1.25,'wood','#c6ae87');obstacle(8.7,.9,2.4,1.3,'sideboard');
  for(const x of[8,8.6,9.2]){roomBottle29(x,1.4,.8,0,.9);roomMug29(x,1.4,1.15);}roomLantern66(8.7,1.42,1.35);
  for(const [x,z]of[[-9,2],[-9,3.1]])roomCrate(x,z,.8);
  roomLantern66(-1.6,1.50,-4.8);roomPart66('Cloak wall peg',9.98,3.48,5,.65,.12,.12,'wood','#957e5b');
 }else if(id==='brookForge'){
  for(const x of[2.5,4.4])armorStand66(x,1.0);
  roomRug29(3.45,1,4.3,2.2);roomPart66('Tool bench',-6.4,.75,4.8,5.4,1.5,1.55,'panel29','#a99880');roomPart66('Tool bench surface',-6.4,1.57,4.8,5.7,.15,1.75,'wood','#bbaa8c');obstacle(-6.4,4.8,5.7,1.8,'tool bench');
  for(let i=0;i<4;i++)forgeTool66(-7.9+i*.9,1.65,4.8,.9);roomLantern66(-8.7,1.65,4.9);
  for(const x of[-2.9,-2.3]){roomPart66('Forge iron poker',x,2.1,-7.25,.045,3.1,.05,'metal','#778084');roomPart66('Poker handle',x,3.6,-7.25,.16,.12,.12,'metal','#9d9276');roomPart66('Poker wall hook',x,3.55,-7.48,.24,.08,.60,'metal','#9a927a');}
  roomPart66('Bellows trestle',-9,.75,-5.1,1.4,1.5,.8,'wood','#a18a68');const bellows=roomPart66('Leather forge bellows',-9,1.8,-5.1,1.3,.68,.8,'cloth','#895741');bellows.rotation.z=-.18;
  roomPart66('Quenching tub floor',-2.5,.05,-1.4,1.4,.10,1.15,'darkWood','#8c8068');for(const side of[-1,1]){roomPart66('Quenching tub wall',-2.5+side*.64,.4,-1.4,.12,.8,1.15,'darkWood','#8c8068');roomPart66('Quenching tub wall',-2.5,.4,-1.4+side*.515,1.4,.8,.12,'darkWood','#8c8068');}const water=roomPart66('Quenching water',-2.5,.63,-1.4,1.14,.025,.88,'metal','#6a949d');water.material=new THREE.MeshPhysicalMaterial({color:'#5f8084',roughness:.22,metalness:0,clearcoat:.7});water.material.userData.surface67='glass67';water.castShadow=false;obstacle(-2.5,-1.4,1.6,1.3,'quenching tub');
  roomLantern66(2.1,1.67,-4.75);roomBooks29(-.5,1.67,-4.65,3,66);
 }else if(type==='shop'){
  // Tall travel-goods shelving frames the right aisle; low displays frame
  // the left, leaving a continuous two-person route to the service counter.
  stockedRoomShelf66(8.7,1.7,2.2,12);obstacle(8.7,1.7,2.4,1,'travel shelving');
  roomPart66('Folded cloth display',-6,.65,1.4,4.1,1.3,1.8,'panel29','#ac987a');roomPart66('Display top',-6,1.37,1.4,4.35,.14,2,'wood','#c6af89');obstacle(-6,1.4,4.4,2,'provision display');
  for(let i=0;i<4;i++){roomRoll66(-7.4+i*.85,1.46,1.1,.7,['#526a7b','#a1745c','#7a8667','#b6ae8a'][i]);roomBag66(-7.4+i*.85,1.46,1.9,.6);}
  ropeCoil66(7.7,1.06,4.7,.75);ropeCoil66(8.7,2.2,2.2,1.3,true);roomPart66('Coiled rope display peg',8.7,2.80,1.95,.10,.10,.6,'wood','#937e59');roomLantern66(-7.9,1.44,.75);
  for(const [x,z]of[[-9,-5.5],[9,-2],[7.7,4.7]]){roomCrate(x,z,1.05);roomPart66('Crate iron binding',x,.55,z+.55,1.1,.10,.05,'metal','#8f8e7a');}
  roomBanner29(2.7,-7.48,'#365875');roomLantern66(-2.1,1.61,-3.7);roomPlant29(-7.9,1.61,-4.65,.85,true);
 }
}
function buildBrookFixtures66(id){
 const spec=INTERIORS[id];
 if(spec.type==='inn'){
  stockedShelf29(-5.5,-7.25,7.6,false,66);
  roomPart66('Inn service counter',-5.1,.68,-4.9,8.5,1.36,1.4,'panel29','#b59d78');roomPart66('Polished bar top',-5.1,1.42,-4.9,8.9,.15,1.75,'wood','#c3ab85');obstacle(-5.1,-4.9,8.8,1.75,'inn counter');
  for(const x of[-8.8,-6.8,-4.8,-2.8]){roomMug29(x,1.51,-4.9);roomBottle29(x+.35,1.51,-5.15,1,.65);}roomCandle(-8.7,1.52,-4.8);roomPlant29(-1.5,1.52,-4.9,.8,true);
  roomFire29(6,-6.6);
  roomRug29(-4.4,1.5,5.7,4.5);roomRug29(3.8,1.8,5.2,4.8);
  roomTable29(-4.4,1.4,1.05);roomTable29(3.7,1.7,1.05);
  for(const [x,z]of[[-4.4,-.65],[-4.4,3.5],[3.7,-.4],[3.7,3.7]])roomChairFacing29(x,z,x,z<0?1:1.8);
  roomPart66('Wall bench seat',-9.3,.62,.5,.8,.18,5,'wood','#baa17c');roomPart66('Wall bench back',-9.65,1.15,.5,.12,1.05,5,'darkWood','#9e886c');for(const z of[-1.5,2.5])for(const x of[-9.55,-9.05])roomPart66('Bench support leg',x,.27,z,.12,.54,.12,'darkWood','#927b60');obstacle(-9.3,.5,1.1,5.2,'wall bench');
  roomPart66('Inn guest cloak',9.82,2.5,5,.12,2,1.25,'cloth','#77877b');roomCrate(8.7,5,.85);roomBag66(9.3,0,4.5,.95);roomRoll66(8.8,.85,5,.9,'#8f6757');
  for(const [x,z]of[[-9,-6.5],[-8.3,-6.8]])barrel(x,z);
  createInteraction('inn',1.1,-3.8,'Rest at the inn',id==='highmereInn'?'capital-inn':'innkeeper');createInteraction('sleep',6.2,-2.2,'Rest by the hearth until morning');
 }else if(id==='brookForge'){
  roomFire29(-6,-6.6);
  anvil67(-4.8,-.1);
  weaponRack66(7,-7.35,4.2);
  roomPart66('Smith workbench',.2,.75,-5,4.5,1.5,1.4,'darkWood','#a08a68');roomPart66('Workbench top',.2,1.57,-5,4.9,.18,1.75,'wood','#bda580');obstacle(.2,-5,4.9,1.9,'smith counter');
  for(const [x,a]of[[-1.6,-.4],[.5,.25],[1.6,-.2]])forgeTool66(x,1.67,-5.35,a);
  for(let i=0;i<5;i++){const m=roomPart66('Stored iron billet',3+i*.53,.22,-6.15,.42,.35,.8,'metal','#7e898d');m.rotation.y=i*.13;}
  const wheel=mesh(geo16('room66-grindstone',()=>new THREE.CylinderGeometry(.75,.75,.28,20)),roomMaterial29('wall','#a9afa5'),-8.8,1.15,.8);wheel.rotation.z=Math.PI/2;wheel.name='Grindstone';for(const dx of[-.5,.5])roomPart66('Grindstone trestle leg',-8.8+dx,.56,.8,.14,1.12,1.4,'wood','#9a8366');roomPart66('Grindstone axle',-8.8,1.15,.8,1.3,.14,.14,'metal','#9aa5a4');obstacle(-8.8,.8,1.7,2,'grindstone');
  for(const [x,z]of[[-9,-3.5],[-8.2,-3.5]])barrel(x,z);roomCrate(-8.3,2.7,1.1);roomBag66(-6.5,0,2,.8,'#5e625c');
  for(let i=0;i<9;i++)mesh(geo16('room66-coal',()=>new THREE.IcosahedronGeometry(.16,0)),roomMaterial29('rock','#262b2b'),-7.5+(i%3)*.22,.28+Math.floor(i/3)*.08,-3.2+(i%2)*.2);
  createInteraction('shop',-.4,-1,'Talk to the blacksmith · weapons and armor','worker');
 }else if(spec.type==='shop'){
  for(const [x,w,seed]of[[-6,5.2,1],[.5,4,2],[6.3,3.7,3]])stockedRoomShelf66(x,-7.2,w,seed);
  roomPart66('Provision shop counter',-4.8,.73,-4.2,7,1.46,1.45,'panel29','#b9a07b');roomPart66('Counter top',-4.8,1.53,-4.2,7.4,.16,1.75,'wood','#cfb68d');obstacle(-4.8,-4.2,7.4,1.8,'supply counter');
  roomCandle(-7.5,1.63,-4.15);roomBooks29(-6.8,1.64,-4.2,5,66);roomBottle29(-2.4,1.64,-4.2,1,.8);roomPart66('Open shop ledger',-4,1.65,-4.1,1.1,.04,.8,'plaster','#d4ccaf');
  roomPart66('Travel goods display',4.7,.65,.3,3.8,1.3,2.1,'wood','#bda37f');obstacle(4.7,.3,4,2.3,'travel display');
  for(const [x,z,s]of[[3.5,-.2,.9],[5.8,.5,.75],[4.5,.5,.85]])roomBag66(x,1.30,z,s);roomRoll66(5.1,1.30,-.35,.9,'#7c8f83');
  roomRug29(-1.8,1.7,5.2,4.4);for(const [x,z,s]of[[-8.8,3.7,1.1],[-7.9,4.5,.8],[8.5,4.8,1.1]])roomCrate(x,z,s);for(const [x,z]of[[-9,-1.5],[9,-4.9]])barrel(x,z);
  roomBag66(-8.6,1.10,3.7,.8);
  createInteraction('shop',.0,-2.5,'Browse equipment and provisions','merchant');
 }else buildCivicFixtures67(id);
}
function buildCivicFixtures67(id){
 const archive=INTERIORS[id].type==='archives',aid=id==='aidOffice';
 if(archive){
  for(const x of[-7.9,-3.8,3.8,7.9]){stockedShelf29(x,-7.15,3.25,true,Math.round(x*10+200));obstacle(x,-7.15,3.5,1,'archive bookcase');}
  roomPart66('Archivist desk',0,.75,-3.6,7.4,1.5,1.6,'panel29','#a99980');roomPart66('Archive desk top',0,1.60,-3.6,7.8,.18,1.85,'wood','#c2b191');obstacle(0,-3.6,7.9,2,'archivist desk');
  roomBooks29(-3,1.70,-3.8,5,67);roomMug29(3,1.70,-3.4);roomLantern66(-3.3,1.70,-3.4);roomPart66('Open archive register',.8,1.72,-3.4,1.4,.045,.8,'plaster','#d8d1b6');
  roomRug29(0,1.8,8.2,5.5);roomTable29(-5.6,2.4,1.05);roomTable29(5.6,2.4,1.05);for(const x of[-5.6,5.6])roomChairFacing29(x,4.4,x,2.4);
  createInteraction('archivist',-.8,-1,'Speak to the archivist','courier');interactables.push({id:'records',type:'records',x:2,z:-1.4,label:'Read the network records',radius:2.2,visualHeight:1.3});roomPart66('Reading lectern foot',2,.08,-1.4,1.05,.16,.8,'darkWood','#968469');roomPart66('Reading lectern post',2,.66,-1.4,.18,1.16,.18,'wood','#b19e7c');const rest=roomPart66('Sloping lectern book rest',2,1.30,-1.4,1.4,.12,.9,'wood','#bca785');rest.rotation.x=.18;const book=roomPart66('Open network record',2,1.38,-1.4,1.16,.055,.70,'plaster','#dbd2b5');book.rotation.x=.18;
 }else{
  for(const side of[-1,1]){stockedShelf29(side*7.8,-7.15,2.6,true,side+70);obstacle(side*7.8,-7.15,2.9,1,'council records cabinet');roomBanner29(side*5.5,-7.46,aid?'#657e79':'#4a6587');}
  roomPart66(aid?'Aid officer desk':'Council conference table',0,.76,-2.9,10.3,1.52,2.35,'panel29','#ae9d7c');roomPart66('Civic table top',0,1.62,-2.9,10.7,.20,2.6,'wood','#c2ad86');obstacle(0,-2.9,10.8,2.7,'civic table');
  for(const x of[-4.2,4.2]){roomLantern66(x,1.73,-3.0);roomBooks29(x-.4,1.73,-2.5,3,69);}
  roomPart66('Council map and paperwork',0,1.74,-2.8,2.6,.035,1.6,'plaster','#d0c7a6');roomRug29(0,1.3,10.8,5.6);
  for(const x of[-3.5,0,3.5])roomChairFacing29(x,-5.2,x,-2.9);for(const x of[-3.5,3.5])roomChairFacing29(x,-.7,x,-2.9);
  createInteraction('council',0,-.3,aid?'Deliver the report':'Speak to the council','elder');
  if(aid){roomPart66('Aid parcel sorting bench',-7.4,.7,2.4,3.7,1.4,1.4,'wood','#aa9877');obstacle(-7.4,2.4,4,1.6,'parcel bench');for(const x of[-8.5,-7.4,-6.3])roomBag66(x,1.40,2.4,.8);for(const [x,z]of[[7.6,2.5],[8,4]])roomCrate(x,z,.9);}
 }
}
function buildRoomAir66(){
 const g=new THREE.BufferGeometry(),p=[],rng=seeded(66013);
 // Dust catches the light along the window shaft, from the sill to the floor.
 for(let i=0;i<16;i++){
  const t=rng();
  p.push(mix(-9.7,-1.7,t)+(rng()-.5)*.8,mix(4.1,.35,t)+(rng()-.5)*.45,mix(-3.8,1.6,t)+(rng()-.5)*(1.+t));
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,uniforms:{time:interior66.time,day:interior66.day},vertexShader:'uniform float time;varying float a;void main(){vec3 p=position;p.y+=sin(time*.21+p.x)*.24;p.x+=sin(time*.13+p.z)*.13;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=1.5;gl_Position=projectionMatrix*v;a=.12+.10*sin(time*.37+p.x+p.z);}',fragmentShader:'uniform float day;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.86,.62,(1.-smoothstep(.1,.5,d))*a*(.3+day*.7));}'});
 const dust=new THREE.Points(g,m);dust.name='Slow interior dust';dust.userData.dynamicFX=true;world.add(dust);world.userData.roomDust31=dust;
 const shaftMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{day:interior66.day,time:interior66.time},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float day,time;void main(){float soft=sin(vUv.y*3.14159);float drift=.8+.2*sin(vUv.y*14.+vUv.x*23.+time*.12);gl_FragColor=vec4(1.,.88,.66,soft*drift*day*.018);}'});
 for(let i=0;i<3;i++){const from=V3(-9.7,4.1,-3.8+(i-1)*.40),to=V3(-1.7+i*.4,.08,1.6+(i-1)*1.2),delta=from.clone().sub(to);const shaft=new THREE.Mesh(geo16('room66-window-shaft',()=>new THREE.CylinderGeometry(.11,.62,1,10,1,true)),shaftMaterial);shaft.position.copy(from).add(to).multiplyScalar(.5);shaft.scale.y=delta.length();shaft.quaternion.setFromUnitVectors(V3(0,1,0),delta.normalize());shaft.name='Soft window daylight';shaft.userData.dynamicFX=true;world.add(shaft);}
}
const brookInteriorBefore66=buildJourneyInterior;
// Interior structure follows the exterior construction. Keep it on the existing
// wall lines so recessed windows, bedchamber doors and shop aisles stay usable.
function fitWardRoom(g,spec,id){
 const town=spec.poi,stone='#cbcfc2',oak='#ad977a',back=-7.49;
 if(town==='highmere'){
  const grand=spec.room==='audience'||id==='council'||id==='archives';
  const faces=[[-8.36,-5.44],[-1.99,1.99],[5.44,8.36]];
  for(const [a,b] of faces){
   const center=(a+b)*.5,r=(b-a)*.5,foot=grand?3.84:4.36,spring=5.48;
   if(spec.type==='inn'&&Math.abs(center)<1)continue;
   for(const sign of [-1,1]){
    const x=center+sign*r;
    dressedBlock(g,x,(spring+foot)*.5,back,.24,spring-foot,.40,'cutLimestone',stone,2.10);
    dressedBlock(g,x,foot-.08,back,.45,.21,.48,'laidFlags','#acb1a3',1.72);
    dressedBlock(g,x,spring-.02,back,.39,.19,.48,'cutLimestone','#e1dfce',1.72);
    const curve=new THREE.QuadraticBezierCurve3(V3(x,spring,back),V3(x-sign*.11,spring+.69,back),V3(center,spring+1.66,back));
    mesh(new THREE.TubeGeometry(curve,12,.15,6,false),craftSurface('cutLimestone',stone),0,0,0,g);
   }
   if(grand){
    landmarkBoulder(g,center,spring+1.61,back+.025,.24,.28,.20,'wall','#d7d1ae');
    pennon(g,center,5.44,back+.11,1.08,1.36,'#415d80');
   }
  }
  for(const x of [-7.52,7.52]){
   const cap=landmarkGroup(g,x,0,back+.09);
   dressedBlock(cap,0,7.12,0,4.98,.37,.52,'cutLimestone',stone,2.03);
   for(let j=-3;j<=3;j++)dressedBlock(cap,j*.65,6.82,0,.23,.32,.37,'cutLimestone','#b6bbac',1.74);
  }
 }else if(town==='harbor'){
  const store=spec.room==='cargo'||id==='vhSailmaker'||id==='vhNetshop'||id==='vhCooper';
  const eave=6.11,height=store?1.31:.90;
  for(const z of (store?[-5.83,-.85,4.29]:[-5.83,1.71])){
   for(const s of [-1,1]){
    beam(V3(s*9.74,eave-.05,z),V3(0,eave+height+.28,z),.147,'wood','#a39378',g);
    beam(V3(s*9.70,eave-1.56,z),V3(s*7.12,eave+.44,z),.155,'wood','#98856d',g);
    dressedBlock(g,s*9.45,eave-.25,z,.59,.48,.54,'agedOak','#9e886a',1.86);
   }
   if(store&&z<0){
    dressedBlock(g,0,eave+.28,z,19.35,.25,.31,'agedOak',oak,2.33);
    for(const x of [-4.85,4.85])beam(V3(x,eave+.35,z),V3(x*.49,eave+height,z),.104,'wood',oak,g);
   }
  }
  if(store){
   const rack=landmarkGroup(g,-7.47,0,-6.53);
   for(const h of [4.71,5.16]){const roll=mesh(geo16('sailcloth-roll',()=>new THREE.CylinderGeometry(.215,.221,3.39,16)),craftSurface('loomLinen','#d7d6bd'),0,h,0,rack);roll.rotation.z=Math.PI/2;
    for(const u of [-1.14,1.14])landmarkHoop(rack,u,h,0,.221,.032,'canvas86','#9b896b').rotation.y=Math.PI/2;}
   for(const u of [-1.44,1.44]){dressedBlock(rack,u,4.37,0,.19,.25,.89,'agedOak',oak);beam(V3(u,4.36,-.28),V3(u,3.89,-.56),.075,'wood',oak,rack);}
  }
 }else if(town==='fern'){
  for(const s of [-1,1]){
   const x=s*10.02;
   for(const z of [-6.52,1.06,5.89]){
    hallTimber(g,[V3(x,3.06,z),V3(x-s*.31,4.69,z),V3(x-s*1.14,5.91,z),V3(x-s*2.49,6.80,z),V3(x-s*4.17,7.31,z),V3(0,7.91,z)],.20,true);
   }
   const gable=landmarkGroup(g,s*6.61,0,back+.08);
   joineryPanel(gable,0,5.18,0,3.19,.68,'scrollingCarving','#c8bda4');
   for(const u of [-1.69,1.69])boundTimber(gable,[V3(u,4.19,0),V3(u*.87,5.35,.07),V3(u*.46,6.14,.06),V3(0,6.47,.02)],.108,false);
  }
 }else if(town==='alder'){
  for(const s of [-1,1]){
   const wall=landmarkGroup(g,s*10.03,0,0,s>0?-Math.PI/2:Math.PI/2);
   dressedBlock(wall,0,.46,0,15.35,.91,.25,'ashlar','#b3b6a4',2.15);
   dressedBlock(wall,0,.97,0,15.35,.15,.29,'planedOak',oak,2.11);
   const bay=landmarkGroup(g,s*7.12,0,back+.08);
   for(const u of [-2.07,2.07])beam(V3(u,6.79,0),V3(u*.21,4.92,0),.125,'wood',oak,bay);
   dressedBlock(bay,0,4.84,0,4.44,.22,.30,'agedOak',oak,2.13);
   dressedBlock(bay,0,5.88,0,.20,2.24,.25,'agedOak',oak);
  }
 }
}


// Interior plans follow the household's use. Values are the bedroom side,
// inner wall offset, bedroom opening, and front of the private wing.
const privateWingPlans={
 hmGateLodge:[-1,4.18,-2.22,.48],hmHerald:[1,3.18,-3.38,1.22],hmLinen:[1,4.0,-3.06,1.73],
 hmWestHall:[-1,2.94,-3.34,2.24],hmEastVilla:[1,3.04,-2.86,2.43],hmSouthHouse:[-1,3.97,-2.19,.64],
 hmTerraceVilla:[-1,3.20,-3.30,2.14],hmScribe:[1,4.08,-2.34,.83],
 fhHerbalist:[-1,3.78,-2.04,.46],fhForester:[1,4.19,-2.84,.74],fhWillow:[1,3.20,-3.40,1.86],
 abOrchard:[1,3.88,-2.25,1.17],abRoadHouse:[-1,3.02,-3.38,2.14],abWeaver:[-1,4.06,-2.19,.85],abPost:[1,4.18,-2.87,.48],
 vhCaptain:[-1,3.03,-3.28,2.31],vhPilot:[1,4.01,-2.23,.63],vhNetshop:[-1,4.22,-2.62,.50],
 vhNorthHouse:[1,3.31,-3.38,1.93],vhWestLodge:[-1,3.59,-2.87,1.24]
};
function addAddressFittings(g,id,side){
 const station=landmarkGroup(g,-side*5.90,0,3.0);
 const oak='#b7a384',iron='#89958e',linen='#d4ccb6';
 function bench(w,d,h){
  for(const u of [-1,1])for(const v of [-1,1])dressedBlock(station,u*(w*.5-.17),h*.48,v*(d*.5-.16),.19,h*.96,.20,'agedOak',oak);
  dressedBlock(station,0,h,0,w,.13,d,'planedOak',oak,1.63);
  obstacle(station.position.x,station.position.z,w,d,'fitted work station');
 }
 if(['vhCaptain','vhPilot','hmGateLodge','vhCustoms','hmScribe','abPost','hmHerald'].includes(id)){
  const post=id==='abPost'||id==='hmScribe'||id==='hmHerald',w=post?2.46:2.84;
  bench(w,1.50,1.17);
  if(post){
   for(const y of [1.32,1.92,2.49])dressedBlock(station,0,y,-.24,w-.22,.09,.69,'agedOak',oak);
   for(const u of [-1,-.50,0,.50,1])dressedBlock(station,u*(w*.5-.15),1.91,-.24,.075,1.24,.68,'agedOak','#94836a');
   for(let j=0;j<7;j++){
    const xx=(j%4-1.5)*.52,yy=j>3?2.06:1.48;
    const scroll=mesh(geo16('address-letter-case',()=>new THREE.CylinderGeometry(.085,.089,.53,9)),craftSurface('loomLinen',linen),xx,yy,-.19,station);scroll.rotation.x=Math.PI/2;
    landmarkBoulder(station,xx,yy,.087,.059,.059,.021,'cloth',id==='hmHerald'?'#9a5651':'#aa7762',j);
   }
  }else{
   const board=landmarkGroup(station,0,1.32,-.02);board.rotation.x=-Math.PI/2+.11;
   dressedBlock(board,0,0,0,2.13,1.18,.08,'loomLinen','#cfc8a2',1.86);
   const survey=id==='hmGateLodge';
   const course=survey?[[-.96,-.35],[-.77,.09],[-.43,.16],[-.12,.03],[.38,.33],[.88,.42]]:[[-.97,-.46],[-.65,-.19],[-.61,.09],[-.30,.21],[-.06,-.11],[.32,-.18],[.43,.11],[.85,.26]];
   for(let j=1;j<course.length;j++)beam(V3(...course[j-1],.058),V3(...course[j],.058),.032,survey?'earth':'window',survey?'#877860':'#839c98',board);
   landmarkHoop(board,.72,-.32,.066,.143,.019,'bronze','#a99a74');
   for(let j=0;j<4;j++){const a=j*Math.PI/2;beam(V3(.72,-.32,.074),V3(.72+.16*Math.cos(a),-.32+.16*Math.sin(a),.074),.012,'metal',iron,board);}
  }
 }else if(['hmMercer','abWeaver','vhSailmaker','vhNetshop','hmLinen'].includes(id)){
  const net=id==='vhNetshop',sail=id==='vhSailmaker',w=sail?3.54:2.40;
  const loom=landmarkGroup(station,0,0,-.14);loom.rotation.x=-.073;
  for(const sign of [-1,1]){dressedBlock(loom,sign*w*.5,1.23,0,.15,2.46,.19,'agedOak',oak);dressedBlock(loom,sign*w*.5,.12,.12,.47,.21,1.21,'agedOak',oak);}
  for(const y of [.73,2.22])beam(V3(-w*.58,y,0),V3(w*.58,y,0),.111,'wood','#9f8b6a',loom);
  if(net){
   for(let i=0;i<=12;i++)for(const sign of [-1,1]){const u=w*(i/12-.5),v=Math.min(.90,sign>0?w*.5-u:u+w*.5);if(v>.05)beam(V3(u,2.18,.04),V3(u+sign*v,2.18-v*1.62,.04),.020,'canvas86',linen,loom);}
  }else{
   for(let j=0;j<23;j++){const u=w*(j/25-.44);beam(V3(u,.75,.018),V3(u,2.18,.018),.018,'canvas86',linen,loom);}
   joineryPanel(loom,0,1.12,.055,w*.88,.77,sail?'loomLinen':'embroidery',sail?'#dedbc5':id==='hmMercer'?'#a5b4a1':'#b8aba3');
  }
  obstacle(station.position.x,station.position.z,w+.42,1.32,'working frame');
 }else if(['abWright','vhCooper','hmStonewright','fhForester','hmBinder'].includes(id)){
  bench(2.66,1.37,1.05);
  if(id==='abWright'||id==='vhCooper'){
   const piece=landmarkGroup(station,0,1.11,0);piece.rotation.x=-Math.PI/2;
   for(const radius of [.48,.56])landmarkHoop(piece,0,0,.054,radius,.044,'wood',oak);
   if(id==='abWright')for(let j=0;j<8;j++){const a=j*Math.PI/4;beam(V3(0,0,.046),V3(.49*Math.cos(a),.49*Math.sin(a),.046),.032,'wood',oak,piece);}
   else for(let i=0;i<6;i++){const v=(i-2.5)*.15;dressedBlock(piece,0,v,.04,2*Math.sqrt(.25-v*v),.14,.05,'agedOak',oak);}
  }else if(id==='hmBinder'){
   for(let j=0;j<5;j++){const cover=dressedBlock(station,-.67+.29*j,1.32+.024*j,.04,.68,.11,.87,'sageLinen',j%2?'#9ca897':'#a69a80');cover.rotation.y=(j-2)*.073;}
   for(const sign of [-1,1])dressedBlock(station,.85,1.17,sign*.33,.28,.12,.09,'bronze','#bb996c');
  }else{
   for(const [j,w] of [.42,.57,.67].entries()){
    if(id==='fhForester')beam(V3(-1+j*.71,1.31,-.49),V3(-.95+j*.71,1.31,.48),w*.36,'bark',oak,station);
    else{dressedBlock(station,(j-1)*.69,1.25,0,w,.26,.57,'cutLimestone','#bec0ad',1.38);dressedBlock(station,(j-1)*.69,1.44,0,w*.76,.12,.47,'cutLimestone','#d5d6c4');}
   }
  }
 }else if(['fhHerbalist','abOrchard','fhWillow','hmTerraceVilla','hmEastVilla','hmWestHall','abRoadHouse','hmSouthHouse','vhNorthHouse','vhWestLodge'].includes(id)){
  const garden=['fhHerbalist','abOrchard','fhWillow','hmTerraceVilla','hmEastVilla'].includes(id);
  if(garden){
   bench(2.30,1.26,.89);
   for(const s of [-1,1]){
    landmarkDrum(station,s*.55,.96,0,.22,.36,.43,'clay','#a19178',12);
    if(id==='abOrchard')for(let j=0;j<7;j++)landmarkBoulder(station,s*.55+.19*Math.cos(j*2.4),1.37+.17*(j===6),.18*Math.sin(j*2.4),.13,.14,.12,'fruit',s<0?'#ae785e':'#bcac64',j);
    else gardenFern(station,s*.55,1.37,0,id==='fhHerbalist'?1.17:.87,s);
   }
  }else{
   bench(2.39,1.07,.54);
   dressedBlock(station,0,1.03,-.43,2.31,.79,.14,'scrollingCarving',oak,1.53);
   for(const s of [-1,1])dressedBlock(station,s*.56,.67,0,.99,.14,.75,'sageLinen',id==='vhWestLodge'?'#92aaa4':'#b6aa8d',1.55);
  }
 }
}


function furnishTownAddress(id,spec){
 const g=landmarkGroup(world);g.userData.interiorFixture29=true;
 const plan=privateWingPlans[id],side=plan?.[0]??(SCENES[id].name.length%2?1:-1),room=spec.room;
 const wood=spec.poi==='fern'?'#b6a287':spec.poi==='harbor'?'#a6a99e':'#afa08a';
 const palace=room==='audience',warehouse=room==='cargo',coast=spec.poi==='harbor';
 // World-scale grain follows each wall continuously across its window cutouts.
 for(const m of world.children){
  if(!m.isMesh)continue;
  const floor=m===world.userData.terrain,wall=/Solid cutaway|around opening|open window/.test(m.name);
  if(!floor&&!wall&&!/wainscot/i.test(m.name))continue;
  const surface=floor?(palace?'cutLimestone':room==='workshop'?'laidFlags':coast&&warehouse?'agedOak':'waxedOak')
   :wall?(palace||spec.poi==='highmere'&&room==='study'?'cutLimestone':coast&&warehouse?'cedar':spec.poi==='fern'?'basketReed':'limePlaster'):'agedOak';
  const color=floor?(palace?'#adafa7':'#a9957e'):wall?(palace?'#c7c9c1':coast?'#a6b2ae':'#c7baa4'):'#9a8870';
  const {x,y,z}=m.position,sc=m.scale.clone(),original=m.geometry;
  m.geometry=geo16('address-uv-'+m.name+[x,y,z,sc.x,sc.y,sc.z].join('/'),()=>{
   const geom=original.clone(),pos=geom.attributes.position,n=geom.attributes.normal,uv=geom.attributes.uv;
   for(let i=0;i<pos.count;i++){
    const sideWall=Math.abs(n.getX(i))>.70,top=Math.abs(n.getY(i))>.70;
    const xx=x+pos.getX(i)*sc.x,yy=y+pos.getY(i)*sc.y,zz=z+pos.getZ(i)*sc.z;
    uv.setXY(i,(sideWall?zz:xx)*.32+.13,(top?zz:yy)*.32+.38);
   }return geom;
  });
  m.material=craftSurface(surface,color);
 }
 fitWardRoom(g,spec,id);
 const trusses=palace?[-5.45,-.70,3.94]:[-6.95,-.45,5.64];
 for(const z of trusses)for(const s of [-1,1]){
  const x=s*9.76;
  if(palace){
   const arc=Array.from({length:15},(_,i)=>{const ang=i*Math.PI/14;return V3(s*(6.37+1.71-1.71*Math.cos(ang)),6.19+1.12*Math.sin(ang),z);});
   dressedBlock(g,x,3.05,z,.51,6.10,.78,'ashlar','#b0b4a9',1.70);
   dressedBlock(g,x,6.10,z,.72,.34,.94,'ashlar','#c0c2b6',1.70);
   for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i],stone=dressedBlock(g,(a.x+b.x)*.5,(a.y+b.y)*.5,z,b.distanceTo(a)+.018,.36,.56,'ashlar',i%3?'#b1b6a9':'#c0c2b4',1.34);
    stone.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);
   }
  }else{
   dressedBlock(g,x,3.62,z,.32,7.23,.42,'agedOak',wood,1.93);
   beam(V3(x,4.98,z),V3(x-s*2.04,7.12,z),.14,'wood',wood,g);
   dressedBlock(g,x-s*1.03,7.12,z,2.28,.24,.38,'agedOak',wood);
  }
 }
 // A cutaway reveals the interior while showing where the south wall and actual door meet.
 for(const sign of [-1,1]){
  dressedBlock(g,sign*6.05,.23,7.73,8.67,.46,.44,palace?'ashlar':'agedOak',wood,2.3);
  dressedBlock(g,sign*1.64,.65,7.67,.31,1.30,.53,'agedOak',wood);
  obstacle(sign*6.05,7.78,8.67,.40,'cutaway wall foot');
 }
 const table=(x,z,w,d)=>{
  for(const a of [-1,1])for(const b of [-1,1])dressedBlock(g,x+a*(w/2-.23),.60,z+b*(d/2-.19),.19,1.20,.21,'agedOak',wood);
  dressedBlock(world,x,1.31,z,w,.22,d,'planedOak',wood,2.08);obstacle(x,z,w,d,'table');
 };
 function privateBedroom(x,doorway,front){
  for(const [a,b] of [[-7.54,doorway-1.12],[doorway+1.12,front]]){
   const d=b-a;
   dressedBlock(g,x,1.98,(a+b)/2,.22,3.96,d,'limePlaster','#c6c1ac',2.18);
   obstacle(x,(a+b)/2,.22,d,'partition');
   for(const z of [a,b])dressedBlock(g,x,2.03,z,.34,4.06,.21,'agedOak',wood,2.10);
  }
  dressedBlock(g,x,3.78,doorway,.39,.46,2.44,'agedOak',wood,1.88);
  const outer=side*10.13,mid=(outer+x)*.5,span=Math.abs(outer-x);
  dressedBlock(g,mid,1.98,front,span,3.96,.25,'limePlaster','#d0c8b4',2.05);
  obstacle(mid,front,span,.25,'bedchamber wall');
  for(const s of [-1,1])dressedBlock(g,mid+s*(span*.5-.12),2.03,front,.24,4.06,.33,'agedOak',wood,1.86);
  for(const y of [.22,1.45,3.88])dressedBlock(g,mid,y,front+.028,span,.15,.34,'waxedOak',wood,2.41);
  for(const s of [-1,0,1]){
   const u=mid+s*span*.30;
   dressedBlock(g,u,.82,front+.15,.14,1.18,.15,'agedOak',wood,1.74);
   if(s)dressedBlock(g,u,2.56,front+.13,.13,2.44,.16,'agedOak',wood,1.72);
  }
  const hanging=landmarkGroup(g,mid,0,front+.16);
  dressedBlock(hanging,0,2.86,0,1.72,.075,.14,'agedOak',wood);
  joineryPanel(hanging,0,2.20,.09,1.34,1.27,coast?'loomLinen':'embroidery',coast?'#b5bcad':'#b8b29a');
  world.userData.privateBedroom={side,door:[x,doorway],inside:[x+side*1.86,doorway],bed:[side*7.84,-4.93],front,outer};
 }
 if(room!=='audience'&&room!=='cargo')addAddressFittings(g,id,side);
 if(room==='audience'){
  // The canopy is carried by the back of the throne dais, clear of the aisle.
  const throneCanopy=landmarkGroup(g,0,0,-6.78);
  for(const s of [-1,1]){
   dressedBlock(throneCanopy,s*1.69,2.46,-.34,.18,4.92,.20,'waxedOak','#a58f6b');
   obstacle(s*1.69,-7.12,.20,.23,'canopy support');
   beam(V3(s*1.68,3.93,-.32),V3(s*1.63,4.83,.54),.082,'wood','#ab9678',throneCanopy);
  }
  dressedBlock(throneCanopy,0,4.87,.12,3.74,.19,1.64,'scrollingCarving','#c1af86',1.60);
  joineryPanel(throneCanopy,0,4.61,.98,3.61,.41,'embroidery','#9aa8b3');
  for(const s of [-1,1])for(const z of [-5.45,-.70,3.94]){
   const x=s*6.38;dressedBlock(g,x,.24,z,1.25,.48,1.28,'laidFlags','#c7c5b7',1.74);
   landmarkDrum(g,x,.48,z,.46,.38,5.50,'wall','#c8cfcb',12);
   dressedBlock(g,x,6.03,z,1.16,.48,1.22,'ashlar','#d2d4c5');obstacle(x,z,1.25,1.28,'stone column');
  }
  for(const s of [-1,1]){pennon(g,s*3.10,5.40,-7.23,1.45,3.49);roomChairFacing29(s*2.9,-5.46,0,2);}
  roomRug29(0,.17,4.10,11.70);
  const seat=landmarkGroup(g,0,0,-6.48);
  dressedBlock(seat,0,.30,0,2.10,.60,1.52,'ashlar','#a5aaa1',1.67);
  dressedBlock(seat,0,.89,0,1.60,.55,1.26,'embroidery','#b4a18a',0);
  dressedBlock(seat,0,2.08,-.56,1.66,2.32,.24,'carvedFern','#b7a482',1.32);
  for(const side of [-1,1]){dressedBlock(seat,side*.88,1.04,0,.18,1.04,1.34,'agedOak',wood);landmarkDrum(seat,side*.88,1.55,.54,.14,.10,.23,'bronze','#baa17a',10);}
  const crown=landmarkGroup(seat,0,3.14,-.48);
  for(let j=-2;j<=2;j++){
   const h=.31+.15*(2-Math.abs(j));dressedBlock(crown,j*.32,h*.43,0,.29,h,.22,'agedOak','#ae9772');
   landmarkBoulder(crown,j*.32,h-.015,.008,.12,.15,.11,'bronze','#c3ad80',.06*j);
  }
  dressedBlock(seat,0,2.20,-.403,1.23,1.67,.09,'embroidery','#9c8d72',0);
  obstacle(0,-6.48,2.10,1.52,'throne');
  for(const sign of [-1,1]){const bay=landmarkGroup(g,sign*7.75,0,-7.18);
   for(let i=0;i<3;i++)dressedBlock(bay,(i-1)*.89,2.84,.06,.73,2.45,.14,'embroidery','#677a83',0);
   dressedBlock(bay,0,4.14,.08,3,.16,.26,'carvedFern',wood);roomPlant29(sign*8.46,0,-5.89,1.64,true);
  }
  table(0,-4.12,3.4,1.13);roomBooks29(-.95,1.42,-4.10,3,3);roomLantern66(1.13,1.42,-4.10);
 }else if(room==='cargo'){
  if(id==='vhEastStore'){
   const spar=landmarkGroup(g,6.39,0,2.64);
   for(const u of [-1.08,1.08]){
    dressedBlock(spar,u,.51,0,.18,.99,.88,'agedOak','#a08d72');
    for(const side of [-1,1])beam(V3(u,.79,0),V3(u,1.40,side*.49),.079,'wood','#a6906c',spar);
   }
   for(let j=0;j<3;j++)beam(V3(-1.85,1.12+.16*Math.floor(j/2),(j%2-.5)*.26),V3(1.82,1.12+.16*Math.floor(j/2),(j%2-.5)*.26),.126,'wood','#b3a58a',spar);
   obstacle(6.39,2.64,3.76,.97,'spar rack');
  }
  const stack=(x,z,n)=>{for(let j=0;j<n;j++)wrappedBale(g,x,j*.75,z,2.02,.75,1.39,j%2?'#929f99':'#b7ab91');obstacle(x,z,2.02,1.39,'stacked cargo');};
  for(const s of [-1,1])for(let j=0;j<3;j++)stack(s*(7.22+(j%2)*.66),-5.74+3.14*j,2+(j%2));
  for(const sign of [-1,1]){
   const rack=landmarkGroup(g,sign*7.55,0,-6.87);
   for(const u of [-1.58,1.58])dressedBlock(rack,u,2.03,0,.28,4.06,.29,'agedOak',wood);
   for(const y of [2.25,3.76]){
    dressedBlock(rack,0,y,0,3.62,.18,.93,'planedOak',wood,1.94);
    for(const u of [-.93,.05,1.07])wrappedBale(rack,u,y+.09,0,.84,.52,.69,'#aaa18b');
   }
   for(let j=0;j<3;j++)roomBag66(sign*(8.75-.58*j),0,2.98+.29*(j%2),.92+j*.1);
  }
  table(0,-5.35,4.22,1.52);roomBooks29(-.91,1.42,-5.35,4,7);ropeCoil66(.99,1.42,-5.35,.76);
 }else{
  // These services occupy their whole street premises. Only residential
  // addresses have a bed and privacy screen in the side bay.
  const commercial=['vhCustoms','vhSailmaker','vhCooper','abWright','hmBinder','hmMercer','hmStonewright'].includes(id);
  if(!commercial){
   privateBedroom(side*(plan?.[1]??3.53),plan?.[2]??-2.82,plan?.[3]??1.45);
   const niche=landmarkGroup(g,side*6.61,0,-7.43);
   dressedBlock(niche,0,3.18,0,3.04,.21,.33,'carvedFern',wood);
   for(const t of [-1,1]){
    const panel=dressedBlock(niche,t*.78,2.35,.02,1.45,1.48,.10,'embroidery',coast?'#a4b2b1':'#c6ac90',0);panel.rotation.z=t*.015;
   }
   const bx=side*7.84,bz=-4.93;
   dressedBlock(g,bx,.35,bz,2.22,.56,3.70,'agedOak',wood,1.85);
   dressedBlock(g,bx,.74,bz,2.12,.25,3.60,'loomLinen','#e1d8bd',2.16);
   dressedBlock(g,bx,.90,bz+.57,2.14,.12,2.30,'sageLinen','#d7d0b1',0);
   dressedBlock(g,bx,.94,bz-1.13,1.56,.25,.66,'loomLinen','#ebe0c6',1.20);
   obstacle(bx,bz,2.25,3.74,'bed frame');
   table(side*5.29,-6.30,1.35,1.04);roomLantern66(side*5.29,1.42,-6.30);
  }else if(id==='vhCustoms'||id==='hmBinder'){
   fernBuiltIn(g,side*6.72,-7.06,4.32,3.95,'innLibrary');
   obstacle(side*6.72,-7.06,4.65,.66,'records cabinet');
   table(side*6.48,-4.71,3.12,1.45);roomBooks29(side*6.42,1.42,-4.72,5,6);
  }else if(room==='weaver'){
   table(side*6.78,-4.76,3.81,1.80);
   if(id==='vhNetshop')for(const u of [-.93,.35])ropeCoil66(side*6.78+u,1.42,-4.75,.69);
   else for(const [i,tone] of ['#b7b59e','#c9c4ab','#8f9c94'].entries())roomRoll66(side*6.78+(i-1)*.97,1.42,-4.76,.81,tone);
  }else{
   table(side*6.74,-5.25,3.53,1.73);
   for(const sidePost of [-1,1])dressedBlock(g,side*6.74+sidePost*1.12,1.58,-5.13,.53,.28,1.10,'waxedOak','#b3a28a',1.72);
  }
  const x=-side*4.52;
  roomRug29(side*.63,2.91,3.23,3.51);
  if(room==='home'){
   roomTable29(x,-1.18,1.22);stockedRoomShelf66(x,-7.05,3.98,2);
   roomPlant29(-side*8.31,0,3.67,1.22,true);
   const stove=landmarkGroup(g,-side*8.17,0,-5.59);
   dressedBlock(stove,0,.40,0,1.53,.79,1.10,'ashlar','#939689',1.29);
   dressedBlock(stove,0,1.21,0,1.15,.82,.89,'iron102','#90938a');
   dressedBlock(stove,0,1.25,.46,.72,.49,.09,'agedOak','#635c4e');
   landmarkDrum(stove,0,1.61,-.18,.15,.15,5.95,'metal','#686d68',10);
   obstacle(-side*8.17,-5.59,1.53,1.10,'iron stove');
  }else{
   table(x,-3.60,4.85,1.67);
   if(id==='hmBinder'){
    roomBooks29(x-1.16,1.42,-3.61,4,9);
    const press=landmarkGroup(g,x+.86,1.42,-3.61);
    for(const sign of [-1,1]){dressedBlock(press,sign*.53,.42,0,.15,.84,.21,'agedOak',wood);landmarkDrum(press,sign*.53,.76,0,.068,.068,.27,'metal','#897e69',8);}
    for(const y of [.09,.56])dressedBlock(press,0,y,0,1.34,.16,.83,'waxedOak','#b5a18a',1.98);
   }else if(room==='workshop'){
    forgeTool66(x,1.42,-3.57,.45);for(let j=0;j<4;j++)dressedBlock(g,x+side*(1.20+j*.13),1.51,-3.60,.12,.16,.89,'iron102','#929b98');
    const benchWall=landmarkGroup(g,x,0,-7.11);
    dressedBlock(benchWall,0,2.05,0,3.93,.22,.45,'agedOak',wood);
    for(let i=0;i<4;i++){
     const u=-1.41+.90*i;beam(V3(u,2.88,.25),V3(u+.06,1.53,.25),.072,'wood',wood,benchWall);
     dressedBlock(benchWall,u,2.74,.25,i%2?.42:.27,.16,.20,'iron102','#939d99');
    }
    if(id==='abWright'||id==='vhCooper'){
     const hoop=landmarkGroup(g,-side*7.59,1.20,-6.66,.22*side);
     landmarkHoop(hoop,0,0,0,1.15,.11,'wood','#957b59');
     landmarkHoop(hoop,0,0,.02,1.23,.047,'metal','#888d85');
     if(id==='abWright')for(let j=0;j<8;j++){const a=j*TAU/8;beam(V3(0,0,.015),V3(Math.cos(a)*1.12,Math.sin(a)*1.12,.015),.049,'wood',wood,hoop);}
    }
    roomCrate(-side*8.29,-5.20,1.00);
   }else if(room==='weaver'){
    for(let i=0;i<3;i++)roomRoll66(x+(i-1)*1.01,1.42,-3.60,.77,['#aca58b','#909f9d','#a89691'][i]);
    const rack=landmarkGroup(g,x,0,-6.91);
    for(const s of [-1,1])dressedBlock(rack,s*1.82,1.75,0,.20,3.52,.29,'agedOak',wood);
    dressedBlock(rack,0,3.41,0,3.95,.17,.28,'agedOak',wood);
    if(id==='vhNetshop'){
     for(let j=0;j<9;j++)for(const d of [-1,1]){
      const u=-1.65+j*.41,other=u+d*.80;
      if(Math.abs(other)>1.70)continue;
      beam(V3(u,3.24,.08),V3(other,1.10+.12*Math.cos(j),.08),.020,'canvas86','#b9ad8d',rack);
     }
    }else for(const s of [-1,1])dressedBlock(rack,s*.86,2.13,0,1.52,2.38,.08,s<0?'sageLinen':'loomLinen','#d7cbb8',0);
    obstacle(x,-6.91,3.84,.34,'cloth rack');
   }else{
    stockedRoomShelf66(x,-7.06,4.58,room==='study'?3:5);
    if(room==='study'){roomBooks29(x-.72,1.42,-3.58,5,1);roomChairFacing29(x,-1.90,x,-3.60);}
    else{roomPlant29(x-.89,1.42,-3.63,1.03,true);roomBottle29(x+.78,1.42,-3.60,1,.88);}
   }
  }
 }
}
buildJourneyInterior=function(id,spawn){
 if(!brookRooms66.has(id))return brookInteriorBefore66(id,spawn);
 resetJourneyWorld(id);const spec=INTERIORS[id];activeScene.bounds=[...(spec.bounds??[-10.1,10.1,-7.65,7.65])];state.interiorReturn??={id:POIS[spec.poi].id,poi:spec.poi,spawn:[...POIS[spec.poi].spawn]};state.poi=spec.poi;world.userData.interior=spec.type;
 const woodland=fernRoomSpecs[id],stoneFloor=id==='brookForge'||woodland?.category==='equipment';
 const roomDepth=woodland?22.4:16,front=woodland?8:cutawayFront66;
 // Continue the cutaway surfaces past the playable doorway so the camera can show the entire threshold.
 const floor=roomPart66('Walkable room floor',0,-.16,(front+8-roomDepth)*.5,21,.3,roomDepth+front-8,stoneFloor?(woodland?'cobble':'wall'):'wood',stoneFloor?'#aaa18c':'#b7ab91');floor.castShadow=false;floor.userData.terrain=true;world.userData.terrain=floor;world.userData.walkSurfaces=[floor];
 if(woodland){buildFernEnvelope(id);}else{
 const wallKey=spec.type==='inn'?'wood':'wall',guestDoor=spec.type==='inn'&&!woodland;backWall67(wallKey,guestDoor);windowedSideWall66(-10.3,[-3.8,3.6],wallKey,'#b1a78f');windowedSideWall66(10.3,[2.9],wallKey,'#b1a78f');
 const sideDepth=cutawayFront66+7.95,sideCenter=(cutawayFront66-7.95)*.5;
 backRail67('Walnut wainscot',1.05,2.1,'panel29','#c9b798',guestDoor);for(const x of[-10.03,10.03])roomPart66('Side wall wainscot',x,1.05,sideCenter,.16,2.1,sideDepth,'panel29','#c0ae8f');
 for(const x of[-10,-6.7,-1.5,1.5,6.7,10])roomPart66('Structural wall post',x,3.7,-7.58,.23,7.4,.28,'darkWood','#a08c6d');
 for(const y of[.25,2.13,5.8,7.45]){backRail67('Back wall timber rail',y,.2,'wood','#b09a77',guestDoor);for(const x of[-10.02,10.02])roomPart66('Side wall timber rail',x,y,sideCenter,.23,.2,sideDepth,'wood','#b09a77');}
 world.userData.windows66=[];for(const [x,z]of[[-10.04,-3.8],[-10.04,3.6],[10.04,2.9]]){const pane=roomPart66('Lead-glass window',x,3.5,z,.08,2.3,1.5,'window','#c1d6d8');pane.material=roomWindowMaterial66();pane.castShadow=false;pane.userData.dynamicFX=true;world.userData.windows66.push(pane);for(const yy of[2.28,4.72])roomPart66('Window frame',x,yy,z,.27,.14,1.8,'darkWood','#a38b65');for(const dz of[-.82,0,.82])roomPart66('Window mullion',x,3.5,z+dz,.16,2.3,.09,'darkWood','#8f7958');roomPart66('Window crossbar',x,3.5,z,.17,.09,1.65,'darkWood','#8f7958');roomPart66('Window sill',x,2.25,z,.5,.18,2,'wood','#bca479');}
 for(const x of[-3.8,3.8]){const pane=roomPart66('High lead-glass transom',x,6.5,-7.61,1.1,1.0,.08,'window','#c1d6d8');pane.material=roomWindowMaterial66();pane.castShadow=false;pane.userData.dynamicFX=true;world.userData.windows66.push(pane);for(const side of[-1,1]){roomPart66('Transom oak frame',x+side*.62,6.5,-7.53,.12,1.25,.19,'darkWood','#9a8564');roomPart66('Transom oak frame',x,6.5+side*.58,-7.53,1.35,.12,.19,'darkWood','#9a8564');}roomPart66('Transom mullion',x,6.5,-7.52,.05,1.0,.12,'metal','#817458');}
 if(guestDoor){roomDoor29(0,-7.54);createInteraction('sleep',0,-6.1,'Rest in the guest rooms');}
 }
 roomPart66('Exterior door stone threshold',0,.025,7.25,2.7,.08,.48,'wall','#bdb6a1');
 if(!woodland){obstacle(0,-7.9,21,.6,'interior wall');for(const x of[-10.3,10.3])obstacle(x,-.2,.6,15.6,'interior wall');}
 roomDoorMode31='';roomSupportCapture66=true;try{if(woodland)buildFernFixtures(id);else if(spec.room)furnishTownAddress(id,spec);else{buildBrookFixtures66(id);enrichRoom66(id);if(['highmere','alder'].includes(spec.poi)){const joinery=landmarkGroup(world);joinery.userData.interiorFixture29=true;fitWardRoom(joinery,spec,id);mergeGroup(joinery);}}}finally{roomSupportCapture66=false;}checkRoomSupports66();
 for(const o of interactables){if(o.actor&&(o.type==='inn'||o.type==='shop')){const inn=spec.type==='inn',forge=id==='brookForge',p=woodland?.staff??(inn?[-4.5,-6.35]:forge?[.2,-6.5]:[-4.5,-5.65]),anchor=woodland?.customer??(inn?[-4.5,-3.55]:forge?[.2,-3.45]:[-4.5,-2.8]);o.actor.x=p[0];o.actor.z=p[1];o.x=anchor[0];o.z=anchor[1];o.serviceAnchor68=true;updateActor(o.actor,0);}if(o.type==='shop'||o.type==='inn')o.radius=2.65;if(o.type==='council')o.radius=4.6;if(o.type==='archivist')o.radius=4.2;if(o.actor){o.actor.scripted=true;o.actor.face='south';o.actor.home={x:o.actor.x,z:o.actor.z};o.actor.action='idle';o.actor.speed=0;updateActor(o.actor,0);npcs.push(o.actor);}}
 createInteraction('interiorExit',0,7.1,'Return outside');Object.assign(interactables.at(-1),{radius:2.3,visualHeight:.2});
 const fixtures=new THREE.Group();fixtures.name='Authored cutaway '+id;fixtures.userData.chunk=true;fixtures.userData.center=V3();world.add(fixtures);const dynamic=new Set(actors.flatMap(a=>[a.mesh,a.shadow]));
 for(const o of[...world.children])if((o.isMesh||o.userData.interiorFixture29)&&!dynamic.has(o)&&o!==floor&&!o.userData.dynamicFX&&!world.userData.candles?.some(c=>c.mesh===o))fixtures.attach(o);
 mergeGroup(fixtures);world.userData.staticChunks=[fixtures];const lamps=[];world.traverse(o=>{if(o.isPointLight)lamps.push(o);});lamps.forEach(o=>o.removeFromParent());
 world.userData.lanterns=[];for(let i=0;i<6;i++){const l=new THREE.PointLight('#ffc68b',0,8,2);world.add(l);world.userData.lanterns.push(l);}buildRoomAir66();
 world.userData.room66={key:id,identity:woodland?woodland.sub:spec.room??(spec.type==='inn'?'hearth and hospitality':id==='brookForge'?'forge and weapon workshop':spec.type==='shop'?'provisions and travelling goods':spec.type==='archives'?'royal records and reading room':id==='aidOffice'?'aid parcels and reports':'royal council chamber'),footprint:[21,roomDepth],geometryAcrossTime:true,ceilingMembers:0};
 // Older journeys can resume in the sleeping bays of the previous floor plan.
 if(id==='fernCanopyInn'&&Array.isArray(spawn)){
  const wing=world.userData.guestWing,p=V3(spawn[0],0,spawn[1]).applyMatrix4(wing.local);
  const bedroom=wing.rooms.find(r=>Math.abs(p.x-r.u)<wing.width*.5-.14&&p.z<=.60&&p.z>=-wing.depth+.20);
  if(!bedroom&&(spawn[1]<-7.30||(p.z<-.14&&p.x>-wing.width*.50))){
   const nearest=wing.rooms.reduce((a,b)=>Math.abs(b.u-p.x)<Math.abs(a.u-p.x)?b:a);
   spawn=nearest.inside;
  }
 }
 sceneBuildFilter=false;
 if(spawn&&(world.userData.guestWing||world.userData.privateBedroom)){
  rebuildColliderGrid();
  const safe=safePoint({x:spawn[0],z:spawn[1]},.65);spawn=[safe.x,safe.z];
 }
 finishJourneyWorld(spawn??[0,5]);scene.background.set('#14171a');scene.fog.near=55;scene.fog.far=110;interior66.built++;
};
const cameraBeforeRooms66=updateCamera;
updateCamera=function(dt,instant=false){
 if(!brookRooms66.has(activeScene?.key)||battle||restoration||!player)return cameraBeforeRooms66(dt,instant);
 const narrow=clamp((1.4-camera.aspect)/.6,0,1),woodland=!!fernRoomSpecs[activeScene.key];
 const follow=woodland?mix(.24,1,narrow):mix(.14,1,narrow),range=mix(woodland?2.1:.8,woodland?9:8,narrow);
 const cutawayAim=mix(.77,.33,clamp((camera.aspect-1.9)/.85,0,1));
 const look=V3(clamp(player.x*follow,-range,range),woodland?2.18:cutawayAim,clamp(-2.9+player.z*.20,-3.9,-1.1));
 const wing=woodland&&world.userData.guestWing;
 const chamberPoint=wing?V3(player.x,0,player.z).applyMatrix4(wing.local):null;
 const chamber=wing&&wing.rooms.find(room=>Math.abs(chamberPoint.x-room.u)<wing.width*.5&&chamberPoint.z<=.65&&chamberPoint.z>=-wing.depth-.14);
 const inside=wing?(chamber?1-smooth(-1.65,.55,chamberPoint.z):0):woodland?1-smooth(-9,-2.5,player.z):0;
 if(woodland){
  let left=player.x,right=player.x;
  if(narrow>0&&inside<1)for(const actor of followers){
   if(!actor.mesh.visible||Math.hypot(actor.x-player.x,actor.z-player.z)>6)continue;
   left=Math.min(left,actor.x);right=Math.max(right,actor.x);
  }
  const partyShift=((left+right)*.5-player.x)*narrow*(1-inside);
  look.x=clamp(player.x*mix(follow,.91,inside)+partyShift,-8.6,8.6);
  look.z=mix(-2+(player.z-5)*.55,player.z+.12,inside);
  look.y=mix(.62,1.78,inside);
 }
 const offset=woodland?V3(0,mix(4.48,1.62,inside),mix(15,4.45,inside)):V3(0,7.6,21.2);
 if(woodland)look.z-=inside*1.07;
 const privateRoom=world.userData.privateBedroom;
 const behindWall=privateRoom&&player.z<privateRoom.front-.01&&player.z>-7.58;
 const bedroomView=behindWall?smooth(-.49,1.40,privateRoom.side*(player.x-privateRoom.door[0])):0;
 if(bedroomView){
  const roomFocus=V3(privateRoom.side*6.87,1.48,-4.42);
  const roomEye=V3(privateRoom.side*6.45,3.20,privateRoom.front-.37);
  offset.lerp(roomEye.sub(roomFocus),bedroomView);look.lerp(roomFocus,bedroomView);
 }
 if(chamber){
  const roomFocus=V3(chamber.u+(chamberPoint.x-chamber.u)*.13,1.44,-3.59).applyMatrix4(wing.transform);
  const roomEye=V3(chamber.u,2.89,.42).applyMatrix4(wing.transform);
  offset.lerp(roomEye.sub(roomFocus),inside);look.lerp(roomFocus,inside);
 }
 cameraTarget.lerp(look,instant?1:1-Math.exp(-dt*6));camera.position.copy(cameraTarget).add(offset);camera.fov=woodland?mix(mix(53,72,narrow),chamber?68:52,inside):mix(34,66,bedroomView);camera.lookAt(cameraTarget);camera.updateProjectionMatrix();camera.updateMatrixWorld();focusPoint.copy(cameraTarget);post.material.uniforms.focus.value=camera.position.distanceTo(cameraTarget);
 for(const a of actors){a.mesh.quaternion.copy(camera.quaternion);a.shadow.visible=a.mesh.visible;}
};
const roomLightBefore66=updateLighting;
updateLighting=function(...args){const r=roomLightBefore66(...args);if(!brookRooms66.has(activeScene?.key)||activeScene.kind!=='interior')return r;
 const h=(state.worldMinutes/60)%24,day=smooth(5.5,8,h)*(1-smooth(17,19.5,h)),night=1-day;interior66.day.value=day;
 sun.color.set(day>.2?'#ffe8c2':'#91b7df');sun.intensity=.16+day*2.4;sun.position.set(-9,15,5);sun.target.position.set(1,0,-2);sun.target.updateMatrixWorld();sun.updateMatrixWorld(true);
 hemi.color.set(day>.2?'#d6e1df':'#9cacc2');hemi.groundColor.set('#705849');hemi.intensity=.43+day*.38;if(skyBounce17){skyBounce17.color.set('#dfb891');skyBounce17.intensity=.27;}renderer.toneMappingExposure=1.12;
 const woodland=fernRoomSpecs[activeScene.key],forge=activeScene.key==='brookForge'||woodland?.category==='equipment',inn=INTERIORS[activeScene.key]?.type==='inn',hearth=woodland?.hearth?V3(...woodland.hearth):inn?V3(6,1.7,-5.8):forge?V3(-6,1.7,-5.8):V3(-7.4,2,-4.1),anchors=[hearth,V3(-8,3,-.8),V3(8,3,.7),V3(-4,2.6,-4),V3(4,3,-4.5),V3(0,3.4,3)];
 if(woodland){
  hemi.color.set(day>.2?'#dfe6e5':'#9caebf');hemi.groundColor.set('#777065');hemi.intensity=.60+.57*day;
  if(skyBounce17){skyBounce17.color.set('#cdc9b6');skyBounce17.intensity=.35;}
  sun.color.set(day>.2?'#eee8d8':'#91adcf');sun.intensity=.16+1.82*day;
  sun.position.set(-14,11,1.8);sun.updateMatrixWorld(true);
  anchors[1].set(-8.89,4.69,-4.30);anchors[2].set(8.89,4.69,-4.30);
  if(inn){anchors[3].set(3.90,1.25,-13.23);anchors[4].set(7.58,1.25,-13.23);anchors[5].set(-1.57,1.88,-4.19);}
  else{const cx=forge?-.68:-2.17,spread=(forge?1.91:1.67)+.62;anchors[3].set(cx-spread,2.98,-6.96);anchors[4].set(cx+spread,2.98,-6.96);anchors[5].set(cx,3.35,-12.8);}
 }
 world.userData.lanterns.forEach((l,i)=>{if((l.userData.effectUntil??0)>clock)return;l.position.copy(anchors[i]);l.color.set(i===0&&forge?'#ff9a42':woodland&&i!==0?'#e6dbc2':'#ffc486');l.intensity=(i===0?(forge?25:inn?21:12):8)*(1+night*.62)*(1+Math.sin(clock*(1.8+i*.17)+i)*.018);l.distance=i===0?9:7;l.decay=2;});
 sceneryLight.direction.value.copy(sun.position).sub(sun.target.position).normalize();weather.sun.value.copy(sceneryLight.direction.value);sceneryLight.shadowStrength.value=.47;
 return r;
};
const roomFxBefore66=updateWorldFX;
updateWorldFX=function(...args){const r=roomFxBefore66(...args);interior66.time.value=clock;return r;};
