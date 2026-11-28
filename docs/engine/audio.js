// EG Arcade engine: sound. Everything is synthesised live with Web Audio: the
// Music and FX settings (saved per browser), the instrument voices, sound effects
// by name and a step sequencer for music tracks.
//
// An episode adds its own effects to soundCues and its own tracks to musicTracks,
// and picks the track for each moment with episode.chooseMusic(state).
const soundButtons=[...characterSelect.querySelectorAll('[data-sound]')];
const soundSettings={music:true,fx:true};
for(const kind of Object.keys(soundSettings)){
  try{soundSettings[kind]=localStorage.getItem('egarcade-'+kind)!=='off';}catch{}
}
let audio;
let musicGain;
let fxGain;
let noiseBuffer;
let musicBus;
let musicSend;
let musicTrack;
let musicStep=0;
let nextMusicNote=0;
const hz=midi=>440*2**((midi-69)/12);

function syncSoundButtons(){
  for(const button of soundButtons){
    const kind=button.dataset.sound;
    const label=kind==='music'?'Music':'FX';
    button.setAttribute('aria-pressed',String(soundSettings[kind]));
    button.setAttribute('aria-label',label);
    button.textContent=label+(soundSettings[kind]?' on':' off');
  }
  if(audio){
    musicGain.gain.setTargetAtTime(soundSettings.music?.24:0,audio.currentTime,.02);
    fxGain.gain.setTargetAtTime(soundSettings.fx?.46:0,audio.currentTime,.02);
  }
}
for(const button of soundButtons){
  button.addEventListener('click',()=>{
    const kind=button.dataset.sound;
    soundSettings[kind]=!soundSettings[kind];
    try{localStorage.setItem('egarcade-'+kind,soundSettings[kind]?'on':'off');}catch{}
    unlockSound();
    syncSoundButtons();
    if(kind==='fx'&&soundSettings.fx)playSound('gift');
  });
}
syncSoundButtons();

function unlockSound(){
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!audio){
      audio=new Audio();
      musicGain=audio.createGain();
      musicGain.gain.value=soundSettings.music?.24:0;
      fxGain=audio.createGain();
      fxGain.gain.value=soundSettings.fx?.46:0;
      const limiter=audio.createDynamicsCompressor();
      limiter.threshold.value=-10;
      musicGain.connect(limiter);
      fxGain.connect(limiter);
      // A short, dark room reverb on the music only keeps the effects dry and punchy.
      const room=audio.createConvolver(),roomSend=audio.createGain();
      const roomLength=Math.ceil(audio.sampleRate*1.7),impulse=audio.createBuffer(2,roomLength,audio.sampleRate);
      for(let channel=0;channel<2;channel++){
        const data=impulse.getChannelData(channel);
        let smooth=0;
        for(let i=0;i<roomLength;i++){
          smooth+=(Math.random()*2-1-smooth)*.35;
          data[i]=smooth*(1-i/roomLength)**3.2;
        }
      }
      room.buffer=impulse;
      roomSend.gain.value=.3;
      musicGain.connect(roomSend);
      roomSend.connect(room);
      room.connect(limiter);
      limiter.connect(audio.destination);
      noiseBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.4),audio.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    if(audio.state!=='running')audio.resume().catch(()=>{});
  }catch{
    // A device can play the game with audio unavailable.
  }
}

