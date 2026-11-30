// Lizzy and George, the two heroes of every EG Arcade episode.
//
// Every sheet has one row per hero (Lizzy row 0, George row 1) except where noted.
//   hero-poses.png     4 cells of 76x60: idle, (unused), punch, air kick
//   hero-moves.png     4 cells of 76x60: walk 1, walk 2, walk 3, hurt
//   hero-jump.png      4 cells of 76x60: rise, hang, fall/land, ground kick
//   hero-kick-prep.png 1 cell of 76x60: ground kick wind-up
//   hero-pickup.png    2 cells of 76x70 in one row: Lizzy, George crouching for a pickup
//   hero-select.png    2 cells of 80x108 in one row: Lizzy, George portraits
// The feet sit on the bottom edge of each cell.
//
// An episode can dress them differently: data-outfit="summer" on this script's tag
// loads the same sheets from summer/ instead.
const heroOutfit=document.currentScript.dataset.outfit;
const heroSheet=file=>assetUrl(heroOutfit?heroOutfit+'/'+file:file);
const heroes={
  rust:{name:'Lizzy',row:0},
  teal:{name:'George',row:1}
};
const heroNames=Object.fromEntries(Object.entries(heroes).map(([look,hero])=>[look,hero.name]));
const heroPoses=loadImage(heroSheet('hero-poses.png'));
const heroMoves=loadImage(heroSheet('hero-moves.png'));
const heroJump=loadImage(heroSheet('hero-jump.png'));
const heroKickPrep=loadImage(heroSheet('hero-kick-prep.png'));
const heroPickup=loadImage(heroSheet('hero-pickup.png'));
const selectPoses=loadImage(heroSheet('hero-select.png'));
const walkCycle=[0,1,2,1];

// Draws a hero standing on the pavement, or on a crate `support` pixels high.
function drawHero(g,a,support=0){
  const groundY=a.y-support;
  g.save();
  g.globalAlpha=.55;
  g.fillStyle='#251d31';
  g.beginPath();
  g.ellipse(Math.round(a.x),Math.round(groundY),13,3,0,0,Math.PI*2);
  g.fill();
  g.restore();
  g.save();
  g.translate(Math.round(a.x),Math.round(a.y-(a.z||0)));
  g.scale(a.face,1);
  const row=heroes[a.look].row;
  if(a.hurt>0){
    sprite(g,heroMoves,3,row,76,60,-38,-60);
  }else if(pickupSquatActive(a)){
    sprite(g,heroPickup,row,0,76,70,-38,-70);
  }else if(a.swing>.035){
    if(a.attackPose==='punch')sprite(g,heroPoses,2,row,76,60,-30,-60);
    else drawKick(g,a,row);
  }else if(a.airborne||a.landing>0&&a.pose==='idle'){
    const frame=a.landing>0||a.vz<-140?2:a.vz>75?0:1;
    sprite(g,heroJump,frame,row,76,60,-38,-60);
  }else if(a.pose==='walk'){
    const frame=walkCycle[Math.floor(a.stride*11)%walkCycle.length];
    sprite(g,heroMoves,frame,row,76,60,-38,-60);
  }else{
    sprite(g,heroPoses,0,row,76,60,-38,-60);
  }
  g.restore();
}
function drawKick(g,a,row){
  const elapsed=kickDuration-a.swing;
  const extended=elapsed>=kickWindup&&elapsed<kickWindup+kickExtension;
  if(a.airborne){
    sprite(g,extended?heroPoses:heroJump,extended?3:1,row,76,60,extended?-27:-38,-60);
  }else{
    // Both poses align to the same planted foot.
    sprite(g,extended?heroJump:heroKickPrep,extended?3:0,row,76,60,-26,-60);
  }
}
