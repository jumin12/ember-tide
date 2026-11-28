// Full-scale regional buildings. Details live on the owning facade or roof so
// street fitting, occlusion and existing entrance transforms continue to apply.
// A single surface sheet supplies the village joinery, woven linens and cut stone.
// Separate repeatable textures keep the quadrants isolated through mipmapping.
const settlementSurfaces=new Map(),settlementFinishes=new Map();
const loadBeforeSettlementSurfaces=loadAssets;
loadAssets=async function(...args){
 if(settlementSurfaces.size)return loadBeforeSettlementSurfaces(...args);
 const sheets=[['woodland-and-masonry',['cedar','reed','embroidery','ashlar']],['oak-stone-bark-linen',['agedOak','laidFlags','barkCourses','loomLinen']],['fern-house-finishes',['carvedFern','limePlaster','planedOak','sageLinen']],['district-crafts',['wardSlate','woodlandShake','kilnTile','cutLimestone','scrollingCarving','basketReed','waxedOak','fanSetts','cliffFace']],['woodland-fittings',['innLibrary','provisionCabinet','smithDisplay','carvedDoor','leadedGlass','timberInfill','fernValance','ivoryDrape','thresholdRug']]];
 const [result]=await Promise.all([loadBeforeSettlementSurfaces(...args),...sheets.map(async([file,names])=>{
 const image=new Image();image.src='elyndor/assets/settlements/'+file+'.webp';
 try{await image.decode();}catch{return;}
 const cols=Math.round(Math.sqrt(names.length)),tile=Math.floor(image.naturalWidth/cols);
 for(const [i,name] of names.entries()){
  const col=i%cols,row=Math.floor(i/cols);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=tile;
  canvas.getContext('2d').drawImage(image,col*tile,row*tile,tile,tile,0,0,tile,tile);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  t.userData.pinnedMap17=true;settlementSurfaces.set(name,t);
 }
 })]);
 // Each modeled shake carries its own lengthwise split grain. The wood grain
 // has no painted shingle joints because those are formed by the mesh edges.
 const wood=document.createElement('canvas');wood.width=128;wood.height=192;
 const ctx=wood.getContext('2d'),pixels=ctx.createImageData(wood.width,wood.height),rng=seeded(82173);
 const fibres=Array.from({length:256},()=>rng()*18-9);
 for(let y=0;y<wood.height;y++)for(let x=0;x<wood.width;x++){
  const bend=x+1.7*Math.sin(y*.024+x*.07)+.85*Math.cos(y*.042);
  const u=(Math.floor(bend)+256)%256;
  const grain=fibres[u]+5*Math.sin(bend*.34)+3*Math.sin(bend*1.62)+rng()*5;
  const value=151+grain-12*Math.pow(y/(wood.height-1),5),p=(y*wood.width+x)*4;
  pixels.data.set([value+4,value+2,value,255],p);
 }
 ctx.putImageData(pixels,0,0);
 const shake=new THREE.CanvasTexture(wood);shake.colorSpace=THREE.SRGBColorSpace;shake.wrapS=shake.wrapT=THREE.RepeatWrapping;shake.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());shake.userData.pinnedMap17=true;
 settlementSurfaces.set('silverCedar',shake);
 return result;
};
function craftSurface(key,tone='#ffffff'){
 const id=key+tone;if(settlementFinishes.has(id))return settlementFinishes.get(id);
 const fallback={cedar:'wood',ashlar:'wall',reed:'canvas86',embroidery:'cloth',agedOak:'wood',laidFlags:'wall',barkCourses:'bark',loomLinen:'cloth',carvedFern:'wood',limePlaster:'plaster',planedOak:'wood',sageLinen:'cloth'};
 const map=settlementSurfaces.get(key)??textures[key]??environment102.maps.get(key)??textures[fallback[key]]??textures.plaster,m=new THREE.MeshStandardMaterial({
  map,color:tone,bumpMap:map,bumpScale:key==='ashlar'?.066:key==='cedar'?.045:.018,roughness:.9,side:THREE.DoubleSide
 });
 if(['ashlar','reed','wood','embroidery'].includes(key)){
  const pigment=key==='embroidery'?'.72':key==='ashlar'?'.26':'.47';
  m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat grain=dot(diffuseColor.rgb,vec3(.299,.587,.114)); diffuseColor.rgb=mix(grain*vec3(1.01,1.,.99),diffuseColor.rgb,'+pigment+')*1.13;');};
  m.customProgramCacheKey=()=>'regional-pigment-'+pigment;
 }
 m.userData.preserveSurfaceShader=true;settlementFinishes.set(id,m);return m;
}
function dressedBlock(parent,x,y,z,w,h,d,key,tone,span=2.6){
 const geo=geo16('settlement-block-'+[w,h,d,span].join('/'),()=>{
  const block=new THREE.BoxGeometry(w,h,d);
  if(span){const p=block.attributes.position,n=block.attributes.normal,uv=block.attributes.uv;
   for(let i=0;i<p.count;i++){const side=Math.abs(n.getX(i))>.8,top=Math.abs(n.getY(i))>.8;
    uv.setXY(i,(side?p.getZ(i):p.getX(i))/span+.41,(top?p.getZ(i):p.getY(i))/span+.27);
   }
  }
  return block;
 });
 return mesh(geo,craftSurface(key,tone),x,y,z,parent);
}
function gardenFern(g,x,y,z,size,angle=0){
 const crown=landmarkGroup(g,x,y,z,angle);crown.scale.setScalar(size);
 // An arching midrib and paired, tapered leaflets give each frond its outline.
 for(let tone=0;tone<2;tone++){
  const geo=geo16('settlement-fern-fronds-'+tone,()=>{
   const pos=[],uv=[];
   const triangle=(a,b,c)=>{pos.push(...a.toArray(),...b.toArray(),...c.toArray());uv.push(0,0,.5,1,1,0);};
   for(let j=tone;j<9;j+=2){
    const a=j*2.399,dir=V3(Math.sin(a),0,Math.cos(a)),cross=V3(dir.z,0,-dir.x),len=.64+.30*Math.sin(a+1)*Math.sin(a+1);
    const spine=t=>dir.clone().multiplyScalar(len*t).add(V3(0,.04+len*(1.65*t-1.26*t*t),0));
    triangle(spine(0).addScaledVector(cross,-.018),spine(.99),spine(0).addScaledVector(cross,.018));
    for(let k=1;k<9;k++){const t=k/10,spread=(.065+.16*Math.sin(t*Math.PI))*(1-.35*t);
     for(const sign of [-1,1]){
      const base=spine(t-.055),tip=spine(t+.13).addScaledVector(cross,sign*spread);
      tip.y+=.026;const fold=spine(t+.02).addScaledVector(cross,sign*spread*.48);fold.y+=.035;
      triangle(base,tip,fold);triangle(fold,tip,spine(t+.085));
     }
    }
   }
   const result=new THREE.BufferGeometry();result.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));result.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));result.computeVertexNormals();return result;
  });
  mesh(geo,craftSurface('plaster',tone?'#729364':'#597c57'),0,0,0,crown);
 }
 return crown;
}
function foundationGarden(g,x,z,width,depth){
 dressedBlock(g,x,.20,z,width,.40,depth,'ashlar','#a4a497',2.4);
 box(x,.41,z,width-.16,.10,depth-.16,'earth','#837655',g);
 const count=Math.max(2,Math.floor(width/.8));for(let i=0;i<count;i++){
  const xx=x+width*((i+.5)/count-.5);gardenFern(g,xx,.47,z+Math.sin(i*2.4)*depth*.16,.61+(i%3)*.14,i*1.27);
 }
}
function scallopedAwning(g,x,z,w,h,depth,cloth='#bba27e'){
 const awning=landmarkGroup(g,x,h,z),geo=new THREE.PlaneGeometry(w,depth,16,6);
 const p=geo.attributes.position;for(let i=0;i<p.count;i++){
  const xx=p.getX(i),t=.5-p.getY(i)/depth;
  p.setXYZ(i,xx,-.43*t-.12*Math.sin(t*Math.PI)+.037*Math.cos(xx*5),depth*t);
 }
 geo.computeVertexNormals();mesh(geo,craftSurface('cloth',cloth),0,0,0,awning);
 for(const side of [-1,1]){const xx=side*(w*.5-.12);
  beam(V3(xx,-h+.05,depth-.06),V3(xx,-.39,depth-.06),.085,'wood','#8c7357',awning);
  beam(V3(xx,-1.03,depth-.04),V3(xx,-.15,depth*.56),.068,'wood','#957959',awning);
 }
 for(let i=0;i<Math.ceil(w/.46);i++){const n=Math.ceil(w/.46),ww=w/n;
  const tab=mesh(geo16('woven-valance',()=>{const shape=new THREE.Shape();shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(.5,-.18);shape.quadraticCurveTo(0,-.47,-.5,-.18);shape.closePath();return new THREE.ShapeGeometry(shape);}),craftSurface('cloth',cloth),-w/2+(i+.5)*ww,-.43,depth,awning);tab.scale.x=ww;
 }
}
function quayTimbers(g,w,d,h,front){
 for(const side of [-1,1]){
  const face=landmarkGroup(g,side*(w*.5+.15),0,0,side*Math.PI/2);
  for(const zz of [-.46,0,.46])box(zz*d,h*.54,.04,.16,h*.88,.18,'darkWood','#78624d',face);
  for(const band of [.22,.67,.97])box(0,h*band,0,d,.16,.17,'wood','#8d765a',face);
  for(const sign of [-1,1])beam(V3(sign*d*.43,h*.28,.04),V3(sign*d*.19,h*.64,.04),.105,'darkWood','#80674e',face);
  if(front)box(side*(w/2-.18),h*.54,d/2+.16,.23,h*.91,.22,'wood','#81694e',g);
 }
}
// The border, charge and seams share the folded cloth's UVs, including its point.
const civicCloths=new Map();
function civicCloth(blue){
 if(civicCloths.has(blue))return civicCloths.get(blue);
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=384;
 const ctx=canvas.getContext('2d'),gold='#e9c779';
 ctx.fillStyle=blue;ctx.fillRect(0,0,192,384);
 for(let i=0;i<192;i+=3){ctx.fillStyle=i%2?'rgba(230,234,228,.046)':'rgba(8,27,46,.10)';ctx.fillRect(i,0,1,384);}
 for(let i=0;i<384;i+=4){ctx.fillStyle='rgba(242,231,198,.045)';ctx.fillRect(0,i,192,1);}
 ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.strokeRect(9,10,174,363);
 ctx.lineWidth=1.6;ctx.strokeRect(15,16,162,350);
 function stitch(points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}else ctx.stroke();}
 stitch([[96,74],[141,171],[96,269],[51,171]],null);
 stitch([[96,101],[108,155],[96,194],[84,155]],gold);
 stitch([[96,223],[57,159],[81,174],[96,197],[111,174],[135,159]],gold);
 for(const x of [39,153])stitch([[x,162],[x+4,171],[x,180],[x-4,171]],gold);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.userData.pinnedMap17=true;
 const mat=new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:.94});
 mat.userData.preserveSurfaceShader=true;civicCloths.set(blue,mat);return mat;
}
function pennon(parent,x,y,z,width,height,blue='#244c83'){
 const geo=new THREE.PlaneGeometry(width,height,12,16),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)/width+.5,v=.5-p.getY(i)/height;
  const point=height*.21*Math.max(0,(v-.70)/.30)*(1-Math.abs(u*2-1));
  p.setXYZ(i,p.getX(i)+width*.045*v*v,p.getY(i)-point,width*((.031+.054*v)*Math.cos(9.4*u)+.045*v*Math.sin(5.8*u)));
 }
 geo.computeVertexNormals();mesh(geo,civicCloth(blue),x,y,z,parent);
 const rodY=y+height*.5+.13;
 beam(V3(x-width*.65,rodY,z),V3(x+width*.65,rodY,z),.057,'bronze','#ad955e',parent);
 for(const side of [-1,1]){
  const xx=x+side*width*.43;
  landmarkHoop(parent,xx,rodY-.083,z,.094,.025,'bronze','#cbb17c').rotation.y=Math.PI/2;
  beam(V3(xx,rodY,z-.47),V3(xx,rodY,z+.01),.048,'metal','#6e746c',parent);
  landmarkBoulder(parent,x+width*.67*side,rodY,z,.09,.09,.09,'bronze','#b69b69');
 }
}
function boundTimber(parent, points, radius, lash=true){
 const curve=new THREE.CatmullRomCurve3(points),segments=Math.max(8,points.length*3);
 mesh(new THREE.TubeGeometry(curve,segments,radius,8,false),material('wood','#bb9670'),0,0,0,parent);
 if(!lash)return;
 for(const t of [.16,.5,.84])for(const offset of [-.011,0,.011]){
  const u=t+offset,p=curve.getPointAt(u),ring=landmarkHoop(parent,p.x,p.y,p.z,radius*1.03,radius*.19,'canvas86','#dbc493');
  ring.quaternion.setFromUnitVectors(V3(0,0,1),curve.getTangentAt(u).normalize());
 }
}
function wovenBay(parent,x,y,z,w,h,glass=false){
 const g=landmarkGroup(parent,x,y,z);
 dressedBlock(g,0,0,0,w,h,.12,glass?'window':'reed',glass?'#c3d4c5':'#c8b193',glass?0:1.46);
 for(const sign of [-1,1])for(let i=-w/2-h;i<w/2;i+=.48){
  const x0=Math.max(-w/2,i),x1=Math.min(w/2,i+h);if(x1<=x0)continue;
  beam(V3(x0,sign*(x0-i-h/2),.09),V3(x1,sign*(x1-i-h/2),.09),glass?.033:.045,'wood','#a68860',g);
 }
 for(const side of [-1,1]){
  box(side*w/2,0,.12,.12,h+.18,.16,'wood','#90744e',g);
  box(0,side*h/2,.12,w+.15,.12,.16,'wood','#b19a72',g);
 }
}
function fernCrest(parent,x,y,z,scale=1){
 const g=landmarkGroup(parent,x,y,z);g.scale.setScalar(scale);
 const spiral=[];for(let i=0;i<=25;i++){const a=i*.34,r=.035+i*.018;spiral.push(V3(Math.cos(a)*r,Math.sin(a)*r,0));}
 boundTimber(g,spiral,.053,false);
 for(const side of [-1,1]){
  beam(V3(side*.31,-.27,0),V3(side*1.26,.33,0),.045,'wood','#ceb48a',g);
  for(let i=0;i<4;i++){const xx=.5+i*.18,yy=-.16+i*.11;
   for(const s of [-1,1])beam(V3(side*xx,yy,0),V3(side*(xx+.18),yy+s*.22,.025),.047,'wood','#ceb48a',g);
  }
 }
}
function fernCanopy(parent,w,d,h,rise,openEnds=false){
 const hw=w/2+.81,hd=d/2+.86;
 // Split cedar shakes follow the arched surface. Stagger the joints every course.
 const rows=Math.max(7,Math.round(w*.62)),tints=['#d0c9c6','#aaa7a8','#bcb3aa','#d3c5b0'];
 const vertices=tints.map(()=>[]),uvs=tints.map(()=>[]);
 const point=(angle,z,lift)=>{
  const tip=Math.pow(Math.abs(z)/hd,4),edge=Math.pow(Math.abs(Math.sin(angle)),4);
  const u=Math.min(1,Math.abs(Math.sin(angle))),slope=.50*Math.cos(angle)+.50*(1-u+.16*Math.sin(Math.PI*u)+.07*smooth(.72,1,u));
  const flare=edge*(.43+.55*tip),sag=(1-tip)*Math.min(.33,rise*.095);
  return [Math.sin(angle)*(hw+lift+.4*tip+flare),h+slope*(rise+lift)-sag+.50*tip+flare*.58,z];
 };
 for(const side of [-1,1])for(let row=0;row<rows;row++){
  const theta=1.42*(1-row/rows),next=theta-1.42/rows-.042;
  for(let tile=0,t=-hd;t<hd-.001;tile++){
   const end=Math.min(hd,t+((tile===0&&row%2)?.48:.94)+.065*Math.sin(tile*2.79+row+.4*side)),tone=Math.abs(Math.floor(37*Math.sin(tile*5.36+row*7.79+side)))%4;
   const notch=.033*Math.sin(tile*7.3+row*2.1),lift=.23+notch;
   const a=point(side*(theta+notch),t+.011,lift),b=point(side*(theta-notch*.42),end-.012,lift),c=point(side*next,end-.012,0),e=point(side*next,t+.011,0);
   const corners=side<0?[a,b,c,a,c,e]:[a,c,b,a,e,c],lip=[a[0],a[1]-.145,a[2]],lipB=[b[0],b[1]-.145,b[2]];
   vertices[tone].push(...[...corners,a,lip,lipB,a,lipB,b].flat());
   const u0=((tile+row)%4)*.241+.055,u1=u0+.146,v0=(row%4)*.241+.046,v1=v0+.155;
   const ua=[u0,v0],ub=[u1,v0],uc=[u1,v1],ue=[u0,v1];
   uvs[tone].push(...(side<0?[ua,ub,uc,ua,uc,ue]:[ua,uc,ub,ua,ue,uc]).flat(),...ua,u0,v0+.018,u1,v0+.018,...ua,u1,v0+.018,...ub);t=end;
  }
 }
 tints.forEach((t,i)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices[i],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs[i],2));geo.computeVertexNormals();mesh(geo,craftSurface('woodlandShake',t),0,0,0,parent);});
 for(const side of [-1,1])for(let i=0;i<17;i++){
  const z=hd*Math.sin(i*2.41+side)*.92,angle=side*(.42+.85*((i*7)%17)/17);
  if(Math.cos(z*.8+i*.33)<-.28)continue;
  const p=point(angle,z,.066);landmarkBoulder(parent,p[0],p[1],p[2],.14+.09*(i%3),.027,.31,'shrub',i%3?'#707658':'#777c61',i*1.3);
 }
 for(let z=-hd;z<hd;z+=1.02){const len=Math.min(1.02,hd-z);const ridge=dressedBlock(parent,0,point(0,z+len/2,.04)[1]+.02,z+len/2,.36,.15,len+.025,'wood','#998a70',2.6);ridge.rotation.z=.035*Math.sin(z);}
 for(const z of [-hd,hd]){
  const pts=[];for(let i=0;i<=8;i++){const a=(i/8-.5)*2.90;pts.push(V3(...point(a,z,.095)));}
  boundTimber(parent,pts,.15,false);
  if(w>8&&d>4){
   for(const sign of [-1,1]){
    const a=V3(...point(sign*.42,z,.12)),b=V3(...point(sign*.20,z,.17)),c=V3(...point(0,z,.18));
    const dir=Math.sign(z);
    boundTimber(parent,[a,b,c,V3(-sign*.27,c.y+.25,z+dir*.21),V3(-sign*.42,c.y+.57,z+dir*.27)],.105,false);
   }
  }
 }
 if(openEnds)return;
 for(const side of [-1,1]){
  const z=side*(hd-.07);box(0,h+.32,z,w*.98,.68,.21,'wood','#9c815d',parent);
  const gable=landmarkGroup(parent,0,0,z,side<0?Math.PI:0);
  const outline=new THREE.Shape();outline.moveTo(-hw*.98,0);
  for(let i=0;i<=20;i++){const a=-1.42+i/20*2.84,p=point(a,z,0);outline.lineTo(p[0],p[1]-h);}
  outline.lineTo(hw*.98,0);outline.closePath();
  const panel=new THREE.ShapeGeometry(outline),pv=panel.attributes.position,uv=panel.attributes.uv;
  for(let i=0;i<pv.count;i++)uv.setXY(i,.5+pv.getX(i)/(2*hw),pv.getY(i)/(rise+.34));
  mesh(panel,craftSurface('scrollingCarving','#c9ba9f'),0,h,-.06,gable);
  wovenBay(gable,0,h+rise*.44,.05,w*.67,rise*.64);
  // The porch, shop and longhouse have different ridge spans. A carved
  // motif sits in their actual joinery; the open lattice shows around it.
  const emblem=landmarkGroup(gable,0,h+rise*.47,.26);
  if(d>4&&w>11)fernCrest(emblem,0,0,.035,Math.min(1.20,rise*.39));
  else if(d>4){
   for(const s of [-1,1])boundTimber(emblem,[V3(s*w*.16,-.18,.04),V3(s*w*.11,.095,.07),V3(s*w*.045,.27,.07),V3(0,.48,.02)],.055,false);
  }
  for(const s of [-1,1])boundTimber(gable,[V3(s*w*.48,h+.18,.15),V3(s*w*.39,h+.33,.29),V3(s*w*.25,h+rise*.69,.31),V3(s*w*.085,h+rise*.92,.17)],.10);
 }
}
function openTimberBay(g,w,d,h){
 const shell=g.userData.roofShell;
 for(const child of [...g.children])if(child!==shell)g.remove(child);
 box(0,.21,0,w+.4,.42,d+.4,'wall','#b6b4a1',g);
 box(0,.47,0,w,.12,d,'wood','#b6a082',g);
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*(w/2-.24),z=t*(d/2-.24);box(x,.64,z,.64,.38,.64,'wall','#b7ad94',g);
  boundTimber(g,[V3(x,.68,z),V3(x,.9+h*.4,z),V3(x*.94,h,z)],.19);
  beam(V3(x,h-1.15,z),V3(x-s*1.10,h,z),.11,'wood','#a38864',g);
 }
 for(const s of [-1,1])box(0,h,s*(d/2-.24),w,.23,.26,'wood','#af936e',g);
 // The original closed house registered a solid rectangle. Its replacement
 // has four posts and accessible aisles between the counters.
 const cx=g.position.x,cz=g.position.z;
 const shellIndex=colliders.findIndex(c=>Math.abs(c.x-cx)<.05&&Math.abs(c.z-cz)<.05&&c.w>w*.43&&c.d>d*.43);
 if(shellIndex>=0)colliders.splice(shellIndex,1);
 for(const s of [-1,1])for(const t of [-1,1])obstacle(cx+s*(w/2-.24),cz+t*(d/2-.24),.60,.64,'timber footing');
}
function woodlandDormer(shell,side,z,faceX,sill){
 const frame=landmarkGroup(shell,side*faceX,sill,z,side*Math.PI/2);
 const depth=2.57,half=1.32;
 dressedBlock(frame,0,.47,-.23,2.50,.99,.49,'planedOak','#b4a48d',1.55);
 for(const x of [-.46,.46])courtWindow(frame,x,.50,.045,.67,.72);
 const pediment=new THREE.Shape();pediment.moveTo(-half,.93);pediment.lineTo(0,1.68);pediment.lineTo(half,.93);pediment.closePath();
 mesh(new THREE.ShapeGeometry(pediment),craftSurface('carvedFern','#bcaf96'),0,0,.012,frame);
 for(const sign of [-1,1]){
  dressedBlock(frame,sign*1.19,.51,-depth*.50,.15,1.03,depth,'agedOak','#998c78',1.97);
  const roof=dressedBlock(frame,sign*.70,1.29,-depth*.48,1.70,.16,depth+.56,'barkCourses','#aba594',1.63);
  roof.rotation.z=-sign*.50;
  beam(V3(0,1.72,.22),V3(sign*1.47,.91,.22),.082,'darkWood','#948269',frame);
 }
 dressedBlock(frame,0,.025,.055,2.78,.15,.40,'agedOak','#a2937f',1.90);
}
const woodlandBeforeVillageArt=woodlandHouse;
woodlandHouse=function(x,z,w,d,...args){
 const g=woodlandBeforeVillageArt(x,z,w,d,...args);if(activeScene?.key!=='fern')return g;
 const role=args[0]??'home',shell=g.userData.roofShell;
 const rooms={inn:'fernCanopyInn',provisions:'fernHollowSupplies',smithy:'fernHollowSmithy'};
 g.userData.regionalRole=role;g.userData.fernInterior=rooms[role];if(role==='inn')g.userData.kind='inn';
 const h=4.46,front=d/2+.17; shell.clear();
 if(role==='smithy'){
  // Retire the original front-window assembly, lantern and rails in the forge bay.
  const cutX=-w*.34;
  for(const o of [...g.children]){
   if(o===shell||Math.abs(o.position.x-cutX)>w*.148||o.position.z<d*.43)continue;
   if(o.isPointLight)world.userData.lanterns=world.userData.lanterns.filter(l=>l!==o);
   g.remove(o);
  }
 }
 if(role==='pavilion')openTimberBay(g,w,d,h);
 // The longhouses present a swept roof slope to the square. Only the
 // entrance porch has a front-facing gable. The smaller provision shop
 // keeps its gable end toward the well as in the village study.
 const broadside=role==='inn'||role==='pavilion'||role==='home'&&x<90;
 const mainRoof=broadside?landmarkGroup(shell,0,0,0,Math.PI/2):shell;
 const roofWidth=broadside?d:w,roofDepth=broadside?w:d;
 const rise=role==='smithy'?4.32:role==='pavilion'?3.02:role==='provisions'?4.06:roofWidth*.35;
 fernCanopy(mainRoof,roofWidth,roofDepth+(role==='inn'?1.45:0),h,rise,role==='pavilion');
 if(role==='inn'||role==='provisions'){
  const dist=(roofWidth*.50+.81)*.72,sill=h+rise*.51-.57;
  for(const side of [-1,1])woodlandDormer(mainRoof,side,side*roofDepth*.21,dist,sill);
 }
 for(const side of [-1,1]){
  const flank=landmarkGroup(g,side*(w/2+.16),0,0,side*Math.PI/2);
  dressedBlock(flank,0,.47,0,d+.14,.79,.31,'ashlar','#b7b3a0',2.2);
  if(role!=='pavilion'){
   for(const a of [-.32,.30])wovenBay(flank,d*a,2.57,.05,d*.26,2.18);
   foundationGarden(flank,0,.32,d*.58,.69);
   if(role==='inn'||role==='provisions'){
    const bed=landmarkGroup(flank,-d*.32,.44,.27);
    const curve=[V3(0,0,0),V3(.19,.85,.04),V3(-.10,1.76,.05),V3(.29,2.61,.02),V3(.68,3.29,.07)];
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve),14,.046,5,false),craftSurface('agedOak','#878263'),0,0,0,bed);
    for(let i=1;i<curve.length;i++){
     const p=curve[i],spray=landmarkPiece(bed,branchSpray66(11),'leafSpray',i%2?'#99a880':'#adb895',p.x,p.y,p.z,.52,.50,.36);spray.rotation.z=i*.76;
    }
   }
  }
 }
 if(role==='pavilion'){
  for(const side of [-1,1]){box(side*w*.36,.96,0,.68,.24,d*.77,'wood','#b89971',g);wovenBay(g,side*w*.29,1.24,-d*.44,w*.39,1.4);obstacle(x+side*w*.36,z,.68,d*.77,'pavilion bench');}
 }else{
  for(const side of [-1,1])if(role!=='smithy'||side>0)wovenBay(g,side*w*.32,2.45,front,w*.26,1.65,role!=='smithy');
  if(role==='inn'||role==='provisions'){
   if(role==='provisions')scallopedAwning(g,0,front,w*.82,3.80,1.59,'#809589');
   else{
    dressedBlock(g,0,.30,front+.39,w*.95,.32,1.65,'wood','#b09d83');
    const porch=landmarkGroup(g,0,0,front+.48);
    // Lean-to side galleries stop at the projecting door arch.
    for(const side of [-1,1]){
     const width=w*.22,wing=dressedBlock(porch,side*w*.30,3.46,.20,width,.16,2.58,'barkCourses','#978d78',1.57);
     wing.rotation.x=.24;
     dressedBlock(porch,side*w*.30,3.16,1.45,width+.12,.20,.22,'agedOak','#a4947b');
    }
    for(const s of [-1,1]){
     boundTimber(porch,[V3(s*w*.39,.40,.77),V3(s*w*.39,1.98,.77),V3(s*w*.34,3.27,.77),V3(s*w*.24,3.64,.77)],.14);
     for(const y of [.74,1.25])box(s*w*.31,y,.77,w*.16,.11,.13,'wood','#9d7d54',porch);
    }
   }
   for(const s of [-1,1]){landmarkBarrel(g,s*w*.36,front+.46,1.08);landmarkLamp(g,s*w*.33,3.03,front+1.26,1.24);}
  }
  for(const s of [-1,1]){const xx=s*(w/2-.19);
   boundTimber(g,[V3(xx,.32,front),V3(xx*.98,2.11,front+.12),V3(xx*.88,3.73,front+.20),V3(xx*.69,4.60,front+.11)],.15);
  }
  if(role==='provisions'){
   const stall=landmarkGroup(g,w*.31,0,front+.49);
   for(const s of [-1,1])dressedBlock(stall,s*.73,.66,0,.13,1.02,.68,'wood','#867761');
   dressedBlock(stall,0,1.19,0,1.82,.15,.79,'wood','#a3967d');
   for(let i=-1;i<=1;i++){
    landmarkDrum(stall,i*.56,1.27,.03,.21,.28,.25,'reed','#b4a488',10);
    for(let j=0;j<4;j++)landmarkBoulder(stall,i*.56+.115*Math.cos(j*2.4),1.53+(j===3?.10:0),.03+.11*Math.sin(j*2.4),.105,.12,.10,'fruit',i===0?'#b79652':'#9c6852',j);
   }
   obstacle(x+w*.31,z+front+.49,1.82,.79,'produce table');
  }
  if(role==='smithy'){
   const forge=landmarkGroup(g,-w*.34,.35,front+.35);forge.scale.setScalar(.70);
   masonryHearth163(forge,{key:'hearth29',tint:'#a69980',forge:true,scale:1});
   g.userData.forgeMouth=[-w*.34,.35+.48,front+.35+.09];

  }
 }
 if(role==='home'){
  // A pitched entrance cuts across the longer, swept main roof. Its three
  // nested branch arches frame the door without narrowing the walking aisle.
  const porch=landmarkGroup(shell,0,0,front+.35),half=Math.min(3.75,w*.28);
  for(const s of [-1,1]){
   const eave=s*half,lip=V3(eave,3.36,1.34),crown=V3(0,4.92,1.34);
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute([eave,3.36,1.40,0,4.99,1.40,0,5.65,-2.85,eave,4.77,-2.85],3));
   geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1.2,0,1.2,1.5,0,1.5],2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
   mesh(geo,craftSurface('barkCourses','#b4afa1'),0,0,0,porch);
   boundTimber(porch,[lip,V3(s*half*.74,3.73,1.48),V3(s*half*.3,4.73,1.54),crown],.16);
   boundTimber(porch,[V3(s*half,3.32,1.34),V3(s*half*.94,2.97,1.03),V3(s*half*.93,2.57,.11)],.115);
  }
  fernCrest(porch,0,4.06,1.42,.83);
 }
 if(role!=='pavilion')for(const s of [-1,1]){
  const side=landmarkGroup(g,s*(w/2+.22),0,0,s*Math.PI/2);
  for(const u of [-.31,.30]){
   const xx=d*u;
   dressedBlock(side,xx,2.46,.13,d*.25,1.49,.10,'wood','#574b3c');
   const win=landmarkGroup(side,xx,2.45,.24);
   for(const q of [-1,1]){
    const shutter=dressedBlock(win,q*d*.155,0,.14,.34,1.55,.12,'wood','#85856a');shutter.rotation.y=q*.28;
    box(q*.32,0,.02,.08,1.41,.10,'wood','#b4a185',win);
   }
   box(0,-.04,.04,d*.23,.096,.13,'wood','#b4a185',win);
   dressedBlock(side,xx,1.62,.30,d*.31,.17,.56,'wood','#978371');
  }
  boundTimber(side,[V3(-d*.49,3.94,.18),V3(-d*.22,4.20,.18),V3(d*.14,4.17,.18),V3(d*.48,3.96,.18)],.11);
 }
 woodlandFront(g,w,d,role);
 return g;
};
function royalStandard(parent,x,y,z){
 pennon(parent,x,y,z,.94,2.95,'#355b81');
}
// Re-skin only the native masonry boxes. Their footprint, cutaway parent and
// authored door/window gaps stay intact. Scale UVs in building units.
function dressCityWalls(g){
 g.traverse(o=>{
  if(!o.isMesh||o.geometry?.type!=='BoxGeometry'||!o.material?.map)return;
  if(![textures.wall,textures.plaster,textures.cobble].includes(o.material.map))return;
  if(Math.max(o.scale.x,o.scale.y,o.scale.z)<1.7)return;
  const {x:w,y:h,z:d}=o.scale;
  const id='city-ashlar-uv-'+[w,h,d].join('/');
  o.geometry=geo16(id,()=>{
   const geo=o.geometry.clone(),p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
   for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.8?p.getZ(i)*d:p.getX(i)*w)/3.6+.23,(Math.abs(n.getY(i))>.8?p.getZ(i)*d:p.getY(i)*h)/3.6+.37);
   return geo;
  });o.material=craftSurface('ashlar','#e5e4db');
 });
}
function courtWindow(g,x,y,z,w,h){
 const shape=new THREE.Shape(),r=w*.5;shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,h-r);shape.absarc(0,h-r,r,0,Math.PI,false);shape.closePath();
 mesh(new THREE.ShapeGeometry(shape),material('window','#92b3b7',{side:THREE.DoubleSide}),x,y,z,g);
 for(const side of [-1,1])dressedBlock(g,x+side*(r+.07),y+(h-r)/2,z+.03,.16,h-r,.20,'ashlar','#ece6cd');
 for(let i=0;i<9;i++){const a=(i+.5)*Math.PI/9,arch=dressedBlock(g,x+Math.cos(a)*(r+.065),y+h-r+Math.sin(a)*(r+.065),z+.05,.18,(r+.08)*Math.PI/9+.015,.22,'ashlar','#e3dfc8');arch.rotation.z=a;}
 box(x,y+h*.45,z+.067,.06,h*.90,.055,'bronze','#ac9e76',g);box(x,y+h*.48,z+.07,w,.065,.06,'bronze','#ad9b77',g);
 // A projecting stone sill and a drip edge leave a shadow beneath the glass.
 dressedBlock(g,x,y-.068,z+.10,w+.39,.14,.43,'ashlar','#d3d3c6',1.8);
 dressedBlock(g,x,y-.175,z+.06,w+.20,.078,.26,'ashlar','#b8bcb2',1.8);
 if(w>1.35)for(const sign of [-1,1]){
  const stem=V3(x,y+h*.64,z+.092),tip=V3(x+sign*w*.31,y+h-r*.57,z+.092);
  beam(stem,tip,.037,'bronze','#978c79',g);
 }
}
function ceremonialArch(parent,x,y,z,half,rise){
 const points=[];for(let i=0;i<=10;i++){const a=Math.PI*i/10;points.push(V3(x+Math.cos(a)*half,y+Math.sin(a)*rise,z));}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),14,.21,6,false),material('wall','#e4d5b9'),0,0,0,parent);
 for(const s of [-1,1]){const xx=x+s*half;landmarkDrum(parent,xx,.1,z,.39,.32,.34,'wall','#c1b89f');landmarkDrum(parent,xx,.43,z,.24,.21,y-.43,'wall','#d4cbb7');landmarkDrum(parent,xx,y-.18,z,.35,.38,.21,'wall','#ddd2b9');}
}
// Map a complete joinery panel onto its own inset, independently of the masonry UVs.
function joineryPanel(parent,x,y,z,w,h,surface,tint='#ffffff'){
 const geo=geo16('district-facing-'+w+'/'+h,()=>new THREE.PlaneGeometry(w,h));
 return mesh(geo,craftSurface(surface,tint),x,y,z,parent);
}
function gabledRange(parent,w,d,eave,rise,cover='wardSlate',infill='limePlaster'){
 const roof=landmarkGroup(parent,0,eave,0),half=w*.5+.44,end=d*.5+.48;
 for(const s of [-1,1]){
  const a=s*half;
  const geo=geo16('district-pitch-'+[w,d,rise,s].join('/'),()=>{
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute([a,0,end,a,0,-end,0,rise,-end,0,rise,end],3));
   const across=2*end/5.1,up=Math.hypot(half,rise)/4.5;
   g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,across,0,across,up,0,up],2));
   g.setIndex(s<0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();return g;
  });
  mesh(geo,craftSurface(cover,'#f0eee6'),0,0,0,roof);
  dressedBlock(roof,a,-.10,0,.20,.22,2*end,'agedOak','#887d6a');
  const face=landmarkGroup(roof,0,0,s*(d*.5+.018),s<0?Math.PI:0);
  const shape=new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,0,0,w/2,0,0,0,rise,0],3));
  shape.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));shape.computeVertexNormals();
  mesh(shape,craftSurface(infill,'#eee9de'),0,0,0,face);
  dressedBlock(face,0,.11,.063,w,.17,.17,'agedOak','#9c8c78');
  for(const sign of [-1,1]){
   beam(V3(sign*half,-.02,.44),V3(0,rise+.04,.44),.115,'wood','#817562',face);
   beam(V3(sign*w*.42,.14,.10),V3(sign*w*.10,rise*.68,.10),.085,'wood','#837360',face);
  }
  dressedBlock(face,0,rise*.5,.10,.15,rise,.16,'agedOak','#937e65');
 }
 dressedBlock(roof,0,rise+.04,0,.27,.18,end*2+.15,cover,'#ccc9bd',1.8);
 return roof;
}
function mullionedBay(parent,x,y,z,w,h,shutters=true){
 const bay=landmarkGroup(parent,x,y,z);
 dressedBlock(bay,0,0,-.032,w+.24,h+.24,.20,'agedOak','#695e51',1.45);
 joineryPanel(bay,0,0,.078,w,h,'leadedGlass','#e0ddc1');
 for(const s of [-1,1]){
  dressedBlock(bay,s*w*.5,0,.125,.12,h+.22,.15,'planedOak','#c4b79e',1.6);
  dressedBlock(bay,0,s*h*.5,.13,w+.23,.12,.17,'planedOak','#c4b79e',1.6);
  if(shutters){
   const shutter=landmarkGroup(bay,s*(w*.55+.22),0,.038,s*.16);
   dressedBlock(shutter,0,0,0,.47,h+.09,.14,'agedOak','#979680',1.3);
   for(let i=0;i<6;i++)dressedBlock(shutter,0,(i-2.5)*h/7,.09,.41,.078,.13,'planedOak','#969580',1.7);
  }
 }
 dressedBlock(bay,0,0,.14,.074,h,.095,'planedOak','#aa9e88');
 dressedBlock(bay,0,-h*.55,.15,w+.43,.15,.49,'ashlar','#ccc6b3',1.7);
}
function districtDormer(parent,x,y,z,width,side,cover){
 const dormer=landmarkGroup(parent,x,y,z,side);
 dressedBlock(dormer,0,.74,0,width,1.48,1.49,'limePlaster','#e5dfc9',2.4);
 gabledRange(dormer,width+.08,1.62,1.45,1.09,cover);
 mullionedBay(dormer,0,.76,.77,width*.51,.97,false);
}
// Rebuild the occupied volume on its surveyed foundation. The existing door,
// cutaway group and planting records keep the same owner through street fitting.
function districtStreetFront(g,w,d,region,role){
 const e=g.userData.frontEave,f=d*.5,city=region==='highmere',port=region==='harbor',orchard=region==='alder';
 const east=role==='eastCottage',hip=orchard&&Math.abs(g.position.x-94)<2;
 const timber='#a68d71',slate=port&&g.position.x<330?'kilnTile':'wardSlate',shell=g.userData.roofShell;
 if(hip){
  shell.clear();const verts=[],uv=[];
  for(let i=0;i<4;i++){
   const a=[[-1,-1],[1,-1],[1,1],[-1,1]][i],b=[[-1,-1],[1,-1],[1,1],[-1,1]][(i+1)%4];
   const A=[a[0]*(w*.5+.44),e,a[1]*(d*.5+.48)],B=[b[0]*(w*.5+.44),e,b[1]*(d*.5+.48)],C=[b[0]*w*.17,e+2.95,b[1]*.40],D=[a[0]*w*.17,e+2.95,a[1]*.40];
   verts.push(...A,...B,...C,...A,...C,...D);uv.push(0,0,2,0,1.36,1.2,0,0,1.36,1.2,.64,1.2);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();mesh(geo,craftSurface('wardSlate','#ddded7'),0,0,0,shell);

 }
 // The wing projects to the pavement. Its first-storey window and flower box
 // stay visible below the gable, beside the sheltered door.
 const wingX=w*.27,wingW=w*(east?.48:.37),projection=landmarkGroup(g,wingX,0,f+.24);
 dressedBlock(projection,0,.47,.01,wingW+.22,.92,1.33,'cutLimestone','#d1d1bd',2.0);
 dressedBlock(projection,0,(e+.90)*.50,0,wingW,e-.90,1.20,'limePlaster','#dfddcd',2.1);
 obstacle(g.position.x+wingX,g.position.z+f+.24,wingW,1.20,'projecting bay');
 const glass=landmarkGroup(projection,0,0,.66);
 mullionedBay(glass,0,2.28,.14,Math.min(2.27,wingW*.64),1.82);
 dressedBlock(glass,0,1.32,.36,wingW*.83,.30,.61,'agedOak','#a18d72',1.58);
 for(let j=0;j<5;j++){
  const x=(j-2)*wingW*.135;landmarkBoulder(glass,x,1.55,.38,.31,.21,.24,'shrub',j%2?'#789463':'#687f50',j);
  for(let i=0;i<3;i++)landmarkBoulder(glass,x+.13*Math.cos(i*2+j),1.71+.06*Math.sin(i+j),.42+.09*Math.sin(i*2),.068,.061,.071,'cloth',i===2?'#c2a0bb':'#eee4c9',i);
 }
 for(const s of [-1,1]){
  dressedBlock(glass,s*(wingW*.5-.10),(e+.92)*.50,.09,.185,e-.88,.19,'agedOak',timber,1.7);
  beam(V3(s*wingW*.47,.97,.13),V3(s*wingW*.27,1.72,.13),.092,'wood',timber,glass);
 }
 if(!hip){
  const cap=landmarkGroup(shell,wingX,0,f-.04);
  gabledRange(cap,wingW+.07,2.06,e-.047,wingW*.52,slate,'timberInfill');
  mullionedBay(cap,0,e+.45,1.13,Math.min(1.28,wingW*.35),.85,false);
 }
 if(e>5.55)mullionedBay(glass,0,e-1.06,.13,Math.min(1.58,wingW*.46),1.22,false);
 const porch=landmarkGroup(g,-w*.23,0,f+.81),width=w*(east?.56:.40),deep=east?2.24:1.50;
 if(east){
  // A bleached awning stretches from the cottage wall to the gallery beam.
  const linen=new THREE.PlaneGeometry(width+.69,deep+1.04,24,14),pos=linen.attributes.position;
  for(let j=0;j<pos.count;j++){const u=pos.getX(j),t=pos.getY(j)/(deep+1.04)+.5;
   pos.setXYZ(j,u,3.94-t*.76-.22*Math.sin(t*Math.PI)+.048*Math.cos(u*4.5)*t,-.80+t*(deep+.74));}
  linen.computeVertexNormals();mesh(linen,craftSurface('loomLinen','#fffbed'),0,0,0,porch);
  dressedBlock(porch,0,3.89,-.78,width+.78,.13,.18,'agedOak','#9c8a6d',2.1);
  for(let j=0;j<11;j++){
   const xx=(j/10-.5)*(width+.57);
   beam(V3(xx,3.18,deep-.06),V3(xx,3.04,deep-.12),.022,'canvas86','#b6a485',porch);
  }
  for(const side of [-1,1]){
   const crate=landmarkGroup(porch,side*(width*.5-.64),0,.55);
   for(let j=0;j<3;j++)dressedBlock(crate,0,.27+j*.14,0,.80,.12,.56,'waxedOak','#a29273',1.7);
   for(let j=0;j<7;j++)landmarkBoulder(crate,.23*Math.cos(j*2.4),.69+.08*(j%2),.16*Math.sin(j*2.4),.11,.12,.10,'fruit',j%3?'#b49652':'#a47858',j);
  }
  dressedBlock(porch,0,3.04,deep-.24,width+.39,.23,.26,'agedOak','#9b866d',1.78);
  for(const s of [-1,1]){
   const u=s*(width*.5-.09);
   dressedBlock(porch,u,1.18,.68,.14,.14,deep+.16,'agedOak','#a38a6a',1.8);
   for(let k=0;k<5;k++)dressedBlock(porch,u,.82,-.28+k*.44,.075,.68,.075,'waxedOak','#ad997c',1.7);
   dressedBlock(porch,u,.26,deep-.29,.47,.52,.49,'ashlar','#bbbeaa',1.47);
  }
 }else scallopedAwning(porch,0,-.27,width,3.28,deep,city?'#e0d8bc':'#c9cbb7');
 for(const s of [-1,1]){
  dressedBlock(porch,s*(width*.5-.08),1.51,deep-.29,.17,3.02,.17,'agedOak',timber,1.74);
  beam(V3(s*(width*.5-.08),2.42,deep-.29),V3(s*(width*.5-.65),3.10,deep-.29),.082,'wood',timber,porch);
 }

}

function districtDwelling(g,w,d,region,role){
 const shell=g.userData.roofShell,doorX=g.userData.architecture31?.door?.[0]??-w*.15;
 for(const child of [...g.children]){
  if(child===shell)continue;
  const lamps=[];child.traverse(o=>{if(o.isLight)lamps.push(o);});
  for(const lamp of lamps)g.attach(lamp);
  if(!child.isLight)g.remove(child);
 }
 shell.clear();
 const city=region==='highmere',customs=role==='customs',quay=region==='harbor',large=city||customs||quay&&g.position.z<46;
 const eave=customs?7.7:large?6.55:role==='eastCottage'?5.88:4.85,rise=(large?3.6:3.23)+w*.045,front=d*.5;
 const red=customs||quay&&g.position.x<330||city&&(g.position.x< -116||g.position.x> -60)&&g.position.z< -110;
 const cover=red?'kilnTile':'wardSlate',timber='#786953',stone='#dfded0';
 dressedBlock(g,0,.59,0,w+.16,1.18,d+.16,'cutLimestone',stone,3.7);
 dressedBlock(g,0,(eave+1.04)/2,0,w,eave-1.04,d,'limePlaster','#e8e3d3',2.65);
 for(const [angle,span,at] of [[0,w,front],[Math.PI,w,front],[Math.PI/2,d,w*.5],[-Math.PI/2,d,w*.5]]){
  const face=landmarkGroup(g,Math.sin(angle)*(at+.035),0,Math.cos(angle)*(at+.035),angle);
  const bays=span>12?4:3;
  for(let i=0;i<=bays;i++){
   const x=(i/bays-.5)*span;
   dressedBlock(face,x,(eave+1.02)/2,.068,.191,eave-1.02,.20,'agedOak',timber,1.81);
  }
  for(const yy of [1.1,large?3.48:3.09,eave-.08])dressedBlock(face,0,yy,.09,span+.11,.18,.22,'agedOak',timber,2.78);
  for(let i=0;i<bays;i++){
   const x=((i+.5)/bays-.5)*span,frontDoor=angle===0&&Math.abs(x-doorX)<2.2;
   if(!frontDoor)mullionedBay(face,x,2.21,.18,Math.min(1.49,span/bays*.40),1.52);
   if(large)mullionedBay(face,x,4.98,.18,Math.min(1.38,span/bays*.40),1.73,false);
   const u=x+span/bays*.31;
   if(!frontDoor)beam(V3(u,.99,.16),V3(u-Math.sign(x||1)*.82,1.83,.16),.076,'wood',timber,face);
  }
 }
 const doorway=landmarkGroup(g,doorX,0,front+.29);
 joineryPanel(doorway,0,1.57,.045,1.76,2.96,'carvedDoor','#e5d6ba');
 for(const s of [-1,1])dressedBlock(doorway,s*.98,1.52,.06,.19,3.08,.28,'cutLimestone','#d9d7c3');
 dressedBlock(doorway,0,3.05,.06,2.13,.23,.34,'cutLimestone','#d6d6c5');
 for(let i=0;i<3;i++)dressedBlock(doorway,0,.16-i*.05,.35+i*.38,2.41,.16,.43,'cutLimestone','#cccabb',1.85);
 const main=landmarkGroup(shell,0,0,0,Math.PI/2);
 gabledRange(main,d+.07,w+.09,eave,rise,cover);
 if(!customs)districtDormer(shell,-w*.27,eave+.37,front*.54,Math.min(2.48,w*.22),0,cover);
 if(role==='eastCottage')mullionedBay(g,-w*.25,eave-1.12,front+.17,1.56,1.36);
 if(customs){
  const tower=landmarkGroup(shell,w*.45,0,d*.29);
  dressedBlock(tower,0,6.73,0,3.30,13.46,3.48,'cutLimestone','#e1e1d4',2.60);
  for(let side=0;side<4;side++){
   const face=landmarkGroup(tower,0,0,0,side*Math.PI*.5);
   courtWindow(face,0,10.7,1.80,1.01,2.05);
  }
  for(const y of [8.06,13.24])dressedBlock(tower,0,y,0,3.93,.36,4.01,'cutLimestone','#dedfce',2.0);
  for(const j of [-1,1])for(const k of [-1,1])dressedBlock(tower,j*1.41,14.26,k*1.49,.30,1.91,.29,'agedOak','#928673');
  for(const s of [-1,1])for(const k of [-1,1]){
   beam(V3(s*1.41,14.82,k*1.49),V3(s*.67,15.56,k*1.49),.09,'wood','#826e58',tower);
  }
  for(const y of [13.50,15.46])dressedBlock(tower,0,y,0,3.61,.22,3.79,'agedOak','#968a75',2);
  const cap=landmarkDrum(tower,0,15.55,0,2.79,.10,1.61,'slate','#6385a1',8);
  beam(V3(0,17.12,0),V3(0,18.32,0),.052,'bronze','#b59b63',tower);
  beam(V3(-.61,17.91,0),V3(.61,17.91,0),.041,'bronze','#b59b63',tower);
  const vane=new THREE.Shape();vane.moveTo(-.68,0);vane.lineTo(-.30,.20);vane.lineTo(-.30,-.20);vane.closePath();
  mesh(new THREE.ShapeGeometry(vane),craftSurface('bronze','#c6a85d'),0,17.91,0,tower);
  cap.rotation.y=Math.PI/8;
  for(const j of [-1,1])pennon(g,doorX+j*1.84,4.80,front+.38,.80,1.97,'#647f98');
  for(let i=0;i<11;i++){const a=(i+.5)*Math.PI/11;
   const stone=dressedBlock(g,doorX+1.15*Math.cos(a),2.14+1.15*Math.sin(a),front+.43,.35,.45,.37,'cutLimestone','#e5dfc7',1.32);
   stone.rotation.z=a-Math.PI/2;
  }
 }else if(city)pennon(g,w*.42,4.57,front+.34,.83,1.88);
 g.userData.frontEave=eave;
 if(customs){
  for(const side of [-1,1])districtDormer(shell,side*w*.22,eave+.21,front*.68,2.44,0,'kilnTile');
 }else districtStreetFront(g,w,d,region,role);
 if(!customs){
  const hip=region==='alder'&&Math.abs(g.position.x-95.2)<2.1;
  const z=-d*.22,roof=hip?eave+2.22:eave+rise*(1-Math.abs(z)/(d*.5+.44));
  const chimney=landmarkGroup(shell,-w*.31,0,z),base=eave-.33,top=roof+1.64;
  dressedBlock(chimney,0,(base+top)*.50,0,1.01,top-base,1.09,'cutLimestone','#c3c3b4',1.73);
  const flashing=dressedBlock(chimney,0,roof+.023,0,1.41,.11,1.56,'iron102','#8d9188',1.08);
  flashing.rotation.x=-Math.atan2(hip?2.95:rise,d*.5+.44);
  dressedBlock(chimney,0,top-.11,0,1.22,.22,1.30,'cutLimestone','#d7d4c2');
  dressedBlock(chimney,0,top+.007,0,.62,.023,.68,'iron102','#44433b',1.28);
 }
 g.userData.regionalRole=customs?'harbor office':city?'ward residence':quay?'harbor dwelling':'porch cottage';
 return g;
}


function woodlandFront(g,w,d,role){
 const depth=d*.50+.58,shell=g.userData.roofShell;
 const front=landmarkGroup(g,0,0,depth),radius=role==='provisions'?w*.39:w*.28;
 // The working front of the smithy and the inn stands out under a projecting
 // barrel gable. Keep the structural jambs clear of the original door.
 if(['smithy','inn','provisions'].includes(role)){
  const canopy=landmarkGroup(shell,0,0,depth-.65),width=radius*2;
  fernCanopy(canopy,width,3.85,3.24,2.53,true);
  const truss=landmarkGroup(shell,0,0,depth+2.19);
  for(const s of [-1,1]){
   obstacle(g.position.x+s*radius,g.position.z+depth+2.19,.45,.45,'porch footing');
   hallTimber(truss,[V3(s*radius,.18,0),V3(s*radius*.99,2.62,.05),V3(s*radius*.86,4.36,.07),V3(s*radius*.47,5.23,.08),V3(0,5.73,.07)],.22,true);
   if(role==='smithy'&&s<0)continue;
   const side=landmarkGroup(front,s*w*.347,0,.06);
   joineryPanel(side,0,2.12,.063,w*.17,2.42,'basketReed','#d2bca0');
   dressedBlock(side,0,.82,.16,w*.185,.20,.45,'waxedOak','#b19b7b',2.1);
  }
  joineryPanel(truss,0,4.50,.12,width*.72,.79,'fernValance','#dfc39a');
  if(role==='provisions'){
   const shop=landmarkGroup(front,0,0,.21);fernBuiltIn(shop,0,.12,3.64,2.51,'provisionCabinet');
   // The player enters the shop at its front counter.
  }else joineryPanel(front,0,1.71,.28,1.67,2.96,'carvedDoor','#d6bb97');
  if(role==='inn'){
   const x=-w*.32,z=-d*.32,stack=landmarkGroup(shell,x,0,z);
   const base=4.10,roof=7.39,cap=8.75;
   dressedBlock(stack,0,(base+cap)*.5,0,1.19,cap-base,1.08,'cutLimestone','#c3beac',1.60);
   dressedBlock(stack,0,cap-.10,0,1.42,.23,1.33,'laidFlags','#c9c0a7',1.57);
   dressedBlock(stack,0,cap+.026,0,.74,.018,.62,'iron102','#45423d',1.0);
   (world.userData.flues??=[]).push({hearth:[g.position.x+x,g.position.z+z],base,roof,cap});
  }
  if(role==='smithy'){
   const smokeX=-w*.34,smokeZ=d*.50+.52-.72,stack=landmarkGroup(g,smokeX,0,smokeZ);
   // The front forge is fitted to the same wall as the outside stack.
   // Its stone back seals the previous shutter recess.
   dressedBlock(stack,0,2.35,-.37,3.25,4.70,1.0,'cutLimestone','#b7b2a3',1.70);
   const base=4.16,roof=8.81,top=10.12;
   dressedBlock(stack,0,(base+top)*.5,0,1.44,top-base,1.32,'cutLimestone','#c5bfac',1.83);
   dressedBlock(stack,0,top-.10,0,1.78,.25,1.67,'laidFlags','#ccc5af',1.47);
   dressedBlock(stack,0,top+.038,0,.89,.02,.77,'iron102','#45443e',1.0);
   (world.userData.flues??=[]).push({hearth:[g.position.x+smokeX,g.position.z+smokeZ],base,roof,cap:top});

  }
 }else if(role==='pavilion'){
  for(const sign of [-1,1]){
   const signZ=sign*d*.39;
   for(const side of [-1,1])hallTimber(g,[V3(side*w*.46,.34,signZ),V3(side*w*.45,2.36,signZ),V3(side*w*.32,4.03,signZ),V3(side*w*.20,4.50,signZ)],.19,true);
   dressedBlock(g,0,.89,signZ-.48,w*.67,.22,.83,'waxedOak','#a59372',2.94);
  }
 }
}
function districtLaneEdges(key){
 const g=landmarkGroup(world),stone=key==='highmere'?'cutLimestone':'ashlar';
 // Follow one verge at a time. Open gaps at roads and doorways are real
 // breaks in both the wall and its collision.
 function edge(points,high,rail){
  for(let p=1;p<points.length;p++){
   const [ax,az]=points[p-1],[bx,bz]=points[p],len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/1.28),yaw=Math.atan2(bx-ax,bz-az);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=mix(ax,bx,t),z=mix(az,bz,t);if(!staticFree(x,z,.53)||waterGround(x,z)||reservedHomeFrontage(key,x,z,.83)||interactables.some(o=>Math.hypot(o.x-x,o.z-z)<2.38))continue;
    const y=groundAt(x,z),section=landmarkGroup(g,x,y,z,yaw),length=len/n;
    dressedBlock(section,0,high*.44,0,.54,high*1.12,length+.026,stone,'#c6cbbd',1.13);
    dressedBlock(section,0,high+.02,0,.72,.15,length+.021,'laidFlags','#d4d3c3',1.5);
    obstacle(x,z,Math.abs(Math.cos(yaw))*.55+Math.abs(Math.sin(yaw))*length,Math.abs(Math.sin(yaw))*.55+Math.abs(Math.cos(yaw))*length,'lane wall');
    if(rail){dressedBlock(section,0,high+.63,0,.115,.115,length+.11,'agedOak','#a48d6a');if(!(j%3))dressedBlock(section,0,high+.49,-length*.4,.20,1.06,.20,'agedOak','#ae9674');}
   }
  }
 }
 if(key==='alder'){
  edge([[102,-74],[101.7,-68],[101.6,-57],[98.1,-51]],.66,false);edge([[108.4,-73],[108.4,-65],[108.6,-54],[104.5,-49]],.63,false);
 }else if(key==='fern'){
  edge([[75.4,122],[76.3,115],[76.6,105],[77.6,98]],.57,true);edge([[84,107],[84,114],[85.7,119],[88.5,122]],.39,true);
  const wellPlot=[[80.1,82.3],[81.6,84.2],[84.4,84.6],[86.2,84.1],[87.3,83.0],[82.9,87.9],[85.4,87.2],[77.5,80.1],[79.6,80.65],[78.3,82.4],[81.8,81.4],[80,83.5]].find(([u,v])=>staticFree(u,v,1.62)&&!waterGround(u,v));
  if(wellPlot){const [x,z]=wellPlot;
   const y=groundAt(x,z),well=landmarkGroup(g,x,y,z);well.scale.setScalar(1.29);
   for(let j=0;j<12;j++){
    const a=j*TAU/12,p=landmarkGroup(well,Math.sin(a)*1.02,0,Math.cos(a)*1.02,a);
    dressedBlock(p,0,.55,0,.56,1.10,.34,'cutLimestone',j%3?'#c2c3b3':'#a6ab9c',1.4);
    dressedBlock(p,0,1.12,0,.60,.16,.50,'laidFlags','#cac9b6',1.2);
   }
   const surface=new THREE.MeshStandardMaterial({color:'#24474b',roughness:.23,metalness:.19});
   const waterFace=mesh(new THREE.CircleGeometry(.90,32),surface,0,.56,0,well);waterFace.rotation.x=-Math.PI/2;
   for(let i=0;i<8;i++)landmarkHoop(well,.19+i*.051,2.71,0,.17,.027,'canvas86','#a78f70').rotation.y=Math.PI/2;
   const crank=landmarkGroup(well,1.42,2.71,0,Math.PI/2);
   landmarkHoop(crank,0,0,0,.39,.052,'wood','#8a7559');
   for(let j=0;j<3;j++){const a=j*Math.PI/3;beam(V3(-.39*Math.cos(a),-.39*Math.sin(a),0),V3(.39*Math.cos(a),.39*Math.sin(a),0),.042,'wood','#8b7458',crank);}
   beam(V3(.31,.17,0),V3(.31,.17,.22),.05,'wood','#9d8768',crank);
   for(const s of [-1,1])dressedBlock(well,s*1.15,1.43,0,.19,2.82,.22,'agedOak','#a59074',1.54);
   beam(V3(-1.35,2.71,0),V3(1.38,2.71,0),.13,'wood','#a48b68',well);
   beam(V3(.11,2.71,0),V3(.11,1.47,0),.027,'canvas86','#a3916c',well);
   landmarkDrum(well,.11,1.18,0,.22,.31,.38,'wood','#988469',10);obstacle(x,z,3.12,3.12,'village well');
  }
 }else if(key==='highmere'){
  edge([[-80,-60],[-74,-62],[-66,-67],[-58,-69],[-50,-73]],.88,false);edge([[-77,-96],[-71,-99],[-64,-101]],.69,false);edge([[-102,-108],[-98,-115],[-93,-117]],.86,false);
 }
 mergeGroup(g);
}

