// The Dunnings Music Festival: the four headline bands. The One-Man Band stole the
// whole line-up's gear, so tonight's headliner is picked at random for each play.
// Each band plays its own original tune at a fixed tempo, and its four dance poses
// step one per beat, so the loop lands on the music.

// Voices the bands need, on the music bus.
function brass(bus,at,duration,pitch,level,bright=3000){
  // The filter opens as the note speaks, for a brassy blat.
  for(const detune of [-6,6])synth(bus,at,duration,pitch,level,'sawtooth',700,bright,detune,.025);
  tone(bus,at,duration*.8,pitch,level*.5,'triangle');
}
function accordion(bus,at,duration,pitch,level){
  // Two reeds tuned slightly apart beat against each other.
  for(const detune of [-11,11])synth(bus,at,duration,pitch,level,'square',2100,1700,detune,.02);
  synth(bus,at,duration,pitch/2,level*.45,'sawtooth',1200,900,0,.02);
}
function sax(bus,at,duration,pitch,level){
  synth(bus,at,duration,pitch*.985,level,'sawtooth',1700,1100,0,.03,pitch);
  synth(bus,at,duration,pitch,level*.5,'square',1300,900,4,.03);
}
function pluckedBass(bus,at,pitch,level){
  tone(bus,at,.42,pitch,level,'sine');
  synth(bus,at,.3,pitch,level*.5,'triangle',900,250,0,.004);
  rustle(bus,at,.03,260,level*.25,150,.002);
}
function piano(bus,at,pitches,level,duration=.7){
  for(const pitch of pitches){
    tone(bus,at,duration,hz(pitch),level,'triangle');
    tone(bus,at,duration*.5,hz(pitch+12),level*.3,'sine');
    synth(bus,at,.1,hz(pitch),level*.25,'square',3000,800,0,.002);
  }
}
function snareHit(bus,at,level){
  rustle(bus,at,.12,1500,level,900,.002);
  rustle(bus,at+.006,.16,2600,level*.6,1500,.002);
  tone(bus,at,.08,200,level*.45,'triangle',150);
}
function crash(bus,at,level){
  rustle(bus,at,1.3,7200,level,5200,.003);
  hiHat(bus,at,.9,level*.7);
}
function guitarChord(bus,at,duration,pitches,level,cutoff=2400){
  // Overdriven power chords: two saws a few cents apart on every note.
  for(const pitch of pitches){
    for(const detune of [-14,14])synth(bus,at,duration,hz(pitch),level,'sawtooth',cutoff,cutoff*.5,detune,.004);
    synth(bus,at,duration,hz(pitch),level*.6,'square',cutoff*.7,cutoff*.4,0,.004);
  }
}
// Plays a melody written in eighth notes on a grid of `perEighth` steps.
const eighthAt=(melody,step,perEighth=1)=>step%perEighth?0:melody[(step/perEighth)%melody.length];

// Disco: a different night from The Big Reveal's. Major key, a busy funk bass,
// chicken-scratch guitar, electric piano and a horn section on the hook.
const discoChords=[[50,62,66,69,73],[47,62,66,69,71],[52,62,64,67,71],[45,61,64,67,69]];
const discoBass={0:0,3:0,6:7,8:12,11:7,13:9,14:7};
const discoHorns=[
  78,0,81,0,0,78,0,76, 74,0,0,0,76,0,0,0,
  78,0,81,0,0,83,0,81, 78,0,0,0,0,0,0,0,
  81,0,83,0,0,85,0,86, 85,0,83,0,81,0,0,0,
  78,0,81,0,0,78,0,76, 74,0,73,0,74,0,0,0
];
function playDiscoBand(step,at){
  const beat=step%16,bar=Math.floor(step/16)%8,chord=discoChords[bar%4];
  const send=musicSend.input;
  if(beat%4===0)kickDrum(musicBus,at,.66);
  if(beat===4||beat===12){
    // Hand claps and a tambourine on two and four.
    for(const offset of [0,.009,.019])rustle(musicBus,at+offset,.025,1200,.36,1000,.001);
    rustle(musicBus,at+.025,.12,1100,.26,800,.002);
    rustle(musicBus,at,.16,9000,.16,7000,.002);
  }
  rustle(musicBus,at,.03,6800,beat%2?.08:.05,6000,.003);
  if(discoBass[beat]!==undefined){
    const pitch=hz(chord[0]-12+discoBass[beat]);
    synth(musicBus,at,.15,pitch,.3,'sawtooth',1000,260,0,.003);
    tone(musicBus,at,.15,pitch,.2,'sine');
  }
  if(beat%4===2){
    // Muted chicken-scratch guitar.
    rustle(musicBus,at,.03,2500,.14,1800,.001);
    for(const pitch of chord.slice(2))synth(musicBus,at,.05,hz(pitch+12),.03,'sawtooth',3200,1200,0,.002);
  }
  if(beat===0||beat===6)piano(send,at,chord.slice(1),.03,beat?.35:.6);
  const horn=eighthAt(discoHorns,(bar%4)*16+beat,2);
  if(horn&&bar<4||horn&&bar>=4&&beat<8){
    const lift=bar>=4?12:0;
    brass(send,at,.2,hz(horn+lift-12),.06);
    brass(send,at,.2,hz(horn+lift-16),.035);
  }
  if(bar>=4&&beat===8)for(const pitch of chord.slice(1))brass(send,at,.28,hz(pitch+12),.025,3600);
}

