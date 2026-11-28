// Injected before the game's own scripts. Makes the run deterministic and records
// everything observable: canvas frames, Web Audio calls, history (analytics) and DOM state.
(()=>{
  let seed=12345;
  Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const log=[];
  window.__log=log;
  const fmt=v=>typeof v==='number'?(Math.round(v*1e7)/1e7):
    v&&v.__id?('#'+v.__id):Array.isArray(v)?'['+v.map(fmt).join(',')+']':typeof v==='function'?'fn':String(v);
  // Virtual clock.
  let now=0,rafCallback=null;
  window.requestAnimationFrame=cb=>{rafCallback=cb;return 1;};
  window.__frames=0;
  window.__advance=n=>{for(let i=0;i<n;i++){now+=1000/60;window.__frames++;window.__bot?.();const cb=rafCallback;rafCallback=null;cb?.(now);}};
  // Fake Web Audio that records every call.
  let ids=0;
  function node(kind,ctx){
    const id=++ids;
    const params={};
    const target={__id:id,__kind:kind};
    return new Proxy(target,{
      get(t,p){
        if(p in t)return t[p];
        if(p==='connect'||p==='disconnect'||p==='start'||p==='stop')
          return (...a)=>{log.push(kind+id+'.'+p+'('+a.map(fmt).join(',')+')');return a[0];};
        if(p==='getChannelData'){t.__data=t.__data||new Float32Array(t.__len||1);return ()=>t.__data;}
        if(['gain','frequency','detune','Q','delayTime','threshold'].includes(p)){
          if(!params[p])params[p]=new Proxy({value:0},{get(pt,pp){
            if(pp==='value')return pt.value;
            return (...a)=>{log.push(kind+id+'.'+p+'.'+pp+'('+a.map(fmt).join(',')+')');};
          },set(pt,pp,v){pt[pp]=v;log.push(kind+id+'.'+p+'.'+pp+'='+fmt(v));return true;}});
          return params[p];
        }
        return undefined;
      },
      set(t,p,v){t[p]=v;if(p!=='onended')log.push(kind+id+'.'+String(p)+'='+fmt(v));return true;}
    });
  }
  class FakeAudio{
    constructor(){this.state='suspended';this.sampleRate=48000;this.destination=node('dest');log.push('new AudioContext');}
    get currentTime(){return now/1000;}
    resume(){this.state='running';log.push('resume');return Promise.resolve();}
    suspend(){this.state='suspended';log.push('suspend');return Promise.resolve();}
    createGain(){return node('gain');}
    createDynamicsCompressor(){return node('comp');}
    createConvolver(){return node('conv');}
    createOscillator(){return node('osc');}
    createBufferSource(){return node('src');}
    createBiquadFilter(){return node('biquad');}
    createDelay(){return node('delay');}
    createBuffer(ch,len,rate){const b=node('buffer');b.__len=len;log.push('buffer'+b.__id+' '+ch+'x'+len+'@'+rate);return b;}
  }
  window.AudioContext=FakeAudio;
  window.webkitAudioContext=FakeAudio;
  const push=history.pushState.bind(history),replace=history.replaceState.bind(history);
  history.pushState=(s,t,u)=>{log.push('pushState '+u);push(s,t,u);};
  history.replaceState=(s,t,u)=>{log.push('replaceState '+u);replace(s,t,u);};
  // Timers in the game (analytics restore, music disconnect) run on the virtual clock.
  const timers=[];
  window.setTimeout=(fn,ms)=>{const t={at:now+ms,fn};timers.push(t);return t;};
  window.clearTimeout=t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1);};
  const advance=window.__advance;
  window.__advance=n=>{for(let i=0;i<n;i++){advance(1);for(const t of timers.filter(t=>t.at<=now)){timers.splice(timers.indexOf(t),1);t.fn();}}};
})();