const royalBeforeCityArt=royalHouse;
// Upper galleries occupy the existing house plot. Their open fronts reveal
// the inset wall, so balconies read as inhabitable space from the street.
function streetGallery(parent,w,d,y,kind,detached=false){
 const royal=kind==='stone',port=kind==='loft',tone=royal?'#d9d8c9':'#a3967b';
 const width=w*.82,depth=detached?d*.33:Math.min(1.94,d*.20);
 const g=landmarkGroup(parent,0,y,detached?d*.34:d*.50+depth*.41);
 dressedBlock(g,0,.17,0,width+.44,.34,depth+.42,royal?'ashlar':'agedOak',tone,2.18);
 dressedBlock(g,0,1.39,-depth*.43,width,2.54,.29,royal?'ashlar':'agedOak',royal?'#d1d2c5':'#aa9c87',2.31);
 const bays=width>9?4:3,spacing=width/bays;
 for(let j=0;j<=bays;j++){
  const x=-width/2+j*spacing,z=depth*.45;
  dressedBlock(g,x,1.53,z,royal?.31:.22,2.61,royal?.38:.22,royal?'ashlar':'agedOak',tone);
  if(!detached)beam(V3(x,-.78,-depth*.46),V3(x,.01,z),.13,royal?'wall':'wood',royal?'#b5b9ad':'#92816c',g);
  if(royal)dressedBlock(g,x,2.74,z,.55,.24,.56,'ashlar','#e0decf');
  if(j===bays)break;
  const center=x+.5*spacing;
  if(royal){
   const arc=Array.from({length:11},(_,i)=>V3(center+Math.cos(Math.PI*i/10)*spacing*.49,2.40+.83*Math.sin(Math.PI*i/10),z));
   mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc),14,.14,6,false),craftSurface('ashlar','#e5e1d3'),0,0,0,g);
   courtWindow(g,center,.54,-depth*.43+.17,.75,1.57);
  }else{
   for(const s of [-1,1])beam(V3(center+s*spacing*.49,1.94,z),V3(center+s*spacing*.19,2.83,z),.09,'wood','#8e806b',g);
   dressedBlock(g,center,1.31,-depth*.43+.16,spacing*.58,1.77,.10,'agedOak','#645e50');
  }
  dressedBlock(g,center,1.02,z,spacing,.095,.14,royal?'ashlar':'agedOak',tone);
  if(!port)for(const s of [-1,0,1])dressedBlock(g,center+s*spacing*.28,.65,z,.10,.68,.14,royal?'ashlar':'agedOak',tone);
 }
 if(detached){
  const roof=landmarkGroup(g,0,0,0,Math.PI/2);
  landmarkRoof(roof,depth+.46,width+.68,3.13,1.45,'#8795a1',false,'slate');
 }else{
  const pitch=.36,run=depth+.61;
  const hood=dressedBlock(g,0,3.27,0,width+.62,.18,run/Math.cos(pitch),'slate',royal?'#a8b3bb':'#929fa6',2.86);
  hood.rotation.x=pitch;
  dressedBlock(g,0,3.25-run*.5*Math.tan(pitch),run*.5,width+.68,.18,.18,'agedOak','#9f927c',2.2);
 }
}
// A recessed pointed light with a dressed surround and stone tracery.
function wardLancet(parent,x,bottom,z,w,h){
 const r=w*.5,spring=h-r*1.43,profile=new THREE.Shape();
 profile.moveTo(-r,0);profile.lineTo(r,0);profile.lineTo(r,spring);
 profile.quadraticCurveTo(r*.94,spring+r*.67,0,h);profile.quadraticCurveTo(-r*.94,spring+r*.67,-r,spring);profile.closePath();
 mesh(new THREE.ShapeGeometry(profile),craftSurface('wardSlate','#657b87'),x,bottom,z,parent);
 for(const s of [-1,1]){
  dressedBlock(parent,x+s*(r+.055),bottom+spring*.5,z+.06,.135,spring,.20,'cutLimestone','#e9e8da',1.65);
  const arc=new THREE.QuadraticBezierCurve3(V3(x+s*r,bottom+spring,z+.06),V3(x+s*r*.94,bottom+spring+r*.67,z+.06),V3(x,bottom+h,z+.06));
  mesh(new THREE.TubeGeometry(arc,9,.092,5,false),craftSurface('cutLimestone','#f0edda'),0,0,0,parent);
 }
 dressedBlock(parent,x,bottom+spring*.54,z+.076,.087,spring*1.08,.083,'cutLimestone','#c8ccbe',1.72);
 for(const k of [.36,.77])dressedBlock(parent,x,bottom+spring*k,z+.083,w,.058,.081,'iron102','#98a395',1.6);
 if(h>4){
  landmarkHoop(parent,x,bottom+h-r*1.43,z+.13,r*.36,.047,'wall','#dbddce');
  for(const s of [-1,1]){
   const rib=new THREE.QuadraticBezierCurve3(V3(x+s*r*.69,bottom+spring*.64,z+.13),V3(x+s*r*.50,bottom+spring*.91,z+.13),V3(x,bottom+spring*.98,z+.13));
   mesh(new THREE.TubeGeometry(rib,9,.045,5,false),craftSurface('cutLimestone','#dcdece'),0,0,0,parent);
  }
 }
 dressedBlock(parent,x,bottom-.085,z+.052,w+.33,.16,.35,'laidFlags','#dedecd',1.64);
}
function highmereBellTower(g,x,z,width,h,round=false){
 const tower=landmarkGroup(g,x,0,z),stone='#e2e2d7';
 if(round){
  landmarkDrum(tower,0,.01,0,width*.52,width*.48,h,'wall',stone,16);
  for(const yy of [.48,h*.65,h-.18])landmarkDrum(tower,0,yy,0,width*.56,width*.56,.27,'wall','#d4d4c7',16);
 }else{
  dressedBlock(tower,0,h*.5,0,width,h,width,'cutLimestone',stone,3.4);
  for(const yy of [.51,h*.65,h-.09])dressedBlock(tower,0,yy,0,width+.43,.32,width+.43,'laidFlags','#e8e8d8',2.96);
 }
 for(let i=0;i<4;i++){
  const side=landmarkGroup(tower,0,0,0,Math.PI*.5*i);
  wardLancet(side,0,h*.70,width*.505,width*.30,h*.20);
 }
 if(round){
  const belfry=landmarkGroup(tower,0,h,0);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;landmarkDrum(belfry,Math.sin(a)*width*.42,0,Math.cos(a)*width*.42,.18,.16,1.59,'wall','#dcdccf',8);}
  landmarkDrum(belfry,0,.70,0,.64,.32,.73,'bronze','#aa956e',16);
  landmarkDrum(belfry,0,1.58,0,width*.58,width*.57,.25,'wall','#e8e6d7',16);
  landmarkDrum(belfry,0,1.82,0,width*.66,.04,width*.62,'slate','#597797',16);
  landmarkDrum(belfry,0,1.83+width*.62,0,.075,.025,.63,'bronze','#ba9c68',8);
 }else{
  const bell=landmarkGroup(tower,0,h+.12,0);
  landmarkDrum(bell,0,.65,0,.71,.35,.79,'bronze','#977c53',16);
  for(const side of [-1,1])for(const end of [-1,1])dressedBlock(bell,side*width*.405,.92,end*width*.405,.52,1.85,.52,'cutLimestone','#dedecf',2);
  for(let i=0;i<4;i++){
   const face=landmarkGroup(bell,0,0,0,i*Math.PI/2);
   dressedBlock(face,0,1.99,width*.40,width*.96,.35,.61,'laidFlags','#dfdfcd',2);
   for(const u of [-.4,0,.4])dressedBlock(face,u*width,2.40,width*.40,.60,.52,.55,'cutLimestone','#e9e6d6');
  }
 }
 return tower;
}
// The three public elevations each have a different skyline, bay spacing and entrance.
function civicFrontage(g,w,d,kind,doorX=0){
 const shell=g.userData.roofShell,facade=g.userData.facadeShell??g;
 const council=kind==='council',guild=kind==='guild',records=kind==='archives',roof=guild?'kilnTile':'wardSlate';
 const eave=council?9.25:guild?7.65:7.22,rise=council?3.58:guild?3.4:3.1,stone='#e5e5d9',front=d*.5+.075;
 shell.clear();if(facade!==g){facade.clear();if(!facade.parent)g.add(facade);}
 const roofRange=landmarkGroup(shell,0,0,0,Math.PI/2);
 gabledRange(roofRange,d+.19,w+.24,eave,rise,roof,'cutLimestone');
 // Keep the threshold used by the original room. The raised facade and its
 // reveals stop at the door jambs, including on the upper gallery.
 for(const [yaw,span,off] of [[0,w,front],[Math.PI,w,d*.5],[Math.PI*.5,d,w*.5],[-Math.PI*.5,d,w*.5]]){
  const f=landmarkGroup(yaw===0?facade:g,Math.sin(yaw)*off,0,Math.cos(yaw)*off,yaw);
  const entrance=yaw===0,half=1.32;
  if(entrance){
   for(const [l,r] of [[-span*.5,doorX-half],[doorX+half,span*.5]])if(r-l>.02)dressedBlock(f,(l+r)/2,eave*.5,-.04,r-l,eave,.34,'cutLimestone',stone,3.10);
   dressedBlock(f,doorX,(eave+3.62)*.5,-.04,half*2,eave-3.62,.34,'cutLimestone',stone,3.10);
   ceremonialArch(f,doorX,2.45,.22,1.36,1.13);
  }else dressedBlock(f,0,eave*.50,.012,span,eave,.29,'cutLimestone',stone,3.13);
  const bays=Math.max(3,Math.round(span/(council?3.35:3.12)));
  for(let j=0;j<bays;j++){
   const u=span*((j+.5)/bays-.5),below=entrance&&Math.abs(u-doorX)<1.72;
   if(!below){
    if(council){wardLancet(f,u,1.73,.199,Math.min(1.65,span/bays*.57),5.77);}
    else{wardLancet(f,u,1.08,.192,1.17,2.36);wardLancet(f,u,4.26,.192,1.18,2.31);}
   }else{wardLancet(f,u,4.26,.213,1.22,eave-4.98);}
   const at=(j/bays-.5)*span;
   if(entrance&&Math.abs(at-doorX)<1.62)continue;
   dressedBlock(f,at,eave*.43,.22,.36,eave*.86,.54,'cutLimestone','#d1d4ca',2.80);
   dressedBlock(f,at,1.27,.25,.61,2.54,.76,'cutLimestone','#d4d4c8',2.54);
  }
  for(const yy of [eave-.52,eave-.08])dressedBlock(f,0,yy,.11,span+.34,.19,.52,'laidFlags','#eeeedf',3.3);
 }
 if(council){
  highmereBellTower(g,w*.37,d*.27,4.52,13.12);
  pennon(g,w*.37,8.77,d*.27+2.46,1.84,4.26,'#244b84');
  for(const s of [-1,1]){const pier=landmarkGroup(facade,doorX+s*1.63,0,front+.22);landmarkLamp(pier,0,2.58,.32,.27);}
 }else if(guild){
  highmereBellTower(g,w*.385,-d*.12,4.57,12.14,true);
  const porch=landmarkGroup(shell,doorX,0,front+.46);gabledRange(porch,w*.43,2.49,4.91,1.97,'kilnTile','cutLimestone');
  for(const s of [-1,1]){const xx=s*w*.183;landmarkDrum(porch,xx,.27,.94,.32,.29,4.65,'wall','#e6e5d5',10);pennon(g,doorX+s*w*.28,5.06,front+.37,.95,2.81,'#425e97');}
 }else{
  for(let j=-1;j<=1;j++){const x=j*w*.28;districtDormer(shell,x,eave+.12,d*.24,2.15,0,'wardSlate');}
 }
 g.userData.regionalRole=council?'council great hall':guild?'upper merchant guildhall':'royal records hall';
 return g;
}


