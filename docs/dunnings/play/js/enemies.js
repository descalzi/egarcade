// The Dunnings Music Festival: the enemies. Zombie revellers crawl up out of the
// ground, and deckchairs snap shut on anyone who stands too close for too long.
const revellerMoves=loadImage(assetUrl('../art/reveller-zombie.png'));
const revellerRise=loadImage(assetUrl('../art/reveller-zombie-rise.png'));
const revellerHurt=loadImage(assetUrl('../art/reveller-zombie-hurt.png'));
const revellerSink=loadImage(assetUrl('../art/reveller-zombie-sink.png'));
const deckchairMoves=loadImage(assetUrl('../art/deckchair-enemy.png'));
// The festival enemy sheets stand their feet 2 pixels above the bottom of each cell.
const festivalFeet=58;

// Zombie revellers. They fight like The Big Reveal's shoppers: shamble over,
// growl, then lunge. On defeat they curl up and drop back into their hole.
const revellerSinkTime=1.15;
const revellerRiseTime=.9;
const lungeDuration=.24;
const lungeContact=.13;
const lungeStartRange=33;
const lungeReach=38;
const wakeDistance=165;
const holeEdge=[[-25,1],[-22,-2],[-24,-4],[-17,-5],[-18,-7],
  [-10,-8],[-7,-6],[-3,-8],[3,-8],[6,-6],[13,-7],[15,-5],[22,-5],
  [21,-3],[26,-1],[23,1],[27,3],[21,5],[17,5],[15,7],[7,6],
  [4,8],[-3,7],[-6,9],[-11,7],[-18,7],[-18,5],[-24,5]];
const holeClods=[[-27,-5,3],[-21,-9,2],[-15,8,4],[-9,-9,2],
  [-27,5,2],[-6,10,3],[5,-9,2],[12,8,3],[20,-8,4],[24,5,4],[28,-2,2]];
const holeTufts=[[-28,-3],[-19,8],[9,9],[25,-6],[29,3]];

