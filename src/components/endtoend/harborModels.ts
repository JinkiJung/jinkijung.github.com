import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const navy = 0x17304a, white = 0xfff8e7, orange = 0xff6429, gold = 0xffbc32;
const teal = 0x008889, red = 0xde4234, blue = 0x327dcc, glass = 0x245477;
const vec = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
type Parent = T.Object3D;

// Bake each rigid assembly into a single draw call, with colors per vertex.
function assembly(parent:Parent) {
  const parts:T.BufferGeometry[] = [];
  const add = (geo:T.BufferGeometry, color:number,x:number,y:number,z:number) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute('uv');
    const colors = new Float32Array(g.attributes.position.count * 3);
    const c = new T.Color(color);
    for(let i=0;i<colors.length;i+=3) c.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(g.translate(x,y,z));
  };
  const box = (x:number,y:number,z:number,w:number,h:number,d:number,c:number,r=0) =>
    add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),c,x,y,z);
  const cylinder = (x:number,y:number,z:number,r:number,h:number,c:number,top=r) =>
    add(new T.CylinderGeometry(top,r,h,16),c,x,y,z);
  const ball = (x:number,y:number,z:number,w:number,h:number,d:number,c:number) =>
    add(new T.SphereGeometry(1,16,10).scale(w,h,d),c,x,y,z);
  const rod = (a:number[],b:number[],r:number,c:number) => {
    const start = new T.Vector3().fromArray(a), end = new T.Vector3().fromArray(b);
    const direction = end.clone().sub(start);
    const g = new T.CylinderGeometry(r,r,direction.length(),8);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),direction.normalize()));
    const mid = start.lerp(end,.5);
    add(g,c,mid.x,mid.y,mid.z);
  };
  function finish() {
    const mesh = new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
    parts.forEach(p=>p.dispose());
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  return {add,box,cylinder,rod,ball,finish};
}

