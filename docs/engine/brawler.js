// EG Arcade engine: the side-scrolling brawler. Hero movement and combat on the
// pavement, crates and pickups, enemy waves, bosses and moving through sections.
//
// The episode fills the registries below and defines `sections` and `episode`
// (see ENGINE.md). The playfield is 480x270 and the pavement runs from y=189 to y=253.
const swingDuration = .17;
const kickDuration = .32;
const groundKickReach = 36;
const kickWindup = .08;
const kickExtension = .115;
const landingDuration = .11;
const piePickupDuration = .4;
const giftPickupDuration = .24;
const crateHeight = 21;

// Registries the episode fills in.
// bosses[name]: {name, hp, tell, recover, range, speed, anyLane, tellSound, points,
//   defeat, defeatSound, defeatCues, whileTelling, attack, updateAttack, endAttack,
//   onDefeatCue, onCleared, lift, airborne, drawPose, drawDefeat, drawMarker}
const bosses={};
// enemyTypes[kind]: {spawn, update, draw, points, defeatTime, dodges, onHit}
const enemyTypes={};
// sceneryTypes[kind]: {hitSound, reward(prop,side), draw(g,prop)} for kickable street props.
const sceneryTypes={};
// projectileTypes[kind]: {update(s,p,dt) -> keep?, draw(g,p)}
const projectileTypes={};
// rewards[kind]: {name, sound, draw(g,item)} for special pickups dropped in the street.
const rewards={};

const firstSectionOf=stage=>sections.findIndex(section=>section.stage===stage);
const defaultLayout={gift:[96,223],red:[141,237],raised:[200,201],pie:[275,207]};

function firstAnnouncement(s){
  const section=sections[s.section];
  status.dataset.clear='false';
  status.textContent=section.place+' · '+section.hint;
}
function spawnWave(s){
  const wave=sections[s.section].waves[s.wave];
  s.enemies=wave.map((entry,index)=>{
    // A position array is the episode's street enemy: [x, y, face, buried].
    if(typeof entry!=='string')return enemyTypes[episode.streetEnemy].spawn(...entry);
    if(enemyTypes[entry])return enemyTypes[entry].spawn(index,s);
    const design=bosses[entry];
    status.textContent=design.hint?design.name+' · '+design.hint:design.name;
    return {boss:entry,x:396,y:224,face:-1,hp:design.hp,phase:'approach',time:0,
      stride:0,stun:0,sink:0,rise:null,attackCount:0};
  });
}
function newEncounter(look,section=0,hearts=5,score=0,entryScore=score){
  const area=sections[section];
  const {gift:[giftX,giftY],red:[redX,redY],raised:[raisedX,raisedY],pie:[pieX,pieY]}=area.layout??defaultLayout;
  const s={
    hero:{look,x:62,y:224,z:0,vz:0,face:1,hearts,immune:0,
      swing:0,combo:0,comboTime:0,kicked:false,hurt:0,stride:0,airborne:false,landing:0,pose:'idle'},
    section,entryScore,score,effects:[],projectiles:[],victoryPause:0,wave:0,cleared:false,phase:'fight',time:0,
    gifts:[{x:giftX,y:giftY,height:0},
      {x:raisedX,y:raisedY,height:crateHeight,gold:area.goldGift!==false&&section===firstSectionOf(area.stage),crate:'gold'}],
    crates:[{id:'red',x:redX,y:redY,intact:true},{id:'gold',x:raisedX,y:raisedY,intact:true}],
    scenery:(area.scenery??[]).map(prop=>({...prop,intact:true})),
    // A bonus moment, like a flyover, that holds the section open until it ends.
    bonus:null,
    pie:{x:pieX,y:pieY,height:0,taken:false}
  };
  s.solids=s.crates.concat(s.scenery);
  spawnWave(s);
  return s;
}
function enterSection(section,hearts,score,entryScore){
  clearInput();
  state=newEncounter(mode,section,hearts,score,entryScore);
  screen.setAttribute('aria-label',episode.text.playingAt(sections[section].place));
  syncStoryControls();
  firstAnnouncement(state);
}
function completeWave(s){
  const section=sections[s.section];
  if(s.wave+1<section.waves.length){
    s.wave++;
    status.textContent=episode.text.moreEnemies;
    spawnWave(s);
    return;
  }
  if(episode.onWavesCleared?.(s,section))return;
  s.cleared=true;
  s.time=0;
  const boss=s.enemies.find(enemy=>enemy.boss)?.boss;
  if(!boss){
    status.textContent=episode.text.streetClear;
    return;
  }
  setMusicTrack(undefined);
  s.victoryPause=.78;
  playSound('stageVictory');
  bosses[boss].onCleared?.(s);
  showMission(boss);
}