royalHouse=function(x,z,w,d,...args){
 const g=royalBeforeCityArt(x,z,w,d,...args);if(activeScene?.key!=='highmere')return g;
 if(x===-43&&z===-133){
  const shell=g.userData.roofShell;
  for(const c of [...g.children])if(c!==shell&&!c.isLight)g.remove(c);
  civicFrontage(g,w,d,'guild',g.userData.architecture31?.door?.[0]??0);return g;
 }
 districtDwelling(g,w,d,'highmere','residence');
 const form=Math.abs(Math.round(x+z))%3,shell=g.userData.roofShell,front=d/2+.26;
 if(x===-119&&z===-127){
  const bell=landmarkGroup(shell,-w*.27,5.7,d*.20);
  dressedBlock(bell,0,2.14,0,3.45,4.28,3.13,'ashlar','#d0d1c7',2.44);
  for(let i=0;i<4;i++){
   const face=landmarkGroup(bell,0,0,0,i*Math.PI*.5);
   for(const u of [-.48,.48])courtWindow(face,u,2.22,1.61,.63,1.45);
   dressedBlock(face,0,3.89,1.56,3.57,.24,.36,'laidFlags','#dedace',2.34);
  }
  landmarkDrum(bell,0,4.26,0,2.40,.045,5.23,'slate','#758799',4).rotation.y=Math.PI/4;
  for(const s of [-1,1])for(let j=0;j<3;j++)dressedBlock(g,s*(w*.50+.04),1.45,-d*.34+j*d*.34,.50,2.9,.62,'ashlar','#bfc3b3',2.09);
 }
 if(x===-33||x===-124){
  const porch=landmarkGroup(shell,0,0,front+.46);
  landmarkRoof(porch,w*.49,3.26,3.25,2.15,'#879099',false,'slate');
  for(const side of [-1,1]){
   const u=side*w*.218;
   dressedBlock(porch,u,1.57,1.46,.27,3.13,.30,'ashlar','#d7d6c7',1.65);
   obstacle(x+u,z+front+1.92,.27,.30,'porch post');
   beam(V3(u,2.54,1.46),V3(u-side*.71,3.20,1.46),.087,'wood','#8b806f',porch);
   const dorm=landmarkGroup(shell,side*w*.29,5.65,d*.20);
   landmarkHouse(dorm,2.38,2.41,1.27,1.38,'#89949b');
  }
 }
 if(form===1){landmarkAwning(g,w*.28,front+.45,w*.34,3.14);}
 if(form===2){const turret=landmarkGroup(shell,-w*.34,4.25,-d*.26);turret.scale.setScalar(.87);landmarkRoyalTower(turret,0,0,3.2);}
 dressCityWalls(g);

 return g;
};
const hallsBeforeCityArt=openHall;
openHall=function(id,w,d,kind){
 const g=hallsBeforeCityArt(id,w,d,kind);if(!g||activeScene?.key!=='highmere')return g;
 if(id==='council'||id==='archives')return civicFrontage(g,w,d,id);
 const f=d/2+.25,shell=g.userData.roofShell,facade=g.userData.facadeShell;g.userData.regionalRole=id;
 for(const [angle,span,off] of [[Math.PI,w,d/2],[Math.PI/2,d,w/2],[-Math.PI/2,d,w/2]]){
  const flank=landmarkGroup(g,Math.sin(angle)*(off+.13),0,Math.cos(angle)*(off+.13),angle);
  for(let k=-1;k<=1;k++){
   const bay=landmarkGroup(flank,k*span*.302,0,.04);
   dressedBlock(bay,0,2.62,0,span*.285,5.2,.27,'cutLimestone','#d9dbcc',2.44);
   courtWindow(bay,0,3.42,.18,Math.min(span*.14,1.47),2.31);
   for(const sign of [-1,1])dressedBlock(bay,sign*span*.131,2.62,.17,.28,5.24,.46,'cutLimestone','#dbddd0',1.68);
  }
 }
 if(id!=='inn'){
  const stone=material('wall','#cbd1c9');g.traverse(o=>{if(o.isMesh&&o.material?.map===textures.plaster)o.material=stone;});
  for(const side of [-1,1])for(const end of [-1,1])for(let course=0;course<8;course++){
   const width=course%2?.49:.84;box(side*(w/2-.12),.42+course*.67,end*(d/2-.05),width,.63,1.26-width*.50,'wall',course%3?'#cbd1c8':'#dde0d2',g);
  }
 }
 for(const x of [-w*.33,w*.33])royalStandard(facade,x,3.25,f+.15);
 if(id==='aidOffice'){
  shell.clear();const roof=landmarkGroup(shell,0,0,0,Math.PI/2);gabledRange(roof,d,w,5.76,3.53,'wardSlate','cutLimestone');
  const porch=landmarkGroup(facade,0,0,f+.57);
  for(const sign of [-1,1]){
   dressedBlock(porch,sign*2.03,1.55,.18,.46,3.10,.49,'cutLimestone','#d0d3c3',1.73);
   mullionedBay(facade,sign*w*.32,3.66,f+.16,1.39,1.64);
  }
  gabledRange(porch,4.66,2.42,3.14,1.69,'wardSlate','timberInfill');
 }else if(id==='inn'){landmarkAwning(g,-w*.21,f+.5,w*.43,3.57);landmarkLamp(g,w*.29,2.76,f+.42,.52);}
 else{ceremonialArch(g,0,3.0,f+.25,1.46,.86);for(const s of [-1,1])landmarkWindow(g,s*w*.31,4.41,f,.72,1.20);}
 dressCityWalls(g);
 if(id==='aidOffice')streetGallery(shell,w,d,3.60,'stone');
 return g;
};
function shedStores(g,w,d,warehouse=false){
 const shell=g.userData.roofShell;shell.clear();openTimberBay(g,w,d,3.75);
 const ridge=landmarkGroup(shell,0,0,0,Math.PI*.5);
 gabledRange(ridge,d+.22,w+.24,3.78,warehouse?2.88:2.46,'wardSlate','timberInfill');
 if(!warehouse){
  for(const k of [-1,0,1]){
   const x=k*w*.26;
   dressedBlock(g,x,1.99,-d*.46,.24,3.52,.26,'agedOak','#a89272',1.64);
   beam(V3(x-.72,3.71,-d*.46),V3(x,2.90,-d*.46),.072,'wood','#aa9678',g);
  }
 }
 for(const s of [-1,1]){box(s*w*.37,1.0,-d*.22,w*.2,.99,1.6,'crateFace','#b79c73',g);box(s*w*.37,1.74,-d*.22,w*.18,.46,1.38,'cloth',s<0?'#748981':'#ae8e74',g);}
 for(let i=0;i<3;i++)landmarkBarrel(g,-w*.31+i*.86,d*.25,1.15);
 const cx=g.position.x,cz=g.position.z;
 for(const s of [-1,1])obstacle(cx+s*w*.37,cz-d*.22,w*.2,1.6,'stored goods');
 obstacle(cx-w*.31+.86,cz+d*.25,2.48,.81,'stored barrels');
}
function wrappedBale(g,x,y,z,w,h,d,tone){
 dressedBlock(g,x,y+h*.5,z,w,h,d,'reed',tone,1.7);
 for(const side of [-1,1]){
  box(x+side*w*.27,y+h+.02,z,.085,.055,d+.04,'canvas86','#cfb789',g);
  box(x+side*w*.27,y+h*.5,z+d*.5+.016,.085,h,.045,'canvas86','#cfb789',g);
 }
}
function loftDoor(g,x,d,w,h){
 const loft=landmarkGroup(g,x,3.85,0);
 dressedBlock(loft,0,h*.5,0,w,h,d,'wood','#a38d70');
 gabledRange(loft,w+.08,d+.10,h,1.27,'wardSlate','timberInfill');
 for(const s of [-1,1]){
  const face=landmarkGroup(loft,0,0,s*d*.5,s<0?Math.PI:0);
  dressedBlock(face,0,h*.49,.13,w*.73,h*.93,.18,'wood','#819391',1.55);
  for(const t of [-1,1]){
   box(t*w*.37,h*.50,.29,.13,h,.18,'wood','#aa9679',face);
   beam(V3(t*w*.33,.24,.28),V3(0,h*.84,.28),.073,'wood','#bcac91',face);
  }
  box(0,h*.47,.29,.065,h*.88,.07,'metal','#6f7165',face);
  dressedBlock(face,0,.05,.43,w*.92,.15,.88,'wood','#ad9979');
  box(0,h+.27,.74,.20,.23,1.86,'wood','#ac8e65',face);landmarkHoop(face,0,h+.04,1.57,.17,.055,'metal','#9d9a84');
  beam(V3(.09,h+.04,1.59),V3(.09,-.2,1.59),.043,'canvas86','#ad9b79',face);
 }
}
const cottagesBeforeTradeArt=brookHouse;
brookHouse=function(x,z,w,d,kind,role){
 const g=cottagesBeforeTradeArt(x,z,w,d,kind),region=activeScene?.key;if(!g||!['harbor','alder'].includes(region))return g;
 if(role==='quayStore'){
  districtDwelling(g,w,d,'harbor','quayStore');
  const front=d*.50+.31;
  for(const side of [-1,1])pennon(g,side*w*.36,3.27,front,.56,1.24,'#567a8b');
  const sideGallery=landmarkGroup(g,w*.5+.06,0,0,Math.PI*.5);
  scallopedAwning(sideGallery,0,0,d*.87,3.04,1.41,'#8ca8b2');
  for(const a of [-1,1])dressedBlock(sideGallery,a*d*.40,1.48,1.31,.16,2.96,.16,'agedOak','#9a896e',1.56);
  g.userData.regionalRole='east quay storehouse';return g;
 }
 if(!['stores','warehouse','sailmaker'].includes(role))return districtDwelling(g,w,d,region,role);
 const f=d/2+.18,shell=g.userData.roofShell??g;
 // These gables face the approach from the bridge and the open water.
 // Give the rear elevation the same joinery as the street frontage.
 const rear=landmarkGroup(g,0,0,-d*.50-.055,Math.PI);
 for(const s of [-1,1]){
  const bay=landmarkGroup(rear,s*w*.26,0,0);
  dressedBlock(bay,0,2.67,.05,1.42,1.56,.11,'agedOak','#8e8373',1.31);
  dressedBlock(bay,0,2.69,.13,1.18,1.34,.10,'window','#687a78',1.61);
  dressedBlock(bay,0,2.67,.21,.071,1.42,.09,'planedOak','#ccc4a7');
  dressedBlock(bay,0,2.67,.21,1.25,.077,.09,'planedOak','#ccc4a7');
  dressedBlock(bay,0,1.83,.19,1.65,.16,.38,'agedOak','#a89a7c');
  for(const edge of [-1,1])dressedBlock(bay,edge*.86,2.68,.12,.32,1.53,.12,'wood',region==='alder'?'#878e78':'#829695');
  beam(V3(s*w*.46,1.05,.13),V3(s*w*.35,3.83,.13),.083,'wood','#766e60',rear);
 }
 if(region==='alder'){
  if(role==='stores'){
   g.userData.regionalRole='covered stores';shedStores(g,w,d);
   const frontPost=w*.5-.24;
   landmarkLamp(g,frontPost,2.32,d*.5+.18,.44);
   for(const s of [-1,1])beam(V3(s*frontPost,2.71,d*.5-.24),V3(s*(frontPost-1.14),3.71,d*.5-.24),.115,'wood','#97836b',g);
   const bay=landmarkGroup(g,-w*.27,.50,-d*.27);
   wrappedBale(bay,0,0,0,2.28,.77,1.37,'#c3ac88');wrappedBale(bay,.12,.79,0,1.81,.56,1.24,'#98a298');
   for(const s of [-1,1]){const end=landmarkGroup(g,s*w*.48,0,0,s*Math.PI/2);wovenBay(end,0,2.52,0,d*.76,1.72); }
   return g;
  }
  const form=Math.abs(Math.round(x))%3;g.userData.regionalRole=['porch cottage','roadside workshop','slate cottage'][form];
  if(g.userData.roofShell){
   shell.clear();landmarkRoof(shell,w+.56,d+.65,5.67,w*[.38,.34,.41][form],['#81909b','#899594','#78909e'][form],false,'slate');
   const flue=landmarkGroup(shell,-w*.27,5.8,-d*.18);
   dressedBlock(flue,0,1.37,0,.97,2.74,.85,'ashlar','#aca894',2.18);
   dressedBlock(flue,0,2.79,0,1.11,.21,1.02,'ashlar','#bab09a');
  }
  if(form!==2||role==='eastCottage'){landmarkAwning(g,0,f+.55,w*[.73,.45,.68][form],3.45);landmarkBarrel(g,-w*.33,f+.45,1.07);}
  if(form===1){for(const s of [-1,1]){box(s*w*.35,1.15,f+.06,1.24,.90,.58,'crateFace','#b19170',g);}}
  if(form===2){const dorm=landmarkGroup(shell,w*.24,5.52,d*.18);landmarkHouse(dorm,w*.26,1.84,1.44,1.18,'#81909c');}
  quayTimbers(g,w,d,4.28,true);
  if(form!==2||role==='eastCottage')streetGallery(shell,w*.86,d,3.14,'workshop');
  for(const s of [-1,1]){
   const wall=landmarkGroup(g,s*(w*.5+.12),0,0,s*Math.PI/2);
   dressedBlock(wall,0,.47,0,d,.88,.24,'ashlar','#aba99a',2.0);
   for(const dz of [-.32,.32])beam(V3(d*dz,1.12,.16),V3(d*dz*.43,2.71,.16),.10,'wood','#705c4b',wall);
  }
  if(role==='eastCottage'){
   const dorm=landmarkGroup(shell,-w*.27,5.93,d*.22);
   landmarkHouse(dorm,2.52,2.66,1.40,1.38,'#85929d');
   for(const side of [-1,1]){
    const bay=landmarkGroup(g,side*w*.34,0,f+.18);
    foundationGarden(bay,0,.24,2.03,.68);
    beam(V3(-1.03,1.14,.03),V3(.92,3.65,.03),.087,'wood','#796751',bay);
   }
  }
  const sidewall=landmarkGroup(g,w*.5+.16,0,d*.06,Math.PI/2);
  scallopedAwning(sidewall,0,0,d*.56,2.65,.91,'#968e72');
  for(let row=0;row<3;row++)for(let i=0;i<5-row;i++){
   const xx=(i-(4-row)*.5)*.29;beam(V3(xx,.31+row*.21,.14),V3(xx,.31+row*.21,.91),.14,'bark','#907458',sidewall);
  }
 }else{
  const office=role==='customs',store=role==='warehouse',workshop=role==='sailmaker';
  g.userData.regionalRole=office?'harbor office':store?'bonded warehouse':workshop?'sail loft':'harbor dwelling';
  if(store){
   shedStores(g,w,d,true);
   // The bonded store has enclosed cargo bays and a continuous ridge.
   for(const s of [-1,1]){
    const wall=landmarkGroup(g,s*w*.48,0,0,s*Math.PI/2);
    dressedBlock(wall,0,2.06,0,d,3.06,.25,'wood','#91866f',1.74);
    for(const t of [-1,1]){
     const bay=landmarkGroup(wall,t*d*.26,.49,.17);
     dressedBlock(bay,0,1.22,0,d*.36,2.44,.17,'wood','#817661',1.46);
     for(const v of [-1,1])beam(V3(-d*.16,1.23+v*1.05,.12),V3(d*.16,1.23-v*1.05,.12),.085,'wood','#b29c78',bay);
    }
   }
   for(const s of [-1,1]){wrappedBale(g,s*w*.33, .48,-d*.28,2.24,.84,1.54,'#b5a286');wrappedBale(g,s*w*.33,.48,d*.30,1.5,.71,1.25,'#96a29a');}
   for(const s of [-1,1]){
    obstacle(x+s*w*.48,z,.25,d,'warehouse siding');
    const bay=landmarkGroup(g,s*w*.30,0,d*.51+.08);
    dressedBlock(bay,0,1.63,0,w*.26,2.52,.26,'wood','#7a7467');
    for(const side of [-1,1])beam(V3(side*w*.12,.52,.18),V3(-side*w*.12,2.80,.18),.091,'wood','#a8997e',bay);
    dressedBlock(bay,0,2.96,.20,w*.32,.19,.46,'wood','#b3a187');
   }
   for(const side of [-1,1])districtDormer(shell,side*w*.31,4.40,d*.27,2.05,0,'wardSlate');
   const hoist=landmarkGroup(shell,0,0,d*.45);
   loftDoor(hoist,0,2.30,w*.35,1.88);
   for(const s of [-1,1])obstacle(x+s*w*.3,z+d*.51+.08,w*.26,.26,'warehouse cargo doors');
  }else if(office){
   shell.clear();
   const upper=landmarkGroup(shell,0,5.65,0);
   dressedBlock(upper,0,1.16,0,w*.98,2.32,d*.98,'ashlar','#dedacc',2.18);
   for(const s of [-1,1]){
    const face=landmarkGroup(upper,0,0,s*d*.50,s<0?Math.PI:0);
    for(const u of [-.34,-.13,.13,.34])courtWindow(face,w*u,.28,.08,.84,1.63);
    dressedBlock(face,0,.07,.08,w+.17,.24,.41,'ashlar','#b5b8aa');
    dressedBlock(face,0,2.28,.08,w+.30,.22,.45,'ashlar','#c6c8b9');
    const end=landmarkGroup(upper,s*w*.50,0,0,s*Math.PI/2);
    for(const u of [-.27,.27])courtWindow(end,d*u,.31,.025,.85,1.59);
   }
   landmarkRoof(shell,w+.54,d+.54,8.0,w*.32,'#b99685',false,'roofClay86');
   for(const s of [-1,1]){
    const wall=landmarkGroup(g,s*(w*.5+.10),0,0,s*Math.PI/2);
    dressedBlock(wall,0,2.87,0,d,5.43,.25,'ashlar','#d5cdb4',2.23);
    for(const t of [-1,1])courtWindow(wall,t*d*.25,2.69,.14,1.09,1.76);
    dressedBlock(wall,0,.63,0,d,.42,.49,'ashlar','#aca99c',2.52);
   }
   const tower=landmarkGroup(shell,-w*.29,7.65,-d*.21);dressedBlock(tower,0,1.71,0,3.65,3.42,3.20,'ashlar','#d4c9b4',2.5);
   for(const s of [-1,1])for(const t of [-1,1])box(s*1.55,4.42,t*1.31,.25,2.20,.25,'wood','#85745f',tower);
   dressedBlock(tower,0,3.48,0,4.12,.22,3.6,'wood','#a08f76');
   landmarkRoof(tower,4.05,3.70,5.56,1.88,'#8eaba8',false,'glazedTile');
   pennon(g,w*.34,3.13,f+.16,1.28,2.96,'#497784');landmarkLamp(g,w*.30,2.60,f+.32,.46);
   const loggia=landmarkGroup(g,0,0,f+.48);
   for(const s of [-1,1]){
    const xx=s*w*.38;
    dressedBlock(loggia,xx,1.38,.72,.43,2.76,.44,'ashlar','#c5c5b6');
    dressedBlock(loggia,xx,.23,.72,.69,.47,.68,'ashlar','#aaa998');
    obstacle(x+xx,z+f+1.20,.61,.64,'loggia column');
    courtWindow(g,s*w*.30,2.93,f+.02,1.0,1.60);
   }
   dressedBlock(loggia,0,2.93,.41,w*.85,.32,1.8,'ashlar','#c8c8ba');
   for(let j=-3;j<=3;j++)dressedBlock(loggia,j*w*.11,3.30,1.22,.13,.53,.16,'ashlar','#bfbeb0');
   dressedBlock(loggia,0,3.61,1.22,w*.83,.17,.24,'ashlar','#d1cbb6');
  }else if(workshop){
   shedStores(g,w,d,true);
   // One projecting loft with a broad south gable and a lean-to sail bench.
   // The open middle bay gives access to the working floor.
   const loft=landmarkGroup(shell,w*.18,0,d*.24);
   gabledRange(loft,w*.61,d*.64,3.76,3.13,'wardSlate','limePlaster');
   const face=landmarkGroup(loft,0,0,d*.326);
   dressedBlock(face,0,4.22,0,w*.57,1.19,.26,'limePlaster','#d6d4bd',1.88);
   for(const u of [-1.42,0,1.42])mullionedBay(face,u,4.59,.17,.94,1.29,false);
   for(const side of [-1,1])boundTimber(face,[V3(0,6.65,.12),V3(side*w*.13,5.71,.15),V3(side*w*.29,4.12,.12)],.092,false);
   const sideBay=landmarkGroup(g,-w*.33,0,d*.37);
   const cover=dressedBlock(sideBay,0,3.66,.27,w*.35,.15,d*.43,'barkCourses','#a89d81',1.59);cover.rotation.x=.17;
   for(const k of [-1,1]){dressedBlock(sideBay,k*w*.15,1.89,d*.21,.22,3.05,.23,'agedOak','#aa9070');obstacle(x-w*.33+k*w*.15,z+d*.58,.24,.25,'loft post');}
   const canvas=landmarkGroup(sideBay,0,.84,0);
   for(let k=0;k<3;k++){const roll=mesh(geo16('long-roll-sail',()=>new THREE.CylinderGeometry(.17,.17,2.34,12)),craftSurface('loomLinen','#d0c6a8'),0,.20+k*.26,k*.20,canvas);roll.rotation.z=Math.PI/2;}

   for(const s of [-1,1]){
    const rack=landmarkGroup(g,s*w*.33,.55,d*.12);
    for(let row=0;row<2;row++)for(let i=0;i<3-row;i++)
     beam(V3((i-1+row*.5)*.38,.23+row*.33,-.55),V3((i-1+row*.5)*.38,.23+row*.33,.95),.19,'canvas86',row?'#b0ac99':'#dbcfaf',rack);
   }
  }
  if(!office&&!store&&!workshop&&z<45){
   // The upper street has occupied two-storey houses. Their stone bases and
   // projecting timber floors overlook the working sheds below.
   shell.clear();dressedBlock(shell,0,6.52,0,w+.27,3.35,d+.18,'loomLinen','#d9d0b9',2.05);
   for(const sx of [-1,0,1]){
    dressedBlock(shell,sx*w*.44,6.51,d*.51,.19,3.33,.38,'agedOak','#867b67',1.93);
    if(sx)courtWindow(shell,sx*w*.23,5.44,d*.52+.06,1.09,1.82);
   }
   dressedBlock(shell,0,4.94,0,w+.66,.30,d+.53,'agedOak','#a69b84',2.23);
   landmarkRoof(shell,w+.48,d+.46,8.14,3.62,x<330?'#a88272':'#879298',false,x<330?'roofClay86':'slate');
   const dorm=landmarkGroup(shell,w*.21,7.56,d*.24);
   landmarkHouse(dorm,2.82,2.44,1.34,1.51,'#879298');
   dressedBlock(shell,-w*.28,8.73,-d*.23,.94,3.82,.95,'ashlar','#bfbbaa',1.82);
  }
  if(!store&&!workshop)quayTimbers(g,w,d,4.48,true);
  if(office)streetGallery(shell,w,d,4.30,'loft');
 }
 return g;
};
// Street fitting may turn a house a second time after its plot is chosen.
// Capture the finished posts, counters and cargo, including the open aisles.
woodlandHouse=ownHouse110(woodlandHouse);
brookHouse=ownHouse110(brookHouse);
function capitalPalace(base){
 const g=landmarkGroup(base,0,8.02,-.48);
 for(const side of [-1,1]){
  const wing=landmarkGroup(g,side*11.65,0,-1.52);
  // A double-depth cloister ties the outlying watchtowers to the main keep.
  dressedBlock(wing,0,2.04,-1.45,9.64,4.08,4.41,'ashlar','#cbd1c6',3.06);
  streetGallery(wing,11.13,5.87,3.97,'stone',true);
  const pavilion=landmarkGroup(wing,side*3.25,7.05,-1.52);
  dressedBlock(pavilion,0,.75,0,2.69,1.50,2.76,'ashlar','#d7d9cb',2);
  landmarkRoof(pavilion,3.04,3.05,1.48,2.63,'#8898a9',false,'slate');
 }
 dressedBlock(g,0,3.09,0,25.7,6.18,7.14,'ashlar','#dbddcf',3.58);
 for(const side of [-1,1]){
  const wing=landmarkGroup(g,side*8.13,0,0);
  for(const x of [-3.2,-1.08,1.08,3.2])courtWindow(wing,x,1.56,3.63,.91,2.81);
  landmarkRoof(wing,9.2,6.75,6.10,2.02,'#81909c',false,'slate');
  for(const h of [.89,5.93])dressedBlock(wing,0,h,3.70,9.26,.24,.38,'ashlar','#deded2',3.58);
 }
 function watchtower(x,z,h,w,pointed){
  const tower=landmarkGroup(g,x,0,z);
  dressedBlock(tower,0,h*.50,0,w,h,w,'ashlar','#e2e3d8',3.4);
  for(let i=0;i<4;i++){
   const face=landmarkGroup(tower,0,0,0,i*Math.PI/2);
   courtWindow(face,0,h-3.15,w*.5+.025,.64,1.75);
   if(!pointed)for(let k=0;k<3;k++)dressedBlock(face,(k-1)*w*.34,h+.44,w*.45,w*.19,.62,.43,'ashlar','#e3e3d5');
  }
  for(const y of [1.17,h-.95,h+.02])dressedBlock(tower,0,y,0,w+.39,.30,w+.39,'ashlar','#d6d9cd');
  if(pointed)landmarkDrum(tower,0,h+.16,0,w*.88,.04,1.8,'glazedTile','#7f909e',4).rotation.y=Math.PI/4;
 }
 const portal=landmarkGroup(g,0,0,.48);dressedBlock(portal,0,5.62,0,7.21,11.24,7.11,'ashlar','#e4e4d7',3.25);
 dressedBlock(portal,0,1.99,3.59,3.05,3.91,.19,'oakBoards102','#70604e',2.1);
 ceremonialArch(portal,0,3.85,3.74,1.63,1.03);
 courtWindow(portal,0,6.31,3.60,2.05,3.38);
 landmarkRoof(portal,7.1,7.29,11.22,2.56,'#82909b',false,'slate');
 function stonePediment(owner,width,y,z,rise){
  const face=new THREE.Shape();face.moveTo(-width*.5,0);face.lineTo(0,rise);face.lineTo(width*.5,0);face.closePath();
  const geo=new THREE.ShapeGeometry(face),uv=geo.attributes.uv,p=geo.attributes.position;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*.34,p.getY(i)*.34);
  mesh(geo,craftSurface('ashlar','#d4d7cb'),0,y,z,owner);
  for(const s of [-1,1])beam(V3(s*width*.50,y,z+.08),V3(0,y+rise,z+.08),.095,'wall','#d9dacb',owner);
  dressedBlock(owner,0,y+.08,z+.10,width,.17,.32,'ashlar','#d1d2c1');
 }
 stonePediment(portal,7.18,11.22,3.90,2.56);
 for(const side of [-1,1]){
  const wing=landmarkGroup(g,side*8.13,0,0);stonePediment(wing,9.32,6.10,3.63,2.02);
  for(const xx of [-2.06,2.06])courtWindow(wing,xx,6.28,3.68,.57,.81);
 }
 const crest=landmarkGroup(portal,0,11.96,3.99);
 // The rose light terminates the nave between the two square towers.
 const tracery=landmarkGroup(portal,0,8.15,3.84);
 const glass=new THREE.MeshStandardMaterial({color:'#647e8a',emissive:'#5d7783',emissiveIntensity:.22,roughness:.46});
 mesh(new THREE.CircleGeometry(1.28,28),glass,0,0,0,tracery);
 for(const rr of [1.02,1.31])landmarkHoop(tracery,0,0,.088,rr,.095,'wall','#dadccf');
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4;
  const petal=landmarkHoop(tracery,.65*Math.cos(a),.65*Math.sin(a),.12,.245,.045,'wall','#cbcebf');petal.scale.y=1.5;petal.rotation.z=a-Math.PI/2;
 }
 for(const s of [-1,1])wardLancet(portal,s*2.57,5.04,3.68,.74,4.09);
 // A lantern and paired turrets rise above the lower palace galleries.
 const lantern=landmarkGroup(g,0,12.36,-.79);
 dressedBlock(lantern,0,1.06,0,3.64,2.12,3.21,'ashlar','#d7dacd',2.76);
 for(const s of [-1,1])courtWindow(lantern,s*.84,1.07,1.66,.68,1.36);
 landmarkRoof(lantern,4.12,3.67,2.14,2.68,'#806f72',false,'slate');
 for(const s of [-1,1]){
  const spire=landmarkGroup(g,s*9.09,7.52,-2.10);
  landmarkDrum(spire,0,0,0,1.27,1.26,5.08,'ashlar','#d1d1c0',8);
  landmarkDrum(spire,0,4.87,0,1.40,1.40,.28,'laidFlags','#dedaca',8);
  landmarkDrum(spire,0,5.15,0,1.45,.055,3.88,'slate','#788491',8);
  beam(V3(0,8.85,0),V3(0,9.83,0),.04,'bronze','#b5a277',spire);
 }
 landmarkHoop(crest,0,0,0,.57,.075,'bronze','#b39e69');
 for(let j=0;j<8;j++){const a=j*TAU/8;beam(V3(0,0,.04),V3(.51*Math.cos(a),.51*Math.sin(a),.04),.038,'bronze','#b7a575',crest);}
 for(const s of [-1,1]){
  watchtower(s*4.28,1.59,12.35,2.67,false);watchtower(s*12.83,-.67,8.12,2.70,true);
  royalStandard(g,s*4.28,5.67,2.91);
  for(let i=0;i<4;i++)dressedBlock(base,s*(5.82+i*1.68),8.53,4.29,.43,.83,.53,'ashlar','#d9dccd');
 }
 // The back range rises above the chapel roof. Paired turrets frame the
 // clerestory, with the door and parapet below on the existing terrace.
 const upper=landmarkGroup(g,0,7.23,-3.65);
 dressedBlock(upper,0,2.44,0,15.85,4.88,4.09,'ashlar','#d2d3c3',3.23);
 for(let i=-3;i<=3;i++)courtWindow(upper,i*1.97,1.06,2.10,.83,2.38);
 landmarkRoof(upper,16.46,4.67,4.87,2.60,'#877c79',false,'slate');
 for(const side of [-1,1]){
  watchtower(side*7.85,-3.20,12.53,3.20,true);
  // The lateral residential ranges descend from the keep into square end
  // towers. Each range is carried down to the hillside behind the parapet.
  const wing=landmarkGroup(g,side*16.7,0,-2.7);
  dressedBlock(wing,0,-3.93,0,8.35,8.22,5.33,'ashlar','#c3c9bc',3.65);
  dressedBlock(wing,0,2.63,0,8.13,5.26,5.08,'ashlar','#d6d7c7',3.18);
  for(const u of [-2.72,-.90,.90,2.72]){
   courtWindow(wing,u,1.25,2.57,.78,2.70);
   dressedBlock(wing,u,4.53,2.61,.27,.68,.36,'ashlar','#c7cdbd',1.8);
  }
  landmarkRoof(wing,8.70,5.69,5.23,2.72,'#8d8b89',false,'slate');
  watchtower(side*21.0,-2.6,9.20,3.43,true);
  obstacle(base.position.x+side*17.80,base.position.z-3.14,9.7,5.73,'palace wing');
  const terrace=landmarkGroup(base,side*17.5,0,.84);
  dressedBlock(terrace,0,3.60,0,9.42,7.42,2.36,'ashlar','#c5c9b9',3.32);
  dressedBlock(terrace,0,7.36,0,9.55,.22,2.55,'laidFlags','#d4d4c3',2.8);
  for(const u of [-3.64,-1.83,0,1.83,3.64])dressedBlock(terrace,u,7.78,1.07,.42,.74,.43,'ashlar','#d3d5c6');
  foundationGarden(landmarkGroup(terrace,0,7.51,.23),0,0,8.80,1.21);
  obstacle(base.position.x+side*17.5,base.position.z+.84,9.42,2.36,'palace wing terrace');
 }

 // Final street fitting adjusts the ground behind the council. Fit the stairs
 // after that work so their foot and the playable street share a height.
 world.userData.palaceStairSite=base.position.clone();
 obstacle(base.position.x,base.position.z+3.46,5.30,.42,'palace doors');
 for(const s of [-1,1])obstacle(base.position.x+s*8.68,base.position.z+4.90,11.91,.52,'palace parapet');
 for(const s of [-1,1]){
  const arcade=landmarkGroup(base,s*8.5,0,5.72);
  for(const a of [-2.1,0,2.1]){
   const face=landmarkGroup(arcade,a,0,0);
   dressedBlock(face,0,2.16,.07,1.70,3.53,.11,'ashlar','#767e78');
   ceremonialArch(face,0,3.49,.20,.89,.78);
   for(const side of [-1,1])dressedBlock(face,side*.94,1.90,.19,.22,3.8,.32,'ashlar','#c5c9bd');
  }
 }
 // The upper ward follows the two shoulders of the hill. End each curtain
 // before the water, with a full stone foundation down to the terrain.
 for(const s of [-1,1])for(let bay=0;bay<3;bay++){
  const offset=s*(18.15+bay*7.25),wx=base.position.x+offset,wz=base.position.z-2.65-bay*1.60;
  if(waterGround(wx,wz)||waterGround(wx+s*3.62,wz))break;
  const y=groundAt(wx,wz),h=Math.max(4.3,base.position.y+11.82-bay*.64-y),wall=landmarkGroup(world,wx,y,wz);
  dressedBlock(wall,0,h*.5,0,7.68,h,3.40,'ashlar','#c1c9c2',3.27);
  for(const x of [-2.55,0,2.55])courtWindow(wall,x,h-3.48,1.72,.52,1.86);
  for(let i=0;i<6;i++)dressedBlock(wall,-3.28+1.31*i,h+.34,1.39,.57,.69,.62,'ashlar','#d7dbd1',1.4);
  if(bay===0||bay===2){
   const tower=landmarkGroup(wall,s*3.22,0,-.09),r=2.04;
   landmarkDrum(tower,0,0,0,r,r*.97,h+1.5,'ashlar','#d2d6cd',12);
   for(const y of [h-1.1,h+1.46])landmarkDrum(tower,0,y,0,r*1.07,r*1.07,.24,'ashlar','#dce0d4',12);
   landmarkDrum(tower,0,h+1.68,0,r*1.21,.06,2.70,'slate','#8895a7',12);
  }
 }
 // The lower terrace meets the rear of the council grounds. The route
 // occupies the margin between the two buildings rather than their doors.
 for(const s of [-1,1]){
  const terrace=landmarkGroup(base,s*11.65,0,7.42);
  dressedBlock(terrace,0,2.73,0,6.1,5.46,3.32,'ashlar','#b9bdb5',3.05);
  for(const x of [-2.25,2.25])dressedBlock(terrace,x,2.05,1.74,.59,4.1,.63,'ashlar','#bdc1b4',2.25);
  foundationGarden(landmarkGroup(terrace,0,5.47,0),0,0,4.93,1.18);
  for(let j=0;j<13;j++){
   const level=5.37-j*.42;dressedBlock(terrace,0,level*.5,1.83+j*.38,4.01,level,.46,'ashlar','#cfcec0',2.6);
  }
 }
}
function finishPalaceStair(){
 const data=world.userData,site=data.palaceStairSite;
 if(!site||data.palaceSteps)return;
 const base=landmarkGroup(world,site.x,site.y,site.z);
 base.name='Processional palace steps';
 // Land the palace stairs on the space behind the council, with no hanging treads.
 const stairs=world.userData.palaceSteps=[];
 const treadCount=31,pitch=.283,headZ=5.68,lowest=groundAt(base.position.x,base.position.z+headZ+(treadCount-1)*pitch)-base.position.y+.035;
 for(let i=0;i<treadCount;i++){
  const z=headZ+i*pitch,wx=base.position.x,wz=base.position.z+z;
  const top=mix(8.15,lowest,i/(treadCount-1)),bottom=Math.min(-.6,groundAt(wx,wz)-base.position.y-.22),width=5.05+.073*i;
  dressedBlock(base,0,(top+bottom)/2,z,width,top-bottom,pitch+.008,'ashlar',i%4?'#c6cac3':'#d5d7cb',2.83);
  stairs.push({x:wx,z:wz,w:width/2,d:pitch/2,y:base.position.y+top});
 }
 // The top landing ends against the modeled door and retaining wall.
 stairs.push({x:base.position.x,z:base.position.z+4.65,w:2.55,d:.92,y:base.position.y+8.15});
 mergeGroup(base);
}
const courtsBeforeTownArt=conceptCourt38;
function plantCourtShoulders(key){
 const plots={
  fern:[[83,62,4.9,1.96,-.47],[108,62,4.30,1.87,.23],[79,83,4.2,1.64,-.6],[105,92,4.1,1.82,.65],[121,93,4.9,1.65,-.32]],
  alder:[[109,-101,3.82,1.67,-.35],[139,-96,4.10,1.68,.26],[121,-90,3.26,1.57,-.68]],
  highmere:[[-82,-124,4.56,1.70,-.36],[-60,-125,4.5,1.72,.28],[-80,-110,4.2,1.70,-.37],[-87,-98,4.05,1.70,.19]]
 };
 for(const [px,pz,w,d,a] of plots[key]??[]){
  // Mid-block beds occupy the shoulder. Test the whole footprint against
  // projected streets and buildings, with room for two people to pass.
  let spot;
  for(const [dx,dz] of [[0,0],[2,0],[-2,0],[0,-2],[0,2],[2,2],[-2,2]]){
   const x=px+dx,z=pz+dz;
   if(reservedHomeFrontage(key,x,z,Math.hypot(w,d)*.50+.40))continue;
   if(waterGround(x,z)||roadDistance(x,z)<3.4||!staticFree(x,z,Math.hypot(w,d)*.49))continue;
   if(interactables.some(o=>Math.hypot(o.x-x,o.z-z)<4.0))continue;
   spot=[x,z];break;
  }
  if(!spot)continue;
  const [x,z]=spot,bed=landmarkGroup(world,x,groundAt(x,z),z,a),s=Math.sin(a),c=Math.cos(a);
  dressedBlock(bed,0,.15,0,w,.30,d,'earth','#77765b',1.66);
  for(const side of [-1,1]){
   const count=Math.ceil(w/.70);for(let i=0;i<count;i++){
    const xx=w*((i+.5)/count-.5);
    const facing=dressedBlock(bed,xx,.23,side*d*.49,w/count-.029,.41,.24,'ashlar',i%3?'#a3a593':'#b7b4a0',1.35);facing.rotation.z=.024*Math.sin(i*5+side);
   }
   dressedBlock(bed,side*(w*.5-.12),.23,0,.25,.40,d,'ashlar','#a4a590');
  }
  for(let j=0;j<5;j++){
   const u=(j-2)*w*.166,v=Math.sin(j*2.41)*d*.19,h=j%2?.62:.83;
   landmarkBoulder(bed,u,.52,v,h*.79,h*.65,h*.80,'shrub',j%2?'#85986a':'#728860',j*.91);
   gardenFern(bed,u-.18,.31,v+.24,.71+j%3*.12,j*1.82);
   if(j%2===0)for(let k=0;k<3;k++){
    const xx=u+.27*Math.cos(k*2.4),zz=v+.28*Math.sin(k*2.4),yy=.85+k*.085;
    beam(V3(xx-.06,.42,zz),V3(xx,yy,zz),.023,'shrub','#78875e',bed);
    for(let petal=0;petal<4;petal++){const q=petal*Math.PI/2;landmarkBoulder(bed,xx+.057*Math.cos(q),yy,zz+.057*Math.sin(q),.075,.046,.066,'cloth',key==='highmere'?'#cbc5b4':'#a6a4bc',q);}
   }
  }
  // Short masonry sections closely follow the rotated bed perimeter.
  for(let i=0;i<4;i++){
   const off=((i+.5)/4-.5)*w;
   obstacle(x+off*c,z-off*s,Math.abs(w/4*c)+Math.abs(d*s),Math.abs(w/4*s)+Math.abs(d*c),'planted stone bed');
  }
 }
}
conceptCourt38=function(key){
 const start=world.children.length,result=courtsBeforeTownArt(key);if(activeScene?.kind!=='poi')return result;
 plantCourtShoulders(key);
 if(key==='alder'||key==='highmere'){
  const well=world.children.slice(start).find(o=>o.userData.well104);
  if(well)for(const child of [...well.children])if(child.name!=='Hollow masonry well'&&(key==='alder'||child.name!=='Recessed rippling well water'))well.remove(child);
 }
 if(key==='highmere'){
  const base=landmarkGroup(world,-70,groundAt(-70,-157),-157);
  dressedBlock(base,0,3.85,0,29.9,7.7,10.55,'ashlar','#d1d0bd',3.65);dressedBlock(base,0,7.88,0,30.5,.48,11.13,'ashlar','#e2decb',3.65);
  for(const x of [-13.2,-8.8,-4.4,0,4.4,8.8,13.2])box(x,3.75,5.25,.86,7.54,.81,'wall','#bdc1ae',base);
  capitalPalace(base);
  for(const s of [-1,1]){const face=landmarkGroup(base,s*8.78,0,5.42);pennon(face,0,4.9,.36,1.53,4.14);
   const terrace=landmarkGroup(base,s*10.83,8.15,3.64);
   foundationGarden(terrace,0,0,5.64,1.43);face.position.y=.04;
  }
  for(const s of [-1,1]){
   for(let i=0;i<6;i++)dressedBlock(base,s*(2.96+i*2.27),8.51,5.31,.33,.89,.43,'ashlar','#e4decb');
   dressedBlock(base,s*8.81,8.98,5.31,11.79,.20,.49,'ashlar','#dedac8',3.8);
   for(const dz of [7.85,10.75]){
    const bed=landmarkGroup(base,s*6.0,0,dz),y=groundAt(base.position.x+s*6,base.position.z+dz)-base.position.y;
    dressedBlock(bed,0,y+.22,0,3.3,.52,2.63,'ashlar','#a6ad9e');
    dressedBlock(bed,0,y+.52,0,3.09,.13,2.41,'earth','#736f52');
    for(const v of [-.73,.73]){landmarkBoulder(bed,v,y+.96,0,.81,.72,.89,'shrub','#829469',v);gardenFern(bed,v,y+.59,.74,.65,dz+v);}
   }
  }
  const [x,z]=JRPG_LAYOUTS46.highmere.courts[0],f=landmarkGroup(world,x,groundAt(x,z)+.84,z);
  landmarkDrum(f,0,0,0,.46,.30,1.22,'wall','#d3c8a9');landmarkDrum(f,0,1.12,0,.32,.97,.42,'wall','#d8cdb4');
  landmarkDrum(f,0,1.53,0,.88,.88,.03,'window','#8faeb1');landmarkDrum(f,0,1.53,0,.18,.06,.47,'bronze','#ad9b75');
 }
 if(key==='alder'){
  const [x,z]=JRPG_LAYOUTS46.alder.courts[0],tree=landmarkGroup(world,x,groundAt(x,z)+.84,z);
  // The meeting tree occupies an island that actually defines the fork in
  // the road. Seats look inward from its outer rim as in the roadside study.
  landmarkDrum(tree,0,-.73,0,3.89,3.76,.68,'wall','#a8aa96',30);
  landmarkDrum(tree,0,-.08,0,3.83,3.78,.17,'wall','#c3c1ac',30);
  landmarkDrum(tree,0,.07,0,3.54,3.54,.11,'earth','#77765a',30);
  landmarkTree(tree,0,.0,9.04);
  // Separate the crown into outward-growing scaffold branches above the seating.
  for(let j=0;j<7;j++){
   const a=j*2.4,r=2.55+.43*Math.sin(j*1.87),u=r*Math.cos(a),v=r*Math.sin(a),h=5.67+.58*Math.sin(j*1.4);
   boundTimber(tree,[V3(.06,2.01,.04),V3(u*.36,3.46,v*.39),V3(u*.65,h-.59,v*.69),V3(u,h,v)],.24,false);
   for(let k=0;k<3;k++){
    const t=a+k*2.40,leaf=landmarkPiece(tree,branchSpray66(11+(j+k)%7),'leafSpray',k===1?'#a3ae77':'#8c9b63',u+.69*Math.sin(t),h+.48*k,v+.69*Math.cos(t),2.05,1.15,1.86);leaf.rotation.y=t;
   }
  }
  for(let j=0;j<9;j++){
   const a=j*2.399+.32,r=2.25+.61*Math.sin(j*2.12),dx=Math.cos(a)*r,dz=Math.sin(a)*r,ey=4.28+.67*(j%3);
   boundTimber(tree,[V3(.05,1.08,0),V3(dx*.25,2.65,dz*.30),V3(dx*.61,3.4,dz*.60),V3(dx,ey,dz)],.14,false);
   for(let k=0;k<3;k++){
    const offset=(k-1)*.60,leaf=landmarkPiece(tree,branchSpray66(11+(j+k)%7),'leafSpray',
     ['#819559','#a1af6d','#708a55'][(j+k)%3],dx+Math.sin(a)*offset,ey+.31*k,dz-Math.cos(a)*offset,1.60,1.19,1.47);
    leaf.rotation.y=a+k*.97;
   }
  }
  for(let i=0;i<22;i++){
   const a=TAU*i/22,r=2.75+.36*Math.sin(i*2.09),u=r*Math.sin(a),v=r*Math.cos(a);
   gardenFern(tree,u,.15,v,.91+.22*Math.sin(i),a);
   if(i%2===0)for(let j=0;j<4;j++)landmarkBoulder(tree,u+.24*Math.sin(j*2),.54+.11*(j%2),v+.21*Math.cos(j*2),.105,.13,.11,'cloth',i%3?'#b1a0ba':'#c7bb99',j);
  }
  for(let i=-5;i<=5;i++){
   const zz=i*.64,extent=Math.sqrt(3.64*3.64-zz*zz);
   obstacle(x,z+zz,extent*2,.65,'meeting-tree island');
  }
  for(let i=0;i<6;i++){
   const a=i*2.40,u=V3(Math.cos(a)*2.05,4.85+.42*(i%3),Math.sin(a)*1.84);
   boundTimber(tree,[V3(0,1.62,0),V3(u.x*.48,3.19,u.z*.37),u],.15,false);
   const leaves=landmarkPiece(tree,branchSpray66(17),'leafSpray',i%2?'#a0b884':'#b4c18a',u.x,u.y,u.z,1.52,1.13,1.53);leaves.rotation.y=a;
  }
  for(const a of [.32,2.42,4.52]){
   gardenFern(tree,Math.sin(a)*1.05,.13,Math.cos(a)*1.05,.78,a);
   const seat=landmarkGroup(tree,Math.sin(a)*4.16,-.77,Math.cos(a)*4.16,a);
   obstacle(x+Math.sin(a)*4.16,z+Math.cos(a)*4.16,1.95*Math.abs(Math.cos(a))+.57*Math.abs(Math.sin(a)),1.95*Math.abs(Math.sin(a))+.57*Math.abs(Math.cos(a)),'stone bench');
   for(const s of [-1,1]){dressedBlock(seat,s*.68,.22,0,.33,.44,.50,'ashlar','#b7b2a3');}
   dressedBlock(seat,0,.51,0,1.95,.16,.57,'wood','#b39e7d');box(0,1.0,-.23,1.88,.23,.13,'wood','#a08b70',seat);
  }
 }
 return result;
};
const quayBeforeTradeArt=harborGardens15;
const shelterBeforeTradeArt=addAtlasFacility18;
addAtlasFacility18=function(...args){
 const key=activeScene?.key;
 if(!['fern','alder'].includes(key))return shelterBeforeTradeArt(...args);
 if(world.userData.facility18)return;
 const plot=JRPG_LAYOUTS46[key].houses.find(h=>key==='fern'?h[5]==='pavilion':h[5]==='stores'&&h[2]>15);
 const group=world.userData.buildings.find(o=>o.userData.regionalRole===(key==='fern'?'pavilion':'covered stores')&&Math.abs(o.position.x-plot[0])<3);
 const x=group?.position.x??plot[0],z=group?.position.z??plot[1];
 world.userData.facility18={x,z,y:groundAt(x,z),w:plot[2],d:plot[3],name:FACILITIES18[key].name,group,existing:true};
};
function fitHarborHull(boat,tender){
 // Surveyed half-sections shape the planks, deck and cap rail together.
 const stations=[[-5.80,.035,2.66],[-5.23,.70,2.38],[-4.29,1.40,2.14],[-2.72,1.88,1.98],[-.61,2.07,1.92],[1.67,2.02,1.97],[3.43,1.76,2.14],[4.45,1.22,2.32],[5.13,.28,2.52]];
 for(const child of [...boat.children])if(child!==boat.userData.sail)boat.remove(child);
 function skin(pos,uv,idx,surface,tone){
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(geo,craftSurface(surface,tone),0,0,0,boat);
 }
 const deckV=[],deckUv=[],deckTri=[];
 for(const side of [-1,1]){
  for(let plank=0;plank<6;plank++){
   const pos=[],uv=[],idx=[];
   for(const [k,[z,half,h]] of stations.entries()){
    for(const t of [plank/6,(plank+1)/6]){
     const w=half*(.18+.85*Math.sin(t*1.45)),y=.13+(h-.13)*t;
     pos.push(side*w,y,z);uv.push(z/4.6,plank*.23+t*.49);
    }
    if(k){const i=k*2;idx.push(i-2,i-1,i,i,i-1,i+1);}
   }
   skin(pos,uv,idx,'waxedOak',plank===4?'#826949':plank%2?'#c3a584':'#b29270');
  }
  const rail=stations.map(([z,w,h])=>V3(side*w,h+.05,z));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),32,.096,6,false),craftSurface('agedOak','#b89a77'),0,0,0,boat);
 }
 for(const [i,[z,w,h]] of stations.entries()){
  deckV.push(-w*.96,h-.19,z,w*.96,h-.19,z);deckUv.push(-w/2.3,z/4.4,w/2.3,z/4.4);
  if(i){const n=i*2;deckTri.push(n-2,n,n-1,n,n+1,n-1);}
 }
 skin(deckV,deckUv,deckTri,'agedOak','#c3ad89');
 if(tender){
  boat.userData.sail.clear();
  for(const z of [-2.65,-.48,1.64,3.42])dressedBlock(boat,0,2.13,z,z>3?2.43:3.20,.135,.57,'planedOak','#af9b7e',1.63);
  for(const side of [-1,1]){
   const a=V3(side*.60,2.43,-3.74),b=V3(side*1.39,2.25,2.52);beam(a,b,.062,'wood','#b5a282',boat);
   const blade=dressedBlock(boat,b.x,2.24,3.02,.255,.092,1.19,'agedOak','#a58c69',1.44);blade.rotation.y=.12*side;
   landmarkHoop(boat,side*1.92,2.15,-.52,.121,.033,'metal','#82877f');
  }
  return;
 }
 landmarkDrum(boat,0,1.77,0,.139,.088,7.85,'wood','#a98b61',12);
 for(const h of [4.39,8.05])beam(V3(-2.03,h,.06),V3(2.03,h,.06),.080,'wood','#8e795c',boat);
 for(const z of [-3.57,2.77])dressedBlock(boat,0,2.12,z,2.33,.15,.35,'waxedOak','#b2a087',1.41);
 for(let i=0;i<4;i++)landmarkHoop(boat,-.83,2.08+.049*i,-2.43,.34+i*.043,.039,'canvas86','#b89970').rotation.x=Math.PI/2;
 const head=V3(0,8.98,-.23),tack=V3(0,2.70,-5.49),clew=V3(1.38,3.07,-1.25);
 const verts=[],uv=[],tri=[],N=9,index=(a,b)=>a*(N+1)-a*(a-1)/2+b;
 for(let a=0;a<=N;a++)for(let b=0;b<=N-a;b++){
  const u=a/N,v=b/N,t=1-u-v,p=head.clone().multiplyScalar(t).addScaledVector(tack,u).addScaledVector(clew,v);p.x+=.47*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
  verts.push(...p.toArray());uv.push(v,u);if(a+b<N){const l=index(a,b),r=index(a+1,b),q=index(a,b+1);tri.push(l,r,q);if(a+b<N-1)tri.push(q,r,index(a+1,b+1));}
 }
 skin(verts,uv,tri,'loomLinen','#fff9ee');beam(tack,head,.034,'canvas86','#c0b493',boat);
}

