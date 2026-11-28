// EG Arcade engine: the cabinet around the canvas. Character select, story panels,
// pause, game over and result cards, fullscreen on phones, keyboard and touch
// handling, analytics and the frame loop. Loaded last: it starts the game.
function focusEncounter(){
  let target=screen;
  if(!gameOver.hidden)target=gameOverRestart;
  else if(!missionBubble.hidden)target=missionContinue;
  else if(!storyResult.hidden)target=resultButtons[resultChoice];
  target.focus({preventScroll:true});
}
async function enterImmersive(){
  if(!state||changingView||cabinet.hasAttribute('data-immersive'))return;
  changingView=true;
  cabinet.setAttribute('data-immersive','');
  document.querySelector('header').inert=true;
  document.querySelector('.skip').inert=true;
  document.querySelector('.title').inert=true;
  try {
    if(cabinet.requestFullscreen){
      await cabinet.requestFullscreen();
      nativeFullscreen=document.fullscreenElement===cabinet;
      if(nativeFullscreen)await window.screen.orientation?.lock?.('landscape');
    }
  } catch {
    // The CSS stage fills the viewport and rotates when the screen remains portrait.
  } finally {
    changingView=false;
    if(cabinet.hasAttribute('data-immersive'))focusEncounter();
  }
}
function restorePage(){
  if(!cabinet.hasAttribute('data-immersive'))return;
  if(nativeFullscreen)window.screen.orientation?.unlock?.();
  nativeFullscreen=false;
  cabinet.removeAttribute('data-immersive');
  document.querySelector('header').inert=false;
  document.querySelector('.skip').inert=false;
  document.querySelector('.title').inert=false;
  clearInput();
  focusEncounter();
}
async function leaveImmersive(){
  if(document.fullscreenElement===cabinet){
    try{await document.exitFullscreen();}catch{return;}
  }
  restorePage();
}
document.addEventListener('fullscreenchange',()=>{
  if(nativeFullscreen&&document.fullscreenElement!==cabinet)restorePage();
});
expandButton.addEventListener('click',enterImmersive);
leaveButton.addEventListener('click',leaveImmersive);
mobilePause.addEventListener('click',()=>{
  setPaused(!paused);
  if(!paused)screen.focus({preventScroll:true});
});
mobileReplay.addEventListener('click',restartStory);
// Analytics: Cloudflare Web Analytics counts history.pushState navigations as page views,
// so each run briefly visits play/started and play/finished, then the address goes back.
let analyticsRun=0;
let analyticsFinishedRun=0;
let analyticsRestore=null;
function trackPlay(step){
  if(analyticsRestore){
    clearTimeout(analyticsRestore.timer);
    history.replaceState(history.state,'',analyticsRestore.url);
  }
  const url=location.pathname+location.search+location.hash;
  let base=location.pathname.replace(/index\.html$/,'');
  if(!base.endsWith('/'))base+='/';
  try{
    history.pushState(history.state,'',base+step);
  }catch{
    analyticsRestore=null;
    return;
  }
  analyticsRestore={url,timer:setTimeout(()=>{
    history.replaceState(history.state,'',url);
    analyticsRestore=null;
  },1500)};
}
function restartStory(){
  if(!state)return;
  setMusicTrack(undefined);
  if(paused)setPaused(false);
  if(state.phase==='complete'){
    choose(mode,true);
    focusEncounter();
    return;
  }
  const start=firstSectionOf(sections[state.section].stage);
  enterSection(start,5,state.entryScore,state.entryScore);
}
function choose(next,showBriefing=false){
  clearInput();
  mode=next;
  setMusicTrack(undefined);
  paused=false;
  state=mode==='style'?null:newEncounter(mode);
  if(state){
    analyticsRun++;
    trackPlay('started');
  }
  screen.setAttribute('aria-label',state?episode.text.playingAt(sections[0].place):episode.text.title);
  const briefing=!!state&&showBriefing;
  missionBubble.hidden=!briefing;
  activeStoryPanel=null;
  touch.hidden=!state||briefing;
  pauseButton.hidden=!state||briefing;
  mobilePause.hidden=briefing;
  expandButton.hidden=!state;
  setPixelButtonLabel(mobilePause,'Pause');
  mobileReplay.hidden=true;
  pauseButton.textContent='Pause';
  titleButton.hidden=!state;
  characterSelect.hidden=!!state;
  cabinet.hidden=!state;
  keyboardControls.hidden=!state;
  playButton.textContent=state?'Restart stage':'Play';
  syncStoryControls();
  status.dataset.clear='false';
  if(briefing)showMission('opening');
  else if(state)firstAnnouncement(state);
  else status.textContent='';
}
function showMission(key){
  const panel=storyPanels[key];
  activeStoryPanel=key;
  clearInput();
  missionBubble.dataset.hero=mode;
  missionBubble.dataset.panel=key;
  missionArt.src=panel.art.src;
  missionArt.alt=panel.description;
  missionSpeaker.textContent=heroNames[mode];
  missionText.textContent=panel.line;
  missionBubble.hidden=false;
  pauseButton.hidden=true;
  mobilePause.hidden=true;
  syncStoryControls();
  focusEncounter();
}
missionContinue.addEventListener('click',()=>{
  if(missionBubble.hidden)return;
  const panel=activeStoryPanel;
  activeStoryPanel=null;
  clearInput();
  missionBubble.hidden=true;
  if(panel!=='opening'){
    state.enemies=[];
    state.solids=state.crates.concat(state.scenery);
  }
  pauseButton.hidden=false;
  mobilePause.hidden=false;
  const next=storyPanels[panel].next;
  if(next)status.textContent=next;
  else if(panel==='opening')firstAnnouncement(state);
  else status.textContent=episode.text.stageClear;
  syncStoryControls();
  focusEncounter();
});
function setPaused(next){
  if(!state||!gameOver.hidden||!missionBubble.hidden||paused===next)return;
  paused=next;
  clearInput();
  pauseButton.textContent=paused?'Resume':'Pause';
  setPixelButtonLabel(mobilePause,pauseButton.textContent);
  syncStoryControls();
  if(audio){
    const action=paused?audio.suspend():audio.resume();
    action.catch(()=>{});
  }
}

