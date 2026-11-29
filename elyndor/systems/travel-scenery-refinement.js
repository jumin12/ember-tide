// Finish routes after all gate/frontage connectors have been authored. The
// earlier road pass ran before those edits, leaving reversed approach points.
const routes134={ready:false,spikes:0,loops:0,curves:0,protected:0};
function supportedRoad134(a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.3));
 for(let i=0;i<=n;i++){
  const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);
  for(const [dx,dz]of[[0,0],[1.65,0],[-1.65,0],[0,1.65],[0,-1.65]])if(traversalWet(x+dx,z+dz)&&!spans38.some(span=>{const q=bridgeLocal15(span,x+dx,z+dz);return Math.abs(q.u)<=span.length/2+.5&&Math.abs(q.v)<span.width/2-.35;}))return false;
 }
 return true;
}
function refineRoads134(){
 if(routes134.ready)return;routes134.ready=true;
 const pins=new Set(),key=p=>p.map(v=>v.toFixed(3)).join(','),distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(const r of MACRO_ROADS15){pins.add(key(r.p[0]));pins.add(key(r.p.at(-1)));}
 for(const q of dioramas67.sites.values()){pins.add(key(q.gate));pins.add(key(q.join));}
 // Insert exact T junctions before rounding. A branch must still touch its
 // trunk when the neighbouring corner is replaced by a smooth curve.
 const endpoints=MACRO_ROADS15.flatMap(r=>[r.p[0],r.p.at(-1)]);
 for(const r of MACRO_ROADS15){const out=[r.p[0]];for(let i=1;i<r.p.length;i++){
  const a=r.p[i-1],b=r.p[i],length=distance(a,b),joins=endpoints.filter(p=>distance(a,p)>.3&&distance(b,p)>.3&&segmentDistance(...p,a,b)<.20).map(p=>({p,t:distance(a,p)/length})).sort((a,b)=>a.t-b.t);
  for(const j of joins)if(distance(out.at(-1),j.p)>.05)out.push(j.p);out.push(b);
 }r.p=out;}
 for(const road of MACRO_ROADS15){
  const points=road.p.filter((p,i,a)=>!i||distance(p,a[i-1])>.04);
  // Erase short reversals and long overlapping spurs on the same dry bank.
  for(let pass=0;pass<5;pass++)for(let i=1;i<points.length-1;i++){
   const a=points[i-1],b=points[i],c=points[i+1],la=distance(a,b),lc=distance(b,c),dot=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(la*lc);
   if(dot<-.72&&!pins.has(key(b))&&supportedRoad134(a,c)){points.splice(i--,1);routes134.spikes++;}
  }
  // An old crossing detour can return to its own bank hundreds of metres
  // later. Local corner smoothing alone leaves a long dead-looking spur.
  // Cut that redundant loop only if no destination/junction lies inside it.
  for(let pass=0;pass<4;pass++){
   let best=null;
   for(let i=0;i<points.length-4;i++){let run=0;for(let j=i+1;j<points.length;j++){
    run+=distance(points[j-1],points[j]);if(run<24||distance(points[i],points[j])>4)continue;
    if(points.slice(i+1,j).some(p=>pins.has(key(p)))||!supportedRoad134(points[i],points[j]))continue;
    if(!best||run>best.run)best={i,j,run};
   }}
   if(!best)break;points.splice(best.i+1,best.j-best.i-1);routes134.loops++;
  }
  // Collapse tiny segments left by previous repeated Bezier passes while
  // preserving bank-side topology and the exact ends of every bridge deck.
  const simple=[points[0]];
  for(let i=1;i<points.length-1;i++){
   const p=points[i],a=simple.at(-1),c=points[i+1],bridge=spans38.some(s=>{const q=bridgeLocal15(s,...p);return Math.abs(q.u)<s.length/2+1.8&&Math.abs(q.v)<s.width/2;});
   if(!pins.has(key(p))&&!bridge&&segmentDistance(...p,a,c)<.48&&supportedRoad134(a,c))continue;simple.push(p);
  }simple.push(points.at(-1));
  const output=[simple[0]];
  for(let i=1;i<simple.length-1;i++){
   const a=simple[i-1],p=simple[i],c=simple[i+1],la=distance(a,p),lc=distance(p,c),bridge=spans38.some(s=>{const q=bridgeLocal15(s,...p);return Math.abs(q.u)<s.length/2+1.8&&Math.abs(q.v)<s.width/2;});
   if(pins.has(key(p))||bridge||la<.2||lc<.2){output.push(p);routes134.protected++;continue;}
   const angle=Math.acos(clamp(((p[0]-a[0])*(c[0]-p[0])+(p[1]-a[1])*(c[1]-p[1]))/(la*lc),-1,1));if(angle<.12){output.push(p);continue;}
   let radius=Math.min(15,la*.43,lc*.43),curve=null;
   for(let attempt=0;attempt<5;attempt++,radius*=.62){
    const u=[mix(p[0],a[0],radius/la),mix(p[1],a[1],radius/la)],v=[mix(p[0],c[0],radius/lc),mix(p[1],c[1],radius/lc)],n=Math.max(6,Math.ceil(radius*angle/.7)),rows=[];
    for(let j=0;j<=n;j++){const t=j/n;rows.push([mix(mix(u[0],p[0],t),mix(p[0],v[0],t),t),mix(mix(u[1],p[1],t),mix(p[1],v[1],t),t)]);}
    if(rows.slice(1).every((v,j)=>supportedRoad134(rows[j],v))){curve=rows;break;}
   }
   if(curve){output.push(...curve);routes134.curves++;}else output.push(p);
  }
  output.push(simple.at(-1));road.p=output;
 }
 rebuildRoadIndex67();roadSurface71.texture?.dispose();roadSurface71.texture=null;roadSurface71.segments=0;
}
const prepareRoutesBefore134=prepareDioramas67;
prepareDioramas67=function(...args){const r=prepareRoutesBefore134(...args);refineRoads134();return r;};

