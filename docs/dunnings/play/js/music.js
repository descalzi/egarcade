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
  // Bunting rustles as it coils, whips along the lane, and tangles in a knot.
  buntingRustle(n,r){r(0,.32,4200,.12,2600,.02);r(.12,.2,5200,.08,3800,.01);},
  buntingDash(n,r){r(0,.3,1800,.2,5200,.01);n(0,.12,520,.06,'triangle',900);},
  buntingTangle(n,r){r(0,.12,3000,.18,1400,.004);r(.1,.18,2200,.14,900,.006);n(.04,.2,330,.08,'triangle',180);},
  // Inflatable flamingos squeak, boing and pop.
  flamingoSqueak(n){n(0,.14,900,.1,'square',1300);n(.02,.1,1800,.04,'sine',2400);},
  flamingoBoing(n){n(0,.3,180,.22,'sine',620);n(0,.22,360,.06,'triangle',1100);},
  flamingoLand(n,r){n(0,.2,140,.3,'sine',70);r(0,.08,600,.18,240,.004);},
  flamingoPop(n,r,v){r(0,.06,3200,.4,1500,.001);v(.04,.5,180,90,700,300,.18);},
  // The Magician: a riffle of cards, a flick, a puff of smoke, a sparkle, a sad trombone.
  cardFan(n,r){for(let i=0;i<7;i++)r(i*.035,.03,5200,.12,4200,.002);},
  cardThrow(n,r){r(0,.12,6000,.16,2600,.004);n(0,.1,880,.05,'triangle',1400);},
  cardHit(n,r){r(0,.06,4000,.24,1800,.002);},
  magicPoof(n,r){r(0,.4,900,.3,260,.01);n(0,.3,300,.08,'sine',120);},
  magicAppear(n){[84,88,91,96].forEach((m,i)=>n(i*.05,.16,hz(m),.07,'sine'));},
  magicianOops(n,r,v){
    [[0,63],[.32,62],[.64,61]].forEach(([at,m])=>v(at,.3,hz(m-12),hz(m-12)*.97,600,500,.16));
    v(.96,.75,hz(48),hz(46),600,320,.18);
  },
  guitarTwang(n){[52,57,62,67,71,76].forEach((m,i)=>n(i*.018,.6,hz(m),.05,'sawtooth'));},
  guitarFound(n){
    [[0,[52,59,64,68,71,76]],[.22,[57,64,69,73,76]]].forEach(([at,chord])=>
      chord.forEach((m,i)=>{n(at+i*.014,.5,hz(m),.045,'sawtooth');n(at+i*.014,.4,hz(m+12),.02,'triangle');}));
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

// The Magician's fight theme: a sly, swinging show tune in E minor with
// pizzicato bass, a music-box lead and a "ta-da" at the end of each round.
const magicBass=[40,47,40,47, 45,52,45,52, 42,49,47,46, 40,47,47,35];
const magicLead=[
  76,0,75,76,0,79,0,76, 74,0,72,74,0,71,0,0,
  72,0,71,72,0,76,0,72, 71,0,69,68,0,69,71,0,
  76,0,75,76,0,79,0,83, 81,0,79,78,0,76,0,0,
  72,0,71,69,0,68,0,71, 76,0,0,0,0,0,0,0
];
Object.assign(musicTracks,{
  magicianFight:{bpm:136,gain:.8,play(step,at,note){
    const beat=step%8,form=step%64;
    if(step%2===0){
      const bass=magicBass[Math.floor(step/2)%16];
      note(.12,hz(bass),.16,'triangle');
      synth(musicBus,at,.1,hz(bass),.1,'square',700,200,0,.003);
    }
    if(beat===2||beat===6){
      const root=magicBass[Math.floor(step/2)%16]+12;
      for(const interval of [12,15,19])note(.07,hz(root+interval),.035,'square');
    }
    const lead=magicLead[form];
    if(lead){
      note(.2,hz(lead+12),.07,'sine');
      note(.14,hz(lead+24),.025,'sine');
    }
    if(form===56)for(const m of [64,67,71,76])note(.6,hz(m),.04,'sawtooth');
    if(beat===0)kickDrum(musicBus,at,.42);
    if(beat===4)rustle(musicBus,at,.09,1900,.12,1300,.003);
    if(beat%2===1)hiHat(musicBus,at,.03,.06);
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
