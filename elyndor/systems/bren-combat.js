// Bren's persistent resource and encounter-only abilities. Damage still flows
// through the shared party/enemy damage and defeat handlers.
const BREN_SKILLS = [
  {key:'bulwark', name:'Bulwark', kind:'ward', target:'party', required:0, spent:0, gained:1, clip:'bulwarkBrace', duration:1.32, impact:.46, description:'Raise both party Defenses by 20% for three turns. Gain 1 Resolve now, and when attacked while guarding (once per round).'},
  {key:'dawnEdge', name:'Dawn Edge', kind:'light', target:'enemy', required:3, spent:2, gained:0, clip:'dawnEdge', duration:1.18, impact:.64, description:'One enemy. Deal 100% physical plus 50% holy basic-attack damage. Deals 25% more total damage to Corrupted enemies.'},
  {key:'holdTheLine', name:'Hold the Line', kind:'ward', target:'party', required:3, spent:3, gained:0, clip:'lineBrace', duration:1.5, impact:.38, description:'Raise both Defenses by 30% for the party for two turns. The strongest Defense bonus applies.'},
  {key:'intercept', name:'Intercept', kind:'ward', target:'ally', required:1, spent:1, gained:0, clip:'bulwarkBrace', duration:.82, impact:.49, description:'Protect one ally from the next single-target attack Bren can intercept. Bren takes 25% of the ally’s would-be damage.'},
  {key:'mercifulHand', name:'Merciful Hand', kind:'heal', target:'ally', required:2, spent:2, gained:0, clip:'mercifulPalm', duration:1.45, impact:.59, description:'Restore 20% maximum HP to one living ally and remove one chosen damage-over-time effect. Cooldown of three Bren turns.'},
  {key:'oathSweep', name:'Oath Sweep', kind:'blade', target:'allEnemies', required:2, spent:1, gained:0, clip:'oathLowSweep', duration:1.28, impact:.62, description:'One wide sweep hits each living targetable enemy once for 75% basic-attack damage.'},
  {key:'riposte', name:'Riposte', kind:'blade', target:'enemy', required:0, spent:0, gained:1, clip:'riposte', duration:.93, impact:.63, description:'Strike one enemy for 100% basic-attack damage. Gain 1 Resolve on a landed hit.'},
  {key:'shieldbreaker', name:'Shieldbreaker', kind:'blade', target:'enemy', required:2, spent:1, gained:0, clip:'shieldSlam', duration:1.1, impact:.62, description:'Shield strike. Apply Breached (+20% physical damage received) and Staggered for two turns of the target.'}
];
const BREN_SKILL_START = CAST.bren.skill.length;
for(const skill of BREN_SKILLS) CAST.bren.skill.push([skill.name,skill.description,0,skill.kind,0,skill.name]);
function showBrenMove(name,kind,seconds,phase=''){
  const banner=$('#battle-callout'),marker=kind==='ward'?icon65('defenseUp',18,true):icon65(combatType65(kind,'bren'),20);
  banner.innerHTML=marker+`<span class="bren-callout-label">${esc(name)}${phase?`<small>${esc(phase)}</small>`:''}</span>`;
  voiceTimer=seconds;
}
const BREN_RESOLVE_MAX = 5;
const BREN_DOT = new Set(['poisoned','burning','bleeding']);
const BREN_STATUS_ALIASES = {poison:'poisoned',burn:'burning',bleed:'bleeding',frozen:'chill',freeze:'chill',exposed:'defenseDown'};
const BREN_DISABLE = new Set(['stun','chill','frozen','sleep','paralysis','incapacitated']);
const BREN_STATUS_STORES = ['statusEffects','statuses65','statuses','buffs','debuffs'];