// Closed, bevelled irregular river rocks, rather than identical flat paving
// slabs. Shape seeds affect fracture faces, bedding, lean and the crown.
function riverRock134(variant){
 const key='river-rock134-'+variant;if(sharedGeo[key])return sharedGeo[key];
 const rng=seeded(134977+variant*337),g=new THREE.SphereGeometry(1,24,16),p=g.attributes.position,planes=[];
 for(let j=0;j<9;j++){const a=j*2.399+rng()*.8,y=(rng()-.5)*1.6;planes.push({n:V3(Math.cos(a),y,Math.sin(a)).normalize(),d:.68+rng()*.30});}
 const lean=(rng()-.5)*.24,phase=rng()*TAU;
 for(let i=0;i<p.count;i++){
  const n=V3(p.getX(i),p.getY(i),p.getZ(i));let inv=0;for(const q of planes)inv+=Math.pow(Math.max(0,n.dot(q.n))/q.d,variant%4===0?12:28);
  const r=Math.min(1.14,Math.pow(inv||1,-1/(variant%4===0?12:28))),wear=1+.035*Math.sin(n.x*8+n.z*6+phase)*Math.sin(n.y*7+phase),y=Math.max(-.68,Math.min(.85,n.y*r));
  p.setXYZ(i,n.x*r*wear+y*lean,(y+.68)/1.53,n.z*r*wear+y*.08*Math.sin(phase));
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.userData={geology62:true,river134:variant,closed:true};return sharedGeo[key]=g;
}
// The waterline alternates exposed bedrock, scattered water-worn stones and
// open sand. Keep the separate arena/outcrop geometry used by riverRock134.
function bankStoneGeometry(variant){
 const key='valenne-bank-stone-'+variant;if(sharedGeo[key])return sharedGeo[key];
 const kind=Math.floor(variant/3),r=seeded(161921+variant*619),pebble=kind===2;
 const g=new THREE.SphereGeometry(1,pebble?12:18,pebble?8:13),p=g.attributes.position;
 const phase=r()*TAU,lean=(r()-.5)*.38,planes=[];
 for(let j=0;j<7;j++){
  const a=phase+j*2.399+(r()-.5)*.45;
  const y=j===0?.82:j===4?-.72:(r()-.5)*.92;
  planes.push({normal:V3(Math.cos(a),y,Math.sin(a)).normalize(),depth:.67+r()*.28});
 }
 const bevel=kind===1?30:kind===0?22:10;
 for(let i=0;i<p.count;i++){
  const n=V3(p.getX(i),p.getY(i),p.getZ(i));
  let sum=0;for(const {normal,depth} of planes)sum+=Math.pow(Math.max(0,n.dot(normal))/depth,bevel);
  const radial=Math.min(1.10,Math.pow(sum||1,-1/bevel));
  const x=n.x*radial,z=n.z*radial,y=n.y*radial;
  const chip=Math.sin(x*9.7+y*6.6+phase)*Math.sin(z*8.5-y*4.6-phase);
  const bedding=kind===1?.064*Math.sin(y*24+x*4+phase):0;
  p.setXYZ(i,x*(1+chip*.061+bedding)+lean*y,y+chip*.053+x*(kind===1?.21:lean*.46),z*(1+chip*.071+bedding));
 }
 g.computeBoundingBox();
 const {min,max}=g.boundingBox;
 for(let i=0;i<p.count;i++)p.setY(i,(p.getY(i)-min.y)/(max.y-min.y));
 g.computeVertexNormals();
 const chipped=g.toNonIndexed(),soft=chipped.attributes.normal.clone(),normal=V3(),face=V3();
 chipped.computeVertexNormals();
 const planesNormal=chipped.attributes.normal,edgeWeight=kind===1?.49:kind===0?.36:.25;
 for(let i=0;i<planesNormal.count;i++){
  normal.fromBufferAttribute(soft,i).lerp(face.fromBufferAttribute(planesNormal,i),edgeWeight).normalize();
  planesNormal.setXYZ(i,normal.x,normal.y,normal.z);
 }
 g.dispose();chipped.computeBoundingBox();chipped.computeBoundingSphere();
 chipped.userData={geology62:true,closed:true,riverbankVariant:variant};return sharedGeo[key]=chipped;
}
const bankStoneSurfaces=[
 'rockGranite','rockMoss','rockLimestone',
 'rockSlate','rockLimestone','rockSlate',
 'rockGranite','rockLimestone','rockMoss'
];
const bankStoneArt={rockGranite:'granite',rockSlate:'slate',rockLimestone:'limestone',rockMoss:'moss'};
const assetsBeforeBankStone=loadAssets;
loadAssets=async function(...args){
 const result=await assetsBeforeBankStone(...args);
 await Promise.all(Object.values(bankStoneArt).flatMap(name=>{
  const key='bankStone-'+name,base='elyndor/assets/traversal-river-stone/'+name;
  assets.environment103.images[key]={url:base+'.webp',pbr:{normalRough:{gpu:base+'-normal.webp'}}};
  return [texture103(key),texture103(key,'normalRough')];
 }));
 return result;
};
function bankStoneMaterial(surface){
 const original=detailedStone105(surface),material=original.clone(),compile=original.onBeforeCompile;
 const key='bankStone-'+bankStoneArt[surface],slate=surface==='rockSlate',limestone=surface==='rockLimestone';
 material.map=envPbr103.maps.get(key+':albedo');material.roughness=1;material.metalness=0;material.envMap=null;
 material.userData.bankMatte=true;
 material.name='Valenne riverbank '+surface;
 material.onBeforeCompile=function(shader,...args){
  compile.call(this,shader,...args);
  shader.uniforms.stoneNR105.value=envPbr103.maps.get(key+':normalRough');
  if(shader.uniforms.wetResponse25)shader.uniforms.wetResponse25.value=.24;
  shader.vertexShader='varying float bankHeight;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nbankHeight=position.y;')
   .replace('max(1.12,stoneSize105*.48)',slate?'max(.55,stoneSize105*.26)':limestone?'max(.67,stoneSize105*.35)':'max(.79,stoneSize105*.43)');
  shader.fragmentShader='varying float bankHeight;\n'+shader.fragmentShader
   .replace('detail.xy*.32','detail.xy*.85')
   .replace('diffuseColor.rgb*=stoneArt105*mix(.96,1.04,stoneSeed105);',`$&\n    diffuseColor.rgb*=mix(vec3(.69,.73,.70),vec3(1.),smoothstep(.04,.55,bankHeight));`)
   .replace('#include <lights_physical_fragment>','roughnessFactor=clamp(roughnessFactor,.94,1.);\n#include <lights_physical_fragment>')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=vec3(0.);reflectedLight.indirectSpecular=vec3(0.);');
 };
 material.customProgramCacheKey=()=>original.customProgramCacheKey()+'-valenne-riverbank-matte';
 return material;
}
function bankRockClearance(x,z,radius){
 if(macroRoadInfo15(x,z).d<Math.max(4.45,3.7+radius))return false;
 if(spans38.some(b=>{const p=bridgeLocal15(b,x,z);return Math.abs(p.u)<b.length*.5+2.6+radius&&Math.abs(p.v)<b.width*.5+1+radius;}))return false;
 const race=raceSample(x,z);
 return !race||race.d>=race.w+radius;
}
function bankRockContact(shade,x,z,rx,rz,heading,phase){
 // A terrain-conforming contact shadow is local to the dry bank and remains
 // readable even when this part of the overworld is outside the shadow map.
 const steps=10,c=Math.cos(heading),s=Math.sin(heading);
 const rings=[[],[]];
 for(let j=0;j<steps;j++){
  const a=j*TAU/steps,ripple=1+.09*Math.sin(a*3+phase);
  for(let ring=0;ring<2;ring++){
   const extent=(ring?1.30:.60)*ripple,u=Math.cos(a)*rx*extent,v=Math.sin(a)*rz*extent;
   const xx=x+c*u+s*v,zz=z-s*u+c*v;
   rings[ring].push([xx,macroGround(xx,zz)+.035,zz,ring||traversalWet(xx,zz)?0:.22]);
  }
 }
 for(let j=0;j<steps;j++){
  const k=(j+1)%steps;
  for(const [xx,yy,zz,alpha] of [rings[0][j],rings[1][j],rings[0][k],rings[0][k],rings[1][j],rings[1][k]]){
   shade.positions.push(xx,yy,zz);shade.colors.push(.064,.079,.067,alpha);
  }
 }
}