const boatBeforeTradeArt=harborBoat15;
harborBoat15=function(x,z,scale){
 const boat=boatBeforeTradeArt(x,z,scale);if(activeScene?.key!=='harbor'||!boat?.userData.sail)return boat;
 const shell=boat.userData.sail,cloth=shell.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry');if(!cloth)return boat;
 fitHarborHull(boat,scale<.8);if(scale<.8)return boat;
 const geo=new THREE.PlaneGeometry(3.7,3.8,16,12),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/3.7+.5,v=.5-p.getY(i)/3.8,belly=Math.sin(u*Math.PI);
  p.setXYZ(i,p.getX(i)*(1-.20*v),p.getY(i)-.25*belly*v,.10+.59*belly*Math.sin(Math.PI*v)+.08*belly*v);
 }
 geo.computeVertexNormals();cloth.geometry=geo;cloth.material=craftSurface('loomLinen','#fffaf0');
 for(const u of [.24,.50,.76]){
  const pts=[];for(let n=0;n<=9;n++){
   const v=n/9,b=Math.sin(u*Math.PI);pts.push(V3((u-.5)*3.7*(1-.2*v),6.1+(.5-v)*3.8-.25*b*v,.24+.59*b*Math.sin(Math.PI*v)+.08*b*v));
  }boundTimber(shell,pts,.016,false);
 }
 for(const s of [-1,1]){
  beam(V3(0,9.68,0),V3(s*1.72,2.61,-3.48),.040,'canvas86','#bca780',boat);
  beam(V3(0,9.61,0),V3(s*1.72,2.61,3.4),.039,'canvas86','#c8b394',boat);
  beam(V3(s*1.75,2.92,-4.20),V3(s*1.75,2.92,4.20),.065,'wood','#a58b6b',boat);
  for(const zz of [-4.10,-1.72,1.72,4.10])box(s*1.75,2.61,zz,.11,.63,.11,'wood','#8f755c',boat);
 }
 wrappedBale(boat,.46,2.02,2.87,1.32,.67,1.47,'#bfb094');
 return boat;
};
harborGardens15=function(){
 quayBeforeTradeArt();
 for(const [x,z,side] of [[280,harborQuayLine(280)-2,-1],[338,harborQuayLine(338)-2,1],[291,47.7,-1]]){
  const inland=z<50,y=harborGround15(x,z),offset=inland?1.67:side*(x===338?2.94:2.06);
  const g=landmarkGroup(world,x+offset,y,z);vergeStandard(g,0,0,0,side);mergeGroup(g);
 }
 const cargo=landmarkGroup(world,292,harborGround15(292,76),76);cargo.rotation.y=-.53;cargo.scale.setScalar(1.32);landmarkCrane(cargo);
 for(const pier of world.userData.piers??[]){
  const deck=landmarkGroup(world,pier.x,pier.y,pier.z),count=Math.ceil(pier.d/.48),pitch=pier.d/count;
  for(let j=0;j<count;j++){
   const z=(j+.5)*pitch-pier.d/2,wz=pier.z+z,h=pierWalkHeight15(pier,wz)-pier.y;
   const plank=dressedBlock(deck,0,h+.012,z,pier.w-.04,.048,pitch-.023,'wood',['#9c8a71','#a3937b','#948675','#a99a80'][j%4],2.35);
   plank.rotation.x=-Math.atan2(pierWalkHeight15(pier,wz+pitch*.5)-pierWalkHeight15(pier,wz-pitch*.5),pitch);
   if(h>.055)dressedBlock(deck,0,h*.50-.02,z,pier.w-.10,h+.03,pitch,'wood','#867c68',2.52);
  }
  for(const side of [-1,1]){
   const edge=side*(pier.w*.5+.10);
   dressedBlock(deck,edge,-.47,0,.29,.47,pier.d+.12,'wood','#756e5e',2.65);
   for(let j=2;j<pier.d-1;j+=3){
    const z=j-pier.d*.5;
    dressedBlock(deck,edge,-.82,z,.42,2.71,.47,'wood','#716d5c',2.17);
    for(const y of [.19,.32])landmarkHoop(deck,edge,y,z,.28,.045,'canvas86','#b6a380').rotation.x=Math.PI/2;
    beam(V3(edge,-1.15,z),V3(edge,-.35,z+1.55),.105,'wood','#746b59',deck);
   }
  }
 }
 for(const wx of [286,315,327,351,359]){
  const hook=landmarkGroup(world,wx,1.76,harborQuayLine(wx)-.23);
  landmarkDrum(hook,0,0,0,.34,.26,.52,'metal','#767c78',12);
  landmarkDrum(hook,0,.47,0,.37,.35,.13,'metal','#909486',12);
  for(let i=0;i<4;i++)landmarkHoop(hook,.64,.065+i*.037,-.56,.30+i*.042,.046,'canvas86','#ae9d7a').rotation.x=Math.PI/2;
 }
 // Hawsers lead from the two berthed boats to the nearest piling. The small
 // cutter out in the bay is at anchor and has no line across the fairway.
 for(const [bow,post] of [[[296.8,2.20,91.2],[301.4,1.95,88]],[[296.8,2.20,98.2],[301.4,1.95,97]],[[346.8,2.64,89.5],[341.1,1.95,88.5]],[[346.8,2.64,98.4],[341.1,1.95,97.5]]]){
  const a=V3(...bow),b=V3(...post),mid=a.clone().lerp(b,.5);mid.y-=.56;
  const rope=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,mid,b]),12,.055,5,false),craftSurface('reed','#b4a786'),0,0,0,world);
  rope.name='Mooring hawser';
 }
 const wash=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:windUniforms.time},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t;void main(){float along=v.y*4.0;vec2 p=vec2(v.x,fract(along)-.5);float phase=t*.58+floor(along)*2.37;float arc=length(vec2(p.x*.93,p.y*2.6))+.045*sin(along*6.+phase);float line=pow(.5+.5*cos(arc*19.-phase),8.);float fade=(1.-smoothstep(.16,.92,arc))*smoothstep(.04,.22,v.x)*smoothstep(.0,.055,v.y)*smoothstep(.0,.055,1.-v.y);gl_FragColor=vec4(.62,.75,.73,.18*fade*line);}`});
 for(const pier of world.userData.piers??[])for(const side of [-1,1]){
  const plane=new THREE.PlaneGeometry(1.85,12);plane.rotateX(-Math.PI/2);
  const strip=mesh(plane,wash,pier.x+side*(pier.w/2+.91),.065,pier.z+2.15,world);if(side<0)strip.rotation.y=Math.PI;
  strip.name='Water lapping against pilings';strip.userData.dynamicFX=true;strip.castShadow=strip.receiveShadow=false;
 }
 const wheel=landmarkGroup(cargo,-.57,1.70,.60);landmarkHoop(wheel,0,0,0,.77,.095,'wood','#a88a64');
 // Low lighters are tied alongside the stone quay; leave both main pier
 // approaches and the open shipping lane free.
 for(const [xx,zz,h] of [[-1.70,-.64,.85],[-2.16,.66,.70],[-1.75,-.64,.67]]){const y=h===.67?.85:0;wrappedBale(cargo,xx,y,zz,1.50,h,1.19,'#b9b099');}
 for(let i=0;i<6;i++){const a=i*Math.PI/6;beam(V3(Math.cos(a)*.72,Math.sin(a)*.72,0),V3(-Math.cos(a)*.72,-Math.sin(a)*.72,0),.048,'wood','#a7865e',wheel);}
 const nets=landmarkGroup(world,346,harborGround15(346,77),77);
 for(const x of [-2.2,2.2])box(x,1.54,0,.16,3.08,.16,'wood','#9c805e',nets);
 for(let i=0;i<=12;i++){const t=i/12,x=-2.2+4.4*t,drop=Math.sin(t*Math.PI)*.49;beam(V3(x,2.87-drop,0),V3(x*.95,1.12-drop,.22),.022,'canvas86','#b4ab91',nets);}
 for(let j=0;j<=6;j++){const t=j/6;const pts=[];for(let i=0;i<=6;i++){const u=i/6;pts.push(V3((-2.2+u*4.4)*(1-t*.05),2.87-t*1.75-Math.sin(u*Math.PI)*.49,t*.22));}boundTimber(nets,pts,.027,false);}
 for(const x of [304,338])for(const s of [-1,1]){const bollard=landmarkGroup(world,x+s*(x===304?2.35:2.8),1.62,89);landmarkDrum(bollard,0,0,0,.2,.18,.95,'wood','#957b5c');for(const y of [.55,.66,.77])landmarkHoop(bollard,0,y,0,.21,.043,'canvas86','#bfa980').rotation.x=Math.PI/2;}
};
