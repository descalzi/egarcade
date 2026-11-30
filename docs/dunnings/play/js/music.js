// The Dunnings Music Festival: sound effects and the stage music. The finale
// bands have their own tracks in bands.js.
Object.assign(soundCues,{
  post(n){n(0,.13,520,.17,'triangle',448);n(0,.06,1270,.08,'sine',1000);},
  // The first notes of an ice cream van's chime.
  iceCream(n){[79,84,83,81,79,76].forEach((m,i)=>{n(i*.09,i===5?.3:.11,hz(m),.15,'sine');n(i*.09,.06,hz(m+12),.05,'triangle');});},
  growl(n,r){n(0,.20,92,.075,'sawtooth',56);r(.01,.21,300,.13,160);},
  // Deckchairs creak open, then clap shut.
  deckchairOpen(n,r){n(0,.2,190,.08,'triangle',330);r(.02,.18,1250,.12,2300);},
  deckchairSnap(n,r){r(0,.07,2100,.42,700,.002);n(0,.09,300,.22,'triangle',120);r(.05,.09,900,.2,380,.003);},
  deckchairBreak(n,r){
    r(0,.09,2400,.38,800,.002);
    n(.01,.14,210,.2,'triangle',80);
    r(.09,.08,1500,.25,600,.003);
    r(.16,.12,700,.2,260,.004);
  },
  // The Bouncy Castle: a rubbery squeeze, a boing up and a thump down.
  castleSquash(n,r){n(0,.24,150,.18,'sine',95);r(.02,.2,520,.12,260);},
  castleBoing(n){n(0,.32,120,.32,'sine',430);n(.01,.28,240,.08,'triangle',860);},
  castleLand(n,r){
    n(0,.36,96,.72,'sine',38);
    n(0,.15,160,.26,'triangle',66);
    r(0,.1,820,.34,300,.003);
    r(.03,.24,240,.28,90,.012);
  },
  // A puncture, then a long raspberry as the air rushes out.
  castlePop(n,r){r(0,.06,3600,.45,1800,.001);n(0,.08,900,.18,'square',420);},
  castleRaspberry(n,r,v){
    v(0,.75,92,70,520,260,.32);
    v(.05,.7,96,64,860,330,.14);
    r(0,1.2,2600,.2,600,.05);
  },
  castleSigh(n,r,v){v(0,.5,70,44,380,180,.22);r(0,.6,700,.12,200,.06);},
  snareFound(n,r){
    for(const [i,at] of [0,.07,.14,.21,.25,.29].entries()){
      r(at,.09,1800,.32-i*.02,900,.002);
      n(at,.05,200,.08,'triangle',150);
    }
    r(.4,.22,1500,.4,800,.002);
  },
  // The crowd cheers when a boss goes down.
  cheer(n,r){
    for(let i=0;i<6;i++)r(i*.04,.9-i*.08,900+i*230,.1,1300+i*160,.08);
    for(const [i,pitch] of [64,67,71,76].entries())n(.12+i*.05,.4,hz(pitch),.04,'triangle');
  }
});

// The summer theme: a bright, strummed tune in G with no snare drum, because the
// snare has been stolen. The fight arrangement adds kick, shaker and toms.
const summerChords=[[43,59,62,67],[38,57,62,66],[40,59,64,67],[36,55,60,64]];
const summerMelody=[
  71,0,74,0,76,74,71,0, 69,0,71,0,74,0,69,0,
  67,0,71,0,74,76,79,0, 76,0,74,72,71,0,0,0,
  71,0,74,0,76,74,71,74, 78,0,76,74,73,0,69,0,
  72,0,71,0,69,0,71,72, 74,0,71,0,67,0,0,0
];
const summerBridge=[
  76,0,0,74,76,0,79,0, 78,0,76,0,74,0,0,0,
  72,0,0,71,72,0,76,0, 74,0,72,0,71,0,0,0,
  76,0,0,74,76,0,79,0, 81,0,79,0,78,0,76,0,
  74,0,72,0,71,0,69,0, 67,0,0,0,0,0,0,0
];
const summerBridgeChords=[[36,55,60,64],[43,59,62,67],[45,57,60,64],[38,57,62,66],
  [36,55,60,64],[40,59,64,67],[38,57,62,66],[43,59,62,67]];