function soundEnvelope(source,bus,at,duration,level,input=source,attack=.008){
  const envelope=audio.createGain();
  envelope.gain.setValueAtTime(.0001,at);
  envelope.gain.exponentialRampToValueAtTime(level,at+attack);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
  input.connect(envelope);
  envelope.connect(bus);
  source.start(at);
  source.stop(at+duration);
  source.onended=()=>{source.disconnect();if(input!==source)input.disconnect();envelope.disconnect();};
}
function tone(bus,at,duration,pitch,level,voice='triangle',slide=pitch){
  const osc=audio.createOscillator();
  osc.type=voice;
  osc.frequency.setValueAtTime(pitch,at);
  osc.frequency.exponentialRampToValueAtTime(slide,at+duration);
  soundEnvelope(osc,bus,at,duration,level);
}
function rustle(bus,at,duration,pitch,level,endPitch=pitch,attack=.008){
  const source=audio.createBufferSource();
  source.buffer=noiseBuffer;
  const filter=bandpass(source,at,duration,pitch,endPitch,.85);
  soundEnvelope(source,bus,at,duration,level,filter,attack);
}
function voiceSweep(bus,at,duration,pitch,endPitch,formant,endFormant,level){
  const source=audio.createOscillator();
  source.type='sawtooth';
  source.frequency.setValueAtTime(pitch,at);
  source.frequency.exponentialRampToValueAtTime(endPitch,at+duration);
  const filter=bandpass(source,at,duration,formant,endFormant,3.2);
  soundEnvelope(source,bus,at,duration,level,filter,.015);
}
function bandpass(source,at,duration,pitch,endPitch,resonance){
  const filter=audio.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.setValueAtTime(pitch,at);
  filter.frequency.exponentialRampToValueAtTime(endPitch,at+duration);
  filter.Q.value=resonance;
  source.connect(filter);
  return filter;
}
function synth(bus,at,duration,pitch,level,voice,cutoff,endCutoff=cutoff,detune=0,attack=.006,slide=pitch){
  const osc=audio.createOscillator();
  osc.type=voice;
  osc.frequency.setValueAtTime(pitch,at);
  if(slide!==pitch)osc.frequency.exponentialRampToValueAtTime(slide,at+duration*.8);
  osc.detune.value=detune;
  const filter=audio.createBiquadFilter();
  filter.type='lowpass';
  filter.frequency.setValueAtTime(cutoff,at);
  filter.frequency.exponentialRampToValueAtTime(endCutoff,at+duration);
  filter.Q.value=1.1;
  osc.connect(filter);
  soundEnvelope(osc,bus,at,duration,level,filter,attack);
}
function kickDrum(bus,at,level){
  const osc=audio.createOscillator();
  osc.type='sine';
  osc.frequency.setValueAtTime(160,at);
  osc.frequency.exponentialRampToValueAtTime(47,at+.085);
  soundEnvelope(osc,bus,at,.34,level,osc,.002);
  rustle(bus,at,.02,3200,level*.22,1800,.001);
}
function hiHat(bus,at,duration,level){
  const source=audio.createBufferSource();
  source.buffer=noiseBuffer;
  const filter=audio.createBiquadFilter();
  filter.type='highpass';
  filter.frequency.value=7600;
  source.connect(filter);
  soundEnvelope(source,bus,at,duration,level,filter,.002);
}

// Sound effects shared by every episode. Each cue gets three voices:
// n (a tone), r (filtered noise) and v (a vocal sweep), all timed from the cue start.
const soundCues={
  jump(n,r){r(0,.19,560,.33,4100,.045);r(.035,.14,1350,.20,4800,.036);},
  punch(n,r,v){v(0,.105,157,116,650,400,.23);r(.006,.12,1500,.23,630,.024);},
  kick(n,r,v){v(0,.15,140,90,740,420,.25);r(.014,.17,1130,.29,420,.031);},
  impact(n,r){n(0,.095,127,.24,'sine',52);r(0,.065,900,.12,390);},
  crate(n,r){
    r(0,.12,2250,.51,520,.003);
    n(0,.098,224,.21,'triangle',104);
    r(.021,.062,3300,.34,1180,.003);
    r(.056,.093,1490,.31,460,.004);
    r(.104,.088,920,.19,365,.004);
  },
  hurt(n,r,v){
    v(0,.22,226,134,830,365,.45);
    v(.004,.18,226,147,1470,935,.17);
    r(.106,.095,2750,.18,1680,.015);
  },
  defeat(n,r,v){
    v(.04,.32,87,43,490,225,.27);
    v(.055,.27,92,48,640,280,.14);
    r(.073,.31,430,.27,120,.048);
  },
  stageVictory(n){
    [67,72,76,79].forEach((m,i)=>{
      const at=i*.095,duration=i===3?.46:.14;
      n(at,duration,hz(m),.25);
      n(at,duration,hz(m)*2,.065,'square');
    });
    for(const m of [48,60,64,67])n(.285,.4,hz(m),.09,'triangle');
  },
  gift(n){n(0,.105,hz(76),.20);n(.065,.16,hz(81),.17);},
  gold(n){[72,76,79,84].forEach((m,i)=>n(i*.065,.16,hz(m),.16));},
  pie(n){
    [77,81,84,89].forEach((m,i)=>n(i*.055,i===3?.23:.11,hz(m),.23,'triangle'));
    n(.165,.19,hz(84),.10,'sine');
  },
};
function playSound(kind){
  if(!soundSettings.fx||audio?.state!=='running'||document.hidden)return;
  const start=audio.currentTime+.008;
  soundCues[kind](
    (offset,duration,pitch,level,voice,slide)=>tone(fxGain,start+offset,duration,pitch,level,voice,slide),
    (offset,duration,pitch,level,slide,attack)=>rustle(fxGain,start+offset,duration,pitch,level,slide,attack),
    (offset,duration,pitch,slide,formant,endFormant,level)=>voiceSweep(fxGain,start+offset,duration,pitch,slide,formant,endFormant,level)
  );
}

