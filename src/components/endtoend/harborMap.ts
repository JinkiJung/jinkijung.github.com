import type { Vector3 } from 'three';

export type Observation = {
  ship: Vector3;
  whale: Vector3;
  moored: Vector3;
  sailing: Vector3;
  heading: number;
  ownHeading: number;
  pierAngle: number;
  pierZ: number;
};

// Decorative controls on the miniature phone. The whole device toggles zoom.
const controls = [
  new Path2D('M-7 -9 A7 7 0 1 0 7 -9 A7 7 0 1 0 -7 -9 M-13 16 Q-13 3 0 3 Q13 3 13 16 Z M-16 -12 A6 6 0 1 0 -16 0 M-24 14 Q-24 5 -17 5 M16 -12 A6 6 0 1 1 16 0 M24 14 Q24 5 17 5'),
  new Path2D('M-20 19 L-17 8 A23 18 0 1 1 -6 14 Z M-9 -5 H9 M-9 3 H3'),
  new Path2D('M-21 -12 L-7 -19 L7 -12 L21 -19 V12 L7 19 L-7 12 L-21 19 Z M-7 -19 V12 M7 -12 V19'),
  new Path2D('M-19 -8 H-7 L14 -17 V12 L-7 5 H-19 Z M-7 -8 V5 M-14 5 L-10 18 H-3 L-7 5 M21 -8 Q25 -3 21 3'),
  new Path2D('M-16 0 A16 16 0 1 0 16 0 A16 16 0 1 0 -16 0 M-6 0 A6 6 0 1 0 6 0 A6 6 0 1 0 -6 0 M0 -17 V-22 M0 17 V22 M-17 0 H-22 M17 0 H22 M12 12 L16 16 M-12 -12 L-16 -16 M12 -12 L16 -16 M-12 12 L-16 16'),
];
const whale = new Path2D('M-23 -3 Q-12 -15 1 -5 Q12 5 15 -5 Q6 -7 7 -16 Q15 -16 18 -11 Q21 -17 27 -16 Q27 -7 20 -5 Q17 15 -4 14 Q-21 13 -23 -3 Z');

function drawControls(ctx:CanvasRenderingContext2D) {
  ctx.save();
  ctx.fillStyle='#142c42';
  ctx.beginPath();ctx.arc(330,40,10,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#c2fbfd';
  ctx.beginPath();ctx.roundRect(32,1310,596,92,46);ctx.fill();
  ctx.fillStyle='#9eebee';
  ctx.beginPath();ctx.roundRect(266,1316,128,80,40);ctx.fill();
  ctx.lineWidth=5;ctx.lineJoin='round';ctx.lineCap='round';
  controls.forEach((icon,i)=>{
    ctx.save();
    ctx.translate(330+(i-2)*116,1356);
    ctx.strokeStyle=i===2?'#00afc5':'#00262b';
    ctx.stroke(icon);
    ctx.restore();
  });
  ctx.restore();
}

// Project the miniature harbor's X/Z coordinates onto the chart.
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
  let last=-1;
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
    boat(data.ship,data.ownHeading,'#2dc4d1');
    ctx.save();
    ctx.translate(px(data.whale.x),py(data.whale.z)-37);
    ctx.fillStyle='#79e6c9';ctx.strokeStyle='white';ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(0,0,34,0,2*Math.PI);ctx.fill();ctx.stroke();
    ctx.fillStyle='#103b55';ctx.fill(whale);
    ctx.fillStyle='white';ctx.beginPath();ctx.arc(-13,1,2.4,0,2*Math.PI);ctx.fill();
    ctx.restore();
    drawControls(ctx);
  }
  return {
    update(data:Observation,t:number,visible:boolean){
      if(!visible){
        if(!button.hidden)button.setAttribute('aria-pressed','false');
        button.hidden=true;last=-1;return;
      }
      button.hidden=false;
      if(last>=0 && t>=last && t-last<.1)return;
      paint(data);last=t;
    },
    dispose(){button.remove();}
  };
}