dressRiverbanks103=function(){
 if(activeScene.kind!=='overworld'||world.userData.bankDressing103)return;
 const edges=new Set([...traversalShoreCells.values()].flat()),r=seeded(134887);
 const bins=new Map(),contacts=new Map(),occupied=new Set(),anchors=new Map();
 const forms={boulder:0,shelf:0,cobble:0};
 const cell=(x,z,size)=>Math.floor(x/size)+','+Math.floor(z/size);
 const rotation=new THREE.Quaternion(),angle=new THREE.Euler(0,0,0,'YXZ');
 const palette=[[.85,.81,.74],[.96,.85,.74],[.70,.76,.75],[1,.95,.88]];
 const place=(x,z,kind,width,height,depth,heading)=>{
  const id=cell(x,z,.58),footprint=Math.max(width,depth)*.89;
  if(occupied.has(id)||!bankRockClearance(x,z,footprint)||traversalShoreDistance(x,z)>4.5)return false;
  const ground=macroGround(x,z),water=traversalWaterHeight(x,z);
  if(!Number.isFinite(ground)||ground-water>2.4||ground+height*.68<water+.04)return false;
  const variant=kind*3+Math.floor(r()*3),tile=cell(x,z,128),key=tile+','+variant;
  if(!bins.has(key))bins.set(key,{geometry:bankStoneGeometry(variant),rows:[]});
  const wet=traversalWet(x,z),burial=height*(kind===1?.36:.27);
  const pose=new THREE.Matrix4().compose(V3(x,ground-burial,z),rotation.setFromEuler(angle.set((r()-.5)*.27,heading,(r()-.5)*.23)),V3(width,height,depth));
  const tint=palette[Math.floor(r()*palette.length)],light=.94+r()*.10;
  bins.get(key).rows.push({pose,color:new THREE.Color().setRGB(tint[0]*light,tint[1]*light,tint[2]*light)});
  occupied.add(id);forms[['boulder','shelf','cobble'][kind]]++;
  if(kind!==2&&!wet){
   if(!contacts.has(tile))contacts.set(tile,{positions:[],colors:[]});
   bankRockContact(contacts.get(tile),x,z,width*.80,depth*.79,heading,r()*TAU);
  }
  return true;
 };
 for(const e of edges){
  const length=Math.sqrt(e.length2);if(length<.5)continue;
  const ux=e.dx/length,uz=e.dz/length,steps=Math.ceil(length/2.85);
  for(let i=0;i<steps;i++){
   const t=(i+.16+r()*.68)/steps,x=e.x+e.dx*t,z=e.z+e.dz*t;
   const bed=.57*Math.sin(x*.089+z*.047+1.7*Math.sin(z*.068))+.43*Math.cos(z*.151-x*.041);
   if(bed<-.38&&r()<.83)continue;
   const face=traversalWet(x+uz*.85,z-ux*.85)?-1:1,nx=uz*face,nz=-ux*face;
   const edgeTilt=Math.atan2(-uz,ux),gx=Math.floor(x/8),gz=Math.floor(z/8);
   const adjacent=[];for(let ax=gx-1;ax<=gx+1;ax++)for(let az=gz-1;az<=gz+1;az++)adjacent.push(...(anchors.get(ax+','+az)??[]));
   const spaced=adjacent.every(([ax,az,separation])=>Math.hypot(ax-x,az-z)>separation);
   if(spaced&&r()<.71+bed*.19){
    const kind=r()<.73?0:1,offset=.24+r()*1.65;
    const size=kind===0?1.24+r()*1.78:1.63+r()*1.67;
    const height=size*(kind===0?.60+r()*.29:.30+r()*.21),depth=size*(kind===0?.66+r()*.38:.42+r()*.26);
    const heading=edgeTilt+(r()-.5)*(kind===0?2.8:.60);
    if(place(x+nx*offset,z+nz*offset,kind,size,height,depth,heading)){
     const key=gx+','+gz;if(!anchors.has(key))anchors.set(key,[]);
     anchors.get(key).push([x,z,1.9+size*.66+r()*1.85]);
     for(let j=0;j<(bed>.09?3:2);j++){
      const along=(j%2===0?1:-1)*size*(.58+r()*.70),inland=.30+r()*1.65;
      const stone=.47+r()*1.04;
      place(x+ux*along+nx*inland,z+uz*along+nz*inland,2,stone,stone*(.68+r()*.27),stone*(.70+r()*.39),r()*TAU);
     }
    }
   }
   if(r()<.63+bed*.23){
    const amount=bed>.38?3+Math.floor(r()*3):1+Math.floor(r()*3);
    for(let j=0;j<amount;j++){
     const along=(r()-.5)*5.5,inland=(r()-.27)*(bed>.38?4.3:3.1);
     const size=.30+Math.pow(r(),1.3)*1.02;
     place(x+ux*along+nx*inland,z+uz*along+nz*inland,2,size,size*(.56+r()*.47),size*(.65+r()*.43),r()*TAU);
    }
   }
  }
 }
 const materials=new Map();
 for(const {geometry,rows} of bins.values()){
  const surface=bankStoneSurfaces[geometry.userData.riverbankVariant];
  if(!materials.has(surface))materials.set(surface,bankStoneMaterial(surface));
  const material=materials.get(surface);
  const mesh=new THREE.InstancedMesh(geometry,material,rows.length);
  rows.forEach(({pose,color},i)=>{mesh.setMatrixAt(i,pose);mesh.setColorAt(i,color);});
  mesh.name='Valenne riverbank '+surface;mesh.receiveShadow=true;
  mesh.userData={geology62:true,bankDressing103:true,river134:true,surface};
  mesh.computeBoundingBox();mesh.computeBoundingSphere();world.add(mesh);
 }
 const shadeMaterial=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 for(const {positions,colors} of contacts.values()){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  const shade=new THREE.Mesh(geometry,shadeMaterial);shade.name='Valenne riverbank rock contact';world.add(shade);
 }
 const rocks=forms.boulder+forms.shelf+forms.cobble;
 world.userData.bankDressing103={rocks,batches:bins.size,authoredShore:true,varied134:true,forms,contactTiles:contacts.size};
};
const finishRocksBefore134=finishWorld102;
finishWorld102=function(...args){
 const r=finishRocksBefore134(...args);if(activeScene.kind!=='overworld'||world.userData.geology134)return r;
 const matrix=new THREE.Matrix4(),position=V3(),rotation=new THREE.Quaternion(),scale=V3();let batches=0,rocks=0;
 for(const o of world.children)if(o.isInstancedMesh&&o.userData.geology16&&o.count){
  o.getMatrixAt(0,matrix);matrix.decompose(position,rotation,scale);const variant=Math.abs(Math.floor(position.x/39)*7+Math.floor(position.z/43)*11+(o.userData.geology62??0))%24,old=o.geometry;old.computeBoundingBox();
  const bounds=old.boundingBox,span=bounds.getSize(V3()),key='outcrop134-'+variant+'-'+(o.userData.geology62??0);
  if(!sharedGeo[key]){const g=riverRock134(variant).clone();g.computeBoundingBox();const box=g.boundingBox.clone(),size=box.getSize(V3()),p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setXYZ(i,bounds.min.x+(p.getX(i)-box.min.x)/size.x*span.x,bounds.min.y+(p.getY(i)-box.min.y)/size.y*span.y,bounds.min.z+(p.getZ(i)-box.min.z)/size.z*span.z);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.userData={...old.userData,variation134:variant};sharedGeo[key]=g;
  }o.geometry=sharedGeo[key];
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);matrix.decompose(position,rotation,scale);position.y=macroGround(position.x,position.z)-bounds.min.y*scale.y-Math.min(.30,scale.y*.14);matrix.compose(position,rotation,scale);o.setMatrixAt(i,matrix);rocks++;}
  o.instanceMatrix.needsUpdate=true;o.computeBoundingBox();o.computeBoundingSphere();batches++;
 }
 world.userData.geology134={batches,rocks};return r;
};
