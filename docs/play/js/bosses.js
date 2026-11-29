// The Big Reveal: the three bosses. The Nutcracker leaps at you, the Last-Minute
// Shopper swings her bags and the Disco Diva rolls mirror balls along the lanes.
const nutcrackerMoves=loadImage(assetUrl('../art/nutcracker.webp'));
// The cast in 96x96 cells; the Nutcracker's idle pose is cell 0.
const storyCast=loadImage(assetUrl('../art/story-cast.png'));
const nutcrackerDefeat=loadImage(assetUrl('../art/nutcracker-defeat.webp'));
const nutcrackerBox=loadImage(assetUrl('../art/nutcracker-box.webp'));
// Row 0 is the Shopper, row 1 the Diva, in 96x96 cells.
const arcadeBossMoves=loadImage(assetUrl('../art/shopper-and-diva.webp'));
const divaSpinMoves=loadImage(assetUrl('../art/diva-spin.webp'));
// The reveal crowd sheet also holds the giant mirror ball and the Diva's fallen pose.
const revealScenery=loadImage(assetUrl('../art/reveal-crowd.webp'));
const nutcrackerLidCloseTime=2.95;
const mirrorBallRadius=10;
const mirrorBallSpeed=163;
const divaBallDropTime=2.68;
const divaBallImpactTime=3.17;
const divaBallSettleTime=4.03;
const shopperSeatOffset=7;

