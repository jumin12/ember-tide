// Local architecture is placed against an authored street plan. A facade,
// doorway, planted window box and its collision rotate together.
const authoredGroundBefore46=groundAt,authoredGroundLevels46=new Map();
const districtStairPlans={
 highmere:[[-84,-88,-82,-102,7.8,4.5],[-70,-117,-70,-135,7.1,5.6]],
 fern:[[86.0,69.0,83.5,56.7,4.95,3.85],[122.15,105.35,116.8,93.35,4.38,4.19]],
 alder:[[116,-109.0,116,-113.1,5.5,1.12]],
 harbor:[[318,65.2,319,46.5,5.72,8.35]]
};
// Distance along and across the real stair axis; both the underlying
// earth and the built treads must leave an open channel between the cheeks.
function stairSection(x,z,f){
 const [a,b,c,d]=f,dx=c-a,dz=d-b,len=Math.hypot(dx,dz);
 return {along:((x-a)*dx+(z-b)*dz)/(len*len),across:Math.abs((x-a)*dz-(z-b)*dx)/len};
}
function nearCaveSteps(x,z,pad=0){
 const t=stairSection(x,z,districtStairPlans.fern[1]);
 return t.across<2.92+pad&&t.along>-.21-pad*.08&&t.along<1.12+pad*.08||Math.hypot((x-124.6)*.78,z-104.2)<2.78+pad;
}
function caveForecourt(x,z){
 const f=districtStairPlans.fern[1],t=stairSection(x,z,f),extent=smooth(103,115,x)*(1-smooth(137,149,x))*(1-smooth(107,113,z))*smooth(76,88,z);
 const face=1-smooth(97.8,99.2,z),slope=clamp(t.along,0,1);
 return f[5]*extent*mix(slope,face,smooth(f[4]*.51,f[4]*.51+2.12,t.across));
}
function districtShoulder(key,x,z){
 let y=0;
 for(const [sx,sz,ex,ez,width,rise] of districtStairPlans[key]??[]){
  if(key==='fern'&&sx>110)continue;
  const dx=ex-sx,dz=ez-sz,length=Math.hypot(dx,dz);
  const t=((x-sx)*dx+(z-sz)*dz)/(length*length);
  if(t<=.32||t>=1)continue;
  const side=Math.abs((x-sx)*dz-(z-sz)*dx)/length-width*.5;
  y+=rise*(1-smooth(0,1,t))*smooth(.32,.45,t)*smooth(.32,1.62,side)*(1-smooth(8.6,12.5,side));
 }
 return y;
}
// The lip of each planted terrace follows the lane below it. The last two
// metres at each end grade into the lane so the upper garden has an approach.
const townGardenShelves={
 highmere:[[-122,-98,-112,-115,2.6,2.9,10],[-65,-40,-118,-122,2.2,3.0,10],[-115,-93,-72,-74,2.7,1.42,8],[-62,-40,-73,-75,2.1,1.67,8]],
 fern:[[57,83,68,69,3.3,2.24,9],[103,133,66,63,3.5,2.64,9],[98,119,102,99,1.6,1.35,6]],
 alder:[[99,125,-106,-102,1.8,2.3,8],[141,160,-105,-102,2.4,2.52,9],[139,156,-81,-79,2.5,1.35,7]],
 harbor:[]
};
function gardenShelfLip(s,x){const u=(x-s[0])/(s[1]-s[0]);return mix(s[2],s[3],u)+s[4]*Math.sin(Math.PI*u);}
function gardenShelfEnd(s,x){return smooth(s[0],s[0]+3.8,x)*(1-smooth(s[1]-3.8,s[1],x));}
function gardenShelfHeight(key,x,z){
 let y=0;
 for(const s of townGardenShelves[key]??[]){
  if(x<=s[0]||x>=s[1])continue;
  const back=gardenShelfLip(s,x)-z;
  if(back<=-.44||back>s[6])continue;
  y+=s[5]*gardenShelfEnd(s,x)*smooth(-.44,.95,back)*(1-smooth(s[6]*.48,s[6],back));
 }
 return y;
}
// The lower market, civic precinct and upper ward have individual level
// platforms. The boulevard rises only inside its two stair cuts.
const highmereTerraces=[
 {rise:6.05,flight:0,edge:[[-152,-82],[-130,-77],[-111,-83],[-96,-91],[-83,-95],[-69,-91],[-53,-86],[-39,-81],[-18,-85]]},
 {rise:7.4,flight:1,edge:[[-152,-120],[-127,-116],[-111,-117],[-96,-117],[-85,-120],[-70,-126],[-56,-122],[-42,-118],[-18,-120]]}
];
function cityTerraceEdge(terrace,x){
 const line=terrace.edge;let j=1;while(j<line.length-1&&x>line[j][0])j++;
 const a=line[j-1],b=line[j];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0]),0,1));
}
function cityWardHeight(x,z){
 let h=0;
 for(const terrace of highmereTerraces){
  const edge=cityTerraceEdge(terrace,x),f=districtStairPlans.highmere[terrace.flight],t=stairSection(x,z,f);
  const sideRoad=1-smooth(0,7,Math.min(Math.abs(x+135),Math.abs(x+31)));
  const face=1-smooth(edge-.32-sideRoad*7,edge+.86+sideRoad*7,z);
  h+=terrace.rise*mix(clamp(t.along,0,1),face,smooth(f[4]*.5+.30,f[4]*.5+2.18,t.across));
 }
 return h;
}