function ship(parent:Parent,x:number,z:number,scale:number,yaw:number,color:number,kind:'cargo'|'tug'|'ferry') {
  const {add,box,cylinder,rod,finish}=assembly(parent);
  const outline = new T.Shape();
  outline.moveTo(-2.6,-.78);
  outline.lineTo(1.34,-.78);
  outline.quadraticCurveTo(2.36,-.77,2.94,0);
  outline.quadraticCurveTo(2.36,.77,1.34,.78);
  outline.lineTo(-2.6,.78);
  outline.closePath();
  function layer(y:number,h:number,c:number,s:number) {
    const g=new T.ExtrudeGeometry(outline,{depth:h,bevelSegments:2,bevelSize:.045,bevelThickness:.035});
    add(g.rotateX(-Math.PI/2).scale(s,1,s),c,0,y,0);
  }
  layer(-.06,.22,red,.97); layer(.18,.49,color,1); layer(.68,.055,white,1.01); layer(.744,.04,0x739295,.96);
  for (const side of [-1,1]) {
    for(let i=0;i<7;i++) box(-2.25+i*.5,.51,side*.826,.21,.095,.024,white);
    for(let i=0;i<11;i++) cylinder(-2.48+i*.39,.9,side*.72,.018,.28,white);
    rod([-2.48,1.04,side*.72],[1.42,1.04,side*.72],.021,white);
    rod([1.42,1.04,side*.72],[2.73,1.04,0],.021,white);
  }
  const bridge=kind==='tug'?-.18:-1.72;
  const length=kind==='ferry'?3.55:1.18;
  const center=kind==='ferry'?-.39:bridge;
  box(center,1.13,0,length,.75,1.32,white,.055);
  for(const side of [-1,1]) for(let i=0;i<length-.2;i+=.31)
    box(center-length/2+.17+i,1.26,side*.665,.2,.21,.02,glass);
  box(bridge,1.56,0,1.36,.11,1.67,white,.03);
  box(bridge,1.81,0,1.16,.48,1.38,white,.04);
  box(bridge,1.85,0,1.2,.25,1.4,glass,.03);
  for(let i=-2;i<=2;i++) box(bridge+i*.26,1.85,0,.035,.29,1.42,white);
  box(bridge,2.09,0,1.38,.105,1.64,white,.035);
  cylinder(bridge,2.51,0,.044,.85,navy);
  box(bridge,2.8,0,.55,.065,.08,white);
  cylinder(bridge-.34,2.3,0,.145,.4,orange);
  cylinder(bridge-.34,2.53,0,.15,.1,navy);
  cylinder(2.26,.95,0,.085,.34,navy);
  if(kind==='cargo') {
    const tones=[orange,blue,gold,teal,red,0x9ecbd2];
    for(let i=0;i<3;i++) for(let j=0;j<2;j++) for(let k=0;k<(i===2?1:2);k++) {
      const cx=-.52+i*.98, cy=1.03+k*.49, cz=j*.64-.32;
      const c=tones[(i*2+j+3*k)%6];
      box(cx,cy,cz,.94,.46,.6,c,.025);
      for(let n=-3;n<=3;n++) box(cx+n*.115,cy,cz+.301,.03,.38,.032,c);
    }
    // Davits, suspension cables and the enclosed rescue boat on the starboard side.
    for(const a of [-2.15,-1.21]) {
      rod([a,.76,.76],[a,1.68,.91],.052,white);
      rod([a,1.68,.91],[a,1.68,1.27],.045,white);
      rod([a,1.68,1.25],[a,1.04,1.25],.014,navy);
    }
    box(-1.68,1,1.25,1.53,.45,.61,orange,.21);
    box(-1.68,.95,1.25,1.55,.07,.625,white,.03);
    box(-1.67,1.24,1.25,.9,.18,.44,orange,.075);
    for(let i=0;i<3;i++) box(-1.94+i*.27,1.23,1.471,.18,.105,.025,navy);
  } else {
    for(let i=0;i<5;i++) add(new T.TorusGeometry(.18,.065,8,16),navy,-2+i*.78,.51,.85);
    if(kind==='ferry') box(.58,1.59,0,1.55,.18,1.22,color,.055);
    else cylinder(-1.7,.95,0,.42,.3,gold);
  }
  const hull=finish();
  hull.position.set(x,0,z); hull.rotation.y=yaw; hull.scale.setScalar(scale);
  // Thin waterline highlights follow the hull through the swell.
  for (const side of [-1,1]) {
    const path=new T.CatmullRomCurve3([vec(-3.25,0,side*1.1),vec(-1.6,0,side*.95),vec(1.24,0,side*.94),vec(2.35,0,side*.64),vec(2.98,0,0)]);
    const foam=new T.Mesh(new T.TubeGeometry(path,32,.028,5,false),new T.MeshBasicMaterial({color:0xd9fff5,transparent:true,opacity:.78}));
    foam.position.set(x,.04,z);foam.rotation.y=yaw;foam.scale.setScalar(scale);
    parent.add(foam);
  }
  return hull;
}

function training(parent:Parent) {
  const {box,rod,cylinder,ball,finish}=assembly(parent);
  box(0,.16,2.35,4.4,.4,1.88,0x50647a,.08);
  for(let i=0;i<22;i++) box(-2.1+i*.2,.397,2.35,.185,.08,1.86,i%2?0xe5ac77:0xf2c48c);
  for(const x of [-2.06,2.06]) for(const z of [1.55,3.15]) {
    cylinder(x,.34,z,.095,.78,navy); cylinder(x,.73,z,.106,.065,white);
  }
  for (const [x,c] of [[-.85,teal],[.73,blue]]) {
    const z=2.3;
    for(const side of [-1,1]) {
      box(x+side*.136,.72,z,.204,.53,.25,navy,.055);
      box(x+side*.136,.5,z+.06,.24,.14,.39,white,.04);
      rod([x+side*.25,1.39,z],[x+side*.4,1.14,z+.22],.105,c);
      rod([x+side*.4,1.14,z+.22],[x+side*.32,1.4,z+.51],.092,0xffba85);
      box(x+side*.32,1.45,z+.51,.135,.25,.15,navy,.055);
      ball(x+side*.32,1.58,z+.51,.1,.1,.1,white);
    }
    box(x,1.23,z,.58,.58,.41,c,.11);
    for(const side of [-1,1]) box(x+side*.155,1.27,z+.18,.19,.56,.14,orange,.044);
    ball(x,1.81,z,.32,.35,.325,0xffbb88);
    ball(x,1.97,z-.025,.34,.26,.35,0x392e39);
    box(x,1.87,z,.68,.155,.5,navy,.07);
    box(x,1.86,z+.252,.75,.35,.38,white,.12);
    box(x,1.865,z+.425,.63,.255,.1,navy,.08);
    box(x,1.9,z+.48,.26,.037,.016,0x67faff);
  }
  finish();
}