// The hole opens fast, stays open, then closes over the last sixth.
function drawHole(g,x,y,progress){
  const open=clamp(Math.min(progress*7,(1-progress)*6),0,1);
  if(open<=0)return;
  const rim=(sx,sy,dy,color)=>shape(g,holeEdge.map(([px,py])=>[
    Math.round(x+px*open*sx),Math.round(y+(py*sy+dy)*open)
  ]),color);
  rim(1.09,1.08,1,'#3a2b24');
  rim(1,1,0,'#6e4a32');
  rim(.91,.78,-1,'#4f3426');
  rim(.81,.62,-1,'#2c1f1b');
  rim(.69,.43,-1,'#191214');
  g.save();
  g.globalAlpha=Math.min(1,open*2);
  for(const [px,py,size] of holeClods){
    const scatter=Math.sin(Math.PI*progress)*3;
    const clodX=x+px*open+Math.sign(px)*scatter;
    const clodY=y+py*open-(py<0?scatter:0);
    box(g,clodX,clodY+1,size+1,2,'#3d2a20');
    box(g,clodX,clodY,size,2,size>=3?'#8a5f3e':'#734d33');
  }
  // Torn grass flicked up at the edge, on a field.
  for(const [px,py] of sections[state.section].grass?holeTufts:[]){
    box(g,x+px*open,y+py*open-2,1,3,'#5f9a3a');
    box(g,x+px*open+1,y+py*open-3,1,3,'#7fbf4b');
  }
  g.restore();
}
function drawReveller(g,a){
  const rising=a.rise!==null;
  const progress=rising?a.rise/revellerRiseTime:a.sink?1-a.sink/revellerSinkTime:0;
  let spriteY=a.y-(a.z||0);
  let clip=false;
  if(a.sink){
    drawHole(g,a.x,a.y,progress);
    // Curl up on the grass first, then drop through the hole tucked in a ball.
    spriteY+=Math.max(0,(progress-.5)/.36)**1.6*44;
    clip=progress>.5;
  }else if(rising){
    drawHole(g,a.x,a.y,progress);
    spriteY+=49*(1-clamp((progress-.055)/.75,0,1));
    clip=true;
  }else{
    g.save();
    g.globalAlpha=.55;
    g.fillStyle='#251d31';
    g.beginPath();
    g.ellipse(Math.round(a.x),Math.round(a.y),13,3,0,0,Math.PI*2);
    g.fill();
    g.restore();
  }
  g.save();
  if(clip){
    g.beginPath();
    g.rect(0,0,480,Math.round(a.y+1));
    g.clip();
  }
  g.translate(Math.round(a.x),Math.round(spriteY));
  g.scale(a.face,1);
  if(a.sink){
    const pose=progress<.2?0:progress<.32?1:progress<.44?2:3;
    sprite(g,revellerSink,pose,0,76,60,-38,-60);
  }else if(rising&&progress<.83){
    sprite(g,revellerRise,progress<.46?0:1,0,76,60,-36,-60);
  }else if(a.stun>0){
    g.translate(-4,0);
    sprite(g,revellerHurt,0,0,76,70,-38,-70);
  }else{
    const frame=a.shove>0?3:a.tell>0?2:a.stride>0?Math.floor(a.stride*6)%2:0;
    const lunge=a.shove?Math.min((lungeDuration-a.shove)/(lungeDuration-lungeContact),
      a.shove/lungeContact):0;
    sprite(g,revellerMoves,frame,0,76,60,-37+Math.round(lunge*10),-60);
  }
  g.restore();
}
function followHero(z,h,scenery,blocker,dt,speed=42){
  let {x,y}=h;
  if(blocker){
    if(Math.abs(z.x-blocker.x)>=blocker.halfWidth){
      x=z.x;
      const side=z.y+h.y<2*blocker.y?-1:1;
      y=blocker.y+side*(blocker.halfDepth+5);
    }else{
      const side=h.x<blocker.x?-1:1;
      x=blocker.x+side*(blocker.halfWidth+5);
      y=z.y;
    }
  }
  const dx=clamp(x-z.x,-speed*dt,speed*dt);
  if(dx)z.face=Math.sign(dx);
  moveOnPavement(z,scenery,dx,clamp(y-z.y,-28*dt,28*dt),-60,540);
  z.stride+=dt;
}
function updateReveller(s,z,dt){
  const h=s.hero;
  if(z.rise!==null){
    if(z.rise<0){
      if(Math.abs(z.x-h.x)<=wakeDistance){
        z.face=z.x<h.x?1:-1;
        z.rise=0;
        status.textContent='A reveller is crawling up out of the ground.';
      }
    }else{
      z.rise+=dt;
      if(z.rise>=revellerRiseTime){
        z.rise=null;
        status.textContent='Defeat the zombie reveller.';
      }
    }
    return;
  }
  z.stun=Math.max(0,z.stun-dt);
  z.recover=Math.max(0,z.recover-dt);
  if(z.stun||z.recover){
    z.stride=0;
    return;
  }
  const blocker=sceneryBetween(z,h,s.scenery);
  if(z.shove>0){
    const remaining=z.shove;
    z.shove=Math.max(0,z.shove-dt);
    // Resolve the grab once, at full stretch.
    if(remaining>lungeContact&&z.shove<=lungeContact&&!blocker&&close(z,h,lungeReach,10)&&
      (h.x-z.x)*z.face>=-4&&(h.z<13||h.z===crateHeight&&crateUnder(h,s.crates))&&!h.immune){
      hurtHero(s,z.face);
      if(s.phase==='gameOver')return;
    }
    if(z.shove===0)z.recover=.48;
  }else if(z.tell>0){
    z.tell=Math.max(0,z.tell-dt);
    if(z.tell===0)z.shove=lungeDuration;
  }else if(!blocker&&close(z,h,lungeStartRange,9)){
    z.face=z.x<h.x?1:-1;
    z.stride=0;
    z.tell=.36;
    playSound('growl');
  }else{
    followHero(z,h,s.scenery,blocker,dt);
  }
}
enemyTypes.reveller={
  // A buried reveller waits underground until the hero comes near.
  spawn:(x,y,face,buried=false)=>({kind:'reveller',x,y,face,hp:4,stride:0,stun:0,tell:0,shove:0,recover:0,sink:0,
    rise:buried?-1:null}),
  update:updateReveller,
  draw:drawReveller,
  points:100,
  defeatTime:revellerSinkTime
};

