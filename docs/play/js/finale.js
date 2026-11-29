// The Big Reveal: the finale outside the Treetop Frog. Fit the spare fuse, flip
// the switch, count down with the crowd and watch the windows open.
const revealPerformers=loadImage(assetUrl('../art/reveal-performers.webp'));
const revealCurtainTime=2.6;
const fuseBox={x:420,y:116,approach:365,standX:400,standY:190,
  socketX:439,socketY:137,leverX:441,leverY:155};
const fuseActionTiming={
  fuse:{reach:.28,contact:.59,release:.77,end:1.02},
  switch:{reach:.24,contact:.51,release:.63,end:.87}
};
const fuseLeverTravel=7;
function useStoryAction(){
  if(storyAction.hidden)return;
  unlockSound();
  clearInput();
  const h=state.hero;
  const duration=clamp(Math.hypot(h.x-fuseBox.standX,h.y-fuseBox.standY,h.z)/115,.06,.72);
  state.fuseAction={x:h.x,y:h.y,z:h.z,duration,time:0};
  h.swing=h.hurt=h.immune=h.landing=h.vz=0;
  h.pickup=null;
  h.airborne=false;
  status.textContent=state.phase==='fuse'?'Fitting the spare fuse…':'Flipping the switch…';
  syncStoryControls();
  focusEncounter();
}
function updateFuseAction(s,dt){
  const action=s.fuseAction;
  const previous=action.time-action.duration;
  action.time+=dt;
  const elapsed=action.time-action.duration;
  const h=s.hero;
  const step=clamp(action.time/action.duration,0,1);
  h.x=action.x+(fuseBox.standX-action.x)*step;
  h.y=action.y+(fuseBox.standY-action.y)*step;
  h.z=action.z*(1-step);
  h.face=step<1&&action.x>fuseBox.standX?-1:1;
  h.pose=step<1?'walk':'idle';
  h.stride=action.time;
  const timing=fuseActionTiming[s.phase];
  if(previous<timing.contact&&elapsed>=timing.contact)playSound('switch');
  if(elapsed<timing.end)return;
  s.fuseAction=null;
  clearInput();
  if(s.phase==='fuse'){
    s.phase='switch';
    status.textContent='Fuse fitted. Flip the switch when you’re ready.';
  }else{
    s.phase='countdown';
    s.time=0;
    status.textContent='The crowd starts counting down.';
  }
  syncStoryControls();
}
function updateShow(s,dt){
  s.time+=dt;
  if(s.phase==='countdown'){
    const count=Math.ceil(3-s.time);
    if(count>0){
      const announcement=String(count)+'…';
      if(status.textContent!==announcement)status.textContent=announcement;
      return;
    }
    s.phase='reveal';
    s.time=0;
    status.textContent='The stage lights are on. The Big Reveal is saved!';
    return;
  }
  if(s.phase==='reveal'&&s.time>=11)finishStory(s,'The Big Reveal is back on.');
}
function fuseActionTime(s){
  return s.fuseAction?s.fuseAction.time-s.fuseAction.duration:-1;
}
function fuseLeverLift(elapsed){
  const timing=fuseActionTiming.switch;
  return Math.round(fuseLeverTravel*clamp((elapsed-timing.reach)/(timing.contact-timing.reach),0,1));
}
function drawCeramicFuse(g,x,y){
  box(g,x-9,y-3,18,7,'#26222b');
  box(g,x-8,y-2,16,5,'#c9dbd0');
  box(g,x-7,y-2,3,5,'#cb9954');
  box(g,x+5,y-2,3,5,'#cb9954');
  box(g,x-8,y-2,16,1,'#fff0bd');
  box(g,x-3,y-1,7,2,'#f0f2d6');
  box(g,x-1,y-1,2,3,'#b6574c');
}
function drawFuseBox(g,s,time){
  const {x,y,socketX,socketY,leverX,leverY}=fuseBox;
  const elapsed=fuseActionTime(s);
  const waitingForFuse=s.phase==='fuse'||s.phase==='fight';
  const fitted=!waitingForFuse||elapsed>=fuseActionTiming.fuse.contact;
  const showing=['countdown','reveal','complete'].includes(s.phase);
  const lift=showing?fuseLeverTravel:s.phase==='switch'?fuseLeverLift(elapsed):0;
  const powered=lift===fuseLeverTravel&&(showing||elapsed>=fuseActionTiming.switch.contact);
  // Conduit, cast-metal casing and the open, side-hinged door.
  box(g,x+21,y+47,7,13,'#242131');
  box(g,x+22,y+48,3,11,'#596172');
  box(g,x+19,y+47,11,5,'#444a5c');
  box(g,x+4,y+3,42,48,'#211e30');
  box(g,x,y,43,49,'#272937');
  box(g,x+1,y+1,41,46,'#626d7c');
  box(g,x+2,y+2,38,2,'#a6aeb5');
  box(g,x+5,y+5,34,38,'#363c49');
  box(g,x+7,y+13,26,15,'#1d202b');
  box(g,x+8,y+27,24,1,'#7d7e85');
  shape(g,[[x,y+3],[x-19,y+8],[x-19,y+48],[x,y+46]],'#252938');
  shape(g,[[x-1,y+5],[x-17,y+9],[x-17,y+46],[x-1,y+44]],'#5c677a');
  shape(g,[[x-3,y+9],[x-15,y+12],[x-15,y+43],[x-3,y+41]],'#444e60');
  box(g,x-17,y+10,1,35,'#8c98a5');
  box(g,x-2,y+8,4,5,'#9ba3a4');
  box(g,x-2,y+37,4,5,'#9ba3a4');
  box(g,x-15,y+33,2,4,'#bfc5be');
  shape(g,[[x-9,y+15],[x-15,y+26],[x-4,y+25]],'#e1b46a');
  shape(g,[[x-9,y+18],[x-12,y+22],[x-9,y+22],[x-11,y+25],[x-7,y+21],[x-9,y+21]],'#3e3037');
  for(const [u,v] of [[4,7],[37,7],[4,44],[37,44]]){
    box(g,x+u,y+v,2,2,'#b1b4af');
    box(g,x+u+1,y+v+1,1,1,'#323542');
  }
  // Brass clips, a ceramic cartridge and the two-position breaker.
  box(g,socketX-8,y+7,18,4,'#a28f70');
  for(const u of [0,4,8,13])box(g,socketX-6+u,y+8,u===8?3:2,2,'#5e574f');
  for(const offset of [-11,7]){
    box(g,socketX+offset,socketY-5,5,10,'#805236');
    box(g,socketX+offset+1,socketY-4,3,8,'#deaa60');
    box(g,socketX+offset+2,socketY-3,1,6,'#ffe0a0');
  }
  if(fitted)drawCeramicFuse(g,socketX,socketY);
  box(g,leverX-6,leverY-10,12,14,'#242532');
  box(g,leverX+7,leverY-8,3,2,'#78a58a');
  box(g,leverX+7,leverY,3,2,'#ba7b70');
  box(g,leverX-5,leverY-lift-2,10,5,'#a26046');
  box(g,leverX-4,leverY-lift-2,8,2,'#ffd392');
  box(g,x+32,y+17,5,5,'#252b35');
  const lamp=powered?'#95f3ae':fitted?'#ffd388':
    reducedMotion.matches||Math.floor(time*2)%2?'#be774e':'#ffd388';
  box(g,x+33,y+18,3,3,lamp);
  if(powered)box(g,x+34,y+18,1,1,'#e5ffd6');
}
function drawFuseAction(g,s,elapsed){
  const h=s.hero;
  const inserting=s.phase==='fuse';
  const timing=fuseActionTiming[s.phase];
  const reaching=clamp(elapsed/timing.reach,0,1);
  const returning=clamp((elapsed-timing.release)/(timing.end-timing.release),0,1);
  const reach=reaching*reaching*(3-2*reaching)*(1-returning*returning*(3-2*returning));
  const contact=clamp((elapsed-timing.reach)/(timing.contact-timing.reach),0,1);
  const targetX=inserting?fuseBox.socketX-13+4*contact:fuseBox.leverX;
  const targetY=inserting?fuseBox.socketY:fuseBox.leverY-fuseLeverLift(elapsed);
  const rust=h.look==='rust';
  const row=rust?0:1;
  const sleeve=rust?['#362330','#914930','#bd673b']:['#18303a','#275661','#39818a'];
  const shoulderX=10,shoulderY=-40;
  const handX=16+(targetX-h.x-16)*reach;
  const handY=-31+(targetY-h.y+31)*reach;
  const elbowX=shoulderX+(handX-shoulderX)*.53;
  const elbowY=shoulderY+(handY-shoulderY)*.53+5*(1-reach)+2;
  groundShadow(g,h.x,h.y,24);
  g.save();
  g.translate(Math.round(h.x),Math.round(h.y));

  // The punch frame supplies the planted stance. Replace its extended arm
  // with a shoulder, elbow and hand that follow the fuse and breaker.
  g.save();
  g.beginPath();
  g.rect(-30,-60,76,17);
  g.rect(-30,-43,rust?42:41,11);
  g.rect(-30,-32,76,32);
  g.clip();
  sprite(g,heroPoses,2,row,76,60,-30,-60);
  g.restore();
  const arm=[
    [shoulderX-1,shoulderY-4],[elbowX,elbowY-4],[handX-3,handY-3],
    [handX-2,handY+3],[elbowX,elbowY+4],[shoulderX-2,shoulderY+4]
  ];
  shape(g,arm,sleeve[0]);
  shape(g,[[shoulderX,shoulderY-3],[elbowX,elbowY-3],[handX-3,handY-2],
    [handX-3,handY+2],[elbowX,elbowY+2],[shoulderX,shoulderY+2]],sleeve[1]);
  shape(g,[[shoulderX+1,shoulderY-3],[elbowX,elbowY-3],[handX-4,handY-2],
    [elbowX,elbowY-1],[shoulderX+1,shoulderY-1]],sleeve[2]);
  box(g,handX-4,handY-3,2,6,rust?'#ebce9e':'#18303a');
  if(inserting&&elapsed<timing.contact)drawCeramicFuse(g,handX+9,handY);
  box(g,handX-2,handY-3,6,6,'#563339');
  box(g,handX-1,handY-2,5,4,'#eaa272');
  box(g,handX,handY-2,3,1,'#ffd5a0');
  g.restore();
}
function drawSpectator(g,person,x,y,size=1,flip=false){
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.scale(flip?-size:size,size);
  sprite(g,revealScenery,person%4,Math.floor(person/4),96,96,-48,-94);
  g.restore();
}
const revealAudience=[
  // Staggered rows leave the three shop windows and their dancers in view.
  [3,9,200,.67],[4,39,204,.74],[1,67,199,.71],[0,88,200,.72],
  [2,119,205,.78],[3,150,202,.72],[5,177,201,.74],[4,202,204,.75],
  [0,233,202,.72],[2,263,204,.74],[1,285,203,.79],[3,310,204,.73],
  [4,344,202,.74],[5,373,201,.78],[2,395,206,.75],[0,431,204,.72],
  [1,451,206,.76],[3,475,203,.72],
  [2,19,236,.84],[5,42,233,.85],[0,65,237,.88],[3,101,239,.96],
  [4,139,235,.89],[1,169,235,.99],[2,190,239,.93],[3,228,237,.9],
  [0,265,236,.92],[5,292,238,.97],[4,319,239,.96],[2,353,235,.9],
  [1,382,237,.93],[3,402,238,.92],[0,441,237,.87],[4,476,240,.86],
  [0,10,261,1.04],[4,47,264,1.11],[2,90,260,1.02],[5,119,262,1.06],
  [3,149,264,1.1],[4,191,263,1.04],[0,235,263,1.07],[1,269,259,1.13],
  [2,305,264,1.1],[3,346,260,1.04],[4,390,262,1.08],[5,421,261,1.17],
  [0,455,263,1.07],[2,488,265,1.03]
];
const revealDogs=[
  [77,249,.82,true,0],[254,249,.79,false,2],[416,249,.86,true,1],
  [66,268,1,false,1],[209,270,1.04,true,0],[365,269,.97,false,2]
];
const dogCoats=[
  ['#2d202b','#6e4136','#a36a4e','#e2a976'],
  ['#3e2e3b','#8b685c','#c5a18a','#f2d8b2'],
  ['#222535','#3a4050','#656477','#b9b3ab']
];
function drawRevealDog(g,x,y,size,flip,coat,wag){
  const [outline,shade,fur,light]=dogCoats[coat];
  groundShadow(g,x,y,Math.round(24*size));
  g.save();
  g.translate(x,y);
  g.scale(flip?-size:size,size);
  shape(g,[[-12,-11],[-19,-14-wag],[-20,-18-wag],[-17,-18-wag],[-15,-15-wag],
    [-9,-15],[-8,-11]],outline);
  shape(g,[[-12,-12],[-17,-15-wag],[-18,-17-wag],[-16,-15-wag],[-10,-14]],fur);
  shape(g,[[-13,-14],[-9,-17],[2,-17],[7,-20],[13,-20],[16,-16],[20,-15],
    [20,-11],[16,-9],[11,-9],[10,-1],[5,0],[4,-3],[5,-8],
    [-3,-8],[-7,-3],[-7,0],[-12,0],[-13,-4],[-12,-8],[-14,-10]],outline);
  shape(g,[[-12,-13],[-8,-16],[2,-16],[6,-14],[9,-18],[13,-18],[15,-15],
    [19,-14],[18,-11],[12,-11],[9,-8],[8,-2],[6,-2],[7,-9],
    [-3,-9],[-8,-7],[-10,-2],[-11,-2],[-11,-8],[-12,-10]],shade);
  shape(g,[[-11,-13],[-7,-15],[1,-15],[6,-13],[6,-11],[-2,-10],[-8,-11]],fur);
  shape(g,[[8,-16],[11,-18],[14,-17],[15,-14],[18,-13],[15,-12],[12,-12],
    [10,-10],[8,-10]],fur);
  shape(g,[[8,-17],[11,-16],[10,-11],[7,-12],[6,-15]],shade);
  box(g,13,-16,2,1,outline);
  box(g,18,-14,2,1,outline);
  box(g,12,-12,4,1,light);
  box(g,8,-11,3,2,coat===1?'#567f7d':'#b85758');
  box(g,10,-10,1,2,'#f0c372');
  box(g,6,-2,3,1,light);
  g.restore();
}
const revealSpectators=[
  ...revealAudience.map(([person,x,y,size],index)=>({person,x,y,size,flip:index%5===0})),
  ...revealDogs.map(([x,y,size,flip,coat])=>({coat,x,y,size,flip}))
].sort((a,b)=>a.y-b.y);
function drawRevealCrowd(g,time){
  const moving=!reducedMotion.matches;
  const beat=Math.floor(time*revealBpm/60*2);
  for(const [index,{person,coat,x,y,size,flip}] of revealSpectators.entries()){
    const rhythm=moving?Math.round(Math.sin((beat+index*.71)*Math.PI/2)*1.55):0;
    if(coat!==undefined){
      drawRevealDog(g,x,y,size,flip,coat,rhythm);
    }else{
      groundShadow(g,x,y,Math.round(15*size));
      drawSpectator(g,person,x,y+rhythm,size,flip);
    }
  }
}
function drawReveal(g,s){
  const moving=!reducedMotion.matches;
  const beat=moving?Math.floor(s.time*revealBpm/60*2):0;
  const routines=[[0,0,1,1,2,2,3,3],[0,3,0,2,3,0,1,2],[0,1,1,2,3,3,0,2]];
  const tones=['#70336a','#524979','#296079'];
  g.save();
  for(const [i,[left,right]] of displayBays.entries()){
    const width=right-left,centre=(left+right)/2;
    g.save();
    shape(g,[[left,79],[left+9,68],[right-9,68],[right,79],[right,155],[left,155]],tones[(i+Math.floor(beat/4))%tones.length]);
    g.beginPath();
    g.moveTo(left,79);g.lineTo(left+9,68);g.lineTo(right-9,68);g.lineTo(right,79);
    g.lineTo(right,155);g.lineTo(left,155);g.closePath();g.clip();
    const glow=g.createLinearGradient(0,70,0,156);
    glow.addColorStop(0,'#fbd8bb88');
    glow.addColorStop(1,'#fbd8bb18');
    shape(g,[[centre-8,70],[left+5,156],[right-5,156],[centre+8,70]],glow);
    box(g,left,154,width,2,'#e3a7a8');
    for(let p=0;p<6;p++){
      box(g,left+5+p*17,132+(p%2)*7,4,3,(beat+p)%2?'#ffdc94':'#f596be');
    }
    sprite(g,revealPerformers,routines[i][beat%8],i,96,96,centre-47,62,94,94);
    const open=clamp((s.time-i*.13)/revealCurtainTime,0,1);
    const curtain=Math.round(87*(1-open*open*(3-2*open)));
    if(curtain){
      const top=155-curtain;
      box(g,left,top,width,curtain,'#692942');
      for(let pleat=left+3;pleat<right;pleat+=9){
        box(g,pleat,top,3,curtain,'#491d39');
        box(g,pleat+3,top,2,curtain,'#8a3c59');
      }
      box(g,left,top,width,Math.min(3,curtain),'#b57872');
    }
    g.restore();
  }
  for(let i=0;i<29;i++){
    box(g,11+i*16,55+(i%5),3,3,['#ffe0a4','#f68aab','#8ee3c1'][i%3]);
  }
  drawRevealCrowd(g,s.time);
  g.restore();
}
function drawCountdown(g,s){
  g.save();
  g.textAlign='center';
  box(g,205,89,70,52,'#251a31');
  label(g,String(Math.max(1,Math.ceil(3-s.time))),240,127,34,'#ffeac3');
  g.restore();
}
// The countdown and the reveal replace the street fight.
function drawFinale(g,s){
  if(!['countdown','reveal','complete'].includes(s.phase))return false;
  drawFuseBox(g,s,clock);
  if(s.phase==='countdown'){
    drawHero(g,s.hero);
    drawRevealCrowd(g,s.time);
    drawStageOverlay(g,s);
    drawCountdown(g,s);
  }else drawReveal(g,s);
  hud(g,s.hero,s.score);
  if(paused&&s.phase!=='complete')drawPausedBox(g);
  return true;
}