function hurtHero(s,direction){
  const h=s.hero;
  if(h.immune)return;
  effect(s,'hit',h.x,h.y-32);
  playSound('hurt');
  h.hearts--;
  h.immune=.85;
  h.hurt=.24;
  h.swing=0;
  h.comboTime=0;
  const onCrate=h.z===crateHeight&&crateUnder(h,s.crates);
  moveOnPavement(h,s.solids,direction*(onCrate?24:11),0);
  if(h.hearts>0)return;
  s.phase='gameOver';
  clearInput();
  syncStoryControls();
  status.textContent='Game over. Restart this stage or exit to the title screen.';
  focusEncounter();
}
// Bosses share one rhythm: approach, a telegraphed wind-up, an attack, then a
// recovery in which they can be hit.
function updateBoss(s,z,dt){
  const h=s.hero;
  const design=bosses[z.boss];
  z.stun=Math.max(0,z.stun-dt);
  z.time=Math.max(0,z.time-dt);
  if(z.phase==='approach'){
    z.face=z.x<h.x?1:-1;
    const range=design.range??140;
    const dx=h.x-z.x,dy=h.y-z.y;
    if(Math.abs(dx)>range||(!design.anyLane&&Math.abs(dy)>8)){
      const speed=design.speed??65;
      if(Math.abs(dx)>range)z.x+=clamp(dx,-speed*dt,speed*dt);
      z.y+=clamp(dy,-55*dt,55*dt);
      z.stride+=dt;
      return;
    }
    z.phase='tell';
    z.time=design.tell;
    playSound(design.tellSound);
    return;
  }
  if(z.phase==='tell'){
    design.whileTelling?.(s,z,dt);
    if(z.time)return;
    design.attack(s,z);
    return;
  }
  if(design.updateAttack?.(s,z,dt))return;
  if(z.phase==='recover'){
    if(!z.time)z.phase='approach';
  }else if(!z.time){
    design.endAttack?.(z);
    z.phase='recover';
    z.time=design.recover;
  }
}
function updateProjectiles(s,dt){
  s.projectiles=s.projectiles.filter(p=>projectileTypes[p.kind].update(s,p,dt));
}
function effect(s,kind,x,y){
  s.effects.push({kind,x,y,age:0,duration:kind==='hit'?.15:.32});
}

// Solid footprints are measured at their base in the pavement plane.
function moveOnPavement(h,solids,dx,dy,minX=16,maxX=464){
  let x=clamp(h.x+dx,minX,maxX);
  let y=clamp(h.y+dy,189,253);
  for(const prop of solids){
    if(!prop.intact||h.z>=(prop.height??crateHeight))continue;
    const {x:centreX,y:centreY,halfWidth=17,halfDepth=10}=prop;
    if(Math.abs(h.y-centreY)<halfDepth){
      if(dx>0&&h.x<=centreX-halfWidth&&x>centreX-halfWidth)x=centreX-halfWidth;
      if(dx<0&&h.x>=centreX+halfWidth&&x<centreX+halfWidth)x=centreX+halfWidth;
    }
    if(Math.abs(x-centreX)<halfWidth){
      if(dy>0&&h.y<=centreY-halfDepth&&y>centreY-halfDepth)y=centreY-halfDepth;
      if(dy<0&&h.y>=centreY+halfDepth&&y<centreY+halfDepth)y=centreY+halfDepth;
    }
  }
  h.x=x;
  h.y=y;
}
function sceneryBetween(a,b,scenery){
  return scenery.find(prop=>{
    let start=0,end=1;
    for(const [origin,distance,centre,radius] of [
      [a.x,b.x-a.x,prop.x,prop.halfWidth],
      [a.y,b.y-a.y,prop.y,prop.halfDepth]
    ]){
      if(!distance){
        if(Math.abs(origin-centre)>=radius)return false;
        continue;
      }
      const first=(centre-radius-origin)/distance;
      const last=(centre+radius-origin)/distance;
      start=Math.max(start,Math.min(first,last));
      end=Math.min(end,Math.max(first,last));
    }
    return end>start;
  });
}
function crateUnder(h,crates){
  // The visible top is narrower than the collision footprint with body margin.
  return crates.find(c=>c.intact&&close(h,c,11,5));
}
function crateFloor(h,crates){
  return crateUnder(h,crates)?crateHeight:0;
}
function pickupSquatActive(h){
  if(!h.pickup?.bend||h.airborne||h.swing||h.hurt)return false;
  const progress=1-h.pickup.time/h.pickup.duration;
  return progress>.12&&progress<.84;
}
function takePickup(h,item,kind){
  item.taken=true;
  const duration=kind==='pie'?piePickupDuration:giftPickupDuration;
  if(kind==='pie'||!h.airborne&&h.pickup?.kind!=='pie'){
    h.pickup={kind,x:item.x,y:item.y-item.height,time:duration,duration,bend:!h.airborne};
  }
}

