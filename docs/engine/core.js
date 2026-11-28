// EG Arcade engine: core drawing helpers, image loading, the pixel font and the
// page elements every episode's play page shares. Loaded first.
//
// The engine is plain classic scripts that share one global scope, loaded in the
// order listed in ENGINE.md. Nothing here knows about a particular episode.
const screen = document.querySelector('#screen');
const ctx = screen.getContext('2d');
ctx.imageSmoothingEnabled = false;

function box(g, x, y, w, h, colour) {
  g.fillStyle = colour;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
function shape(g, points, colour) {
  g.fillStyle = colour;
  g.beginPath();
  points.forEach(([x, y], index) => index ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fill();
}
function label(g, value, x, y, size, colour) {
  g.fillStyle = colour;
  g.font = 'bold ' + size + 'px monospace';
  g.fillText(value, x, y);
}
function sprite(g,image,frame,row,cellWidth,cellHeight,x,y,width=cellWidth,height=cellHeight){
  g.drawImage(image,frame*cellWidth,row*cellHeight,cellWidth,cellHeight,
    Math.round(x),Math.round(y),width,height);
}
function groundShadow(g,x,y,w){
  box(g,x-w/2,y-2,w,3,'#4b3545');
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const close=(a,b,x,y)=>Math.abs(a.x-b.x)<x&&Math.abs(a.y-b.y)<y;

// Resolves a file next to the script that is running, so shared art loads the same
// way from any episode's page. Call it while the script is first running.
function assetUrl(file){
  return new URL(file,document.currentScript.src).href;
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const assetLoads = [];
let paused = false;
let ready = false;
function loadImage(source){
  const image=new Image();
  assetLoads.push(new Promise((resolve,reject)=>{
    image.addEventListener('load',resolve,{once:true});
    image.addEventListener('error',reject,{once:true});
  }));
  image.src=source;
  return image;
}
const pixelLetters={
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
  C:[14,17,16,16,16,17,14], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31], K:[17,18,20,24,20,18,17],
  L:[16,16,16,16,16,16,31], M:[17,27,21,21,17,17,17], O:[14,17,17,17,17,17,14],
  N:[17,25,21,19,17,17,17], P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4], X:[17,17,10,4,10,17,17], Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31],
  3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14]
};
function paintPixelLabel(canvas){
  const text=canvas.dataset.pixel;
  canvas.width=text.length*6-1;
  canvas.height=7;
  pixelLabel(canvas.getContext('2d'),text,0,0,1,canvas.dataset.ink||'#ffe0a1');
}
function setPixelButtonLabel(button,text){
  const label=button.querySelector('.screen-reader-only');
  if(label.textContent===text)return;
  label.textContent=text;
  const caption=button.querySelector('canvas');
  caption.dataset.pixel=text.toUpperCase();
  paintPixelLabel(caption);
}
function pixelLabel(g,text,x,y,scale,colour){
  g.fillStyle=colour;
  for(const [column,letter] of [...text].entries()){
    const rows=pixelLetters[letter];
    if(!rows)continue;
    for(const [row,bits] of rows.entries()){
      for(let bit=0;bit<5;bit++){
        if(bits&(16>>bit))g.fillRect(x+(column*6+bit)*scale,y+row*scale,scale,scale);
      }
    }
  }
}
document.querySelectorAll('[data-pixel]').forEach(paintPixelLabel);

// Run state shared by the engine and the episode.
let mode = 'style';
let state;
let clock = 0;
let lastFrame;
let activeStoryPanel=null;

// Page elements of the cabinet (see play/index.html for the markup).
const status = document.querySelector('#status');
const playButton = document.querySelector('#play');
const pauseButton = document.querySelector('#pause');
const titleButton = document.querySelector('#style');
const characterSelect = document.querySelector('#character-select');
const characterButtons = [...characterSelect.querySelectorAll('[data-hero]')];
const keyboardControls = document.querySelector('.controls');
const touch = document.querySelector('#touch');
const cabinet = document.querySelector('.screen');
const missionBubble = document.querySelector('#mission-bubble');
const missionSpeaker = document.querySelector('#mission-speaker');
const missionText = document.querySelector('#mission-text');
const missionArt = document.querySelector('#mission-art');
const missionContinue = document.querySelector('#mission-continue');
const gameOver = document.querySelector('#game-over');
const gameOverRestart = document.querySelector('#game-over-restart');
const gameOverExit = document.querySelector('#game-over-exit');
const expandButton = document.querySelector('#expand');
const mobilePause = document.querySelector('#mobile-pause');
const mobileReplay = document.querySelector('#mobile-replay');
const leaveButton = document.querySelector('#leave-full');
const touchPointer = matchMedia('(pointer: coarse)');
const portraitView = matchMedia('(orientation: portrait)');
let nativeFullscreen = false;
let changingView = false;
const storyAction=document.querySelector('#story-action');
const storyResult=document.querySelector('#story-result');
const resultScore=document.querySelector('#result-score');
const resultButtons=[document.querySelector('#result-replay'),document.querySelector('#result-exit')];
let resultChoice=0;
