// Services follow the linked atlas. Legacy interior IDs still load at their
// settlement entrance, so older records do not strand the party.
const legacyInteriors15={fernShop:'fern',alderShop:'alder',highmereShop:'highmere'};
for(const id of Object.keys(legacyInteriors15))delete INTERIORS[id];
INTERIORS.brookShop.category='supplies';INTERIORS.brookForge={name:'Brookstead Smithy',type:'shop',category:'equipment',poi:'brookstead'};INTERIORS.aidOffice={name:'Royal Aid Office',type:'council',category:'aid',poi:'highmere'};
for(const id of['brookForge','aidOffice'])SCENES[id]={name:INTERIORS[id].name,sub:'Interior Â· '+(id==='brookForge'?'Weapons and armor':'Royal aid office'),view:'interior',kit:INTERIORS[id].type,seed:15117,path:[],interact:[]};
LEVEL_THRESHOLDS.harbor=[{x:281,z:69,label:'West road Â· Overworld'},{x:315,z:34,label:'North road Â· Overworld'},{x:359,z:65,label:'Coast road Â· Overworld'}];
const doorsBeforeAtlas15=addInteriorDoors;
addInteriorDoors=function(){doorsBeforeAtlas15();if(activeScene.kind!=='poi')return;
 for(const o of interactables){if(legacyInteriors15[o.interior]||o.type==='shop'&&['fern','alder','highmere'].includes(activeScene.key)){delete o.interior;if(o.type==='shop'){o.type='villager';o.label='Talk to the '+(activeScene.key==='fern'?'timber keeper':activeScene.key==='alder'?'fishmonger':'cloth merchant');o.radius=2.5;}}}
 interactables=interactables.filter(o=>!(o.type==='interiorDoor'&&!o.interior));
 if(activeScene.key==='brookstead'){createInteraction('interiorDoor',-139.2,73,'Enter Brookstead Smithy');Object.assign(interactables.at(-1),{interior:'brookForge',radius:2.7});}
 if(activeScene.key==='highmere'){const o=interactables.find(o=>o.interior==='council');if(o){o.interior='aidOffice';o.label='Enter Royal Aid Office';}createInteraction('interiorDoor',-65,-126,'Enter the council chamber');Object.assign(interactables.at(-1),{interior:'council',radius:3});}
};
const objectiveSceneBeforeAtlas15=objectiveScene;
objectiveScene=function(){if(currentBeat()[0]==='highmere')return state.flags.mira_aid_helped?'aidOffice':'highmere';return objectiveSceneBeforeAtlas15();};
// Keep the speaker's illustrated portrait consistent with their world sprite.
const interactionBeforeCasting15=createInteraction;
createInteraction=function(type,x,z,label,actorId=null){if(type==='council')actorId=activeScene?.key==='aidOffice'?'capital-stall':'capital-steward';if(type==='archivist')actorId='capital-archivist';if(type==='shop'&&activeScene?.key==='brookForge')actorId='worker';if(type==='villager'&&activeScene?.key==='brookForge'&&!actorId)actorId='capital-post';return interactionBeforeCasting15(type,x,z,label,actorId);};
function cleanDialogue15(text){return text.replaceAll('\u00e2\u20ac\u2122','\u2019').replaceAll('\u00e2\u20ac\u02dc','\u2018').replaceAll('\u00e2\u20ac\u201c','\u2013').replaceAll('\u00e2\u20ac\u201d','\u2014');}
const dialogueBeforeAidOffice15=startDialogue;
startDialogue=function(lines,done){lines=lines.map(([speaker,text])=>{speaker=cleanDialogue15(speaker);text=cleanDialogue15(text);if(speaker==='The watchkeeper')speaker='The bridgekeeper';if(speaker==='The timber keeper')text='Take care on the road.';return[activeScene?.key==='aidOffice'&&speaker==='Council official'?'Aid official':activeScene?.key==='brookForge'&&speaker==='Weapon shop clerk'?'Smith':currentBeat()[0]==='aftermath'&&speaker==='Elder'?'Local representative':speaker,text];});return dialogueBeforeAidOffice15(lines,done);};
const buildingBeforeService15=buildJourneyInterior;
buildJourneyInterior=function(id,spawn){buildingBeforeService15(id,spawn);if(id==='aidOffice'){const o=interactables.find(o=>o.type==='council');if(o)o.label='Deliver your report';}if(id==='brookForge'){const o=interactables.find(o=>o.type==='shop');if(o)o.label='Browse weapons and armor';}};
function harborQuayLine(x){
 // Two stone arms shelter the berths, with the deepest part of the basin
 // between them. The open coast beyond the harbor keeps its original level.
 return 81.6+10.8*Math.exp(-((x-281)**2)/177)+10.1*Math.exp(-((x-354)**2)/140)-5.2*Math.exp(-((x-319)**2)/184);
}
function harborCliffLip(x){return 54.25+.96*Math.sin((x-285)*.087)+.42*Math.sin((x-279)*.213);}
function harborBluffHeight(x,z){
 const f=districtStairPlans.harbor[0],t=stairSection(x,z,f);
 const ends=smooth(252,277,x)*(1-smooth(365,391,x)),lip=harborCliffLip(x);
 const cliff=1-smooth(lip-.25,lip+.53,z),incline=clamp(t.along,0,1);
 return f[5]*ends*mix(incline,cliff,smooth(f[4]*.50+.33,f[4]*.50+2.80,t.across));
}
// Both promontories grow from the natural land outside the masonry quay.
function harborForeshore15(x,z){
 const west=Math.exp(-((x-263.2)**2)/73),east=Math.exp(-((x-370.7)**2)/92);
 const shoulder=Math.max(west,east);
 const end=harborQuayLine(x)+1.1+shoulder*(25.3+1.85*Math.sin(x*.77)+1.08*Math.sin(x*.37+2.1));
 return {shoulder,end};
}
function harborEarth15(x,z){
 const openCoast=1-smooth(253,266,x)+smooth(369,384,x);
 // Behind the two sheltering points the coast recedes to a wooded cove.
 const edge=harborQuayLine(x)-openCoast*(7.9+4.5*Math.sin(x*.133)+1.6*Math.sin(x*.35));
 let y=mix(4.1,1.55,smooth(67,edge-2,z))+harborBluffHeight(x,z);
 if(z<=edge)return y+openCoast*(1-smooth(edge-15,edge,z))*(1.47+.81*Math.sin(x*.23+z*.14));

 const q=harborForeshore15(x,z),shelf=q.shoulder*(1-smooth(q.end-8,q.end+2,z));
 const masonry=mix(1.55,-3.10,smooth(edge,edge+1.30+4.32*openCoast,z));
 const ledge=.54+1.25*q.shoulder+.38*Math.sin(x*.71+z*.41)+.18*Math.sin(z*1.21);
 // A low detached skerry shelters the seaward side of the eastern arm.
 const skerry=((x-329.8+.27*(z-120))/5.15)**2+((z-120)/2.73)**2;
 const crown=.67+.28*Math.sin(x*1.55+z*.84);
 return Math.max(masonry,mix(-3.10,ledge,smooth(.045,.59,shelf)),mix(crown,-3.1,smooth(.38,1.74,skerry)));
}
function pierWalkHeight15(p,z){
 const head=p.z-p.d/2;
 return mix(harborEarth15(p.x,head),p.y,smooth(head,head+3.7,z));
}
function harborGround15(x,z){let y=harborEarth15(x,z);for(const p of world?.userData.piers??[])if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)y=pierWalkHeight15(p,z);return y;}
function harborFloor15(){const m=new THREE.MeshStandardMaterial({map:textures.cobble,roughness:.96});m.onBeforeCompile=sh=>{sh.uniforms.harborGrass={value:textures.grass};sh.uniforms.harborRoad={value:textures.cobbleA};sh.vertexShader='varying vec3 quayWorld;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nquayWorld=(modelMatrix*vec4(transformed,1.)).xyz;');sh.fragmentShader='uniform sampler2D harborGrass,harborRoad;varying vec3 quayWorld;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec2 p=quayWorld.xz,q=p*.1875;float n=.5+.5*sin(p.x*.13+sin(p.y*.12));vec3 stone=mix(texture2D(map,q).rgb,texture2D(harborRoad,q+vec2(3.37,7.13)).rgb,n*.55);float path=min(abs(p.y-66.),abs(p.x-315.));float coast=max(1.-smoothstep(264.,275.,p.x),smoothstep(361.,372.,p.x))*smoothstep(70.,83.,p.y);stone=mix(stone,texture2D(map,p*.29).rgb*vec3(.74,.78,.77),coast);float garden=max((1.-smoothstep(57.,62.,p.y))*smoothstep(3.5,6.5,path),coast*(.15+.73*smoothstep(.57,1.8,quayWorld.y))*(.64+.35*n));vec3 turf=texture2D(harborGrass,q).rgb;diffuseColor.rgb*=mix(stone,turf,garden);');};m.customProgramCacheKey=()=> 'harbor-stone-gardens-v15';return m;}
function harborGardens15(){const random=seeded(15947);for(const[x,z]of[[279,43],[307,45],[336,43],[362,44]]){buildSolidTree(x,z,.9,'oak',random);for(let i=0;i<24;i++){const a=random()*TAU,r=2+random()*3;plant(x+Math.cos(a)*r,z+Math.sin(a)*r,.35+random()*.35,i%3?'flowers':'fern');}}for(const[x,z]of[[280,60],[309,58],[332,58],[358,61]]){for(let i=0;i<4;i++){const xx=x+i*1.25;box(xx,harborGround15(xx,z)+.35,z,1.2,.7,.8,'wall','#c1c6ac');plant(xx,z,.55,'flowers');}obstacle(x+1.85,z,5,.9,'flower bed');}for(const[x,z]of[[292,76],[326,77],[345,77]]){box(x,harborGround15(x,z)+.5,z,2,.9,1.3,'crateFace','#c6a674');box(x,harborGround15(x,z)+1.05,z,2.15,.15,1.4,'wood','#c3ad7d');for(let i=0;i<3;i++)barrel(x+2.4,z+i*1.3);obstacle(x,z,2.2,1.4,'shipping cargo');}for(const[x,z]of[[280,75],[310,75],[333,75],[357,75]]){box(x,harborGround15(x,z)+1,z,.24,2,.24,'darkWood','#b3956b');lantern(x,harborGround15(x,z)+2.2,z);}for(let x=278;x<363;x+=3){if(Math.abs(x-315)<5)continue;box(x,harborGround15(x,33)+.5,33,2.8,1,.65,'wall','#b3c0ac');} }
const localGroundBeforeHarbor15=groundAt,localHeightBeforeHarbor15=heightAt,localWaterBeforeHarbor15=waterGround,localRoadBeforeHarbor15=roadInfo;
groundAt=function(x,z,...args){return activeScene?.key==='harbor'?harborGround15(x,z):localGroundBeforeHarbor15(x,z,...args);};
heightAt=function(x,z,...args){return activeScene?.key==='harbor'?harborGround15(x,z):localHeightBeforeHarbor15(x,z,...args);};
waterGround=function(x,z){return activeScene?.key==='harbor'?harborGround15(x,z)<.5:localWaterBeforeHarbor15(x,z);};
roadInfo=function(x,z){if(activeScene?.key==='harbor'){const d=Math.min(Math.abs(z-66),segmentDistance(x,z,[315,34],[315,73]),Math.max(0,Math.hypot(x-323,z-67)-9));return{d,kind:'lane'};}return localRoadBeforeHarbor15(x,z);};
function harborBoat15(x,z,scale=1){const g=new THREE.Group();g.position.set(x,.1,z);g.scale.setScalar(scale);world.add(g);const shape=new THREE.Shape();shape.moveTo(-2,-5);shape.quadraticCurveTo(0,-7,2,-5);shape.lineTo(2,4);shape.quadraticCurveTo(0,6,-2,4);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:1.3,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:2,steps:1});geo.rotateX(-Math.PI/2);mesh(geo,material('wood','#ab8156'),0,.4,0,g);box(0,1.9,0,3.2,.2,9,'wood','#d5bc8a',g);for(const side of[-1,1])box(side*1.8,2.25,0,.15,.6,9,'darkWood','#9e7750',g);box(0,5.8,0,.2,8,.2,'bark','#b19368',g);for(const yy of[6,8])box(0,yy,.05,4,.13,.17,'wood','#b2976d',g);const sail=mesh(new THREE.PlaneGeometry(3.7,3.8,5,5),material('cloth','#eee3c0',{side:THREE.DoubleSide}),0,6.1,.12,g);const sailShell=new THREE.Group();g.add(sailShell);sailShell.attach(sail);g.userData.roofShell=sailShell;g.userData.sail=sailShell;world.userData.buildings.push(g);world.userData.harborBoats??=[];world.userData.harborBoats.push(g);return g;}
function buildHarbor15(spawn){resetJourneyWorld('harbor');sceneBuildFilter=true;world.userData.piers=[[280,3.7,12.4],[304,5.0,18.5],[338,5.45,21.5]].map(([x,w,d])=>({x,w,d,z:harborQuayLine(x)-2.05+d/2,y:1.6}));
 const g=new THREE.PlaneGeometry(240,220,128,128);g.rotateX(-Math.PI/2);g.translate(320,0,20);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,harborEarth15(p.getX(i),p.getZ(i)));g.computeVertexNormals();const floor=new THREE.Mesh(g,harborFloor15());floor.receiveShadow=true;floor.userData.terrain=true;world.add(floor);world.userData.terrain=floor;world.userData.terrainChunks=[floor];world.userData.walkSurfaces=[floor];
 buildWater({waterX:0});water.geometry.dispose();const sea=new THREE.PlaneGeometry(220,150,122,86);sea.rotateX(-Math.PI/2);sea.translate(320,0,135);sea.setAttribute('riverAcross',new THREE.Float32BufferAttribute(new Float32Array(sea.attributes.position.count),1));const bed=new Float32Array(sea.attributes.position.count);
 for(let i=0;i<bed.length;i++){const p=sea.attributes.position;bed[i]=-harborEarth15(p.getX(i),p.getZ(i));}
 sea.setAttribute('harborDepth',new THREE.Float32BufferAttribute(bed,1));water.geometry=sea;water.position.y=0;world.userData.connectedWater=true;world.userData.waterPatches=[new THREE.Box3(V3(220,-.1,78),V3(430,.1,210))];
 for(let x=275;x<=365;x+=1.6){
  if(world.userData.piers.some(p=>Math.abs(x-p.x)<p.w*.5+.70))continue;
  const a=harborQuayLine(x-.8),b=harborQuayLine(x+.8),mid=(a+b)/2,angle=-Math.atan2(b-a,1.6),length=Math.hypot(1.6,b-a);
  const cap=box(x,1.63,mid,length+.03,.27,.89,'wall','#c6cbb8');cap.rotation.y=angle;
  for(let i=0;i<5;i++){const stone=box(x,-1.35+i*.65,mid+.13,length-.015,.64,.86,'wall',i%2?'#a7b3ab':'#b6bdad');stone.rotation.y=angle;}
 }
 for(const q of world.userData.piers){box(q.x,q.y-.25,q.z,q.w,.5,q.d,'wood','#cbb383');for(const side of[-1,1])for(let z=q.z-q.d/2;z<q.z+q.d/2;z+=3){box(q.x+side*(q.w/2+.05),.5,z,.32,4,.32,'darkWood','#9d7c51');if(z>q.z+q.d/2-4)lantern(q.x+side*q.w/2,2.6,z);}}
 for(const [x,z,w,d,yaw,role] of [[291.8,42.5,14.4,10.7,-.16,'customs'],[300.8,63.1,19.6,9.5,-.12,'warehouse'],[333,63.4,14.7,9.1,-.11,'sailmaker'],[322,39,12.3,8.8,-.30],[348,40,12.0,9.3,-.20],[281,60,9.4,7.5,0],[304,32,10.6,8.3,0],[366,44,10.3,8.1,0]]){
  const start=colliders.length,plants=Object.fromEntries(Object.entries(world.userData.plantMatrices).map(([key,arr])=>[key,arr.length]));
  const house=brookHouse(x,z,w,d,'home',role);
  if(yaw){house.userData.authoredFrontage=true;orientHouse46(house,yaw,start,plants);}
 }
 harborGardens15();for(const q of[[286,78],[318,77],[351,77]]){barrel(q[0],q[1]);box(q[0]+2,harborGround15(q[0],q[1])+.6,q[1],1.2,1.2,1.2,'crateFace','#b39871');obstacle(q[0]+2,q[1],1.3,1.3,'dock crate');}
 for(const [i,pier] of world.userData.piers.entries()){
  const scale=[.68,1.04,1.19][i],side=i===0?1:-1,x=pier.x+side*(pier.w*.5+2.16*scale+.21),z=pier.z+pier.d*.27;
  const ship=harborBoat15(x,z,scale);ship.rotation.y=side*.045;
 }for(const[x,z]of[[286,65],[315,58],[345,68]])lantern(x,harborGround15(x,z)+2.2,z);

 rebuildColliderGrid();for(let x=280;x<362;x+=2.2)for(let z=33;z<62;z+=2.2){if(roadDistance(x,z)<4||!staticFree(x,z,.2))continue;plant(x,z,.45,'grassBlades');if((Math.round(x+z)%7)===0)plant(x+.3,z,.35,'flower');}buildPlants();batchLandscape(); for(const[id,x,z,label]of[['worker',298,69,'Talk to the carpenter'],['merchant',326,68,'Talk to the cloth merchant'],['guard',351,68,'Talk to the bridgekeeper']]){createInteraction('villager',x,z,label,id);const o=interactables.at(-1);o.actor.scripted=false;o.actor.home={x,z};o.actor.route=null;o.actor.workIndex=0;o.actor.tasks=0;o.actor.routine=npcs.length;o.actor.wait=1+npcs.length;o.actor.workRoute=[{x,z},{x:x+4,z:z+1}];o.actor.workTasks=['Checking the quay','Preparing the moorings'];o.actor.task=o.actor.workTasks[0];o.actor.instanceId='harbor-'+id;npcs.push(o.actor);}sceneBuildFilter=false;finishJourneyWorld(spawn??POIS.harbor.spawn);state.poi='harbor';world.userData.poi='harbor';extraLevelExits();updateHUD();}
const buildBeforeAtlasSettlements15=buildWorld;
buildWorld=function(id,...args){if(legacyInteriors15[id]){id=legacyInteriors15[id];args=[POIS[id].spawn];}if(id==='harbor'){activeScene=scenePlan(id);buildHarbor15(args[0]);return;}return buildBeforeAtlasSettlements15(id,...args);};
const tickBeforeHarbor15=tick;tick=function(dt){tickBeforeHarbor15(dt);for(const g of world?.userData.harborBoats??[]){g.position.y=.1+Math.sin(clock*.7+g.position.x)*.06;g.rotation.z=Math.sin(clock*.45+g.position.z)*.012;g.userData.sail.rotation.y=Math.sin(clock*.6+g.position.x)*.04;}};

const serviceMenuBefore15=renderMenu;renderMenu=function(){serviceMenuBefore15();if(menu?.tab==='shop'){const forge=INTERIORS[activeScene.key]?.category==='equipment';$('#menu-title').textContent=forge?'Brookstead Smithy':'General supplies';const h=$('#menu-content h3');if(h)h.textContent=forge?'Weapons and armor':'Supplies for the road';}};
