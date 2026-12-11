'use strict';
(()=>{
 const duration=30000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 function stateAt(ms){
  const seconds=clamp(Number(ms)||0,0,duration-.001)/1000,command=seconds>=4.8&&seconds<24.8,node=seconds>=8&&seconds<25.7,driver=seconds>=11&&seconds<26.5,plate=seconds>=11.5&&seconds<26.5;
  let step=seconds<4?1:seconds<8?2:seconds<11?3:seconds<16?4:seconds<24?5:seconds<25.7?2:seconds<26.5?3:seconds<28?4:5;
  const mist=seconds<16?0:seconds<26.5?1:clamp((28-seconds)/1.5,0,1),pressStart=seconds<24?4:24,pressAge=seconds-pressStart,press=ease(pressAge/.8),pointerVisible=pressAge>=0&&pressAge<3,ripple=pressAge>=.8&&pressAge<1.8?(pressAge-.8)/1:-1;
  const sending=(seconds>=4.8&&seconds<8)||(seconds>=24.8&&seconds<25.7),sendAge=seconds<24?seconds-4.8:seconds-24.8,sendDuration=seconds<24?3.2:.9;
  let caption;
  if(seconds<4)caption='棉芯透過毛細作用，把水送到頂部霧化片。';
  else if(seconds<8)caption=command?'MixIO送出開啟指令，等待NodeMCU接收。':'在MixIO按下開啟按鈕。';
  else if(seconds<11)caption='NodeMCU收到開啟指令，控制驅動電路。';
  else if(seconds<16)caption='驅動電路產生高頻訊號，令霧化片快速振動。';
  else if(seconds<24)caption='霧化片把水分散成微細液態水滴，形成水霧。';
  else if(seconds<25.7)caption=command?'在MixIO按下關閉按鈕。':'MixIO送出關閉指令。';
  else if(seconds<26.5)caption='NodeMCU收到關閉指令，停止驅動電路。';
  else if(seconds<28)caption='驅動電路停止，霧化片停止振動。';
  else caption='停止驅動後，加濕器便停止產生水霧。';
  return {seconds,step,command:Number(command),node:Number(node),driver:Number(driver),plate:Number(plate),mist,moisture:clamp(seconds/4,0,1),pointerVisible,pointerX:1600-175*press,pointerY:625-150*press,ripple,sending,commandX:1285-145*ease(sendAge/sendDuration),caption,progress:seconds/30};
 }
 window.ExhibitAnimation={duration,stateAt};
})();