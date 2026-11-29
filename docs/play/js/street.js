// The Big Reveal: East Grinstead High Street. Backgrounds, the pavement, the post
// box and the golden rewards hidden along the way.
const background=loadImage(assetUrl('../art/benchy-cafe.webp'));
// Seven street scenes of 400x225, one per row, drawn scaled to 480x270.
const extendedStreet=loadImage(assetUrl('../art/high-street.webp'));
const treetopFrogSign=loadImage(assetUrl('../art/treetop-frog-sign.webp'));
// Pavement strips of 400x72 for each scene, plus the lit pavement for the reveal (row 7).
const streetPaving=loadImage(assetUrl('../art/high-street-paving.webp'));
// Crate, present, gold present and mince pie (the health pickup), 32x32 each.
const props=loadImage(assetUrl('../art/props.png'));
const goldenPostHorn=loadImage(assetUrl('../art/golden-post-horn.png'));
const sixpenceSpins=loadImage(assetUrl('../art/golden-sixpence.webp'));
const sixpenceDropTime=.72;
const streetArt={interiors:0,square:1,tudor:2,georgian:3,pub:4,college:5,frog:6};
const displayBays=[[19,132],[141,246],[262,369]];
function scene(g,s){
  const art=sections[s.section].art;
  if(art==='cafe'){
    g.drawImage(background,0,0,480,270);
    return;
  }
  const row=streetArt[art];
  g.drawImage(extendedStreet,0,225*row,400,225,0,0,480,270);
  drawStreetPaving(g,row);
  if(art==='frog'&&(s.phase==='reveal'||s.phase==='complete')){
    g.save();
    g.globalAlpha=Math.min(1,s.time/.7);
    drawStreetPaving(g,7);
    g.restore();
  }
  if(art==='frog'){
    // The corrected fascia is a native-size tile aligned to the street atlas.
    const scale=480/400;
    g.drawImage(treetopFrogSign,84*scale,17*scale,
      treetopFrogSign.width*scale,treetopFrogSign.height*scale);
  }
}
function drawStreetPaving(g,row){
  // A short transition preserves the foot of the buildings and kerbs.
  const start=72*row;
  for(let y=0;y<6;y++){
    g.save();
    g.globalAlpha=(y+1)/7;
    g.drawImage(streetPaving,0,start+y,400,1,0,184+y,480,1);
    g.restore();
  }
  g.drawImage(streetPaving,0,start+6,400,66,0,190,480,80);
}
function drawPostBox(g){
  // Redraw the atlas silhouette at the correct depth when a fighter passes behind it.
  g.save();
  g.beginPath();
  g.moveTo(185,131);
  for(const [x,y] of [[184,127],[188,123],[195,120],[203,120],[212,126],[212,132],
    [209,134],[209,216],[206,218],[188,218],[186,215],[187,134]]){
    g.lineTo(x,y);
  }
  g.closePath();
  g.clip();
  g.drawImage(extendedStreet,0,0,400,225,0,0,480,270);
  g.restore();
}
function drawStreetReward(g,item){
  if(item.kind==='sixpence'){
    const t=1-item.drop/sixpenceDropTime;
    const x=item.fromX+(item.x-item.fromX)*Math.min(1,t/.73);
    const bounce=t<.73?0:5*Math.sin(Math.PI*(t-.73)/.27);
    const y=item.fromY+(item.y-12-item.fromY)*Math.min(1,(t/.73)**2)-
      (reducedMotion.matches?0:16*Math.sin(Math.PI*Math.min(1,t/.73))+bounce);
    if(t>=.55)groundShadow(g,x,item.y,11);
    const turn=reducedMotion.matches||t>=.85?0:Math.floor(t*28)%8;
    sprite(g,sixpenceSpins,turn,0,26,26,x-13,y-13);
    const glint=item.drop?0:Math.max(0,1-(clock%1.65)/.22);
    if(glint&&!reducedMotion.matches)drawFairySpark(g,x+7,y-7,glint);
    return;
  }
  const progress=1-item.drop/rewardDropTime;
  const x=item.fromX+(item.x-item.fromX)*progress;
  const y=item.fromY+(item.y-item.fromY)*progress;
  if(!item.drop)groundShadow(g,x,y,10);
  g.drawImage(goldenPostHorn,Math.round(x-goldenPostHorn.width/2),
    Math.round(y-goldenPostHorn.height-3));
}
function drawFairySpark(g,x,y,alpha){
  g.save();
  g.globalAlpha=alpha;
  box(g,x-2,y,5,1,'#f7bd71');
  box(g,x,y-2,1,5,'#e9feff');
  box(g,x,y,1,1,'#fff9c8');
  g.restore();
}

sceneryTypes.postBox={
  hitSound:'post',
  // The Golden Post Horn drops out beside the post box on the last kick.
  reward:(prop,side)=>({kind:'horn',points:prop.reward,x:prop.x+side*31,y:prop.y+16,height:0,
    fromX:prop.x,fromY:prop.y-54,drop:rewardDropTime}),
  draw:g=>drawPostBox(g)
};
Object.assign(rewards,{
  horn:{name:'Golden Post Horn',sound:'horn',draw:drawStreetReward},
  sixpence:{name:'Golden Sixpence',draw:drawStreetReward}
});
