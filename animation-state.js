'use strict';
(()=>{
 const duration=24000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 function stateAt(ms){
  const seconds=clamp(Number(ms)||0,0,duration-.001)/1000,command=seconds>=4.8,node=seconds>=8,driver=seconds>=11,plate=seconds>=11.5;
  const step=seconds<4?1:seconds<8?2:seconds<11?3:seconds<16?4:5,mist=seconds>=16?1:0,pressAge=seconds-4,press=ease(pressAge/.8),pointerVisible=pressAge>=0&&pressAge<3,ripple=pressAge>=.8&&pressAge<1.8?(pressAge-.8):-1;
  const sending=seconds>=4.8&&seconds<8,sendAge=seconds-4.8;
  let caption;
  if(seconds<4)caption='棉芯透過毛細作用，把水送到頂部霧化片。';
  else if(seconds<8)caption=command?'MixIO送出開啟指令，等待NodeMCU接收。':'在MixIO按下開啟按鈕。';
  else if(seconds<11)caption='NodeMCU收到開啟指令，控制驅動電路。';
  else if(seconds<16)caption='驅動電路產生高頻訊號，令霧化片快速振動。';
  else caption='霧化片把水分散成微細液態水滴，形成水霧。';
  return {seconds,step,command:Number(command),node:Number(node),driver:Number(driver),plate:Number(plate),mist,moisture:clamp(seconds/4,0,1),pointerVisible,pointerX:1600-175*press,pointerY:625-150*press,ripple,sending,commandX:1285-145*ease(sendAge/3.2),caption,progress:seconds/24};
 }
 window.ExhibitAnimation={duration,stateAt};
})();