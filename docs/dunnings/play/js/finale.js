// The Dunnings Music Festival: the headliner on the pub garden stage. For now
// this plays after the last stage built so far, as a preview of the finale; the
// full finale comes with the One-Man Band.
const finaleCrowd=loadImage(assetUrl('../art/finale-crowd.webp'));
// The pub and its sign on the left, the stage on the right (boards x 175-470).
const finaleStage=loadImage(assetUrl('../art/dunnings-stage-finale.webp'));
const finaleLength=14;
// Where each player's feet go, one per row of the band sheet, drawn at 76 px so
// all four fit on the boards.
const bandSpots=[[221,187],[290,194],[359,199],[428,194]];
const playerSize=76;
const crowdSpots=[[38,292,0,0],[152,298,1,2],[300,296,0,1],[430,292,1,3]];
function startFinale(s){
  if(!headliner)pickHeadliner();
  s.phase='finale';
  s.time=0;
  s.hero.x=-40;
  // Restart the band's track so the dancing lines up with its first beat.
  setMusicTrack(undefined);
  status.textContent='Tonight’s headliner is '+bands[headliner].name+'!';
  screen.setAttribute('aria-label','The stage in the Dunnings pub garden at dusk, with '+bands[headliner].name+' playing.');
  syncStoryControls();
}
function updateFinale(s,dt){
  s.time+=dt;
  if(s.time>=finaleLength){
    const stage=sections[s.section].stage;
    finishStory(s,'Stage '+stage+' is clear and '+bands[headliner].name+' played the pub garden. More of the festival is on its way.');
  }
}
function drawFinale(g,s){
  if(s.phase!=='finale'&&s.phase!=='complete')return false;
  const band=bands[headliner];
  g.drawImage(finaleStage,0,0,480,270);
  // The stage lights pulse on the beat.
  if(!reducedMotion.matches){
    g.save();
    g.globalAlpha=.1+.08*Math.max(0,Math.cos(s.time*band.bpm/60*Math.PI*2));
    const glow=g.createRadialGradient(322,140,10,322,140,170);
    glow.addColorStop(0,'#ffcf8a');
    glow.addColorStop(1,'#ffcf8a00');
    g.fillStyle=glow;
    g.fillRect(150,40,330,190);
    g.restore();
  }
  const pose=reducedMotion.matches?0:bandPose(headliner,s.time);
  const players=bandSpots.map(([x,y],row)=>({x,y,row})).sort((a,b)=>a.y-b.y);
  for(const {x,y,row} of players){
    groundShadow(g,x,y,30);
    const scale=playerSize/96;
    sprite(g,band.art,pose,row,96,96,x-48*scale,y-94*scale,playerSize,playerSize);
  }
  for(const [x,y,row,offset] of crowdSpots){
    sprite(g,finaleCrowd,reducedMotion.matches?0:(pose+offset)%4,row,96,96,x-48,y-96);
  }
  g.save();
  g.textAlign='center';
  const title='Tonight: '+band.name;
  const fade=Math.min(1,s.time/.6);
  g.globalAlpha=fade;
  label(g,title.toUpperCase(),241,31,13,'#2a1830');
  label(g,title.toUpperCase(),240,30,13,'#ffe0a1');
  g.restore();
  if(paused)drawPausedBox(g);
  return true;
}
