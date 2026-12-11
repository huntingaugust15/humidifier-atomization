'use strict';
(()=>{
 const video=document.querySelector('#animation'),overlay=document.querySelector('#startOverlay'),play=document.querySelector('#playButton'),full=document.querySelector('#fullButton'),status=document.querySelector('#status');
 let idleTimer,lock=null,lastTime=0,loopCount=0,userPaused=false;
 video.muted=true;video.defaultMuted=true;video.loop=true;
 function reveal(){document.body.classList.remove('is-idle');clearTimeout(idleTimer);if(!video.paused&&overlay.hidden)idleTimer=setTimeout(()=>document.body.classList.add('is-idle'),3000);}
 async function keepAwake(){if(!('wakeLock'in navigator)||document.visibilityState!=='visible'||userPaused)return;try{if(lock&&!lock.released)return;lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;});}catch(e){}}
 async function start(){userPaused=false;video.muted=true;try{await video.play();overlay.hidden=true;document.querySelector('#directLink').hidden=true;keepAwake();reveal();}catch(e){overlay.hidden=false;document.querySelector('#startTitle').textContent='加濕器霧化原理';document.querySelector('#startButton').textContent='開始展示';}}
 function state(){play.textContent=video.paused?'播放':'暫停';play.setAttribute('aria-label',video.paused?'播放動畫':'暫停動畫');if(video.paused){document.body.classList.remove('is-idle');clearTimeout(idleTimer);}else reveal();}
 video.addEventListener('play',state);video.addEventListener('pause',state);
 video.addEventListener('timeupdate',()=>{if(lastTime>video.duration*.65&&video.currentTime<lastTime-1){loopCount++;video.dataset.loopCount=String(loopCount);}lastTime=video.currentTime;});
 video.addEventListener('error',()=>{overlay.hidden=false;document.querySelector('#startTitle').textContent='影片未能載入';document.querySelector('#startButton').textContent='重新載入';document.querySelector('#directLink').hidden=false;});
 document.querySelector('#startButton').addEventListener('click',()=>{if(video.error)video.load();start();});
 play.addEventListener('click',()=>{if(video.paused)start();else{userPaused=true;video.pause();if(lock&&!lock.released)lock.release().catch(()=>{});}});
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();keepAwake();}catch(e){status.textContent='可按F11進入瀏覽器全螢幕。';}reveal();});
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'離開全螢幕':'全螢幕展示';reveal();});
 for(const name of ['pointermove','pointerdown','keydown'])document.addEventListener(name,reveal,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!userPaused){if(video.paused)start();else keepAwake();}});
 video.dataset.loopCount='0';state();start();
})();