function brenEncounter() {
  return battle.bren ??= {defense:{}, turns:0, mercyReady:0, guardRound:0, intercept:null, cover:null};
}
function brenChangeResolve(amount) {
  const c=state.characters.bren,before=c.resolve??0;
  c.resolve=clamp(before+amount,0,BREN_RESOLVE_MAX);
  if(c.resolve!==before){
    floatText(actorFor('bren'),`${c.resolve>before?'+':''}${c.resolve-before} Resolve`);
    updatePartyCards36('battle-party');
  }
}
function brenStatusEntries(entity) {
  return BREN_STATUS_STORES.flatMap(field=>{
    const store=entity?.[field];
    if(!store || typeof store!=='object')return [];
    return Object.entries(store).flatMap(([slot,value])=>{
      if(value==null||value===false||value===0)return [];
      const key=Array.isArray(store)?typeof value==='string'?value:value.id??value.key:slot;
      const duration=typeof value==='number'?value:value.turns??value.duration;
      if(!key||duration<=0)return [];
      return [{field,slot,key:BREN_STATUS_ALIASES[key]??key,value,array:Array.isArray(store)}];
    });
  });
}
function brenCanRemove({value}) {
  return value.removable!==false&&value.cleansable!==false&&!value.uncleansable;
}
function brenRemoveStatuses(entity,filter,limit=Infinity) {
  // Reversed indexes keep all surviving entries in place when deleting from arrays.
  const matches=brenStatusEntries(entity).filter(entry=>brenCanRemove(entry)&&filter(entry)).slice(0,limit).reverse();
  for(const {field,slot,array} of matches){
    if(array)entity[field].splice(Number(slot),1);
    else delete entity[field][slot];
  }
  return matches.length;
}
function brenCanReact(id='bren') {
  const c=state.characters[id],a=actorFor(id);
  return state.members.includes(id)&&c.hp>0&&a&&!c.incapacitated&&!a.incapacitated&&!brenStatusEntries(c).some(({key})=>BREN_DISABLE.has(key));
}
function brenEnemy(index) {
  const enemy=battle.enemies[index];
  return enemy?.hp>0&&enemy.targetable!==false&&enemy.actor.targetable!==false&&!enemy.untargetable&&!enemy.actor.untargetable?enemy:null;
}
function brenSkillAt(index) {return BREN_SKILLS[index-BREN_SKILL_START];}
function brenSkillUnavailable(skill) {
  if(!brenCanReact())return 'Bren cannot act.';
  if((state.characters.bren.resolve??0)<skill.required)return `Requires ${skill.required} Resolve.`;
  if(skill.key==='mercifulHand'&&brenEncounter().turns<brenEncounter().mercyReady)return `Ready in ${brenEncounter().mercyReady-brenEncounter().turns} Bren turns.`;
  if(skill.target==='enemy'&&!brenEnemy(battle.target))return 'Choose a living enemy.';
  if(skill.target==='allEnemies'&&!battle.enemies.some((_,index)=>brenEnemy(index)))return 'No eligible enemies.';
  return '';
}
function brenAction(key,actor,options) {
  const previous=bren82.context;
  const clips=assets.sprites[actor.visualId??actor.id].frames;
  const fallback={mercifulPalm:'cast',oathLowSweep:'comboSlash'};
  const clip=clips[options.clip]?options.clip:fallback[options.clip]??'guard';
  bren82.context={clip};
  try{
    actor.action=['guard','shieldSlam','bulwarkBrace','lineBrace','radiantCover'].includes(clip)?'guard':['cast','mercifulPalm'].includes(clip)?'cast':'attack';
    actor.actionTime=0;
    startActionAnimation({actor,duration:options.duration,impactAt:options.impact,lunge:options.lunge,apply:options.apply,done:options.done??finishTurn,authoredMagic84:true,brenAbility:true});
    const cue=battle.animation;
    if(cue?.actor===actor){
      cue.brenAbility=key;
      cue.brenTarget=options.target;
      if(options.lunge){
        const target=options.lunge,distance=Math.hypot(actor.x-target.x,actor.z-target.z);
        // The widest cuts land with the tip at the target's near side.
        const reach=actor.size*(key==='oathSweep'?1.47:['dawnEdge','riposte'].includes(key)?1.21:key==='shieldbreaker'?.82:.64);
        const fraction=Math.min(1,reach/Math.max(.01,distance));
        cue.lunge={x:mix(target.x,actor.x,fraction),z:mix(target.z,actor.z,fraction)+(key==='oathSweep'?actor.size*.13:0)};
      }
    }
  }finally{bren82.context=previous;}
}
function brenBasicHit(enemy,scale=1,source='bren',extra={}) {
  const previous=battle.damageKind,hp=enemy.hp;
  battle.damageKind=source==='bren'?'blade':source==='tavin'?'arrow':source==='lysa'?'fire':'arcane';
  try{damageEnemy(enemy,stats(source).atk*scale,{source,...extra});}
  finally{battle.damageKind=previous;}
  return enemy.hp<hp;
}
function brenSetDefense(key,amount,turns) {
  brenEncounter().defense[key]={amount,until:battle.round+turns};
}
function brenDefense() {
  const active=Object.values(battle?.bren?.defense??{}).filter(buff=>buff.until>battle.round);
  return Math.max(0,...active.map(buff=>buff.amount));
}
const statsBeforeBrenSkills=stats;
stats=function(id){
  const value=statsBeforeBrenSkills(id),bonus=state.members.includes(id)?brenDefense():0;
  return bonus?{...value,def:value.def*(1+bonus),magicDef:(value.magicDef??value.def)*(1+bonus)}:value;
};
function brenExecute(skill,ally=null,dot=null) {
  const reason=brenSkillUnavailable(skill);
  if(reason){toast(reason);return false;}
  if(skill.target==='ally'&&(!state.members.includes(ally)||state.characters[ally].hp<=0||skill.key==='intercept'&&ally==='bren'))return false;
  const foes=skill.target==='allEnemies'?battle.enemies.filter((_,index)=>brenEnemy(index)):skill.target==='enemy'?[brenEnemy(battle.target)]:[];
  const actor=actorFor('bren'),context=brenEncounter();
  // Reach the near edge of the formation before the wide sweep crosses it.
  const near=skill.key==='oathSweep'?foes.reduce((best,foe)=>dist(actor,foe.actor)<dist(actor,best.actor)?foe:best,foes[0]):foes[0];
  const target=near?.actor??(ally&&actorFor(ally));
  battle.pending=null;
  brenChangeResolve(-skill.spent);
  if(skill.key==='mercifulHand')context.mercyReady=context.turns+4;
  showBrenMove(skill.name,skill.kind,skill.duration+.55);
  brenAction(skill.key,actor,{...skill,target,lunge:foes.length?target:null,apply:()=>{
    const key=skill.key;
    if(key==='bulwark'){brenSetDefense(key,.2,3);brenChangeResolve(skill.gained);}
    if(key==='holdTheLine')brenSetDefense(key,.3,2);
    if(key==='intercept')context.intercept=ally;
    if(key==='mercifulHand'){
      const patient=state.characters[ally],max=stats(ally).hp,amount=Math.min(max-patient.hp,Math.round(max*.2));
      if(patient.hp>0){patient.hp+=amount;floatText(target,'+'+amount,false,true);if(dot)brenRemoveStatuses(patient,entry=>entry.key===dot&&BREN_DOT.has(entry.key),1);}
    }
    const landed=[];
    for(const foe of foes){
      const attack=stats('bren').atk;
      const corrupted=foe.corrupted===true||foe.tags?.includes('corrupted');
      const hit=key==='dawnEdge'?brenBasicHit(foe,1,'bren',{shares:[['blade',attack],['light',attack*.5]],multiplier:corrupted?1.25:1}):brenBasicHit(foe,key==='oathSweep'?.75:1);
      if(!hit)continue;
      landed.push(foe.actor);
      if(key==='riposte')brenChangeResolve(skill.gained);
      if(key==='shieldbreaker'&&foe.hp>0){foe.breachedTurns=2;foe.staggeredTurns=2;}
    }
    playBrenAbilityFX(key,actor,target,landed);
    updatePartyCards36('battle-party');
  }});
  return true;
}

