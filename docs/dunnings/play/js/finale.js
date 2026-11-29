// The Dunnings Music Festival: the headliner on stage in the pub garden. For now
// this plays at the end of stage 1, as a preview of the finale; the full finale
// comes with the One-Man Band.
const finaleCrowd=loadImage(assetUrl('../art/finale-crowd.webp'));
const finaleLength=14;
// Where the four players stand, drums at the back in the middle.
const bandSpots=[[240,182],[132,204],[348,204],[442,192]];
const crowdSpots=[[38,292,0,0],[152,298,1,2],[328,296,0,1],[446,292,1,3]];
function startFinale(s){
  if(!headliner)pickHeadliner();
  s.phase='finale';
  s.time=0;
  s.hero.x=-40;
  // Restart the band's track so the dancing lines up with its first beat.
  setMusicTrack(undefined);
  status.textContent='Tonight’s headliner is '+bands[headliner].name+'!';
  screen.setAttribute('aria-label','The Dunnings pub garden at dusk, with '+bands[headliner].name+' playing.');
  syncStoryControls();
}
function updateFinale(s,dt){
  s.time+=dt;
  if(s.time>=finaleLength)finishStory(s,'Stage 1 is clear and '+bands[headliner].name+' played the pub garden. More of the festival is on its way.');
}
function drawFinale(g,s){
  if(s.phase!=='finale'&&s.phase!=='complete')return false;
  const band=bands[headliner];
  g.drawImage(placeArt.pubGarden,0,0,480,270);
  // Dim the garden so the band stands out, with a warm glow from the stage lights.
  g.save();
  g.globalAlpha=.35;
  box(g,0,0,480,270,'#1b1230');
  g.globalAlpha=.18+(reducedMotion.matches?0:.06*Math.sin(s.time*band.bpm/60*Math.PI));
  const glow=g.createRadialGradient(240,150,10,240,150,230);
  glow.addColorStop(0,'#ffcf8a');
  glow.addColorStop(1,'#ffcf8a00');
  g.fillStyle=glow;
  g.fillRect(0,0,480,270);
  g.restore();
  const pose=reducedMotion.matches?0:bandPose(headliner,s.time);
  const players=bandSpots.map(([x,y],row)=>({x,y,row})).sort((a,b)=>a.y-b.y);
  for(const {x,y,row} of players){
    groundShadow(g,x,y,40);
    sprite(g,band.art,pose,row,96,96,x-48,y-94);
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
