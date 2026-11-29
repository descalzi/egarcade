// The Big Reveal: sound effects and music.
const revealBpm=120;
Object.assign(soundCues,{
  post(n){n(0,.13,520,.17,'triangle',448);n(0,.06,1270,.08,'sine',1000);},
  growl(n,r){n(0,.20,84,.075,'sawtooth',51);r(.01,.21,270,.13,150);},
  nutcrackerGrumble(n,r,v){
    v(0,.27,155,105,940,480,.44);
    v(.19,.28,136,81,740,310,.34);
    r(.26,.25,390,.15,150,.032);
  },
  toyBoxSnap(n,r){
    r(0,.075,1520,.36,425,.003);
    n(.006,.12,225,.22,'triangle',98);
    n(.041,.115,1370,.12,'sine',1090);
  },
  creak(n,r){n(0,.23,245,.075,'triangle',125);r(.04,.27,690,.19,220);},
  stomp(n,r){
    n(0,.38,103,.79,'sine',39);
    n(0,.17,176,.3,'triangle',70);
    r(0,.12,920,.42,320,.003);
    r(.031,.26,250,.32,92,.012);
  },
  bagWindup(n,r){r(0,.19,1700,.17,750,.02);n(.028,.13,165,.08,'triangle',241);},
  bagSwing(n,r){r(0,.17,890,.29,465);n(.045,.10,185,.16,'triangle',83);},
  bagSlam(n,r){r(0,.18,1230,.33,315);n(.015,.24,135,.49,'sine',39);},
  shopperDisbelief(n,r,v){v(0,.23,146,213,652,910,.36);v(.24,.32,182,108,950,560,.37);},
  paperRip(n,r){r(0,.15,2250,.3,600);r(.052,.15,1680,.26,1050);n(.08,.08,490,.07,'triangle',180);},
  shopperThud(n,r){n(0,.22,112,.37,'triangle',50);r(.015,.15,780,.18,210);},
  mirrorReady(n){n(0,.12,831,.12,'triangle');n(.07,.17,1245,.10,'sine');},
  mirrorRoll(n,r){n(0,.26,206,.17,'triangle',96);r(.03,.2,1410,.16,520);},
  mirrorBreak(n,r){r(0,.16,3160,.4,1240);n(0,.19,1540,.18,'triangle',540);},
  divaGasp(n,r,v){v(0,.26,245,398,1080,1380,.36);r(.03,.17,2010,.16,790);},
  divaBow(n){[72,69,65,60].forEach((pitch,i)=>n(i*.08,.22,hz(pitch),.19,'triangle'));},
  divaBallDrop(n,r){
    n(0,.23,186,.37,'triangle',67);
    r(0,.14,1640,.26,390);
    for(const [i,pitch] of [81,86,90,93].entries())n(.07+i*.039,.20,hz(pitch),.12,'sine');
  },
  horn(n){[65,69,72,77].forEach((m,i)=>{n(i*.105,i===3?.34:.13,hz(m),.17,'triangle');n(i*.105,.085,hz(m+12),.05,'square');});},
  gingerReady(n){n(0,.11,hz(67),.15,'square');n(.12,.14,hz(74),.13,'triangle');},
  fairyDrop(ring,r){r(0,.10,1550,.28,460);ring(.06,.11,hz(79),.18,'triangle');},
  switch(n,r){n(0,.05,330,.14,'triangle',150);r(0,.038,1700,.25,850);}
});

const winterChords=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]];
const winterMelody=[
  76,0,72,0,69,72,76,0, 77,0,76,72,69,0,72,0,
  79,0,76,0,72,0,67,72, 74,0,71,0,67,71,74,76
];
// The B section (F G Em Am Dm G C E) lifts the theme before it returns.
const winterBridgeChords=[[41,57,60,65],[43,55,59,62],[40,55,59,64],[45,57,60,64],
  [38,57,62,65],[43,55,59,62],[48,55,60,64],[40,56,59,62]];