function brenProtectionTarget(attack) {
  if(!attack.damaging)return null;
  const context=battle?.bren;
  if(context?.cover)return brenCanReact()?attack.primary:null;
  return !attack.area&&context?.intercept===attack.primary&&brenCanReact()&&attack.primary!=='bren'?attack.primary:null;
}
function routeBrenProtection(encounter,attack,contributions) {
  const guarded=contributions.some(hit=>hit.id==='bren'&&hit.guarded&&hit.damage.length);
  const context=encounter.bren??(guarded?brenEncounter():null);
  if(!context)return;
  if(guarded&&context.guardRound!==encounter.round){context.guardRound=encounter.round;brenChangeResolve(1);}
  const living=state.members.includes('bren')&&state.characters.bren.hp>0;
  const cover=!!context.cover&&living;
  const intercept=!cover&&!attack.area&&context.intercept===attack.primary&&attack.primary!=='bren'&&brenCanReact();
  const eligible=contributions.filter(hit=>hit.damage.length&&(cover||intercept&&hit.id===context.intercept));
  if(!eligible.length)return;
  const transfer=eligible.flatMap(hit=>hit.damage.map(damage=>Math.round(damage*(cover?.5:.25))));
  for(const hit of eligible)hit.damage.length=0;
  contributions.push({id:'bren',damage:transfer});
  if(intercept)context.intercept=null;
  attack.contact=cover?'radiantBlock':'interceptBlock';
  attack.counter=cover&&brenCanReact();
  const actor=actorFor('bren');
  playBrenAbilityFX(attack.contact,actor,attack.enemy.actor,[]);
  floatText(actor,cover?'Covered':'Intercepted',true);
}
function finishBrenProtection(attack) {
  if(!attack.counter||!brenCanReact()||attack.enemy.hp<=0)return false;
  const actor=actorFor('bren'),target=attack.enemy.actor;
  brenAction('radiantCounter',actor,{clip:'comboUppercut',duration:.86,impact:.6,lunge:target,apply:()=>{
    if(brenBasicHit(attack.enemy))playBrenAbilityFX('radiantCounter',actor,target,[target]);
  },done:()=>{actor.action='battleIdle';actor.actionTime=0;finishTurn();}});
  return true;
}
function activateRadiantPride() {
  const actor=actorFor('bren');
  showBrenMove('Radiant Pride','light',2.2,'Party Cover');
  brenAction('radiantPride',actor,{clip:'radiantCover',duration:1.65,impact:.4,apply:()=>{
    brenEncounter().cover={started:battle.round};
    playBrenAbilityFX('radiantPride',actor,null,[]);
    updatePartyCards36('battle-party');
  }});
}
LIMIT_BREAK_ABILITIES.bren={name:'Radiant Pride',activate:activateRadiantPride,available:brenCanReact};

