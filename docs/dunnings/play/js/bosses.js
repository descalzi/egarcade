// The Dunnings Music Festival: the bosses. Each of the One-Man Band's helpers
// guards an instrument he stole, and he keeps the keyboard himself. Their sheets face left, so each pose is mirrored to match
// the engine, where face -1 means facing left.
const bouncyCastleMoves=loadImage(assetUrl('../art/bouncy-castle-boss.png'));
// The final flat pose with the snare drum lifted off, and the snare on its own.
const bouncyCastleFlat=loadImage(assetUrl('../art/bouncy-castle-flat.png'));
const snareDrum=loadImage(assetUrl('../art/snare-drum.png'));
const magicianMoves=loadImage(assetUrl('../art/magician-boss.png'));
// The last pose with the guitar taken away, and the guitar on its own.
const magicianHat=loadImage(assetUrl('../art/magician-hat.png'));
const guitar=loadImage(assetUrl('../art/guitar.png'));
const playingCard=loadImage(assetUrl('../art/magician-card.png'));
const rugbierMoves=loadImage(assetUrl('../art/rugbier-boss.png'));
// The sit-up pose without the microphone, the microphone, and his teammates
// carrying him off (192x96 cells, facing right).
const rugbierSit=loadImage(assetUrl('../art/rugbier-sit.png'));
const microphone=loadImage(assetUrl('../art/microphone.png'));
const rugbierCarry=loadImage(assetUrl('../art/rugbier-carry-off.png'));
const oneManBandMoves=loadImage(assetUrl('../art/one-man-band-boss.png'));
// His escape pose without the keyboard (facing right), and the keyboard.
const oneManBandRun=loadImage(assetUrl('../art/one-man-band-run.png'));
const keyboard=loadImage(assetUrl('../art/keyboard.png'));
// Drumsticks in cells 0-3 and the cymbal in cells 4-7, 32x32.
const oneManBandThrows=loadImage(assetUrl('../art/one-man-band-projectiles.png'));
// Boss cells are 112x112 with the feet 4 pixels above the bottom edge.
const bossCell=112,bossFeet=108;
function drawBossCell(g,image,cell){
  g.save();
  g.scale(-1,1);
  sprite(g,image,cell,0,bossCell,bossCell,-bossCell/2,-bossFeet);
  g.restore();
}

// The Bouncy Castle: squashes down, springs into the air and lands where you were
// standing. Watch its shadow. Once it's half deflated it bounces twice in a row.
const castleBounceHeight=74;
const castlePopTime=.32;
const castleFlatTime=2.55;
function drawCastleShadow(g,boss,hero){
  const design=bosses.bouncyCastle;
  const windingUp=boss.phase==='tell';
  const x=windingUp?hero.x:boss.landingX;
  const y=windingUp?hero.y:boss.landingY;
  const progress=windingUp?1-boss.time/(boss.tellTime||design.tell):1-boss.time/design.bounce;
  const width=reducedMotion.matches?34:windingUp?22+8*progress:30+4*progress;
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.scale(1,15/34);
  const shadow=g.createRadialGradient(0,0,0,0,0,width);
  shadow.addColorStop(0,'#1a1025');
  shadow.addColorStop(.42,'#1a1025');
  shadow.addColorStop(1,'#1a102500');
  g.fillStyle=shadow;
  g.globalAlpha=windingUp?.3:.5;
  g.fillRect(-width,-width,width*2,width*2);
  g.restore();
}
function drawCastleDefeat(g,boss,time){
  const motion=!reducedMotion.matches;
  // It zips about like a let-go balloon while the air rushes out.
  const zip=motion&&time>castlePopTime&&time<1.7?
    Math.sin((time-castlePopTime)*15)*14*(1-(time-castlePopTime)/1.4):0;
  const x=Math.round(boss.x+zip),y=Math.round(boss.y);
  groundShadow(g,x,y,time<1.7?40:56);
  g.save();
  g.translate(x,y);
  g.scale(boss.face,1);
  if(boss.instrumentOut){
    drawBossCell(g,bouncyCastleFlat,0);
  }else{
    const shake=motion&&time<castlePopTime?Math.round(Math.sin(time*70)*2):0;
    g.translate(shake,0);
    const cell=time<castlePopTime?5:time<.95?6:time<1.75?7:time<castleFlatTime?8:9;
    drawBossCell(g,bouncyCastleMoves,cell);
  }
  g.restore();
}
// A recovered instrument hops out of the boss and glints until it's picked up.
function drawInstrument(image){
  return (g,item)=>{
    const t=1-item.drop/rewardDropTime;
    const x=item.fromX+(item.x-item.fromX)*t;
    const hop=reducedMotion.matches?0:Math.sin(Math.PI*t)*26;
    const y=item.fromY+(item.y-item.fromY)*t-hop;
    if(t>.5)groundShadow(g,x,item.y,clamp(image.width*.7,18,30));
    g.drawImage(image,Math.round(x-image.width/2),Math.round(y-image.height));
    const glint=item.drop?0:Math.max(0,1-(clock%1.4)/.25);
    if(glint&&!reducedMotion.matches){
      g.save();
      g.globalAlpha=glint;
      box(g,x+5,y-image.height+3,5,1,'#fff6d0');
      box(g,x+7,y-image.height+1,1,5,'#fff6d0');
      g.restore();
    }
  };
}
rewards.snare={name:'Snare drum',sound:'snareFound',draw:drawInstrument(snareDrum)};
rewards.guitar={name:'Guitar',sound:'guitarFound',draw:drawInstrument(guitar)};
rewards.microphone={name:'Microphone',sound:'micFound',draw:drawInstrument(microphone)};
rewards.keyboard={name:'Keyboard',sound:'keyboardFound',draw:drawInstrument(keyboard)};