projectileTypes.mirrorBall={
  update(s,ball,dt){
    const h=s.hero;
    const start=ball.x;
    ball.x+=ball.face*mirrorBallSpeed*dt;
    ball.roll+=mirrorBallSpeed*dt/mirrorBallRadius;
    const inLane=Math.abs(h.y-ball.y)<11;
    const swept=h.x>=Math.min(start,ball.x)-mirrorBallRadius&&h.x<=Math.max(start,ball.x)+mirrorBallRadius;
    if(inLane&&swept&&h.z<mirrorBallRadius*2&&!h.immune){
      effect(s,'hit',ball.x,ball.y-10);
      playSound('mirrorBreak');
      hurtHero(s,ball.face);
      return false;
    }
    return ball.x>-mirrorBallRadius&&ball.x<480+mirrorBallRadius;
  },
  draw:(g,ball)=>drawMirrorBall(g,ball)
};
function drawNutcrackerDefeat(g,boss){
  // The atlas follows the action from flail to duck, left to right across each row.
  const time=bosses.nutcracker.defeat-boss.sink;
  const {x,y,face}=boss;
  const motion=!reducedMotion.matches;
  const launchTime=.94;
  const landingTime=1.96;
  const peekTime=2.16;
  const duckTime=2.60;
  const lidStart=2.68;
  const closeLid=clamp((time-lidStart)/(nutcrackerLidCloseTime-lidStart),0,1);
  const settle=clamp((time-nutcrackerLidCloseTime)/.42,0,1);
  const landing=clamp((time-landingTime)/.20,0,1);
  const thump=motion&&landing>0&&landing<1?Math.round(Math.sin(landing*Math.PI)*2):0;
  const hop=motion?Math.round(Math.abs(Math.sin(settle*Math.PI*2))*(1-settle)*3):0;
  const boxX=Math.round(x)-29;
  const boxY=Math.round(y)-24-hop+thump;
  groundShadow(g,x,y,24);

  if(time>.48&&closeLid<1){
    const lidHeight=Math.max(1,Math.round(16*(1-closeLid)));
    g.drawImage(nutcrackerBox,0,0,58,16,boxX,boxY-lidHeight,58,lidHeight);
  }
  let frame=-1,lift=0,shrink=0,spin=0,shake=0,tilt=0;
  if(time<.42){
    frame=0;
    tilt=motion?Math.sin(time*28)*.09*(1-time/.42):0;
  }else if(time<.66){
    frame=1;
  }else if(time<launchTime){
    frame=2;
  }else if(time<landingTime){
    const arc=(time-launchTime)/(landingTime-launchTime);
    const apex=.46;
    const height=motion?34:17;
    lift=arc<apex
      ?height*(1-(1-arc/apex)**2)
      :height-(height+82)*((arc-apex)/(1-apex))**2;
    shrink=clamp((arc-.35)/.60,0,1);
    if(arc<.15)frame=3;
    else if(arc<.30)frame=4;
    else if(!motion||arc<.51||arc>=.80)frame=5;
    else frame=arc<.66?6:7;
    if(motion){
      const turn=clamp((arc-.18)/.67,0,1);
      spin=face*Math.PI*2*turn*turn*(3-2*turn);
    }
  }else if(time>=peekTime&&time<duckTime+.30){
    const peek=clamp((time-peekTime)/.23,0,1);
    const duck=clamp((time-duckTime)/.30,0,1);
    frame=duck>0?9:8;
    shrink=1;
    lift=-70+65*(1-(1-peek)**2)-65*duck*duck;
    shake=motion&&duck===0?Math.round(Math.sin((time-peekTime)*31)):0;
  }
  if(frame>=0){
    g.save();
    g.beginPath();
    g.rect(0,0,480,y-3+thump);
    g.clip();
    g.translate(Math.round(x)+shake,Math.round(y-lift)+thump);
    g.scale(face*(1.12-shrink*.34),1.14-shrink*.36);
    if(tilt)g.rotate(tilt);
    if(spin){
      g.translate(0,-40);
      g.rotate(spin);
      g.translate(0,40);
    }
    sprite(g,nutcrackerDefeat,frame%5,Math.floor(frame/5),96,96,-50,-94,100,96);
    g.restore();
  }
  if(time<1.34){
    const keyFlight=clamp((time-.15)/1.15,0,1);
    const keyX=x+face*(11+keyFlight*24);
    const keyY=y-56-keyFlight*23-(motion?22*Math.sin(Math.PI*keyFlight):0);
    g.save();
    g.translate(Math.round(keyX),Math.round(keyY));
    if(motion)g.rotate(keyFlight*5);
    box(g,-1,-4,3,13,'#e3a558');
    for(const side of [-1,1]){
      box(g,2*side-3,-6,6,7,'#f5cb81');
      box(g,3*side-1,-4,3,3,'#42293f');
    }
    box(g,0,5,5,2,'#ffde9d');
    g.restore();
  }
  if(time>.48){
    g.drawImage(nutcrackerBox,0,16,58,24,boxX,boxY,58,24);
    if(closeLid===1){
      shape(g,[[boxX+8,boxY],[boxX+56,boxY],[boxX+50,boxY+7],[boxX+1,boxY+7]],'#48222d');
      shape(g,[[boxX+8,boxY+1],[boxX+54,boxY+1],[boxX+49,boxY+6],[boxX+3,boxY+6]],'#af7247');
      shape(g,[[boxX+10,boxY+2],[boxX+52,boxY+2],[boxX+48,boxY+5],[boxX+6,boxY+5]],'#872b35');
      box(g,boxX+24,boxY+6,7,5,'#58312f');
      box(g,boxX+25,boxY+6,5,3,'#f0be6e');
    }
  }
  if(settle>0&&settle<1){
    const pop=settle;
    for(const side of [-1,1]){
      box(g,x+side*(30+pop*10),y-24-pop*5,4,2,'#ffd088');
      box(g,x+side*(33+pop*10),y-22-pop*5,2,3,'#fff1bd');
    }
  }
}
function drawBossPose(g,row,pose){
  sprite(g,arcadeBossMoves,pose,row,96,96,-48,-94,96,96);
}
function drawMirrorBall(g,ball){
  const {scale=1,lift=0}=ball;
  const x=Math.round(ball.x),y=Math.round(ball.y-mirrorBallRadius*scale-lift);
  if(scale>1){
    const diameter=Math.round(mirrorBallRadius*2*scale);
    if(lift>3)groundShadow(g,x,ball.y,Math.round(11*scale));
    g.drawImage(revealScenery,206,122,68,68,x-Math.floor(diameter/2),y-Math.floor(diameter/2),diameter,diameter);
    return;
  }
  groundShadow(g,x,ball.y,Math.round(11*scale));
  g.save();
  g.translate(x,y);
  g.scale(scale,scale);
  const outline=[[-4,-10],[4,-10],[8,-7],[10,-3],[10,4],[7,8],[3,10],[-4,10],[-8,7],[-10,3],[-10,-4],[-7,-8]];
  shape(g,outline,'#3e2a55');
  g.beginPath();
  for(const [i,[u,v]] of outline.entries()){
    if(i===0)g.moveTo(u*.86,v*.85);
    else g.lineTo(u*.86,v*.85);
  }
  g.closePath();
  g.clip();
  const tones=['#a260b3','#67558d','#c98cd9','#71b8cc','#f9dbf9','#8371b2'];
  for(let j=-2;j<=2;j++){
    const shift=reducedMotion.matches?0:Math.floor(ball.roll*5)+j;
    for(let i=-3;i<=3;i++){
      const index=((i+3+j+2+Math.floor(shift/4))%tones.length+tones.length)%tones.length;
      box(g,i*4+(shift%4)-2,j*4-1,3,3,tones[index]);
    }
  }
  box(g,-5,-6,5,2,'#fff1f9');
  box(g,-3,-8,1,6,'#fff1f9');
  g.restore();
}
function drawShopperDefeat(g,boss,time){
  const motion=!reducedMotion.matches;
  const fall=clamp((time-1.48)/.57,0,1);
  const x=Math.round(boss.x-fall*boss.face*shopperSeatOffset),y=Math.round(boss.y);
  for(let i=0;i<8;i++){
    const start=bosses.shopper.defeatCues[i<4?0:1][0];
    if(time<start)continue;
    const fallTime=clamp((time-start)/(.45+i%3*.10),0,1);
    const side=i<4?1:-1;
    const px=x+boss.face*side*(15+fallTime*(7+i%4*5));
    const py=y-1+(i%3)*3-(1-fallTime)*31-(motion?Math.sin(Math.PI*fallTime)*11:0);
    g.save();
    g.translate(Math.round(px),Math.round(py));
    if(motion)g.rotate((i%3-1)*fallTime*.45);
    if(i%4===1){
      shape(g,[[-9,0],[-12,-5],[-5,-9],[-1,-6],[2,-8],[11,-5],[10,-1],[4,2]],'#684237');
      shape(g,[[-9,-1],[-10,-5],[-4,-8],[-1,-5],[2,-7],[10,-5],[8,-2],[1,0]],'#bf8957');
      box(g,-7,-5,4,1,'#eac089');
      box(g,1,-3,6,1,'#e2ae74');
    }else if(i%3===0){
      box(g,-5,-5,10,7,'#4f3041');
      box(g,-4,-5,8,5,i<4?'#bc505f':'#4a988d');
      box(g,-1,-5,2,5,'#ffcf80');
      box(g,-4,-3,8,1,'#ffdc9d');
    }else{
      shape(g,[[-6,0],[-5,-4],[3,-6],[6,-3],[4,0]],i%2?'#ab7651':'#d7ad79');
      box(g,-3,-3,5,1,'#ffe1a2');
    }
    g.restore();
  }
  g.save();
  g.translate(x,y);
  g.scale(boss.face,1);
  if(fall<1){
    if(motion)g.rotate(-fall*.35+Math.sin(time*25)*.045*(1-fall));
    drawBossPose(g,0,time<.68?0:time<1.36?1:2);
  }else{
    drawBossPose(g,0,3);
  }
  g.restore();
}
function divaFinalBall(boss,time){
  const fall=clamp((time-divaBallDropTime)/(divaBallImpactTime-divaBallDropTime),0,1);
  const settle=clamp((time-divaBallImpactTime)/(divaBallSettleTime-divaBallImpactTime),0,1);
  const bounce=reducedMotion.matches?0:Math.sin(settle*Math.PI)*5;
  return {
    x:clamp(boss.x-boss.face*9,34,446),y:Math.min(boss.y,245),
    scale:2.72,lift:171*(1-fall*fall)+bounce-8*settle
  };
}
function drawDivaImpact(g,boss,time){
  const ball=divaFinalBall(boss,time);
  sprite(g,revealScenery,3,1,96,96,ball.x-49,ball.y-82,98,96);
  const sinceImpact=time-divaBallImpactTime;
  const twitch=!reducedMotion.matches&&sinceImpact>.19&&sinceImpact<.36?
    Math.round(4*Math.sin(Math.PI*(sinceImpact-.19)/.17)):0;
  g.save();
  g.translate(ball.x,ball.y);
  g.scale(boss.face,1);
  for(const [x,y,jerk] of [[16,-3,0],[22,4,twitch]]){
    shape(g,[[x-11,y-7],[x+8,y-5],[x+9,y+2],[x-10,y+3]],'#67214e');
    shape(g,[[x-10,y-5],[x+7,y-4],[x+7,y],[x-10,y+2]],'#ea519b');
    box(g,x+2,y-3,4,1,'#ffacd5');
    shape(g,[[x+7,y-4],[x+12,y-5-jerk],[x+12,y-8-jerk],[x+17,y-8-jerk],
      [x+20,y-5-jerk],[x+20,y+1-jerk],[x+16,y+3-jerk],[x+7,y+2]],'#17253f');
    shape(g,[[x+8,y-3],[x+13,y-4-jerk],[x+14,y-7-jerk],[x+17,y-7-jerk],
      [x+19,y-4-jerk],[x+18,y-jerk],[x+15,y+1-jerk],[x+8,y+1]],'#55c4d1');
    box(g,x+15,y-6-jerk,3,1,'#c9fbef');
  }
  g.restore();
  drawMirrorBall(g,ball);
}
function drawDivaGlitter(g,boss,time){
  const burst=clamp((time-divaBallImpactTime)/.45,0,1);
  if(burst>=1)return;
  const {x,y:ground}=divaFinalBall(boss,time);
  const y=ground-24;
  const radius=reducedMotion.matches?20:12+burst*29;
  g.save();
  g.globalAlpha=1-burst;
  for(let i=0;i<11;i++){
    const angle=i*Math.PI*2/11;
    const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius*.72;
    const color=['#ffe7a7','#fff5ff','#f8a1ea','#a9e5e9'][i%4];
    box(g,px-3,py,7,2,color);
    if(i%2===0)box(g,px,py-3,1,7,color);
  }
  g.restore();
}
function drawDivaDefeat(g,boss,time){
  if(time>=divaBallImpactTime){
    drawDivaImpact(g,boss,time);
    drawDivaGlitter(g,boss,time);
    return;
  }
  const motion=!reducedMotion.matches;
  const spin=clamp((time-.55)/1.25,0,1);
  const x=Math.round(boss.x-boss.face*spin*9),y=Math.round(boss.y);
  const light=Math.min(.19,time*.9)*clamp((3.04-time)/.4,0,1);
  g.save();
  g.globalAlpha*=light;
  shape(g,[[x-9,74],[x+9,74],[x+43,y+6],[x-43,y+6]],'#f7cbf4');
  g.restore();
  if(time>.59&&time<divaBallDropTime){
    const distance=clamp((time-.59)/1.85,0,1);
    g.save();
    g.globalAlpha=clamp((divaBallDropTime-time)/.28,0,1);
    drawMirrorBall(g,{x:x+boss.face*(20+distance*49),y:y+5,roll:distance*8});
    g.restore();
  }
  g.save();
  g.translate(x,y);
  const step=time<.24?0:time<.55?1:time<.81?2:time<1.11?3:time<1.75?4:5;
  const pose=motion?step:time<1.75?0:5;
  g.scale(boss.face*(pose===2?-1:1),1);
  sprite(g,divaSpinMoves,pose%3,Math.floor(pose/3),96,96,-48,-94);
  g.restore();
  if(time>=divaBallDropTime)drawMirrorBall(g,divaFinalBall(boss,time));
}
function drawLandingShadow(g,boss,hero){
  const windingUp=boss.phase==='tell';
  const design=bosses.nutcracker;
  const x=windingUp?hero.x:boss.landingX;
  const y=windingUp?hero.y:boss.landingY;
  const progress=windingUp?1-boss.time/design.tell:1-boss.time/design.leap;
  const width=reducedMotion.matches?27:windingUp?18+6*progress:24+3*progress;
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.scale(1,14/27);
  const shadow=g.createRadialGradient(0,0,0,0,0,width);
  shadow.addColorStop(0,'#1a1025');
  shadow.addColorStop(.42,'#1a1025');
  shadow.addColorStop(1,'#1a102500');
  g.fillStyle=shadow;
  g.globalAlpha=windingUp?.32:.48;
  g.fillRect(-width,-width,width*2,width*2);
  g.restore();
}