function strum(at,chord,level,cutoff=2600){
  // An acoustic strum: the notes fall in quickly from low to high.
  chord.slice(1).forEach((pitch,i)=>{
    synth(musicBus,at+i*.012,.32,hz(pitch),level,'sawtooth',cutoff,500,i%2?-5:5,.003);
    tone(musicBus,at+i*.012,.2,hz(pitch+12),level*.35,'triangle');
  });
}
function playSummer(step,at,note,fight){
  // A A B, 128 eighth notes.
  const form=step%128,bridge=form>=64,index=bridge?form-64:form%64;
  const chord=bridge?summerBridgeChords[Math.floor(index/8)]:summerChords[Math.floor(index/16)%4];
  const lead=(bridge?summerBridge:summerMelody)[index];
  if(lead){
    note(.22,hz(lead),fight?.11:.13,'triangle');
    note(.18,hz(lead+12),.03,'square',undefined,.004);
  }
  const beat=index%8;
  // Strummed on 1, the and of 2, and 4: down, up-down.
  if(beat===0||beat===3||beat===6)strum(at,chord,beat?.022:.03);
  if(beat===0||beat===4){
    synth(musicBus,at,.3,hz(chord[0]+(beat?7:0)),.14,'sawtooth',560,200,0,.006);
    note(.32,hz(chord[0]+(beat?7:0)),.12,'triangle');
  }
  if(beat%2===1)rustle(musicBus,at,.05,6200,fight?.06:.035,5200,.004);
  if(fight){
    if(beat===0||beat===4)kickDrum(musicBus,at,.34);
    if(beat===6)tone(musicBus,at,.2,150,.16,'sine',95);
    if(beat===7&&index%32===31)tone(musicBus,at,.2,190,.14,'sine',120);
    if(beat%2===0)rustle(musicBus,at,.07,5200,.07,4200,.01);
  }
}

// The Bouncy Castle's fight theme: rubbery octave-leaping bass and a cheeky lead.
const castleRiff=[0,12,0,12,7,0,10,12, 0,12,0,12,7,5,3,2];
const castleLead=[
  72,0,76,79,0,76,72,0, 74,0,77,81,0,77,74,0,
  76,0,79,84,0,79,76,74, 72,0,70,0,67,0,0,0
];
Object.assign(musicTracks,{
  summer:{bpm:100,group:'summer',play:(step,at,note)=>playSummer(step,at,note,false)},
  summerFight:{bpm:100,group:'summer',play:(step,at,note)=>playSummer(step,at,note,true)},
  bouncyCastleFight:{bpm:148,gain:.7,play(step,at,note){
    const beat=step%16;
    const root=[48,48,53,55][Math.floor(step/16)%4];
    const pitch=root-12+castleRiff[beat];
    // Each bass note bends up a little, like a boing.
    synth(musicBus,at,.13,hz(pitch),.24,'square',900,300,0,.004,hz(pitch)*1.06);
    note(.12,hz(pitch),.12,'sine');
    const lead=castleLead[step%32];
    if(lead&&step%64<32){
      note(.11,hz(lead),.12,'square');
      note(.13,hz(lead+12),.04,'triangle');
    }else if(step%64>=32&&beat%4===2){
      for(const interval of [16,19,24])note(.09,hz(root+interval),.05,'square');
    }
    if(beat%4===0)kickDrum(musicBus,at,.55);
    if(beat%4===2)tone(musicBus,at,.16,260,.14,'sine',140);
    hiHat(musicBus,at,.03,beat%2?.1:.05);
    if(beat===14)tone(musicBus,at,.24,120,.16,'sine',480);
  }}
});

// Which track plays now; undefined is silence.
function chooseDunningsMusic(state){
  if(state?.phase==='finale'||state?.phase==='complete')return bands[headliner].track;
  if(state?.victoryPause>0)return undefined;
  const boss=state?.phase==='fight'?state.enemies.find(enemy=>enemy.boss):undefined;
  if(boss&&!state.cleared)return boss.hp>0?boss.boss+'Fight':undefined;
  if(state?.phase==='fight'&&!state.cleared&&missionBubble.hidden&&
    state.enemies.some(enemy=>enemy.hp>0&&enemy.rise!==-1))return 'summerFight';
  if(state?.phase==='fight'||!characterSelect.hidden)return 'summer';
  return undefined;
}
