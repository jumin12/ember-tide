// Painted trails and analytic contact lights share the battlefield depth buffer.
const BREN_EFFECT_COLOR={blue:'#49aaff',ice:'#9ae4ff',gold:'#ffbd55',white:'#ffe6a3',violet:'#9a77ff',red:'#fa594e'};
// Separate each Trello plate's colored midtones from its brightest filaments.
const BREN_PAINT_PALETTE={
  oath:['#ffcf00','#ffea66',.78], dawn:['#ffda00','#fff486',.72], riposte:['#0852ff','#77e2ff',.73],
  bulwark:['#3574fa','#d3edff',.35,.20], hold:['#5b91ed','#daeaff',.43,.29],
  intercept:['#1265ff','#9ee5ff',.68], shieldbreaker:['#f6a43e','#fff1bf',.31],
  merciful:['#ffd80d','#fff6a9',.74,.20], guardian:['#f5a638','#fff0b5',.46,.24],
  violetCrash:['#7438ca','#ffe6ce',.36], cleanse:['#ffae33','#fff0b5',.64,.29], hex:['#a047f5','#f6c6ff',.43],
  straight:['#136bff','#c3f7ff',.51], overhead:['#1f75ff','#cceeff',.48], uppercut:['#067fed','#aff5ff',.56]
};
// Presentation keeps the cue's game-rule contact point fixed. Each clip
// controls how long its windup reads and how far it follows through.
const BREN_POSE_PACING={
  bulwark:[.34,.20], dawnEdge:[.47,.13], holdTheLine:[.37,.32], intercept:[.46,.17],
  mercifulHand:[.16,.35], oathSweep:[.50,.18], riposte:[.66,.11], shieldbreaker:[.43,.20],
  radiantPride:[.35,.35], radiantCounter:[.42,.16]
};
const brenEffects={encounter:null,group:null,plane:null,entries:[],pending:[],cleanse:null,wave:[],events:[]};
const brenEffectVertex=`varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const brenPaintFragment=`
varying vec2 v;
uniform sampler2D painting;
uniform float age,alpha,gain,revealTime,flow,pulse,paletteMix;
uniform vec2 reveal;
uniform vec3 chroma,hot;
void main(){
  vec4 lit=texture2D(painting,v);
  lit.a*=smoothstep(.027,.12,lit.a);
  float edge=mix(.065,1.20,smoothstep(0.,revealTime,age));
  if(length(reveal)>.1){
    float across=dot(v-vec2(.5),reveal)+.5;
    lit.a*=1.-smoothstep(edge-.15,edge,across);
  }
  if(lit.a*alpha<.005)discard;
  float peak=max(lit.r,max(lit.g,lit.b));
  float low=min(lit.r,min(lit.g,lit.b));
  float crest=smoothstep(.12,.66,low/max(.001,peak))*smoothstep(.43,.96,peak)*smoothstep(.26,.76,lit.a);
  vec3 color=mix(lit.rgb,mix(chroma,hot,crest)*peak,paletteMix);
  float shimmer=1.+pulse*(sin(v.x*21.+v.y*10.-flow*9.)*.65+sin(v.y*33.+flow*12.)*.35);
  color*=gain*shimmer;
  color/=max(1.,max(color.r,max(color.g,color.b))/1.18);
  gl_FragColor=vec4(color,min(.98,lit.a*alpha));
}`;
const brenEffectFragment=`
varying vec2 v;
uniform vec3 tint;
uniform float age, alpha, form, phase;
const float PI=3.14159265;
float line(float x,float w){float aa=max(.0015,fwidth(x));float n=x/(w+aa*.55);return exp(-n*n);}
float hash(float n){return fract(sin(n*91.731)*17463.751);}
float segment(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
void main(){
  vec2 p=v*2.-1.; float radius=length(p),angle=atan(p.y,p.x),edge=0.,mist=0.;
  if(form<.5){
    float sweep=mod(phase+age*1.55-angle+6.2831853,6.2831853),tail=1.-smoothstep(.22,2.95,sweep);
    float outer=.72+.11*sin(sweep*.78),width=.10*sin(clamp(sweep/3.,0.,1.)*PI)+.02;
    edge=(line(radius-outer,.008)+line(radius-outer+width*.68,.005)*.48)*tail;
    mist=(line(radius-outer+width*.35,width*.57)*.52+line(radius-outer,.14)*.13)*tail;
  }else if(form<1.5){
    float wave=mix(.06,.91,pow(age,.62));
    vec2 q=p*mat2(cos(phase),-sin(phase),sin(phase),cos(phase));
    edge=exp(-radius*35.)*(1.-age)*1.3+line(q.y,.015)*exp(-abs(q.x)*6.)*(1.-age)+line(radius-wave,.008)*.55;
    mist=exp(-radius*6.)*.46+line(radius-wave,.076)*.16;
    for(int i=0;i<8;i++){
      float a=float(i)*2.39996+phase, len=.13+.46*hash(float(i)+phase);
      vec2 d=vec2(cos(a),sin(a));float r=len*(.42+age);
      edge+=line(segment(p,d*r,d*(r+len*.36*(1.-age))),.007)*(.92-age*.55);
    }
  }else if(form<2.5){
    float wave=.88, circle=line(radius-wave,.006)+line(radius-wave+.085,.005)*.82+line(radius-wave+.21,.005)*.65;
    float tick=pow(.5+.5*cos(angle*40.),20.)*step(.72,radius)*step(radius,.82);
    float rune=abs(fract(angle*12./(2.*PI)+.5)-.5);
    float glyph=line(abs(radius-.58)+rune*.36-.057,.006)*step(.49,radius)*step(radius,.67);
    edge=circle+tick*.67+glyph*.48;mist=line(radius-wave,.055)*.30+line(radius-.68,.16)*.095;
  }else if(form<3.5){
    float y=p.y+.04, side=abs(p.x), shoulder=1.-clamp(side/.65,0.,1.);
    float top=.52+.28*shoulder*shoulder, width=.65*sqrt(clamp((y+.76)/1.23,0.,1.));
    float shield=max(side-width,max(y-top,-y-.76));
    float star=(exp(-abs(p.x)*46.-abs(p.y)*3.8)+exp(-abs(p.y)*47.-abs(p.x)*4.5))*exp(-radius*1.2);
    float chevron=line(abs(p.x)*.68-p.y+.24,.012)*step(abs(p.x),.40)*.62;
    edge=line(shield,.010)+line(shield+.066,.007)*.56+star*.58+chevron*.34;
    mist=line(shield,.079)*.47+exp(-radius*3.)*.35;
    vec2 q=p*mat2(.92,.392,-.392,.92);float orbit=length(q*vec2(1.,2.33));
    edge+=line(orbit-mix(.61,.98,age),.007)*smoothstep(-.28,.2,sin(angle-phase-age*8.))*.90;
  }else if(form<5.5){
    for(int i=0;i<9;i++){
      float a=float(i)*2.399963+phase;vec2 ray=vec2(cos(a),sin(a)), side=vec2(-ray.y,ray.x);
      float end=.40+.52*hash(a), spread=(hash(a+4.)-.5)*.12;
      vec2 b=ray*end*.36+side*spread,c=ray*end*.65-side*spread;
      edge+=line(min(segment(p,ray*.04,b),min(segment(p,b,c),segment(p,c,ray*end))),.007)*(1.-age*.55);
      mist+=line(segment(p,b,c),.035)*.13;
    }
  }else if(form<6.5){
    for(int i=0;i<8;i++){
      float f=float(i),y=(hash(f+phase)-.5)*1.5,x=fract(hash(f+3.)+age*.72)*2.-1.;
      float flare=sin(clamp((x+1.)/2.,0.,1.)*PI);
      edge+=line(p.y-y-(p.x-x)*.025,.011)*exp(-abs(p.x-x)*mix(3.,8.,hash(f)))*flare*.88;
    }
    mist=exp(-p.y*p.y*12.-p.x*p.x*3.)*.22;
  }else if(form<8.5){
    for(int i=0;i<7;i++){
      float n=float(i)+phase;
      vec2 cloud=vec2(mix(-.38,.60,hash(n))*age,hash(n+5.)*.46-.4+age*.34);
      vec2 d=(p-cloud)*vec2(1.,1.55+hash(n+9.));
      mist+=exp(-dot(d,d)*mix(17.,8.,age))*(.16+.1*hash(n+12.));
    }
  }else if(form<9.5){
    float star=exp(-abs(p.x)*40.-abs(p.y)*4.)+exp(-abs(p.y)*40.-abs(p.x)*4.);
    float diamond=line(abs(p.x)*1.5+abs(p.y)-.39,.012)*.52;
    edge=star+diamond;mist=exp(-radius*8.)*.75;
  }else if(form<10.5){
    vec2 q=p*mat2(.94,.342,-.342,.94);float el=length(q*vec2(1.,2.38));
    float tail=smoothstep(-.66,.05,cos(angle-phase-age*7.2));
    edge=(line(el-.78,.007)+.48*line(el-.84,.005))*tail;
    mist=line(el-.78,.058)*tail*.25;
  }else if(form<11.5){
    float fade=sin(clamp(v.y,0.,1.)*PI);
    for(int i=0;i<7;i++){
      float x=hash(float(i)*4.+phase)*1.8-.90;
      float dash=.24+.76*exp(-abs(fract(v.y-age*.82+hash(x))-.5)*8.);
      edge+=line(p.x-x,.004)*dash*fade*.51;
    }
    mist=exp(-p.x*p.x*4.)*fade*.16;
  }else if(form<14.5){
    vec2 q=p*vec2(1.56,1.);float r=length(q),direction=atan(q.y,q.x);
    float impact=mix(.25,.88,smoothstep(0.,.46,age));
    float forward=smoothstep(-.46,.35,-cos(direction));
    edge=(line(r-impact,.012)*1.20+line(r-impact+.13,.009)*.74)*forward;
    mist=line(r-impact,.075)*forward*.58;
  }else if(form<16.5){
    float circle=.79+.012*sin(angle*19.+age*8.);
    float flow=.60+.40*sin(angle*6.-age*9.+phase);
    edge=line(radius-circle,.009)*1.28+line(radius-circle+.041,.010)*flow*.82+line(radius-circle+.124,.008)*.75;
    mist=line(radius-circle,.075)*.59+line(radius-circle+.17,.13)*.20;
  }else{
    float reach=mix(.50,1.,smoothstep(0.,.24,age));
    for(int i=0;i<17;i++){
      float n=float(i),a=n*2.399963+phase;
      vec2 axis=vec2(cos(a),sin(a));
      float run=dot(p,axis),offset=dot(p,vec2(-axis.y,axis.x));
      float tail=reach*mix(.30,.98,hash(n+phase));
      float width=mix(.004,.016,hash(n+2.))*mix(1.,.35,clamp(run/tail,0.,1.));
      edge+=line(offset,width)*smoothstep(0.,.035,run)*(1.-smoothstep(tail*.25,tail,run));
    }
    edge+=exp(-radius*15.)*2.6;
    mist=exp(-radius*6.)*.66;
  }
  float rim=form>11.5?1.-smoothstep(.89,1.,max(abs(p.x),abs(p.y))):1.;
  float opacity=min(.89,(edge*.78+mist)*alpha*rim);
  if(opacity<.005)discard;
  vec3 hot=tint.b>tint.r?vec3(.75,.93,1.0):vec3(1.0,.95,.74);
  gl_FragColor=vec4(mix(tint,hot,min(.77,edge*.55)),opacity);
}`;

function clearBrenAbilityFX(){
  for(const entry of brenEffects.entries){entry.mesh.removeFromParent();entry.mesh.material.dispose();}
  brenEffects.group?.removeFromParent();brenEffects.plane?.dispose();
  Object.assign(brenEffects,{encounter:null,group:null,plane:null,entries:[],pending:[],cleanse:null,wave:[]});
  brenSurface82.powers.value[2].set(0,0,0);
}
function ensureBrenAbilityFX(){
  if(brenEffects.encounter===battle)return brenEffects;
  clearBrenAbilityFX();
  const group=new THREE.Group();group.name='Bren ability effects';brenRoot82().add(group);
  Object.assign(brenEffects,{encounter:battle,group,plane:new THREE.PlaneGeometry(1,1)});
  return brenEffects;
}
function addBrenEffect(q,mesh,entry){
  if(q.entries.length>=88){const expired=q.entries.shift();expired.mesh.removeFromParent();expired.mesh.material.dispose();}
  mesh.visible=false;q.group.add(mesh);q.entries.push({mesh,...entry});
  return mesh;
}
function brenEffect(form,position,{size=3,life=.8,color='gold',layout='billboard',height=size,phase=0,opacity=.9,delay=0,growth=.15,direction=null,light=0,persistent=false,arc=0,linear=false}={}){
  if(!battle)return;
  const q=ensureBrenAbilityFX();
  const tint=new THREE.Color(BREN_EFFECT_COLOR[color]??color);
  const material=new THREE.ShaderMaterial({vertexShader:brenEffectVertex,fragmentShader:brenEffectFragment,uniforms:{form:{value:form},tint:{value:tint},age:{value:0},alpha:{value:0},phase:{value:phase}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const mesh=new THREE.Mesh(q.plane,material);mesh.position.copy(position);mesh.renderOrder=8;
  if(layout==='floor')mesh.rotation.x=-Math.PI*.5;
  return addBrenEffect(q,mesh,{layout,time:-delay,life,size,height,opacity,growth,origin:position.clone(),direction,light,tint,persistent,arc,linear});
}
function brenPaint(move,mark,{size,anchor=[.5,.5],height,life=.8,delay=0,opacity=1,growth=.04,order=8,
  depth=0,reveal=[0,0],revealTime=.30,gain=1.25,color='#ffd075',light=0,persistent=false,holdAt=.63}={}){
  const q=ensureBrenAbilityFX(),texture=textures['brenFx_'+move];
  if(!texture)return;
  texture.magFilter=THREE.LinearFilter;texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
  height??=size*texture.image.height/texture.image.width;
  const [chroma,hot,paletteMix,pulse=0]=BREN_PAINT_PALETTE[move];
  const material=new THREE.ShaderMaterial({vertexShader:brenEffectVertex,fragmentShader:brenPaintFragment,
    uniforms:{painting:{value:texture},age:{value:0},alpha:{value:0},gain:{value:gain},reveal:{value:new THREE.Vector2(...reveal)},
      revealTime:{value:revealTime},flow:{value:0},pulse:{value:pulse},paletteMix:{value:paletteMix},
      chroma:{value:new THREE.Color(chroma)},hot:{value:new THREE.Color(hot)}},
    transparent:true,depthWrite:false,blending:THREE.NormalBlending,toneMapped:false});
  const mesh=new THREE.Mesh(q.plane,material);mesh.name='Bren effect: '+move;mesh.renderOrder=order;
  return addBrenEffect(q,mesh,{layout:'billboard',time:-delay,life,size,height,opacity,growth,origin:mark.clone(),anchor,depth,
    light,tint:new THREE.Color(color),persistent,holdAt});
}
function brenFeet(actor){return V3(actor.x,actor.mesh.position.y+.09,actor.z);}
function brenCrest(actor,color,size,delay=0){
  const at=brenFeet(actor);at.y+=actor.size*.66;
  at.add(V3(actor.size*.30,.02,.41).applyQuaternion(camera.quaternion));
  brenEffect(3,at,{size,height:size*1.27,life:1.32,color,delay,light:.65,opacity:1.24,growth:.07});
  brenEffect(3,at,{size:size*.98,life:1,color:'ice',delay:delay+.09,opacity:.52});
  brenEffect(2,brenFeet(actor),{size:size*1.30,life:1.55,color:'gold',layout:'floor',delay,opacity:.69});
}
function brenHand(actor){
  const meta=assets.sprites[actor.visualId??actor.id],palm=meta.palmFrames?.[actor.frame?.cell];
  if(palm){
    const scale=actor.size/meta.unit;
    return actor.mesh.position.clone()
      .addScaledVector(V3(1,0,0).applyQuaternion(actor.mesh.quaternion),palm[0]*scale*actor.mesh.scale.x)
      .addScaledVector(V3(0,1,0).applyQuaternion(actor.mesh.quaternion),palm[1]*scale*actor.mesh.scale.y);
  }
  const p=brenFeet(actor);p.y+=actor.size*.76;
  return p.addScaledVector(V3(1,0,0).applyQuaternion(camera.quaternion),-actor.size*.41);
}
function brenShieldCenter(actor,clip=null,position=actor){
  const m=assets.sprites[actor.visualId??actor.id],g=clip?m.frames[clip][m.impactFrame[clip]]:actor.frame?.cell;
  const mark=m.shieldFrames?.[g],right=V3(1,0,0).applyQuaternion(actor.mesh.quaternion);
  if(!mark)return actorImpactPoint(actor).addScaledVector(right,-actor.size*.27);
  const at=V3(position.x,heightAt(position.x,position.z)+.015,position.z),scale=actor.size/m.unit;
  return at.addScaledVector(right,mark[0]*scale*actor.mesh.scale.x)
    .addScaledVector(V3(0,1,0).applyQuaternion(actor.mesh.quaternion),mark[1]*scale*actor.mesh.scale.y);
}
function brenDust(actor,width=1){
  const p=brenFeet(actor);p.y+=.13;
  brenEffect(8,p,{size:actor.size*width,height:actor.size*.34,life:.58,color:'#ab8a62',phase:1.73,opacity:.47,growth:.6});
}
function brenTransfer(actor,target,life){
  if(!target)return;
  const from=brenHand(actor),to=actorImpactPoint(target);
  playSound('combat-select',.38,1.26);
  brenEffect(9,from,{size:actor.size*.53,life:.48,color:'#ffef63',light:1.15});
  brenEffect(10,from,{size:actor.size*.94,life:.75,color:'#ffdb13',phase:1.2,opacity:1.27});
  brenEffect(10,from,{size:actor.size*.70,life:.64,color:'#fff196',phase:3.27,opacity:.85,delay:.04});
  if(target!==actor)for(let i=0;i<4;i++){
    const delay=i*.032;
    brenEffect(9,from,{size:actor.size*(.47-i*.069),life:Math.max(.09,life-delay),color:i?'#ffb938':'#fff1bc',light:i?0:1.1,
      delay,direction:to.clone().sub(from),arc:.65+i*.11,linear:true,growth:-.21,opacity:1-i*.14});
  }
}
function brenAllies(){return state.members.filter(id=>state.characters[id].hp>0).map(actorFor).filter(Boolean);}
function brenContactFlare(point,size,color,{delay=0,life=.38,phase=1.1}={}){
  const face=point.clone().add(V3(0,0,.74).applyQuaternion(camera.quaternion));
  brenEffect(17,face,{size,life,color,delay,phase,opacity:1.28,growth:.21,light:1.45});
  brenEffect(9,face,{size:size*.91,life:life*.81,color,delay,opacity:.94,growth:-.18});
}
function brenDome(actor,radiant){
  const allies=brenAllies(),center=V3();
  for(const ally of allies)center.add(brenFeet(ally));
  center.multiplyScalar(1/Math.max(1,allies.length));
  const radius=clamp(Math.max(3.3,...allies.map(ally=>Math.hypot(ally.x-center.x,ally.z-center.z)+1.65)),3.3,8.4);
  // Fit the painted arch to the projected party, including the back rank.
  // Ground spacing alone leaves the rear ally's head above the cover.
  const blocks=allies.map(ally=>chainBody150(ally)),unit=blocks.reduce((sum,r)=>sum+r.bottom-r.top,0)/blocks.length;
  const left=Math.max(5,Math.min(...blocks.map(r=>r.left))-unit*(radiant?1.49:.72));
  const right=Math.min(innerWidth-5,Math.max(...blocks.map(r=>r.right))+unit*.77);
  const top=Math.max(42,Math.min(...blocks.map(r=>r.top))-unit*(radiant?.67:.53));
  const bottom=Math.min(innerHeight-8,Math.max(...blocks.map(r=>r.bottom))+unit*.24);
  const depth=center.clone().project(camera).z;
  const topLeft=V3(left/innerWidth*2-1,1-top/innerHeight*2,depth).unproject(camera);
  const bottomRight=V3(right/innerWidth*2-1,1-bottom/innerHeight*2,depth).unproject(camera);
  const diagonal=bottomRight.clone().sub(topLeft),base=topLeft.clone().lerp(bottomRight,.50);
  const width=Math.abs(diagonal.dot(V3(1,0,0).applyQuaternion(camera.quaternion)));
  const height=Math.abs(diagonal.dot(V3(0,1,0).applyQuaternion(camera.quaternion)));
  brenPaint(radiant?'guardian':'hold',base,{size:width,height,depth:-.33,order:6,life:radiant?2.38:1.82,opacity:radiant?1.08:.66,light:radiant?1.38:.67,
    color:radiant?'#f6ae4c':'#78aaff',gain:radiant?1.57:1.26,persistent:radiant,holdAt:.59,
    reveal:[0,1],revealTime:radiant?.22:.31});
  brenEffect(2,center,{size:radius*2.22,life:1.82,color:radiant?'#ffc45d':'#ffd577',layout:'floor',opacity:radiant?.66:.85,growth:.09});
  if(!radiant)brenEffect(10,center.clone().add(V3(0,.058,0)),{size:radius*2.36,life:1.38,color:'#ffcf75',layout:'floor',opacity:.87,phase:2.7});
  if(!radiant)allies.forEach((ally,index)=>{
    const delay=.09+index*.063;
    brenCrest(ally,'blue',ally.size*.89,delay);
    const point=brenFeet(ally);point.y+=ally.size*.85;
    brenEffect(11,point,{size:ally.size*.65,height:ally.size*2.02,life:1.34,color:'#a5d9ff',phase:index*.17,delay,opacity:1.34});
    brenEffect(2,brenFeet(ally),{size:ally.size*.98,life:1.25,color:'#ffd987',layout:'floor',delay:.08+delay,opacity:.85});
  });
}
function brenLandedFX(target,{color='blue',strong=false,fracture=false,phase=.8,from=null,delay=0,seal=false,scale=1}={}){
  const at=actorImpactPoint(target),extent=clamp(target.size*.88,1.7,4.1);
  if(from){const direction=from.clone().sub(at);direction.y=0;at.addScaledVector(direction.normalize(),extent*.35);}
  brenEffect(1,at,{size:extent*(strong?1.85:1.45)*scale,life:strong?.65:.49,color:color==='blue'?'white':color,phase,light:strong?2.7:1.6,delay});
  if(fracture)brenEffect(5,at,{size:extent*2.25,life:.84,color:'blue',phase:phase+.15,opacity:.95,growth:.44,delay});
  if(seal)brenEffect(2,brenFeet(target),{size:extent*2.3,life:.76,color,layout:'floor',opacity:.36,growth:.6,delay});
  const scatter=()=>{
    contactScatter144(at,strong?23:13,color==='gold'?'#ffe3a5':'#9adcff',strong?1.06:.76,color==='gold');
    contactScatter144(at,strong?12:7,'#ffad65',.74,true);
    illuminateContact144(at,color==='gold'?'#ffc374':'#81bfff',extent,strong);
  };
  if(delay>0)brenEffects.pending.push({delay,scatter});else scatter();
}
function brenOathSweepFX(actor,landed){
  const forward=V3(1,0,0).applyQuaternion(camera.quaternion);forward.y=0;forward.normalize();
  const feet=brenFeet(actor),size=actor.size;
  const offsets=landed.map(enemy=>brenFeet(enemy).sub(feet));
  const left=Math.min(-size,...offsets.map(p=>p.dot(forward)))-size*.67,right=size*1.36;
  const core=feet.clone().addScaledVector(forward,(left+right)*.5).add(V3(0,size*.13,0));
  brenPaint('oath',core,{size:right-left,height:size*1.02,anchor:[.5,.11],depth:.025,reveal:[-1,0],revealTime:.23,
    life:.75,opacity:1.40,gain:1.72,color:'#ffe530',light:2.85,growth:.056});
  brenDust(actor,1.57);
  for(const enemy of landed){
    const across=brenFeet(enemy).sub(feet).dot(forward),delay=.054+.091*clamp((right-across)/(right-left),0,1);
    const hit=brenFeet(enemy);hit.y+=.16;
    brenEffect(8,hit,{size:enemy.size*1.37,height:enemy.size*.44,life:.56,color:'#c99c5a',delay,opacity:.57,phase:across,growth:.49});
    const contact=hit.clone().addScaledVector(forward,enemy.size*.17).add(V3(0,enemy.size*.36,0));
    brenContactFlare(contact,size*1.33,'#ffd820',{delay,life:.41,phase:1+across*.10});
    brenEffect(6,hit,{size:enemy.size*1.58,height:enemy.size*.22,life:.47,color:'#ffdd43',delay,opacity:1.01,phase:across});
    brenEffects.pending.push({delay,scatter:()=>contactScatter144(contact,20,'#ffe438',1.08,true)});
  }
  playSound(landed.length?'blade-impact':'blade-swing',landed.length?.78:.44,.92);
}
function brenArcRelease(cue){
  const actor=cue.actor,m=assets.sprites[actor.visualId??actor.id],clip=cue.bren82.clip,dawn=cue.brenAbility==='dawnEdge';
  const peak=m.weaponFrames[m.frames[clip][m.impactFrame[clip]]],land=cue.lunge??actor;
  const right=V3(1,0,0).applyQuaternion(camera.quaternion),up=V3(0,1,0).applyQuaternion(camera.quaternion),scale=actor.size/m.unit;
  const end=V3(land.x,heightAt(land.x,land.z)+.015,land.z).addScaledVector(right,peak[0]*scale).addScaledVector(up,peak[1]*scale);
  brenPaint(dawn?'dawn':'riposte',end,{size:actor.size*(dawn?3.66:5.08),height:actor.size*(dawn?2.21:1.92),
    anchor:dawn?[.30,.20]:[.04,.08],depth:-.06,reveal:dawn?[-.78,-.60]:[-.94,-.32],revealTime:dawn?.25:.31,life:dawn?.79:.69,
    opacity:dawn?1.28:1.25,gain:dawn?1.70:1.57,color:dawn?'#ffe123':'#268fff',light:2.48,growth:.026});
}
function brenSwordFX(key,actor,target,landed){
  const gold=['dawnEdge','radiantCounter'].includes(key),color=gold?'gold':key==='ironFollow'?'red':'blue';
  const from=actorImpactPoint(actor),end=target?actorImpactPoint(target):from.clone(),at=from.clone().lerp(end,.46);
  const size=clamp(actor.size*(gold?2.39:1.67),3.1,9);
  const phase=gold?2.91:2.49;
  if(key!=='dawnEdge'&&key!=='riposte'){
    brenEffect(0,at,{size,height:size*.96,life:gold?.79:.57,color,phase,light:1.5,growth:.10});
    brenEffect(0,at,{size:size*.91,height:size*.88,life:.64,color:gold?'white':'ice',phase:phase-.23,opacity:.68,delay:.045,growth:.19});
  }
  brenDust(actor,key==='dawnEdge'?.98:.75);
  for(const enemy of landed){
    if(key==='dawnEdge'||key==='riposte'){
      const hit=actorImpactPoint(enemy).lerp(from,.15),blue=key==='riposte';
      brenContactFlare(hit,actor.size*(blue?1.84:1.45),blue?'#3298ff':'#ffe227',{life:.47,phase:blue?2.3:1.27});
      if(blue){
        brenEffect(2,brenFeet(enemy),{size:actor.size*1.77,life:.61,color:'#339dff',layout:'floor',opacity:.88,growth:.38});
        brenEffect(5,hit.clone().add(V3(-.2,.12,.61).applyQuaternion(camera.quaternion)),{size:actor.size*2.06,height:actor.size*1.61,
          life:.56,color:'#569cff',opacity:.84,phase:2.3,growth:.24});
      }
      contactScatter144(hit,blue?22:15,blue?'#3da6ff':'#ffe073',blue?1.19:.88,!blue);
      contactScatter144(hit,blue?17:10,'#ffb264',.87,true);
      illuminateContact144(hit,blue?'#70baff':'#ffce63',actor.size,true);
    }else brenLandedFX(enemy,{color,strong:gold,phase,from});
  }
  playSound(landed.length?'blade-impact':'blade-swing',landed.length?.76:.42,gold?.95:1.12);
}
function playBrenAbilityFX(key,actor,target,landed,{purged=[]}={}){
  if(!battle||!actor)return;
  brenEffects.events.push({key,at:clock,landed:landed.length});
  if(brenEffects.events.length>80)brenEffects.events.shift();
  const at=actorImpactPoint(actor);
  if(key==='oathSweep'){brenOathSweepFX(actor,landed);return;}
  if(['dawnEdge','riposte','radiantCounter','ironFollow','ironHowl'].includes(key)){
    brenSwordFX(key,actor,target,landed);return;
  }
  if(key==='bulwark'){
    const feet=brenFeet(actor),crest=feet.clone().add(V3(0,actor.size*.91,0));
    brenPaint('bulwark',feet,{size:actor.size*2.12,height:actor.size*2.12,anchor:[.5,.045],depth:-.39,
      life:1.46,gain:1.49,light:1.41,color:'#398cff',growth:.063,reveal:[0,1],revealTime:.30});
    brenEffect(10,crest,{size:actor.size*3.20,height:actor.size*1.89,life:1.39,color:'#ffc26a',phase:1.25,opacity:.93});
    brenEffect(9,feet.clone().add(V3(0,actor.size*1.57,.22).applyQuaternion(camera.quaternion)),{size:actor.size*.66,
      life:1.01,delay:.18,color:'#ffe08d',light:.91,opacity:1.12,growth:-.23});
    brenEffect(2,feet,{size:actor.size*2.33,life:1.36,color:'#4ba2ff',layout:'floor',opacity:.97,growth:.11});
    brenEffect(2,feet.clone().add(V3(0,.06,0)),{size:actor.size*1.83,life:1.06,color:'gold',layout:'floor',opacity:.67,delay:.07});
    brenEffect(11,crest,{size:actor.size*1.93,height:actor.size*2.56,life:1.34,color:'#398cff',opacity:1.08});
    playSound('ascension',.42,1.23);
  }else if(key==='holdTheLine'||key==='radiantPride'){
    brenDome(actor,key==='radiantPride');playSound('ascension',.72,key==='radiantPride'?.85:1.12);
  }else if(key==='intercept'||key==='interceptShimmer'){
    const shield=brenShieldCenter(actor,key==='intercept'?'bulwarkBrace':null);
    shield.add(V3(0,0,.43).applyQuaternion(camera.quaternion));
    brenEffect(3,shield,{size:actor.size*.60,height:actor.size*.94,color:'#388bff',life:.64,opacity:1.37,light:1.28,growth:.07});
    brenEffect(3,shield,{size:actor.size*.65,height:actor.size*1.02,color:'#a4ecff',life:.39,opacity:.69,delay:.05,growth:.03});
    brenEffect(9,shield.clone().add(V3(0,actor.size*.17,0)),{size:actor.size*.57,color:'#98e3ff',life:.43,opacity:1.08,light:1.15,growth:-.19});
    if(key==='intercept'&&target)brenEffect(2,brenFeet(target),{size:target.size*.97,layout:'floor',life:.94,color:'blue'});
    playSound('combat-select',.48,1.3);
  }else if(key==='interceptDash'){
    const pose=battle.animation?.enemyAttack?.pose,slide=pose?V3(pose.end.x-pose.start.x,0,pose.end.z-pose.start.z).multiplyScalar(.51):null;
    at.add(V3(-actor.size*.56,0,.54).applyQuaternion(camera.quaternion));
    brenEffect(6,at,{size:actor.size*2.41,height:actor.size*.86,color:'#59baff',life:.38,opacity:1.50,direction:slide,linear:true});
    brenEffect(6,at.clone().add(V3(.16,-.15,.04).applyQuaternion(camera.quaternion)),{size:actor.size*1.99,height:actor.size*.61,
      color:'#c0eeff',life:.26,opacity:1.25,direction:slide,linear:true,delay:.041,phase:2.4});
    brenDust(actor,1.48);
    playSound('blade-swing',.46,.76);
  }else if(key==='shieldbreaker'){
    const face=brenShieldCenter(actor,'shieldSlam',battle.animation?.lunge??actor).add(V3(-actor.size*.13,0,.26).applyQuaternion(camera.quaternion));
    const dust=face.clone();dust.y=heightAt(face.x,face.z)+.24;
    brenDust(actor,1.3);
    if(landed.length){
      const spark=dust.clone().lerp(face,.76);
      brenPaint('shieldbreaker',spark,{size:actor.size*3.86,height:actor.size*1.80,anchor:[.53,.11],depth:.13,
        life:.61,opacity:1.30,gain:1.66,light:2.2,color:'#ffba59',growth:.21});
      brenContactFlare(face,actor.size*1.42,'#ffbc57',{life:.43,phase:1.6});
      brenEffect(8,dust,{size:actor.size*1.75,height:actor.size*.49,color:'#b48452',life:.58,phase:2.8,growth:.49,opacity:.53});
      contactScatter144(face,17,'#ffc675',1.13,true);contactScatter144(face,15,'#73acff',1.12,false);
      illuminateContact144(face,'#ffc882',actor.size,true);
      playSound('heavy-impact',.89,.91);
    }
  }else if(key==='radiantBlock'||key==='interceptBlock'){
    const radiant=key==='radiantBlock',color=radiant?'gold':'#268eff';
    const front=brenShieldCenter(actor,'interceptBrace').addScaledVector(V3(1,0,0).applyQuaternion(camera.quaternion),-actor.size*.12);
    if(radiant){
      brenContactFlare(front,actor.size*1.46,'#ffe28b',{life:.51,phase:2.63});
      brenEffect(14,front,{size:actor.size*1.83,color,life:.51,opacity:.92,light:2.4});
      brenPaint('violetCrash',front,{size:actor.size*3.34,height:actor.size*1.68,anchor:[.962,.285],depth:.48,order:9,
        life:.63,opacity:1.29,gain:1.53,color:'#a65de7',reveal:[-1,0],revealTime:.18,growth:.14});
      contactScatter144(front,25,'#ffdb87',1.12,true);
    }else{
      showBrenMove('Intercept','ward',.72,'Hold and Block');
      brenPaint('intercept',front,{size:actor.size*2.76,height:actor.size*2.78,anchor:[.67,.48],depth:.11,
        life:.64,gain:1.59,opacity:1.24,light:2.40,color:'#247dff',growth:.14});
      contactScatter144(front,10,'#69bbff',.94,false);
    }
    illuminateContact144(front,radiant?'#ffcc73':'#61baff',actor.size,true);
    brenDust(actor,1.31);
    playSound('ward-break',.80,radiant?.94:1.04);
    playSound('blade-impact',.42,.81);
  }else if(key==='mercifulHand'&&target){
    const feet=brenFeet(target);
    const palm=brenHand(actor);
    brenEffect(10,palm,{size:actor.size*.71,life:.60,color:'#ffdb21',phase:1.30,opacity:1.23,growth:.10});
    brenPaint('merciful',feet,{size:target.size*1.22,height:target.size*2.48,anchor:[.50,.048],depth:.10,
      reveal:[0,1],revealTime:.36,life:1.54,gain:1.55,opacity:1.18,light:1.79,color:'#ffe051',growth:.046});
    brenEffect(2,feet,{size:target.size*1.41,life:1.41,color:'#ffe261',layout:'floor',delay:.07,opacity:.85});
    playSound('heal',.75);
  }else if(key==='radiantCleanse'){
    showBrenMove('Radiant Pride','light',1.36,'Cleansing Shockwave');
    for(const field of brenEffects.entries)if(field.persistent){field.persistent=false;field.time=Math.max(field.time,field.life*.92);}
    const feet=brenFeet(actor),radius=Math.max(4.5,...landed.map(ally=>Math.hypot(ally.x-actor.x,ally.z-actor.z)+1.35));
    const shield=brenShieldCenter(actor,'radiantCleanse');
    brenEffect(16,shield,{size:actor.size*1.06,height:actor.size*2.14,color:'#ffc852',life:.67,opacity:.97,light:1.65});
    const reach=Math.max(radius,...battle.enemies.filter(enemy=>enemy.hp>0).map(enemy=>dist(actor,enemy.actor)));
    brenPaint('cleanse',feet,{size:reach*1.1,height:reach*.24,anchor:[.50,.38],depth:.13,life:1.31,growth:2.53,gain:1.65,opacity:1.17,
      light:2.42,color:'#ffc75b'});
    brenEffect(16,feet.clone().add(V3(0,.14,0)),{size:radius*.64,life:1.20,color:'#ffd073',layout:'floor',opacity:.99,growth:3.55,delay:.08});
    purged.forEach(ally=>{
      const p=brenFeet(ally).add(V3(0,ally.size*1.31,0)),delay=.12+dist(ally,actor)/reach*.43;
      brenPaint('hex',p,{size:ally.size*1.11,height:ally.size*1.13,anchor:[.26,.28],depth:.23,delay,life:.74,gain:1.41,opacity:1.1,color:'#ae5aff'});
      brenEffect(9,p,{size:ally.size*.50,life:.34,color:'#c389ff',delay,opacity:.90,growth:-.20});
    });
    brenEffects.wave=battle.enemies.filter(enemy=>enemy.hp>0).map(({actor:enemy})=>({enemy,start:clock+.15+dist(actor,enemy)/reach*.46}));
    brenEffects.cleanse={actor,start:clock,life:.76};
    playSound('heal',.8,.88);
  }
}

function updateBrenAbilityFX(dt){
  if(brenEffects.encounter!==battle&&brenEffects.group)clearBrenAbilityFX();
  for(let i=brenEffects.pending.length-1;i>=0;i--){
    const contact=brenEffects.pending[i];contact.delay-=dt;
    if(contact.delay<=0){brenEffects.pending.splice(i,1);contact.scatter();}
  }
  const entries=brenEffects.entries,power=brenSurface82.powers.value[2];power.set(0,0,0);
  let brightest=0;
  for(let i=entries.length-1;i>=0;i--){
    const entry=entries[i],{mesh,layout,life,opacity,size,height,origin,growth,direction,tint,light,arc=0,linear=false,anchor,depth}=entry;
    entry.time+=dt;
    if(entry.persistent&&battle?.bren?.cover)entry.time=Math.min(entry.time,life*(entry.holdAt??.47));
    if(entry.time>=life){mesh.removeFromParent();mesh.material.dispose();entries.splice(i,1);continue;}
    if(entry.time<=0)continue;
    const t=entry.time/life,fade=smooth(0,.13,t)*(1-smooth(linear?.77:.50,1,t)),travel=linear?t:smooth(0,1,t),scale=1+growth*travel;
    mesh.visible=true;
    mesh.scale.set(size*scale,height*scale,1);
    if(layout==='billboard')mesh.quaternion.copy(camera.quaternion);
    if(anchor){
      const shift=V3((.5-anchor[0])*size*scale,(.5-anchor[1])*height*scale,depth).applyQuaternion(camera.quaternion);
      mesh.position.copy(origin).add(shift);
    }else if(direction){mesh.position.copy(origin).addScaledVector(direction,travel);mesh.position.y+=arc*Math.sin(t*Math.PI);}
    if(mesh.material.uniforms){
      const u=mesh.material.uniforms;u.age.value=t;u.alpha.value=opacity*fade;
      if(u.flow)u.flow.value=clock;
    }
    else mesh.material.opacity=opacity*fade;
    const radiance=light*fade;
    if(radiance>brightest){brightest=radiance;brenSurface82.positions.value[2].copy(anchor?origin:mesh.position);power.set(tint.r,tint.g,tint.b).multiplyScalar(radiance);}
  }
}

const worldFXBeforeBrenAbilities=updateWorldFX;
updateWorldFX=function(dt){worldFXBeforeBrenAbilities(dt);updateBrenAbilityFX(dt);};
const endBeforeBrenAbilityFX=endBattle;
endBattle=function(...args){const result=endBeforeBrenAbilityFX(...args);if(!battle)clearBrenAbilityFX();return result;};

// Move the defensive silhouette into the incoming contact before the damage
// point, then restore its original battle slot continuously during recovery.
const battleBeforeBrenReaction=updateBattle;
updateBattle=function(dt){
  const cue=battle?.animation,attack=cue?.enemyAttack;
  if(!attack){
    if(cue&&!cue.brenSwing&&['dawnEdge','riposte'].includes(cue.brenAbility)&&
        (cue.time+dt)/cue.duration>=cue.impactAt-(cue.brenAbility==='dawnEdge'?.185:.112)){
      cue.brenSwing=true;brenArcRelease(cue);
    }
    if(cue?.brenAbility&&!cue.brenAnticipation&&cue.time/cue.duration>=.16&&!cue.applied){
      cue.brenAnticipation=true;
      const at=actorImpactPoint(cue.actor),key=cue.brenAbility;
      if(key==='bulwark')brenEffect(9,brenShieldCenter(cue.actor,'bulwarkBrace'),{size:cue.actor.size*.66,color:'#aedaff',life:.53,light:.9,opacity:.81});
      if(['holdTheLine','radiantPride'].includes(key))brenEffect(3,at,{size:cue.actor.size*.72,color:key==='radiantPride'?'gold':'blue',life:cue.duration*.50,light:.9,opacity:.66});
      if(key==='riposte')brenEffect(9,brenShieldCenter(cue.actor,'riposte'),{size:cue.actor.size*.62,color:'#8cdeff',life:.36,light:.89,opacity:.93});
    }
    if(cue?.brenAbility==='mercifulHand'&&!cue.brenTransfer&&cue.time/cue.duration>=.34&&!cue.applied){
      cue.brenTransfer=true;
      brenEffects.events.push({key:'mercifulHandTransfer',at:clock,landed:0});
      brenTransfer(cue.actor,cue.brenTarget,cue.duration*cue.impactAt-cue.time);
    }
    return battleBeforeBrenReaction(dt);
  }
  const t=(cue.time+dt)/cue.duration;
  const a=actorFor('bren'),target=brenProtectionTarget(attack);
  if(a&&target&&t>=.085&&!attack.pose&&!cue.applied){
    const ally=actorFor(target),opponent=cue.actor;
    const distance=Math.max(.01,Math.hypot(ally.x-opponent.x,ally.z-opponent.z));
    const amount=Math.min(distance*.35,a.size*.58);
    attack.pose={start:{x:a.x,z:a.z},end:{x:ally.x+(opponent.x-ally.x)*amount/distance,z:ally.z+(opponent.z-ally.z)*amount/distance},dash:false};
    if(cue.lunge&&!attack.area&&combatType65(attack.kind)==='Physical'){
      const shield=brenShieldCenter(a,'interceptBrace',attack.pose.end);
      const tip=silhouette87(opponent.visualId??opponent.id).right*opponent.size;
      cue.lunge={x:Math.max(cue.start.x,shield.x-tip*.90),z:shield.z-.055};
    }
    if(!battle.bren?.cover)showBrenMove('Intercept','ward',.37,'Shield Shimmer');
    playBrenAbilityFX('interceptShimmer',a,ally,[]);
  }
  if(attack.pose){
    const pose=attack.pose,impact=cue.impactAt;
    const travel=t<=impact?smooth(.21,impact-.04,t):1-smooth(impact+.12,1,t);
    a.x=mix(pose.start.x,pose.end.x,travel);a.z=mix(pose.start.z,pose.end.z,travel);
    if(!pose.dash&&t>=.23){
      pose.dash=true;
      if(!battle.bren?.cover)showBrenMove('Intercept','ward',cue.duration*.32,'Dash to Protect');
      playBrenAbilityFX('interceptDash',a,null,[]);
    }
    if(t>=1){a.x=pose.start.x;a.z=pose.start.z;}
  }
  return battleBeforeBrenReaction(dt);
};
const actorBeforeBrenAbilityFX=updateActor;
updateActor=function(actor,dt){
  const result=actorBeforeBrenAbilityFX(actor,dt);
  const cue=battle?.animation;
  if(battle&&actor.enemy&&actor.action==='enemyIdle'&&cue?.actor!==actor){
    const wave=brenEffects.wave.find(point=>point.enemy===actor),time=wave?clock-wave.start:-1;
    const recoil=assets.sprites[actor.visualId??actor.id].frames.recoil;
    if(time>=0&&time<.30&&recoil)setActorFrame(actor,'recoil',Math.floor(time/.30*recoil.length));
  }
  if(!isBren82(actor)||!battle)return result;
  const clean=brenEffects.cleanse,m=assets.sprites[actor.visualId??actor.id];
  if(!cue&&!battle.combo&&clean?.actor===actor&&actor.action==='battleIdle'&&clock-clean.start<clean.life){
    setActorFrame(actor,'radiantCleanse',Math.floor((clock-clean.start)/clean.life*m.frames.radiantCleanse.length));
    return result;
  }
  if(!cue)return result;
  const reaction=cue.enemyAttack?.pose;
  const motion=cue.actor===actor&&cue.brenAbility;
  if(!reaction&&!motion)return result;
  const meta=m,progress=clamp(cue.time/cue.duration,0,1);
  if(reaction&&meta.frames.interceptRush&&progress>=.21&&progress<cue.impactAt-.045){
    const sprint=(progress-.21)/Math.max(.01,cue.impactAt-.255);
    setActorFrame(actor,'interceptRush',Math.min(2,Math.floor(sprint*3)));
    return result;
  }
  const brace=meta.frames.interceptBrace?'interceptBrace':'guard';
  const clip=reaction?brace:cue.bren82?.clip??actor.action,frames=meta.frames[clip];
  if(!frames?.length)return result;
  const peak=meta.impactFrame?.[clip]??Math.floor(frames.length*.55),hit=cue.impactAt;
  const [windup,hold]=BREN_POSE_PACING[reaction?'intercept':cue.brenAbility]??[.45,.16];
  const anticipation=Math.min(peak,meta.anticipationFrame?.[clip]??Math.max(0,peak-1));
  const wind=progress/Math.max(.01,hit),release=mix(hit,1,hold);
  const frame=progress<hit?(wind<windup?mix(0,anticipation,smooth(0,windup,wind)):mix(anticipation,peak,(wind-windup)/(1-windup))):
    mix(peak,frames.length-1,smooth(release,1,progress));
  setActorFrame(actor,clip,Math.min(frames.length-1,Math.floor(frame+.0001)));
  return result;
};