Object.assign(bosses,{
  nutcracker:{name:'The Nutcracker',hp:9,tell:.64,recover:1.42,leap:.72,defeat:3.8,
    defeatSound:'nutcrackerGrumble',defeatCues:[[nutcrackerLidCloseTime,'toyBoxSnap']],
    // He leaps onto wherever you stood when he crouched, so he never lines up first.
    anyLane:true,tellSound:'creak',
    attack(s,z){
      const h=s.hero;
      z.phase='leap';
      z.time=this.leap;
      z.launchX=z.x;
      z.launchY=z.y;
      z.landingX=h.x;
      z.landingY=h.y;
      z.face=h.x<z.x?-1:1;
    },
    updateAttack(s,z){
      if(z.phase!=='leap')return false;
      const h=s.hero;
      const design=this;
    const progress=1-z.time/design.leap;
    z.x=z.launchX+(z.landingX-z.launchX)*progress;
    z.y=z.launchY+(z.landingY-z.launchY)*progress;
    if(!z.time){
      z.phase='recover';
      z.time=design.recover;
      effect(s,'stomp',z.x,z.y);
      playSound('stomp');
      const withinShadow=((h.x-z.x)/27)**2+((h.y-z.y)/14)**2<1;
      if(withinShadow&&h.z<14)hurtHero(s,h.x<z.x?-1:1);
    }
      return true;
    },
    airborne:boss=>boss.phase==='leap',
    lift(boss){
      return boss.phase==='leap'?52*Math.sin(Math.PI*boss.time/this.leap):0;
    },
    drawPose(g,boss){
      const design=this;
    g.scale(1.12,1.14);
    let pose=-1;
    if(boss.phase==='tell')pose=0;
    else if(boss.phase==='leap'){
      const progress=1-boss.time/design.leap;
      pose=progress<.24?1:progress<.67?2:3;
    }else if(boss.phase==='recover'&&boss.time>design.recover-.38)pose=4;
    if(pose>=0)sprite(g,nutcrackerMoves,pose,0,96,96,-50,-94,100,96);
    else sprite(g,storyCast,0,0,96,96,-50,-94,100,96);
    },
    drawDefeat:(g,boss)=>drawNutcrackerDefeat(g,boss),
    drawMarker(g,boss,hero){
      if(boss.phase==='tell'||boss.phase==='leap')drawLandingShadow(g,boss,hero);
    }
  },
  shopper:{name:'The Last-Minute Shopper',hp:11,tell:.72,recover:1.65,range:38,defeat:3.65,
    defeatSound:'shopperDisbelief',defeatCues:[[.7,'paperRip'],[1.38,'paperRip'],[2.04,'shopperThud']],
    speed:86,tellSound:'bagWindup',
    // Every second swing is an overhead slam that reaches further.
    attack(s,z){
      const h=s.hero;
      z.phase='swing';
      z.time=.28;
      const overhead=z.attackCount++%2===1;
      playSound(overhead?'bagSlam':'bagSwing');
      if(overhead)effect(s,'stomp',z.x+28*z.face,z.y);
      if(close(h,z,overhead?52:48,overhead?11:14)&&(h.x-z.x)*z.face>=-5&&h.z<(overhead?34:17)){
        hurtHero(s,z.face);
      }
    },
    onDefeatCue(s,z,cue){
      // She sits down hard on the pavement and stays in the way.
      if(cue==='shopperThud'){
        s.solids.push({x:z.x+z.face*(12-shopperSeatOffset),y:z.y,
          intact:true,halfWidth:27,halfDepth:10,height:40});
      }
    },
    drawPose(g,boss,motion){
      const design=this;
    const earlyRecovery=boss.phase==='recover'&&boss.time>design.recover-.54;
    let pose=0;
    if(boss.phase==='tell'){
      const wind=1-boss.time/design.tell;
      const overhead=boss.attackCount%2===1;
      if(overhead&&wind>.18)pose=1;
      if(motion)g.rotate(-wind*(overhead?.09:.24));
    }else if(boss.phase==='swing'||earlyRecovery)pose=2;
    if(motion&&boss.stun&&boss.phase==='recover')g.rotate(-boss.stun*.65);
    drawBossPose(g,0,pose);
    },
    drawDefeat(g,boss,time){
      groundShadow(g,boss.x,boss.y,24);
      drawShopperDefeat(g,boss,time);
    }
  },
  disco:{name:'The Disco Diva',hp:13,tell:.62,recover:2.05,range:96,defeat:4.35,
    defeatSound:'divaGasp',defeatCues:[[.6,'mirrorRoll'],[1.9,'divaBow'],[divaBallImpactTime,'divaBallDrop']],
    tellSound:'mirrorReady',
    // She tracks your lane early in the wind-up, then rolls two mirror balls.
    whileTelling(s,z,dt){
      const h=s.hero;
      if(z.time>this.tell*.45){
        z.y+=clamp(h.y-z.y,-82*dt,82*dt);
        z.face=z.x<h.x?1:-1;
      }
    },
    attack(s,z){
      z.phase='release';
      z.time=.23;
      s.projectiles.push({kind:'mirrorBall',x:z.x,y:z.y,face:z.face,roll:0});
      playSound('mirrorRoll');
    },
    updateAttack(s,z){
      if(z.phase!=='release'||z.time||z.attackCount!==0)return false;
      z.attackCount=1;
      z.phase='tell';
      z.time=this.tell;
      playSound('mirrorReady');
      return true;
    },
    endAttack(z){
      z.attackCount=0;
    },
    // Beating the Diva leaves the fuse box to fix.
    onCleared(s){
      s.phase='fuse';
    },
    drawPose(g,boss,motion){
      const design=this;
    const low=boss.phase==='release'||boss.phase==='recover'&&boss.time>design.recover-.38;
    if(motion&&boss.phase==='tell')g.rotate((1-boss.time/design.tell)*.16);
    if(motion&&boss.stun&&boss.phase==='recover')g.rotate(-boss.stun*.75);
    drawBossPose(g,1,low?1:0);
    },
    drawDefeat(g,boss,time){
      if(time<divaBallImpactTime)groundShadow(g,boss.x,boss.y,24);
      drawDivaDefeat(g,boss,time);
    }
  }
});