// Rock: power chords and a big singalong lead, with crashes every two bars.
const rockRoots=[40,36,38,40, 40,36,38,35];
const rockLead=[
  76,0,76,0,79,0,76,74, 72,0,0,0,71,72,74,0,
  74,0,74,0,78,0,74,72, 71,0,0,0,0,0,0,0,
  76,0,79,0,83,0,81,79, 79,0,0,76,74,0,72,0,
  74,0,0,72,71,0,69,0, 71,0,0,0,0,0,0,0
];
function playRockBand(step,at){
  const beat=step%8,bar=Math.floor(step/8)%8,root=rockRoots[bar];
  if(beat===0&&bar%2===0)crash(musicBus,at,.16);
  if(beat===0||beat===3||beat===4)kickDrum(musicBus,at,.7);
  if(beat===2||beat===6)snareHit(musicBus,at,.42);
  hiHat(musicBus,at,.05,beat%2?.08:.12);
  // Palm-muted eighths, opening up on the last beat of the bar.
  const open=beat===6;
  guitarChord(musicBus,at,open?.42:.13,[root,root+7,root+12],open?.03:.026,open?2600:1300);
  synth(musicBus,at,.14,hz(root-12),.24,'sawtooth',700,200,0,.004);
  const lead=rockLead[(bar*8+beat)%rockLead.length];
  if(lead){
    synth(musicBus,at,.24,hz(lead),.09,'square',3000,1800,0,.01);
    synth(musicBus,at,.26,hz(lead),.06,'sawtooth',2600,1600,9,.01);
  }
}

// Jazz: swung eighths on a triplet grid (three steps a beat), a walking double
// bass, ride cymbal and brushes, piano comping and a saxophone tune.
const jazzChords=[[53,57,60,64],[50,54,57,60],[55,58,62,65],[48,52,55,58]];
const jazzWalk=[[41,45,48,50],[38,42,45,49],[43,46,50,47],[36,40,43,40]];
const jazzSax=[
  72,0,69,72,76,0,74,0, 74,0,78,0,81,0,78,74,
  77,0,74,70,74,0,72,0, 76,0,72,0,70,69,67,0,
  69,72,76,79,81,0,79,0, 78,0,74,0,72,0,74,0,
  70,74,77,81,79,0,77,0, 76,0,0,0,72,0,0,0
];
function playJazzBand(step,at){
  const beat=step%12,bar=Math.floor(step/12)%8,chord=jazzChords[bar%4];
  const third=beat%3;
  // Ride: on every beat, plus the swung skip note before two and four.
  if(third===0||beat===5||beat===11){
    rustle(musicBus,at,.32,8200,third?.05:.08,6500,.002);
  }
  if(beat===3||beat===9){
    hiHat(musicBus,at,.04,.07);
    rustle(musicBus,at,.22,2800,.07,1500,.03);
  }
  if(third===0)pluckedBass(musicBus,at,hz(jazzWalk[bar%4][beat/3]-12),.3);
  if(beat===0&&bar%2===0)kickDrum(musicBus,at,.22);
  // Charleston comping: on one and on the swung and of two.
  if(beat===0||beat===5)piano(musicBus,at,chord.slice(1),.035,beat?.22:.4);
  if(third!==1){
    const eighth=Math.floor(beat/3)*2+(third?1:0);
    const lead=jazzSax[(bar*8+eighth)%jazzSax.length];
    if(lead)sax(musicBus,at,third?.2:.3,hz(lead-12),.1);
  }
}

