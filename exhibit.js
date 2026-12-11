'use strict';
(()=>{
 const $=s=>document.querySelector(s),video=$('#animation'),mqtt=$('#mqttScene'),overlay=$('#startOverlay'),play=$('#playButton'),full=$('#fullButton'),status=$('#status'),timeline=window.ExhibitTimeline;
 let scene='principle',userPaused=false,idleTimer,lock=null,raf=0,lastStamp=0,lastPaint=0,mqttElapsed=0,paintKey='',completedCycles=0;
 video.muted=true;video.defaultMuted=true;video.loop=false;
 function reveal(){document.body.classList.remove('is-idle');clearTimeout(idleTimer);if(!userPaused&&overlay.hidden)idleTimer=setTimeout(()=>document.body.classList.add('is-idle'),3000);}
 async function keepAwake(){if(!('wakeLock'in navigator)||document.visibilityState!=='visible'||userPaused)return;try{if(lock&&!lock.released)return;lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;});}catch(e){}}
 function controls(){document.body.dataset.playing=String(!userPaused);play.textContent=userPaused?'播放':'暫停';play.setAttribute('aria-label',userPaused?'繼續輪播':'暫停輪播');if(userPaused){clearTimeout(idleTimer);document.body.classList.remove('is-idle');}else reveal();}
 function paintMQTT(){
  const state=timeline.stateAt(mqttElapsed),key=[state.step,state.command,state.physical,state.platform,state.focus].join(':');
  mqtt.dataset.step=String(state.step);mqtt.dataset.command=String(state.command);mqtt.dataset.physical=String(state.physical);mqtt.dataset.platform=String(state.platform);
  $('#commandPacket').setAttribute('transform','translate('+state.forwardX.toFixed(1)+' 552)');$('#commandPacket').setAttribute('visibility',state.forwardVisible?'visible':'hidden');
  $('#returnPacket').setAttribute('transform','translate('+state.returnX.toFixed(1)+' 778)');$('#returnPacket').setAttribute('visibility',state.returnVisible?'visible':'hidden');$('#journeyProgress').setAttribute('width',(1920*state.progress).toFixed(1));
  if(key===paintKey)return;paintKey=key;
  $('#switchTrack').setAttribute('fill',state.command?'#087f8c':'#a9b7bf');$('#switchKnob').setAttribute('cx',state.command?'212':'144');$('#switchReadout').textContent=state.command?'開啟 · 1':'關閉 · 0';
  $('#platformLed').classList.toggle('is-on',Boolean(state.platform));$('#physicalLed').classList.toggle('is-on',Boolean(state.physical));$('#physicalMist').classList.toggle('is-on',Boolean(state.physical));$('#mistReadout').textContent=state.physical?'D5：噴霧':'D5：停霧';
  $('#commandPacketText').textContent='button：'+state.command;$('#returnPacketText').textContent='led：'+state.command;$('#journeyCaption').textContent=state.caption;
  for(const name of ['platform','broker','board'])$('#'+name+'Card').classList.toggle('is-active',state.focus===name);
  document.querySelectorAll('#journeySteps [data-step]').forEach(g=>{g.classList.toggle('is-active',Number(g.dataset.step)===state.step);g.classList.toggle('is-done',Number(g.dataset.step)<state.step);});
 }
 function stopFrames(){if(raf)cancelAnimationFrame(raf);raf=0;lastStamp=0;lastPaint=0;}
 function frame(now){raf=0;if(scene!=='mqtt'||userPaused||document.hidden){lastStamp=0;return;}if(lastStamp)mqttElapsed+=Math.max(0,Math.min(250,now-lastStamp));lastStamp=now;if(mqttElapsed>=timeline.duration){completedCycles++;document.body.dataset.completedCycles=String(completedCycles);startPrinciple(true);return;}if(!lastPaint||now-lastPaint>=32){paintMQTT();lastPaint=now;}raf=requestAnimationFrame(frame);}
 function startFrames(){if(!raf&&!userPaused&&!document.hidden){lastStamp=0;raf=requestAnimationFrame(frame);}}
 async function startPrinciple(reset){stopFrames();scene='principle';document.body.dataset.scene=scene;video.hidden=false;mqtt.hidden=true;if(reset)video.currentTime=0;controls();if(userPaused)return;try{video.muted=true;await video.play();if(scene!=='principle'){video.pause();return;}overlay.hidden=true;$('#directLink').hidden=true;keepAwake();reveal();}catch(e){overlay.hidden=false;$('#startTitle').textContent='加濕器霧化原理';$('#startButton').textContent='開始展示';}}
 function startMQTT(){stopFrames();scene='mqtt';document.body.dataset.scene=scene;video.pause();video.hidden=true;mqtt.hidden=false;overlay.hidden=true;mqttElapsed=0;paintKey='';paintMQTT();controls();keepAwake();startFrames();}
 function resume(){userPaused=false;controls();if(scene==='principle')startPrinciple(false);else{startFrames();keepAwake();}}
 function pause(){userPaused=true;video.pause();stopFrames();controls();if(lock&&!lock.released)lock.release().catch(()=>{});}
 video.addEventListener('ended',()=>{if(scene==='principle')startMQTT();});
 video.addEventListener('error',()=>{if(scene!=='principle')return;overlay.hidden=false;$('#startTitle').textContent='影片未能載入';$('#startButton').textContent='重新載入';$('#directLink').hidden=false;});
 $('#startButton').addEventListener('click',()=>{if(video.error)video.load();resume();});play.addEventListener('click',()=>userPaused?resume():pause());
 $('#nextButton').addEventListener('click',()=>{userPaused=false;if(scene==='principle')startMQTT();else startPrinciple(true);});
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();keepAwake();}catch(e){status.textContent='可按F11進入瀏覽器全螢幕。';}reveal();});document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'離開全螢幕':'全螢幕展示';reveal();});
 for(const name of ['pointermove','pointerdown','keydown'])document.addEventListener(name,reveal,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(scene==='mqtt')stopFrames();return;}if(!userPaused){if(scene==='principle'&&video.paused)startPrinciple(false);else if(scene==='mqtt')startFrames();keepAwake();}});
 document.body.dataset.completedCycles='0';startPrinciple(false);
})();