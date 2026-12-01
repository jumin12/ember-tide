// Instance matrices are always stored as 16 consecutive Float32 values. Writing
// them through Matrix4.toArray shares one megamorphic store path with every
// other array type in the renderer, which dominated world construction. These
// dedicated copies store the same elements with the same Float32 rounding.
THREE.InstancedMesh.prototype.setMatrixAt=function(index,matrix){
 const a=this.instanceMatrix.array,e=matrix.elements,o=index*16;
 a[o]=e[0];a[o+1]=e[1];a[o+2]=e[2];a[o+3]=e[3];a[o+4]=e[4];a[o+5]=e[5];a[o+6]=e[6];a[o+7]=e[7];
 a[o+8]=e[8];a[o+9]=e[9];a[o+10]=e[10];a[o+11]=e[11];a[o+12]=e[12];a[o+13]=e[13];a[o+14]=e[14];a[o+15]=e[15];
};
THREE.InstancedMesh.prototype.getMatrixAt=function(index,matrix){
 const a=this.instanceMatrix.array,e=matrix.elements,o=index*16;
 e[0]=a[o];e[1]=a[o+1];e[2]=a[o+2];e[3]=a[o+3];e[4]=a[o+4];e[5]=a[o+5];e[6]=a[o+6];e[7]=a[o+7];
 e[8]=a[o+8];e[9]=a[o+9];e[10]=a[o+10];e[11]=a[o+11];e[12]=a[o+12];e[13]=a[o+13];e[14]=a[o+14];e[15]=a[o+15];
};

// Exact (x,z) -> value table for hot terrain query caches. Number keys compare
// with SameValueZero, exactly like Map keys (and like the former String() keys):
// +0 and -0 share an entry, as do all NaNs. No strings or per-row Maps are built.
const XZ_MISS={};
const xzBits=new Float64Array(2),xzWords=new Uint32Array(xzBits.buffer);
class XZTable{
 constructor(capacity=1024){this.initial=capacity;this.reset(capacity);}
 reset(capacity){this.mask=capacity-1;this.kx=new Float64Array(capacity);this.kz=new Float64Array(capacity);this.vals=new Array(capacity);this.used=new Uint8Array(capacity);this.size=0;}
 clear(){if(this.size||this.mask!==this.initial-1)this.reset(this.initial);}
 index(x,z){
  xzBits[0]=x;xzBits[1]=z;
  let h=Math.imul(xzWords[0]^Math.imul(xzWords[1],0x9e3779b1),0x85ebca6b)^Math.imul(xzWords[2]^Math.imul(xzWords[3],0xc2b2ae35),0x27d4eb2f);
  h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return h&this.mask;
 }
 get(x,z){
  if(x===0)x=0;else if(x!==x)x=NaN;if(z===0)z=0;else if(z!==z)z=NaN;
  const kx=this.kx,kz=this.kz,used=this.used,mask=this.mask;
  for(let i=this.index(x,z);used[i];i=(i+1)&mask){const a=kx[i],b=kz[i];if((a===x||a!==a&&x!==x)&&(b===z||b!==b&&z!==z))return this.vals[i];}
  return XZ_MISS;
 }
 set(x,z,value){
  if(x===0)x=0;else if(x!==x)x=NaN;if(z===0)z=0;else if(z!==z)z=NaN;
  const kx=this.kx,kz=this.kz,used=this.used,mask=this.mask;let i=this.index(x,z);
  for(;used[i];i=(i+1)&mask){const a=kx[i],b=kz[i];if((a===x||a!==a&&x!==x)&&(b===z||b!==b&&z!==z)){this.vals[i]=value;return this;}}
  used[i]=1;kx[i]=x;kz[i]=z;this.vals[i]=value;this.size++;
  if(this.size*2>mask){const old=this;const ox=old.kx,oz=old.kz,ov=old.vals,ou=old.used,n=mask+1;this.reset(n*2);for(let j=0;j<n;j++)if(ou[j])this.set(ox[j],oz[j],ov[j]);}
  return this;
 }
}
// Same partition as a Map keyed by x+','+z: numbers go to the table, any other
// key type keeps its original string key. size counts both, as Map.size did.
class XZCache{
 constructor(){this.table=new XZTable();this.other=new Map();}
 get size(){return this.table.size+this.other.size;}
 get(x,z){if(typeof x==='number'&&typeof z==='number')return this.table.get(x,z);const k=x+','+z;return this.other.has(k)?this.other.get(k):XZ_MISS;}
 set(x,z,value){if(typeof x==='number'&&typeof z==='number')this.table.set(x,z,value);else this.other.set(x+','+z,value);return this;}
 clear(){this.table.clear();this.other.clear();}
}
