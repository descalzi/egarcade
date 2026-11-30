// Usage: node tools/replay/run.js <docsDir> <outFile> [desktop|touch] [page]
// page is the play page under docs, play/ (The Big Reveal) by default.
// Plays The Big Reveal end to end with a deterministic bot and records a trace:
// a hash of every fourth frame, every Web Audio call, analytics page views and page state.
// The bot refills hearts and nudges itself next to enemies when a section drags on,
// so a run always reaches the end. Needs Node, Playwright with Chromium, and Python 3.
const {chromium}=require('playwright');
const {spawn}=require('child_process');
const fs=require('fs');
const path=require('path');
const [docs,out,variant='desktop',playPage='play/']=process.argv.slice(2);
const port=8100+Math.floor(Math.random()*800);

(async()=>{
  const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:docs,stdio:'ignore'});
  await new Promise(r=>setTimeout(r,800));
  const browser=await chromium.launch();
  const touch=variant==='touch';
  const context=await browser.newContext(touch?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:1280,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push('pageerror '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console '+m.text());});
  page.on('requestfailed',r=>errors.push('requestfailed '+r.url()));
  page.on('response',r=>{if(r.status()>=400)errors.push('http '+r.status()+' '+r.url());});
  await page.addInitScript({path:path.join(__dirname,'init.js')});
  await page.goto(`http://127.0.0.1:${port}/${playPage}`);
  await page.waitForFunction(()=>!document.querySelector('[data-hero="rust"]').disabled,null,{timeout:20000});
  await page.evaluate(()=>{
    const log=window.__log;
    const hashData=data=>{let h=2166136261;const u=new Uint32Array(data.buffer);for(let i=0;i<u.length;i++){h^=u[i];h=Math.imul(h,16777619);}return (h>>>0).toString(16);};
    const hashCanvas=c=>hashData(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
    const hashImage=img=>{if(!img.complete||!img.naturalWidth)return 'none';const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);return c.width+'x'+c.height+':'+hashCanvas(c);};
    window.__hashImage=hashImage;
    let lastDom='';
    window.__record=(tag='')=>{
      const q=s=>document.querySelector(s);
      const dom=JSON.stringify({
        status:q('#status').textContent,clear:q('#status').dataset.clear,
        hidden:['#character-select','.screen','#mission-bubble','#game-over','#story-action','#story-result','#touch','#pause','#style','#expand','#mobile-pause','#mobile-replay','.controls'].map(s=>q(s).hidden?0:1).join(''),
        play:q('#play').textContent,pause:q('#pause').textContent,action:q('#story-action').textContent,
        mission:[q('#mission-speaker').textContent,q('#mission-text').textContent,q('#mission-art').alt,q('#mission-bubble').dataset.hero,q('#mission-bubble').dataset.panel],
        score:q('#result-score').textContent,dim:document.body.hasAttribute('data-dim'),
        immersive:q('.screen').hasAttribute('data-immersive'),label:q('#screen').getAttribute('aria-label'),
        mobilePause:q('#mobile-pause .screen-reader-only').textContent,mobileReplay:q('#mobile-replay .screen-reader-only').textContent,
        sound:[...document.querySelectorAll('[data-sound]')].map(b=>b.textContent+b.getAttribute('aria-pressed')).join(','),
        focus:document.activeElement?.id||document.activeElement?.className||'',
        url:location.pathname
      });
      if(dom!==lastDom){log.push('DOM '+window.__frames+' '+dom);lastDom=dom;
        if(!q('#mission-bubble').hidden)log.push('ART '+hashImage(q('#mission-art')));}
      log.push('F'+window.__frames+' '+tag+hashCanvas(q('#screen')));
    };
    // Title screen surfaces.
    log.push('PORTRAITS '+[...document.querySelectorAll('canvas.portrait,canvas.pixel-text')].map(hashCanvas).join(','));
    log.push('SELECTBG '+getComputedStyle(document.querySelector('#character-select')).backgroundImage.length);
  });
  const step=async(n,every=4)=>{for(let i=0;i<n;i+=every)await page.evaluate(k=>{window.__advance(k);window.__record();},Math.min(every,n-i));};
  const key=async(code,keyName=code)=>page.evaluate(([c,k])=>{
    window.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:k,bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:k,bubbles:true}));
  },[code,keyName]);

  await step(30);
  // Sound toggles (saved in localStorage).
  for(const s of ['music','fx','music','fx'])await page.click(`[data-sound="${s}"]`);
  await page.evaluate(()=>window.__log.push('STORAGE '+localStorage.getItem('egarcade-music')+localStorage.getItem('egarcade-fx')));
  await step(20);
  await page.click(touch?'[data-hero="teal"]':'[data-hero="rust"]');
  await step(40);
  // Install the bot.
  await page.evaluate(()=>{
    const send=(type,code,key=code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key,bubbles:true}));
    const heldKeys=new Set();
    const hold=codes=>{for(const c of [...heldKeys])if(!codes.includes(c)){send('keyup',c);heldKeys.delete(c);}
      for(const c of codes){send('keydown',c);heldKeys.add(c);}};
    let tick=0,sectionFrames=0,lastSection=-1;
    window.__botOn=true;
    window.__cheat=true;
    window.__bot=()=>{
      if(!window.__botOn||typeof state==='undefined'||!state)return;
      tick++;
      const s=state,h=s.hero;
      if(s.section!==lastSection){lastSection=s.section;sectionFrames=0;}
      sectionFrames++;
      if(window.__cheat&&h.hearts<=2)h.hearts=5;
      if(!document.querySelector('#mission-bubble').hidden){hold([]);if(tick%45===0){send('keydown','Enter','Enter');send('keyup','Enter','Enter');}return;}
      if(!document.querySelector('#story-action').hidden){hold([]);if(tick%30===0){send('keydown','KeyJ');send('keyup','KeyJ');}return;}
      if(['countdown','reveal','complete','gameOver','finale'].includes(s.phase)||s.fuseAction){hold([]);return;}
      if(window.__cheat&&sectionFrames>1500&&sectionFrames%300===0){
        const t=s.enemies.find(z=>z.hp>0&&z.rise!==-1&&(!z.boss||z.phase==='recover'));
        if(t){t.hp=Math.min(t.hp,1);h.x=Math.max(20,Math.min(460,t.x-22*(t.x>240?1:-1)));h.y=t.y;h.z=0;h.vz=0;}
      }
      const alive=s.enemies.filter(z=>z.hp>0);
      const keys=[];
      let attack=false;
      if(s.phase==='fuse'||s.phase==='switch'){keys.push('ArrowRight');if(h.y>200)keys.push('ArrowUp');}
      else if(alive.length){
        const t=alive.reduce((a,b)=>Math.abs(b.x-h.x)<Math.abs(a.x-h.x)?b:a);
        const dx=t.x-h.x,dy=t.y-h.y;
        const want=24;
        if(Math.abs(dy)>4)keys.push(dy>0?'ArrowDown':'ArrowUp');
        if(Math.abs(dx)>want+6)keys.push(dx>0?'ArrowRight':'ArrowLeft');
        else if(Math.abs(dx)<want-10)keys.push(dx>0?'ArrowLeft':'ArrowRight');
        else if(Math.sign(dx)!==h.face)keys.push(dx>0?'ArrowRight':'ArrowLeft');
        attack=Math.abs(dx)<want+14&&Math.abs(dy)<10&&t.rise!==-1;
      }else if(s.cleared){keys.push('ArrowRight');}
      else if(s.bonus?.item){const dx=s.bonus.item.x-h.x,dy=s.bonus.item.y-h.y;if(Math.abs(dx)>4)keys.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>3)keys.push(dy>0?'ArrowDown':'ArrowUp');}
      else if(s.bonus){if(tick%40===0){send('keydown','Space');send('keyup','Space');}if(tick%40===8){send('keydown','KeyJ');send('keyup','KeyJ');}}
      else{keys.push('ArrowRight');}
      if(keys.some(k=>k==='ArrowLeft'||k==='ArrowRight')&&h.x===window.__lastX&&!h.swing)window.__stall=(window.__stall||0)+1;else window.__stall=0;
      window.__lastX=h.x;
      if(window.__stall>15)window.__detour=40;
      if(window.__detour>0){window.__detour--;for(let i=keys.length-1;i>=0;i--)if(keys[i]==='ArrowUp'||keys[i]==='ArrowDown')keys.splice(i,1);keys.push(h.y<221?'ArrowUp':'ArrowDown');}
      hold(keys);
      if(attack&&tick%9===0){send('keydown','KeyJ');send('keyup','KeyJ');}
      if(tick%173===0){send('keydown','Space');send('keyup','Space');}
      if(tick%173===6){send('keydown','KeyJ');send('keyup','KeyJ');}
    };
  });
  // Play through, with a pause and resume part way.
  let paused=false;
  for(let chunk=0;chunk<4000;chunk++){
    await step(40);
    const st=await page.evaluate(()=>({phase:state?.phase,section:state?.section,frames:window.__frames}));
    if(!paused&&st.section===3){paused=true;await key('Escape');await step(30);await key('Escape');}
    if(st.phase==='complete')break;
    if(st.frames>60000)break;
  }
  await step(120);
  const end=await page.evaluate(()=>({phase:state?.phase,section:state?.section,score:state?.score,frames:window.__frames}));
  console.log('end of run',JSON.stringify(end));
  // Play again from the result card, then lose on purpose.
  await key('Enter','Enter');
  await step(60);
  await page.evaluate(()=>{window.__cheat=false;state.hero.hearts=1;});
  for(let i=0;i<200;i++){await step(40);if(await page.evaluate(()=>state?.phase==='gameOver'))break;}
  await step(30);
  await page.click('#game-over-restart');
  await step(60);
  await key('KeyR');
  await step(30);
  await page.evaluate(()=>{window.__botOn=false;});
  await page.click(touch?'#mobile-pause':'#pause');
  await step(20);
  if(touch){await page.click('#leave-full').catch(()=>{});await step(20);}
  await page.click('#style');
  await step(30);
  const log=await page.evaluate(()=>window.__log);
  fs.writeFileSync(out,log.join('\n')+'\n'+errors.map(e=>'ERR '+e).join('\n')+'\n');
  console.log('lines',log.length,'errors',errors.length,errors.slice(0,5));
  await browser.close();
  server.kill();
})().catch(e=>{console.error(e);process.exit(1);});