function phone(parent:Parent,x:number,z:number) {
  const group=new T.Group();
  parent.add(group);
  group.position.set(x,2.58,z); group.rotation.x=-.47; group.rotation.y=x*.08;
  const {box,finish}=assembly(group);
  box(0,0,0,1.53,2.83,.23,navy,.115);
  box(0,0,.105,1.38,2.66,.074,white,.036);
  box(0,1.19,.15,.43,.083,.02,navy,.01);
  const mesh=finish();
  mesh.castShadow=false;
  const screen=document.createElement('canvas');
  screen.width=256;screen.height=446;
  const ctx=screen.getContext('2d')!;
  ctx.fillStyle='#f5fcff';ctx.fillRect(0,0,256,446);
  ctx.fillStyle='#1665df';ctx.fillRect(0,0,256,86);
  ctx.font='bold 48px sans-serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText('Ch@tSea',128,60);
  for(let i=0;i<3;i++){
    const right=(i+(x>0?1:0))%2, bx=right?70:12,by=111+i*97;
    ctx.fillStyle=right?'#1673ff':'#b9dae8';
    ctx.beginPath();ctx.roundRect(bx,by,174,73,21);ctx.fill();
    ctx.fillStyle=right?'#fff':'#417399';
    ctx.fillRect(bx+20,by+20,130,10);ctx.fillRect(bx+20,by+42,86,10);
  }
  ctx.fillStyle='#a4c2cf';ctx.fillRect(24,416,160,7);
  ctx.fillStyle='#1665df';ctx.beginPath();ctx.arc(218,410,19,0,Math.PI*2);ctx.fill();
  const texture=new T.CanvasTexture(screen);texture.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(new T.PlaneGeometry(1.32,2.32),new T.MeshBasicMaterial({map:texture}));
  display.position.set(0,-.065,.154); group.add(display);
  return group;
}