function crateInKickReach(h,crate,reach){
  const underfoot=h.z>=crateHeight&&close(h,crate,11,5);
  return !underfoot&&propInKickReach(h,crate,reach);
}
function propInKickReach(h,prop,reach){
  const offset=prop.x-h.x;
  return prop.intact&&h.z<(prop.height??crateHeight)+5&&close(h,prop,reach,15)&&
    (Math.abs(offset)<=8||offset*h.face>0);
}
const rewardDropTime=.42;
function kickScenery(s,prop){
  const h=s.hero;
  const type=sceneryTypes[prop.kind];
  effect(s,'hit',prop.x-h.face*9,prop.y-33);
  playSound(type.hitSound);
  if(!prop.hits||--prop.hits)return;
  const side=h.x<prop.x?-1:1;
  s.gifts.push(type.reward(prop,side));
}
function strike(s,attackPose) {
  const h=s.hero;
  const air=attackPose==='airKick';
  const punch=attackPose==='punch';
  const reach=air?39:punch?30:groundKickReach;
  const damage=air?3:punch?1:2;
  const inArc=target=>close(h,target,reach,13)&&(target.x-h.x)*h.face>=-4;
  if(air)episode.onAirKick?.(s,reach);
  if(!punch){
    for(const c of s.crates){
      if(!crateInKickReach(h,c,reach))continue;
      c.intact=false;
      effect(s,'break',c.x,c.y-12);
      playSound('crate');
      const supported=s.gifts.find(item=>item.crate===c.id);
      if(supported)supported.height=0;
      else s.gifts.push({x:c.x+10*h.face,y:c.y,height:0});
    }
    for(const prop of s.scenery){
      if(propInKickReach(h,prop,reach))kickScenery(s,prop);
    }
  }
  let landed=false;
  for(const enemy of s.enemies){
    if(enemy.hp<=0||enemy.rise!==null||!inArc(enemy)||h.z>43)continue;
    // Bosses can only be hit while they recover from an attack.
    if(enemy.boss&&enemy.phase!=='recover')continue;
    const type=enemyTypes[enemy.kind];
    if(type?.dodges?.(enemy,air))continue;
    if(sceneryBetween(h,enemy,s.scenery))continue;
    landed=true;
    effect(s,'hit',enemy.x,enemy.y-33);
    enemy.hp-=damage;
    enemy.stun=.24;
    enemy.tell=0;
    enemy.shove=0;
    if(!enemy.boss)moveOnPavement(enemy,s.scenery,(air?17:7)*h.face,0,18,462);
    type?.onHit?.(enemy,air);
    if(enemy.hp<=0){
      const design=bosses[enemy.boss];
      enemy.sink=design?.defeat??type.defeatTime;
      const points=enemy.boss?design.points??500:type.points;
      s.score+=points;
      if(design){
        setMusicTrack(undefined);
        s.projectiles=[];
        playSound(design.defeatSound);
      }else{
        s.effects.push({kind:'gift',points,x:enemy.x,y:enemy.y,age:0,duration:.58});
        playSound('defeat');
      }
    }
  }
  if(landed)playSound('impact');
}
function update(dt) {
  if(!state||paused||!missionBubble.hidden)return;
  if(pressed.has('restart')){
    restartStory();
    return;
  }
  const s=state;
  if(s.phase==='gameOver')return;
  if(s.phase==='complete'){
    // The dancers and the disco carry on behind the result card.
    s.time+=dt;
    return;
  }
  if(episode.updateScripted?.(s,dt))return;
  if(s.cleared&&s.phase==='fight')s.time+=dt;
  s.victoryPause=Math.max(0,s.victoryPause-dt);
  const h=s.hero;
  episode.updateBonus?.(s,dt);
  for(const spark of s.effects)spark.age+=dt;
  s.effects=s.effects.filter(spark=>spark.age<spark.duration);
  h.immune=Math.max(0,h.immune-dt);
  h.hurt=Math.max(0,h.hurt-dt);
  if(h.pickup&&(h.pickup.time-=dt)<=0)h.pickup=null;
  const previousSwing=h.swing;
  h.swing=Math.max(0,h.swing-dt);
  h.landing=Math.max(0,h.landing-dt);
  h.comboTime=Math.max(0,h.comboTime-dt);
  const free=!h.hurt&&!h.swing;
  const wantsAttack=free&&pressed.has('attack')&&(!h.airborne||!h.kicked);
  const canStep=free&&!pickupSquatActive(h);
  const keyX=Number(down('right'))-Number(down('left'));
  const keyY=Number(down('down'))-Number(down('up'));
  const horizontal=keyX||keyY?keyX:stickX;
  const vertical=keyX||keyY?keyY:stickY;
  const dx=(canStep||wantsAttack)?horizontal:0;
  const dy=canStep?vertical:0;
  if(Math.abs(dx)>.05)h.face=Math.sign(dx);
  const diagonal=1/Math.max(1,Math.hypot(dx,dy));
  const previousX=h.x;
  const previousY=h.y;
  if(!wantsAttack)moveOnPavement(h,s.solids,dx*105*dt*diagonal,dy*69*dt*diagonal);
  const moving=h.x!==previousX||h.y!==previousY;
  h.pose=moving?'walk':'idle';
  h.stride=moving?h.stride+dt:0;

  const floor=h.z>=crateHeight?crateFloor(h,s.crates):0;
  if(pressed.has('jump')&&h.z===floor&&h.vz===0&&free){
    h.vz=185;
    playSound('jump');
    h.kicked=false;
    h.landing=0;
  }
  if(h.vz||h.z>floor){
    h.z=Math.max(floor,h.z+h.vz*dt-270*dt*dt);
    h.vz=h.z>floor?h.vz-540*dt:0;
    if(h.z===floor){
      h.kicked=false;
      h.landing=landingDuration;
    }
  }
  const air=h.z>floor;
  h.airborne=air;
  const kickContact=kickDuration-kickWindup;
  if(h.attackPose!=='punch'&&previousSwing>kickContact&&h.swing<=kickContact){
    strike(s,h.attackPose);
  }
  if(wantsAttack&&(!air||!h.kicked)){
    const propKick=!air&&(s.crates.some(crate=>crateInKickReach(h,crate,groundKickReach))||
      s.scenery.some(prop=>propInKickReach(h,prop,groundKickReach)));
    h.combo=air||propKick?0:h.comboTime>0?h.combo%3+1:1;
    h.comboTime=air||propKick?0:.55;
    h.attackPose=air?'airKick':propKick||h.combo===3?'kick':'punch';
    const punch=h.attackPose==='punch';
    h.swing=punch?swingDuration:kickDuration;
    playSound(punch?'punch':'kick');
    h.kicked=air;
    if(punch)strike(s,h.attackPose);
  }
  for(const z of s.enemies){
    if(z.hp<=0){
      const previous=z.sink;
      z.sink=Math.max(0,z.sink-dt);
      if(z.boss){
        const design=bosses[z.boss];
        for(const [at,cue] of design.defeatCues){
          const remaining=design.defeat-at;
          if(previous<=remaining||z.sink>remaining)continue;
          playSound(cue);
          design.onDefeatCue?.(s,z,cue);
        }
      }
      continue;
    }
    if(z.boss)updateBoss(s,z,dt);
    else enemyTypes[z.kind].update(s,z,dt);
    if(s.phase==='gameOver')return;
  }
  updateProjectiles(s,dt);
  if(s.phase==='gameOver')return;
  for(const item of s.gifts){
    if(item.drop>0){
      item.drop=Math.max(0,item.drop-dt);
      continue;
    }
    if(!item.taken&&close(h,item,12,9)&&h.z>=item.height&&h.z<item.height+15){
      takePickup(h,item,'gift');
      const points=item.points??(item.gold?300:100);
      const reward=rewards[item.kind];
      const rewardName=reward?.name;
      if(rewardName)status.textContent=rewardName+' found!';
      playSound(reward?.sound??(item.gold||rewardName?'gold':'gift'));
      s.effects.push({kind:item.kind??(item.gold?'gold':'gift'),
        points,x:item.x,y:item.y-item.height,age:0,duration:.58});
      s.score+=points;
    }
  }
  if(!s.pie.taken&&h.hearts<5&&h.z<10&&close(h,s.pie,12,9)){
    h.hearts++;
    takePickup(h,s.pie,'pie');
    playSound('pie');
  }
  if(!s.cleared&&!s.bonus&&s.enemies.every(z=>z.hp<=0&&!z.sink))completeWave(s);
  if(!missionBubble.hidden)return;
  if(s.cleared&&s.phase==='fight'&&!s.victoryPause&&h.x>=458){
    const next=s.section+1;
    const changedStage=sections[next].stage!==sections[s.section].stage;
    enterSection(next,h.hearts,s.score,changedStage?s.score:s.entryScore);
  }else episode.afterUpdate?.(s);
}
