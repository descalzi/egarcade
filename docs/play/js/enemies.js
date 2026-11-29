// The Big Reveal: street enemies. Shopper zombies that claw up through the
// pavement, the gingerbread men at Sackville College and the Sugar Plum Fairy.
const shopperMoves=loadImage(assetUrl('../art/shopper-zombie.png'));
const shopperRise=loadImage(assetUrl('../art/shopper-zombie-rise.png'));
const shopperHurt=loadImage(assetUrl('../art/shopper-zombie-hurt.png'));
const gingerbreadMoves=loadImage(assetUrl('../art/gingerbread.webp'));
const fairyMoves=loadImage(assetUrl('../art/sugar-plum-fairy.webp'));

// Shopper zombies.
const sinkDuration = .9;
const riseDuration = .9;
const shoveDuration = .24;
const shoveContact = .13;
const shoveStartRange = 33;
const shoveReach = 38;
const wakeDistance = 165;
const portalEdge=[[-25,1],[-22,-2],[-24,-4],[-17,-5],[-18,-7],
  [-10,-8],[-7,-6],[-3,-8],[3,-8],[6,-6],[13,-7],[15,-5],[22,-5],
  [21,-3],[26,-1],[23,1],[27,3],[21,5],[17,5],[15,7],[7,6],
  [4,8],[-3,7],[-6,9],[-11,7],[-18,7],[-18,5],[-24,5]];
const portalRubble=[[-27,-5,3],[-21,-9,2],[-15,8,4],[-9,-9,2],
  [-27,5,2],[-6,10,3],[5,-9,2],[12,8,3],[20,-8,4],[24,5,4],[28,-2,2]];
const portalGrit=[[-19,4],[-14,6],[-9,-6],[-5,6],[1,-6],[6,6],[11,-5],[16,4],[20,-2]];