// The Magician's playing cards fly along a lane at chest height. Change lanes, or
// jump just as one reaches you.
const cardSpeed=170;
const cardHeight=30;
projectileTypes.card={
  update(s,card,dt){
    const h=s.hero;
    const start=card.x;
    card.x+=card.face*cardSpeed*dt;
    card.spin+=dt;
    const swept=h.x>=Math.min(start,card.x)-8&&h.x<=Math.max(start,card.x)+8;
    if(swept&&Math.abs(h.y-card.y)<9&&h.z<22&&!h.immune){
      effect(s,'hit',h.x,h.y-cardHeight);
      playSound('cardHit');
      hurtHero(s,card.face);
      return false;
    }
    return card.x>-20&&card.x<500;
  },
  draw(g,card){
    groundShadow(g,card.x,card.y,6);
    g.save();
    g.translate(Math.round(card.x),Math.round(card.y-cardHeight));
    // The sheet's trail is drawn for a card flying left.
    g.scale(-card.face,1);
    sprite(g,playingCard,reducedMotion.matches?0:Math.floor(card.spin*14)%4,0,32,32,-16,-16);
    g.restore();
  }
};

// The Magician: fans his cards, throws them along your lane, then takes a bow.
// Hit him while he bows, before he vanishes and pops up on the other side of the
// meridian line. Once he's half beaten he throws three cards at a time.
const meridianX=240;
const magicianVanish=1;
const magicianLanes=[200,224,248];
function magicianSwap(s,z){
  let x=2*meridianX-z.x;
  if(Math.abs(x-meridianX)<90)x=meridianX+(x<meridianX?-1:1)*120;
  z.x=clamp(x,70,410);
  // He reappears in the lane furthest from you, so he has to line up again.
  const h=s.hero;
  z.y=magicianLanes.reduce((best,lane)=>Math.abs(lane-h.y)>Math.abs(best-h.y)?lane:best);
  z.face=h.x<z.x?-1:1;
}
function drawMagicianDefeat(g,boss,time){
  const x=Math.round(boss.x),y=Math.round(boss.y);
  const motion=!reducedMotion.matches;
  groundShadow(g,x,y,time<1.9?28:24);
  g.save();
  g.translate(x,y);
  g.scale(boss.face,1);
  if(boss.instrumentOut)drawBossCell(g,magicianHat,0);
  else{
    const cell=time<.4?7:time<1.5?8:time<1.9?4:9;
    if(cell===7&&motion)g.translate(Math.round(Math.sin(time*60)*2),0);
    drawBossCell(g,magicianMoves,cell);
  }
  g.restore();
}


