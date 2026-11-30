// The Dunnings Music Festival: the bosses. Each one guards an instrument the
// One-Man Band stole. Their sheets face left, so each pose is mirrored to match
// the engine, where face -1 means facing left.
const bouncyCastleMoves=loadImage(assetUrl('../art/bouncy-castle-boss.png'));
// The final flat pose with the snare drum lifted off, and the snare on its own.
const bouncyCastleFlat=loadImage(assetUrl('../art/bouncy-castle-flat.png'));
const snareDrum=loadImage(assetUrl('../art/snare-drum.png'));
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
function drawSnareDrum(g,item){
  const t=1-item.drop/rewardDropTime;
  const x=item.fromX+(item.x-item.fromX)*t;
  const hop=reducedMotion.matches?0:Math.sin(Math.PI*t)*26;
  const y=item.fromY+(item.y-item.fromY)*t-hop;
  if(t>.5)groundShadow(g,x,item.y,18);
  g.drawImage(snareDrum,Math.round(x-snareDrum.width/2),Math.round(y-snareDrum.height));
  const glint=item.drop?0:Math.max(0,1-(clock%1.4)/.25);
  if(glint&&!reducedMotion.matches){
    g.save();
    g.globalAlpha=glint;
    box(g,x+5,y-14,5,1,'#fff6d0');
    box(g,x+7,y-16,1,5,'#fff6d0');
    g.restore();
  }
}
rewards.snare={name:'Snare drum',sound:'snareFound',draw:drawSnareDrum};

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
  }
});

// After a boss goes down, its instrument pops out for the hero to pick up. The
// section stays open until they do.
function dropInstrument(s){
  const boss=s.enemies.find(enemy=>enemy.boss&&bosses[enemy.boss].instrument);
  if(!boss||boss.dropped)return false;
  boss.dropped=true;
  const kind=bosses[boss.boss].instrument;
  const side=boss.x>240?-1:1;
  s.gifts.push({kind,points:250,x:clamp(boss.x+side*52,40,440),y:clamp(boss.y+6,197,246),height:0,
    fromX:boss.x,fromY:boss.y-18,drop:rewardDropTime});
  boss.instrumentOut=true;
  s.bonus={kind:'instrument',item:s.gifts[s.gifts.length-1]};
  playSound('castleBoing');
  status.textContent='The '+rewards[kind].name.toLowerCase()+'! Pick it up.';
  return true;
}
function updateInstrument(s){
  if(s.bonus?.kind==='instrument'&&s.bonus.item.taken)s.bonus=null;
}
