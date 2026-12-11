'use strict';
(()=>{
 const HALF=17000,DURATION=HALF*2,bounds=[3000,6000,10000,13000,17000];
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function stateAt(milliseconds){
  const elapsed=Math.max(0,Math.min(DURATION-.001,Number(milliseconds)||0)),half=Math.floor(elapsed/HALF),local=elapsed-half*HALF,command=half===0?1:0,previous=1-command;
  const index=bounds.findIndex(end=>local<end),step=index+1,start=index===0?0:bounds[index-1],phaseTime=local-start,travel=ease(phaseTime/1100),physical=step>=3?command:previous,received=step===5&&phaseTime>=1100,platform=received?command:previous;
  const value=String(command),word=command?'開啟':'關閉',level=command?'高':'低';
  const captions=[
   'MixIO發布button＝'+value+'，送出'+word+'指令。',
   'MQTT Broker把指令轉發給已訂閱button的NodeMCU。',
   'NodeMCU把D5、D6設為'+level+'電平：'+(command?'加濕器噴霧，實體LED亮起。':'加濕器停霧，實體LED熄滅。'),
   'NodeMCU發布led＝'+value+'，把開關狀態傳回Broker。',
   received?'MixIO收到led＝'+value+'，平台指示燈'+(command?'亮起。':'熄滅。'):'Broker將led＝'+value+'轉回MixIO平台。'
  ];
  return {step,command,physical,platform,phaseTime,progress:elapsed/DURATION,forwardVisible:step<=3,returnVisible:step>=4,forwardX:step===1?640+160*travel:step===2?800+440*travel:1240,returnX:step===4?1700-740*travel:960-680*travel,focus:step===1?'platform':step===2?'broker':step===3?'board':step===4?'broker':received?'platform':'broker',caption:captions[index]};
 }
 window.ExhibitTimeline={duration:DURATION,stateAt};
})();