// Deckchairs hop towards you folded flat. Stay next to one for too long and it
// opens wide and snaps shut: hit it, then step away.
const deckchairPatience=.55;
const deckchairOpenTime=.5;
const deckchairSnapTime=.22;
const deckchairRest=.75;
const deckchairDefeat=.7;
function updateDeckchair(s,z,dt){
  const h=s.hero;
  z.time=Math.max(0,z.time-dt);
  z.stun=Math.max(0,z.stun-dt);
  // The engine shows a '!' over an enemy while its tell runs.
  z.tell=z.phase==='open'?z.time:0;
  if(z.phase==='open'){
    if(!z.time){
      z.phase='snap';
      z.time=deckchairSnapTime;
      playSound('deckchairSnap');
      if(close(z,h,36,11)&&(h.x-z.x)*z.face>=-6&&h.z<20&&!h.immune)hurtHero(s,z.face);
    }
    return;
  }
  if(z.phase==='snap'){
    if(!z.time){
      z.phase='rest';
      z.time=deckchairRest;
    }
    return;
  }
  if(z.phase==='rest'||z.stun){
    if(!z.time&&!z.stun)z.phase='hop';
    return;
  }
  const dx=h.x-z.x,dy=h.y-z.y;
  const near=Math.abs(dx)<44&&Math.abs(dy)<12;
  z.near=near?z.near+dt:0;
  if(z.near>=deckchairPatience){
    z.face=dx<0?-1:1;
    z.phase='open';
    z.time=deckchairOpenTime;
    z.near=0;
    playSound('deckchairOpen');
    return;
  }
  // It moves in hops, and only travels while it is in the air.
  z.hop=(z.hop+dt)%.62;
  const airborne=z.hop<.3;
  if(Math.abs(dx)>6)z.face=Math.sign(dx);
  if(airborne&&!near){
    moveOnPavement(z,s.solids,clamp(dx,-70*dt,70*dt),clamp(dy,-40*dt,40*dt),-60,540);
  }else if(airborne){
    moveOnPavement(z,s.solids,0,clamp(dy,-40*dt,40*dt),-60,540);
  }
}
function drawDeckchair(g,z){
  let pose=0,lift=0;
  if(z.hp<=0)pose=4;
  else if(z.phase==='open')pose=2;
  else if(z.phase==='snap')pose=3;
  else if(z.phase==='hop'&&z.hop<.3){
    pose=1;
    lift=Math.round(Math.sin(Math.PI*z.hop/.3)*6);
  }
  groundShadow(g,z.x,z.y,lift>3?20:28);
  g.save();
  g.translate(Math.round(z.x)+(z.stun>0?Math.round(Math.sin(clock*80)*2):0),Math.round(z.y)-lift);
  g.scale(z.face,1);
  if(z.hp<=0)g.globalAlpha=Math.min(1,z.sink/.25);
  sprite(g,deckchairMoves,pose,0,76,60,-38,-festivalFeet);
  g.restore();
}
enemyTypes.deckchair={
  spawn(index){
    const left=index%2===1;
    status.textContent='A deckchair has come to life!';
    return {kind:'deckchair',x:left?-30:510,y:[230,212,246][index%3],z:0,face:left?1:-1,hp:3,
      phase:'hop',time:0,hop:index*.2,near:0,stride:0,stun:0,tell:0,shove:0,sink:0,rise:null};
  },
  update:updateDeckchair,
  draw:drawDeckchair,
  points:150,
  defeatTime:deckchairDefeat,
  onHit(z){
    // A hit knocks it shut and buys you a moment to step away.
    if(z.phase==='open'){
      z.phase='rest';
      z.time=.4;
    }
    z.near=0;
    if(z.hp<=0)playSound('deckchairBreak');
  }
};
