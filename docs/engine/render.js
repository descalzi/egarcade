// EG Arcade engine: drawing a frame. The playfield is depth-sorted by pavement y,
// with the HUD (health bar, score, boss bar) on top.
//
// Shared effects art lives in engine/fx/. The episode supplies `props`, a sheet of
// 32x32 cells: crate, present, gold present, health pickup.
const hitFlash=loadImage(assetUrl('fx/hit-flash.png'));
const breakBurst=loadImage(assetUrl('fx/break-burst.png'));
const healthFrame=loadImage(assetUrl('fx/health-bar.png'));
function gift(g,x,y,gold=false){
  sprite(g,props,gold?2:1,0,32,32,x-16,y-32);
}
function pie(g,x,y){
  groundShadow(g,x,y,14);
  sprite(g,props,3,0,32,32,x-16,y-32);
}
function crate(g,x,y){
  groundShadow(g,x,y,24);
  sprite(g,props,0,0,32,32,x-16,y-32);
}
function drawExitCue(g,time){
  const animate=!reducedMotion.matches&&time<.9;
  const pulse=animate&&Math.floor(time/.225)%2===0;
  const x=378+(animate?Math.round(Math.min(time/.16,1)*8):8);
  const ink=pulse?'#fff8d4':'#ffd489';
  pixelLabel(g,'GO',x+2,159,2,'#251a33');
  pixelLabel(g,'GO',x,157,2,ink);
  const arrow=[[0,0],[5,0],[5,3],[9,3],[9,6],[13,6],[13,10],[9,10],[9,13],[5,13],[5,16],[0,16],[0,12],[4,12],[4,9],[8,9],[8,7],[4,7],[4,4],[0,4]];
  for(const left of [x+28,x+44]){
    shape(g,arrow.map(([a,b])=>[left+a+2,157+b+2]),'#251a33');
    shape(g,arrow.map(([a,b])=>[left+a,157+b]),ink);
  }
  if(pulse){
    box(g,x-8,161,5,2,'#ffdd9e');
    box(g,x-13,168,8,2,'#ffdd9e');
  }
}
function drawStageOverlay(g,s){
  g.save();
  g.textAlign='center';
  const boss=s.enemies.find(z=>z.boss&&z.hp>0);
  if(boss){
    const design=bosses[boss.boss];
    box(g,139,32,240,24,'#271b32');
    label(g,design.name.toUpperCase(),259,43,9,'#ffe2ad');
    box(g,149,47,220,4,'#4d3546');
    box(g,149,47,Math.round(220*boss.hp/design.hp),4,'#f6a16f');
  }
  g.restore();
}
function drawPausedBox(g){
  box(g,183,117,114,31,'#22243d');
  label(g,'Paused',216,137,13,'#fff1dd');
}
function drawBoss(g,boss){
  const design=bosses[boss.boss];
  if(boss.hp<=0){
    design.drawDefeat(g,boss,design.defeat-boss.sink);
    return;
  }
  const motion=!reducedMotion.matches;
  const bob=motion&&boss.phase==='approach'?Math.round(Math.sin(boss.stride*19)*2):0;
  const lift=design.lift?.(boss)??0;
  if(!design.airborne?.(boss))groundShadow(g,boss.x,boss.y,24);
  g.save();
  g.translate(Math.round(boss.x),Math.round(boss.y-lift)+bob);
  g.scale(boss.face,1);
  design.drawPose(g,boss,motion);
  g.restore();
}
function drawReward(g,reward){
  const progress=reward.age/reward.duration;
  const motion=reducedMotion.matches?0:progress;
  const gold=reward.kind!=='gift';
  g.save();
  g.globalAlpha=Math.min(1,(1-progress)*4);
  const radius=6+motion*12;
  for(let i=0;i<(gold?8:5);i++){
    const angle=i*Math.PI*2/(gold?8:5);
    const x=reward.x+Math.cos(angle)*radius;
    const y=reward.y+Math.sin(angle)*radius*.68-8;
    box(g,x-2,y,5,1,gold?'#ffda79':'#ffe4aa');
    box(g,x,y-2,1,5,'#fff3ca');
  }
  const name=rewards[reward.kind]?.name;
  const amount=(name?name.toUpperCase()+' ':'')+'+'+reward.points;
  const y=reward.y-29-motion*15;
  g.textAlign='center';
  label(g,amount,reward.x,y+1,10,'#2b2238');
  label(g,amount,reward.x,y,10,gold?'#ffd36e':'#fff0c6');
  g.restore();
}
function drawHealing(g,h){
  const progress=1-h.pickup.time/h.pickup.duration;
  const motion=reducedMotion.matches?0:progress;
  const feet=h.y-h.z;
  g.save();
  g.globalAlpha=(1-progress)*.65;
  g.fillStyle='#8be0b5';
  g.beginPath();
  g.ellipse(Math.round(h.x),Math.round(feet-20),15+motion*6,22,0,0,Math.PI*2);
  g.fill();
  g.globalAlpha=Math.min(1,(1-progress)*3);
  for(let i=0;i<3;i++){
    const x=h.x+(i-1)*15;
    const y=feet-12-i*9-motion*12;
    box(g,x-2,y,5,1,'#b8f3ce');
    box(g,x,y-2,1,5,'#deffe9');
  }
  label(g,'+1',h.x+13,feet-48-motion*10,10,'#b8f3ce');
  g.restore();
}
function hud(g,hero,score){
  const x=8,y=8;
  g.drawImage(healthFrame,0,0,8,16,x,y,8,16);
  g.drawImage(healthFrame,8,0,32,16,x+8,y,94,16);
  g.drawImage(healthFrame,40,0,8,16,x+102,y,8,16);
  const low=hero.hearts<=2;
  const fill=low?'#db7461':'#68b98f';
  const highlight=low?'#ffd0a5':'#b1ebba';
  const healing=hero.pickup?.kind==='pie';
  for(let i=0;i<5;i++){
    const left=x+7+i*20;
    const full=i<hero.hearts;
    box(g,left,y+5,16,6,full?fill:'#363548');
    if(full)box(g,left,y+5,16,2,healing&&i===hero.hearts-1?'#edffe9':highlight);
  }
  const tally=String(score).padStart(6,'0');
  const tallyX=473-(tally.length*6-1)*2;
  pixelLabel(g,tally,tallyX+1,19,2,'#241627');
  pixelLabel(g,'SCORE',446,9,1,'#241627');
  pixelLabel(g,tally,tallyX,17,2,'#ffe0a1');
  pixelLabel(g,'SCORE',445,8,1,'#fff1dd');
}
function drawEncounter(g,s){
  episode.drawBackground(g,s);
  if(episode.drawCutscene?.(g,s))return;
  episode.drawBackdrop?.(g,s);
  if(s.cleared&&s.phase==='fight')drawExitCue(g,s.time);
  for(const z of s.enemies){
    if(z.boss)bosses[z.boss].drawMarker?.(g,z,s.hero);
  }
  // Everything on the pavement is drawn back to front by its y.
  const draws=[];
  episode.addDraws?.(g,s,draws);
  for(const prop of s.scenery){
    const type=sceneryTypes[prop.kind];
    if(type?.draw)draws.push({y:prop.y,draw:()=>type.draw(g,prop)});
  }
  for(const c of s.crates){
    if(c.intact)draws.push({y:c.y,draw:()=>crate(g,c.x,c.y)});
  }
  if(!s.pie.taken)draws.push({y:s.pie.y,draw:()=>pie(g,s.pie.x,s.pie.y)});
  for(const item of s.gifts){
    if(item.taken)continue;
    const reward=rewards[item.kind];
    if(reward)draws.push({y:item.y,draw:()=>reward.draw(g,item)});
    else draws.push({y:item.y,draw:()=>gift(g,item.x,item.y-item.height,item.gold)});
  }
  for(const p of s.projectiles)draws.push({y:p.y,draw:()=>projectileTypes[p.kind].draw(g,p)});
  for(const a of [s.hero,...s.enemies]){
    if(a.rise===-1||(!a.boss&&a.hp<=0&&!a.sink))continue;
    if(!reducedMotion.matches&&a.immune&&!a.hurt&&Math.floor(clock*4)%2)continue;
    const support=a.z>=crateHeight?crateUnder(a,s.crates):null;
    draws.push({y:support?support.y+1:a.y,draw:()=>{
      if(a.pickup?.kind==='pie')drawHealing(g,a);
      if(a.boss)drawBoss(g,a);
      else if(a===s.hero){
        if(!episode.drawHeroAction?.(g,s,a))drawHero(g,a,support?crateHeight:0);
      }else enemyTypes[a.kind].draw(g,a,support?crateHeight:0);
      if(a.tell&&!a.boss)label(g,'!',a.x-2,a.y-64,12,'#ffcf76');
    }});
  }
  for(const entry of draws.sort((a,b)=>a.y-b.y))entry.draw();
  const h=s.hero;
  if(h.pickup?.kind==='pie'){
    const item=h.pickup;
    const progress=1-item.time/item.duration;
    const targetX=h.x+12*h.face;
    const targetY=h.y-h.z-(item.bend?15:34);
    g.save();
    g.globalAlpha=Math.min(1,4*(1-progress));
    sprite(g,props,3,0,32,32,item.x+(targetX-item.x)*progress-16,
      item.y+(targetY-item.y)*progress-32);
    g.restore();
  }
  for(const spark of s.effects){
    if(spark.kind==='stomp'){
      const progress=spark.age/spark.duration;
      const travel=reducedMotion.matches?0:progress;
      g.save();
      g.globalAlpha=(1-progress)*.7;
      for(const side of [-1,1]){
        box(g,spark.x+side*(12+travel*18)-2,spark.y-3-travel*8,5,2,'#f4cc9d');
        box(g,spark.x+side*(21+travel*12)-1,spark.y+1-travel*3,3,2,'#c39889');
      }
      g.restore();
      continue;
    }
    if(spark.points){
      drawReward(g,spark);
      continue;
    }
    const burst=spark.kind==='break';
    const cell=burst?48:31;
    const height=burst?48:32;
    const count=burst?5:3;
    const frame=burst?3+Math.min(count-1,Math.floor(spark.age/spark.duration*count)):Math.min(count-1,Math.floor(spark.age/spark.duration*count));
    g.drawImage(burst?breakBurst:hitFlash,frame*cell,0,cell,height,
      Math.round(spark.x-cell/2),Math.round(spark.y-height/2),cell,height);
  }
  hud(g,s.hero,s.score);
  drawStageOverlay(g,s);
  if(paused)drawPausedBox(g);
}