function waterfront(parent:Parent) {
  const {box,rod,ball,cylinder,add,finish}=assembly(parent);
  const concrete=0xddd4bb;
  box(0,.1,0,46,.7,5,0x748897);
  box(0,.48,0,46,.22,5.08,concrete);
  box(0,.61,-.09,46,.05,2,0x8e999f);
  for(let i=-22;i<23;i++) {
    box(i,.65,0,.55,.02,.065,white);
    box(i,.56,2.54,.96,.16,.06,i%2?gold:navy);
    if(i%2) cylinder(i,.72,2.16,.105,.28,navy);
    else add(new T.TorusGeometry(.25,.085,8,18),navy,i,.24,2.55);
  }
  for(const x of [-12,-6,1,7,13]) {
    box(x,1.33,-2.1,4.6,1.51,2.48,white);
    for(const side of [-1,1]) {
      const roof=new T.BoxGeometry(4.92,.15,1.51).rotateX(side*.43);
      add(roof,x===1?0x43758c:red,x,2.39,-2.1+side*.64);
    }
    for(let n=-1;n<=1;n++) {
      box(x+n*1.45,1.17,-.85,1.17,1.14,.04,0x426482);
      for(let k=0;k<4;k++) box(x+n*1.45,.85+k*.21,-.819,1.1,.038,.022,0x7094a8);
    }
  }
  for(const x of [-10,6,15]){
    for(const i of [-1,1]) for(const j of [-1,1]){
      rod([x+i*.84,.56,1.25+j*.78],[x+i*.56,3.42,1.25+j*.53],.098,gold);
      box(x+i*.84,.76,1.25+j*.78,.42,.38,.36,navy);
    }
    box(x,3.45,1.25,1.83,.34,1.58,gold);
    box(x,3.92,1.25,.88,.67,.83,white);box(x,4,1.25,.9,.28,.86,glass);
    for(const i of [-.19,.19]){
      rod([x-1,4+i,1.27],[x+3,5+i,3.5],.082,gold);
      rod([x-.6,4,1.1],[x,5.66,1.6],.084,gold);
    }
    rod([x,5.66,1.6],[x+3,5,3.5],.038,navy);
    rod([x+2.86,4.96,3.42],[x+2.86,2.22,3.42],.024,navy);
    box(x+2.86,2.14,3.42,.26,.24,.23,gold);
  }
  for(let i=-9;i<=9;i++) {
    if([ -6,-5,3,4,8 ].includes(i)) continue;
    for(let j=0;j<(i%3?1:2);j++){
      const x=i*1.77,c=[teal,blue,red,gold,orange][(i+11+j)%5];
      box(x,.98+j*.72,1.52,1.69,.68,.79,c,.03);
      for(let n=-5;n<=5;n++)box(x+n*.14,.98+j*.72,1.92,.04,.6,.04,c);
    }
  }
  for(let i=0;i<44;i++){
    const x=i-22;
    ball(x,.6,-5,1.43,1.6+Math.sin(i*2)*.58,1.55,i%3?0x48887c:0x75a56d);
  }
  finish();
}

function beacon(parent:Parent,x:number,z:number) {
  const {box,cylinder,ball,finish}=assembly(parent);
  for(let i=0;i<24;i++) ball(Math.sin(i*1.33)*1.6,.04,Math.cos(i*1.33)*1.56,.46,.3+(i%3)*.1,.46,i%2?0x678499:0x889ca3);
  cylinder(0,.22,0,1.68,.6,0xc3bda8,1.51);
  for(let i=0;i<4;i++) cylinder(0,.91+i*.74,0,.72-.07*i,.75,i%2?red:white,.65-.07*i);
  cylinder(0,3.54,0,.78,.17,navy); cylinder(0,3.95,0,.45,.73,0xffdf7e);
  for(let i=0;i<8;i++) {
    cylinder(Math.cos(i*.785)*.45,3.94,Math.sin(i*.785)*.45,.036,.79,navy);
  }
  cylinder(0,4.5,0,.71,.5,red,.09);
  box(0,4.86,0,.06,.45,.06,navy);
  const mesh=finish();mesh.position.set(x,0,z);
}

