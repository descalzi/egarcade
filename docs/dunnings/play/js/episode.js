// The Dunnings Music Festival: the story. The places on the way to the pub garden,
// what happens in each, the story panels, and the hooks the engine calls (see
// ENGINE.md).
//
// Stage 1 so far: West Street, Sunnyside Corner, then the Bouncy Castle at Sunnyside
// Recreation Ground, which has the snare drum.

// Each section is one screen. A wave lists enemies: [x, y, face, buried] for a
// zombie reveller, or the name of an enemy type or boss. layout places the chips,
// the flight case, the raised flight case with more chips on it, and the burger.
// goldGift:false leaves the pint out of stage 1, which already has chips, flight
// cases and the post box ice cream.
// daylight marks scenes painted in the afternoon (see duskTint in street.js), and
// grass gives the revellers' holes torn turf at the edge.
const sections=[
  {stage:1,place:'West Street',art:'westStreet',goldGift:false,
    hint:'Jump for the chips or smash their flight case.',
    layout:{gift:[96,228],red:[150,243],raised:[214,205],pie:[300,210]},
    waves:[[[346,228,-1,true]], [[-42,240,1],[522,214,-1]], ['deckchair']]},
  {stage:1,place:'Sunnyside Corner',art:'sunnysideCorner',hint:'Grab the chips, and give that post box a good kick.',
    layout:{gift:[100,238],red:[320,246],raised:[392,206],pie:[262,214]},
    scenery:[{kind:'postBox',x:196,y:198,halfWidth:12,halfDepth:6,height:50,hits:6,reward:750}],
    waves:[[[300,226,-1,true],[420,244,-1,true]], ['deckchair',[-40,232,1]]]},
  {stage:1,place:'Sunnyside Recreation Ground',art:'sunnyside',daylight:true,grass:true,
    hint:'Something big and bouncy is waiting on the field.',
    layout:{gift:[82,240],red:[260,236],raised:[160,203],pie:[420,214]},
    waves:[[[300,222,-1,true],[397,242,-1,true]], ['deckchair','deckchair',[-40,226,1]], ['bouncyCastle']]}
];

// Story panels, keyed by 'opening' (the briefing) and by boss.
const storyPanelArt={
  opening:loadImage(assetUrl('../art/story-opening.webp')),
  bouncyCastle:loadImage(assetUrl('../art/story-snare.webp'))
};
const storyPanels={
  opening:{description:'Lizzy and George by the empty stage in the Dunnings pub garden, with instrument cases lying open.',
    // Tonight's headliner is picked here, once per play, but kept secret until the finale.
    get line(){
      pickHeadliner();
      return 'The One-Man Band stole the whole line-up’s gear, and tonight’s headliner is… a surprise! '+
        'Let’s get everything back before the first song.';
    }},
  bouncyCastle:{description:'Lizzy holds the red snare drum up high while George taps it, beside a flat, deflated bouncy castle.',
    line:'The snare drum’s back! The One-Man Band’s helpers still have the rest of the gear. Let’s keep going.'}
};
for(const [key,panel] of Object.entries(storyPanels))panel.art=storyPanelArt[key];

const lastSection=()=>state.section===sections.length-1;
const episode={
  // Where Back and Escape on the character screen go, until the episode has its
  // own details page.
  detailsPage:'../../',
  selectBackground:placeArt.pubGarden,
  streetEnemy:'reveller',
  text:{
    title:'West Street on a summer evening.',
    playingAt:place=>'Playable ground at '+place+'.',
    moreEnemies:'More revellers are coming. Watch both sides.',
    streetClear:'All clear. Head right when you’re ready.',
    stageClear:'Stage clear. Head right when you’re ready.'
  },
  chooseMusic:chooseDunningsMusic,
  drawBackground:drawPlace,
  drawCutscene:drawFinale,
  updateScripted(s,dt){
    if(s.phase==='finale'){
      updateFinale(s,dt);
      return true;
    }
    // The end of the stage 1 slice: walking on from the last screen goes to the pub.
    // This runs before the hero moves, so it catches them a few pixels before the
    // engine's own exit at x=458, which has no next screen to go to.
    if(lastSection()&&s.cleared&&s.phase==='fight'&&!s.victoryPause&&s.hero.x>=452){
      startFinale(s);
      return true;
    }
    return false;
  },
  updateBonus:s=>updateInstrument(s),
  // A beaten boss drops its instrument, and the stage waits until it's picked up.
  onWavesCleared:s=>dropInstrument(s),
  hidesControls:s=>s.phase==='finale'
};