function drawPortal(g,x,y,progress){
  const open=clamp(Math.min(progress*7,(1-progress)*6),0,1);
  if(open<=0)return;
  const rim=(sx,sy,dy,color)=>shape(g,portalEdge.map(([px,py])=>[
    Math.round(x+px*open*sx),Math.round(y+(py*sy+dy)*open)
  ]),color);
  rim(1.09,1.08,1,'#3b2931');
  rim(1,1,0,'#785141');
  rim(.91,.78,-1,'#573832');
  rim(.81,.62,-1,'#2f2029');
  rim(.69,.43,-1,'#1c1522');
  for(const [px,py] of portalGrit){
    box(g,x+px*open,y+py*open,1,1,py>0?'#c28b64':'#956344');
  }
  g.save();
  g.globalAlpha=Math.min(1,open*2);
  for(const [px,py,size] of portalRubble){
    const scatter=Math.sin(Math.PI*progress)*3;
    const chipX=x+px*open+Math.sign(px)*scatter;
    const chipY=y+py*open-(py<0?scatter:0);
    box(g,chipX,chipY+1,size+1,2,'#432c30');
    box(g,chipX,chipY,size,2,size>=3?'#a87356':'#8e5c46');
    if(size>=3)box(g,chipX,chipY,size-1,1,'#bd8a66');
  }
  g.restore();
}
function drawShopperZombie(g,a){
  const groundY=a.y;
  const rising=a.rise!==null;
  const progress=rising?a.rise/riseDuration:a.sink?1-a.sink/sinkDuration:0;
  let spriteY=a.y-(a.z||0);
  if(a.sink){
    drawPortal(g,a.x,a.y,progress);
    spriteY+=Math.max(0,Math.min(1,(progress-.15)/.67))*74;
  }else if(rising){
    drawPortal(g,a.x,a.y,progress);
    spriteY+=49*(1-clamp((progress-.055)/.75,0,1));
  }else{
    g.save();
    g.globalAlpha=.55;
    g.fillStyle='#251d31';
    g.beginPath();
    g.ellipse(Math.round(a.x),Math.round(groundY),13,3,0,0,Math.PI*2);
    g.fill();
    g.restore();
  }
  g.save();
  if(a.sink||rising){
    g.beginPath();
    g.rect(0,0,480,Math.round(a.y+1));
    g.clip();
  }
  g.translate(Math.round(a.x),Math.round(spriteY));
  g.scale(a.face,1);
  if(a.sink){
    sprite(g,shopperHurt,1,0,76,70,-38,-70);
  }else if(rising&&progress<.83){
    sprite(g,shopperRise,progress<.46?0:1,0,76,60,-36,-60);
  }else if(a.stun>0){
    g.translate(-4,0);
    sprite(g,shopperHurt,0,0,76,70,-38,-70);
  }else{
    const frame=a.shove>0?3:a.tell>0?2:a.stride>0?Math.floor(a.stride*6)%2:0;
    const lunge=a.shove?Math.min((shoveDuration-a.shove)/(shoveDuration-shoveContact),
      a.shove/shoveContact):0;
    sprite(g,shopperMoves,frame,0,76,60,-30+Math.round(lunge*10),-60);
  }
  g.restore();
}
function followShopper(z,h,scenery,blocker,dt){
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
  const dx=clamp(x-z.x,-42*dt,42*dt);
  if(dx)z.face=Math.sign(dx);
  moveOnPavement(z,scenery,dx,clamp(y-z.y,-28*dt,28*dt),-60,540);
  z.stride+=dt;
}
function updateShopperZombie(s,z,dt){
  const h=s.hero;
  if(z.rise!==null){
    if(z.rise<0){
      if(Math.abs(z.x-h.x)<=wakeDistance){
        z.face=z.x<h.x?1:-1;
        z.rise=0;
        status.textContent='A shopper is clawing through the pavement.';
      }
    }else{
      z.rise+=dt;
      if(z.rise>=riseDuration){
        z.rise=null;
        status.textContent='Defeat the shopper zombie.';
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
    // Resolve the shove once, at maximum extension.
    if(remaining>shoveContact&&z.shove<=shoveContact&&!blocker&&close(z,h,shoveReach,10)&&
      (h.x-z.x)*z.face>=-4&&(h.z<13||h.z===crateHeight&&crateUnder(h,s.crates))&&!h.immune){
      hurtHero(s,z.face);
      if(s.phase==='gameOver')return;
    }
    if(z.shove===0)z.recover=.48;
  }else if(z.tell>0){
    z.tell=Math.max(0,z.tell-dt);
    if(z.tell===0)z.shove=shoveDuration;
  }else if(!blocker&&close(z,h,shoveStartRange,9)){
    z.face=z.x<h.x?1:-1;
    z.stride=0;
    z.tell=.36;
    playSound('growl');
  }else{
    followShopper(z,h,s.scenery,blocker,dt);
  }
}
enemyTypes.zombie={
  // A buried zombie waits under the pavement until the hero comes near.
  spawn:(x,y,face,buried=false)=>({kind:'zombie',look:'zombie',x,y,face,hp:4,stride:0,stun:0,tell:0,shove:0,recover:0,sink:0,
    rise:buried?-1:null}),
  update:updateShopperZombie,
  draw:drawShopperZombie,
  points:50,
  defeatTime:sinkDuration
};

// Gingerbread men: they line up, then dash along a lane.
const gingerbreadTell=.56;
const gingerbreadDash=.47;
const gingerbreadRecovery=.85;
const gingerbreadDefeat=.64;
function setGingerbreadPhase(z,phase,time){
  z.phaseAge=0;
  z.phase=phase;
  z.time=time;
}
function updateGingerbread(s,z,dt){
  const h=s.hero;
  z.phaseAge=(z.phaseAge??0)+dt;
  z.time=Math.max(0,z.time-dt);
  if(z.phase==='tell'){
    if(!z.time){
      setGingerbreadPhase(z,'dash',gingerbreadDash);
      playSound('kick');
    }
    return;
  }
  if(z.phase==='dash'){
    moveOnPavement(z,s.solids,z.face*195*dt,0,2,478);
    if(close(h,z,17,10)&&h.z<18){
      hurtHero(s,z.face);
      z.time=0;
    }
    if(!z.time){
      setGingerbreadPhase(z,'recover',gingerbreadRecovery);
    }
    return;
  }
  if(z.phase==='recover'){
    if(!z.time)setGingerbreadPhase(z,'approach',0);
    return;
  }
  const dx=h.x-z.x,dy=h.y-z.y;
  const otherCharging=s.enemies.some(other=>other!==z&&other.hp>0&&
    (other.phase==='tell'||other.phase==='dash'));
  if(!z.time&&!otherCharging&&Math.abs(dx)<102&&Math.abs(dy)<9){
    z.face=dx<0?-1:1;
    setGingerbreadPhase(z,'tell',gingerbreadTell);
    playSound('gingerReady');
  }else if(Math.abs(dx)>37||Math.abs(dy)>5){
    if(Math.abs(dx)>6)z.face=Math.sign(dx);
    const x=z.x,y=z.y;
    moveOnPavement(z,[],Math.abs(dx)>37?clamp(dx,-63*dt,63*dt):0,clamp(dy,-48*dt,48*dt),2,478);
    if(x!==z.x||y!==z.y)z.stride+=dt;
    else z.stride=0;
  }else{
    z.stride=0;
  }
}
function gingerbreadFrame(z){
  const age=z.phaseAge??0;
  if(z.hp<=0){
    const elapsed=gingerbreadDefeat-z.sink;
    return elapsed<.11?12:elapsed<.23?13:elapsed<.40?14:15;
  }
  if(z.phase==='tell')return age<.11?0:age<.32?4:5;
  if(z.phase==='dash')return [6,7,8,7][Math.floor(age*13)%4];
  if(z.phase==='recover')return age<.17?(z.stun>0?10:9):z.time>.18?11:4;
  return z.stride?Math.floor(z.stride*13)%4:0;
}
function drawGingerbread(g,z){
  groundShadow(g,z.x,z.y,z.hp>0?24:17);
  g.save();
  g.translate(Math.round(z.x),Math.round(z.y));
  g.scale(z.face,1);
  if(z.hp<=0)g.globalAlpha=Math.min(1,z.sink/.16);
  sprite(g,gingerbreadMoves,gingerbreadFrame(z),0,68,61,-34,-59);
  g.restore();
}
enemyTypes.gingerbread={
  spawn(index){
    const left=index===0;
    status.textContent='The gingerbread men are on the loose!';
    return {kind:'gingerbread',gingerbread:true,x:left?2:478,y:left?235:205,z:0,face:left?1:-1,hp:6,
      phase:'approach',time:left?.35:.85,stride:0,sink:0,rise:null};
  },
  update:updateGingerbread,
  draw:drawGingerbread,
  points:200,
  defeatTime:gingerbreadDefeat,
  // A dash shrugs off anything but a jump kick.
  dodges:(z,air)=>z.phase==='dash'&&!air,
  onHit(z,air){
    setGingerbreadPhase(z,'recover',
      Math.max(z.phase==='recover'?z.time:0,air?gingerbreadRecovery:.32));
  }
};

// The Sugar Plum Fairy flies over Sackville College once the street is clear.
// A jump kick knocks the Golden Sixpence out of her hands.
const fairyPassTime=3.8;
const fairyExitTime=.9;
function departFairy(f,hit){
  f.phase='depart';
  f.elapsed=0;
  f.exitX=f.x;
  f.exitZ=f.z;
  f.hit=hit;
}
function updateFairy(s,dt){
  const f=s.bonus;
  f.age+=dt;
  f.elapsed+=dt;
  if(f.phase==='patrol'){
    const t=Math.min(1,f.elapsed/fairyPassTime);
    const start=f.pass===0?-25:f.face===1?44:436;
    const end=f.face===1?436:44;
    f.x=start+(end-start)*(.5-.5*Math.cos(Math.PI*t));
    f.y=f.lane+5*Math.sin(f.age*2.6);
    f.z=59+5*Math.sin(f.age*5)+(f.pass===0?8*(1-t)**3:0);
    if(t===1){
      if(++f.pass===3)departFairy(f,false);
      else{
        f.face*=-1;
        f.elapsed=0;
      }
    }
  }else{
    const t=Math.min(1,f.elapsed/fairyExitTime);
    // A clipped wing makes her dip and recover before climbing out of view.
    f.x=f.exitX+f.face*(f.hit?-16*Math.sin(Math.PI*t)+116*t*t:100*t*t);
    f.z=f.exitZ+250*t*t-(f.hit?19*Math.sin(Math.PI*t):0);
    if(t===1){
      s.bonus=null;
      s.cleared=true;
      s.time=0;
      status.textContent='Street clear. Head right when you’re ready.';
      return;
    }
  }
  for(const mote of f.trail)mote.age+=dt;
  f.trail=f.trail.filter(mote=>mote.age<.38);
  f.trailTimer-=dt;
  if(f.trailTimer<=0){
    f.trailTimer=.059;
    f.trail.push({x:f.x-f.face*9,y:f.y-f.z+8*Math.sin(f.age*17),age:0});
  }
}
function kickFairy(s,reach){
  const f=s.bonus,h=s.hero;
  if(f?.phase!=='patrol'||h.z<16||Math.abs(h.z+29-f.z)>16||
    !close(h,f,reach,15)||(f.x-h.x)*h.face<-5)return;
  departFairy(f,true);
  playSound('fairyDrop');
  effect(s,'hit',f.x,f.y-f.z);
  s.gifts.push({kind:'sixpence',points:750,x:clamp(f.x+16*h.face,32,440),
    y:clamp(f.y+9,197,246),height:0,fromX:f.x,fromY:f.y-f.z,drop:sixpenceDropTime});
}
function drawFairy(g,f){
  if(!reducedMotion.matches){
    for(const mote of f.trail){
      const alpha=1-mote.age/.38;
      drawFairySpark(g,mote.x,mote.y+9*mote.age,alpha*.8);
    }
  }
  if(f.z<84)groundShadow(g,f.x,f.y,14);
  const frame=f.phase==='patrol'?Math.floor(f.age*16)%4:
    f.hit&&f.elapsed<.20?4:f.hit&&f.elapsed<.34?5:[6,1,2,3][Math.floor(f.age*20)%4];
  g.save();
  g.translate(Math.round(f.x),Math.round(f.y-f.z));
  g.scale(f.face,1);
  sprite(g,fairyMoves,frame,0,52,50,-26,-25);
  g.restore();
}