export function buildHarbor(scene:T.Scene) {
  const stages=Array.from({length:3},(_,i)=>{
    const g=new T.Group();g.userData.stage=i;scene.add(g);return g;
  });
  const [research,standard,product]=stages;
  const ships=[ship(research,0,-.56,1.26,.22,navy,'cargo')];
  training(research);
  const phones:T.Group[]=[];
  const pulses:{dot:T.Mesh;curve:T.QuadraticBezierCurve3}[]=[];
  function connect(parent:Parent,a:T.Vector3,b:T.Vector3,lift:number,c:number) {
    const curve=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(vec(0,lift,0)),b);
    const tube=new T.Mesh(new T.TubeGeometry(curve,32,.042,6,false),new T.MeshBasicMaterial({color:c}));
    const dot=new T.Mesh(new T.SphereGeometry(.108,12,8),new T.MeshBasicMaterial({color:0xffffff}));
    parent.add(tube,dot); pulses.push({dot,curve});
  }
  const nodes=[[-2.27,1.84,.35],[.95,-2.56,-.25],[2.36,1.83,-.4]];
  nodes.forEach(([x,z,yaw],i)=>{
    ships.push(ship(standard,x,z,.58,yaw,[blue,navy,teal][i],i===1?'ferry':'tug'));
    connect(standard,vec(x,1.13,z),vec(-.35,2.18,2.07),1.15,0xfaffc8);
    const next=nodes[(i+1)%3];
    connect(standard,vec(x,1.05,z),vec(next[0],1.05,next[1]),.65,0x0b729c);
  });
  const lock=assembly(standard);
  lock.add(new T.TorusGeometry(.36,.096,10,24),white,0,3.03,.56);
  lock.box(0,2.57,.56,1.14,.9,.44,navy,.11);
  lock.ball(0,2.68,.8,.124,.124,.03,gold);
  lock.box(0,2.52,.8,.11,.23,.055,gold);
  const padlock=lock.finish();
  padlock.rotation.x=-.32;
  padlock.position.set(-.35,-.38,2.37);
  for(const side of [-1,1]) {
    const x=side*1.81,z=side*.73;
    ships.push(ship(product,x,z,.63,-.33,side===1?blue:orange,'ferry'));
    phones.push(phone(product,x,z));
    connect(product,vec(x,2.58,z),vec(-x,2.58,-z),side*.98,0xfaffea);
  }
  const pier=new T.Group();scene.add(pier);waterfront(pier);
  const light=new T.Group();scene.add(light);beacon(light,0,0);
  const wave=assembly(scene);
  let seed=142;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  for(let i=0;i<1280;i++){
    const x=random()*56-28,z=random()*48-24;
    wave.box(x,.011,z,.08+random()*.48,.01,.018+random()*.033,[0x62c6cc,0x95e6df,0x47bbc7,0xc1f7eb][i%4]);
    if(i%5===0)wave.box(x+.17,.01,z+.09,.18,.01,.022,0x98e6df);
  }
  const shimmer=wave.finish();shimmer.castShadow=false;
  const birds=assembly(scene);
  for(const [x,z] of [[-9,-3],[6,-2],[5.5,-1.4],[-8,-2.4],[-2,6],[8,10],[9,9]]) {
    for(const s of [-1,1]) {
      birds.rod([x,3,z],[x+s*.2,3.13,z],.036,white);
      birds.rod([x+s*.2,3.13,z],[x+s*.4,3.1,z-.06],.026,white);
    }
  }
  const flock=birds.finish();
  function layout(vertical:boolean,focus:number,spread:number) {
    research.position.set(vertical?-1.25:-7.87,0,vertical?-6.3:2.15);
    standard.position.set(vertical?1.18:0,0,vertical?2.73:-1.32);
    product.position.set(vertical?-.98:7.83,0,vertical?13.32:3.35);
    standard.scale.setScalar(vertical?.9:.94);
    stages.forEach((stage,i)=>{
      if (i!==focus) {
        const distance=(i-focus)*12*spread;
        if (vertical) stage.position.z+=distance;
        else stage.position.x+=distance;
      }
    });
    pier.position.set(0,0,vertical?-13.65:-9.6);pier.rotation.y=-.1;
    light.position.set(vertical?4:10.55,0,vertical?-6.38:-4.8);
    light.scale.setScalar(vertical?.68:.88);
  }
  function animate(t:number) {
    ships.forEach((s,i)=>{s.position.y=.036*Math.sin(t*1.3+i);s.rotation.x=.021*Math.sin(t+i);});
    phones.forEach((p,i)=>p.position.y=2.58+.085*Math.cos(t*1.5+i));
    pulses.forEach(({dot,curve},i)=>curve.getPoint((t*.35+i*.37)%1,dot.position));
    shimmer.position.x=.23*Math.sin(t*.64);
    flock.position.x=Math.sin(.27*t)*1.35;
  }
  return {stages,layout,animate};
}