// The Rugbier: lines up with your lane, crouches into a scrum, then charges
// straight along it and skids to a stop. Get out of his lane, then hit him while
// he's dazed. Once he's half beaten he turns and charges straight back.
const rugbierChargeSpeed=250;
const rugbierSkid=.4;
function drawRugbierDefeat(g,boss,time){
  const x=Math.round(boss.x),y=Math.round(boss.y);
  const motion=!reducedMotion.matches;
  const micX=x-boss.face*(motion?Math.min(1,Math.max(0,(time-1.2)/.6))*28:28);
  if(!boss.instrumentOut&&time>1.2)g.drawImage(microphone,Math.round(micX-microphone.width/2),y-microphone.height+2);
  if(time<2.1){
    groundShadow(g,x,y,time<1.2?60:40);
    g.save();
    g.translate(x,y);
    g.scale(boss.face,1);
    if(time<1.2)drawBossCell(g,rugbierMoves,time<.35?6:7);
    else drawBossCell(g,rugbierSit,0);
    g.restore();
  }
  if(time<2.1)return;
  // His teammates hoist him up and carry him off to the right.
  const carryX=x+(560-x)*clamp((time-2.1)/2.1,0,1);
  if(carryX>540)return;
  const stride=motion?Math.floor(time*8)%2:0;
  groundShadow(g,carryX,y,70);
  sprite(g,rugbierCarry,stride,0,192,96,Math.round(carryX)-96,y-92);
}

// The One-Man Band: stomps about, lobs drumsticks that land where you stand, and
// throws his cymbal along your lane like a boomerang. Hit him after he throws.
const drumstickFlight=.8;
projectileTypes.drumstick={
  update(s,stick,dt){
    stick.time+=dt;
    if(stick.time<drumstickFlight)return true;
    const h=s.hero;
    effect(s,'stomp',stick.toX,stick.toY);
    playSound('drumstickLand');
    if(((h.x-stick.toX)/18)**2+((h.y-stick.toY)/9)**2<1&&h.z<14&&!h.immune)hurtHero(s,h.x<stick.toX?-1:1);
    return false;
  },
  draw(g,stick){
    const t=stick.time/drumstickFlight;
    g.save();
    g.globalAlpha=.25+.35*t;
    groundShadow(g,stick.toX,stick.toY,10+10*t);
    g.restore();
    const x=stick.fromX+(stick.toX-stick.fromX)*t;
    const y=stick.fromY+(stick.toY-stick.fromY)*t-Math.sin(Math.PI*t)*70-(1-t)*40;
    sprite(g,oneManBandThrows,reducedMotion.matches?0:Math.floor(stick.time*14)%4,0,32,32,Math.round(x)-16,Math.round(y)-16);
  }
};
const cymbalSpeed=220;
const cymbalReach=250;
projectileTypes.cymbal={
  update(s,cymbal,dt){
    const h=s.hero;
    const boss=s.enemies.find(enemy=>enemy.boss==='oneManBand');
    const start=cymbal.x;
    if(!cymbal.back){
      cymbal.x+=cymbal.face*cymbalSpeed*dt;
      cymbal.out+=cymbalSpeed*dt;
      if(cymbal.out>=cymbalReach||cymbal.x<12||cymbal.x>468)cymbal.back=true;
    }else{
      if(!boss||boss.hp<=0)return false;
      cymbal.x+=clamp(boss.x-cymbal.x,-cymbalSpeed*dt,cymbalSpeed*dt);
      cymbal.y+=clamp(boss.y-cymbal.y,-60*dt,60*dt);
      if(Math.abs(boss.x-cymbal.x)<10)return false;
    }
    cymbal.spin+=dt;
    const swept=h.x>=Math.min(start,cymbal.x)-10&&h.x<=Math.max(start,cymbal.x)+10;
    if(swept&&Math.abs(h.y-cymbal.y)<9&&h.z<18&&!h.immune){
      effect(s,'hit',h.x,h.y-20);
      playSound('cymbalHit');
      hurtHero(s,Math.sign(cymbal.x-start)||1);
    }
    return true;
  },
  draw(g,cymbal){
    groundShadow(g,cymbal.x,cymbal.y,10);
    sprite(g,oneManBandThrows,4+(reducedMotion.matches?0:Math.floor(cymbal.spin*12)%4),0,32,32,
      Math.round(cymbal.x)-16,Math.round(cymbal.y)-36);
  }
};
function drawOneManBandDefeat(g,boss,time){
  const x=Math.round(boss.x),y=Math.round(boss.y);
  const motion=!reducedMotion.matches;
  // The keyboard lies where it fell, to the left of where he sat.
  if(!boss.instrumentOut&&time>2.1)g.drawImage(keyboard,x-43,y-keyboard.height+1);
  if(time<2.1){
    groundShadow(g,x,y,time<.7?30:50);
    g.save();
    g.translate(x,y);
    g.scale(boss.face,1);
    if(time<.7&&motion)g.translate(0,-Math.round(Math.sin(Math.PI*time/.7)*10));
    drawBossCell(g,oneManBandMoves,time<.7?7:8);
    g.restore();
    return;
  }
  // He scarpers off to the right, leaving the keyboard behind.
  const runX=x+(560-x)*clamp((time-2.1)/1.5,0,1);
  if(runX>540)return;
  const bounce=motion?Math.round(Math.abs(Math.sin(time*16))*3):0;
  groundShadow(g,runX,y,26);
  sprite(g,oneManBandRun,0,0,bossCell,bossCell,Math.round(runX)-bossCell/2,y-bossFeet-bounce);
}

