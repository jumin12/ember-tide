// Each water level's reflection image is read only where that water is drawn:
// a water pixel samples the image at its own reflected position (inside the
// projection of its triangle), moved by at most 0.0072 of the image by ripples,
// then filtered bilinearly; pixels outside the image get no reflection weight.
// Before a reflection pass, the texels any reading surface can reach are marked
// on a grid. Objects whose reflected bounds reach no marked cell only change
// texels that are never read, so that pass skips them. The water on screen is
// unchanged; the reflection just stops drawing what no water pixel can show.
const mirrorFootprint151={GX:160,GY:90,mask:new Uint8Array(160*90),sum:new Int32Array(161*91),armed:false,unbounded:false,
 matrix:new THREE.Matrix4(),rows:new Float64Array(15),width:1,height:1,active:false,k:[],considered151:0,hidden151:0,
 tiles:new WeakMap(),passes:0,skipped:0,considered:0,enabled:true,installed:null,margin:3,scale:.15,tile:3,
 gain:new WeakMap(),target:null,minGain:.15,pause:60,paused:0};
const footprintTmp151={m:new THREE.Matrix4(),v:new THREE.Matrix4(),f:new THREE.Frustum(),s:new THREE.Sphere(),c:new Float64Array(24)};
// Static water geometry, split once into small local-space boxes. A box always
// contains the triangles assigned to it, so its projection covers theirs.
function footprintTiles151(g){
 const q=mirrorFootprint151,pos=g.attributes.position;let t=q.tiles.get(g);
 if(t&&t.version===pos.version&&t.count===pos.count)return t.boxes;
 const size=q.tile,cells=new Map(),idx=g.index,count=idx?idx.count:pos.count-pos.count%3;
 for(let i=0;i+2<count;i+=3){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let k=0;k<3;k++){const v=idx?idx.getX(i+k):i+k,x=pos.getX(v),y=pos.getY(v),z=pos.getZ(v);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  const key=Math.floor((x0+x1)*.5/size)+','+Math.floor((z0+z1)*.5/size);let b=cells.get(key);
  if(!b)cells.set(key,b=[x0,y0,z0,x1,y1,z1]);else{if(x0<b[0])b[0]=x0;if(y0<b[1])b[1]=y0;if(z0<b[2])b[2]=z0;if(x1>b[3])b[3]=x1;if(y1>b[4])b[4]=y1;if(z1>b[5])b[5]=z1;}
 }
 const boxes=new Float64Array(cells.size*6);let o=0;for(const b of cells.values()){boxes.set(b,o);o+=6;}
 q.tiles.set(g,{version:pos.version,count:pos.count,boxes});return boxes;
}
// Mark the cells under one projected box (8 homogeneous corners u,v,w), clipped
// to w>=eps and to the image, widened by the ripple and filter margin.
function footprintMarkBox151(c){
 const q=mirrorFootprint151,eps=.001;let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity,front=0;
 for(let i=0;i<8;i++){const w=c[i*3+2];if(w>=eps){front++;const u=c[i*3]/w,v=c[i*3+1]/w;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v;}}
 if(!front)return;
 if(front<8){
  // Box edges join corners that differ in one axis bit; clip those crossing w=eps.
  for(let i=0;i<8;i++)for(let bit=1;bit<8;bit<<=1){if(i&bit)continue;const j=i|bit,wi=c[i*3+2],wj=c[j*3+2];if((wi>=eps)===(wj>=eps))continue;
   const t=(eps-wi)/(wj-wi),u=(c[i*3]+(c[j*3]-c[i*3])*t)/eps,v=(c[i*3+1]+(c[j*3+1]-c[i*3+1])*t)/eps;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v;}
 }
 if(!(u0===u0&&u1===u1&&v0===v0&&v1===v1)){q.unbounded=true;return;}
 if(!(u1>0&&u0<1&&v1>0&&v0<1))return;
 const mu=q.sampleMargin+2/q.width,mv=q.sampleMargin+2/q.height;
 u0=Math.max(0,u0-mu);u1=Math.min(1,u1+mu);v0=Math.max(0,v0-mv);v1=Math.min(1,v1+mv);
 const x0=Math.max(0,Math.floor(u0*q.GX)),x1=Math.min(q.GX-1,Math.floor(u1*q.GX)),y0=Math.max(0,Math.floor(v0*q.GY)),y1=Math.min(q.GY-1,Math.floor(v1*q.GY));
 for(let y=y0;y<=y1;y++)q.mask.fill(1,y*q.GX+x0,y*q.GX+x1+1);
}
// Readers: every water surface that will sample this image, projected with the
// image's own matrix. A 0.3 m vertical allowance covers level changes while an
// image is reused (at most 65 ms under 1.67's rules).
function armMirrorFootprint151(matrix,target,readers,reprojectionMargin=0){
 const q=mirrorFootprint151;q.armed=false;if(!q.enabled)return;
 q.target=target;q.mask.fill(0);q.unbounded=false;q.matrix.copy(matrix);q.width=Math.max(1,target.width);q.height=Math.max(1,target.height);
 q.sampleMargin=.0072+reprojectionMargin;
 const m=footprintTmp151.m,e=m.elements,c=footprintTmp151.c;
 for(const o of readers){
  const g=o.geometry;if(!g?.attributes.position){q.unbounded=true;break;}
  o.updateWorldMatrix(true,false);m.multiplyMatrices(matrix,o.matrixWorld);
  // Local y allowance equivalent to 0.3 m of world height at the water's scale.
  const w=o.matrixWorld.elements,sy=Math.hypot(w[4],w[5],w[6])||1,dy=.3/sy;
  const boxes=footprintTiles151(g);
  for(let b=0;b<boxes.length&&!q.unbounded;b+=6){
   for(let i=0;i<8;i++){const x=boxes[b+(i&1?3:0)],y=i&2?boxes[b+4]+dy:boxes[b+1]-dy,z=boxes[b+(i&4?5:2)];
    c[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];c[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];c[i*3+2]=e[3]*x+e[7]*y+e[11]*z+e[15];}
   footprintMarkBox151(c);
  }
  if(q.unbounded)break;
 }
 if(q.unbounded)return;
 // Summed-area table: any rectangle of cells is answered in constant time.
 const W=q.GX+1,sum=q.sum;sum.fill(0,0,W);
 for(let y=0;y<q.GY;y++){let row=0;sum[(y+1)*W]=0;for(let x=0;x<q.GX;x++){row+=q.mask[y*q.GX+x];sum[(y+1)*W+x+1]=sum[y*W+x+1]+row;}}
 // Projection rows for u, v and w, with the length of each row's xyz part.
 const me=matrix.elements,r=q.rows;
 r[0]=me[0];r[1]=me[4];r[2]=me[8];r[3]=me[12];r[4]=me[1];r[5]=me[5];r[6]=me[9];r[7]=me[13];r[8]=me[3];r[9]=me[7];r[10]=me[11];r[11]=me[15];
 r[12]=Math.hypot(r[0],r[1],r[2]);r[13]=Math.hypot(r[4],r[5],r[6]);r[14]=Math.hypot(r[8],r[9],r[10]);
 q.armed=true;
}
function disarmMirrorFootprint151(){mirrorFootprint151.armed=false;mirrorFootprint151.active=false;}
// Culling pays only when it removes a real share of a pass. Where it removed
// little (wide open-water views), that image is drawn whole for a while, as
// before, and the bookkeeping is skipped. Either way the image is the same.
function footprintWorthy151(target){
 const q=mirrorFootprint151,g=q.gain.get(target);if(!q.enabled)return false;if(!g||g.rest<=0)return true;
 g.rest--;q.paused++;return false;
}
// True when a sphere (centre x,y,z, radius rad) can reach a marked cell. Over
// the sphere each row's value lies within its centre value plus or minus rad
// times the row length, so the projected position lies between the ratios of
// those extremes (w stays positive). Unbounded cases count as reaching.
function footprintSphereReaches151(x,y,z,rad){
 const q=mirrorFootprint151,r=q.rows;
 const nw=r[8]*x+r[9]*y+r[10]*z+r[11],dw=rad*r[14],w0=nw-dw,w1=nw+dw;if(!(w0>.001))return true;
 const nu=r[0]*x+r[1]*y+r[2]*z+r[3],du=rad*r[12],nv=r[4]*x+r[5]*y+r[6]*z+r[7],dv=rad*r[13];
 const u0=Math.min((nu-du)/w0,(nu-du)/w1),u1=Math.max((nu+du)/w0,(nu+du)/w1),v0=Math.min((nv-dv)/w0,(nv-dv)/w1),v1=Math.max((nv+dv)/w0,(nv+dv)/w1);
 if(!(u0===u0&&u1===u1&&v0===v0&&v1===v1))return true;
 if(!(u1>=0&&u0<=1&&v1>=0&&v0<=1))return false;
 const x0=Math.max(0,Math.floor(u0*q.GX)),x1=Math.min(q.GX-1,Math.floor(u1*q.GX)),y0=Math.max(0,Math.floor(v0*q.GY)),y1=Math.min(q.GY-1,Math.floor(v1*q.GY));
 const W=q.GX+1,s=q.sum;return s[(y1+1)*W+x1+1]-s[y0*W+x1+1]-s[(y1+1)*W+x0]+s[y0*W+x0]>0;
}
// three.js tests each object against the pass's view before drawing it. While
// a reflection pass is armed, an object in view whose reflected sphere (inflated
// by 3 m or 15% of its radius, for wind sway and level-of-detail swaps) reaches
// no sampled texel is reported out of view, so only that pass skips it. The test
// applies only to the frustum built from the reflection camera for this pass.
function beginMirrorFootprint151(){
 const q=mirrorFootprint151;if(!q.armed)return;
 const planes=footprintTmp151.f.setFromProjectionMatrix(footprintTmp151.v.multiplyMatrices(reflectionCamera.projectionMatrix,reflectionCamera.matrixWorldInverse)).planes;
 q.k=planes.map(p=>p.constant);q.active=true;q.considered151=0;q.hidden151=0;
}
function endMirrorFootprint151(){
 const q=mirrorFootprint151;if(!q.active)return;q.active=false;
 q.considered+=q.considered151;q.skipped+=q.hidden151;q.passes++;
 q.gain.set(q.target,{rest:q.hidden151<q.considered151*q.minGain?q.pause:0});
}
const footprintInView151=THREE.Frustum.prototype.intersectsObject;
THREE.Frustum.prototype.intersectsObject=function(object){
 const inView=footprintInView151.call(this,object),q=mirrorFootprint151;
 if(!inView||!q.active||!q.armed)return inView;
 const p=this.planes,k=q.k;if(p[0].constant!==k[0]||p[1].constant!==k[1]||p[2].constant!==k[2]||p[3].constant!==k[3]||p[4].constant!==k[4]||p[5].constant!==k[5])return inView;
 if(!object.isMesh||object.isSkinnedMesh||object.userData.water62)return inView;
 const g=object.geometry;for(const key in g?.morphAttributes)return inView;
 const base=object.boundingSphere!==undefined?object.boundingSphere:g.boundingSphere;if(!base||!(base.radius>=0))return inView;
 const s=footprintTmp151.s.copy(base).applyMatrix4(object.matrixWorld);q.considered151++;
 if(footprintSphereReaches151(s.center.x,s.center.y,s.center.z,s.radius+Math.max(q.margin,s.radius*q.scale)))return true;
 q.hidden151++;return false;
};
// The pass is armed just before three.js lists the objects to draw.
function installMirrorFootprint151(){
 if(!scene||mirrorFootprint151.installed===scene)return;mirrorFootprint151.installed=scene;
 const before=scene.onBeforeRender,after=scene.onAfterRender;
 scene.onBeforeRender=function(r,s,c,...args){before.call(this,r,s,c,...args);if(c===reflectionCamera)beginMirrorFootprint151();};
 scene.onAfterRender=function(r,s,c,...args){endMirrorFootprint151();after.call(this,r,s,c,...args);};
}