// Music tracks by name. Each track is
//   {bpm, noteLength (in beats, default an eighth note), gain, group, echo, play(step,at,note)}
// play() schedules one step at audio time `at`; note() is a tone on the track's bus.
// Tracks in the same group keep their step count when switching between them.
const musicTracks={};
function setMusicTrack(track){
  if(musicTrack===track)return;
  // Keep a shared melody in phase when an arrangement joins or recedes.
  const group=musicTracks[track]?.group;
  if(musicBus&&group&&group===musicTracks[musicTrack]?.group){
    musicTrack=track;
    return;
  }
  if(musicBus){
    const old=musicBus,send=musicSend;
    old.gain.setTargetAtTime(0,audio.currentTime,.035);
    setTimeout(()=>{old.disconnect();send?.nodes.forEach(node=>node.disconnect());},190);
  }
  musicBus=null;
  musicSend=null;
  musicTrack=track;
  if(!track)return;
  const design=musicTracks[track];
  musicBus=audio.createGain();
  musicBus.gain.value=design.gain??1;
  musicBus.connect(musicGain);
  if(design.echo){
    // A filtered feedback echo; a track sends to it through musicSend.input.
    const input=audio.createGain(),echo=audio.createDelay(1),feedback=audio.createGain(),wet=audio.createGain(),tone=audio.createBiquadFilter();
    echo.delayTime.value=design.echo.time;
    feedback.gain.value=design.echo.feedback;
    wet.gain.value=design.echo.wet;
    tone.type='lowpass';
    tone.frequency.value=design.echo.cutoff;
    input.connect(musicBus);
    input.connect(echo);
    echo.connect(tone);
    tone.connect(feedback);
    feedback.connect(echo);
    tone.connect(wet);
    wet.connect(musicBus);
    musicSend={input,nodes:[input,echo,feedback,wet,tone]};
  }
  musicStep=0;
  nextMusicNote=audio.currentTime+.035;
}
function updateMusic(){
  if(audio?.state!=='running'||paused)return;
  let track;
  if(!document.hidden)track=episode.chooseMusic(state);
  setMusicTrack(track);
  if(!musicBus)return;
  const design=musicTracks[track];
  const interval=60*(design.noteLength??.5)/design.bpm;
  if(nextMusicNote<audio.currentTime)nextMusicNote=audio.currentTime+.025;
  while(nextMusicNote<audio.currentTime+.14){
    const step=musicStep++,at=nextMusicNote;
    const note=(duration,pitch,level,voice,slide,offset=0)=>tone(musicBus,at+offset,duration,pitch,level,voice,slide);
    design.play(step,at,note);
    nextMusicNote+=interval;
  }
}
