// The Dunnings Music Festival: the places along the way, and the pickups.
// Each background is a 480x270 scene with the walkable ground at the bottom.
const placeArt={
  westStreet:loadImage(assetUrl('../art/west-street.webp')),
  sunnyside:loadImage(assetUrl('../art/sunnyside-recreation-ground.webp')),
  pubGarden:loadImage(assetUrl('../art/dunnings-pub-garden.webp'))
};
// Flight case, chips, a full pint and a burger (the health pickup), 32x32 each.
const props=loadImage(assetUrl('../art/festival-props.png'));

// Scenes painted in daylight can be warmed towards dusk, to match the evening
// story. Off until Martin has tried both in play.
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