function brenCleansingWave() {
  if(!battle?.bren?.cover)return;
  battle.bren.cover=null;
  const allies=state.members.filter(id=>state.characters[id].hp>0),purged=[];
  for(const id of allies){
    const c=state.characters[id];
    const removed=brenRemoveStatuses(c,({key,field,value})=>BREN_DOT.has(key)||BREN_DISABLE.has(key)||value.negative===true||field==='debuffs'||['Debuffs','Status Ailments'].includes(STATUS_TYPES65[key]?.group));
    if(removed){const actor=actorFor(id);purged.push(actor);floatText(actor,'Cleansed',true);}
  }
  playBrenAbilityFX('radiantCleanse',actorFor('bren'),null,allies.map(actorFor),{purged});
  updatePartyCards36('battle-party');
}
const finishBeforeBrenSkills=finishTurn;
finishTurn=function(...args){
  if(!battle||introLocked58())return finishBeforeBrenSkills(...args);
  const encounter=battle,turn=encounter.queue[encounter.turn],id=currentFighter();
  if(id==='bren'&&encounter.bren)encounter.bren.turns++;
  if(turn?.startsWith('enemy:')){
    const foe=encounter.enemies[Number(turn.slice(6))];
    if(foe?.breachedTurns>0)foe.breachedTurns--;
    if(foe?.staggeredTurns>0)foe.staggeredTurns--;
  }
  const result=finishBeforeBrenSkills(...args);
  if(battle===encounter&&battle.bren?.cover&&(currentFighter()==='bren'&&battle.status==='choose'||battle.round>battle.bren.cover.started&&!battle.queue.includes('bren')))brenCleansingWave();
  return result;
};