function syncStoryControls(){
  // The episode can offer a context action, such as fitting the fuse.
  const actionLabel=!paused&&missionBubble.hidden&&state?episode.storyAction?.(state):null;
  storyAction.hidden=!actionLabel;
  if(actionLabel)storyAction.textContent=actionLabel;
  storyResult.hidden=state?.phase!=='complete';
  gameOver.hidden=state?.phase!=='gameOver';
  touch.hidden=!state||paused||['complete','gameOver'].includes(state.phase)||!!episode.hidesControls?.(state);
  mobileReplay.hidden=!state||!(paused||state.phase==='complete');
  setPixelButtonLabel(mobileReplay,state?.phase==='complete'?'Play again':'Restart stage');
}
// The episode calls this when its story is complete, to show the result card.
function finishStory(s,message){
  s.phase='complete';
  s.completedAt=s.time;
  if(analyticsFinishedRun!==analyticsRun){
    analyticsFinishedRun=analyticsRun;
    trackPlay('finished');
  }
  status.dataset.clear='true';
  status.textContent=message;
  resultScore.textContent=s.score.toLocaleString('en-GB')+' points';
  playButton.textContent='Play again';
  syncStoryControls();
  selectResult(0);
}
storyAction.addEventListener('click',()=>episode.useStoryAction());
function selectResult(index){
  resultChoice=index;
  resultButtons.forEach((button,i)=>button.toggleAttribute('data-selected',i===index));
  resultButtons[index].focus({preventScroll:true});
}
resultButtons[0].addEventListener('click',restartStory);
resultButtons[1].addEventListener('click',exitStory);
resultButtons.forEach((button,i)=>button.addEventListener('pointerenter',()=>selectResult(i)));
function press(code){
  if(!missionBubble.hidden){
    missionContinue.click();
    return;
  }
  const action=controls.get(code);
  if(action==='attack'&&!storyAction.hidden){
    episode.useStoryAction();
    return;
  }
  if(!held.has(code))pressed.add(action);
  held.add(code);
}
window.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(!state){
    if(event.code==='Escape'&&!characterSelect.hidden&&!event.repeat){
      event.preventDefault();
      window.location.assign(episode.detailsPage);
    }
    return;
  }
  if(!gameOver.hidden){
    if(event.code==='Tab'){
      event.preventDefault();
      (document.activeElement===gameOverRestart?gameOverExit:gameOverRestart).focus();
    }else if(event.code==='KeyR'&&!event.repeat){
      event.preventDefault();
      restartStory();
      focusEncounter();
    }
    return;
  }
  const action=controls.get(event.code);
  const isAttackOrJump=action==='attack'||action==='jump';
  if(!storyResult.hidden&&!paused&&(event.code==='Enter'||event.code==='NumpadEnter'||isAttackOrJump)){
    event.preventDefault();
    // A short grace period stops a button mashed during the show from skipping the card.
    if(!event.repeat&&state.time-state.completedAt>=.6)resultButtons[resultChoice].click();
    return;
  }
  if(!storyResult.hidden&&!paused&&(action==='left'||action==='right'||event.code==='Tab')){
    event.preventDefault();
    if(event.code==='Tab')selectResult(1-resultChoice);
    else selectResult(action==='left'?0:1);
    return;
  }
  if(!missionBubble.hidden&&(event.code==='Tab'||event.key==='Enter'||isAttackOrJump)){
    event.preventDefault();
    if(event.code==='Tab')missionContinue.focus();
    else if(!event.repeat)press(event.code);
    return;
  }
  if(event.code==='Escape'){
    event.preventDefault();
    if(!event.repeat){
      if(cabinet.hasAttribute('data-immersive')&&!nativeFullscreen)leaveImmersive();
      else setPaused(!paused);
    }
    return;
  }
  if(paused||!missionBubble.hidden||!controls.has(event.code))return;
  if(event.target.closest?.('input, button, a')&&event.code!=='KeyR')return;
  event.preventDefault();
  if(event.repeat&&(isAttackOrJump||!storyAction.hidden))return;
  press(event.code);
});
window.addEventListener('keyup',event=>held.delete(event.code));
window.addEventListener('blur',()=>setPaused(true));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    setPaused(true);
    if(!paused&&audio){
      setMusicTrack(undefined);
      audio.suspend().catch(()=>{});
    }
  }else if(!paused&&audio){
    audio.resume().catch(()=>{});
  }
});
for(const button of touch.querySelectorAll('[data-key]')){
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();
    if(!missionBubble.hidden){
      press(button.dataset.key);
      return;
    }
    button.setPointerCapture(event.pointerId);
    button.dataset.held='true';
    press(button.dataset.key);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    button.addEventListener(type,()=>{
      delete button.dataset.held;
      held.delete(button.dataset.key);
    });
}
document.querySelector('#select-back').addEventListener('click',()=>{
  window.location.assign(episode.detailsPage);
});
for(const button of characterButtons){
  button.addEventListener('click',()=>{
    if(!ready)return;
    unlockSound();
    choose(button.dataset.hero,true);
    focusEncounter();
    if(touchPointer.matches)enterImmersive();
  });
}
playButton.addEventListener('click',()=>{
  restartStory();
  focusEncounter();
});
pauseButton.addEventListener('click',()=>{
  setPaused(!paused);
  if(!paused)screen.focus({preventScroll:true});
});
async function exitStory(){
  if(cabinet.hasAttribute('data-immersive'))await leaveImmersive();
  choose('style');
  characterButtons[0].focus({preventScroll:true});
}
titleButton.addEventListener('click',exitStory);
gameOverExit.addEventListener('click',exitStory);
gameOverRestart.addEventListener('click',()=>{
  restartStory();
  focusEncounter();
});
Promise.all(assetLoads).then(()=>{
  characterSelect.style.backgroundImage='linear-gradient(#171326b3,#171326eb), url("'+episode.selectBackground.src+'")';
  for(const [frame,button] of characterButtons.entries()){
    const preview=button.querySelector('.portrait').getContext('2d');
    preview.imageSmoothingEnabled=false;
    sprite(preview,selectPoses,frame,0,80,108,0,0);
  }
  ready=true;
  characterButtons.forEach(button=>button.disabled=false);
  status.textContent='';
}).catch(()=>{
  status.textContent='The encounter artwork could not load. Reload this file to try again.';
});
// Dim the page around the cabinet while a stage is being played, and bring it
// back on pause, game over, the final result card and the character screen.
let pageDimmed=false;
function syncPageDim(){
  const playing=!!state&&!paused&&!cabinet.hidden&&!cabinet.hasAttribute('data-immersive')
    &&state.phase!=='complete'&&state.phase!=='gameOver';
  if(playing===pageDimmed)return;
  pageDimmed=playing;
  document.body.toggleAttribute('data-dim',playing);
}
function frame(now){
  const dt=lastFrame===undefined?0:Math.min(.035,(now-lastFrame)/1000);
  lastFrame=now;
  if(!paused)clock+=dt;
  update(dt);
  updateMusic();
  pressed.clear();
  if(state&&ready&&missionBubble.hidden)drawEncounter(ctx,state);
  syncPageDim();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
