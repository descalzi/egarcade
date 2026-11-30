// TEMPORARY playtest helpers, only active with ?test in the address. Remove this
// file and its script tag before the final merge.
//   N  next screen          B  skip to the next boss
//   K  beat everything on screen
//   F  play the finale with the next band (disco, rock, jazz, oompah)
//   T  try the dusk tint on daytime scenes (off, light, strong)
if(new URLSearchParams(location.search).has('test')){
  const bandOrder=Object.keys(bands);
  const tints=[0,.35,.6];
  window.addEventListener('keydown',event=>{
    if(!state||paused||!missionBubble.hidden||event.repeat)return;
    const s=state;
    if(event.code==='KeyN'&&s.section+1<sections.length){
      enterSection(s.section+1,5,s.score,s.score);
    }else if(event.code==='KeyB'){
      const hasBoss=section=>section.waves.some(wave=>wave.some(entry=>bosses[entry]));
      const bossHere=s.enemies.some(enemy=>enemy.boss);
      const target=sections.findIndex((section,index)=>(bossHere?index>s.section:index>=s.section)&&hasBoss(section));
      if(target<0)return;
      if(state.section!==target)enterSection(target,5,s.score,s.score);
      const waves=sections[target].waves;
      state.wave=waves.findIndex(wave=>wave.some(entry=>bosses[entry]));
      spawnWave(state);
    }else if(event.code==='KeyK'){
      for(const z of s.enemies){
        if(z.hp<=0)continue;
        z.rise=null;
        z.hp=0;
        z.sink=z.boss?bosses[z.boss].defeat:enemyTypes[z.kind].defeatTime;
        if(z.boss){
          setMusicTrack(undefined);
          s.projectiles=[];
          playSound(bosses[z.boss].defeatSound);
        }
      }
    }else if(event.code==='KeyF'){
      headliner=bandOrder[(bandOrder.indexOf(headliner)+1)%bandOrder.length];
      if(s.phase==='complete'){
        s.phase='fight';
        syncStoryControls();
      }
      startFinale(s);
    }else if(event.code==='KeyT'){
      duskTint=tints[(tints.indexOf(duskTint)+1)%tints.length];
      status.textContent='Test: dusk tint '+['off','light','strong'][tints.indexOf(duskTint)]+'.';
    }else return;
    event.preventDefault();
  });
  document.title='TEST · '+document.title;
}
