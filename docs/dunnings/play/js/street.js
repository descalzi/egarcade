// The Dunnings Music Festival: the places along the way, and the pickups.
// Each background is a 480x270 scene with the walkable ground at the bottom.
const placeArt={
  westStreet:loadImage(assetUrl('../art/west-street.webp')),
  sunnysideCorner:loadImage(assetUrl('../art/sunnyside-corner.webp')),
  sunnyside:loadImage(assetUrl('../art/sunnyside-recreation-ground.webp')),
  letisGo:loadImage(assetUrl('../art/letisgo-street.webp')),
  eastCourt:loadImage(assetUrl('../art/east-court-approach.webp')),
  meridianHall:loadImage(assetUrl('../art/meridian-hall.webp')),
  sportsClub:loadImage(assetUrl('../art/sports-club-approach.webp')),
  rugbyClub:loadImage(assetUrl('../art/rugby-club.webp')),
  pubGate:loadImage(assetUrl('../art/dunnings-pub-gate.webp')),
  pubGarden:loadImage(assetUrl('../art/dunnings-pub-garden.webp'))
};
// Flight case, chips, a full pint and a burger (the health pickup), 32x32 each.
const props=loadImage(assetUrl('../art/festival-props.png'));
const iceCream=loadImage(assetUrl('../art/ice-cream-bonus.png'));

// Scenes painted in daylight can be warmed towards dusk, to match the evening
// story. Off: Martin kept the daytime scenes as painted.
let duskTint=0;
function drawDusk(g,amount){
  if(!amount)return;
  g.save();
  // Darken towards a purple sky and peach light...
  g.globalCompositeOperation='multiply';
  g.globalAlpha=amount;
  const sky=g.createLinearGradient(0,0,0,270);
  sky.addColorStop(0,'#8466b8');
  sky.addColorStop(.42,'#ee9a72');
  sky.addColorStop(1,'#d9a184');
  g.fillStyle=sky;
  g.fillRect(0,0,480,270);
  // ...then warm the highlights, strongest low on the horizon.
  g.globalCompositeOperation='soft-light';
  g.globalAlpha=amount*.8;
  const glow=g.createLinearGradient(0,0,0,270);
  glow.addColorStop(0,'#c56ad0');
  glow.addColorStop(.45,'#ff8a3c');
  glow.addColorStop(1,'#ffb070');
  g.fillStyle=glow;
  g.fillRect(0,0,480,270);
  g.restore();
}
function drawPlace(g,s){
  const art=sections[s.section].art;
  g.drawImage(placeArt[art],0,0,480,270);
  if(sections[s.section].daylight)drawDusk(g,duskTint);
}

// The post box outside the Sunnyside corner shop. Kick it enough and a 99 ice cream pops out.
// When someone walks behind it, the box is drawn again over them from the scene.
const postBoxOutline=[[185,198],[185,153],[188,150],[196,148],[204,150],[208,153],[208,198]];
function drawPostBox(g){
  g.save();
  g.beginPath();
  postBoxOutline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();
  g.clip();
  g.drawImage(placeArt.sunnysideCorner,0,0,480,270);
  g.restore();
}
function drawIceCream(g,item){
  const t=1-item.drop/rewardDropTime;
  const x=item.fromX+(item.x-item.fromX)*t;
  const hop=reducedMotion.matches?0:Math.sin(Math.PI*t)*22;
  const y=item.fromY+(item.y-item.fromY)*t-hop;
  if(t>.5)groundShadow(g,x,item.y,12);
  g.drawImage(iceCream,Math.round(x-20),Math.round(y-38));
}
sceneryTypes.postBox={
  hitSound:'post',
  reward:(prop,side)=>({kind:'iceCream',points:prop.reward,x:clamp(prop.x+side*30,30,450),y:prop.y+14,height:0,
    fromX:prop.x,fromY:prop.y-30,drop:rewardDropTime}),
  draw:g=>drawPostBox(g)
};
rewards.iceCream={name:'Ice cream',sound:'iceCream',draw:drawIceCream};
