// Street surfaces, planting boundaries and daylight for the four settlements.
const townPaving={highmere:'cobbleRoyal',fern:'cobbleOld',alder:'cobbleOld',harbor:'ruinSlabs101'};
// Addresses use the authored plot before street fitting. Room IDs belong to
// the building and stay readable when its placement or display name changes.
const townAddresses={
 highmere:[
  [-123,-63,'hmGateLodge','Gatekeeper’s Lodge','study'],[-103,-61,'hmHerald','Herald’s House','study'],
  [-43,-133,'hmLinen','Linen Merchant’s House','weaver'],[-119,-127,'hmWestHall','West Ward House','home'],
  [-129,-105,'hmBinder','Bookbinder’s Workshop','study'],[-124,-86,'hmMercer','Mercer’s Hall','weaver'],
  [-33,-104,'hmEastVilla','East Ward Villa','home'],[-27,-60,'hmSouthHouse','South Ward House','home'],
  [-111,-141,'hmStonewright','Stonewright’s Hall','workshop'],[-126,-142,'hmTerraceVilla','Upper Terrace House','home'],
  [-109,-92,'hmScribe','Court Scribe’s House','study'],[null,null,'hmPalace','Highmere Palace','audience']],
 fern:[[112.0,40.5,'fhHerbalist','Herbalist’s Cottage','herbalist'],[78,34,'fhForester','Forester’s Cottage','workshop'],[59,51,'fhWillow','Willow Cottage','home']],
 alder:[[95.2,-124.2,'abOrchard','Orchard House','herbalist'],[142,-69,'abRoadHouse','East Road Cottage','home'],
  [158,-97,'abWeaver','Weaver’s Cottage','weaver'],[138.5,-118.6,'abWright','Wheelwright’s Shop','workshop'],[100,-101,'abPost','Postkeeper’s House','study']],
 harbor:[[291.8,42.5,'vhCustoms','Harbor Customs House','study'],[300.8,63.1,'vhBondStore','Bonded Warehouse','cargo'],
  [333,63.4,'vhSailmaker','Sailmaker’s Loft','weaver'],[322,39,'vhCaptain','Captain’s House','study'],
  [348,40,'vhPilot','Pilot’s House','home'],[281,60,'vhNetshop','Net Mender’s House','weaver'],
  [304,32,'vhNorthHouse','North Street House','home'],[366,44,'vhCooper','Cooper’s Workshop','workshop'],
  [260,49,'vhWestLodge','West Quay Lodge','home'],[358,60.1,'vhEastStore','East Quay Storehouse','cargo']]
};
for(const [poi,plots] of Object.entries(townAddresses)){
 for(const [,,id,name,room] of plots){
  INTERIORS[id]={name,poi,type:'townRoom',room,bounds:[-10.1,10.1,-7.65,7.65]};
  SCENES[id]={name,sub:POIS[poi].name,view:'interior',kit:'townRoom',seed:741,path:[],interact:[]};
  brookRooms66.add(id);
 }
}
function openTownBuildings(key){
 const plots=townAddresses[key];if(!plots)return;
 const portals=world.userData.buildingPortals48??=[];
 for(const [x,z,id] of plots){
  let door,owner;
  if(x===null){const site=world.userData.palaceStairSite;if(site)door=V3(site.x,site.y+8.15,site.z+4.71);}
  else{
   owner=world.userData.buildings.find(g=>{
    const at=g.userData.site104?.original??[g.position.x,g.position.z];
    return Math.abs(at[0]-x)<.02&&Math.abs(at[1]-z)<.02;
   });
   if(owner){
    const data=owner.userData;
    door=data.door?.clone();
    if(id==='vhBondStore'){
     const w=data.footprint.w,d=data.footprint.d;
     door31(owner,-w*.30,d*.51+.27);
     door=owner.localToWorld(V3(-w*.30,0,d*.51+1.49));
    }
   }
  }
  if(!door)continue;
  createInteraction('interiorDoor',door.x,door.z,'Enter '+INTERIORS[id].name);
  const o=interactables.at(-1);o.interior=id;o.doorOwner39=owner;
  configureBuildingPortal48(o);portals.push(o);
 }
}
function reservedHomeFrontage(key,x,z,pad=0){
 const site=HOME_FRONTAGES140[key];
 return !!site&&onHomeLanding140(site,x,z,pad);
}
function layTownPaving(key){
 const map=environment102.maps.get(townPaving[key])??textures.cobble,plan=JRPG_LAYOUTS46[key];
 if(!map||!plan)return;
 const materials=new Set(),courts=plan.courts,tiles=new Set(world.userData.terrainChunks??[]);
 const sharedGround=new Set([...tiles].map(o=>o.material));
 // Bridge approaches and the traversal ribbons over a town road share the
 // terrain material but have separate geometry. Give both sides of their seams
 // the identical world-space paving field.
 world.traverse(o=>{if(o.isMesh&&sharedGround.has(o.material)&&o.userData.terrain)tiles.add(o);});
 for(const tile of tiles){
  const m=tile.material;
  for(const g of new Set([tile.geometry,tile.userData.fullGeometry,tile.userData.simpleGeometry,tile.userData.farGeometry].filter(Boolean))){
   if(g.getAttribute('settledGround'))continue;
   const p=g.attributes.position,weights=new Float32Array(p.count);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),road=roadInfo(x,z);
    let w=1-smooth(1.45,4.2,road.d);
    for(const [cx,cz,r] of courts)w=Math.max(w,1-smooth(r*.76,r*1.08,Math.hypot(x-cx,z-cz)));
    weights[i]=w;
   }
   g.setAttribute('settledGround',new THREE.Float32BufferAttribute(weights,1));
  }
  if(materials.has(m)||m.userData.districtPaving)continue;
  materials.add(m);m.userData.districtPaving=true;
  const before=m.onBeforeCompile,program=m.customProgramCacheKey();
  m.onBeforeCompile=function(shader,...rest){
   before.call(this,shader,...rest);
   shader.uniforms.districtSetts={value:map};
   shader.uniforms.courtFlags={value:settlementSurfaces.get('laidFlags')??map};
   shader.uniforms.districtDay=celestial31.day;
   const path=shader.vertexShader.includes('attribute float pathMix')?'max(settledGround,pathMix)':'settledGround';
   shader.vertexShader='attribute float settledGround;varying float pavingCoverage;varying vec3 pavingPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\npavingCoverage=${path};pavingPosition=(modelMatrix*vec4(position,1.)).xyz;`);
   const quay=key==='harbor'?'strength=max(strength,smoothstep(58.,66.,P.y)*(1.-smoothstep(82.8,85.2,P.y))*smoothstep(250.,263.,P.x)*(1.-smoothstep(376.,391.,P.x)));':'';
   shader.fragmentShader='uniform sampler2D districtSetts,courtFlags;uniform float districtDay;varying float pavingCoverage;varying vec3 pavingPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 P=pavingPosition.xz;float strength=pavingCoverage;${quay}
    vec2 st=mat2(.985,.174,-.174,.985)*P*.19;
    vec3 setts=texture2D(districtSetts,st).rgb;
    float luminance=dot(setts,vec3(.2126,.7152,.0722));
    vec3 stoneAlbedo=mix(vec3(luminance),setts,.22)*vec3(.81,.87,.94);
    float softness=.035*sin(2.31*P.x+P.y)*sin(2.73*P.y);
    float grain=sin(P.x*.37+P.y*.24)+.49*sin(P.y*.93-P.x*.31);
    float laid=smoothstep(.09,.93,strength+softness+.07*grain);
    vec3 flags=texture2D(courtFlags,P*.135+vec2(.16,.35)).rgb;
    float districtWear=smoothstep(.34,.89,strength)*(.44+.12*sin(P.x*.081+P.y*.052));
    vec3 weathered=mix(stoneAlbedo,mix(vec3(dot(flags,vec3(.2126,.7152,.0722))),flags,.32)*.75,districtWear)*(.87+.045*grain);
    ${key==='highmere'?`float parkLight=dot(diffuseColor.rgb,vec3(.21,.72,.07));
    vec3 parkTurf=mix(vec3(.055,.091,.042),vec3(.165,.213,.104),clamp(.38+.20*grain+parkLight*.62,0.,1.));
    float pitch=abs(normalize(cross(dFdx(pavingPosition),dFdy(pavingPosition))).y);
    vec3 planted=mix(mix(flags,vec3(dot(flags,vec3(.21,.72,.07))),.62)*.72,parkTurf,smoothstep(.30,.74,pitch));
    diffuseColor.rgb=mix(diffuseColor.rgb,planted,.89);
    `:''}
    diffuseColor.rgb=mix(diffuseColor.rgb,weathered,laid);
   `).replace('#include <opaque_fragment>',`outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.78,.86,.96),laid*.20*districtDay);\n#include <opaque_fragment>`);
  };m.customProgramCacheKey=()=>program+'-district-paving-'+key;m.needsUpdate=true;
 }
}
const bridgeBeforeWardPlan=makeBridge;
makeBridge=function(...args){
 if(activeScene?.kind==='poi'&&activeScene.key==='highmere')return;
 return bridgeBeforeWardPlan(...args);
};
const buildBeforeDistrictPaint=buildWorld;
function harborHeadlands(){
 const group=landmarkGroup(world),rand=seeded(37421);
 for(const [xc,span] of [[263.2,9.4],[370.7,10.7]]){
  for(let row=0;row<4;row++)for(let j=0;j<11;j++){
   const x=xc+((j+.65*rand())/10.5-.5)*2*span;
   const {end}=harborForeshore15(x),z=end-3.8-row*2.4+(rand()-.5)*1.75;
   const y=harborEarth15(x,z),height=.49+rand()*.84;
   if(y< -1.19)continue;
   const rock=chamberRock(group,x,y-.13,z,.86+rand()*.91,height*.82,1.04+rand()*.83,y<.46?'rockSlate':j%3?'rockGranite':'rockMoss',rand()*Math.PI);
   rock.rotation.y+=.46;
   if(j%2===1)chamberRock(group,x+.52,y+.02,z-.42,.76,.29,.94,'rockSlate',.76+j*.16);
   if(y>.91&&row>0&&j%3===1)gardenFern(group,x-.43,y+height*.51,z-.24,.92+rand()*.49,rand()*TAU);
  }
 }
 // Follow the actual wet/dry line around the bends beyond the sea walls.
 for(const range of [[237,255],[379,414]]){
  for(let x=range[0];x<range[1];x+=2.2+rand()*2.6){
   let z=64;while(z<104&&harborEarth15(x,z)>.28)z+=.37;
   const y=harborEarth15(x,z);
   chamberRock(group,x,y-.16,z,1.23+rand()*.57,.44+rand()*.43,.90+rand()*.74,'rockGranite',.65+rand());
   const back=z-3.6-rand()*3.7;
   if(rand()>.48)gardenCanopy(group,x,harborEarth15(x,back),back,3.15+1.66*rand(),Math.round(x*81));
   else gardenFern(group,x,harborEarth15(x,back),back,1.21+rand()*.3,rand()*TAU);
  }
 }
 for(let j=0;j<20;j++){
  const a=j*2.4,r=Math.sqrt((j+.4)/20),x=329.8+4.84*r*Math.cos(a),z=120+2.34*r*Math.sin(a);
  const y=harborEarth15(x,z);
  if(y<-.9)continue;
  chamberRock(group,x,y-.15,z,.77+rand()*.68,.36+rand()*.60,.77+rand()*.57,y>.24?'rockGranite':'rockSlate',.6+rand()*.53);
 }
 mergeGroup(group);
}
function buildHarborCliff(){
 const g=landmarkGroup(world),rng=seeded(42774),f=districtStairPlans.harbor[0];
 const a=258,b=383,pitch=1,rows=6;
 // Coherent ledges follow one continuous rock face. Both ends gradually
 // die back into the hillside. The opening through the face is the stair.
 const ranges=[[a,314.2],[322.8,b]];
 for(const [lo,hi] of ranges){
  const n=Math.ceil((hi-lo)/pitch),v=[],uv=[],idx=[];
  for(let i=0;i<=n;i++){
   const x=mix(lo,hi,i/n),edge=harborCliffLip(x),bottom=harborEarth15(x,edge+2.1)-.15,top=harborEarth15(x,edge-1.37);
   for(let j=0;j<rows;j++){
    const t=j/(rows-1),z=edge+mix(1.32,-.54,t)+(.15*Math.sin(x*.61+j*.74)+.09*Math.cos(x*1.65-j*1.10))*Math.sin(t*Math.PI);
    v.push(x,mix(bottom,top,t),z);uv.push((x-lo)*.26,t*(top-bottom)*.28);
    if(j&&i){const q=i*rows+j;idx.push(q-rows-1,q-1,q,q-rows-1,q,q-rows);}
   }
  }
  const rock=new THREE.BufferGeometry();rock.setAttribute('position',new THREE.Float32BufferAttribute(v,3));rock.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));rock.setIndex(idx);rock.computeVertexNormals();
  const section=mesh(rock,craftSurface('cliffFace','#adb8b3'),0,0,0,g);section.name='Exposed quay bluff';
  for(let x=lo+.76;x<hi-.46;x+=1.52){
   const edge=harborCliffLip(x),y=harborEarth15(x,edge-1.33),base=harborEarth15(x,edge+2),h=y-base;
   if(h<.86)continue;
   const yaw=-Math.atan((harborCliffLip(x+.64)-harborCliffLip(x-.64))/1.28),stone=landmarkGroup(g,x,y,edge-.59,yaw);
   dressedBlock(stone,0,.22,0,1.58,.50,.58,'cutLimestone','#c7c9b9',2.26);
   dressedBlock(stone,0,.51,0,1.60,.15,.74,'laidFlags','#d0cebb',1.62);
   obstacle(x,edge-.59,1.51,.63,'harbor cliff parapet');
   if(h>3.5&&Math.sin(x*.25)+.71*Math.cos(x*.53)>.48){
    // Sea thrift and clinging ivy grow from joints just under the coping.
    const n=3+Math.floor(rng()*4);
    for(let j=0;j<n;j++){
     const xx=x+.29*Math.sin(j*.71),yy=y-.38-j*.42;
     const zz=edge+mix(1.32,-.54,clamp((yy-base)/h,0,1))+.15;
     if(j)beam(V3(xx,yy+.42,zz-.06),V3(xx+.07,yy,zz),.027,'bark','#7a7962',g);
     for(const side of [-1,1]){
      const spray=landmarkPiece(g,branchSpray66(12+j%4),'leafSpray',j%2?'#889b70':'#a0aa7a',xx+side*.15,yy,zz,.34,.36,.13);
      spray.rotation.z=side*(.31+j*.09);
     }
    }
   }
   if(rng()<.49&&h>3.5){
    const y1=y-1.62-rng()*2.54;
    const skin=edge+mix(1.32,-.54,clamp((y1-base)/h,0,1));
    const ledge=chamberRock(g,x,y1,skin-.11,1.08+rng()*.49,.31+rng()*.42,.56,'rockSlate',x*.68);
    if(rng()<.61)gardenFern(g,x,y1+ledge.scale.y*.77,skin+.11,.64+rng()*.34,x*.43);
   }
  }
 }
 mergeGroup(g);world.userData.harborCliff={rise:f[5],ranges,stair:[f[0],f[1],f[2],f[3]]};
}
function buildDistrictStairs(key){
 const flights=districtStairPlans[key];
 if(!flights||world.userData.districtFlights)return;
 const stone=key==='highmere'?'#d6d6ca':key==='harbor'?'#b9bdb7':'#abae9e';
 const built=world.userData.districtFlights=[],sample=terrainSampler64().sample;
 for(const [x,z,tx,tz,w] of flights){
  const dx=tx-x,dz=tz-z,len=Math.hypot(dx,dz),fx=dx/len,fz=dz/len,nx=fz,nz=-fx;
  const g=landmarkGroup(world,x,0,z,Math.atan2(fx,fz)),count=Math.ceil(len/.38),pitch=len/count,levels=[];
  const levelAt=(side,t)=>{const wx=x+fx*t+nx*side,wz=z+fz*t+nz*side;return Math.max(sample(wx,wz),groundAt(wx,wz));};
  for(let j=0;j<count;j++){
   const t=(j+.5)*pitch;
   levels.push(Math.max(levelAt(0,t),levelAt(-w*.48,t),levelAt(w*.48,t))+.075);
  }
  // Bridge abrupt changes between terrain triangles with a run of capped
  // risers. The player uses the same elevations as the visible stone.
  const riseLimit=.205;
  for(let i=count-2;i>=0;i--)levels[i]=Math.max(levels[i],levels[i+1]-riseLimit);
  for(let i=1;i<count;i++)levels[i]=Math.max(levels[i],levels[i-1]-riseLimit);
  for(let j=0;j<count;j++){
   const t=(j+.5)*pitch,top=levels[j];
   const bottom=Math.min(levelAt(-w*.5,t),levelAt(0,t-pitch*.57),levelAt(w*.5,t))-.26;
   dressedBlock(g,0,(top+bottom)/2,t,w,top-bottom,pitch+.012,'laidFlags',stone,2.8);
  }
  const cave=key==='fern'&&x>110,port=key==='harbor';
  if(cave||port){
   for(let j=0;j<count;j++){
    const t=j*pitch+.055,top=levels[j],edge=dressedBlock(g,0,top+.012,t,w+.055,.051,.111,'cutLimestone',j%4?'#cfd0bf':'#c2c0ae',1.49);
    edge.receiveShadow=true;
   }
   for(const sign of [-1,1]){
    const lateral=sign*(w*.5+.31);
    const countPosts=cave?5:7;
    for(let j=0;j<countPosts;j++){
     const t=.26+(len-.52)*j/(countPosts-1),index=Math.min(count-1,Math.floor(t/pitch)),y=levels[index];
     if(cave){
      dressedBlock(g,lateral,y+.53,t,.17,1.06,.19,'agedOak','#998566',1.72);
      dressedBlock(g,lateral,y+.13,t,.33,.29,.35,'laidFlags','#c0ba9d',1.32);
     }else{
      dressedBlock(g,lateral,y+.41,t,.57,.82,.60,'cutLimestone','#c0c4b7',1.84);
      dressedBlock(g,lateral,y+.86,t,.69,.12,.72,'laidFlags','#d4d3c1',1.67);
     }
     obstacle(x+fx*t+nx*lateral,z+fz*t+nz*lateral,cave?.22:.57,cave?.22:.60,'stair side post');
     if(j<countPosts-1){
      const tt=.26+(len-.52)*(j+1)/(countPosts-1),up=levels[Math.min(count-1,Math.floor(tt/pitch))];
      for(const h of (cave?[.56,.94]:[.73]))beam(V3(lateral,y+h,t),V3(lateral,up+h,tt),cave?.064:.105,cave?'wood':'wall',cave?'#ad9879':'#c9ccbc',g);
     }
    }
   }
  }
  // Old fitted lanes can be lower than their terrain triangles. Extend the
  // masonry to meet that lane at foot level, including the downhill end.
  const aprons=[];
  if(key==='fern'||key==='highmere')for(const far of [false,true]){
   const edge=far?len:0,dir=far?1:-1,inner=far?levels[count-1]:levels[0];
   const sampleWalk=t=>streetHeightBeforeFlights(x+fx*t,z+fz*t);
   const gap=Math.abs(sampleWalk(edge+dir*.08)-inner);
   if(gap<.18)continue;
   const num=Math.max(5,Math.ceil(gap/.105)),length=num*.34,start=far?edge:edge-length;
   const caps=[];
   for(let j=0;j<num;j++){
    const t=start+(j+.5)*.34,depth=clamp(Math.abs(t-edge)/length,0,1);
    const native=sampleWalk(t),y=mix(inner,native+.018,depth);
    const bottom=Math.min(native,y)-.21;
    dressedBlock(g,0,(bottom+y)*.5,t,w,y-bottom,.352,'laidFlags',stone,2.35);
    dressedBlock(g,0,y+.008,t-.12,w+.036,.029,.077,'cutLimestone','#c8c9b6',1.43);
    caps.push(y+.018);
   }
   aprons.push({start,len:length,pitch:.34,levels:caps});
  }
  built.push({x,z,fx,fz,nx,nz,w,len,pitch,levels,aprons});
  for(const sign of [-1,1]){
   const side=sign*(w*.5+.31);
   // Only short pieces at either end flank the stair. Intermediate lanes
   // join the open flight laterally and keep their full walking width.
   for(const j of [0,1,2,count-3,count-2,count-1]){
    const t=(j+.5)*pitch,y=levels[j],wx=x+t*fx+side*nx,wz=z+t*fz+side*nz;
    if(reservedHomeFrontage(key,wx,wz,.85)||!staticFree(wx,wz,.45)||interactables.some(o=>Math.hypot(wx-o.x,wz-o.z)<2.7))continue;
    dressedBlock(g,side,y+.23,t,.58,.68,pitch+.018,'ashlar',stone,2.03);
    dressedBlock(g,side,y+.61,t,.71,.12,pitch+.06,'laidFlags','#c7c6b7',1.84);
    obstacle(wx,wz,.58*Math.abs(nx)+pitch*Math.abs(fx),.58*Math.abs(nz)+pitch*Math.abs(fz),'stair curb');
   }
   // On the high side the curb turns outwards into a battered retaining
   // wall. Stop a wing whenever it reaches an existing lane or building.
   const t=len*.344;
   for(let j=0;j<11;j++){
    const offset=sign*(w*.5+.98+j*1.04),wx=x+t*fx+offset*nx,wz=z+t*fz+offset*nz;
    if(reservedHomeFrontage(key,wx,wz,.95)||!staticFree(wx,wz,.46)||interactables.some(o=>Math.hypot(wx-o.x,wz-o.z)<3.25))continue;
    const foot=levelAt(offset,len*.29)-.28,cap=levelAt(offset,len*.46)+.14;
    if(cap<=foot+.29)continue;
    dressedBlock(g,offset,(cap+foot)*.5,t,1.05,cap-foot,.66,'ashlar',stone,2.45);
    dressedBlock(g,offset,cap+.05,t,1.08,.13,.80,'laidFlags','#c7c5b4',1.86);
    if(j%4===2)gardenFern(g,offset,levelAt(offset,len*.49),len*.49,.72,j);
    obstacle(wx,wz,1.03*Math.abs(nx)+.65*Math.abs(fx),1.03*Math.abs(nz)+.65*Math.abs(fz),'terrace face');
   }
  }
  mergeGroup(g);
 }
}
const streetHeightBeforeFlights=heightAt;
heightAt=function(x,z,...rest){
 const ground=streetHeightBeforeFlights(x,z,...rest);
 if(activeScene?.kind!=='poi')return ground;
 for(const f of world?.userData.districtFlights??[]){
  const dx=x-f.x,dz=z-f.z,t=dx*f.fx+dz*f.fz;
  if(Math.abs(dx*f.nx+dz*f.nz)>f.w*.5)continue;
  if(t>=0&&t<f.len)return Math.max(ground,f.levels[Math.floor(t/f.pitch)]);
  for(const end of f.aprons){
   const dist=t-end.start;
   if(dist>=0&&dist<end.len)return Math.max(ground,end.levels[Math.min(end.levels.length-1,Math.floor(dist/end.pitch))]);
  }
 }
 return ground;
};
function vergeStandard(group,x,y,z,side){
 const post=landmarkGroup(group,x,y,z);
 landmarkDrum(post,0,0,0,.27,.20,.39,'rock','#85897d',8);
 landmarkDrum(post,0,.36,0,.095,.066,3.61,'metal','#556267',8);
 const arm=side*.70;
 beam(V3(0,3.82,0),V3(arm,3.82,0),.061,'metal','#56636b',post);
 beam(V3(0,3.26,0),V3(arm*.90,3.81,0),.040,'metal','#56636b',post);
 landmarkDrum(post,0,3.96,0,.10,.008,.31,'bronze','#bda576',8);
 pennon(post,arm*.58,2.70,.09,.72,1.86,'#254c82');
}
function lowerWardGate(){
 const cx=-85.6,cz=-62.3,base=groundAt(cx,cz),g=landmarkGroup(world,cx,base,cz);
 const half=3.97,spring=3.15,rise=2.26,top=6.46;
 const opening=new THREE.Shape();opening.moveTo(-half,spring);
 opening.absellipse(0,spring,half,rise,Math.PI,0,true,0);opening.lineTo(half,top);opening.lineTo(-half,top);opening.closePath();
 const spandrel=new THREE.ExtrudeGeometry(opening,{depth:1.93,bevelEnabled:false,curveSegments:28});
 mesh(spandrel,craftSurface('ashlar','#d2d5c9'),0,0,-.96,g);
 for(let j=0;j<19;j++){
  const a=(j+.5)*Math.PI/19,b=dressedBlock(g,half*Math.cos(a),spring+rise*Math.sin(a),1.02,.61,.43,.29,'laidFlags','#dddccc',1.63);
  b.rotation.z=Math.atan2(rise*Math.cos(a),-half*Math.sin(a));
 }
 for(const s of [-1,1]){
  const x=s*5.37,y=groundAt(cx+x,cz)-base;
  dressedBlock(g,x,y+3.64,0,2.94,7.28,3.28,'ashlar','#c8ccbd',3.07);
  dressedBlock(g,x,y+.38,0,3.25,.76,3.59,'laidFlags','#b9bcae',2.70);
  dressedBlock(g,x,y+6.92,0,3.36,.43,3.62,'ashlar','#d9d9c9',2.19);
  for(let j=-1;j<=1;j++)for(const end of [-1,1])dressedBlock(g,x+j*1.07,y+7.57,end*1.46,.62,.69,.43,'laidFlags','#d7d7ca',1.58);
  const foot=Math.min(terrainSampler64().sample(cx+x,cz+1.57),groundAt(cx+x,cz+1.57),groundAt(cx+x,cz-1.57),base+y)-.44;
  const depth=base+y-foot;dressedBlock(g,x,y-depth*.5,0,3.21,depth+.10,3.51,'cutLimestone','#babfb2',2.5);
  courtWindow(g,x,y+5.43,1.67,.53,.84);
  for(const end of [-1,1]){const face=landmarkGroup(g,x,y,end*1.77,end<0?Math.PI:0);pennon(face,0,3.63,.16,1.59,3.38,'#244e88');}
  const sconce=landmarkGroup(g,x-s*1.13,y+3.67,1.76);landmarkLamp(sconce,0,0,.12);
  obstacle(cx+x,cz,2.97,3.32,'ward gate tower');
 }
 dressedBlock(g,0,top+.04,0,8.05,.21,2.19,'ashlar','#d7d6c6',2.1);
 for(let j=-3;j<=3;j++)dressedBlock(g,j*1.10,top+.42,.73,.60,.67,.46,'ashlar','#d0d1c1',1.70);
 mergeGroup(g);g.userData.landmark='Highmere gate';world.userData.buildings.push(g);
}
function buildHighmereWards(){
 const group=landmarkGroup(world),built=[];
 const planted=seeded(56519),cut='#dbe0d1',cap='#e9e9da';
 const sample=terrainSampler64().sample;
 for(const terrace of highmereTerraces){
  const f=districtStairPlans.highmere[terrace.flight];
  let count=0;
  for(let x=-143.5;x< -20.8;x+=1.76){
   const z=cityTerraceEdge(terrace,x),along=stairSection(x,z,f);
   if(along.across<f[4]*.50+1.7||Math.min(Math.abs(x+135),Math.abs(x+31))<5.1||reservedHomeFrontage('highmere',x,z,1.02))continue;
   if((world.userData.buildings??[]).some(b=>{
    const fp=b.userData.footprint;if(!fp)return false;
    const v=b.worldToLocal(V3(x,b.position.y,z));return Math.abs(v.x)<fp.w*.50+.72&&Math.abs(v.z)<fp.d*.50+1.25;
   }))continue;
   if(interactables.some(o=>Math.hypot(o.x-x,o.z-z)<3.08))continue;
   const slope=(cityTerraceEdge(terrace,x+.88)-cityTerraceEdge(terrace,x-.88))/1.76;
   const yaw=-Math.atan(slope),length=1.76*Math.hypot(1,slope);
   const y=groundAt(x,z-1.64),foot=Math.min(groundAt(x,z+2.09),sample(x,z+2.09))-.21;
   if(y-foot<1.01)continue;
   const h=y-foot,g=landmarkGroup(group,x,y,z+.86,yaw);
   dressedBlock(g,0,-h*.5,-.35,length+.035,h+.04,1.26,'cutLimestone',cut,3.05);
   dressedBlock(g,0,-.19,.14,length+.06,.35,.63,'laidFlags',cap,2.76);
   dressedBlock(g,0,.13,-.04,length+.03,.31,.65,'cutLimestone','#d0d4c6',2.05);
   if(count%3===0){
    dressedBlock(g,0,-h*.48,.28,.54,h+.23,.71,'cutLimestone','#c9cec1',2.36);
    dressedBlock(g,0,.56,0,.61,1.12,.74,'cutLimestone',cut,2.14);
    dressedBlock(g,0,1.15,0,.82,.16,.91,'laidFlags',cap,1.66);
   }else for(const u of [-.52,.38])dressedBlock(g,u,.59,0,.13,.65,.23,'cutLimestone',cap,1.4);
   dressedBlock(g,0,.96,0,length+.04,.17,.36,'laidFlags',cap,2.02);
   obstacle(x,z+.77,length*Math.cos(yaw)+.55*Math.abs(Math.sin(yaw)),.64+length*Math.abs(Math.sin(yaw)),'ward parapet');
   if(count%9===4&&h>2.2){
    const xx=x,zz=z-2.42;
    // Roots sit in the retained ground, behind the balustrade.
    if(!reservedHomeFrontage('highmere',xx,zz,1.04)&&staticFree(xx,zz,.58)){
     gardenCanopy(group,xx,groundAt(xx,zz),zz,3.63+planted()*1.12,Math.round(xx*63-zz*27));
     obstacle(xx,zz,.42,.42,'terrace garden tree');
    }
   }
   if(count%15===2&&h>1.65)vergeStandard(g,0,1.24,.03,(count%2?1:-1));
   if(count%4!==0){
    const yy=groundAt(x,z-1.38)-y,bed=landmarkGroup(g,0,yy,-2.23);
    for(let j=0;j<3;j++){const xx=(j-1)*.61;
     gardenFern(bed,xx,.02,-.07,.76+.27*planted(),planted()*6);
     for(let n=0;n<3;n++)landmarkBoulder(bed,xx+(planted()-.5)*.39,.43+planted()*.33,(planted()-.5)*.38,.085,.082,.082,'cloth',n===1?'#d6b4c4':'#e9dfae',planted()*3);
    }
   }
   // A low yew hedge follows the balustrade, with spaces at the stair landings.
   if(count%5!==0&&y-foot>2){
    const hedge=landmarkGroup(g,0,0,-1.14);
    for(const u of [-.51,.36]){
     const yy=groundAt(x+u,z-1.13)-y;
     const foliage=landmarkPiece(hedge,branchSpray66(12+count%4),'leafSpray',count%3?'#829563':'#929e70',u,yy+.56,0,.89,.67,.70);
     foliage.rotation.y=planted()*6;
     if(count%3!==1)for(let j=0;j<6;j++)landmarkBoulder(hedge,u+.25*Math.cos(j*2.4),yy+.56+.15*Math.sin(j*1.6),.44+.10*Math.sin(j*2.4),.098,.090,.102,'cloth',j%3?'#d6c2bc':'#e6debd',j);
    }
   }
   count++;
  }
  built.push({rise:terrace.rise,sections:count});
 }
 mergeGroup(group);world.userData.wardTerraces=built;
}