function brenSkillMarkup(skill,index) {
  const reason=brenSkillUnavailable(skill),conditional=skill.key==='riposte'?' on hit':'';
  return `<button data-bren-skill="${skill.key}" data-skill="${index}" ${reason?'disabled':''}><span class="command-label65">${skill.name}</span><small title="${esc(reason||skill.description)}">${skill.required} required · ${skill.spent} spent · ${skill.gained?'+':''}${skill.gained} gained${conditional}${reason?'<br>'+esc(reason):''}</small></button>`;
}
const actionBeforeBrenSkills=battleAction;
battleAction=function(type,index=0){
  if(type!=='skill'||!battle||introLocked58()||battle.status!=='choose')return actionBeforeBrenSkills(type,index);
  const id=currentFighter();
  if(id==='soren'&&index===SOREN_IRON_HOWL)return prepareIronHowl();
  if(id!=='bren'||combatLesson18())return actionBeforeBrenSkills(type,index);
  const skill=brenSkillAt(index);
  if(!skill)return;
  const reason=brenSkillUnavailable(skill);
  if(reason)return toast(reason);
  if(skill.target==='ally'){battle.pending={type:'brenSkill',index};renderBattle('ally');return;}
  return brenExecute(skill);
};
const executeBeforeBrenSkills=executeSkill;
executeSkill=function(id,index,targetIndex){
  const skill=id==='bren'&&brenSkillAt(index);
  if(!skill)return executeBeforeBrenSkills(id,index,targetIndex);
  if(!battle||introLocked58()||battle.status!=='choose'||currentFighter()!==id)return;
  if(skill.target!=='ally')return brenExecute(skill);
  battle.pending={type:'brenSkill',index};
  if(Number.isInteger(targetIndex))return battleAllyTarget(targetIndex);
  renderBattle('ally');
};
const allyBeforeBrenSkills=battleAllyTarget;
battleAllyTarget=function(index){
  if(!battle||battle.status!=='choose'||introLocked58())return;
  const pending=battle.pending,ally=state.members[index];
  if(pending?.type==='ironHowl')return useIronHowl(pending,ally);
  if(pending?.type!=='brenSkill')return allyBeforeBrenSkills(index);
  if(currentFighter()!=='bren'||!ally||state.characters[ally].hp<=0)return;
  const skill=brenSkillAt(pending.index);
  const dots=skill.key==='mercifulHand'?[...new Set(brenStatusEntries(state.characters[ally]).filter(entry=>BREN_DOT.has(entry.key)&&brenCanRemove(entry)).map(entry=>entry.key))]:[];
  if(dots.length>1){battle.pending={type:'brenDot',index:pending.index,ally,dots};renderBattle('brenDot');return;}
  return brenExecute(skill,ally,dots[0]);
};
function brenDotMarkup(){
  return (battle.pending?.dots??[]).map(key=>`<button data-bren-dot="${key}">${STATUS_TYPES65[key].name}<small>Remove this effect</small></button>`).join('');
}
commandList65.addEventListener('click',event=>{
  const key=event.target.closest('[data-bren-dot]')?.dataset.brenDot,pending=battle?.pending;
  if(!key||pending?.type!=='brenDot'||battle.status!=='choose'||currentFighter()!=='bren'||!pending.dots.includes(key))return;
  if(brenStatusEntries(state.characters[pending.ally]).some(entry=>entry.key===key&&brenCanRemove(entry)))brenExecute(brenSkillAt(pending.index),pending.ally,key);
});

Object.assign(STATUS_TYPES65,{
  resolve:{name:'Resolve',group:'Buffs',x:598,y:174,color:'#f7d383',description:'Bren’s personal Resolve stacks.'},
  cover:{name:'Radiant Cover',group:'Buffs',x:836,y:174,color:'#ffe39d',description:'Bren covers incoming attacks until his next turn.'},
  intercept:{name:'Intercept',group:'Buffs',x:598,y:174,color:'#7dd4fe',description:'Bren can intercept the next single-target damaging attack.'},
  breached:{name:'Breached',group:'Debuffs',x:704,y:448,color:'#ff9e73',description:'Receives 20% more physical damage.'},
  staggered:{name:'Staggered',group:'Debuffs',x:1341,y:710,color:'#b7baff',description:'Eligible for Soren’s Iron Howl.'},
  bleeding:{name:'Bleeding',group:'Status Ailments',x:302,y:710,color:'#fe8d87',description:'Damage over time.'}
});
const statusesBeforeBrenSkills=activeStatuses65;
activeStatuses65=function(entity,id){
  const rows=statusesBeforeBrenSkills(entity,id),context=battle?.bren;
  if(id&&entity.hp>0){
    if(id==='bren'&&entity.resolve>0)rows.push({key:'resolve',turns:null,stacks:entity.resolve});
    if(context?.intercept===id)rows.push({key:'intercept',turns:null});
    if(context?.cover&&state.characters.bren.hp>0)rows.push({key:'cover',turns:1});
    const strongest=Object.values(context?.defense??{}).filter(buff=>buff.until>battle.round).sort((a,b)=>b.amount-a.amount||b.until-a.until)[0];
    if(strongest)for(const key of ['defenseUp','magicDefenseUp']){
      const index=rows.findIndex(row=>row.key===key),effect={key,turns:strongest.until-battle.round};
      if(index<0)rows.push(effect);else rows[index]=effect;
    }
  }
  if(!id&&entity?.breachedTurns>0)rows.push({key:'breached',turns:entity.breachedTurns});
  if(!id&&entity?.staggeredTurns>0)rows.push({key:'staggered',turns:entity.staggeredTurns});
  return rows;
};

