// The existing village plots lead into full-size woodland rooms. New scene IDs
// coexist with the retired fernShop save alias.
const fernRoomSpecs={
 fernCanopyInn:{name:'Fern Hollow Inn',type:'inn',sub:'Guest hall and private bedrooms',staff:[-.62,-5.78],customer:[-.62,-2.54],hearth:[-6.65,1.85,-5.35]},
 fernHollowSmithy:{name:'Fern Hollow Smithy',type:'shop',category:'equipment',sub:'Forge and outfitter',staff:[4.97,-4.73],customer:[4.97,-1.45],hearth:[-5.95,1.8,-5.45]},
 fernHollowSupplies:{name:'Fern Hollow Supplies',type:'shop',category:'supplies',sub:'Provisions for the woodland road',staff:[4.81,-4.78],customer:[4.81,-1.48]}
};
for(const [id,spec] of Object.entries(fernRoomSpecs)){
 INTERIORS[id]={...spec,poi:'fern',bounds:[-10.1,spec.type==='inn'?18.45:10.1,-14.02,7.65]};SCENES[id]={name:spec.name,sub:spec.sub,view:'interior',kit:spec.type,seed:741,path:[],interact:[]};brookRooms66.add(id);
}
// Adzed poles keep their grain lengthwise around bends. Tapered forks and
// wound lashings break up the silhouette of the coopered ceiling.
function hallTimber(parent,points,r,lash=false){
 const curve=new THREE.CatmullRomCurve3(points);
 const geo=new THREE.TubeGeometry(curve,Math.max(12,points.length*4),r,10,false);
 const uv=geo.attributes.uv;
 for(let k=0;k<uv.count;k++){const u=uv.getX(k),v=uv.getY(k);uv.setXY(k,v*1.85,u*curve.getLength()*.31);}
 mesh(geo,craftSurface('agedOak','#c3b7a2'),0,0,0,parent);
 if(lash)for(const t of [.16,.50,.84]){
  const at=curve.getPointAt(t),axis=curve.getTangentAt(t),joint=landmarkGroup(parent,at.x,at.y,at.z);
  joint.quaternion.setFromUnitVectors(V3(0,1,0),axis);
  const coils=[];for(let j=0;j<=54;j++){
   const a=j*TAU/12;coils.push(V3((r+.043)*Math.cos(a),(j/54-.5)*r*1.43,(r+.043)*Math.sin(a)));
  }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coils),54,.032,5,false),craftSurface('agedOak','#968674'),0,0,0,joint);
 }
}
function hallFrame(g,forge){
 // An open south wall lets the camera look under the full-length coopered roof.
 const point=(a,z)=>V3(10.30*Math.sin(a),3.98+4.80*Math.cos(a),z);
 const staves=30,end=Math.PI/2;
 const tympanum=new THREE.Shape();tympanum.moveTo(-10.30,4.03);
 for(let j=1;j<=48;j++){const angle=-Math.PI/2+j*Math.PI/48;tympanum.lineTo(10.30*Math.sin(angle),4.03+4.80*Math.cos(angle));}
 tympanum.closePath();
 const gable=new THREE.ShapeGeometry(tympanum,24),guv=gable.attributes.uv,gp=gable.attributes.position;
 for(let i=0;i<guv.count;i++)guv.setXY(i,(gp.getX(i)+10.30)/20.60,(gp.getY(i)-4.03)/4.80);
 mesh(gable,craftSurface('basketReed','#b4a68c'),0,0,-7.54,g);
 // The truss follows the inside face of the gable and ends at the collar.
 hallTimber(g,[V3(-8.53,5.95,-7.25),V3(-5.12,7.28,-7.25),V3(0,8.40,-7.25),V3(5.12,7.28,-7.25),V3(8.53,5.95,-7.25)],.13);
 for(const x of [-7.88,-5.68,-2.49,0,2.49,5.68,7.88]){
  const h=4.03+4.75*Math.sqrt(1-(x/10.3)**2);
  dressedBlock(g,x,(h+4.08)/2,-7.36,.13,h-4.08,.18,'agedOak','#afa38a',1.9);
 }
 for(let i=0;i<staves;i++){
  const a=point(-end+i*Math.PI/staves,0),b=point(-end+(i+1)*Math.PI/staves,0);
  const plank=dressedBlock(g,(a.x+b.x)/2,(a.y+b.y)/2,-.40,Math.hypot(b.x-a.x,b.y-a.y)+.022,.13,15.34,'basketReed',['#c6b69c','#cab89b','#c5b499'][i%3],2.06);
  plank.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);plank.castShadow=false;
 }
 for(const z of [-7.41,-4.10,-.66,2.87,6.81]){
  const arc=Array.from({length:15},(_,i)=>point(-end+Math.PI*i/14,z));
  for(const p of arc)p.y-=.17;
  hallTimber(g,arc,.24,true);
  for(const sign of [-1,1]){
   if(activeScene.key==='fernCanopyInn'&&sign===1&&z<3.45)continue;
   const x=sign*9.76;
   hallTimber(g,[V3(x,.18,z),V3(x,2.44,z),V3(sign*9.48,4.65,z),V3(sign*8.68,5.86,z)],.29,true);
   hallTimber(g,[V3(x,3.04,z),V3(sign*9.04,4.21,z+.18),V3(sign*8.28,5.51,z+.33),V3(sign*7.03,6.86,z+.32)],.15);
   dressedBlock(g,x,.30,z,.59,.58,.68,'ashlar','#aaa496',1.7);
  }
 }

 for(const side of [-1,1]){
  if(activeScene.key==='fernCanopyInn'&&side===1)continue;
  for(const z of [.35,5.15])boundTimber(g,[V3(side*9.94,.15,z),V3(side*9.86,3,z),V3(side*9.23,5.35,z),V3(side*8.02,6.65,z)],.18);
  for(const z of [-4.28,.35]){const end=side*9.16;beam(V3(end,5.20,z),V3(end,5.20,z+4.36),.095,'wood','#b1976f',g);}
  for(const y of [.41,2.01])box(side*9.75,y,-.05,.20,.19,15.0,'wood','#a48b69',g);
  const lining=landmarkGroup(g,side*9.8,0,-.07,-side*Math.PI/2);
  for(const zz of [-5.48,-1.90,1.68,5.26]){
   dressedBlock(lining,zz,1.24,0,3.39,1.39,.16,forge?'ashlar':'reed',forge?'#a5a398':'#bbae92',2.55);
   box(zz-1.72,1.24,.12,.16,1.56,.19,'wood','#9c8264',lining);
  }
  for(const z of [-4.28,.35,5.15]){
   boundTimber(g,[V3(side*9.56,3.50,z),V3(side*9.22,4.65,z),V3(side*8.40,5.69,z),V3(side*7.72,5.98,z)],.13);
  }
 }
 for(const x of [-7.36,-3.72,3.72,7.36]){
  const w=3.12,h=1.35;
  dressedBlock(g,x,5.10,-7.35,w,h,.16,'reed','#938a73',2.15);
  for(const dir of [-1,1])for(let k=-4;k<=4;k++){
   const x0=Math.max(-w/2,k*.44-h/2),x1=Math.min(w/2,k*.44+h/2);
   if(x1>x0)beam(V3(x+x0,5.10+dir*(x0-k*.44),-7.20),V3(x+x1,5.10+dir*(x1-k*.44),-7.20),.024,'darkWood','#93816b',g);
  }
 }
 const pediment=landmarkGroup(g,0,4.86,-7.07);
 const arch=new THREE.Shape();arch.moveTo(-2.94,0);arch.lineTo(-2.94,.54);
 arch.quadraticCurveTo(-1.62,1.79,0,1.93);arch.quadraticCurveTo(1.62,1.79,2.94,.54);arch.lineTo(2.94,0);arch.closePath();
 const board=new THREE.ExtrudeGeometry(arch,{depth:.15,bevelEnabled:true,bevelSegments:2,bevelSize:.045,bevelThickness:.04});
 const bp=board.attributes.position,bu=board.attributes.uv;
 for(let i=0;i<bp.count;i++)bu.setXY(i,clamp((bp.getX(i)+2.94)/5.88,.002,.998),clamp(bp.getY(i)/1.93,.002,.998));
 mesh(board,craftSurface('carvedFern','#e1d6bd'),0,0,0,pediment);
 for(const y of [.10,.29])box(0,y,.18,5.94,.10,.15,'darkWood','#746052',pediment);
 for(const s of [-1,1]){
  hallTimber(pediment,[V3(s*2.91,.54,.19),V3(s*2.15,1.13,.20),V3(s*1.12,1.65,.20),V3(0,1.91,.20)],.057);
 }

}
function fernCounter(x,z,w){
 const g=landmarkGroup(world,x,0,z),segments=9,r=w*.5;
 const nose=u=>.48+.72*(1-u*u);
 function apron(y,h,lip,tone){
  const shape=new THREE.Shape();shape.moveTo(-r-lip,.78+lip);shape.lineTo(r+lip,.78+lip);
  for(let i=0;i<=segments;i++){
   const u=1-2*i/segments;shape.lineTo(u*(r+lip),-nose(u)-lip);
  }
  shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelThickness:.035,bevelSize:.04,bevelSegments:2});
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+r)/(2*r),(p.getY(i)+1.24)/2.04);
  geo.rotateX(-Math.PI/2);
  // Place the actual top in the room's support layer so the normal prop
  // support and placement checks can raycast it along with other tabletops.
  if(y>1){const top=mesh(geo,craftSurface('planedOak',tone),x,y,z,world);top.name='Polished counter top';}
  else mesh(geo,craftSurface('planedOak',tone),0,y,0,g);
 }
 const inn=activeScene.key==='fernCanopyInn',smith=activeScene.key==='fernHollowSmithy';
 apron(.12,.15,.01,'#aea28a');apron(1.40,.11,.17,'#d4c9ad');
 // Collision follows the curved counter edge and the staff-side return.
 for(let i=0;i<segments;i++){const u=-1+(2*i+1)/segments,front=nose(u);obstacle(x+u*r,z+(front-.78)*.5,w/segments,front+.78,'merchant counter');}
 const bays=3;
 for(let j=0;j<bays;j++){
  const lo=-1+j*2/bays,hi=lo+2/bays,mid=(lo+hi)*.5,half=r/bays;
  const panel=landmarkGroup(g,mid*r,.0,nose(mid)-.30,Math.atan(1.44*mid/r));
  dressedBlock(panel,0,.66,-.19,half*1.93,1.08,.18,smith?'waxedOak':'basketReed',inn?'#bdb193':'#aa9d81',1.62);
  boundTimber(panel,[V3(-half*.96,.26,.22),V3(-half*.83,.70,.20),V3(-half*.52,1.02,.20),V3(0,1.20,.18),V3(half*.58,1.03,.20),V3(half*.86,.69,.20),V3(half*.96,.27,.22)],.106,false);
  dressedBlock(panel,0,1.30,.13,half*2.07,.15,.22,'scrollingCarving','#b8ab8c',1.91);
  for(const s of [-1,1]){
   landmarkDrum(panel,s*half*.96,.20,.16,.112,.102,1.12,'bark','#9e8d70',10);
   dressedBlock(panel,s*half*.96,.23,.16,.32,.19,.34,'ashlar','#b9b3a3');
  }
 }
 for(const s of [-1,1]){
  dressedBlock(g,s*(r-.10),.78,-.19,.18,1.19,1.26,'agedOak','#ad9c80',1.62);
  dressedBlock(g,s*(r-.18),.77,-.69,.24,1.25,.24,'agedOak','#94816c',1.52);
 }
}
function guestCurtain(g,x,z,sign){
 const geo=new THREE.PlaneGeometry(1,1,20,18),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)+.5,v=.5-pos.getY(i),tie=.57;
  const spread=1-Math.cos(Math.PI*.5*Math.min(1,Math.abs(v-tie)/(v<tie?tie:1-tie)));
  const top=2.79+1.04*Math.sin(u*1.55),bottom=.15+.06*Math.cos(u*17);
  const xx=.03+u*(.14+(.96-.16*v)*spread);
  const y=v<tie?mix(top,1.54,v/tie):mix(1.54,bottom,(v-tie)/(1-tie));
  pos.setXYZ(i,sign*xx,y,.055+.084*Math.cos(u*TAU*4)*(.28+spread)+.12*Math.sin(v*Math.PI));
 }
 geo.computeVertexNormals();
 const drape=craftSurface('ivoryDrape','#fff7e5');drape.emissive.set('#777465');drape.emissiveIntensity=.58;drape.side=THREE.DoubleSide;
 mesh(geo,drape,x,0,z,g);
 const cord=landmarkHoop(g,x+sign*.10,1.54,z+.16,.117,.023,'canvas86','#bca779');cord.rotation.x=Math.PI/2;
 hallTimber(g,[V3(x+sign*.15,1.55,z+.21),V3(x+sign*.27,1.40,z+.24),V3(x+sign*.28,1.24,z+.21)],.018);
}
function canopyHearth(g,x,z,forge){
 const bed=landmarkGroup(g,x,0,z);
 masonryHearth163(bed,{key:'hearth29',tint:forge?'#929088':'#b7a28a',forge,region:'fern',scale:forge?1.75:1.53});
 // The hearth kit ends at its fourth masonry course. The throat, shoulder
 // and stack share its centre line and penetrate the actual curved roof.
 const flueZ=z-.72,roof=3.98+4.80*Math.sqrt(1-Math.pow(x/10.30,2));
 const throat=5.17,shoulder=6.30,w=forge?3.18:3.36,d=1.39,shaft=forge?1.39:1.54;
 // Tie the back of the firebox into the masonry party wall. This also
 // closes the former sightline to furniture in the room beyond.
 const back=-7.56,face=flueZ-.43;
 dressedBlock(g,x,throat*.50,(back+face)*.5,w,throat,face-back,'laidFlags','#aaa493',2.38);
 const hood=new THREE.BufferGeometry(),v=[],uv=[];
 for(const [a,b] of [[[1,1],[-1,1]],[[-1,1],[-1,-1]],[[-1,-1],[1,-1]],[[1,-1],[1,1]]]){
  for(const [t,upper] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
   v.push(t[0]*(upper?shaft:w)*.50,upper?shoulder:throat,t[1]*(upper?1.22:d)*.50);
   uv.push(t===a?0:1,upper?1:0);
  }
 }
 hood.setAttribute('position',new THREE.Float32BufferAttribute(v,3));hood.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));hood.computeVertexNormals();
 mesh(hood,craftSurface('cutLimestone','#b9b5a4'),x,0,flueZ,g);
 const ceiling=roof+.73;
 dressedBlock(g,x,(ceiling+shoulder)*.5,flueZ,shaft,ceiling-shoulder+.04,1.22,'cutLimestone','#b9b5a4',1.58);
 dressedBlock(g,x,shoulder-.04,flueZ,shaft+.13,.14,1.34,'laidFlags','#aba795',1.18);
 (world.userData.flues??=[]).push({hearth:[x,z],flue:[x,flueZ],base:throat,shoulder,roof,cap:ceiling});
 world.userData.roomFlame29=environmentFire163(world,forge?'forge':'inn',x,.43,z+.10,forge?1.55:1.02);
 world.userData.roomHearth29=V3(x,1.8,z+1.3);obstacle(x,z,forge?5.74:4.98,forge?2.88:2.49,'stone hearth');
}
function innFixtures(g){
 canopyHearth(g,-6.65,-5.45,false);fernCounter(-.61,-4.03,5.46);
 // Built-in wall storage continues behind the desk and ends at the chimney.

 for(const x of [-1.60,-.81,-.02,.77,1.56])dressedBlock(g,x,2.24,-7.27,.77,4.36,.17,'planedOak','#b1a38c',1.52);
 dressedBlock(world,.02,3.65,-6.97,3.86,.15,.64,'agedOak','#c1b394',2.15);
 roomBooks29(-1.46,3.725,-6.92,5,9);
 dressedBlock(g,1.25,3.03,-6.79,.68,.97,.055,'sageLinen','#ddd8c0',0);
 const rack=landmarkGroup(g,.13,2.80,-6.85);box(0,0,0,3.35,.83,.13,'wood','#b99b77',rack);
 for(let i=0;i<6;i++){const x=(i-2.5)*.46;beam(V3(x,.11,0),V3(x,.15,.25),.046,'bronze','#cca866',rack);landmarkHoop(rack,x,-.10,.21,.12,.032);box(x,-.30,.21,.061,.24,.055,'bronze','#ceac68',rack);box(x+.051,-.38,.21,.13,.07,.06,'bronze','#ceac68',rack);}
 for(const side of [-1,1]){const page=roomPart66('Open guest register',-.72+side*.25,1.64,-3.98,.52,.10,.62,'plaster','#e4d4ad');page.rotation.z=side*.10;}
 roomPlant29(.99,1.55,-4.07,.88,true);roomLantern66(-2.24,1.55,-4.10);
 for(const [x,z,r] of [[-6.16,-.99,1.39],[-5.81,2.94,1.34]]){
  const carpet=mesh(new THREE.CircleGeometry(r*2.04,42),craftSurface('sageLinen','#b1a48b'),x,.023,z,g);carpet.rotation.x=-Math.PI/2;
  for(const rr of [1.87,1.97])landmarkHoop(g,x,.032,z,r*rr,.024,'canvas86','#ac9d81').rotation.x=Math.PI/2;
  roomTable29(x,z,r);
  const top=world.children.find(o=>o.isMesh&&o.position.x===x&&o.position.z===z&&o.position.y===1.05);
  if(top)top.material=craftSurface('planedOak','#b7a990');
 }
 // A woven banquette follows the inn wall, with separate cushions and an open aisle.
 const settle=landmarkGroup(g,-8.47,0,2.08);
 dressedBlock(settle,0,.41,0,1.02,.25,3.9,'agedOak','#958c76',1.93);
 dressedBlock(settle,-.46,.91,0,.17,1.16,3.90,'carvedFern','#a69a80',0);
 for(const v of [-1.30,0,1.30]){
  dressedBlock(settle,0,.60,v,.94,.17,1.23,'sageLinen','#aab094',2.22);
  dressedBlock(settle,0,.22,v,.66,.35,.19,'agedOak','#92836d',2);
 }
 obstacle(-8.47,2.08,1.05,3.92,'wall banquette');
 // A fitted boot stand and linen basket occupy the threshold return.
 const luggage=landmarkGroup(g,7.85,0,2.88);
 dressedBlock(luggage,0,.13,0,1.97,.20,.81,'agedOak','#937f65',1.55);
 for(const x of [-.64,-.31,.15,.48]){
  const leather=x>0?'#846443':'#6a5342';
  landmarkDrum(luggage,x,.23,-.12,.12,.153,x>0?.48:.64,'wood',leather,12);
  landmarkBoulder(luggage,x,.33,.07,.16,.14,.29,'wood',leather,x*.19);
  landmarkHoop(luggage,x,x>0?.70:.85,-.12,.143,.025,'wood','#ab9064').rotation.x=Math.PI/2;
 }
 obstacle(7.85,2.88,1.96,.8,'boot stand');
 const panel=landmarkGroup(g,-.61,.81,-2.79);
 for(let j=-4;j<=4;j++)for(const side of [-1,1]){
  const u=j*.26;beam(V3(u,-.35,0),V3(u+side*.49,.25,-.065),.032,'wood','#bdab86',panel);
 }
 fernCrest(panel,0,.09,.08,.34);
 guestWing(g);
 const mantel=landmarkGroup(g,-6.65,0,-5.45);
 dressedBlock(mantel,0,3.16,.38,4.58,.25,1.68,'ashlar','#9b9786');
 for(const s of [-1,1])dressedBlock(mantel,s*1.91,2.79,.75,.32,.64,.58,'ashlar','#888477');
 const keys=landmarkGroup(g,.1,0,-7.01);
 for(const s of [-1,1]){
  dressedBlock(keys,s*1.99,2.32,-.02,.25,3.52,.31,'wood','#88765d');
  dressedBlock(keys,s*1.71,3.70,.09,.67,.12,.42,'wood','#baab8b');
 }
 dressedBlock(keys,0,4.10,.02,4.18,.19,.57,'wood','#988366');
 for(let i=0;i<5;i++)roomBooks29(-1.64+i*.73,3.725,-6.91,2,4+i);
 dressedBlock(g,.12,.035,4.57,3.45,.055,2.03,'reed','#a49479',2.67);
 dressedBlock(g,.12,.070,4.57,3.18,.030,1.78,'sageLinen','#cfbfa2',0);
 for(const [x,z,size] of [[-8.56,-3.9,1.36]]){
  landmarkDrum(g,x,0,z,.36,.51,.67,'clay','#a08268');gardenFern(g,x,.63,z,size,x);
 }
 for(const s of [-1,1]){
  if(s<0)continue;
  const end=7.70;
  for(let i=0;i<5;i++){const frond=gardenFern(g,end+s*i*.28,5.92-i*.25,-4.25,1.08-i*.07,i*.9);frond.rotation.z=s*(1.52+i*.12);}
 }
}
function smithGrinder(g,x,z){
 const frame=landmarkGroup(g,x,0,z,-.38);
 for(const s of [-1,1]){
  for(const t of [-1,1])beam(V3(s*.55,.06,t*.53),V3(s*.46,1.19,0),.10,'darkWood','#7b6959',frame);
  box(s*.50,.40,0,.15,.16,1.02,'wood','#927957',frame);
 }
 const wheel=mesh(geo16('fern-grindstone',()=>new THREE.CylinderGeometry(.74,.74,.29,22)),detailedStone105('rockGranite'),0,1.16,0,frame);wheel.rotation.z=Math.PI/2;
 beam(V3(-.7,1.16,0),V3(.77,1.16,0),.079,'metal','#929b95',frame);
 beam(V3(.77,1.16,0),V3(.77,.87,.31),.054,'metal','#96958b',frame);beam(V3(.77,.87,.31),V3(.99,.87,.31),.071,'wood','#a79172',frame);
}
function smithFixtures(g){
 canopyHearth(g,-5.95,-5.45,true);anvil67(-5.14,-1.45);
 const trough=landmarkGroup(g,-8.34,0,-1.58);landmarkDrum(trough,0,0,0,.85,.96,.88,'wood','#a08564',14);landmarkDrum(trough,0,.89,0,.82,.83,.02,'window','#71959b',14);for(const y of [.19,.68])landmarkHoop(trough,0,y,0,.89,.06,'metal','#737b78').rotation.x=Math.PI/2;
 obstacle(-8.34,-1.58,1.95,1.95,'quenching tub');
 const displayBoard=landmarkGroup(g,4.72,0,-6.91);
 for(let j=0;j<7;j++)dressedBlock(displayBoard,(j-3)*.65,2.61,-.10,.62,3.60,.15,'agedOak',j%2?'#c6bda8':'#baaf96',1.84);
 for(const h of [1.09,3.89])dressedBlock(displayBoard,0,h,.024,4.71,.16,.21,'waxedOak','#bdad8d',1.66);
 for(const sign of [-1,1]){
  const mount=landmarkGroup(displayBoard,sign*.61,2.73,.24);mount.rotation.z=-sign*.92;
  const blade=new THREE.Shape();blade.moveTo(-.12,-.76);blade.lineTo(-.093,.88);blade.lineTo(0,1.28);blade.lineTo(.093,.88);blade.lineTo(.12,-.76);blade.closePath();
  mesh(new THREE.ExtrudeGeometry(blade,{depth:.065,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:'#c7cfca',emissive:'#697671',emissiveIntensity:.43,roughness:.53,metalness:.18}),0,0,0,mount);
  dressedBlock(mount,0,-.80,0,.61,.10,.13,'iron102','#a79c83');dressedBlock(mount,0,-1.04,0,.11,.42,.12,'waxedOak','#907761');landmarkBoulder(mount,0,-1.30,.03,.10,.09,.08,'bronze','#bda784');
 }

 fernCounter(4.97,-3.18,6.54);forgeTool66(3.42,1.55,-3.21,-.38);roomBooks29(6.66,1.55,-3.21,2,7);
 armorStand66(7.46,-5.85);
 const bench=landmarkGroup(g,8.57,0,-.33,Math.PI/2);
 dressedBlock(bench,0,.78,0,3.62,.20,.95,'planedOak','#9c9381',1.75);
 for(const u of [-1.46,1.46])dressedBlock(bench,u,.38,0,.21,.74,.76,'agedOak','#877d6b',1.56);
 for(let i=0;i<5;i++)dressedBlock(bench,(i-2)*.54,.94,0,.38,.12,.63,'iron102','#90999a',1.15);
 obstacle(8.57,-.33,.95,3.62,'tempering bench');
 const hammerBench=landmarkGroup(g,-6.62,0,2.87);
 for(const side of [-1,1]){
  for(const end of [-1,1])dressedBlock(hammerBench,side*1.42,.67,end*.46,.25,1.34,.28,'waxedOak','#817563',1.34);
  dressedBlock(hammerBench,side*1.42,.40,0,.19,.17,1.15,'agedOak','#a09077',1.7);
 }
 dressedBlock(hammerBench,0,.45,0,2.95,.21,.19,'waxedOak','#867866',2.3);
 for(let j=0;j<4;j++)dressedBlock(hammerBench,0,1.40,(j-1.5)*.34,3.55,.22,.334,'agedOak',j%2?'#9c907e':'#a69783',1.93);
 dressedBlock(hammerBench,.91,1.56,.07,.80,.10,.62,'iron102','#868a85',1.5);
 for(const end of [-1,1])for(const side of [-1,1]){
  const peg=landmarkDrum(hammerBench,side*1.40,1.512,end*.44,.043,.043,.014,'metal','#66675f',8);peg.material=craftSurface('iron102','#625f56');
 }
 forgeTool66(-6.18,1.62,2.87,.10);obstacle(-6.62,2.87,3.57,1.39,'smith workbench');
 for(let i=0;i<4;i++)roomPart66('Stack of iron billets',-7.50+i*.17,1.63,2.74,.14,.16,.76,'metal','#808d8d');
 roomPlant29(8.11,0,3.67,1.56);

 const apron=dressedBlock(g,-5.91,.055,-3.98,4.75,.10,2.49,'ashlar','#797b78',2.1);
 apron.name='Hearth apron';smithGrinder(g,-7.62,1.51);
 // A riveted, convex shield hangs in front of the sword board.
 const shield=landmarkGroup(g,4.62,3.02,-6.55);
 const bowl=new THREE.LatheGeometry([[.01,.27],[.28,.25],[.60,.19],[.88,.04],[.94,0],[.96,-.09]].map(([u,v])=>new THREE.Vector2(u,v)),32);
 bowl.rotateX(Math.PI/2);const steel=new THREE.MeshStandardMaterial({color:'#b9c4c2',emissive:'#62716d',emissiveIntensity:.40,roughness:.50,metalness:.13,side:THREE.DoubleSide});
 mesh(bowl,steel,0,0,0,shield);
 landmarkHoop(shield,0,0,.025,.92,.065,'bronze','#b5a17a');
 landmarkHoop(shield,0,0,.24,.38,.028,'bronze','#a99a78');
 const boss=mesh(geo16('smith-boss',()=>new THREE.SphereGeometry(.25,16,10)),material('metal','#a4aa9d'),0,0,.265,shield);boss.scale.z=.51;
 for(let i=0;i<12;i++){const a=TAU*i/12;landmarkBoulder(shield,.80*Math.sin(a),.80*Math.cos(a),.09,.042,.042,.036,'metal','#c0ab84',a);}
 for(let i=0;i<9;i++){
  const a=(i+.5)*Math.PI/9,wedge=dressedBlock(g,-5.95+1.27*Math.cos(a),1.37+1.13*Math.sin(a),-4.46,.49,.43,.52,'ashlar',i%3?'#87857b':'#a19b89',1.18);wedge.rotation.z=a-Math.PI/2;
 }
 for(const side of [-1,1])for(let i=0;i<3;i++)dressedBlock(g,-5.95+side*1.29,.41+i*.37,-4.46,.46,.34,.53,'ashlar','#858377',1.27);
 const apronMat=craftSurface('laidFlags','#b2afa1');apron.material=apronMat;
 const forgeMat=craftSurface('ashlar','#948e81');
 for(const [x,z,r] of [[-5.24,-1.63,2.19],[-5.8,2.80,1.66]]){
  const ring=landmarkHoop(g,x,.11,z,r,.049,'rock','#8f8876');ring.material=forgeMat;ring.rotation.x=Math.PI/2;
 }
 // Low ash bin next to the fire mouth, with a bellows nozzle feeding the hearth.
 const blast=landmarkGroup(g,-8.25,0,-4.68,.20);
 dressedBlock(blast,0,.24,0,1.14,.47,.95,'agedOak','#84735d',1.6);
 for(let i=0;i<4;i++)landmarkBoulder(blast,0,.50+i*.09,0,.56-i*.036,.14,.42,'hide','#7e6450',0);
 beam(V3(.27,.69,0),V3(1.05,.74,-.12),.078,'metal','#7d827d',blast);
 beam(V3(-.37,.85,0),V3(-.72,.96,.06),.065,'wood','#958363',blast);
 obstacle(-8.25,-4.68,1.14,.95,'forge bellows');
 const tools=landmarkGroup(g,-3.49,0,-6.97);tools.scale.x=.49;
 dressedBlock(tools,0,2.63,0,2.09,2.72,.16,'wood','#988068',2.1);
 for(let i=0;i<4;i++){
  const xx=(i-1.5)*.46,top=3.63-.18*(i%2);
  beam(V3(xx,top,.17),V3(xx-.10,top-1.12,.17),.049,'metal','#a09c90',tools);
  if(i%2===0)box(xx-.051,top-1.09,.17,.36,.19,.22,'metal','#9b9f99',tools);
  else for(const s of [-1,1])beam(V3(xx-.075,top-.57,.17),V3(xx+s*.14,top-1.25,.17),.033,'metal','#a4a299',tools);
 }
}
function produceBasket(g,x,z,tone,top=.02){
 const bowl=landmarkGroup(g,x,top,z),base=new THREE.LatheGeometry([[.31,0],[.41,.06],[.57,.39],[.56,.59],[.50,.61],[.49,.42]].map(([a,b])=>new THREE.Vector2(a,b)),16);
 mesh(base,craftSurface('reed','#beab88'),0,0,0,bowl);
 landmarkHoop(bowl,0,.56,0,.54,.045,'canvas86','#ceb287').rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){const a=i*2.40,r=i<8?.35:.17;landmarkBoulder(bowl,Math.cos(a)*r,.53+(i<8?0:.15),Math.sin(a)*r,.15,.15,.16,'fruit',tone,a);}
 if(top<.1)obstacle(x,z,1.16,1.16,'produce basket');
}
function supplyFixtures(g){
 stockedRoomShelf66(-6.82,-7.05,4.65,2);stockedRoomShelf66(-1.54,-13.62,4.55,1);stockedRoomShelf66(6.8,-7.05,4.70,5);
 fernCounter(4.81,-3.22,6.80);const cloth=landmarkGroup(g,4.81,0,-2.47);
 dressedBlock(cloth,0,.87,.096,2.35,1.34,.12,'embroidery','#e4d9bc',0);
 const scale=landmarkGroup(g,2.80,1.55,-3.25);
 landmarkDrum(scale,0,0,0,.35,.27,.13,'bronze','#a98b5d');box(0,.58,0,.09,1.04,.1,'bronze','#c49e68',scale);
 beam(V3(-.60,1.05,0),V3(.60,1.09,0),.044,'bronze','#b49667',scale);
 for(const s of [-1,1]){for(const dz of [-.20,.20])beam(V3(s*.56,1.07,0),V3(s*.56,.58,dz),.015,'bronze','#c4ab7f',scale);landmarkDrum(scale,s*.56,.51,0,.10,.28,.10,'bronze','#bc9b67');}
 roomRoll66(6.16,1.55,-3.28,.66);roomBooks29(7.10,1.55,-3.25,2,4);
 const stall=landmarkGroup(g,-7.63,0,-.71);
 dressedBlock(stall,0,1.07,0,2.86,.17,2.53,'agedOak','#a18d70',1.70);
 for(const side of [-1,1])for(const end of [-1,1])dressedBlock(stall,side*1.23,.51,end*1.06,.22,1.02,.24,'waxedOak','#9c8569');
 joineryPanel(stall,.05,.72,1.30,1.09,.66,'sageLinen','#adb5a0');
 obstacle(-7.63,-.71,2.86,2.53,'produce stall');
 for(const [x,z,color] of [[-8.27,-1.28,'#bc6250'],[-7.04,-1.28,'#b99a55'],[-8.27,-.12,'#81965a'],[-7.04,-.12,'#a97748']])produceBasket(g,x,z,color,1.158);
 for(const [x,z] of [[-8.42,2.11],[-7.32,2.24],[7.91,.96]])roomBag66(x,0,z,1.18);
 for(let i=0;i<7;i++){const x=-8.45+i*.66,y=5.04+.13*Math.cos(i*1.3);beam(V3(x,6.03,-5.28),V3(x,y,-5.28),.022,'canvas86','#b2a07a',g);for(let j=0;j<4;j++)landmarkBoulder(g,x+Math.cos(j*2)*.12,y-.21-j*.045,-5.28+Math.sin(j*2)*.12,.12,.34,.1,'shrub',i%3?'#879277':'#a4a380',i+j);}
 boundTimber(g,[V3(-8.46,6.04,-5.28),V3(-6.43,5.87,-5.28),V3(-4.44,6.04,-5.28)],.04,false);
 roomPlant29(8.83,0,3.04,1.49);


 const display=landmarkGroup(g,4.70,0,-3.71);
 // A linen drying cloth stretches between four real rafters. Its knotted
 // fringe follows the hem and the selvedges return to those same tie points.
 const ropePoint=(u,v)=>V3(-3.60+7.20*u,5.21+.60*v-.49*Math.sin(Math.PI*u)-.25*Math.sin(v*Math.PI)+.039*Math.sin(u*52)*(1-v*.4),1.32-2.64*v);
 const sail=new THREE.PlaneGeometry(1,1,44,16),sp=sail.attributes.position;
 for(let i=0;i<sp.count;i++){const u=sp.getX(i)+.5,v=sp.getY(i)+.5,r=ropePoint(u,v);sp.setXYZ(i,r.x,r.y,r.z);}
 sail.computeVertexNormals();mesh(sail,craftSurface('ivoryDrape','#dacbb4'),0,0,0,display);
 for(const u of [0,1])for(const v of [0,1]){
  const a=ropePoint(u,v),end=a.clone().add(V3(u?.33:-.33,.53,v?-.19:.16));beam(a,end,.047,'canvas86','#a68b67',display);
 }
 const hem=(u,t)=>{const a=ropePoint(u,0);a.y-=t*(.26+.15*Math.sin(Math.PI*u)**2+.12*Math.abs(Math.sin(u*2*Math.PI)));a.z+=.08*t;return a;};
 for(let row=0;row<4;row++)for(let j=0;j<36;j++){
  const u=(j+(row%2)*.5)/36,next=(j+(.5-row%2*.5))/36;
  const a=hem(u,row/4),b=hem(next,(row+1)/4);
  beam(a,b,.017,'canvas86','#cbb895',display);
  const other=next+(row%2?1:-1)/36;
  if(other>=0&&other<=1)beam(a,hem(other,(row+1)/4),.017,'canvas86','#cbb895',display);
 }
 for(const t of [0,1]){
  const pts=[];for(let j=0;j<=22;j++)pts.push(hem(j/22,t));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.034,6,false),craftSurface('basketReed','#c1ad8b'),0,0,0,display);
 }
 for(let j=0;j<36;j++){const a=hem((j+.5)/36,1),b=a.clone().add(V3(.021,-.09-.025*Math.sin(j*2.2),0));beam(a,b,.016,'canvas86','#d1c1a1',display);}
 for(let i=0;i<6;i++){
  const p=ropePoint((i+.6)/6,.14+.32*(i%2)),len=.40+.33*(i%3);beam(p,p.clone().add(V3(0,-len,0)),.036,'canvas86','#b5a481',display);
  const spray=gardenFern(display,p.x,p.y-len,p.z,.65+.20*(i%3),i*.87);spray.rotation.z=Math.PI-.1*Math.sin(i);
 }
 // Leather provisioner's sign, suspended from the wall beam over the till.
 const sign=landmarkGroup(g,4.68,3.42,-6.39),hide=craftSurface('waxedOak','#947557');
 const bag=new THREE.Shape();bag.moveTo(-.45,.37);bag.quadraticCurveTo(-.62,-.12,-.47,-.35);bag.quadraticCurveTo(0,-.49,.48,-.34);bag.quadraticCurveTo(.61,-.10,.44,.37);bag.closePath();
 mesh(new THREE.ExtrudeGeometry(bag,{depth:.09,bevelEnabled:true,bevelSize:.032,bevelThickness:.032,bevelSegments:1}),hide,0,0,0,sign);
 dressedBlock(sign,0,.14,.12,.80,.22,.04,'agedOak','#baa482',1.15);
 for(const v of [-1,1])beam(V3(v*.36,.33,0),V3(v*.47,.85,-.08),.029,'bronze','#947a59',sign);
 dressedBlock(sign,0,.87,-.09,1.35,.09,.15,'agedOak','#a28d6f');
 const seal=landmarkGroup(g,.78,.078,.52);seal.rotation.x=-Math.PI/2;seal.scale.setScalar(1.14);
 const scroll=[];
 for(let i=0;i<=52;i++){const t=i/52,a=.33+t*Math.PI*3.1,r=1.22*(1-t)+.094;scroll.push(V3(Math.cos(a)*r,Math.sin(a)*r,.009));}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scroll),52,.041,5,false),craftSurface('planedOak','#cebea0'),0,0,0,seal);
 for(const r of [1.40,1.49])landmarkHoop(seal,0,0,0,r,.030,'wood','#bcaa8a');
 for(let i=0;i<8;i++){const a=i*TAU/8,leaf=landmarkGroup(seal,Math.cos(a)*1.22,Math.sin(a)*1.22,.014);leaf.rotation.z=a;
  hallTimber(leaf,[V3(0,-.15,0),V3(.18,0,0),V3(.04,.19,0)],.025);
 }
 // Crockery and folded goods fill the side bays between window openings.
 for(const [side,z] of [[1,-2.92],[-1,.15]]){
  const rack=landmarkGroup(g,side*9.58,0,z,-side*Math.PI/2);
  for(const u of [-1.15,1.15])dressedBlock(rack,u,1.76,0,.13,3.48,.43,'agedOak','#94866e',1.68);
  for(const y of [1.68,2.69]){
   dressedBlock(rack,0,y,0,2.50,.14,.64,'planedOak','#b4a68b',1.54);
   for(let j=0;j<4;j++){
    const u=-.83+j*.56,rr=.15+.035*((j+side+2)%3);
    landmarkDrum(rack,u,y+.07,.025,rr*.63,rr,.19,'clay',j%2?'#b79c7b':'#9ca99f',14);
    landmarkDrum(rack,u,y+.26,.025,rr,rr*.73,.10,'clay',j%2?'#b79c7b':'#9ca99f',14);
   }
  }
 }
 // Stock occupies the shelf depth: folded bolts at the bottom, jars
 // at eye level and tied parcels above. Leave the stockroom door open.
 for(const [x,z,side] of [[-6.83,-6.64,-1],[6.80,-6.64,1]]){
  for(let i=0;i<6;i++){
   const xx=x+(i-2.5)*.65;
   for(let j=0;j<2+i%2;j++)dressedBlock(g,xx,.51+j*.17,z,.60,.16,.55,'sageLinen',['#89978a','#c2b493','#a08373'][(i+j)%3],1.4);
   if(i%2===0){landmarkDrum(g,xx,2.08,z,.19,.25,.37,'clay',side<0?'#ac926a':'#a0afa2',14);landmarkDrum(g,xx,2.45,z,.22,.17,.07,'wood','#a39078',14);}
  }
 }
 const draper=landmarkGroup(g,8.53,0,1.56,Math.PI/2);
 dressedBlock(draper,0,.48,0,3.8,.90,1.22,'wood','#a39273',2.33);
 for(let i=0;i<4;i++){
  const x=-1.28+i*.83;
  for(let j=0;j<2+(i%2);j++)dressedBlock(draper,x+.036*j,1.01+j*.14,0,.77,.139,1.09,j===1?'embroidery':'reed',['#a3afa0','#bfab8b','#a49179','#c3b293'][i],0);
 }
}
function fernWindowLight(g,forge){
 // Each soft-edged pool is cast from a modeled side-wall opening. The leads
 // divide the light into panes, which fade with the normal day/night cycle.
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{day:interior66.day},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float day;void main(){vec2 p=v;float edge=smoothstep(0.,.075,p.x)*smoothstep(0.,.075,1.-p.x)*smoothstep(0.,.09,p.y)*smoothstep(0.,.09,1.-p.y);vec2 lead=abs(fract(p*vec2(3.,4.))-.5);float bars=1.-smoothstep(.415,.495,max(lead.x,lead.y));gl_FragColor=vec4(.94,.82,.61,edge*(.019+.115*bars)*day);}`});
 for(const [side,z] of [[-1,-3.8],[-1,3.6],[1,2.9]]){
  const panel=landmarkGroup(g,side*9.85,3.5,z,-side*Math.PI/2);
  for(const dz of [-.47,.47])box(dz,0,0,.061,2.29,.09,'metal','#776f5d',panel);
  for(const y of [-.58,.58])box(0,y,0,1.48,.066,.09,'metal','#776f5d',panel);
  if(side>0)continue;
  const geo=new THREE.PlaneGeometry(1,1);const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){const u=p.getX(j)+.5,v=p.getY(j);p.setXYZ(j,side*(8.35-u*4.10),forge?.135:.096,z+.43+u*1.10+v*(1.79+u*.34));}
  m.side=THREE.DoubleSide;
  const light=mesh(geo,m,0,0,0,world);light.name='Daylight through the leaded panes';light.userData.dynamicFX=true;light.castShadow=light.receiveShadow=false;
 }
}
function fernFixtureContact(inn,forge){
 const contact=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){vec2 q=abs(v*2.-1.);float a=1.-smoothstep(.31,1.,pow(pow(q.x,3.)+pow(q.y,3.),.3333));gl_FragColor=vec4(.12,.105,.082,a*.34);}'});
 const pads=inn?[[-.18,-4.13,6.59,2.74],[-6.16,-.99,3.77,3.47],[-5.81,2.94,3.70,3.45]]:
  forge?[[4.97,-3.18,7.19,2.77],[-5.95,-5.45,5.65,3.28],[-6.62,2.87,4.52,2.38],[-5.14,-1.45,2.95,2.18]]:
  [[4.81,-3.22,7.53,2.77],[-7.53,-.88,4.15,3.56],[8.53,1.56,2.06,4.47],[-1.54,-7.06,4.92,1.85]];
 for(const [x,z,w,d] of pads){
  const mat=mesh(new THREE.PlaneGeometry(w,d),contact,x,.035,z,world);mat.rotation.x=-Math.PI/2;mat.castShadow=mat.receiveShadow=false;mat.userData.dynamicFX=true;
 }
}
function buildFernThreshold(g,forge,inn){
 // The camera looks through the open end of the hall. Seat the timberwork
 // into rubble footings and leave the full middle span for the entrance.
 for(const s of [-1,1]){
  const x=s*4.89,z=6.34,wing=landmarkGroup(g,x,0,z);
  for(let row=0;row<2;row++)for(let j=0;j<6;j++){
   const xx=s*(j*.62+.15),stone=dressedBlock(wing,xx,.23+row*.39,0,.62,.40,.80,'laidFlags',j%2?'#a8aaa1':'#b9b8aa',1.58);
   stone.rotation.y=.035*Math.sin(j+row);
  }
  if(inn||forge){
   const stem=landmarkDrum(wing,0,.58,0,.39,.32,1.42,'wood','#89745e',12);
   stem.material=craftSurface('silverCedar','#96836f');
   const loops=[];for(let j=0;j<=56;j++){const a=j*Math.PI/7;loops.push(V3(.355*Math.cos(a),1.47+j*.0032,.355*Math.sin(a)));}
   mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loops),56,.032,6,false),craftSurface('basketReed','#ab9471'),0,0,0,wing);
   hallTimber(wing,[V3(0,1.09,0),V3(s*1.43,1.52,.04),V3(s*2.55,1.96,-.13)],.14,true);
  }else hallTimber(wing,[V3(s*1.13,.54,0),V3(s*1.03,2.88,.04),V3(s*1.38,4.44,0),V3(s*2.07,5.60,-.23)],.31,true);
  hallTimber(wing,[V3(0,1.90,0),V3(s*.43,2.55,0),V3(s*1.36,2.70,.04)],.125);
  for(const yy of [1.02,1.67])hallTimber(wing,[V3(0,yy,0),V3(s*1.61,yy+.19,-.04),V3(s*3.28,yy+.51,-.14)],.088);
  obstacle(x+s*1.70,z,3.72,.80,'entrance wing wall');
  if(!forge){landmarkDrum(wing,s*.89,.82,0,.28,.44,.51,'clay','#918b70');gardenFern(wing,s*.89,1.30,0,1.13,s);}
 }
 for(let row=0;row<2;row++){
  const count=row?8:7,width=9.38,stoneWidth=width/count;
  for(let i=0;i<count;i++)dressedBlock(g,-width/2+(i+.5)*stoneWidth,.071,6.42+row*.72,stoneWidth-.019,.105,.735,'ashlar',i%3?'#c1bdb1':'#cac5b9',1.69);
 }
}
// Solid walls and their collision have the same footprint. A room opening is
// the gap between two jambs and the curved underside of a real lintel.
function fernWall(g,x,z,w,d,h,key='limePlaster',tone='#d0c8af'){
 dressedBlock(g,x,h*.5,z,w,h,d,key,tone,2.02);
 dressedBlock(g,x,.30,z,w+.05,.60,d+.05,'laidFlags','#a5a397',1.78);
 obstacle(x,z,w,d,'room wall');
}
function fernWindowBay(g,x,z,width,height,angle=0,mid=3.37){
 const group=landmarkGroup(g,x,0,z,angle);
 const glass=box(0,mid,-.12,width,height,.05,'window','#dddaca',group);
 glass.material=roomWindowMaterial66();glass.castShadow=false;glass.userData.dynamicFX=true;
 // Keep the live glazing outside the static room batch.
 world.attach(glass);world.userData.windows66.push(glass);
  // Branch tips lie against the lower side panes; the sky still changes
  // behind them through the existing live window material.
  if(angle&&height>2){
   for(let j=0;j<3;j++){
    const s=j%2?1:-1,xx=s*(.31+.13*j)*width,yy=mid-height*.34+.18*j;
    beam(V3(s*width*.48,yy-.34,.014),V3(xx*.65,yy+.28,.021),.023,'bark','#898979',group);
    const spray=landmarkPiece(group,branchSpray66(11),'leafSpray',j%2?'#9baa79':'#8c9f72',xx,yy+.20,.027,.47,.49,.035);
    spray.rotation.z=s*.26;
   }
  }
 for(const sign of [-1,1]){
  dressedBlock(group,sign*width*.5,mid,0,.15,height+.30,.44,'agedOak','#ab9981',1.52);
  dressedBlock(group,0,mid+sign*height*.5,0,width+.31,.15,.49,'agedOak','#bfac90',1.73);
 }
 for(const u of [-.25,0,.25])box(width*u,mid,.055,.055,height,.085,'metal','#776c58',group);
 for(const q of [-.25,.15])box(0,mid+q*height,.055,width,.048,.085,'metal','#776c58',group);
}
function buildFernEnvelope(id){
 const forge=fernRoomSpecs[id].category==='equipment',g=landmarkGroup(world);
 g.userData.interiorFixture29=true;world.userData.windows66=[];
 for(const side of [-1,1]){
  if(side===1&&id==='fernCanopyInn'){
   fernWall(g,10.30,5.555,.37,4.21,7.55);continue;
  }
  const x=side*10.30,openings=side<0?[-10.52,-3.80,3.60]:[-10.65,2.90];
  let from=-14.26;
  for(const z of openings){
   const w=(forge&&side===1&&z===2.9)?5.52:(id==='fernHollowSupplies'&&side<0&&z>-6)?4.32:2.48;
   const a=z-w*.5,b=z+w*.5;
   fernWall(g,x,(from+a)/2,.37,a-from,7.55);
   const pane=landmarkGroup(g,x,0,z,-side*Math.PI/2);
   dressedBlock(pane,0,.98,0,w+.045,1.96,.39,'agedOak','#a69a80',2.33);
   dressedBlock(pane,0,6.04,0,w+.045,3.03,.39,'loomLinen','#bdb09a',1.94);
   obstacle(x,z,.37,b-a,'window wall');
   fernWindowBay(g,x,z,w-.04,2.57,-side*Math.PI/2);from=b;
  }
  fernWall(g,x,(from+7.66)/2,.37,7.66-from,7.55);
 }
 // Rear windows light the rooms on the far side of the partitions.
 let from=-10.4;
 for(const x of [-6.80,forge?-.68:id==='fernHollowSupplies'?-2.17:.75,6.72]){
  const a=x-1.12,b=x+1.12;
  fernWall(g,(from+a)/2,-14.22,a-from,.45,6.38,forge?'laidFlags':'loomLinen');
  dressedBlock(g,x,1.02,-14.22,b-a,2.04,.45,'agedOak','#a99a82',1.95);
  dressedBlock(g,x,5.54,-14.22,b-a,1.79,.45,'loomLinen','#b6ae98',1.95);
  obstacle(x,-14.22,b-a,.45,'rear window wall');fernWindowBay(g,x,-14.18,b-a,2.58);from=b;
 }
 fernWall(g,(from+10.4)/2,-14.22,10.4-from,.45,6.38);
 // Join the long nave to the lower roof of the rear wing.
 for(const x of [-7.3,-2.47,2.47,7.3]){
  const slope=dressedBlock(g,x,6.36,-10.95,5.03,.20,6.70,'agedOak','#a1957f',1.93);slope.rotation.x=-.10;
 }
 for(const x of [-8.8,-5.3,-1.8,1.8,5.3,8.8])
  hallTimber(g,[V3(x,6.10,-13.97),V3(x,6.28,-11.05),V3(x,6.52,-7.7)],.14);
}
function fernRoomArch(g,cx,z,w,rise,forge,curtains=false){
 const half=w*.5,spring=2.30,height=spring+rise+.74;
 const shape=new THREE.Shape();
 shape.moveTo(-half,0);shape.lineTo(-half,spring);
 shape.absellipse(0,spring,half,rise,Math.PI,0,true,0);
 shape.lineTo(half,height);shape.lineTo(-half,height);shape.closePath();
 const lintel=new THREE.ExtrudeGeometry(shape,{depth:.50,curveSegments:20,bevelEnabled:false});
 mesh(lintel,craftSurface(forge?'laidFlags':'planedOak',forge?'#b7b8ac':'#ad9e83'),cx,0,z-.28,g);
 for(const side of [-1,1]){
  const x=cx+side*(half+.13);
  fernWall(g,x,z,.28,.68,height,forge?'laidFlags':'agedOak','#a59a86');
  hallTimber(g,[V3(x,.17,z+.23),V3(x,1.45,z+.28),V3(cx+side*half,2.48,z+.31),V3(cx+side*half*.78,spring+rise*.74,z+.33),V3(cx+side*half*.36,spring+rise*.95,z+.35),V3(cx,spring+rise+.09,z+.32)],forge?.11:.16,!forge);
  if(curtains)guestCurtain(g,x,z+.28,-side);
 }
 dressedBlock(g,cx,height+.025,z,w+.58,.12,.68,'agedOak','#9c8c73',2.37);
 // Flush spandrel joinery sits above the arch; the passage itself stays open.
 for(const sign of [-1,1]){
  hallTimber(g,[V3(cx+sign*(half+.10),spring+.77,z+.28),V3(cx+sign*half*.81,spring+rise+.14,z+.30),V3(cx+sign*.30,height-.15,z+.30)],.071);
 }
}
function guestWing(g){
 // The guest wing is a separate range angled off the east side of the hall.
 // Local +X follows the shared passage. Negative Z is inside a private room.
 const angle=-.67,width=4.38,depth=6.14,first=colliders.length;
 const wing=landmarkGroup(g,5.05,0,-5.52,angle);
 wing.updateWorldMatrix(true,false);
 const transform=wing.matrixWorld.clone(),local=transform.clone().invert();
 const at=(u,v)=>{const p=V3(u,0,v).applyMatrix4(transform);return [p.x,p.z];};
 const rooms=[];
 const passage=dressedBlock(wing,width,-.055,.76,width*3,.095,1.70,'waxedOak','#b9a58b',2.55);
 world.userData.walkSurfaces.push(passage);
 const corridor=joineryPanel(wing,width,.013,.78,width*3-.27,1.37,'sageLinen','#c7b99d');corridor.rotation.x=-Math.PI/2;corridor.castShadow=false;
 for(const u of [-.59,.59])dressedBlock(wing,width,.018,.78+u,width*3-.32,.012,.033,'loomLinen','#887e67',2.39);

 for(let i=0;i<4;i++){
  const x=(i-.5)*width;
  fernWall(wing,x,-depth*.50,.24,depth+.13,4.63,'limePlaster','#cabda4');
  for(const z of [-.19,-depth+.09])dressedBlock(wing,x,2.34,z,.32,4.66,.28,'waxedOak','#91816c',1.9);
 }
 for(let i=0;i<3;i++){
  const x=i*width,opening=2.91;
  const boards=dressedBlock(wing,x,-.045,-depth*.5,width-.015,.084,depth,'waxedOak','#b9a58b',2.55);
  world.userData.walkSurfaces.push(boards);
  // Full-height infill on both sides of the opening, with separate jambs,
  // curtains and a slight reveal between the corridor and the bedchamber.
  for(const s of [-1,1]){
   const sideW=(width-opening)*.5-.08;
   fernWall(wing,x+s*(opening*.5+sideW*.5),0,sideW,.33,4.55,'basketReed','#cdbb9e');
  }
  fernRoomArch(wing,x,0,opening,1.75,false,true);
  joineryPanel(wing,x,4.38,.285,width-.13,.44,'scrollingCarving','#cab797');
  const drape=new THREE.PlaneGeometry(opening,.37,20,3),P=drape.attributes.position;
  for(let k=0;k<P.count;k++){
   const u=P.getX(k)/(opening*.5),yy=P.getY(k);
   P.setXYZ(k,P.getX(k),2.38+1.77*Math.sqrt(Math.max(0,1-u*u))+.10+yy,.30+.05*Math.cos(u*16));
  }
  drape.computeVertexNormals();mesh(drape,craftSurface('ivoryDrape','#e3d9c3'),x,0,0,wing);
  const paneWidth=1.83,wallWidth=(width-paneWidth)*.5;
  for(const s of [-1,1])fernWall(wing,x+s*(paneWidth+wallWidth)*.5,-depth,wallWidth,.34,4.63,'limePlaster','#cbbfa7');
  dressedBlock(wing,x,.89,-depth,paneWidth,1.78,.34,'basketReed','#c3b598',1.64);
  dressedBlock(wing,x,4.24,-depth,paneWidth,.78,.34,'waxedOak','#a09078',1.94);
  obstacle(x,-depth,paneWidth,.34,'bedroom window sill');fernWindowBay(wing,x,-depth+.08,paneWidth,1.99,0,2.81);
  const curve=(z)=>Array.from({length:17},(_,k)=>{const a=k*Math.PI/16;return V3(x-width*.49*Math.cos(a),3.44+1.36*Math.sin(a),z);});
  const ceiling=new THREE.PlaneGeometry(1,1,22,5),cp=ceiling.attributes.position;
  for(let k=0;k<cp.count;k++){const a=(cp.getX(k)+.5)*Math.PI,z=(cp.getY(k)+.5)*depth;
   cp.setXYZ(k,x-width*.5*Math.cos(a),3.49+1.41*Math.sin(a),-z);}
  ceiling.computeVertexNormals();mesh(ceiling,craftSurface('basketReed','#ae9d82'),0,0,0,wing);
  for(const z of [-.44,-3.05,-depth+.22])hallTimber(wing,curve(z),.091);
  // The long side of the bed faces the free floor inside each room.
  const bedZ=-3.83,b=landmarkGroup(wing,x+.12,0,bedZ,Math.PI/2);
  for(const u of [-.68,.68])for(const v of [-1.48,1.48])dressedBlock(b,u,.32,v,.15,.64,.16,'agedOak','#9a846b',1.4);
  dressedBlock(b,0,.43,0,1.54,.28,3.06,'waxedOak','#ae977a',1.83);
  dressedBlock(b,0,.69,0,1.49,.27,2.98,'loomLinen','#f1e9d7',2.13);
  dressedBlock(b,0,.83,-1.52,1.57,1.06,.16,'agedOak','#ad9275',1.68);
  joineryPanel(b,0,1.02,-1.423,1.34,.51,'scrollingCarving','#c8b598');
  const pillow=mesh(geo16('fern-bedroom-pillow',()=>new THREE.SphereGeometry(1,16,12)),craftSurface('ivoryDrape','#f2e9d7'),0,.91,-1.0,b);pillow.scale.set(.65,.15,.35);
  const quilt=new THREE.PlaneGeometry(1,1,20,13),qp=quilt.attributes.position;
  for(let k=0;k<qp.count;k++){
   const t=qp.getX(k)*2,v=qp.getY(k)+.5,drop=smooth(.78,.99,Math.abs(t));
   qp.setXYZ(k,.76*Math.max(-1,Math.min(1,t/.78))+.033*t*drop,.845-.37*drop+.016*Math.sin(v*15+t*3),-.51+1.98*v);
  }
  quilt.computeVertexNormals();mesh(quilt,craftSurface('sageLinen',['#b6c3a1','#c2c6ac','#acb8a1'][i]),0,0,0,b);
  obstacle(x+.12,bedZ,3.17,1.58,'guest bed');
  const cabinet=landmarkGroup(wing,x-width*.36,0,bedZ-1.26);
  dressedBlock(cabinet,0,.46,0,.77,.92,.69,'waxedOak','#aa947b',1.23);
  joineryPanel(cabinet,0,.46,.35,.60,.54,'scrollingCarving','#ccb795');obstacle(x-width*.36,bedZ-1.26,.77,.69,'bedside cabinet');
  const shelf=landmarkGroup(wing,x+width*.45,0,-2.37,-Math.PI/2);
  dressedBlock(shelf,0,2.38,0,1.68,.13,.46,'agedOak','#bda88b',1.4);
  for(const sign of [-1,1])dressedBlock(shelf,sign*.37,2.52,.04,.65,.15,.39,'loomLinen','#ded6c1',1.55);
  const runner=joineryPanel(wing,x,.028,-1.40,2.05,1.28,'thresholdRug','#bcb09b');runner.rotation.x=-Math.PI/2;runner.castShadow=false;
  rooms.push({name:['West guest room','Middle guest room','East guest room'][i],u:x,door:at(x,0),inside:at(x,-2.18),bed:at(x+.12,bedZ),bedCorners:[[-1.47,-.79],[1.71,-.79],[1.71,.79],[-1.47,.79]].map(([a,b])=>at(x+a,bedZ+b)),corners:[[-.5,0],[.5,0],[.5,-depth],[-.5,-depth]].map(([a,z])=>at(x+a*width,z))});
 }
 fitRotatedFoundation(wing,angle,first,transform);
 const rear=at(-width*.50,0);
 fernWall(g,(-10.18+rear[0])*.5,-7.52,rear[0]+10.18,.36,4.9);
 // Join both ends of the guest range to the original exterior, keeping
 // unused space behind the private chambers outside the traversable hall.
 function closure(a,b){
  const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),length=Math.hypot(b[0]-a[0],b[1]-a[1]),atWall=landmarkGroup(g,(a[0]+b[0])/2,0,(a[1]+b[1])/2,yaw),begin=colliders.length;
  fernWall(atWall,0,0,.32,length,4.66,'limePlaster','#c8bda8');atWall.updateWorldMatrix(true,false);fitRotatedFoundation(atWall,yaw,begin,atWall.matrixWorld);
 }
 closure([rear[0],-7.52],rear);
 closure(at(width*2.5,0),[10.30,3.45]);
 world.userData.guestWing={rooms,transform,local,width,depth,counter:{center:[-.61,-4.03],width:5.46}};
 world.userData.fernBays=rooms.map(r=>[r.name,...r.inside]);
}


function fernTradeRoom(g,forge){
 const cx=forge?-.68:-3.47,half=forge?1.91:.94,z=-7.40;
 const left=cx-half-.26,right=cx+half+.26;
 fernWall(g,(-10.12+left)/2,z,left+10.12,.51,5.00,forge?'laidFlags':'agedOak');
 fernWall(g,(10.12+right)/2,z,10.12-right,.51,5.00,forge?'laidFlags':'agedOak');
 if(forge)fernRoomArch(g,cx,z,half*2,1.87,true);
 else{
  dressedBlock(g,cx,4.21,z,half*2+.51,1.58,.51,'agedOak','#a39580',1.8);
  for(const sign of [-1,1])dressedBlock(g,cx+sign*(half+.13),1.81,z,.24,3.62,.55,'waxedOak','#ac9679',1.6);
  const window=landmarkGroup(g,-.32,0,z+.34);
  fernWindowBay(window,0,0,3.75,2.13,0,3.34);
  dressedBlock(window,0,1.38,0,4.0,1.66,.38,'basketReed','#bca88a',1.30);
 }
 // Shelving and wall returns lead the eye from the portal into a room
 // occupied on three sides, leaving a person-wide aisle to the back.
 const ax=cx-2.78,bx=cx+3.65;
 for(const x of [ax,bx])fernWall(g,x,-10.75,.32,6.69,5.00,forge?'laidFlags':'agedOak','#a89d87');
 const bench=landmarkGroup(g,ax+.51,0,-10.87);
 dressedBlock(world,ax+.51,.88,-10.87,.86,.21,3.52,'planedOak','#bdad91',1.78);
 for(const s of [-1,1])dressedBlock(bench,0,.41,s*1.40,.62,.81,.24,'agedOak','#998d78');
 obstacle(ax+.51,-10.87,.86,3.52,'stockroom bench');
 if(forge){
  forgeTool66(ax+.51,.99,-10.57,.57);roomBag66(bx-.79,0,-9.61,.91);
  const rack=landmarkGroup(g,cx+.06,0,-13.64);
  dressedBlock(rack,0,1.92,0,4.20,3.73,.17,'planedOak','#a99e89',1.94);
  for(const y of [.41,1.22,3.36])dressedBlock(rack,0,y,.15,4.32,.14,.41,'agedOak','#beae97',2.45);
  for(let i=0;i<5;i++){
   const x=-1.63+i*.81,y=3.15-(i%2)*.17;
   box(x,y,.29,.06,.11,.20,'bronze','#ab916e',rack);
   beam(V3(x,y,.36),V3(x+.085,y-1.12,.36),.061,i%2?'wood':'metal','#9f9486',rack);
   if(i%2)box(x+.07,y-1.12,.36,.48,.22,.24,'metal','#929799',rack);
   else for(const sign of [-1,1])beam(V3(x+.04,y-.47,.35),V3(x+sign*.16,y-1.38,.35),.041,'metal','#9ba5a4',rack);
   dressedBlock(rack,x,.56,.20,.64,.13,.26,'iron102','#949da1',1.13);
  }
 }
 else{for(let j=-1;j<=1;j++)roomBottle29(ax+.51,.99,-10.87+j*.72,j+2,1.13);}
 for(const sign of [-1,1]){
  const at=cx+sign*(half+.62);
  dressedBlock(world,at,2.53,z+.41,.76,.20,.74,'planedOak','#c1b399',1.92);
  beam(V3(at,2.03,z+.21),V3(at,2.48,z+.66),.077,'darkWood','#9d8d77',g);
  roomLantern66(at,2.65,z+.44);
 }
 roomLantern66(cx,3.06,-12.8);
 beam(V3(cx,3.90,-12.8),V3(cx,6.22,-12.8),.023,'metal','#a39982',g);
 world.userData.fernBays=[[forge?'smith’s finishing room':'provision stockroom',cx,-11.84]];
}
// The carved medallion sits proud of the woven gable. Its scroll and leaves
// cast their own shadows under the ridge, even with the stove extinguished.
function carveHallGable(g){
 const crest=landmarkGroup(g,activeScene.key==='fernHollowSupplies'?3.9:0,6.60,-6.81);crest.scale.set(1.37,1.07,1);
 const scroll=[];
 for(let i=0;i<=52;i++){
  const t=i/52,a=-1.19+t*TAU*1.57,r=.92*(1-t)+.065;
  scroll.push(V3(Math.cos(a)*r,Math.sin(a)*r,.06));
 }
 const wood=craftSurface('silverCedar','#ccbb9a');
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scroll),52,.078,7,false),wood,0,0,0,crest);
 for(const side of [-1,1]){
  const stem=[V3(side*.55,-.43,0),V3(side*1.33,-.28,.015),V3(side*2.37,.21,0),V3(side*3.14,.44,-.02)];
  const curve=new THREE.CatmullRomCurve3(stem);
  mesh(new THREE.TubeGeometry(curve,17,.055,6,false),wood,0,0,0,crest);
  for(let j=1;j<=7;j++){
   const q=curve.getPoint(j/9),sign=j%2?1:-1;
   const leaf=new THREE.Shape();leaf.moveTo(0,0);leaf.quadraticCurveTo(.21,.02,.54,.35);leaf.quadraticCurveTo(.16,.40,0,0);
   const piece=mesh(geo16('hall-carved-leaf',()=>new THREE.ExtrudeGeometry(leaf,{depth:.055,bevelEnabled:false,curveSegments:6})),wood,q.x,q.y,q.z,crest);
   piece.scale.set(side,sign,1);
  }
 }
}
function finishHallThreshold(g,inn,forge){
 // The cutaway is the exterior face of the sill. Its lower courses sit
 // outside the walkable room, below the floor that the party enters on.
 for(let row=0;row<3;row++){
  const width=9.39+row*.55,z=7.83+row*.53,y=-.11-row*.21;
  for(let i=0;i<8;i++)dressedBlock(g,width*((i+.5)/8-.5),y,z,width/8-.021,.24,.57,'ashlar',i%3?'#b6b4a8':'#c4beaf',1.5);
 }
 for(const side of [-1,1]){
  const wing=landmarkGroup(g,side*4.65,0,6.84);
  for(let i=0;i<5;i++){
   const xx=side*(.74+i*.62),zz=.06-.29*i;
   gardenFern(wing,xx,.23,zz,.89+(i%3)*.31,side+i*2.13);
   if(!forge)for(let k=0;k<3;k++){
    const px=xx+.23*Math.cos(k*2.2),pz=zz+.25*Math.sin(k*2.2);
    beam(V3(px,.29,pz),V3(px+.03,.62+k*.09,pz),.012,'shrub','#81936c',wing);
    landmarkBoulder(wing,px+.03,.64+k*.09,pz,.060,.074,.055,'cloth',inn?'#b0a3c6':'#c8c5a3',k);
   }
  }
 }
 if(inn)return;
 if(forge){
  // Iron tongs, punches and handled hammers hang teeth-down on the forge jamb.
  const rack=landmarkGroup(g,-8.18,2.13,-4.94,.12);
  dressedBlock(rack,0,.67,0,1.48,.12,.15,'agedOak','#8a8173');
  for(let i=0;i<6;i++){const x=-.55+i*.22,len=.55+(i%3)*.19;
   beam(V3(x,.68,.12),V3(x-.035,.68-len,.14),.030,'metal','#6a6c68',rack);
   if(i%2)box(x-.04,.69-len,.14,.24,.12,.13,'metal','#767871',rack);
   else beam(V3(x-.04,.66-len,.14),V3(x+.09,.52-len,.16),.023,'metal','#72736c',rack);
  }
 }else{
  const cloth=new THREE.PlaneGeometry(1.69,1.18,18,10),p=cloth.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.07*Math.cos(x*12)+.09*(1-y*y));}
  cloth.computeVertexNormals();mesh(cloth,craftSurface('loomLinen','#597a72'),4.81,.84,-1.92,g);
  fernCrest(g,4.81,.85,-1.73,.48);
 }
}
function hallFloorMap(forge){
 const key=forge?'smith-cut-slate':'fern-floorboards';
 if(settlementSurfaces.has(key))return settlementSurfaces.get(key);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const ctx=canvas.getContext('2d'),rng=seeded(forge?41792:11478),rows=forge?10:17;
 const source=settlementSurfaces.get(forge?'laidFlags':'planedOak')?.image;
 ctx.fillStyle=forge?'#676863':'#514940';ctx.fillRect(0,0,1024,1024);
 for(let row=0;row<rows;row++){
  const y=Math.round(1024*row/rows),h=Math.round(1024*(row+1)/rows)-y;
  const segments=forge?5+row%2:3,offset=Math.floor(rng()*1024/segments);
  const joints=[0];for(let i=1;i<segments;i++)joints.push(Math.round(1024*(i+.45*(rng()-.5))/segments));joints.push(1024);
  for(let i=0;i<segments;i++){
   const tint=rng(),w=joints[i+1]-joints[i],seed=rng()*8,v=Math.round(120+tint*28);
   const base=forge?'rgb('+v+','+(v+1)+','+(v-3)+')':'rgb('+(v+8)+','+(v-4)+','+(v-19)+')';
   // Draw both copies of a board that crosses the repeat seam.
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const b=tile.getContext('2d');b.fillStyle=base;b.fillRect(0,0,w,h);
   if(source){b.globalAlpha=forge?.10:.26;b.drawImage(source,0,0,w,h);b.globalAlpha=1;}
   for(let j=0;j<(forge?180:102);j++){
    const u=rng()*w,t=rng()*h;
    b.strokeStyle=rng()<.5?'rgba(48,46,42,.12)':'rgba(230,221,199,.16)';
    b.lineWidth=.4+rng()*(forge?1.1:.68);b.beginPath();b.moveTo(u,t);
    if(forge)b.lineTo(u+1+rng()*5,t+rng()*2);
    else b.bezierCurveTo(u+w*.11,t+Math.sin(seed+t)*2,u+w*.19,t-1.6,u+w*(.20+.35*rng()),t+.6);
    b.stroke();
   }
   const edge=forge?2.1:1.3;b.strokeStyle='rgba(49,47,41,.68)';b.lineWidth=edge*2;b.strokeRect(0,0,w,h);
   b.fillStyle='rgba(214,209,190,.45)';b.fillRect(edge,edge,w-edge*2,1);
   for(const wrap of [-1024,0])ctx.drawImage(tile,joints[i]+offset+wrap,y);
  }
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.userData.pinnedMap17=true;settlementSurfaces.set(key,tex);return tex;
}
// Fitted cupboards are recessed into the wall. Their projecting rails and end
// panels follow the joinery, while each shop carries its own fittings.
function fernBuiltIn(g,x,z,w,h,key){
 const unit=landmarkGroup(g,x,0,z);
 dressedBlock(unit,0,h*.52,-.16,w+.32,h,.32,'agedOak','#9a8570',2.35);
 joineryPanel(unit,0,h*.52,.014,w,h,key,'#f9f3dd');
 for(const s of [-1,1]){
  dressedBlock(unit,s*(w*.5+.06),h*.54,.09,.19,h+.22,.42,'scrollingCarving','#b3a488',1.02);
  dressedBlock(unit,0,.26+(s+1)*.49*(h-.12),.13,w+.5,.22,.53,'waxedOak','#b5a180',2.64);
 }
 for(const hh of [.32,.57,.80])dressedBlock(unit,0,h*hh,.065,w,.084,.22,'waxedOak','#aa9378',2.2);
}
function furnishFernHall(g,inn,forge){
 if(inn){
  fernBuiltIn(g,-2.58,-6.83,1.37,3.93,'innLibrary');
 }else if(forge){
  // Pegged tool rail beside the shield and blades.
  const rail=landmarkGroup(g,8.04,0,-6.82);
  dressedBlock(rail,0,3.27,0,1.86,.18,.21,'agedOak','#9a876d');
  for(let j=0;j<4;j++){const x=(j-1.5)*.41;dressedBlock(rail,x,2.91,.17,.08,.86,.09,'agedOak','#967e61');dressedBlock(rail,x,3.29,.18,.30,.15,.16,'iron102','#a6aca4');}

 }else{
  fernBuiltIn(g,-6.83,-6.21,4.81,4.31,'provisionCabinet');fernBuiltIn(g,7.43,-6.24,3.69,4.33,'provisionCabinet');
  const side=landmarkGroup(g,-9.33,0,1.50,Math.PI/2);fernBuiltIn(side,0,0,3.24,3.84,'provisionCabinet');
  // The wood screen with its glazed upper lights closes the back of the till.
  const lights=landmarkGroup(g,4.08,0,-6.55);
  for(const s of [-1,1])mullionedBay(lights,s*.80,3.77,.04,1.42,1.85,false);
  const sign=landmarkGroup(g,4.38,0,-5.89);
  dressedBlock(sign,0,3.86,0,2.85,1.60,.22,'waxedOak','#796650',1.89);
  for(const edge of [-1,1])dressedBlock(sign,0,3.86+edge*.81,.10,3.06,.12,.18,'agedOak','#d7bd91',1.48);
  const purse=landmarkGroup(sign,0,3.88,.17);
  landmarkBoulder(purse,0,-.16,.04,.49,.33,.10,'cloth','#cab68c',.37);
  landmarkHoop(purse,0,.17,.03,.27,.060,'canvas86','#bdab82');
  const cornice=landmarkGroup(g,4.82,0,-5.10);joineryPanel(cornice,0,5.74,0,7.16,.30,'fernValance','#c5bc9f');
 }
 // The carved frieze is cut to the curved rear wall of the principal hall.
 const crown=landmarkGroup(g,inn?-.40:forge?0:3.95,0,-7.13),verts=[],uv=[],indices=[];
 for(let i=0;i<=36;i++){
  const t=i/36,x=(t-.5)*(inn?7.01:forge?6.98:7.36),y=4.42+2.68*Math.sqrt(Math.max(0,1-(x/9.75)**2));
  verts.push(x,y-.53,.05,x,y+.53,.05);uv.push(t,0,t,1);if(i){const n=2*i;indices.push(n-2,n,n-1,n,n+1,n-1);}
 }
 const strip=new THREE.BufferGeometry();strip.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));strip.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));strip.setIndex(indices);strip.computeVertexNormals();mesh(strip,craftSurface('fernValance','#e4cfa8'),0,0,0,crown);
 const rug=joineryPanel(g,.10,.148,5.29,4.92,1.97,forge?'basketReed':'thresholdRug',forge?'#bcae91':'#eee3ca');rug.rotation.x=-Math.PI/2;rug.castShadow=false;
}

function buildFernFixtures(id){
 const spec=fernRoomSpecs[id],inn=spec.type==='inn',forge=spec.category==='equipment';
 const floor=world.userData.terrain,geo=floor.geometry.clone(),uv=geo.attributes.uv;
 const points=geo.attributes.position;
 floor.updateMatrix();
 const texel=V3();
 for(let i=0;i<uv.count;i++){
  texel.fromBufferAttribute(points,i).applyMatrix4(floor.matrix);
  uv.setXY(i,texel.x/(forge?3.9:6.6),texel.z/(forge?3.9:4.4));
 }
 const surface=settlementSurfaces.get(forge?'fanSetts':'waxedOak')??hallFloorMap(forge);
 floor.geometry=geo;floor.material=new THREE.MeshStandardMaterial({map:surface,bumpMap:surface,bumpScale:forge?.026:.016,color:forge?'#cecfca':'#c3bbae',roughness:forge?.86:.73});
 floor.material.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat grain=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); diffuseColor.rgb=mix(vec3(grain),diffuseColor.rgb,.67)*.76+vec3(.105,.087,.070);');
 };
 const g=landmarkGroup(world);g.name='Fern Hollow joinery';g.userData.interiorFixture29=true;hallFrame(g,forge);fernWindowLight(g,forge);
 if(inn)innFixtures(g);else if(forge)smithFixtures(g);else supplyFixtures(g);
 if(!inn)fernTradeRoom(g,forge);
 carveHallGable(g);finishHallThreshold(g,inn,forge);
 buildFernThreshold(g,forge,inn);furnishFernHall(g,inn,forge);fernFixtureContact(inn,forge);
 // The common cutaway shell provides window openings. Finish its exposed oak
 // and lath with the room's aged surfaces before the static geometry is batched.
 for(const o of world.children){
  if(!o.isMesh||!o.name||o.userData.dynamicFX)continue;
  if(/wall panel|wall infill|cutaway wall pier|wall below|wall above|wall section|back wall|side wall|wainscot|structural wall post|shelf back|shelf upright|shelf provisions|stocked timber shelf|timber rail|weapon display backing|rack crossbar/i.test(o.name)){
   const stone=forge&&/wall section|infill/i.test(o.name);
   o.material=craftSurface(stone?'ashlar':'silverCedar',stone?'#a5a296':/shelf|weapon|wainscot/i.test(o.name)?'#b8a999':'#c3b6a5');
  }
 }
 for(const side of [-1,1]){roomLantern66(side*8.89,4.36,-4.30);beam(V3(side*8.89,5.97,-4.30),V3(side*8.89,5.08,-4.30),.025,'metal','#a38b64',g);}
 createInteraction(inn?'inn':'shop',...spec.customer,inn?'Speak to the innkeeper':forge?'Browse weapons and armor':'Browse woodland supplies',inn?'innkeeper':forge?'worker':'merchant');
}
const fernCaveDoor=[127,102],remnantStair=[99,21];
const forestBeforeCaveApproach=buildSolidTree;
buildSolidTree=function(x,z,...args){
 if(activeScene?.key==='fern'&&(nearCaveSteps(x,z,2.9)||Math.hypot((x-fernCaveDoor[0])*.98,(z-fernCaveDoor[1]-3)*.71)<7.0))return null;
 return forestBeforeCaveApproach(x,z,...args);
};
function chamberRock(parent,x,y,z,w,h,d,kind,variant){
 const form=Math.abs(Math.round(variant*3))%8;
 const geo=geo16('fern-chamber-crag-'+form,()=>{
  const rock=rockGeometry62(form).clone();rock.computeBoundingBox();const size=rock.boundingBox.getSize(V3()),center=rock.boundingBox.getCenter(V3());
  rock.translate(-center.x,-center.y,-center.z);rock.scale(2/size.x,2/size.y,2/size.z);return rock;
 });
 let surface=detailedStone105(kind);
 if(activeScene.key==='depths'){
  const materials=world.userData.remnantStone??=new Map();
  if(!materials.has(kind)){
   const rock=surface.clone();rock.onBeforeCompile=surface.onBeforeCompile;rock.customProgramCacheKey=surface.customProgramCacheKey;
   rock.color.set(kind==='rockMoss'?'#949784':kind==='rockSlate'?'#989799':'#a3a09b');materials.set(kind,rock);
  }surface=materials.get(kind);
 }
 const o=mesh(geo,surface,x,y,z,parent);o.scale.set(w,h,d);o.rotation.y=variant;o.rotation.z=.09*Math.sin(variant);return o;
}
function caveMouth(x,z){
 const g=landmarkGroup(world,x,groundAt(x,z),z);
 for(const sign of [-1,1]){
  for(let i=0;i<5;i++){
   const xx=sign*(2.72+i*.78),zz=-2.55-i*.56,yy=1.58+(4-i)*.26;
   chamberRock(g,xx,yy-.54,zz,1.54,yy,2.05,'rockMoss',i+sign);
   gardenFern(g,xx,yy*1.68,zz+.24,1.19+.15*(i%2),i+sign);
  }
  const post=landmarkGroup(g,sign*2.30,0,.10);
  dressedBlock(post,0,1.70,0,.54,3.40,.71,'waxedOak','#cbbb9c',1.54);
  joineryPanel(post,0,1.75,.367,.42,2.95,'scrollingCarving','#cfbb98');
  hallTimber(g,[V3(sign*2.32,2.41,.22),V3(sign*1.99,3.22,.22),V3(sign*1.05,3.92,.22),V3(0,4.24,.22)],.23,true);
 }
 // The black at the far bend sits behind three visible frames. Rough rock
 // reveals and receding threshold stones give the entrance real depth.
 const end=new THREE.Shape();end.moveTo(-1.96,-.33);end.lineTo(-1.96,1.85);end.quadraticCurveTo(-1.82,3.55,0,3.68);end.quadraticCurveTo(1.82,3.55,1.96,1.85);end.lineTo(1.96,-.33);end.closePath();
 mesh(new THREE.ShapeGeometry(end),new THREE.MeshBasicMaterial({color:'#171c1c',side:THREE.DoubleSide}),0,0,-3.92,g);
 for(let j=0;j<6;j++){
  const zz=-.52-j*.56;
  dressedBlock(g,0,.145-.037*j,zz,3.52,.14,.59,'laidFlags',j<3?'#a9aa9b':'#767d74',1.67);
  for(const side of [-1,1]){
   const bank=chamberRock(g,side*(2.15+.12*Math.sin(j)),1.53,zz,.42,1.77,.59,'rockSlate',side+j*.49);bank.castShadow=true;
  }
 }
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const u=side*(2.42+j*.94),z=-2.26-j*.17,h=3.30-.46*j;
  chamberRock(g,u,h-.35,z,1.45,.61,1.26,'rockMoss',.59*j+side);
  for(let k=0;k<3;k++)gardenFern(g,u+.22*Math.cos(k*2.4),h+.10,z+.28*Math.sin(k*2.4),.76+.10*j,k+j);
 }
 for(let i=0;i<11;i++){const a=Math.PI*i/10;chamberRock(g,2.62*Math.cos(a),.12+3.63*Math.sin(a),-1.40,.94,1.04,1.27,i%3?'rockMoss':'rockGranite',i*1.74);}
 for(const side of [-1,1]){chamberRock(g,side*3.51,.74,-2.20,1.92,1.66,2.25,'rockMoss',side);chamberRock(g,side*3.46,.48,-.55,1.56,.94,1.24,'rockMoss',side*1.6);}
 for(const [xx,yy,zz,w,h,d,angle] of [[-3.83,1.42,-3.75,2.31,1.61,1.89,.72],[3.68,1.65,-3.81,2.27,1.95,1.86,2.41],[-1.90,2.82,-4.22,1.76,1.14,1.51,.35],[1.1,3.06,-4.59,2.17,.97,1.35,.28],[-4.82,.46,-1.42,1.82,.91,1.63,.42]]){
  chamberRock(g,xx,yy,zz,w,h,d,'rockMoss',angle);
 }
 for(const side of [-1,1]){
  const shoulder=landmarkGroup(g,side*2.95,0,-2.75);
  for(let j=0;j<5;j++){
   const xx=side*(.42+j*.40),yy=2.73-j*.37,zz=-.75+.36*Math.sin(j*1.76);
   chamberRock(shoulder,xx,yy-.47,zz,1.13,.73,1.47,'rockMoss',side+j);
   gardenFern(shoulder,xx,yy+.07,zz,.92+.14*(j%2),side+j*.69);
   hallTimber(shoulder,[V3(xx,yy,zz),V3(xx-side*.22,yy-.31,zz+.75),V3(xx-side*.37,yy-.83,zz+1.01)],.065);
  }
 }
 for(const [xx,yy,zz,size] of [[-3.53,1.31,-.16,1.11],[3.91,1.13,-.38,1.34],[-2.91,3.91,-2.38,.76],[2.5,3.94,-1.91,.90],[-4.54,.62,.65,.83]])gardenFern(g,xx,yy,zz,size,xx);
 for(let i=0;i<4;i++)dressedBlock(g,0,.041+i*.044,1.49-i*.44,3.35,.13,.46,'laidFlags',i%2?'#c0bfac':'#adae9c',1.62);
 {
  // The reference threshold is a timber entrance let into the rock.
  // Put the jambs on the stone shoulders, clear of the working stair.
  const trim=landmarkGroup(g,0,0,-.32);
  const shelter=landmarkGroup(trim,0,0,-.74);
  // A short shingled weather hood is keyed into the hillside on the uphill side.
  // Recessed timber tunnel under a planted brow. Leave the lowest opening
  // unobstructed so the descending stone steps lead into actual shadow.
  for(let i=0;i<4;i++){
   const zz=.90-i*.88;
   for(const s of [-1,1]){
    dressedBlock(shelter,s*1.94,1.43,zz,.28,2.86,.32,'agedOak','#82725b',1.61);
    hallTimber(shelter,[V3(s*1.93,2.49,zz),V3(s*1.58,3.12,zz),V3(s*.73,3.62,zz),V3(0,3.75,zz)],.18);
   }
  }
  for(let i=-4;i<=4;i++){
   const xx=i*.54,cap=dressedBlock(shelter,xx,3.83-.135*i*i,-.02,.62,.23,3.38,'barkCourses','#a9a18a',2.2);
   cap.rotation.z=-.22*i;
   if(Math.abs(i)>1)gardenFern(shelter,xx,cap.position.y+.12,-.85,.39+.12*Math.abs(i),i);
  }
  for(const s of [-1,1]){
   dressedBlock(trim,s*2.18,.30,1.00,.65,.71,.66,'ashlar','#a3a18e');
   hallTimber(trim,[V3(s*2.18,.58,1.00),V3(s*2.15,1.88,1.00),V3(s*2.09,2.98,.99)],.19,true);
   hallTimber(trim,[V3(s*2.10,2.42,.98),V3(s*1.62,3.01,.98),V3(s*.76,3.75,.93),V3(0,4.08,.87)],.13);
   obstacle(x+s*2.18,z+.68,.62,.66,'entry footing');
  }
  for(const side of [-1,1]){
   boundTimber(trim,[V3(side*2.12,.10,.37),V3(side*2.13,1.47,.35),V3(side*1.82,2.75,.32),V3(side*1.02,3.46,.17),V3(0,3.80,.16)],.15);
   landmarkLamp(trim,side*2.21,1.76,.45,.36);
  }
  fernCrest(trim,0,3.45,1.02,.65);
 }
 obstacle(x-3,z-1.45,2.35,2.85,'cave rock');obstacle(x+3,z-1.45,2.35,2.85,'cave rock');
}
function remnantStage(x,z){
 const g=landmarkGroup(world,x,groundAt(x,z),z),rng=seeded(104752);
 const dx=.75,dz=-1.44,pedestal=landmarkGroup(g,dx,0,dz);
 const floor=world.userData.remnantWalk={x:x+dx,z:z+dz,courses:[],steps:[]};
 // Join the excavation walls with a continuous broken roof. The stair portal
 // remains open in the west wall. Both the floor camera and the processional
 // sightline see the underside of the rock instead of the outdoor sky.
 const vault=new THREE.PlaneGeometry(43,36,29,26),vp=vault.attributes.position;
 const vaultUnderside=(u,v)=>8.78+.63*Math.cos(u*.46+v*.31)+.49*Math.sin(u*.67-v*.53)-.085*Math.abs(u)-.42*Math.exp(-((v+4.9+.21*u)**2)/1.16);
 for(let i=0;i<vp.count;i++){
  const u=vp.getX(i),v=vp.getY(i),height=vaultUnderside(u,v);
  vp.setXYZ(i,u,height,v);vault.attributes.uv.setXY(i,u*.18,v*.18);
 }
 // Cut the vault at the stair head. Both the sunlight and the trees beyond
 // the upper landing are seen through the same physical opening.
 const keep=[],vi=vault.index,dxStair=remnantStair[0]-x,dzStair=remnantStair[1]-z;
 for(let i=0;i<vi.count;i+=3){
  const ix=[vi.getX(i),vi.getX(i+1),vi.getX(i+2)];
  const u=ix.reduce((n,j)=>n+vp.getX(j)/3,0)-dxStair,v=ix.reduce((n,j)=>n+vp.getZ(j)/3,0)+2-dzStair;
  const across=u*Math.cos(.37)-v*Math.sin(.37),along=u*Math.sin(.37)+v*Math.cos(.37);
  if(Math.abs(across)<3.75&&along<-.9&&along>-15.9)continue;
  keep.push(...ix);
 }
 vault.setIndex(keep);
 vault.computeVertexNormals();const underside=craftSurface('cliffFace','#aaa69a').clone();underside.side=THREE.FrontSide;underside.emissive.set('#353a3b');underside.emissiveIntensity=.69;
 const roofRock=mesh(vault,underside,0,0,2,g);roofRock.castShadow=false;
 // Old tree roots enter along the exposed joints of the vault. Follow the
 // uneven underside so the roots sit against the rock for their entire run.
 for(const [x0,z0,dx,dz,phase] of [[-14,-3.2,7.2,2.9,.5],[-12,-2.7,4.8,4.3,1.2],[-6.8,-4.4,8.7,-1.2,.9],[9,-6,-6.6,3.4,2.1],[12,-5.8,-4.7,4.5,2.7]]){
  const root=craftSurface('agedOak','#887b64'),pts=[];
  for(let k=0;k<11;k++){
   const t=k/10,u=x0+dx*t,v=z0+dz*t+.46*Math.sin(t*4.6+phase);
   pts.push(V3(u,vaultUnderside(u,v-2)-.14-.09*Math.sin(t*Math.PI),v));
  }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.093,7,false),root,0,0,0,g);
  for(const k of [2,5,8]){
   const p=pts[k],end=pts[k+1].clone().add(V3(.30,-.65-.16*(k%3),.15));
   const branch=new THREE.CatmullRomCurve3([p,p.clone().lerp(end,.45).add(V3(.17,0,.09)),end]);
   mesh(new THREE.TubeGeometry(branch,8,.038,5,false),root,0,0,0,g);
  }
 }
 for(const [u,v,h,w,d] of [[-13.4,6.6,1.54,1.65,2.03],[11.8,9.8,3.08,2.17,2.70],[13,5.3,2.0,2.8,1.9],[-12.8,6,1.5,2.3,2.6]]){
  chamberRock(g,u,h*.56,v,w,h*.68,d,'rockSlate',u);obstacle(x+u,z+v,w*1.35,d*1.36,'chamber outcrop');
  for(let j=0;j<4;j++){const a=j*2.4,xx=u+w*.84*Math.cos(a),zz=v+d*.91*Math.sin(a);
   gardenFern(g,xx,groundAt(x+xx,z+zz)-g.position.y+.05,zz,.62+.20*j,a);
  }
 }
 // The bronze reflects the small stair opening and cool stone enclosure.
 // With an outdoor environment probe the reflection inside this vault is black.
 const brass=new THREE.ShaderMaterial({
  uniforms:{grain:{value:environment102.maps.get('iron102')}},
  vertexShader:`
   #include <common>
   varying vec3 worldNormal, worldPoint;
   void main(){
    worldNormal=inverseTransformDirection(normalize(normalMatrix*normal),viewMatrix);
    worldPoint=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);
   }`,
  fragmentShader:`
   uniform sampler2D grain;
   varying vec3 worldNormal,worldPoint;
   void main(){
    vec3 n=normalize(worldNormal),l=normalize(vec3(-.74,.72,.28)),v=normalize(cameraPosition-worldPoint);
    float fleck=texture2D(grain,vec2(worldPoint.x+worldPoint.z,worldPoint.y)*.46).r;
    float patina=smoothstep(.38,.80,fleck+.12*sin(worldPoint.y*2.4+worldPoint.x*1.7));
    vec3 bronze=mix(vec3(.195,.132,.077),vec3(.068,.110,.103),.26+patina*.65);
    float edge=pow(1.-max(dot(n,v),0.),3.);
    vec3 c=bronze*(.52+.65*max(dot(n,l),0.))*(.85+.32*fleck);
    c+=vec3(.35,.29,.19)*pow(max(dot(n,normalize(l+v)),0.),24.)+edge*vec3(.065,.062,.054);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 // Broad flagstones taper into the native floor around the dais.
 const stone=['#9da4a0','#b0b0a1','#9da39d','#abaea4'];
 for(let course=0;course<1;course++){
  const inner=[1.78,3.72,5.55,7.30,9.75][course],outer=[3.69,5.51,7.28,9.72,12.52][course],n=14+course*4;
  const yTop=Math.max(.09,.34-course*.055);
  floor.courses.push({r:outer,y:g.position.y+yTop});
  for(let i=0;i<n;i++){
   const a=(i+course*.4)*TAU/n+.005,b=a+TAU/n-.011;
   const contour=new THREE.Shape();contour.absarc(0,0,outer,a,b,false);contour.absarc(0,0,inner,b,a,true);contour.closePath();
   const geo=new THREE.ExtrudeGeometry(contour,{depth:.12,bevelEnabled:false,curveSegments:20});geo.rotateX(-Math.PI/2);
   const tint=['#bbb29e','#c5bead','#aeaa9a','#aba799','#aaa69a'][(i*3+course)%5];
   const stoneTile=craftSurface('laidFlags',tint);
   const p=geo.attributes.position,uv=geo.attributes.uv;
   for(let k=0;k<p.count;k++)uv.setXY(k,p.getX(k)*.23+.21,p.getZ(k)*.23+.35);
   mesh(geo,stoneTile,0,yTop-.12,0,pedestal);
  }
 }
 for(const [r,y] of [[3.55,.354]]){const band=landmarkHoop(pedestal,0,y,0,r,.033,'bronze','#947d60');band.material=brass;band.rotation.x=Math.PI/2;}
 for(const radius of [4.75,6.97]){
  const pos=[],uv=[],index=[],n=96;
  for(let j=0;j<=n;j++){
   const a=TAU*j/n;
   for(const rr of [radius-.065,radius+.065]){
    const tx=dx+rr*Math.cos(a),tz=dz+rr*Math.sin(a),yy=Math.max(.062,groundAt(x+tx,z+tz)-g.position.y+.052);
    pos.push(tx,yy,tz);uv.push(j*.13,rr-radius);
   }
   if(j){const k=j*2;index.push(k-2,k,k-1,k,k+1,k-1);}
  }
  const inlay=new THREE.BufferGeometry();inlay.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));inlay.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));inlay.setIndex(index);inlay.computeVertexNormals();mesh(inlay,craftSurface('iron102','#b39a70'),0,0,0,g);
 }
 for(const side of [-1,1])for(let j=0;j<9;j++){
  const u=dx+side*2.48,v=dz+4.22+j*.82,yy=groundAt(x+u,z+v)-g.position.y+.075;
  dressedBlock(g,u,yy,v,.15,.065,.785,'iron102',j%3?'#9c8a6d':'#9b9982',1.82);
 }
 // The vault occupies a rectangular excavation. Only the device stands
 // on a circular dais; the broad processional floor runs into the side nave.
 const flagColors=['#b1aea2','#a4a598','#bbb6a5','#abad9d'];
 const batches=flagColors.map(()=>({vertices:[],uv:[]}));
 const flagY=(dx,dz)=>Math.max(.052,groundAt(x+dx,z+dz)-g.position.y+.035);
 for(let row=0;row<15;row++){
  const zz=-13.9+row*1.9;
  for(let col=0;col<16;col++){
   const xx=-18.4+col*2.5+(row%2)*1.16;
   if(Math.hypot(xx-dx,zz-dz)<1.55)continue;
   const left=xx-1.23,right=xx+1.23,back=zz-.93,front=zz+.93;
   const notch=.07+.12*(.5+.5*Math.sin(col*2.44+row));
   const poly=[[left+notch,back],[right-.11,back],[right,back+.15],[right,front-notch],[right-notch,front],[left+.08,front],[left,front-.13],[left,back+notch]];
   const buf=batches[(row*7+col*3)%4];
   for(let j=0;j<poly.length;j++){
    for(const [u,v] of [[xx,zz],poly[(j+1)%poly.length],poly[j]]){
     buf.vertices.push(u,flagY(u,v),v);buf.uv.push(u*.20+.2*row,v*.20+.13*col);
    }
   }
  }
 }
 batches.forEach(({vertices,uv},i)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();mesh(geo,craftSurface('rockLimestone',flagColors[i]),0,0,0,g);});
 for(let i=0;i<16;i+=4){
  const a=i*TAU/16,seal=landmarkGroup(pedestal,Math.sin(a)*4.48,.313,Math.cos(a)*4.48,a);
  const plate=box(0,0,0,.72,.045,.99,'bronze','#b49869',seal);plate.material=brass;
  for(const side of [-1,1]){
   const vein=box(side*.12,-.035,.77,.056,.04,.53,'bronze','#a99066',seal);vein.material=brass;
  }
  const glyph=landmarkGroup(seal,0,.05,0);glyph.rotation.x=-Math.PI/2;
  remnantGlyph(glyph,.55,i/4);
 }
 for(const [r,y,h,tone] of [[3.34,.23,.28,'#b1b1a2'],[3.10,.51,.36,'#a3a698'],[2.83,.87,.31,'#a7aa9a'],[2.65,1.18,.17,'#b7b7a5']]){
  const tier=landmarkDrum(pedestal,0,y,0,r,r-.035,h,'wall',tone,24);tier.material=craftSurface('ashlar',tone);
  floor.courses.push({r:r-.035,y:g.position.y+y+h});
 }
 // Recessed vertical joints and stepped capstones read around the entire dais.
 for(let i=0;i<24;i++){
  const a=(i+.5)*TAU/24,face=landmarkGroup(pedestal,Math.sin(a)*3.02,0,Math.cos(a)*3.02,a);
  dressedBlock(face,0,.74,0,.58,.39,.13,'ashlar',i%3?'#96988c':'#aaab9b',1.68);
  dressedBlock(face,0,.99,-.13,.58,.105,.28,'laidFlags','#a5a598',1.45);
 }
 // The two low front treads meet the circular flagstones before the service points.
 for(let i=0;i<2;i++){
  const step=dressedBlock(pedestal,0,.28+.125*i,3.54-i*.35,1.76+i*.22,.18+.25*i,.52,'ashlar','#959d92',1.85);
  floor.steps.push({x:x+dx,z:z+dz+step.position.z,w:.88+i*.11,d:.26,y:g.position.y+step.position.y+.09+.125*i});
 }
 const profile=[[.74,0],[.74,.20],[.61,.35],[.61,.58],[.49,.73],[.44,4.05],[.53,4.18],[.54,4.36],[.68,4.45],[.65,4.75],[.52,4.81],[.44,4.93],[.39,5.19],[.14,5.34]];
 const mast=landmarkGroup(pedestal,0,1.35,0);mast.scale.set(.93,1.24,.93);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,mount=landmarkGroup(mast,Math.sin(a)*.52,.46,Math.cos(a)*.52,a);
  dressedBlock(mount,0,.14,0,.24,.27,.16,'iron102','#a08d6c',1.17);
  landmarkBoulder(mount,0,.17,.08,.066,.066,.055,'bronze','#c3a97c',a);
 }
 landmarkDrum(mast,0,5.19,0,.36,.44,.22,'bronze','#ad9775',16).material=brass;
 const shaft=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),16);shaft.computeVertexNormals();
 mesh(shaft,brass,0,0,0,mast);
 for(const [y,r] of [[1.56,.72],[1.95,.62],[2.09,.54],[5.55,.53],[5.83,.70],[6.12,.61]])landmarkDrum(mast,0,y-1.35,0,r,r,.082,'bronze','#b4a27a',16).material=brass;
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,face=landmarkGroup(mast,Math.sin(a)*.433,.83,Math.cos(a)*.433,a);
  box(0,1.54,0,.283,2.88,.04,'darkWood','#626e65',face);
  for(const s of [-1,1]){const strip=box(s*.157,1.52,.022,.034,2.94,.046,'bronze','#ac946c',face);strip.material=brass;}
  for(let j=0;j<4;j++)remnantGlyph(landmarkGroup(face,0,.45+j*.64,.028),.275,(i+j)%4);
 }
 for(const side of [-1,1]){
  const fin=landmarkGroup(pedestal,side*1.85,1.34,-.24),h=side<0?3.12:4.09;fin.rotation.z=side*.073;fin.scale.x=1.16;
  const outline=new THREE.Shape();outline.moveTo(-.37,0);outline.lineTo(.44,0);outline.lineTo(.44,h*.67);outline.quadraticCurveTo(.40,h*.82,-side*.36,h*.86);outline.lineTo(-side*.48,h);outline.lineTo(-side*.76,h-.07);outline.lineTo(-side*.63,h*.79);outline.lineTo(-.36,h*.62);outline.closePath();
  const shard=new THREE.ExtrudeGeometry(outline,{depth:.61,bevelEnabled:true,bevelSize:.055,bevelThickness:.05,bevelSegments:1});
  const cutStone=craftSurface('ashlar','#afaa96');cutStone.emissive.set('#595749');cutStone.emissiveIntensity=.32;
  mesh(shard,cutStone,0,0,-.31,fin);
  for(const [yy,ww] of [[.11,.96],[.34,.80],[.54,.69]])dressedBlock(fin,0,yy,-.03,ww,.19,.87,'iron102','#97896d',1.62);
  for(const s of [-1,1])beam(V3(s*.28,.56,.35),V3(s*.19,h*.88,.35),.032,'bronze','#ac9970',fin);
  for(let j=0;j<3;j++)remnantGlyph(landmarkGroup(fin,.02,.55+j*h*.20,.37),.45,(j+1)%4);
 }
 obstacle(x+dx,z+dz,3.6,3.6,'remnant device');
 // Keep the front open for the game camera and the original southern approach.
 for(let i=0;i<=28;i++){
  const a=(-1.60+i/28*3.20),xx=Math.sin(a)*17.4,zz=-Math.cos(a)*13.2;
  if(xx>11&&zz>-5.2)continue;
  if(zz<-8&&xx>.65&&xx<13.5)continue;
  if(Math.abs(x+xx-remnantStair[0])<5.1&&Math.abs(z+zz-remnantStair[1]+3.1)<6.0)continue;
  const ht=4.4+rng()*2.5;chamberRock(g,xx,1.55,zz,2.8+rng(),ht,2.75,i%4?'rockSlate':'rockGranite',a+rng()*2);
  chamberRock(g,xx*.97,ht*.79,zz+.2,3.4,1.35,2.75,i%3?'rockSlate':'rockMoss',a+.91);
  if(i%2===0){chamberRock(g,xx*1.07,ht+1.5,zz-1.4,4.25,1.95,3.45,'rockSlate',a+.36);chamberRock(g,xx*.89,-.15,zz+1.37,2.1,1.13,1.74,'rockMoss',a-.55);}
  if(i%4===1&&zz<-2){
   gardenFern(g,xx*.93,.16,zz+2.21,.82+.48*rng(),a);
   chamberRock(g,xx*.95,.07,zz+2.42,.55,.31,.66,'rockMoss',a*.8);
  }
  if(i%3===0){for(let j=0;j<3;j++){const rx=xx+(j-1)*.43;boundTimber(g,[V3(rx,ht*.92,zz+1.51),V3(rx-.43,ht*.69,zz+1.68),V3(rx+.14,ht*.46,zz+1.92),V3(rx-.21,ht*(.23+.16*rng()),zz+1.87)],.038,false);}}
 }
 const stairYaw=.37,steps=landmarkGroup(world,remnantStair[0],groundAt(...remnantStair),remnantStair[1],stairYaw);
 steps.updateMatrixWorld(true);
 // A continuous, stratified soffit connects the hanging rock to the wall
 // above the recess. The front and the rising daylight stair remain open.
 const vv=[],tex=[];
 for(let j=0;j<22;j++){
  const a=j*TAU/22+.018,b=(j+1)*TAU/22-.018,outer=4.46+.12*Math.sin(j*5.3);
  const pts=[],uv=[];
  const wedge=(ang,r)=>{const u=dx+Math.sin(ang)*r,v=dz+Math.cos(ang)*r;pts.push(u,flagY(u,v)+.037,v);uv.push(u*.31,v*.31);};
  for(const [t,r] of [[a,3.70],[a,outer],[b,outer],[a,3.70],[b,outer],[b,3.70]])wedge(t,r);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();mesh(geo,craftSurface('laidFlags',j%3?'#aca99a':'#9e9f94'),0,0,0,g);
 }
 for(let i=0;i<16;i++){
  const x0=-6.4+i*1.30,x1=x0+1.30;
  const lip=u=>[u,8.62+.46*Math.sin(u*.82)+.25*Math.cos(u*2.04),-8.95+.63*Math.sin(u*.67)];
  const face=u=>[u,8.96+.27*Math.cos(u*1.31),-13.50];
  const cap=u=>[u,10.89+.52*Math.cos(u*.46),-11.52];
  for(const tri of [[lip(x0),face(x1),face(x0)],[lip(x0),lip(x1),face(x1)],[lip(x0),cap(x1),lip(x1)],[lip(x0),cap(x0),cap(x1)]]){
   for(const p of tri){vv.push(...p);tex.push(p[0]*.28,(p[2]+p[1]*.62)*.34);}
  }
 }
 for(let i=0;i<9;i++){
  const xx=-10.6+i*2.31,yy=7.87+.66*Math.cos(i*.92),zz=-8.23+.55*Math.cos(i*1.89);
  if(xx< -5.2)continue;
  chamberRock(g,xx,yy,zz,2.04+.36*(i%2),.79+.27*(i%3),1.46,'rockSlate',i*.73);
 }
 const ceiling=new THREE.BufferGeometry();ceiling.setAttribute('position',new THREE.Float32BufferAttribute(vv,3));ceiling.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));ceiling.computeVertexNormals();
 mesh(ceiling,craftSurface('rockSlate','#959b90'),0,0,0,g);
 const niche=landmarkGroup(g,5.7,.14,-9.76);
 for(const side of [-1,1])for(let i=0;i<4;i++)
  dressedBlock(niche,side*1.93,.51+i*.96,-.35,.76,.94,1.65,'ashlar',i%2?'#727c78':'#828781',1.8);
 for(let i=0;i<11;i++){
  const a=(i+.5)*Math.PI/11,stone=dressedBlock(niche,1.94*Math.cos(a),3.88+1.94*Math.sin(a),-.35,.61,.75,1.66,'ashlar',i%3?'#838982':'#979b90',1.7);
  stone.rotation.z=a-Math.PI/2;
 }
 // The right-hand archivolt opens onto a dogleg passage and a little
 // instrument chamber. Its doorway, wall openings and floor share one plan.
 const nx=x+5.7,nz=z-9.76;
 function galleryWall(u,v,w,d){
  dressedBlock(niche,u,2.54,v,w,5.08,d,'laidFlags','#868e82',2.48);
  obstacle(nx+u,nz+v,w,d,'excavated wall');
 }
 galleryWall(-2.02,-3.88,.66,8.85);galleryWall(2.02,-1.56,.66,4.20);
 galleryWall(1.92,-8.28,8.57,.66);galleryWall(6.03,-5.39,.60,5.63);
 galleryWall(4.06,-2.66,4.29,.50);
 for(const [u,v,w,d] of [[0,-3.42,3.63,8.93],[3.88,-5.39,4.65,5.51]]){
  dressedBlock(niche,u,.055,v,w,.22,d,'laidFlags','#a6a696',2.33);
  floor.steps.push({x:nx+u,z:nz+v,w:w/2,d:d/2,y:g.position.y+.305});
  dressedBlock(niche,u,5.13,v,w+.45,.46,d,'rockSlate','#747b74',2.61);
 }
 for(const xx of [-1.15,1.05])for(let j=0;j<3;j++){
  const mark=landmarkGroup(niche,xx,1.57+j*.60,-7.93);remnantGlyph(mark,.73,j+1);
 }
 dressedBlock(niche,4.75,.58,-6.98,1.81,1.15,.82,'ashlar','#9ba394',1.69);
 obstacle(nx+4.75,nz-6.98,1.81,.82,'stone instrument table');
 landmarkDrum(niche,4.72,1.16,-6.98,.32,.43,.26,'bronze','#b2a284');
 const instrument=landmarkGroup(niche,4.72,1.81,-6.98);
 for(const angle of [-.62,.73]){const ring=landmarkHoop(instrument,0,0,0,.38,.036,'bronze','#c8b785');ring.rotation.y=angle;ring.rotation.z=angle*.41;}
 beam(V3(0,-.43,0),V3(0,.42,0),.039,'metal','#b6ac91',instrument);
 landmarkLamp(niche,3.54,2.66,-7.39,.56);
 // Register the sconce with the same bounded light pool used by other POIs.
 (world.userData.lampSources??=[]).push(V3(nx+3.54,g.position.y+3.05,nz-7.13));
 world.userData.remnantAnnex=[nx+4.15,nz-5.17];
 world.userData.remnantGalleryDoor=[nx,nz];
 for(const [xx,yy,zz,w,h,d,a] of [[-4.4,8.96,-12.2,6.75,1.55,3.9,.75],[4.2,8.39,-12.6,4.95,2.21,3.7,1.17],[10.6,6.95,-8.9,4.61,1.77,3.5,2.73]]){
  chamberRock(g,xx,yy,zz,w,h,d,'rockSlate',a);
  for(let j=0;j<3;j++){const ax=xx-1.53+j*1.24,az=zz+d*.59;
   boundTimber(g,[V3(ax,yy-1.0,az),V3(ax-.35,yy-1.91,az+.47),V3(ax+.18,yy-2.86-.35*j,az+.66),V3(ax-.23,yy-3.63-.42*j,az+.72)],.059,false);
  }
 }
 const limestone=detailedStone105('rockLimestone');
 const wornTreads=['#121915','#263129','#41493c'].map(tint=>{
  const m=limestone.clone();m.onBeforeCompile=limestone.onBeforeCompile;m.customProgramCacheKey=limestone.customProgramCacheKey;
  m.color.set('#b1ad9c');m.emissive.set(tint);m.emissiveIntensity=.33;return m;
 });
 for(let i=0;i<18;i++){
  const y=.23+i*.35,z=1.19-i*.48,step=box(0,y*.5,z,4.53,y,.54,'wall',stone[i%4],steps);step.material=detailedStone105('rockSlate');
  const tread=box(0,y+.047,z+.04,4.62,.094,.58,'wall',stone[i%4],steps);tread.material=wornTreads[Math.min(2,Math.floor(i/3.4))];
  const mid=steps.localToWorld(V3(0,y+.094,z+.04));
  floor.steps.push({x:mid.x,z:mid.z,w:2.31,d:.29,y:mid.y,yaw:stairYaw});
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const xx=side*(2.96+.14*Math.sin(i*2+side)),zz=-i*1.25,yy=.62+i*.57;
  chamberRock(steps,xx,yy,zz,.72,.82+i*.09,.97,i%3?'rockSlate':'rockMoss',side+i);
  const curb=dressedBlock(steps,side*1.94,yy-.23,zz,.57,.67,1.29,'ashlar','#9d9e8e',2.3);curb.rotation.z=side*.047*Math.sin(i);
 }
 for(const side of [-1,1])for(let i=0;i<3;i++)
  dressedBlock(steps,side*2.66,5.43+i*.71,-7.39,.68,.70,2.09,'ashlar','#939b92',1.87);
 for(let i=0;i<11;i++){
  const a=(i+.5)*Math.PI/11,block=dressedBlock(steps,2.66*Math.cos(a),7.03+2.44*Math.sin(a),-7.39,.64,.75,2.09,'ashlar','#9ea196',1.87);
  block.rotation.z=a-Math.PI/2;
 }
 // Roots emerge from the two fractured reveals above the stair and cling
 // to the side masonry, keeping the centre of the opening clear.
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const xx=side*(2.09+.18*j),zz=-5.92+.33*j,top=7.28+.22*j;
   const spine=[V3(xx+side*.66,top+.36,zz-.55),V3(xx,top,zz),V3(xx-side*.19,top-.67,zz+.09),V3(xx+side*.10,top-1.13-.16*j,zz+.14)];
   mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spine),12,.035+.006*j,5,false),craftSurface('waxedOak','#8e7e66'),0,0,0,steps);
   const a=spine[2];beam(a,V3(a.x+side*.29,a.y-.45,a.z+.095),.021,'bark','#816c50',steps);
  }
  for(let j=0;j<4;j++){
   const v=-3.8+j*.86,xx=side*(2.63+.13*Math.sin(j*2.4));
   chamberRock(steps,xx,2.15-j*.49,v,.62,.28,.73,'rockMoss',side+j);
   if(j%2===0)gardenFern(steps,xx,2.32-j*.49,v,.41+.11*j,side*1.8+j);
  }
 }
 const aperture=new THREE.Shape();
 aperture.moveTo(-2.59,5.96);aperture.lineTo(2.59,5.96);aperture.lineTo(2.59,7.02);
 for(let i=0;i<=32;i++){
  const a=i*Math.PI/32;aperture.lineTo(2.59*Math.cos(a),7.02+2.33*Math.sin(a));
 }
 aperture.closePath();
 const skyOpening=new THREE.ShapeGeometry(aperture),uv=skyOpening.attributes.uv,pos=skyOpening.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+2.59)/5.18,(pos.getY(i)-5.96)/3.39);
 const light=mesh(skyOpening,new THREE.ShaderMaterial({side:THREE.DoubleSide,
  vertexShader:'varying vec2 passage;void main(){passage=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 passage;void main(){
   float x=passage.x,y=passage.y;
   float ridge=.47+.091*sin(x*7.6)+.11*cos(x*3.2)+.056*sin(43.*x)+.027*sin(109.*x);
   vec3 morning=mix(vec3(.27,.38,.38),vec3(.56,.65,.61),smoothstep(.26,.91,y));
   vec3 hill=mix(vec3(.10,.22,.18),vec3(.30,.41,.32),smoothstep(.09,.44,y));
   gl_FragColor=vec4(mix(hill,morning,smoothstep(ridge-.016,ridge+.016,y)),1.);
  }`
 }),0,0,-8.33,steps);light.name='Daylight beyond the stone stair';
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const a=landmarkGroup(steps,side*(2.25-.25*i),7.16+.45*i,-7.78);
  hallTimber(a,[V3(side*.70,.61,-.05),V3(0,.12,.04),V3(-side*.32,-.40,.03)],.048);
  for(let n=0;n<3;n++){
   const willow=landmarkPiece(a,branchSpray66(13+i),'leafSpray',n%2?'#819478':'#627a61',(-side*.21)*n,-.21*n,.02,.52,.57,.50);willow.rotation.z=side*.35;
  }
 }
 for(const s of [-1,1])for(let j=0;j<3;j++)chamberRock(steps,s*(3.07+.17*j),4.14+.12*j,-5.63-j*.92,.75,1.81,1.25,'rockGranite',s*(j+.46));
 for(const s of [-1,1]){
  chamberRock(steps,s*2.68,5.48,-5.22,.72,1.71,1.22,'rockSlate',s*2.18);
  const canopy=landmarkGroup(steps,s*.69,5.91,-5.76);
  for(let j=0;j<3;j++)hallTimber(canopy,[V3(s*(.70-j*.21),.73,.07),V3(s*(.35-j*.15),.25,.12),V3(-s*j*.055,-.18-j*.13,.09)],.034);
 }
 for(let k=0;k<8;k++){
  const x=-3.7+k*1.02,y=7.66+.52*Math.cos(k*2);
  if(Math.abs(x)<2.58)continue;
  chamberRock(steps,x,y,-9.28,1.04,.77,.90,'rockGranite',k);
  if(k%2===0)gardenFern(steps,x,y-.47,-9.56,.56,k);
 }
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const face=landmarkGroup(pedestal,side*(.95+j*.31),1.40,-.18);
  hallTimber(face,[V3(-side*.27,.07,0),V3(side*.02,.22,.04),V3(side*.42,.64,.076),V3(side*.70,1.25+j*.37,.09),V3(side*.71,2.07+j*.48,.10)],.12);
 }
 const bounce=new THREE.SpotLight('#ffe7bd',240,39,.63,.85,2);
 bounce.position.copy(steps.localToWorld(V3(-.38,8.04,-6.82)));bounce.target.position.copy(g.localToWorld(V3(-.8,.24,4.7)));world.add(bounce,bounce.target);
 const shaftMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 shaftUv;void main(){shaftUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 shaftUv;void main(){float soft=sin(3.14159*shaftUv.x)*sin(3.14159*shaftUv.y);gl_FragColor=vec4(.79,.85,.73,soft*soft*.205);}'});
 for(let i=0;i<3;i++){const shaft=mesh(new THREE.PlaneGeometry(1.08+i*.25,10.7),shaftMat,.33+i*.72,3.45,-1.46,steps);shaft.rotation.x=-.83;shaft.rotation.z=.43;shaft.castShadow=false;}
 const spill=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){float a=1.-smoothstep(.09,1.,length((v-.5)*2.));float shadow=.78+.22*smoothstep(-.75,.75,sin(v.x*27.+v.y*4.));gl_FragColor=vec4(.90,.77,.57,.23*a*a*shadow);}'});
 const pool=mesh(new THREE.PlaneGeometry(5.15,8.86),spill,1.39,.43,2.76,steps);pool.rotation.order='YXZ';pool.rotation.x=-Math.PI/2;pool.rotation.y=.41;pool.castShadow=false;pool.userData.dynamicFX=true;
 const grains=[],random=seeded(9064);
 for(let i=0;i<11;i++){const t=random();grains.push(...steps.localToWorld(V3(-.58+t*1.8+(random()-.5)*1.13,.80+t*3.02,2.82-t*5.12+(random()-.5)*.69)).toArray());}
 const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(grains,3));
 const dust=new THREE.Points(dustGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{clockTime:windUniforms.time},
  vertexShader:'uniform float clockTime;varying float light;void main(){vec3 p=position;p.x+=.14*sin(p.z+clockTime*.29);p.y+=.17*cos(p.x+clockTime*.19);light=.14+.09*sin(p.z*2.+clockTime*.24);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=1.8;}',
  fragmentShader:'varying float light;void main(){gl_FragColor=vec4(.91,.82,.68,(1.-smoothstep(.06,.5,length(gl_PointCoord-.5)))*light);}' }));
 dust.name='Dust in the stair light';dust.userData.dynamicFX=true;world.add(dust);
}
const requestsBeforeRemnant=buildLocalRequests16;
buildLocalRequests16=function(...args){
 const result=requestsBeforeRemnant(...args);
 if(activeScene.key!=='depths')return result;
 const board=world.userData.localRequests16?.props.find(o=>o.type==='localBoard')?.requestProp;
 if(board&&!board.userData.remnantTablet){
  board.clear();board.userData.remnantTablet=true;
  dressedBlock(board,0,.18,0,1.48,.36,.32,'rockSlate','#a29c87',1.3);
  dressedBlock(board,0,.64,0,1.31,.71,.25,'ashlar','#9c9889',1.3);
  dressedBlock(board,0,.72,.14,1.06,.46,.045,'iron102','#a69878',1.21);
  for(let i=0;i<3;i++)box(0,.83-i*.105,.17,.73-i*.13,.021,.018,'bronze','#bfb393',board);
 }
 return result;
};
const heightBeforeRemnantWalk=heightAt;
heightAt=function(x,z,...args){
 let y=heightBeforeRemnantWalk(x,z,...args);
 if(activeScene?.key==='highmere'){
  const data=world?.userData;
  if(data?.palaceSteps&&Math.abs(x+70)<3.9&&z< -141.6)for(const tread of data.palaceSteps)if(Math.abs(x-tread.x)<=tread.w&&Math.abs(z-tread.z)<=tread.d+.006)return tread.y;
 }
 const floor=world?.userData.remnantWalk;if(!floor||activeScene?.key!=='depths')return y;
 const radius=Math.hypot(x-floor.x,z-floor.z);
 for(const course of floor.courses)if(radius<=course.r)y=Math.max(y,course.y);
 for(const step of floor.steps){
  const dx=x-step.x,dz=z-step.z,c=Math.cos(step.yaw??0),s=Math.sin(step.yaw??0);
  if(Math.abs(dx*c-dz*s)<=step.w&&Math.abs(dx*s+dz*c)<=step.d)y=Math.max(y,step.y);
 }
 return y;
};
function remnantGlyph(g,size,form){
 const strokes=[[[0,.43],[0,-.40]],[[-.33,.22],[0,.0]],[[0,.0],[.33,.23]]];
 if(form%2)strokes.push([[0,.42],[.30,.23]]);
 if(form>1)strokes.push([[-.29,-.15],[0,-.39]],[[0,-.39],[.29,-.14]]);
 for(const [a,b] of strokes)beam(V3(a[0]*size,a[1]*size,.012),V3(b[0]*size,b[1]*size,.012),size*.044,'metal','#c1b391',g);
}
const relayBeforeFernStage=mechanism46;
mechanism46=function(x,z){if(activeScene?.key==='depths')remnantStage(x,z);else relayBeforeFernStage(x,z);};
const lightBeforeRemnantStage=updateLighting;
updateLighting=function(...args){
 const result=lightBeforeRemnantStage(...args);if(battle)return result;
 const room=fernRoomSpecs[activeScene?.key];
 if(room){
  // Sky light through the clerestory balances the existing pools of firelight.
  // Retain the solar intensity, night progression and local lantern controls.
  const day=interior66.day.value;
  hemi.color.set(day>.2?'#d4e5e8':'#a7b7c7');hemi.groundColor.set(room.category==='equipment'?'#686765':'#766f61');
  hemi.intensity=.66+1.02*day;sun.color.set(day>.2?'#f5efe1':'#91b7df');sun.intensity=.16+1.79*day;
  if(skyBounce17){skyBounce17.color.set('#d9e4e1');skyBounce17.intensity=.38+.52*day;}
  for(const [i,lamp] of (world.userData.lanterns??[]).entries())
   if(i>0&&!(lamp.userData.effectUntil>clock))lamp.color.set('#f5e7d6');
  return result;
 }
 if(activeScene?.key!=='depths')return result;
 sun.color.set('#eedec1');sun.intensity=1.23;
 sun.position.set(87,22,12);sun.target.position.set(109,groundAt(109,26),27);sun.target.updateMatrixWorld();sun.updateMatrixWorld(true);
 sceneryLight.direction.value.copy(sun.position).sub(sun.target.position).normalize();
 hemi.color.set('#b7c3c7');hemi.groundColor.set('#787367');hemi.intensity=.91;
 return result;
};
const doorsBeforeFernStage=addInteriorDoors;
addInteriorDoors=function(...args){
 const result=doorsBeforeFernStage(...args),key=activeScene?.key;if(key==='fern'){
  for(const g of world.userData.buildings){
   const id=g.userData.fernInterior;if(!id)continue;
   // Fire billboards need the actual hearth transform after the masonry is batched.
   if(g.userData.forgeMouth)environmentFire163(g,'forge',...g.userData.forgeMouth,.70);
   const door=g.userData.door;createInteraction('interiorDoor',door.x,door.z,'Enter '+fernRoomSpecs[id].name);Object.assign(interactables.at(-1),{interior:id,radius:2.65});
  }
  caveMouth(...fernCaveDoor);
 }
 if(key==='fern'||key==='depths'){const place=key==='fern'?fernCaveDoor:remnantStair;createInteraction('remnantPassage',place[0],place[1]+1.12,key==='fern'?'Descend to the underground remnant':'Climb to Fern Hollow');interactables.at(-1).radius=2.85;}
 return result;
};
const actionBeforeFernStage=act;
act=function(o){
 if(o?.type!=='remnantPassage')return actionBeforeFernStage(o);
 if(dialogue||menu||eventAction||transition||battle)return;
 const down=activeScene.key==='fern';if(down){const reason=canExit({to:'depths'});if(reason){toast(reason);return;}}
 const place=down?remnantStair:fernCaveDoor;return changeJourneyScene(POIS[down?'depths':'fern'].id,[place[0],place[1]+2.62]);
};
const serviceBeforeFernStage=handleInteriorInteraction;
handleInteriorInteraction=function(o){
 const spec=fernRoomSpecs[activeScene?.key];if(!spec||!['shop','inn'].includes(o.type))return serviceBeforeFernStage(o);
 const inn=o.type==='inn',smith=spec.category==='equipment';
 startDialogue([[inn?'Innkeeper':smith?'Smith':'Provisioner',inn?'Come in from the trail. The guest rooms are ready.':smith?'Set your gear on the bench. Let’s see what will hold up on the trail.':'The baskets are fresh this morning. What do you need for the road?']],()=>openMenu(inn?'inn':'shop'));return true;
};
const cameraBeforeRemnantGallery=updateCamera;
updateCamera=function(dt,instant=false){
 const result=cameraBeforeRemnantGallery(dt,instant),door=world?.userData.remnantGalleryDoor;
 if(!door||activeScene?.key!=='depths'||!player||battle||restoration)return result;
 const u=player.x-door[0],v=player.z-door[1];
 if(u< -1.76||u>5.78||v>2.5||v< -7.98||(u>1.72&&v> -2.92))return result;
 const enter=1-smooth(-2.05,2.50,v),turn=smooth(.4,3.9,u),y=heightAt(player.x,player.z);
 const eye=V3(mix(player.x,Math.max(door[0]-.93,player.x-3.28),turn),y+3.03,player.z+mix(3.45,1.12,turn));
 const aim=V3(player.x+turn*.56,y+1.48,player.z-mix(.67,1.15,turn));
 camera.position.lerp(eye,enter);focusPoint.lerp(aim,enter);camera.fov=mix(camera.fov,55,enter);
 camera.lookAt(focusPoint);camera.updateProjectionMatrix();camera.updateMatrixWorld();post.material.uniforms.focus.value=camera.position.distanceTo(focusPoint);
 for(const actor of actors)actor.mesh.quaternion.copy(camera.quaternion);
 return result;
};
const menuBeforeFernStage=renderMenu;
renderMenu=function(...args){const result=menuBeforeFernStage(...args);const spec=fernRoomSpecs[activeScene?.key];if(spec&&menu?.tab==='shop')$('#menu-title').textContent=spec.name;return result;};