function buildGardenTerraces(key){
 if(key==='highmere')return buildHighmereWards();
 const terrain=terrainSampler64().sample,wall=landmarkGroup(world),rng=seeded(6182+key.length);
 const stone=key==='harbor'?'#b8b8a9':'#a2a28a';
 for(const s of townGardenShelves[key]??[]){
  const count=Math.ceil((s[1]-s[0])/1.42),spacing=(s[1]-s[0])/count;
  for(let i=1;i<count-1;i++){
   const x=s[0]+(i+.5)*spacing,z=gardenShelfLip(s,x);
   if(reservedHomeFrontage(key,x,z,1.03)||interactables.some(o=>Math.hypot(x-o.x,z-o.z)<3.65))continue;
   if(!staticFree(x,z,.49)||waterGround(x,z))continue;
   const top=Math.max(groundAt(x,z-1.12),terrain(x,z-1.12)),foot=Math.min(groundAt(x,z+1.03),terrain(x,z+.49))-.15;
   if(top<foot+.47)continue;
   const yaw=-Math.atan2(gardenShelfLip(s,x+spacing*.5)-gardenShelfLip(s,x-spacing*.5),spacing);
   const section=landmarkGroup(wall,x,0,z,yaw),w=spacing/Math.cos(yaw);
   dressedBlock(section,0,(top+foot)*.5,0,w+.02,top-foot,.63,'ashlar',stone,2.11);
   dressedBlock(section,0,top+.07,0,w+.055,.18,.81,'laidFlags','#bebda9',2.20);
   obstacle(x,z,w*Math.abs(Math.cos(yaw))+.63*Math.abs(Math.sin(yaw)),.63*Math.abs(Math.cos(yaw))+w*Math.abs(Math.sin(yaw)),'garden retaining wall');
   const bz=z-1.53,soil=Math.max(terrain(x,bz),groundAt(x,bz));
   if(i%2&&roadDistance(x,bz)>2.35&&staticFree(x,bz,.74)){
    gardenFern(wall,x,soil,bz,.91+rng()*.62,rng()*TAU);
    if(key==='highmere'&&i%4===1&&roadDistance(x,bz)>3.7&&staticFree(x,bz,1.06)){
     const leaves=landmarkGroup(wall,x,soil,bz,rng()*TAU);
     const height=1.84+.38*rng();
     for(let j=0;j<4;j++){
      const a=j*2.39,r=.44+j*.05,u=r*Math.cos(a),v=r*Math.sin(a),h=height-.24*(j%3);
      hallTimber(leaves,[V3(0,.1,0),V3(.11,.68,0),V3(u,h-.20,v)],.065);
      const spray=landmarkPiece(leaves,branchSpray66(15),'leafSpray',j%2?'#9aa97c':'#82966b',u,h,v,1.42,1.12,1.32);
      spray.rotation.y=a;
     }
    }
    if(i%4===1){for(let j=0;j<4;j++)landmarkBoulder(wall,x+.26*Math.cos(j*2),soil+.50+rng()*.17,bz+.32*Math.sin(j*2),.10,.13,.095,'cloth',key==='fern'?'#b6a1b9':'#d5c6a2',j);}
   }
  }
 }
 mergeGroup(wall);
}
function buildValleyStream(key){
 const q=valleyWatercourses[key];if(!q)return;
 const pos=[],tex=[],idx=[],span=q.x1-q.x0,rows=Math.ceil(span/.57);
 for(let i=0;i<=rows;i++){
  const x=q.x0+span*i/rows,z=q.centre(x),w=streamWidth(q,x),y=streamLevel(q,x);
  for(const s of [-1,1]){if(q.alongZ)pos.push(z+s*w,y,x);else pos.push(x,y,z+s*w);tex.push(s*.5+.5,x);}
  if(i){const b=i*2;if(q.alongZ)idx.push(b-2,b,b-1,b,b+1,b-1);else idx.push(b-2,b-1,b,b,b-1,b+1);}
 }
 if(key==='highmere')for(const row of springBend.slice(1)){
  const b=pos.length/3;
  for(const s of [-1,1]){
   pos.push(row.center.x+s*row.normal.x*row.width,row.center.y,row.center.z+s*row.normal.z*row.width);
   tex.push(s*.5+.5,q.x1+row.distance);
  }
  idx.push(b-2,b-1,b,b,b-1,b+1);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));geo.setIndex(idx);geo.computeVertexNormals();
 const sheet=new THREE.MeshStandardMaterial({color:'#547a74',roughness:.68,metalness:.012,side:THREE.DoubleSide});
 sheet.userData.preserveSurfaceShader=true;sheet.userData.keepSolidForPlayerReveal=true;sheet.customProgramCacheKey=()=>'moving-valley-river';
 sheet.onBeforeCompile=shader=>{
  shader.uniforms.streamTime=windUniforms.time;
  shader.uniforms.downstreamSign={value:q.slope<0?1:-1};
  shader.uniforms.streamPaint={value:valenneArt.river??textures.riverSurface18??textures.waterAlbedo};
  shader.vertexShader='varying vec2 streamST;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nstreamST=uv;');
  shader.fragmentShader=`varying vec2 streamST;uniform float streamTime,downstreamSign;uniform sampler2D streamPaint;
   float brookHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float brookPacket(vec2 p){
    vec2 cell=floor(p),local=fract(p);float slope=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     vec2 k=vec2(float(i),float(j)),id=cell+k;
     vec2 r=vec2(brookHash(id),brookHash(id+17.1)),d=local-k-(.20+.60*r);
     float weight=max(0.,1.-dot(d*d,vec2(1.72,3.1)));
     slope+=weight*weight*cos(d.x*(13.+8.*r.x)+d.y*(r.y-.5)*8.+5.*r.y);
    }return slope;
   }\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float u=streamST.x,v=streamST.y,bank=pow(abs(2.*u-1.),2.1);
   float t=streamTime*.46;vec2 st=vec2(v*downstreamSign,(u-.5)*5.8);
   vec2 adv=st-vec2(t,0.),warp=vec2(sin(st.x*.16+u*3.1),sin(st.x*.28-u*1.9));
   vec3 ink=texture2D(streamPaint,adv*vec2(.051,.099)+.093*warp).rgb;
   float luma=dot(ink,vec3(.21,.72,.07)),wave=brookPacket(adv*vec2(.55,.71)+.12*warp);
   vec3 channel=mix(vec3(.012,.065,.085),vec3(.048,.102,.084),bank);
   float sparkle=smoothstep(.53,.93,wave)*(.47+.53*smoothstep(.012,.12,luma));
   diffuseColor.rgb=channel*(.78+.27*wave+.49*clamp(luma*4.,0.,1.))+vec3(.062,.103,.108)*sparkle;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 waterN=normalize(mat3(viewMatrix)*vec3(.027*wave,1.,.031*sin(st.y*3.19+adv.x*.53)));normal=normalize(mix(normal,waterN,.64));`);


 };
 const waterMesh=mesh(geo,sheet,0,0,0,world);waterMesh.name='Valley stream';waterMesh.castShadow=false;
 const cx=q.alongZ?q.centre(q.x):q.x,cz=q.alongZ?q.x:q.centre(q.x),group=landmarkGroup(world,cx,0,cz);
 const rng=seeded(key==='fern'?489:106);
 for(let i=0;i<rows;i+=2){
  const t=q.x0+(i+rng()*.60)*span/rows,side=rng()<.5?-1:1;
  const bank=q.centre(t)+side*(streamWidth(q,t)+rng()*.72),x=q.alongZ?bank:t,z=q.alongZ?t:bank;
  const y=groundAt(x,z);landmarkBoulder(group,x-cx,y-.07,z-cz,.32+rng()*.53,.20+rng()*.30,.31+rng()*.44,'rock',i%3?'#939987':'#adb09a',rng()*5);
  if(i%6===0){
   const inner=q.centre(t)+side*(streamWidth(q,t)-.37-rng()*.51);
   const u=q.alongZ?inner:t,v=q.alongZ?t:inner;
   landmarkBoulder(group,u-cx,streamLevel(q,t)-.14,v-cz,.38+rng()*.43,.22+rng()*.19,.43+rng()*.34,'rock',i%3?'#a3a58f':'#939a88',rng()*5);
  }
  if(i%6===0)gardenFern(group,x-cx,y+.06,z-cz,.69+rng()*.39,rng()*TAU);
 }
 // Stratified ledges and small ferns grow from the orchard side of the bend.
 if(key==='alder')for(let u=135;u<190;u+=2.25+rng()*2.1){
  const v=q.centre(u)-streamWidth(q,u)-1.15,top=groundAt(u,v);
  chamberRock(group,u-cx,top-.31,v-cz,1.04+rng()*.66,.44+rng()*.44,.65+rng()*.45,'rockGranite',rng()*5);
  if(u>142&&rng()>.28)gardenFern(group,u-cx,top+.27,v-cz-.28,.59+rng()*.53,rng()*TAU);
 }
 mergeGroup(group);
}
const waterBeforeValleyStreams=waterGround;
waterGround=function(x,z,...args){
 if(activeScene?.kind==='poi'&&activeScene.key==='highmere'){
  const bend=springChannelAt(x,z);if((bend&&bend.margin<-.13)||springBankDistance(x,z)<-.12)return true;
  if(Math.abs(x-riverX(z))<17)return false;
 }
 const q=activeScene?.kind==='poi'&&valleyWatercourses[activeScene.key];
 if(q&&streamDistance(q,x,z)<-.18&&groundAt(x,z)<streamLevel(q,q.alongZ?z:x)+.05){
  return true;
 }
 return waterBeforeValleyStreams(x,z,...args);
};
// Continuous garden borders follow the verges. Doors, stair landings,
// water, working quays and the street itself win over every planting sample.
function districtBorders(key){
 const beds={
  fern:[[69,64,79,68],[78,72,91,72],[81,92,97,97],[102,89,117,97],[119,98,123,105],[130,100,138,92],[109,50,114,43],[88,48,92,41],[56,78,62,88],[59,93,79,100],[83,103,88,113],[134,84,143,99],[129,96,135,106]],
  alder:[[98,-76,108,-83],[101,-89,108,-97],[116,-112,122,-119],[136,-114,143,-107],[146,-91,153,-77],[124,-73,133,-71],[105,-66,115,-72],[113,-65,129,-63],[125,-109,137,-116],[149,-57,158,-63]],
  highmere:[[-111,-80,-101,-84],[-95,-91,-91,-106],[-81,-128,-81,-139],[-57,-136,-53,-146],[-49,-106,-43,-119],[-108,-109,-104,-122],[-66,-84,-47,-89],[-48,-71,-30,-88],[-34,-89,-26,-98],[-118,-73,-111,-78]],
  harbor:[[278,48,294,38],[313,36,324,31],[342,34,356,32],[366,53,376,49],[282,43,293,35],[320,30,345,32],[354,42,371,36]]
 };
 const group=landmarkGroup(world),rng=seeded(40541+key.length);let patches=0;
 for(const [x0,z0,x1,z1] of beds[key]){
  const len=Math.hypot(x1-x0,z1-z0),nx=(z1-z0)/len,nz=(x0-x1)/len;
  for(let along=0;along<len;along+=.70+rng()*.82){
   const offset=(rng()-.5)*2.3,x=mix(x0,x1,along/len)+nx*offset,z=mix(z0,z1,along/len)+nz*offset;
   if(waterGround(x,z)||roadDistance(x,z)<3.5||!staticFree(x,z,.95)||reservedHomeFrontage(key,x,z,1.0)||interactables.some(o=>Math.hypot(o.x-x,o.z-z)<3.2))continue;
   const y=groundAt(x,z),s=.71+rng()*.62;
   gardenFern(group,x,y,z,s,rng()*TAU);
   if(rng()<.68)gardenFern(group,x+.34,groundAt(x+.34,z-.27),z-.27,s*.71,rng()*TAU);
   if(rng()<.43){
    const sprig=landmarkGroup(group,x,y,z,rng()*TAU);
    for(let j=0;j<3;j++){const xx=Math.cos(j*2.4)*.25,zz=Math.sin(j*2.4)*.25,h=s*(.48+.33*rng());
     beam(V3(xx,.04,zz),V3(xx+.09,h,zz+.04),.016,'shrub','#708260',sprig);
     const tint=key==='fern'?'#a9a0bd':key==='highmere'?'#d2cab0':'#a6b19a';
     for(let k=0;k<4;k++)landmarkBoulder(sprig,xx+.07*Math.cos(k*2.4),h-k*.063,zz+.07*Math.sin(k*2.4),.058,.075,.052,'cloth',tint,k);
    }
   }
   patches++;
  }
 }
 if(key==='fern'||key==='alder'){
  const pockets=key==='fern'?[[76,96],[82,99],[108,97],[119,103],[124,99],[71,79],[107,64]]:[[105,-69],[113,-74],[121,-76],[144,-80],[145,-102],[108,-94]];
  for(const [px,pz] of pockets){
   for(let i=0;i<24;i++){
    const a=i*2.39996+rng(),r=Math.sqrt((i+.5)/24)*4.25,x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r*.64;
    if(key==='fern'&&nearCaveSteps(x,z,1.2)||waterGround(x,z)||roadDistance(x,z)<3.3||reservedHomeFrontage(key,x,z,1)||!staticFree(x,z,.90)||interactables.some(o=>Math.hypot(o.x-x,o.z-z)<3.1))continue;
    const y=groundAt(x,z),size=.85+.42*rng();
    if(i%3===0){
     const shrub=landmarkGroup(group,x,y,z,a);
     for(let j=0;j<3;j++){
      const u=.49*Math.cos(j*2.4),v=.49*Math.sin(j*2.4),h=.78+.18*j;
      beam(V3(0,.10,0),V3(u,h,v),.036,'bark','#766c56',shrub);
      const bough=landmarkPiece(shrub,branchSpray66(14),'leafSpray',j%2?'#94a771':'#78935f',u,h,v,size,size*.80,size*.92);bough.rotation.y=a+j;
     }
    }else{
     gardenFern(group,x,y,z,size,a);
     if(i%2===0)for(let j=0;j<3;j++){
      const u=x+.27*Math.cos(j*2.39),v=z+.28*Math.sin(j*2.39),top=y+size*(.91+.16*j);
      beam(V3(u,y+.16,v),V3(u+.035,top,v+.03),.021,'shrub','#748366',group);
      for(let k=0;k<6;k++){const q=k*2.40;landmarkBoulder(group,u+.065*Math.cos(q),top-k*.067,v+.065*Math.sin(q),.067,.081,.065,'cloth',key==='fern'?'#aa9cbf':'#c6be9a',q);}
     }
    }
    patches++;
   }
  }
 }
 // Taller crowns close the edges of the view. Keep trunks and their roots
 // on dry ground outside courts, door approaches and working piers.
 const groves={
  fern:[[51,82,9.8],[52,74,7.7],[58,96,8.4],[74,102,6.6],[82,108,5.4],[111,107,4.8],[134,105,7.1],[141,91,8.2],[138,44,10],[117,37,8.2],[97,35,8.8]],
  alder:[[101,-61,6.3],[112,-59,5.3],[124,-63,4.7],[158,-59,6.3],[166,-77,6.9],[107,-132,8],[128,-130,8.6],[153,-132,9.1]],
  highmere:[[-138,-76,10],[-130,-71,6.7],[-85,-72,5.4],[-53,-68,5.9],[-39,-74,6.8],[-23,-83,8.1],[-136,-119,8.1],[-45,-145,8.3]],
  harbor:[[274,38,7.5],[286,31,9.3],[317,24,8.5],[334,25,7.1],[361,30,8.3],[374,43,7.7]]
 };
 for(const [px,pz,h] of groves[key]){
  for(const [ox,oz] of [[0,0],[-2,1],[2,-1],[1,3],[-3,-2]]){
   const x=px+ox,z=pz+oz;
   if(reservedTownGround(x,z,1.25)||!staticFree(x,z,1.18)||reservedHomeFrontage(key,x,z,1.6)||interactables.some(o=>Math.hypot(o.x-x,o.z-z)<4.2))continue;
   const root=landmarkGroup(group,x,groundAt(x,z),z,rng()*TAU);
   landmarkTree(root,0,0,h);
   // Underplant the drip line with a low uneven skirt of ferns and saplings.
   for(let j=0;j<9;j++){const a=j*2.4,r=1.2+rng()*1.23,u=Math.sin(a)*r,v=Math.cos(a)*r;
    const p=root.localToWorld(V3(u,0,v));
    if(waterGround(p.x,p.z)||roadDistance(p.x,p.z)<3.2)continue;
    gardenFern(group,p.x,groundAt(p.x,p.z),p.z,.86+rng()*.82,a);
   }
   obstacle(x,z,h*.15,h*.15,'tree');patches++;break;
  }
 }
 rebuildColliderGrid();
 mergeGroup(group);world.userData.districtPlantings=patches;
}
// Build the distant terrain as a continuous ridge with visible stone faces.
// Its near edge sits beyond the settlement's playable boundary.
function districtRidgeline(key){
 const poses={highmere:[-76,-174,0,218,16],fern:[100,15,0,155,10],alder:[127,-151,-.14,177,11],harbor:[359,19,-.46,172,11]};
 const [x,z,yaw,width,h]=poses[key],root=landmarkGroup(world,x,0,z,yaw);
 const rng=seeded(22490+key.length);
 for(let row=0;row<2;row++){
  const count=40,vertices=[],colors=[],uv=[],indices=[];
  for(let j=0;j<=count;j++){
   const u=j/count,xx=(u-.5)*width*(row?1.47:1);
   const profile=h*(.56+.23*Math.sin(u*16+row*2.4)+.20*Math.sin(u*37)+.22*rng());
   const crest=profile+(key==='highmere'?13:4)+row*(key==='highmere'?19:8);
   for(const [v,yy,zz] of [[0,-3,3],[1,crest*.53,-5],[2,crest,-15],[3,crest*.86,-24]]){
    vertices.push(xx,yy,zz-row*32+2*Math.cos(j*.63+v));
    const color=new THREE.Color(row?(key==='highmere'?'#94aabd':'#81958c'):v===1?'#a3a69b':v===2?'#768b68':'#65816b');
    color.multiplyScalar(.92+.12*rng());colors.push(color.r,color.g,color.b);uv.push(xx/8,yy/6+v*.24);
   }
   if(j)for(let v=0;v<3;v++){const i=(j-1)*4+v;indices.push(i,i+4,i+1,i+1,i+4,i+5);}
   if(row===0&&j%2===1){
    const tree=landmarkGroup(root,xx,crest*.82,-13+1.3*Math.cos(j));
    landmarkFir(tree,0,0,4.2+rng()*3.9);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const rock=new THREE.MeshStandardMaterial({map:settlementSurfaces.get('cliffFace'),vertexColors:true,roughness:1,side:THREE.DoubleSide});
  mesh(geo,rock,0,0,0,root).castShadow=false;
 }
 mergeGroup(root);
}
function gardenCanopy(g,x,y,z,h,seed){
 const rng=seeded(seed),stem=landmarkGroup(g,x,y,z),wood=craftSurface('agedOak','#9f9682');
 const trunk=[V3(0,0,0),V3(-.12,h*.23,.03),V3(.19,h*.41,-.08),V3(-.14,h*.64,.15)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunk),8,h*.035,7,false),wood,0,0,0,stem);
 for(let i=0;i<8;i++){
  const a=i*2.399+.23*rng(),r=h*(.13+.14*rng()),xx=Math.cos(a)*r,zz=Math.sin(a)*r,yy=h*(.60+.25*rng());
  beam(trunk[2],V3(xx,yy,zz),h*.018,'bark','#8b8065',stem);
  for(let j=0;j<4;j++){
   const q=a+j*2.4,scale=h*(.19+.065*rng());
   const leaf=landmarkPiece(stem,branchSpray66(16+(i+j)%4),'leafSpray',['#82985b','#a8b878','#8da364','#b7c785'][(i+j)%4],xx+Math.cos(q)*scale*.39,yy+scale*.28*(j%2),zz+Math.sin(q)*scale*.39,scale,scale*.85,scale);
   leaf.rotation.y=q;
  }
 }
}
function plantedVerge(key){
 const beds={
  highmere:[[-108,-73,8,3],[-98,-78,5,3],[-64,-72,7,4],[-48,-77,8,4],[-43,-92,6,3],[-104,-109,6,5],[-119,-113,6,4],[-62,-141,5,4],[-80,-142,5,4],[-128,-88,7,4]],
  fern:[[64,88,6,3],[77,94,7,4],[84,100,6,3],[103,100,7,3],[116,96,5,2],[134,98,6,4],[138,83,6,3],[66,54,6,3],[109,44,4,4],[122,41,4,3],[144,64,5,6]],
  alder:[[97,-70,5,3],[118,-68,6,4],[128,-65,6,3],[135,-57.8,3.8,1.6],[158,-77,4,6],[106,-102,3,4],[129,-122,6,3],[164,-107,4,5],[98,-129,5,4]],
  harbor:[[272,44,5,4],[285,36,6,3],[313,35,4,3],[336,32,6,5],[359,39,5,4],[370,53,6,3],[362,77,3,2]]
 };
 const g=landmarkGroup(world),rng=seeded(2561+key.length);
 const clear=(x,z,r)=>!waterGround(x,z)&&staticFree(x,z,r)&&roadDistance(x,z)>2.6+r&&!reservedHomeFrontage(key,x,z,r+.40)&&!interactables.some(p=>Math.hypot(p.x-x,p.z-z)<3.2+r);
 for(const [cx,cz,rx,rz] of beds[key]){
  for(let i=0;i<31;i++){
   const a=i*2.4+rng()*.45,r=Math.sqrt((i+.5)/31),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);
   if(!clear(x,z,.45))continue;
   if(key==='fern'&&nearCaveSteps(x,z,2.4))continue;
   const y=groundAt(x,z),size=1.07+rng()*.77;
   if(i%5===0){
    const shrub=landmarkGroup(g,x,y-.04,z,a);
    for(let j=0;j<4;j++){const q=j*2.4;
     const leaf=landmarkPiece(shrub,branchSpray66(16),'leafSpray',j%2?'#95aa68':'#819a61',Math.cos(q)*size*.36,size*(.55+.19*(j%2)),Math.sin(q)*size*.36,size*1.23,size*.96,size*1.17);leaf.rotation.y=q+a;
    }
   }else if(i%3===0){
    for(let j=0;j<6;j++){
     const q=j*2.4,xx=x+size*.37*Math.cos(q),zz=z+size*.37*Math.sin(q),top=y+.45+size*.3*(1+.3*Math.sin(j));
     beam(V3(xx,y+.02,zz),V3(xx+.035,top,zz),.018,'shrub','#87985d',g);
     for(let n=0;n<4;n++)landmarkBoulder(g,xx+.052*Math.sin(n*2.4),top-.074*n,zz+.052*Math.cos(n*2.4),.083,.085,.068,'cloth',i%2?'#b7a8c5':'#dbd8bb',q);
    }
   }else gardenFern(g,x,y,z,size,a);
  }
  const rim=key==='fern'?(cx<65||cx>141||cz<49):key==='alder'?(cx<96||cx>158||cz< -121):cz<-126;
  if(rim&&key!=='harbor'&&clear(cx,cz,1.48)&&Math.hypot(cx-(key==='alder'?108:79),cz-(key==='alder'?-65:110))>8){
   const tall=key==='highmere'?5.5:key==='fern'?4.8:4.3;
   gardenCanopy(g,cx,groundAt(cx,cz),cz,tall+rng()*2.7,Math.round(1000+cx*31+cz*51));
   obstacle(cx,cz,.56,.56,'garden tree');
  }
 }
 if(key==='fern'){
  const plan=JRPG_LAYOUTS46.fern,ways=[...plan.routes,...plan.loops];
  const laneGap=(x,z)=>ways.every(line=>line.every((b,j)=>!j||segmentDistance(x,z,line[j-1],b)>2.0));
  for(const [cx,cz,rx,rz] of [[97.8,89.8,3.38,1.97],[100.3,97.6,2.91,1.52],[84.1,92.2,2.38,1.71],[128.9,97.0,2.49,1.71],[108.3,66.0,2.93,1.61]]){
   for(let j=0;j<25;j++){
    const a=j*2.399,r=Math.sqrt((j+.4)/25),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);
    if(!laneGap(x,z)||!staticFree(x,z,.34)||reservedHomeFrontage(key,x,z,.64)||nearCaveSteps(x,z,1.1))continue;
    const y=groundAt(x,z);
    landmarkBoulder(g,x,y+.035,z,.54+rng()*.22,.15+rng()*.09,.41+rng()*.23,'shrub',j%2?'#697c53':'#819363',a);
    gardenFern(g,x,y+.09,z,.73+rng()*.41,a);
    if(j%3===1)for(let n=0;n<6;n++){
     const u=x+.29*Math.sin(n*2.4),v=z+.26*Math.cos(n*2.4),h=.40+.26*rng();
     beam(V3(u,y+.10,v),V3(u+.03,y+h,v),.016,'shrub','#718454',g);
     landmarkBoulder(g,u+.03,y+h,v,.078,.092,.075,'cloth',j%2?'#d2b2c5':'#ddd5a4',n);
    }
   }
  }
 }
 mergeGroup(g);
}
function citySpring(){
 const {x,z,width:w}=wardSpring,base=streamLevel(valleyWatercourses.highmere,x)-.27;
 const g=landmarkGroup(world,x,base,z);
 // The outlet rises in the garden wall, drops over two ledges, then runs
 // through a stone-lined pool at the foot of the escarpment.
 const sourceY=groundAt(x,z)-base;
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const u=side*(w*.54+j*.72),v=.07+j*.37;
   const rock=chamberRock(g,u,sourceY+.35+.20*(j%2),v,1.16,.66+.15*(j%2),1.42,'rockMoss',j+side);
   gardenFern(g,u,rock.position.y+rock.scale.y*.74,v,.87+.13*j,j*1.8);
  }
 }
 const courses=wardSpring.courses.map(([distance,elevation])=>[distance,elevation-base]);
 const water=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{time:windUniforms.time,day:celestial31.day},
  vertexShader:'varying vec2 st;varying vec3 shelfPosition;void main(){st=uv;shelfPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 st;varying vec3 shelfPosition;uniform float time,day;void main(){
   float face=1.-abs(normalize(cross(dFdx(shelfPosition),dFdy(shelfPosition))).y);
   float veil=sin(st.x*27.+.63*sin(st.y*3.-time*2.7)+2.1*sin(st.x*9.1));
   float rib=smoothstep(.43,.97,veil)*(.40+.60*smoothstep(-.52,.86,sin(st.y*5.2-time*4.3+st.x*5.)));
   float pool=.12*smoothstep(.84,.99,sin(st.y*6.9-time*2.1+st.x*4.+.67*sin(st.x*19.)));
   vec3 water=mix(vec3(.048,.14,.166),vec3(.59,.72,.70),face*(.32+.49*rib)+pool*(1.-face));
   gl_FragColor=vec4(water*(.28+.72*day),1.);
  }`});
 for(let i=0;i<2;i++){
  const [a,h]=courses[i],[b,l]=courses[i+1],lip=a+(b-a)*.65;
  const geo=new THREE.BufferGeometry(),pts=[];
  for(const [zz,yy] of [[a,h],[lip,h-.06],[lip+.16,l+.04],[b,l]])for(const s of [-1,1])pts.push(s*w*.5,yy,zz);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,a,1,a,0,lip,1,lip,0,lip+.68,1,lip+.68,0,b+1,1,b+1],2));
  geo.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]);geo.computeVertexNormals();const sheet=mesh(geo,water,0,0,0,g);sheet.castShadow=false;
  dressedBlock(g,0,(h-.23)*.5,(a+lip)*.5,w+.20,h-.23,lip-a+.16,'cliffFace','#c5c7b5',2.45);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const zz=a+(j+.3)*(b-a)/3,xx=s*(1.65+.21*Math.sin(j*2)),yy=j<2?h:l;
   const rock=chamberRock(g,xx,yy*.55,zz,.74,yy*.55+.32,.83,'rockMoss',i+j);
   gardenFern(g,xx,yy+.11,zz,.73+.14*j,j);
  }
  obstacle(x,z+(a+b)*.5,w+1.03,b-a,'rock garden cascade');
 }
 mergeGroup(g);
}


buildWorld=function(...args){
 const result=buildBeforeDistrictPaint(...args);
 const key=activeScene?.key;
 if(key==='highmere')finishPalaceStair();
 if(townPaving[key]){
  layTownPaving(key);
  if(!world.userData.streetShelters){
   world.userData.streetShelters=[];buildValleyStream(key);if(key==='harbor'){buildHarborCliff();harborHeadlands();}buildDistrictStairs(key);openTownBuildings(key);if(key==='highmere')lowerWardGate();buildGardenTerraces(key);
   districtRidgeline(key);if(key==='highmere')citySpring();
   rebuildColliderGrid();districtLaneEdges(key);rebuildColliderGrid();districtBorders(key);plantedVerge(key);rebuildColliderGrid();
  }
 }
 return result;
};
function reservedTownGround(x,z,r=0){
 const key=activeScene?.key;if(activeScene?.kind!=='poi'||!['harbor','fern','highmere','alder','depths'].includes(key))return false;
 if(key==='fern'&&nearCaveSteps(x,z,r))return true;
 if(key==='highmere'&&(springBankDistance(x,z)<r+.35||(springChannelAt(x,z)?.margin??Infinity)<r+.27))return true;
 const stream=valleyWatercourses[key];
 if(stream&&streamDistance(stream,x,z)<r)return true;
 if(key==='harbor'&&z>=64-r)return true;
 if(key==='depths')return true;
 if(key==='highmere'&&Math.abs(x+70)<16+r&&z>=-164-r&&z<=-141.7+r)return true;
 if(key==='fern'){
  const [gx,gz]=fernCaveDoor;
  // Reserve the whole approach. A tree halfway up the path can hide the
  // stair mouth even when its trunk clears the door itself.
  const along=clamp(z-gz,0,17);
  if(Math.hypot(x-gx,z-gz-along)<4.9+r)return true;
 }
 const plan=JRPG_LAYOUTS46[key];
 if(plan&&plan.courts.some(([cx,cz,radius])=>Math.hypot(x-cx,z-cz)<radius*1.04+r))return true;
 if(roadDistance(x,z)<4.20+r)return true;
 for(const h of world?.userData.buildings??[]){
  const fp=h.userData.footprint;if(!fp||h.parent!==world)continue;
  const dx=x-h.position.x,dz=z-h.position.z,c=Math.cos(h.rotation.y),s=Math.sin(h.rotation.y);
  if(Math.abs(dx*c-dz*s)<fp.w/2+r+.37&&Math.abs(dx*s+dz*c)<fp.d/2+r+.37)return true;
 }
 return false;
}
const treeBeforeTownClearance=buildSolidTree;
buildSolidTree=function(x,z,scale,...args){
 // The approach in each plan is a garden of low plants; tall trunks frame
 // its outside edges. Keep the entire sightline open while walking it.
 if(activeScene?.kind==='poi'){
  const key=activeScene.key;
  if(key==='alder'&&z>-87&&z<-16&&x>94&&x<157)return null;
  if(key==='fern'&&z>80&&z<148&&x>69&&x<138)return null;
  if(key==='highmere'&&z>-141&&z<-43&&x>-96&&x<-41)return null;
 }
 if(reservedTownGround(x,z,Math.min(3.25,2.45*(scale??1))))return null;
 return treeBeforeTownClearance(x,z,scale,...args);
};
const plantBeforeTownClearance=plant;
plant=function(x,z,scale,type,givenY,...rest){
 // Hand-planted window boxes and raised beds have an explicit soil height.
 if(givenY==null&&reservedTownGround(x,z,.16))return;
 return plantBeforeTownClearance(x,z,scale,type,givenY,...rest);
};
const plantsBeforeCaveSteps=buildPlants;
buildPlants=function(...args){
 if(activeScene?.key==='fern'){
  const [x,z]=fernCaveDoor;
  // Some packed grass bypasses plant(). Keep the instance indices used for
  // house cutaways, but omit blades whose roots fall on the stone threshold.
  for(const m of world.userData.plantMatrices?.grassBlades??[]){
   const e=m.elements;
   if(Math.abs(e[12]-x)<=2.28&&e[14]>=z-2.1&&e[14]<=z+1.05)m.makeScale(0,0,0);
  }
 }
 return plantsBeforeCaveSteps(...args);
};
const lightBeforeDistrictPaint=updateLighting;
const districtSun=new THREE.Color('#f1f2ee'),districtSky=new THREE.Color('#d0e0ee'),districtBounce=new THREE.Color('#76816d'),districtHaze=new THREE.Color('#b4d2e3');
updateLighting=function(...args){
 const result=lightBeforeDistrictPaint(...args);
 if(battle||!townPaving[activeScene?.key])return result;
 const daylight=celestial31.day.value*(1-celestial31.twilight.value);
 sun.color.lerp(districtSun,.70*daylight);
 hemi.color.lerp(districtSky,.48*daylight);hemi.groundColor.lerp(districtBounce,.37*daylight);
 const clear=daylight*(1-weather.rain.value);
 if(scene.fog)scene.fog.color.lerp(districtHaze,.83*clear);
 celestial31.zenith.value.lerp(districtSky,.35*clear);
 return result;
};

// Named viewpoints use the same world, actors and lights as walking.
// Focus X/Z, height above ground, eye offset X/Y/Z, vertical field of view.
const settlementViews={
 highmere:[-75.4055,-93.0726,15.3,23.111,13.3713,79.5678,32.4811],
 fern:[105.5122,74.5781,5.9,0.7062,28.0387,52.713,46.427],
 alder:[131.0762,-96.7318,4.4,3.8893,16.2172,80.4492,28.8178],
 harbor:[315.6434,63.1608,4.1591,-48.3302,36.7511,130.3793,22.0],
 overworld:[33,15,1.4,43,66,102,43]
};
let scenicVisit=null;
const scenicButton=document.createElement('button');
scenicButton.type='button';scenicButton.title='Scenic view (V)';
scenicButton.setAttribute('aria-label','Scenic view');scenicButton.innerHTML='◉ <span>View</span><kbd>V</kbd>';
const scenicActions=document.querySelector('#hud .hud-actions');
function indoorCameraLocked(){return !battle&&(activeScene?.kind==='interior'||currentScene()?.view==='dungeon');}
function availableScenicView(){
 if(!player||!activeScene||indoorCameraLocked()||battle||menu||dialogue||eventAction||gameLoading||transition||restoration||devConsole60.open)return null;
 if(activeScene.kind==='overworld'){
  const p=POIS.brookstead.node;return Math.hypot(player.x-p[0],player.z-p[1])<115?'overworld':null;
 }
 return settlementViews[activeScene.key]?activeScene.key:null;
}
function toggleSettlementView(){
 if(scenicVisit){scenicVisit=null;updateCamera(1,true);return;}
 const key=availableScenicView();if(!key)return;
 scenicVisit={world,key,x:player.x,z:player.z};updateCamera(1,true);
}
scenicButton.onclick=toggleSettlementView;
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyV'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable="true"]')||document.getElementById('hud').classList.contains('hidden')||!availableScenicView())return;
 e.preventDefault();toggleSettlementView();
});
const walkingCameraBeforeScenicView=updateCamera;
updateCamera=function(dt,instant=false){
 const available=availableScenicView();
 if(available&&!scenicButton.isConnected)scenicActions.append(scenicButton);
 else if(!available)scenicButton.remove();
 if(scenicVisit&&(scenicVisit.world!==world||available!==scenicVisit.key||Math.hypot(player.x-scenicVisit.x,player.z-scenicVisit.z)>.09)){scenicVisit=null;instant=true;}
 const pressed=scenicVisit?'true':'false';if(scenicButton.getAttribute('aria-pressed')!==pressed)scenicButton.setAttribute('aria-pressed',pressed);
 if(!scenicVisit)return walkingCameraBeforeScenicView(dt,instant);
 const [xx,zz,h,dx,dy,dz,fov]=settlementViews[scenicVisit.key],origin=scenicVisit.key==='overworld'?POIS.brookstead.node:null;
 const x=xx+(origin?origin[0]:0),z=zz+(origin?origin[1]:0);
 focusPoint.set(x,townPaving[scenicVisit.key]?h:groundAt(x,z)+h,z);
 camera.position.set(x+dx,focusPoint.y+dy,z+dz);camera.lookAt(focusPoint);
 // Fit the full composition horizontally when playing in portrait.
 camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(fov*.5))*Math.max(1,(16/9)/camera.aspect)));
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 post.material.uniforms.focus.value=camera.position.distanceTo(focusPoint);
 for(const a of actors)a.mesh.quaternion.copy(camera.quaternion);
};
const menuBeforeIndoorCamera=renderMenu;
renderMenu=function(...args){
 const result=menuBeforeIndoorCamera(...args),zoom=$('#setting-zoom');
 if(zoom&&indoorCameraLocked()){
  zoom.disabled=true;
  const hint=zoom.parentElement.querySelector('small');
  if(hint)hint.textContent='Camera distance is fixed indoors.';
 }
 return result;
};
