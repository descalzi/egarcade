// EG Arcade engine: input. Keyboard actions, the touch joystick and held keys.
// `pressed` holds actions pressed since the last frame; down(action) is true while held.
const controls = new Map([
  ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowUp','up'],['KeyW','up'],['ArrowDown','down'],['KeyS','down'],
  ['Space','jump'],['KeyJ','attack'],['KeyX','attack'],['KeyR','restart']
]);
const held = new Set();
const pressed = new Set();
const joystick = document.querySelector('#joystick');
let stickPointer = null;
let stickX = 0, stickY = 0;

function resetStick(){
  const pointer=stickPointer;
  stickPointer=null;
  stickX=stickY=0;
  joystick.style.removeProperty('--stick-x');
  joystick.style.removeProperty('--stick-y');
  if(pointer!==null&&joystick.hasPointerCapture(pointer))joystick.releasePointerCapture(pointer);
}

function aimStick(event){
  const bounds=joystick.getBoundingClientRect();
  const x=event.clientX-(bounds.left+bounds.width/2);
  const y=event.clientY-(bounds.top+bounds.height/2);
  // In the portrait fallback the entire play view is rotated clockwise.
  const rotated=portraitView.matches&&cabinet.hasAttribute('data-immersive');
  const localX=rotated?y:x;
  const localY=rotated?-x:y;
  const travel=bounds.width*.29;
  const distance=Math.hypot(localX,localY);
  const visualScale=distance?Math.min(1,travel/distance):0;
  joystick.style.setProperty('--stick-x',localX*visualScale+'px');
  joystick.style.setProperty('--stick-y',localY*visualScale+'px');
  const strength=clamp((distance/travel-.14)/.86,0,1);
  const movementScale=distance?strength/distance:0;
  stickX=localX*movementScale;
  stickY=localY*movementScale;
}

joystick.addEventListener('pointerdown',event=>{
  if(stickPointer!==null||!state||paused||event.button!==0)return;
  event.preventDefault();
  stickPointer=event.pointerId;
  joystick.setPointerCapture(event.pointerId);
  aimStick(event);
});
joystick.addEventListener('pointermove',event=>{
  if(event.pointerId===stickPointer)aimStick(event);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  joystick.addEventListener(type,event=>{
    if(event.pointerId===stickPointer)resetStick();
  });
}
portraitView.addEventListener('change',resetStick);

function clearInput(){
  resetStick();
  held.clear();
  pressed.clear();
  for(const key of touch.querySelectorAll('[data-key]'))delete key.dataset.held;
}
function down(action){
  return [...held].some(code=>controls.get(code)===action);
}