const winterBridge=[
  72,0,69,0,65,69,72,74, 74,0,71,0,67,71,74,0,
  76,0,71,0,67,0,71,76, 72,0,0,0,69,0,0,0,
  74,0,77,0,74,72,69,0, 71,0,74,0,79,0,77,74,
  76,0,72,0,67,72,76,79, 80,0,76,0,71,0,68,0
];
// Tchaikovsky, Dance of the Sugar Plum Fairy (The Nutcracker, Op. 71a).
// Opening phrase and bass adapted from RC Digital's public-domain MIDI.
const plumLead=[
  0,0,79,76,79,0,78,0,75,0,76,0,74,74,74,0,
  73,73,73,0,72,72,72,0,71,76,72,76,71,0,0,0,
  0,0,67,64,67,0,66,0,72,0,71,0,79,79,79,0,
  78,78,78,0,76,76,76,0,75,78,76,78,75,0,0,0
];
const plumBass=[52,59,47,43,45,45,52,47,52,59,45,52,47,52,47,54];
function playWinter(step,at,note,active){
  // Winter theme: A A B, 128 eighth notes. The fight arrangement adds drums on top.
      const form=step%128,bridge=form>=64,index=bridge?form-64:form%32;
      const chord=(bridge?winterBridgeChords:winterChords)[Math.floor(index/8)];
      const lead=(bridge?winterBridge:winterMelody)[index];
      if(lead){
        note(.23,hz(lead),active?.10:.13,'triangle');
        note(.12,hz(lead+12),.025,'sine',undefined,.025);
        note(.5,hz(lead)*3,.012,'sine',undefined,.006);
      }
      if(index%8===0){
        for(const pitch of chord.slice(1)){
          for(const detune of [-7,7])synth(musicBus,at,2.4,hz(pitch),active?.016:.02,'sawtooth',1100,700,detune,.35);
        }
      }
      if(step%4===0){
        synth(musicBus,at,.36,hz(chord[0]),active?.12:.1,'sawtooth',active?650:480,220,0,.006);
        note(.39,hz(chord[0]),active?.1:.08,'triangle');
      }
      if(step%4===2)note(.15,hz(chord[1]),active?.10:.07,'sine');
      // Sleigh bells.
      if(step%2===1||active)hiHat(musicBus,at,.06,active?.05:.035);
      if(active){
        if(step%4===0)kickDrum(musicBus,at,.34);
        if(step%4===2){
          rustle(musicBus,at,.10,1200,.13,550);
          rustle(musicBus,at+.008,.12,1700,.08,900,.002);
        }
      }
}
Object.assign(musicTracks,{
  winter:{bpm:94,group:'winter',play:(step,at,note)=>playWinter(step,at,note,false)},
  fight:{bpm:112,group:'winter',play:(step,at,note)=>playWinter(step,at,note,true)},
  disco:{bpm:revealBpm,noteLength:.25,gain:1.06,
    // A dotted-eighth echo gives the lead and strings some dance-floor space.
    echo:{time:45/revealBpm,feedback:.32,wet:.34,cutoff:2600},
    play(step,at,note){
      // Sixteenth-note disco groove: four-on-the-floor kick, offbeat open hats,
      // octave bass, string stabs and the reveal hook. Eight bars: hook, then strings.
      const beat=step%16,bar=Math.floor(step/16)%8,chordIndex=bar%4;
      const root=[45,50,43,48][chordIndex];
      const voicing=[[57,60,64,67],[57,60,62,65],[55,59,62,65],[55,59,60,64]][chordIndex];
      const hook=[81,0,84,0,88,84,86,0, 81,0,77,0,86,84,81,0,
        79,0,83,0,86,83,84,0, 79,0,76,0,84,83,79,0];
      const strings=(at,duration,level,pitches=voicing,attack=.012)=>{
        for(const pitch of pitches){
          for(const detune of [-9,9])synth(musicSend.input,at,duration,hz(pitch+12),level,'sawtooth',3400,1500,detune,attack);
        }
      };
      if(beat%4===0)kickDrum(musicBus,at,.72);
      if(beat===4||beat===12){
        for(const offset of [0,.011,.023])rustle(musicBus,at+offset,.03,1450,.46,1150,.001);
        rustle(musicBus,at+.03,.17,1300,.4,900,.002);
        tone(musicBus,at,.1,196,.16,'triangle',150);
      }
      if(beat%4===2)hiHat(musicBus,at,.26,.42);
      else hiHat(musicBus,at,.04,beat%2?.15:.21);
      if(beat%2===0){
        const high=(beat/2)%2===1;
        synth(musicBus,at,.13,hz(root-12+(high?12:0)),high?.24:.3,'sawtooth',high?1100:820,260,0,.004);
        tone(musicBus,at,.12,hz(root-12+(high?12:0)),.18,'sine');
      }else if(beat===15){
        synth(musicBus,at,.08,hz(root-2),.2,'sawtooth',900,300,0,.004);
      }
      if(beat===10)for(const pitch of voicing)synth(musicBus,at,.07,hz(pitch),.05,'square',2600,1000);
      if(bar<4){
        if(beat===6||beat===14)strings(at,.17,.036);
        if(beat%2===0){
          const lead=hook[(bar*8+beat/2)%hook.length];
          if(lead){
            synth(musicSend.input,at,.22,hz(lead),.16,'square',4800,2200,0,.008);
            synth(musicSend.input,at,.24,hz(lead-12),.08,'sawtooth',3200,1500,6,.008);
          }
        }
      }else{
        if(beat===0)strings(at,1.05,.04,voicing,.09);
        if(beat===6||beat===10||beat===14)strings(at,.17,.038,voicing.map(pitch=>pitch+12));
        if(bar===7&&beat===8){
          for(const detune of [-10,10])synth(musicSend.input,at,.95,hz(57),.055,'sawtooth',1200,5200,detune,.7,hz(81));
        }
      }
    }},
  nutcrackerFight:{bpm:200,play(step,at,note){
      const beat=step%plumLead.length;
      const lead=plumLead[beat];
      if(lead){
        const length=plumLead[(beat+1)%plumLead.length] ? .115 : .23;
        note(length,hz(lead),.22,'triangle');
        note(.11,hz(lead)*2.76,.067,'sine');
        note(length*1.6,hz(lead)*2,.035,'sine',undefined,.004);
      }
      if(beat%4===0){
        const bass=plumBass[beat/4];
        synth(musicBus,at,.2,hz(bass),.15,'sawtooth',900,260,0,.004);
        note(.16,hz(bass-12),.13,'sine');
      }
      if(beat%8===4)rustle(musicBus,at,.08,580,.09,240);
      if(beat%2===1)hiHat(musicBus,at,.03,.035);
  }},
  gingerbreadFight:{bpm:156,gain:.72,play(step,at,note){
      const beat=step%8,bar=Math.floor(step/8)%4;
      const root=[50,48,46,45][bar];
      const lead=[
        74,77,81,0,77,81,84,81, 72,76,79,0,76,79,82,79,
        70,74,77,0,74,77,81,77, 69,73,76,79,76,73,0,73
      ][step%32];
      if(lead){
        note(.12,hz(lead),.16,'square');
        note(.15,hz(lead+12),.07,'sine');
      }
      if(beat%2===0)note(.15,hz(root+(beat%4?7:0)),.24,'triangle');
      if(beat%4===0)kickDrum(musicBus,at,.48);
      if(beat%4===2)rustle(musicBus,at,.07,2100,.19,1150);
      if(beat%2===1)hiHat(musicBus,at,.055,.12);
  }},
  shopperFight:{bpm:138,gain:.6,play(step,at,note){
      const beat=step%16;
      const root=[43,41,46,38][Math.floor(step/16)%4];
      const riff=[0,0,12,3,7,0,10,0,0,3,7,12,10,7,3,0];
      synth(musicBus,at,.13,hz(root+riff[beat]),.26,'sawtooth',1300,380,0,.004);
      note(.12,hz(root+riff[beat]),.12,'triangle');
      if(beat%4===0)kickDrum(musicBus,at,.6);
      if(beat%4===2){
        rustle(musicBus,at,.095,1930,.24,710);
        rustle(musicBus,at+.01,.14,1200,.14,800,.002);
      }
      hiHat(musicBus,at,.03,beat%2?.12:.07);
      if([2,5,10,14].includes(beat)){
        for(const interval of [12,15,19])synth(musicBus,at,.1,hz(root+interval+12),.075,'square',2600,900);
      }
  }},
  discoFight:{bpm:122,gain:.62,play(step,at,note){
      const beat=step%16;
      const root=[45,45,42,43][Math.floor(step/16)%4];
      const riff=[0,12,0,7,0,12,10,7,0,12,0,7,0,3,6,7];
      synth(musicBus,at,.16,hz(root+riff[beat]),.25,'sawtooth',1100,320,0,.004);
      note(.15,hz(root+riff[beat]),.12,'triangle');
      if(beat%2===0)kickDrum(musicBus,at,.62);
      if(beat%4===2){
        for(const offset of [0,.011,.023])rustle(musicBus,at+offset,.03,1450,.3,1150,.001);
        rustle(musicBus,at+.03,.15,1300,.24,900,.002);
      }
      if(beat%2===1)hiHat(musicBus,at,.2,.26);
      if([3,7,9,15].includes(beat)){
        for(const interval of [24,27,30]){
          for(const detune of [-9,9])synth(musicBus,at,.15,hz(root+interval),.03,'sawtooth',3200,1400,detune,.01);
        }
      }
  }}
});

// Which track plays now; undefined is silence.
function chooseBigRevealMusic(state){
  let track;
    const boss=state?.phase==='fight'?state.enemies.find(enemy=>enemy.boss):undefined;
    if(state?.phase==='reveal'||state?.phase==='complete')track='disco';
    else if(state?.victoryPause>0)track=undefined;
    else if(boss&&!state.cleared)track=boss.hp>0?boss.boss+'Fight':undefined;
    else if(state?.phase==='fight'&&!state.cleared&&state.enemies.some(enemy=>enemy.gingerbread&&enemy.hp>0))track='gingerbreadFight';
    else if(state?.phase==='fight'&&!state.cleared&&missionBubble.hidden&&state.enemies.some(enemy=>enemy.hp>0&&enemy.rise!==-1))track='fight';
    else if(state?.phase==='fight'||state?.phase==='fuse'||state?.phase==='switch'||!characterSelect.hidden)track='winter';
  return track;
}
