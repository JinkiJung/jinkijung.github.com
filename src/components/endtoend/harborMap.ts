import type { Vector3 } from 'three';

export const radarRange=8.7;
export const radarRings=[4.15,5.65,7.15];
export type Observation = {
  ship: Vector3;
  whale: Vector3;
  moored: Vector3;
  sailing: Vector3;
  heading: number;
  ownHeading: number;
  scan: number;
  pierAngle: number;
  pierZ: number;
};

// Pixels in the supplied phone capture. Project world X/Z directly onto the chart.
export function mountChart(host:HTMLElement) {
  const button=document.createElement('button');
  button.className='chatsea-phone';
  button.hidden=true;
  button.setAttribute('aria-label','Enlarge or reduce Ch@tSea harbor map');
  button.setAttribute('aria-pressed','false');
  button.onclick=()=>button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
  const chart=document.createElement('canvas');
  chart.width=660;chart.height=1434;
  button.append(chart);host.append(button);
  const ctx=chart.getContext('2d')!;
  const capture=new Image();
  capture.src='/images/e2e/chatsea.png';
  let last=-1;
  let current:Observation|undefined;
  function paint(data:Observation) {
    const scale=36;
    const px=(x:number)=>330+(x-16)*scale;
    const py=(z:number)=>720+(z-1)*scale;
    ctx.fillStyle='#81deea';ctx.fillRect(0,0,660,1434);
    ctx.save();
    ctx.translate(px(0),py(data.pierZ));
    ctx.scale(scale,scale);ctx.rotate(-data.pierAngle);
    ctx.fillStyle='#e4e1dc';
    ctx.fillRect(-23,-30,54,32.5);
    ctx.fillRect(23,-3,14,14);
    ctx.fillStyle='#fff';
    for(let i=-9;i<3;i+=2.6)ctx.fillRect(0,i,34,.11);
    for(let i=1;i<30;i+=2.8)ctx.fillRect(i,-14,.12,15.5);
    ctx.fillRect(23.8,0,.14,10);
    ctx.fillStyle='#dedbd6';
    for(let row=0;row<3;row++){
      const z=1+4.5*row;
      ctx.fillRect(17,z-.26,6,.52);
      for(let j=0;j<5;j++)ctx.fillRect(17.32+j*1.1,z+.34,.76,1.99);
    }
    ctx.restore();
    ctx.fillStyle='#e4e1dc';ctx.beginPath();ctx.arc(px(13),py(-5.6),1.74*scale,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#696967';ctx.font='500 29px sans-serif';ctx.fillText('Marina',404,293);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px(13),py(-5.6),19,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#eb7059';ctx.fillRect(px(13)-7,py(-5.6)-12,14,24);
    function boat(at:Vector3,angle:number,color='#008aff') {
      ctx.save();ctx.translate(px(at.x),py(at.z));ctx.rotate(-angle);
      ctx.fillStyle='#023767';ctx.beginPath();ctx.moveTo(-42,-17);
      ctx.bezierCurveTo(12,-28,37,-17,48,0);
      ctx.bezierCurveTo(37,17,12,28,-42,17);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(0,0,16.5,0,Math.PI*2);
      ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.restore();
    }
    boat(data.moored,-Math.PI/2+data.pierAngle);
    boat(data.sailing,data.heading);
    const x=px(data.ship.x),y=py(data.ship.z);
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radarRange*scale,-.8,.5);ctx.closePath();
    ctx.fillStyle='#baffed55';ctx.fill();
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radarRange*scale,-data.scan,-data.scan+.26);ctx.closePath();
    ctx.fillStyle='#ffffff70';ctx.fill();
    ctx.strokeStyle='#d4fff8';ctx.lineWidth=2;
    for(const distance of radarRings){
      ctx.beginPath();ctx.arc(0,0,distance*scale,-.8,.5);ctx.stroke();
    }
    ctx.restore();
    boat(data.ship,data.ownHeading,'#2dc4d1');
    if(!capture.naturalWidth)return;
    // Reuse only the controls and wildlife symbol, never the Long Beach map.
    function crop(x:number,y:number,w:number,h:number,r=0) {
      ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
      ctx.drawImage(capture,x,y,w,h,x,y,w,h);ctx.restore();
    }
    crop(0,0,660,83);crop(22,95,145,71);crop(258,187,145,40,20);
    crop(480,93,66,66,33);crop(564,93,66,66,33);
    crop(576,1131,60,61,30);crop(0,1203,660,231);
    ctx.drawImage(capture,154,772,72,79,px(data.whale.x)-36,py(data.whale.z)-78,72,79);
  }
  capture.onload=()=>{if(current)paint(current);};
  return {
    update(data:Observation,t:number,visible:boolean){
      if(!visible){
        if(!button.hidden)button.setAttribute('aria-pressed','false');
        button.hidden=true;last=-1;return;
      }
      button.hidden=false;current=data;
      if(last>=0 && t>=last && t-last<.1)return;
      paint(data);last=t;
    },
    dispose(){capture.onload=null;button.remove();}
  };
}