// Oompah: a polka in B flat. Tuba on the beats, accordion and brass on the
// offbeats, a trumpet tune and a cymbal crash on every "pah".
const oompahBars=[
  {root:46,fifth:41,chord:[62,65,70]},{root:41,fifth:48,chord:[63,65,69]},
  {root:41,fifth:48,chord:[63,65,69]},{root:46,fifth:41,chord:[62,65,70]},
  {root:39,fifth:46,chord:[63,67,70]},{root:46,fifth:41,chord:[62,65,70]},
  {root:41,fifth:48,chord:[63,65,69]},{root:46,fifth:41,chord:[62,65,70]}
];
const oompahTrumpet=[
  70,0,74,0,77,0,74,0, 72,0,75,0,77,0,72,0,
  75,74,72,0,69,0,72,0, 74,0,70,0,70,0,0,0,
  75,0,79,0,82,0,79,0, 77,0,74,0,70,0,74,0,
  72,0,75,0,77,0,69,72, 70,0,0,0,70,0,0,0
];
function playOompahBand(step,at){
  const beat=step%8,bar=Math.floor(step/8)%8,harmony=oompahBars[bar];
  if(beat%4===0){
    // Oom.
    brass(musicBus,at,.26,hz((beat?harmony.fifth:harmony.root)-12),.11,900);
    tone(musicBus,at,.26,hz((beat?harmony.fifth:harmony.root)-12),.12,'sine');
    kickDrum(musicBus,at,.5);
  }
  if(beat%4===2){
    // Pah.
    for(const pitch of harmony.chord)accordion(musicBus,at,.16,hz(pitch-12),.03);
    rustle(musicBus,at,.32,6800,.1,5000,.002);
    hiHat(musicBus,at,.12,.06);
  }
  const lead=oompahTrumpet[(bar*8+beat)%oompahTrumpet.length];
  if(lead){
    const held=!oompahTrumpet[(bar*8+beat+1)%oompahTrumpet.length];
    brass(musicBus,at,held?.3:.15,hz(lead),.06,4200);
  }
  // The accordion answers the trumpet in the second half.
  if(bar>=4&&beat%2===1)accordion(musicBus,at,.1,hz(harmony.chord[beat%4===1?2:0]),.022);
}

const bandArt=band=>loadImage(assetUrl('../art/finale-band-'+band+'.webp'));
// The four headliners, each with its track, its tempo and its sheet: one row per
// player (drums, then left to right across the stage), four dance poses each.
const bands={
  disco:{name:'a disco band',bpm:112,art:bandArt('disco'),track:'bandDisco'},
  rock:{name:'a rock band',bpm:132,art:bandArt('rock'),track:'bandRock'},
  jazz:{name:'a jazz quartet',bpm:126,art:bandArt('jazz'),track:'bandJazz'},
  oompah:{name:'an oompah band',bpm:120,art:bandArt('oompah'),track:'bandOompah'}
};
Object.assign(musicTracks,{
  bandDisco:{bpm:bands.disco.bpm,noteLength:.25,
    echo:{time:30/bands.disco.bpm,feedback:.25,wet:.28,cutoff:3000},
    play:(step,at)=>playDiscoBand(step,at)},
  bandRock:{bpm:bands.rock.bpm,gain:.8,play:(step,at)=>playRockBand(step,at)},
  bandJazz:{bpm:bands.jazz.bpm,noteLength:1/3,gain:.95,play:(step,at)=>playJazzBand(step,at)},
  bandOompah:{bpm:bands.oompah.bpm,gain:.85,play:(step,at)=>playOompahBand(step,at)}
});

// Picks tonight's headliner. Math.random keeps the replay harness repeatable,
// because it seeds Math.random.
let headliner=null;
function pickHeadliner(){
  const names=Object.keys(bands);
  headliner=names[Math.floor(Math.random()*names.length)];
  return headliner;
}
// Which dance pose a player shows `time` seconds into the band's track.
function bandPose(band,time){
  return Math.floor(time*bands[band].bpm/60)%4;
}
