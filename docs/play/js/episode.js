// The Big Reveal: the story. Three stages along the High Street, what happens in
// each section, the story panels, and the hooks the engine calls (see ENGINE.md).

// Each section is one screen of pavement. A wave lists enemies: [x, y, face, buried]
// for a shopper zombie, or the name of an enemy type or boss.
// layout places the gift, red crate, raised gold crate and mince pie.
const sections=[
  {stage:1,place:'Benchy Cafe',art:'cafe',hint:'Jump for the gold present or smash its crate.',
    waves:[[[346,228,-1,true]], [[-42,240,1],[522,221,-1]]]},
  {stage:1,place:'Emma & Lou Interiors',art:'interiors',hint:'Collect a present and take a mince pie if you need it.',
    scenery:[{kind:'postBox',x:198,y:216,halfWidth:18,halfDepth:10,height:96,hits:6,reward:750}],
    waves:[[[302,218,-1,true]]]},
  {stage:1,place:'Memorial Square',art:'square',hint:'Stay on the pavement and look for the Nutcracker beyond the memorial.',
    layout:{gift:[82,242],red:[271,233],raised:[355,198],pie:[168,203]},
    waves:[[[300,222,-1,true],[397,242,-1,true]],['nutcracker']]},
  {stage:2,place:'Tudor High Street',art:'tudor',hint:'Watch the doorways along the Tudor row.',
    waves:[[[282,214,-1,true],[385,246,-1,true]], [[-32,241,1],[508,213,-1]]]},
  {stage:2,place:'Georgian Row',art:'georgian',hint:'The carriage passage into the Dorset Oak is just ahead.',
    layout:{gift:[106,200],red:[215,242],raised:[314,204],pie:[410,236]},
    waves:[[[285,210,-1,true],[497,239,-1]]]},
  {stage:2,place:'The Dorset Oak',art:'pub',hint:'The Last-Minute Shopper is up ahead by the carriage passage.',
    waves:[[[280,225,-1],[380,241,-1],[480,207,-1]],['shopper']]},
  {stage:3,place:'Sackville College',art:'college',hint:'The Treetop Frog is just ahead. Clear a path to the lighting switch.',
    layout:{gift:[105,238],red:[261,197],raised:[357,241],pie:[181,205]},
    fairyBonus:true,
    waves:[[[287,221,-1,true],[426,242,-1,true]], [[-38,240,1],[516,227,-1]], ['gingerbread','gingerbread']]},
  {stage:3,place:'The Treetop Frog',art:'frog',hint:'The windows are still covered. Get past the Disco Diva to reach the switch.',
    waves:[[[280,220,-1],[402,239,-1]],['disco']]}
];

// Story panels, keyed by 'opening' (the briefing) and by boss. next is the status
// line once the panel closes; otherwise the stage is clear.
const storyPanelArt={
  opening:loadImage(assetUrl('../art/story-opening.webp')),
  nutcracker:loadImage(assetUrl('../art/story-nutcracker.webp')),
  shopper:loadImage(assetUrl('../art/story-shopper.webp')),
  disco:loadImage(assetUrl('../art/story-disco.webp'))
};
const storyPanels={
  opening:{description:'Lizzy and George hold up a spare fuse outside Benchy Cafe beneath dark Christmas lights.',
    line:'The Christmas lights are out! I got a spare fuse from Robin Day’s Hardware. Let’s reach the switch before the Big Reveal.'},
  nutcracker:{description:'A closed crimson toy box and a winding key rest beneath the memorial.',
    line:'Back in his box. If that power glitch woke him up, what else is out there?'},
  shopper:{description:'The seated Shopper hugs a rescued present among torn paper bags.',
    line:'He saved his present. The lighting board’s just past Sackville College.'},
  disco:{description:'The Diva’s turquoise boots poke out from under a mirror ball lodged in the pavement. The shop windows are still covered.',
    line:'There’s the lighting board. The fuse slot’s empty. I’ll fit our spare, then flip the switch.'}
};
for(const [key,panel] of Object.entries(storyPanels))panel.art=storyPanelArt[key];
storyPanels.disco.next='Fit the spare fuse.';

const episode={
  // Where Back and Escape on the character screen go.
  detailsPage:'../the-big-reveal/',
  // Shown behind the character select.
  selectBackground:background,
  // Wave entries given as positions are this enemy type.
  streetEnemy:'zombie',
  text:{
    title:'The Benchy Cafe and Book Nook at dusk.',
    playingAt:place=>'Playable pavement outside '+place+'.',
    moreEnemies:'More shoppers are coming. Watch both ends of the pavement.',
    streetClear:'Street clear. Head right when you’re ready.',
    stageClear:'Stage clear. Head right when you’re ready.'
  },
  chooseMusic:chooseBigRevealMusic,
  drawBackground:scene,
  drawCutscene:drawFinale,
  // The crowd waiting outside the Treetop Frog, and the fuse box.
  drawBackdrop(g,s){
    if(sections[s.section].art!=='frog')return;
    for(const [person,x,y] of [[3,9,176],[2,28,177],[1,49,177],[0,65,175],[4,380,176],[5,401,177],[3,454,177],[0,473,179]]){
      drawSpectator(g,person,x,y,.49);
    }
    drawRevealDog(g,56,183,.59,true,1,0);
    drawFuseBox(g,s,clock);
  },
  addDraws(g,s,draws){
    if(s.bonus)draws.push({y:s.bonus.y,draw:()=>drawFairy(g,s.bonus)});
  },
  drawHeroAction(g,s){
    const interactionTime=fuseActionTime(s);
    if(interactionTime<0)return false;
    drawFuseAction(g,s,interactionTime);
    return true;
  },
  // Runs before the fight each frame; true skips the rest of the frame.
  updateScripted(s,dt){
    if(s.phase==='countdown'||s.phase==='reveal'){
      updateShow(s,dt);
      return true;
    }
    if(s.fuseAction){
      updateFuseAction(s,dt);
      return true;
    }
    return false;
  },
  updateBonus(s,dt){
    if(s.bonus)updateFairy(s,dt);
  },
  onAirKick:(s,reach)=>kickFairy(s,reach),
  // The Sugar Plum Fairy flies over once Sackville College is clear.
  onWavesCleared(s,section){
    if(!section.fairyBonus)return false;
    const lane=clamp(s.hero.y,204,239);
    s.bonus={x:-25,y:lane,z:67,lane,face:1,age:0,pass:0,elapsed:0,
      phase:'patrol',trail:[],trailTimer:0};
    status.textContent=section.place;
    return true;
  },
  afterUpdate(s){
    if(s.phase==='fuse'||s.phase==='switch'){
      if(storyAction.hidden===(s.hero.x>=fuseBox.approach))syncStoryControls();
    }
  },
  // The context button by the fuse box.
  storyAction(s){
    const nearSwitch=s.hero.x>=fuseBox.approach;
    if(!nearSwitch||s.fuseAction||(s.phase!=='fuse'&&s.phase!=='switch'))return null;
    return s.phase==='fuse'?'Fit spare fuse':'Flip the switch';
  },
  useStoryAction,
  hidesControls:s=>!!s.fuseAction||s.phase==='countdown'||s.phase==='reveal'
};