Object.assign(bosses,{
  bouncyCastle:{name:'The Bouncy Castle',hp:10,tell:.66,recover:1.5,bounce:.82,defeat:3.2,
    range:150,speed:58,anyLane:true,tellSound:'castleSquash',
    defeatSound:'castlePop',
    defeatCues:[[.42,'castleRaspberry'],[2.35,'castleSigh'],[2.75,'cheer']],
    instrument:'snare',
    whileTelling(s,z){
      z.tellTime=z.tellTime||this.tell;
    },
    attack(s,z){
      const h=s.hero;
      z.phase='bounce';
      z.time=this.bounce;
      z.launchX=z.x;
      z.launchY=z.y;
      z.landingX=clamp(h.x,40,440);
      z.landingY=h.y;
      z.face=h.x<z.x?-1:1;
      z.tellTime=0;
      playSound('castleBoing');
    },
    updateAttack(s,z){
      if(z.phase!=='bounce')return false;
      const progress=1-z.time/this.bounce;
      z.x=z.launchX+(z.landingX-z.launchX)*progress;
      z.y=z.launchY+(z.landingY-z.launchY)*progress;
      if(z.time)return true;
      const h=s.hero;
      effect(s,'stomp',z.x,z.y);
      playSound('castleLand');
      const underneath=((h.x-z.x)/34)**2+((h.y-z.y)/15)**2<1;
      if(underneath&&h.z<16)hurtHero(s,h.x<z.x?-1:1);
      z.landedAt=clock;
      if(z.hp<=this.hp/2&&!z.again){
        // A second, quicker bounce straight after the first.
        z.again=true;
        z.phase='tell';
        z.time=z.tellTime=.4;
        playSound('castleSquash');
      }else{
        z.again=false;
        z.phase='recover';
        z.time=this.recover;
      }
      return true;
    },
    airborne:boss=>boss.phase==='bounce',
    lift(boss){
      if(boss.phase!=='bounce')return 0;
      const progress=1-boss.time/this.bounce;
      return castleBounceHeight*Math.sin(Math.PI*progress);
    },
    drawPose(g,boss,motion){
      let cell=0;
      if(boss.phase==='tell')cell=1;
      else if(boss.phase==='bounce'){
        const progress=1-boss.time/this.bounce;
        cell=progress<.14||progress>.9?2:3;
      }else if(boss.phase==='recover'){
        if(boss.stun>0)cell=5;
        else if(clock-boss.landedAt<.28)cell=4;
      }
      // A slow, rubbery wobble while it waits.
      if(motion&&cell===0)g.scale(1+Math.sin(clock*7)*.025,1-Math.sin(clock*7)*.025);
      drawBossCell(g,bouncyCastleMoves,cell);
    },
    drawDefeat:(g,boss,time)=>drawCastleDefeat(g,boss,time),
    drawMarker(g,boss,hero){
      if(boss.phase==='tell'||boss.phase==='bounce')drawCastleShadow(g,boss,hero);
    }
  },
  magician:{name:'The Magician',hint:'Hit him while he takes a bow.',hp:12,tell:.7,recover:2,defeat:3.3,
    range:400,speed:40,tellSound:'cardFan',
    defeatSound:'magicianOops',
    defeatCues:[[1.5,'magicPoof'],[1.9,'magicAppear'],[2.85,'cheer']],
    instrument:'guitar',dropSound:'guitarTwang',
    whileTelling(s,z,dt){
      // He follows your lane early in the fan, then commits.
      const h=s.hero;
      z.face=z.x<h.x?1:-1;
      if(z.time>this.tell*.5)z.y+=clamp(h.y-z.y,-70*dt,70*dt);
    },
    attack(s,z){
      z.phase='throw';
      z.time=.3;
      z.attackCount++;
      const lanes=z.hp<=this.hp/2?[-18,0,18]:[0];
      for(const offset of lanes){
        s.projectiles.push({kind:'card',x:z.x+z.face*22,y:clamp(z.y+offset,190,252),face:z.face,spin:0});
      }
      playSound('cardThrow');
    },
    updateAttack(s,z){
      if(z.phase==='throw'){
        if(z.time||z.attackCount%2===0)return false;
        // A second hand straight after the first.
        z.phase='tell';
        z.time=.45;
        playSound('cardFan');
        return true;
      }
      if(z.phase==='recover'&&!z.time){
        z.phase='vanish';
        z.time=magicianVanish;
        z.swapped=false;
        playSound('magicPoof');
        return true;
      }
      if(z.phase!=='vanish')return false;
      if(!z.swapped&&z.time<=.4){
        z.swapped=true;
        magicianSwap(s,z);
        playSound('magicAppear');
      }
      if(!z.time)z.phase='approach';
      return true;
    },
    drawPose(g,boss,motion){
      let cell=0;
      if(boss.phase==='tell')cell=1;
      else if(boss.phase==='throw')cell=2;
      else if(boss.phase==='recover')cell=boss.stun>0?7:3;
      else if(boss.phase==='vanish'){
        const elapsed=magicianVanish-boss.time;
        cell=elapsed<.35?4:elapsed<.6?5:6;
      }
      // He floats a little while he lines up.
      if(motion&&cell===0)g.translate(0,Math.round(Math.sin(clock*4)*1.5));
      drawBossCell(g,magicianMoves,cell);
    },
    drawDefeat:(g,boss,time)=>drawMagicianDefeat(g,boss,time)
  },
  rugbier:{name:'The Rugbier',hint:'Get out of his lane, then hit him while he’s dazed.',hp:12,tell:.75,recover:1.7,defeat:4.4,
    range:330,speed:50,tellSound:'scrumGrunt',
    defeatSound:'rugbierOof',
    defeatCues:[[.35,'rugbierThud'],[1.2,'micRoll'],[2.1,'teammates'],[3.9,'cheer']],
    instrument:'microphone',
    leavesInstrument:boss=>({x:boss.x-boss.face*28,y:boss.y}),
    whileTelling(s,z){
      z.face=z.x<s.hero.x?1:-1;
    },
    attack(s,z){
      z.phase='charge';
      z.time=2;
      z.chargeFrom=z.x;
      playSound('rugbierCharge');
    },
    updateAttack(s,z,dt){
      if(z.phase==='charge'){
        const h=s.hero;
        const start=z.x;
        z.x=clamp(z.x+z.face*rugbierChargeSpeed*dt,30,450);
        z.stride+=dt;
        const swept=h.x>=Math.min(start,z.x)-20&&h.x<=Math.max(start,z.x)+20;
        if(swept&&Math.abs(h.y-z.y)<12&&h.z<22&&!h.immune)hurtHero(s,z.face);
        if(z.x===30||z.x===450||Math.abs(z.x-z.chargeFrom)>340||!z.time){
          z.phase='skid';
          z.time=rugbierSkid;
          playSound('rugbierSkid');
        }
        return true;
      }
      if(z.phase==='skid'){
        if(z.time)return true;
        if(z.hp<=this.hp/2&&!z.again){
          // Straight back the other way.
          z.again=true;
          z.face=-z.face;
          z.phase='tell';
          z.time=.45;
          playSound('scrumGrunt');
          return true;
        }
        z.again=false;
        z.phase='recover';
        z.time=this.recover;
        return true;
      }
      return false;
    },
    drawPose(g,boss,motion){
      let cell=0;
      if(boss.phase==='tell')cell=1;
      else if(boss.phase==='charge')cell=2+(motion?Math.floor(boss.stride*9)%2:0);
      else if(boss.phase==='skid')cell=4;
      else if(boss.phase==='recover')cell=boss.stun>0?6:5;
      drawBossCell(g,rugbierMoves,cell);
    },
    drawDefeat:(g,boss,time)=>drawRugbierDefeat(g,boss,time)
  },
  oneManBand:{name:'The One-Man Band',hint:'Hit him after he throws. His cymbal comes back!',hp:16,tell:.65,recover:1.45,defeat:3.8,
    range:170,speed:52,anyLane:true,tellSound:'bassDrumThump',
    defeatSound:'oneManBandCrash',
    defeatCues:[[.7,'oneManBandThud'],[2.1,'oneManBandScarper'],[3.4,'cheer']],
    instrument:'keyboard',
    leavesInstrument:boss=>({x:boss.x-43+keyboard.width/2,y:boss.y}),
    whileTelling(s,z){
      if(!z.toldSound){
        z.toldSound=true;
        playSound(z.attackCount%2?'cymbalReady':'drumstickReady');
      }
      z.face=z.x<s.hero.x?1:-1;
    },
    attack(s,z){
      const h=s.hero;
      z.toldSound=false;
      z.phase=z.attackCount%2?'cymbal':'sticks';
      z.time=.35;
      if(z.phase==='sticks'){
        const targets=z.hp<=this.hp/2?[[h.x-22,h.y],[h.x+22,h.y]]:[[h.x,h.y]];
        for(const [x,y] of targets){
          s.projectiles.push({kind:'drumstick',fromX:z.x+z.face*14,fromY:z.y-56,
            toX:clamp(x,20,460),toY:clamp(y,190,252),time:0});
        }
        playSound('drumstickThrow');
      }else{
        s.projectiles.push({kind:'cymbal',x:z.x+z.face*20,y:z.y,face:z.face,out:0,spin:0,back:false});
        playSound('cymbalThrow');
      }
      z.attackCount++;
    },
    drawPose(g,boss,motion){
      let cell=motion&&boss.phase==='approach'?Math.floor(boss.stride*5)%2:0;
      const cymbal=boss.attackCount%2===1;
      if(boss.phase==='tell')cell=cymbal?4:2;
      else if(boss.phase==='sticks')cell=3;
      else if(boss.phase==='cymbal')cell=5;
      else if(boss.phase==='recover'&&boss.stun>0)cell=6;
      drawBossCell(g,oneManBandMoves,cell);
    },
    drawDefeat:(g,boss,time)=>drawOneManBandDefeat(g,boss,time)
  }
});