// Expose the Shieldbreaker setup through Soren's actual target/ally flow.
const SOREN_IRON_HOWL=CAST.soren.skill.length;
CAST.soren.skill.push(['Iron Howl','Interrupt one Staggered enemy. Choose an ally to make one immediate basic hit.',10,'blade',0,'Iron Howl']);
function ironHowlTarget(index){const foe=brenEnemy(index);return foe&&(foe.staggeredTurns>0||foe.staggered)?foe:null;}
function ironHowlUnavailable(){
  if(combatLesson18()||!brenCanReact('soren'))return 'Soren cannot act.';
  if(state.characters.soren.mp<10)return 'Requires 10 MP.';
  if(!ironHowlTarget(battle.target))return 'Select a Staggered enemy.';
  return '';
}
function ironHowlMarkup(index){const reason=ironHowlUnavailable();return `<button data-skill="${index}" ${reason?'disabled':''}>Iron Howl<small>10 MP${reason?' · '+esc(reason):''}</small></button>`;}
function prepareIronHowl(){
  const reason=ironHowlUnavailable();if(reason)return toast(reason);
  battle.pending={type:'ironHowl',target:battle.target};renderBattle('ally');
}
function useIronHowl(pending,ally){
  const foe=ironHowlTarget(pending.target),caster=actorFor('soren');
  if(currentFighter()!=='soren'||state.characters.soren.mp<10||!brenCanReact('soren')||!foe||!ally||!brenCanReact(ally))return;
  state.characters.soren.mp-=10;battle.pending=null;
  const assist=actorFor(ally);caster.action='cast';caster.actionTime=0;
  startActionAnimation({actor:caster,duration:.84,impactAt:.48,authoredMagic84:true,apply:()=>{
    foe.charged=false;if(foe.intent?.type==='heavy')foe.intent={...foe.intent,type:'strike',power:1,label:'Strike'};
    floatText(foe.actor,'Interrupted',true);playBrenAbilityFX('ironHowl',caster,foe.actor,[foe.actor]);
  },done:()=>{
    caster.action='battleIdle';caster.actionTime=0;
    const done=()=>{assist.action='battleIdle';assist.actionTime=0;finishTurn();};
    const apply=()=>{if(brenBasicHit(foe,1,ally))playBrenAbilityFX('ironFollow',assist,foe.actor,[foe.actor]);};
    if(ally==='bren'){brenAction('ironFollow',assist,{clip:'comboSlash',duration:.86,impact:.62,lunge:foe.actor,apply,done});return;}
    assist.action='attack';assist.actionTime=0;
    startActionAnimation({actor:assist,duration:.9,impactAt:.67,authoredMagic84:true,apply,done});
  }});
}

const menuBeforeBrenSkills=renderMenu;
renderMenu=function(...args){
  const result=menuBeforeBrenSkills(...args);
  if(menu?.selected!=='bren'||!['party','abilities'].includes(menu.tab))return result;
  const list=menu.tab==='party'?$$('#menu-content .ability-icon26').map(icon=>icon.closest('article')):$$('#menu-content article.item-row').filter(row=>row.querySelector('.quantity'));
  for(const row of list.slice(0,BREN_SKILL_START))row.remove();
  list.slice(BREN_SKILL_START,BREN_SKILL_START+BREN_SKILLS.length).forEach((row,index)=>{
    const skill=BREN_SKILLS[index],label=row.querySelector('small,.quantity');
    if(label)label.textContent=`${skill.required} required · ${skill.spent} spent · ${skill.gained} gained`;
  });
  return result;
};

const dialogueBeforeBren=showDialogue;
showDialogue=function(){
  dialogueBeforeBren();
  const text=$('#dialogue-text'),portrait=$('#dialogue-portrait');
  if(portrait.dataset.character==='bren'){
    text.scrollTop=0;
    text.tabIndex=0;
  }else text.removeAttribute('tabindex');
};
$('#dialogue-text').addEventListener('keydown',event=>{
  if(event.currentTarget.tabIndex===0&&['ArrowUp','ArrowDown'].includes(event.key))event.stopPropagation();
});

const bootBeforeBren=boot;
boot=async function(...args){
  const result=await bootBeforeBren(...args),read=window.render_game_to_text;
  window.render_game_to_text=()=>{
    const frame=JSON.parse(read()),context=battle?.bren;
    frame.bren={resolve:state.characters.bren.resolve,cover:!!context?.cover,intercept:context?.intercept??null,
      defense:brenDefense(),mercyCooldown:context?Math.max(0,context.mercyReady-context.turns):0,
      recentEffects:brenEffects.events.slice(-5)};
    return JSON.stringify(frame);
  };
  return result;
};