function districtRelief(key,x,z){
 if(key==='highmere')return cityWardHeight(x,z);
 if(key==='alder')return 4.0*(1-smooth(-116,-100,z))+.98*smooth(136,152,x)+districtShoulder(key,x,z)+gardenShelfHeight(key,x,z);
 if(key==='fern'){
  const upland=3.85*(1-smooth(56,70,z)),innRise=caveForecourt(x,z);
  const bank=3.45*Math.exp(-((x-127)**2/138+(z-97)**2/42));
  // The portal is cut into the face of the bank. The path in front of its
  // treads retains a clear floor, while turf wraps both stone shoulders.
  const cut=(1-smooth(2.11,4.25,Math.abs(x-127)))*smooth(98.3,101.2,z);
  return upland+innRise+bank*(1-cut)+districtShoulder(key,x,z)+gardenShelfHeight(key,x,z);
 }
 return 0;
}
groundAt=function(x,z,...args){
 const p=activeScene?.kind==='poi'&&JRPG_LAYOUTS46[activeScene.key];if(!p||['camp','harbor'].includes(p.theme))return authoredGroundBefore46(x,z,...args);
 const relief=districtRelief(activeScene.key,x,z);
 if(p.theme==='city'){
  const middle=riverX(z),half=17,across=Math.abs(x-middle);
  if(across<half){
   const banks=mix(authoredGroundBefore46(middle-half,z,...args),authoredGroundBefore46(middle+half,z,...args),clamp((x-middle+half)/(2*half),0,1));
   return mix(banks,authoredGroundBefore46(x,z,...args),smooth(half-4,half,across))+relief;
  }
 }
 if(p.theme==='city'||p.theme==='orchard')return authoredGroundBefore46(x,z,...args)+relief;
 const main=p.courts[0];let level=authoredGroundLevels46.get(activeScene.key);if(level===undefined){level=authoredGroundBefore46(main[0],main[1]);authoredGroundLevels46.set(activeScene.key,level);}
 let distance=Infinity;for(const[cx,cz,r]of p.courts)distance=Math.min(distance,Math.hypot(x-cx,z-cz)-r);
 for(const route of [...p.routes,...p.loops??[]])for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],lim=distance+6.201;if((a[0]!==b[0]||a[1]!==b[1])&&(x<Math.min(a[0],b[0])-lim||x>Math.max(a[0],b[0])+lim||z<Math.min(a[1],b[1])-lim||z>Math.max(a[1],b[1])+lim))continue;distance=Math.min(distance,segmentDistance(x,z,a,b)-6.2);}
 const target=level+clamp((z-main[1])*.018+(x-main[0])*.008,-2,2),centre=Math.hypot(x-main[0],z-main[1]);const flattened=mix(target,level,1-smooth(main[2]-3,main[2]+3,centre)),blend=smooth(0,13,distance);return relief+(blend===0?flattened:mix(flattened,authoredGroundBefore46(x,z,...args),blend));
};
// The woodland brook runs beside the inbound road. The orchard road stays on dry land.
const valleyWatercourses={
 fern:{alongZ:true,x0:72,x1:148,level:2.10,slope:-.029,x:102,centre:z=>72.2+3.28*Math.sin((z-86)*.108)-.052*(z-96)-Math.max(0,93-z)**2*.106},
 // The orchard drains below its eastern cottage. Both ends continue past the playable boundary.
 alder:{x0:118,x1:199,level:2.67,slope:-.022,x:154,width:1.48,centre:x=>-55.35-.105*(x-155)+.020*Math.max(0,155-x)**2+1.54*Math.sin((x-149)*.151)-2.85*Math.exp(-((x-153)**2)/55)},
 highmere:{x0:-81.4,x1:-51.9,level:2.17,slope:.032,x:-58,centre:x=>-61.92+(-49.5-x)*.66+.012*(x+49.5)**2+.56*Math.sin((x+49.5)*.25)}
};
// Surveyed water elevations, from the rock spring down to the garden brook.
const wardSpring={x:-49.5,z:-74.6,width:3.05,courses:[[0,6.91],[3.25,5.07],[7.30,2.63],[12.8,2.46]]};
function springBankDistance(x,z){
 const q=wardSpring,depth=q.courses[2][0];
 return Math.max(Math.abs(x-q.x)-q.width*.5,q.z-z,z-(q.z+depth));
}
function springBedHeight(x,z,ground){
 const q=wardSpring,margin=springBankDistance(x,z);
 if(margin>3.9)return ground;
 const t=z-q.z;
 for(let i=1;i<q.courses.length;i++){
  const [a,upper]=q.courses[i-1],[b,lower]=q.courses[i];
  if(t>b&&i<q.courses.length-1)continue;
  // The low cut begins before the lip so interpolated terrain triangles
  // cannot protrude from the vertical sheet or the receiving pool.
  const level=mix(upper,lower,smooth(a+(b-a)*.21,a+(b-a)*.57,t));
  return mix(Math.min(ground,level-.85),ground,smooth(.71,3.90,margin));
 }
 return ground;
}
function streamDistance(q,x,z){const t=q.alongZ?z:x;return t<q.x0||t>q.x1?Infinity:Math.abs((q.alongZ?x:z)-q.centre(t))-streamWidth(q,t);}
function streamWidth(q,x){return (q.width??(q.alongZ?2.89:2.38))+.48*Math.cos((x-q.x)*.126)+.29*Math.sin((x-q.x)*.27);}
function streamLevel(q,x){return q.level+(x-q.x)*q.slope;}
// Join the last fall to the brook with the same water surface. The first
// section shares the brook's two bank vertices and the last meets the chute.
const springBend=(()=>{
 const q=valleyWatercourses.highmere,a=V3(q.x1,streamLevel(q,q.x1),q.centre(q.x1));
 const b=V3(wardSpring.x,2.63,wardSpring.z+7.28);
 const curve=new THREE.CubicBezierCurve3(a,V3(a.x+2.38,a.y+.046,a.z-1.22),V3(b.x,b.y,b.z+2.92),b);
 const rows=[];let distance=0;
 for(let j=0;j<=20;j++){
  const t=j/20,p=curve.getPoint(t),tangent=curve.getTangent(t);
  if(j)distance+=p.distanceTo(rows[j-1].center);
  const n=V3(-tangent.z,0,tangent.x).normalize().lerp(V3(0,0,1),1-smooth(0,.40,t)).normalize();
  rows.push({center:p,normal:n,width:mix(streamWidth(q,q.x1),wardSpring.width*.5,smooth(0,1,t)),distance});
 }
 return rows;
})();
function springChannelAt(x,z){
 if(x< -56||x> -44||z< -71||z> -56)return null;
 let separation=Infinity,level=0;
 for(let i=1;i<springBend.length;i++){
  const a=springBend[i-1],b=springBend[i],dx=b.center.x-a.center.x,dz=b.center.z-a.center.z;
  const t=clamp(((x-a.center.x)*dx+(z-a.center.z)*dz)/(dx*dx+dz*dz),0,1);
  const margin=Math.hypot(x-a.center.x-t*dx,z-a.center.z-t*dz)-mix(a.width,b.width,t);
  if(margin<separation){separation=margin;level=mix(a.center.y,b.center.y,t);}
 }
 return {margin:separation,level};
}