// After a boss goes down, its instrument pops out for the hero to pick up. The
// section stays open until they do.
function dropInstrument(s){
  const boss=s.enemies.find(enemy=>enemy.boss&&bosses[enemy.boss].instrument);
  if(!boss||boss.dropped)return false;
  boss.dropped=true;
  const design=bosses[boss.boss];
  const kind=design.instrument;
  const spot=design.leavesInstrument?.(boss);
  if(spot){
    // This boss has already left it lying on the ground.
    s.gifts.push({kind,points:250,x:spot.x,y:spot.y,height:0,fromX:spot.x,fromY:spot.y,drop:0});
  }else{
    const side=boss.x>240?-1:1;
    s.gifts.push({kind,points:250,x:clamp(boss.x+side*52,40,440),y:clamp(boss.y+6,197,246),height:0,
      fromX:boss.x,fromY:boss.y-18,drop:rewardDropTime});
  }
  boss.instrumentOut=true;
  s.bonus={kind:'instrument',item:s.gifts[s.gifts.length-1]};
  if(!spot)playSound(design.dropSound??'castleBoing');
  status.textContent='The '+rewards[kind].name.toLowerCase()+'! Pick it up.';
  return true;
}
function updateInstrument(s){
  if(s.bonus?.kind==='instrument'&&s.bonus.item.taken)s.bonus=null;
}