const groundBeforeValleyStreams=groundAt;
groundAt=function(x,z,...rest){
 const district=activeScene?.kind==='poi'?activeScene.key:'';
 const relief=district==='highmere'?1.85*(1-smooth(-159,-82,z)):district==='fern'?4.3*(1-smooth(39,66,z)):0;
 let ground=groundBeforeValleyStreams(x,z,...rest)+relief;
 const q=activeScene?.kind==='poi'&&valleyWatercourses[activeScene.key];
 if(!q)return ground;
 const t=q.alongZ?z:x,w=streamWidth(q,t),across=streamDistance(q,x,z)+w;
 if(across<=w+4.60){
  const bed=streamLevel(q,t)-.98+1.30*smooth(w-.96,w+.44,across);
  ground=mix(bed,ground,smooth(w+.44,w+4.60,across));
 }
 if(district!=='highmere')return ground;
 const bend=springChannelAt(x,z);
 if(bend&&bend.margin<3.8)ground=mix(Math.min(ground,bend.level-.94),ground,smooth(.28,3.8,bend.margin));
 return springBedHeight(x,z,ground);
};
function placeHouse46(spec,kit){
 const[x,z,w,d,turn=0,role]=spec,first=colliders.length,plants=Object.fromEntries(Object.entries(world.userData.plantMatrices).map(([k,a])=>[k,a.length]));
 const g=kit==='forest'?woodlandHouse(x,z,w,d,role):kit==='camp'?reliefShelter(x,z,w,d):kit==='city'?royalHouse(x,z,w,d):brookHouse(x,z,w,d,'home',role);
g.userData.authoredFrontage=!!spec[6];orientHouse46(g,turn*Math.PI/2,first,plants);g.userData.authored46=true;return g;
}
// Follow the perimeter of oblique foundations with shallow horizontal bands.
function fitRotatedFoundation(g,angle,first,matrix){
 const rotated=[],s=Math.sin(angle),c=Math.cos(angle);
 for(const solid of colliders.slice(first)){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>V3(solid.x+i*solid.w,0,solid.z+j*solid.d).applyMatrix4(matrix));
  const min=Math.min(...corners.map(p=>p.z)),max=Math.max(...corners.map(p=>p.z));
  const rows=Math.abs(s*c)<.001?1:Math.max(1,Math.ceil((max-min)/.46));
  for(let row=0;row<rows;row++){
   const lo=mix(min,max,row/rows),hi=mix(min,max,(row+1)/rows),xs=[];
   for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    if(a.z>=lo-.00001&&a.z<=hi+.00001)xs.push(a.x);
    for(const z of [lo,hi])if((a.z-z)*(b.z-z)<=0&&Math.abs(b.z-a.z)>.00001)xs.push(mix(a.x,b.x,(z-a.z)/(b.z-a.z)));
   }
   const left=Math.min(...xs),right=Math.max(...xs);
   rotated.push({...solid,x:(left+right)/2,z:(lo+hi)/2,w:(right-left)/2,d:(hi-lo)/2});
  }
 }
 colliders.splice(first,colliders.length-first,...rotated);
 houseParts110.set(g,rotated);
}
function orientHouse46(g,angle,first,plants){
 const x=g.position.x,z=g.position.z,m=new THREE.Matrix4().makeTranslation(x,0,z).multiply(new THREE.Matrix4().makeRotationY(angle)).multiply(new THREE.Matrix4().makeTranslation(-x,0,-z));
 if(Math.abs(angle)>.001){if(g.userData.authoredFrontage)fitRotatedFoundation(g,angle,first,m);else for(const c of colliders.slice(first)){const q=V3(c.x,0,c.z).applyMatrix4(m);c.x=q.x;c.z=q.z;if(Math.abs(Math.sin(angle))>.5)[c.w,c.d]=[c.d,c.w];}for(const[k,start]of Object.entries(plants))for(let i=start;i<world.userData.plantMatrices[k].length;i++)world.userData.plantMatrices[k][i].premultiply(m);g.rotation.y=angle;g.userData.door?.applyMatrix4(m);g.userData.front?.applyAxisAngle(V3(0,1,0),angle);}
}
const authoredSettlementsBefore46=buildSettlements;
buildSettlements=function(...args){
 const spec=activeScene?.kind==='poi'&&JRPG_LAYOUTS46[activeScene.key];if(!spec||activeScene.key==='harbor')return authoredSettlementsBefore46(...args);
 for(const house of spec.houses??[])placeHouse46(house,spec.theme);
 if(activeScene.key==='highmere'){
  PLACES.council=[-92,-131];PLACES.aidOffice=[-55,-104];
  for(const[id,w,d,kind,turn]of[['council',17.0,10.5,'council',-.07],['aidOffice',12,10,'council',0],['archives',16,13,'archives',0],['inn',14,12,'inn',-1]]){const first=colliders.length,plants=Object.fromEntries(Object.entries(world.userData.plantMatrices).map(([k,a])=>[k,a.length])),g=openHall(id,w,d,kind);if(g){orientHouse46(g,turn*Math.PI/2,first,plants);g.userData.authored46=true;g.userData.authoredFrontage=true;g.userData.interior46=id==='inn'?'highmereInn':id;}}
 }
};
function mechanism46(x,z){
 const g=new THREE.Group(),y=groundAt(x,z);g.position.set(x,y,z);g.userData={mechanism:true,kind:'ancient relay',footprint:{w:6,d:6},authored46:true};world.add(g);world.userData.buildings.push(g);world.userData.designedFocals46??=[];world.userData.designedFocals46.push(g);
 for(const[r,h,yy]of[[3,.3,.1],[2.45,.3,.4],[1.7,.35,.72]])mesh(new THREE.CylinderGeometry(r,r+.1,h,12),material('wall','#b9c2ae'),0,yy,0,g);
 for(const r of[.75,1.35]){const ring=mesh(new THREE.TorusGeometry(r,.12,8,24),material('metal','#ac9870',{metalness:.42}),0,1.15,0,g);ring.rotation.x=-Math.PI/2;}
 for(const side of[-1,1]){box(side*1.55,1.65,0,.48,2.4,.65,'wall','#b9c4b0',g);box(side*1.55,2.92,0,.8,.25,.9,'wall','#d3d0b8',g);}box(0,1.7,0,.55,2.4,.55,'metal','#8b9b91',g);obstacle(x,z,3.6,3.6,'mechanism');
}
const authoredRuinsBefore46=buildRuins;
buildRuins=function(...args){
 if(activeScene?.kind!=='poi')return authoredRuinsBefore46(...args);
 const key=activeScene.key;if(POIS[key].kind==='clearing'){const site=LIGHT_SITES.find(s=>s.area===key);if(site)lightModel(site);return;}
 const sites={depths:[110,25],alderRemnant:[208,-101],nearbySite:[-76,-196],relief:[24,-153]};if(sites[key])mechanism46(...sites[key]);
};
const authoredInteractionsBefore46=addWorldInteractions;
addWorldInteractions=function(...args){
 if(activeScene?.kind!=='poi')return authoredInteractionsBefore46(...args);
 const key=activeScene.key,p=POIS[key],used=new Set();
 for(const[id,s]of Object.entries(OLD_SCENES))for(const spec of s.interact??[]){let[type,x,z,label,actorId]=spec;const owner=JRPG_OWNER46[type]??(p.aliases.includes(id)?key:null);if(owner!==key||used.has(type)&&!['shop','chest'].includes(type))continue;
  if(type==='guard')actorId='guardEnemy';if(used.has(type)){const q=AT(id,x,z);x=q.x;z=q.z;}else [x,z]=INTERACTION_POS[type]??[...PLACES[id]];
  if(actorId&&interactables.some(o=>o.actorId===actorId))actorId=null;createInteraction(type,x,z,label,actorId);const o=interactables.at(-1);o.area=id;if(o.actor)o.actor.story=true;used.add(type);
 }
};
const authoredResidentsBefore46=addRegionalResidents;
const authoredVillagersBefore46=setupWorldVillagers;
setupWorldVillagers=function(...args){if(activeScene?.kind==='poi'&&JRPG_LAYOUTS46[activeScene.key])return;return authoredVillagersBefore46(...args);};
addRegionalResidents=function(...args){
 if(activeScene?.kind!=='poi')return authoredResidentsBefore46(...args);const key=activeScene.key;if(POIS[key].kind!=='town')return;
 const prior=new Set(actors);authoredResidentsBefore46(...args);const prefix={fern:'fern-',alder:'alder-',highmere:'capital-',relief:'relief-',brookstead:'brook-',harbor:'harbor-'}[key],removed=actors.filter(a=>!prior.has(a)&&a.resident&&!a.instanceId?.startsWith(prefix));
 for(const a of removed){a.mesh.removeFromParent();a.shadow.removeFromParent();}actors=actors.filter(a=>!removed.includes(a));npcs=npcs.filter(a=>!removed.includes(a));interactables=interactables.filter(o=>!removed.includes(o.actor));
};
const authoredCourtBefore46=conceptCourt38;
conceptCourt38=function(key){
 const plan=JRPG_LAYOUTS46[key];if(!plan||key==='harbor')return authoredCourtBefore46(key);
 world.userData.concept38={name:plan.theme+' · Authored plaza and approach',reservedRoadShoulder:4.5};
 if(POIS[key].kind==='town'&&key!=='relief'){
  const[x,z]=key==='fern'?[68,85]:plan.courts[0],y=groundAt(x,z),g=new THREE.Group();g.position.set(x,y,z);world.add(g);
  mesh(new THREE.CylinderGeometry(1.75,1.95,.8,14),material('wall','#c7cbb5'),0,.4,0,g);mesh(new THREE.CylinderGeometry(1.45,1.45,.05,14),material('window','#86b7bb',{emissive:'#497d82',emissiveIntensity:.15}),0,.83,0,g);obstacle(x,z,3.5,3.5,'town well');
  for(const[dx,dz,angle]of[[-9,3,Math.PI/2],[9,3,-Math.PI/2]])if(staticFree(x+dx,z+dz,1))bench(x+dx,z+dz,angle);
 }
 if(key==='highmere'){
  const y=groundAt(-70,-157),g=new THREE.Group();g.position.set(-70,y,-157);world.add(g);box(0,5,0,28,10,7,'wall','#c8ccb8',g);for(const side of[-1,1]){mesh(new THREE.CylinderGeometry(2.2,2.6,14,10),material('wall','#cbd1bd'),side*15,7,0,g);mesh(new THREE.ConeGeometry(3,4.2,10),material('slate','#7899aa'),side*15,16,0,g);}obstacle(-70,-157,34,8,'palace wall');
 }
 const rng=seeded(46100+Math.round(plan.core[0]*13));for(const[x,z,r]of plan.courts)for(let i=0;i<28;i++){const a=i*TAU/28,xx=x+Math.cos(a)*(r+2),zz=z+Math.sin(a)*(r+2);if(roadDistance(xx,zz)<4||waterGround(xx,zz))continue;plant(xx,zz,.45+rng()*.25,i%4?'flowers':'fern');}
};
const authoredNatureBefore46=buildNature;
buildNature=function(...args){const result=authoredNatureBefore46(...args);for(const g of world.userData.designedFocals46??[])if(g.parent===world&&!world.userData.buildings.includes(g))world.userData.buildings.push(g);return result;};
const authoredObjectiveBefore46=objectiveScene;
objectiveScene=function(...args){return currentBeat()[0]==='fernRepair'?POIS.depths.id:authoredObjectiveBefore46(...args);};
const authoredDoorsBefore46=addInteriorDoors;
addInteriorDoors=function(...args){const result=authoredDoorsBefore46(...args);if(activeScene?.kind==='poi'&&JRPG_LAYOUTS46[activeScene.key])for(const o of interactables.filter(o=>o.interior)){const g=world.userData.buildings.find(g=>g.userData.interior46===o.interior);if(g){o.x=g.userData.door.x;o.z=g.userData.door.z;}}return result;};
const authoredDistantHouseBefore46=distantHouse26;
distantHouse26=function(...args){return activeScene?.kind==='poi'&&JRPG_LAYOUTS46[activeScene.key]?new THREE.Group():authoredDistantHouseBefore46(...args);};
// A rotated facade can extend beyond the old inset occlusion box. Test its
// actual shell so a foreground house cannot hide the party on a public street.
const authoredCutsBefore46=updateCutaways,authoredRay46=new THREE.Raycaster();
updateCutaways=function(...args){
 const result=authoredCutsBefore46(...args);if(activeScene?.kind!=='poi'||!JRPG_LAYOUTS46[activeScene.key]||!player||state.mode==='title')return result;
 const targets=[player,...followers].filter(a=>a.mesh.visible).flatMap(a=>[.35,.9].map(h=>V3(a.x,heightAt(a.x,a.z)+a.size*h,a.z)));
 for(const c of world.userData.cutaways??[]){if(!(c.group.userData.authored46&&c.group.userData.door)&&c.group.userData.landmark!=='Highmere gate')continue;let covered=false;
  for(const point of targets){const delta=point.clone().sub(camera.position),distance=delta.length();authoredRay46.set(camera.position,delta.normalize());authoredRay46.far=distance-.35;if(!authoredRay46.ray.intersectsBox(c.box))continue;if(authoredRay46.intersectObjects(c.meshes,false).length){covered=true;break;}}
  if(covered)c.until=clock+.18;const hidden=covered||clock<c.until;c.hidden=hidden;c.fade.value=c.target=hidden?1:0;for(const m of c.meshes)m.userData.viewHidden=hidden;if(c.group.userData.plantRanges&&c.group.userData.plantsHidden!==hidden){setBuildingPlantsHidden(c.group,hidden);c.group.userData.plantsHidden=hidden;}
 }
 return result;
};
