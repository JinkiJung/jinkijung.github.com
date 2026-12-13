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

function ship(parent:Parent,x:number,z:number,scale:number,yaw:number,color:number,kind:'cargo'|'tug'|'ferry'|'training') {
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
    if(kind==='training' && side===1) {
      for(const [a,b] of [[-2.48,-1.11],[-.01,1.42],[1.42,2.73]]){
        const end=b>2?0:.738;
        rod([a,.854,.738],[b,.854,end],.005,white);
        for(let i=0;i<=9;i++) cylinder(a+(b-a)*i/9,.809,.738+(end-.738)*i/9,.004,.09,white);
      }
      continue;
    }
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
  if(kind==='cargo'||kind==='training') {
    const tones=[orange,blue,gold,teal,red,0x9ecbd2];
    for(let i=0;i<3;i++) for(let j=0;j<2;j++) for(let k=0;k<(i===2?1:2);k++) {
      if(kind==='training' && i===0)continue;
      const cx=-.52+i*.98, cy=1.03+k*.49, cz=j*.64-.32;
      const c=tones[(i*2+j+3*k)%6];
      box(cx,cy,cz,.94,.46,.6,c,.025);
      for(let n=-3;n<=3;n++) box(cx+n*.115,cy,cz+.301,.03,.38,.032,c);
    }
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

// One 0.98-unit container represents 12 m. Keep the crew, rails and rescue
// equipment in the ship's coordinate system so they share its pitch and heave.
function training(hull:Parent) {
  const deck=new T.Group();
  deck.position.set(-.56,.819,0);
  hull.add(deck);
  const rig=assembly(deck);
  rig.box(0,.003,.49,.94,.006,.36,0x356c75);
  for(const side of [-1,1]){
    rig.box(side*.46,.008,.49,.012,.005,.36,gold);
    rig.box(0,.008,.49+side*.17,.92,.005,.012,gold);
    const x=side*.38;
    rig.box(x,.02,.04,.115,.04,.26,navy);
    rig.rod([x,0,-.08],[x,.32,-.08],.018,white);
    rig.rod([x,.32,-.08],[x,.32,.15],.018,white);
    rig.rod([x,.18,-.08],[x,.32,.09],.01,white);
    rig.rod([x,.32,.15],[side*.26,.17,.15],.005,navy);
    rig.box(x,.315,.15,.045,.052,.045,gold);
  }
  for(let i=-5;i<=5;i++){
    const x=i*.1;
    rig.rod([x,0,.738],[x,.09,.738],.0035,white);
    rig.box(x,.01,.738,.018,.02,.018,navy);
  }
  for(const y of [.045,.09])rig.rod([-.55,y,.738],[.55,y,.738],.0035,white);
  rig.finish();

  function lifeboat(virtual:boolean) {
    const boat=assembly(deck);
    const shell=virtual?0x036aff:orange,trim=virtual?0x8bfcff:white;
    boat.box(0,0,0,.76,.17,.26,shell,.083);
    boat.box(0,-.012,0,.767,.022,.266,trim,.011);
    boat.box(0,.085,0,.49,.124,.215,shell,.057);
    for(let i=-2;i<=2;i++)boat.box(i*.081,.097,.106,.062,.046,.012,virtual?0x072bb6:navy,.006);
    for(const x of [-.29,.29])boat.box(x,.02,0,.024,.134,.254,trim,.01);
    const mesh=boat.finish();
    if(virtual){
      Object.assign(mesh.material,{transparent:true,opacity:.57,depthWrite:false});
      mesh.material.emissive.setHex(0x003ecb);
      mesh.castShadow=mesh.receiveShadow=false;
      mesh.scale.setScalar(.82);
      mesh.renderOrder=2;
      const ring=assembly(mesh);
      for(const radius of [.33,.39]){
        const arc=new T.TorusGeometry(radius,.004,6,64).rotateX(Math.PI/2).scale(1,1,.51);
        ring.add(arc,0x52ebff,0,-.105,0);
      }
      const glow=ring.finish();
      glow.castShadow=glow.receiveShadow=false;
      glow.material.emissive.setHex(0x00aaff);
    }
    return mesh;
  }
  lifeboat(false).position.set(0,.121,.142);
  const hologram=lifeboat(true);
  const arms:T.Mesh[]=[];
  for(const [x,c] of [[-.146,teal],[.146,blue]]) {
    const person=new T.Group();
    person.position.set(x,.006,.49);
    person.rotation.y=-x*2;
    person.scale.setScalar(1.75/12.25/1.8);
    deck.add(person);
    const {box,ball,finish}=assembly(person);
    for(const side of [-1,1]) {
      box(side*.123,.42,0,.176,.78,.21,navy,.05);
      box(side*.123,.074,.046,.188,.148,.32,0x222b41,.036);
      box(side*.123,.24,0,.18,.052,.215,white);
      const arm=assembly(person);
      arm.rod([0,0,0],[side*.084,-.32,.14],.083,c);
      arm.rod([side*.084,-.32,.14],[side*.057,-.12,.39],.067,0xffb58c);
      arm.box(side*.057,-.075,.39,.105,.24,.108,navy,.025);
      arm.ball(side*.057,.059,.39,.078,.078,.078,white);
      const pivot=arm.finish();
      pivot.position.set(side*.226,1.314,0);
      arms.push(pivot);
    }
    box(0,1.075,0,.43,.64,.29,c,.07);
    for(const side of [-1,1]){
      box(side*.12,1.13,.12,.17,.55,.13,orange,.036);
      box(side*.12,1.25,.187,.165,.067,.012,white);
    }
    ball(0,1.57,0,.155,.208,.166,0xffb68a);
    ball(0,1.689,-.02,.17,.117,.18,0x392e39);
    box(0,1.61,0,.345,.082,.37,navy,.032);
    box(0,1.61,.158,.38,.197,.193,white,.059);
    box(0,1.61,.242,.32,.14,.059,navy,.027);
    box(0,1.63,.274,.18,.024,.01,0x67faff);
    finish();
  }
  return (t:number)=>{
    arms.forEach((arm,i)=>{
      const phase=t*2.65+i*1.72;
      arm.rotation.x=-.48+.48*Math.sin(phase);
      arm.rotation.y=.35*Math.cos(phase);
    });
    hologram.position.set(0,.541+.018*Math.sin(t*1.8),.5);
    hologram.rotation.y=.27*Math.sin(t*.9);
  };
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

// The main quay, its approach roads and the two banks of the channel.
function district(parent:Parent) {
  const {box,cylinder,rod,add,finish}=assembly(parent);
  const paving=0xe2d6be, steel=0x66839a;
  function quay(x:number,z:number,w:number,d:number) {
    box(x,.12,z,w,.78,d,steel);
    box(x,.55,z,w+.08,.12,d+.08,paving);
    for(let i=1;i<w;i+=2) box(x-w/2+i,.4,z+d/2,.58,.64,.15,navy);
  }
  const trucks:((t:number)=>void)[]=[];
  function road(x:number,z:number,length:number) {
    box(x,.625,z,length,.03,2.3,0x8896a3);
    for(let i=1;i<length;i+=2)box(x-length/2+i,.65,z,.9,.02,.07,white);
    for(const dir of [-1,1]){
      const count=dir===1?4:3;
      const speed=dir*(1.45+Math.random()*.65);
      for(let i=0;i<count;i++){
        const truck=assembly(parent);
        truck.box(0,1,0,1.67,.69,.73,[orange,blue,teal,red][i]);
        truck.box(1.18,.99,0,.61,.64,.71,white);
        truck.box(1.18,1.09,0,.63,.24,.73,glass);
        for(const dx of [-.62,.61,1.22])truck.rod([dx,.78,-.4],[dx,.78,.4],.17,navy);
        const vehicle=truck.finish();
        vehicle.rotation.y=dir>0?0:Math.PI;
        const start=(i+Math.random()*.66)*length/count;
        trucks.push(t=>vehicle.position.set(x+T.MathUtils.euclideanModulo(start+t*speed,length)-length/2,0,z+dir*.52));
      }
    }
  }
  function tanks(x:number,z:number,rows:number) {
    for(let i=0;i<4;i++)for(let j=0;j<rows;j++){
      const a=x+i*3.46,b=z+j*3.46;
      cylinder(a,1.86,b,1.46,2.5,white);
      cylinder(a,2.54,b,1.48,.17,teal);
      cylinder(a,3.15,b,1.49,.18,0xd6e2df,1.18);
      cylinder(a,3.3,b,.28,.13,steel);
      rod([a,3.37,b],[a,3.37,b+1.6],.07,steel);
      rod([a,.6,b+1.6],[a,3.4,b+1.6],.07,steel);
    }
  }
  function mill(x:number,z:number) {
    for(let i=0;i<3;i++){
      const a=x+3.6*i,h=[4,6,3][i];
      box(a,.61+h/2,z,3.52,h,4,i===1?steel:white);
      box(a,h+.68,z,3.7,.18,4.2,0x48677f);
      box(a,h+.97,z,1.9,.45,1.4,white);
      for(let j=1;j<h;j++)box(a,.94+j,z+2,3.12,.36,.08,glass);
      if(i===1) continue;
      const top=10-i;
      cylinder(a,top/2,z-2.7,.66,top,white,.38);
      for(let j=0;j<3;j++) cylinder(a,top-.32-j*1.1,z-2.7,.415+j*.034,.56,red);
      cylinder(a,top+.02,z-2.7,.31,.06,navy);
    }
  }
  quay(0,-17,112,29);
  road(0,-8.4,108);
  tanks(-21,-15,2); mill(-5,-13); tanks(10,-15,2);
  for(const x of [-39,28])mill(x,-9);
  road(0,-19,108);
  for(let i=-12;i<=12;i++){
    const x=i*4.2,h=2+Math.sin(i*73)*1.4;
    box(x,.61+h/2,-24,4,h,6,white);
    box(x,h+.65,-24,4.12,.17,6.15,i%3?steel:teal);
  }
  // Finger piers with stacked freight, and a small sailing marina.
  quay(-29,5,12,16); quay(30,4,14,14);
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const x=-33+i*1.72,z=-1+j*1.85;
    for(let k=0;k<1+(i+j)%3;k++)
      box(x,.98+k*.73,z,1.62,.69,1.16,[orange,teal,red,blue,gold][(i+3*j+k)%5]);
  }
  tanks(25,-.6,3);
  for(let j=0;j<3;j++){
    const z=1+j*4.5;
    box(20,.28,z,6,.53,.52,0xb68a58);
    for(let i=0;i<5;i++){
      const x=17.7+i*1.1;
      box(x,.19,z+1.4,.73,.45,1.98,white,.18);
      box(x,.44,z+1.4,.51,.12,1.12,i%2?blue:teal);
      cylinder(x,1.41,z+1.4,.035,2,navy);
      add(new T.ConeGeometry(.29,1.54,3),white,x+.14,1.38,z+1.4);
    }
  }
  finish();
  return (t:number)=>trucks.forEach(move=>move(t));
}

function nearBank(parent:Parent) {
  const {box,cylinder,finish}=assembly(parent);
  box(0,.12,0,108,.83,20,0x75899a);
  box(0,.59,0,108,.14,20,0xdbcdb2);
  box(0,.68,-8,108,.04,2,0x838e98);
  for(let i=-26;i<=26;i++)box(i*2,.72,-8,.89,.02,.09,white);
  for(let i=-11;i<=11;i++)for(let j=0;j<3;j++){
    const x=i*4.35,z=j*4.4-4.4;
    cylinder(x,2.1,z,1.93,2.9,white);
    cylinder(x,3.55,z,1.98,.38,0xd6e1e2,1.28);
    cylinder(x,3.79,z,.33,.14,navy);
  }
  finish();
}

// The link is built once in local coordinates, then aligned with its moving
// endpoints. Both packets follow the very same curve as the visible arc.
function dataLink(parent:Parent,from:T.Vector3,to:T.Vector3,color:number,phase:number) {
  const path=new T.QuadraticBezierCurve3(vec(0,0,0),vec(5,2.65,0),vec(10,0,0));
  const arc=new T.Mesh(new T.TubeGeometry(path,36,.043,6,false),new T.MeshBasicMaterial({color}));
  arc.matrixAutoUpdate=false;
  const packets=[0xffffff,0xffbc18].map(c=>{
    const dot=new T.Mesh(new T.SphereGeometry(.145,12,8),new T.MeshBasicMaterial({color:c}));
    parent.add(dot);
    return dot;
  });
  parent.add(arc);
  const d=new T.Vector3();
  return (time:number)=>{
    d.subVectors(to,from);
    const width=Math.hypot(d.x,d.z);
    arc.matrix.set(d.x/10,0,-d.z/width,from.x,
                   d.y/10,1,0,from.y,
                   d.z/10,0,d.x/width,from.z,
                   0,0,0,1);
    arc.matrixWorldNeedsUpdate=true;
    packets.forEach((dot,i)=>{
      const u=(time*.43+phase+i*.32)%1;
      path.getPoint(i?1-u:u,dot.position).applyMatrix4(arc.matrix);
    });
  };
}

function portControl(parent:Parent) {
  const tower=assembly(parent);
  const x=-5.65,z=-3.65;
  tower.box(x,.13,z,4.05,.83,3.45,0x748897);
  tower.box(x,.58,z,4.12,.16,3.5,0xe2d6be);
  tower.box(-15,.42,z,15,.37,1.12,0x8596a3);
  for(let i=8;i<23;i++){
    tower.box(-i,.62,z,.54,.03,.07,white);
    if(i%2===0)tower.cylinder(-i,.1,z,.24,.6,navy);
  }
  tower.box(x,1.29,z,3.18,1.28,2.36,white,.09);
  tower.box(x,1.52,z,3.21,.38,2.39,glass);
  tower.box(x,1.98,z,3.4,.15,2.55,teal);
  tower.cylinder(x,2.48,z,.82,.92,white,.98);
  tower.cylinder(x,2.98,z,1.38,.23,navy);
  tower.cylinder(x,3.45,z,1.22,.76,glass,1.48);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.cos(a),dz=Math.sin(a);
    tower.rod([x+1.22*dx,3.07,z+1.22*dz],[x+1.48*dx,3.84,z+1.48*dz],.041,white);
  }
  tower.cylinder(x,3.91,z,1.58,.19,white);
  tower.cylinder(x,4.04,z,1.37,.09,orange);
  tower.cylinder(x,4.53,z,.065,1,navy);
  tower.ball(x,5.04,z,.17,.17,.17,gold);
  tower.finish();
  const radar=assembly(parent);
  radar.box(0,0,0,1.6,.14,.19,white);
  radar.box(0,0,0,.35,.24,.31,teal);
  const aerial=radar.finish();aerial.position.set(x,4.6,z);

  function sign(label:string,w:number,h:number) {
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=104;
    const ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#103955';ctx.beginPath();ctx.roundRect(0,0,512,104,18);ctx.fill();
    ctx.textAlign='center';ctx.font='bold 64px sans-serif';ctx.fillStyle='white';
    ctx.fillText(label,256,76);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    parent.add(mesh);return mesh;
  }
  const name=sign('PORT VTS',2.76,.56);
  name.position.set(x,1.44,z+1.23);
  const zone=new T.Mesh(new T.CircleGeometry(1,80),new T.MeshBasicMaterial({
    color:0x23ffac,transparent:true,opacity:.36,depthWrite:false
  }));
  zone.rotation.x=-Math.PI/2;zone.scale.set(7.44,5.16,1);zone.position.set(1,.035,1);
  parent.add(zone);
  const boundary=assembly(parent);
  for(let i=0;i<56;i++){
    const a=i*Math.PI/28,b=a+.079;
    boundary.rod([1+7.44*Math.cos(a),.064,1+5.16*Math.sin(a)],
      [1+7.44*Math.cos(b),.064,1+5.16*Math.sin(b)],.045,0xcbffdf);
  }
  const rim=boundary.finish();rim.castShadow=false;
  const badge=sign('SAFE ZONE',3.85,.79);
  badge.position.set(1,.21,6.1);badge.rotation.x=-1.15;
  const station=vec(x,5.04,z);
  const craft=[0,Math.PI].map((phase,i)=>{
    const vessel=new T.Group();parent.add(vessel);
    const hull=ship(vessel,0,0,i?.74:.83,0,i?orange:blue,i?'tug':'ferry');
    const wake=assembly(vessel);
    for(const side of [-1,1])for(let n=0;n<9;n++){
      wake.box(-2.1-n*.22,.025,side*(.65+n*.055),.15,.01,.043,white);
    }
    wake.finish().castShadow=false;
    const node=new T.Mesh(new T.SphereGeometry(.17,12,8),new T.MeshBasicMaterial({color:0xffdf52}));
    parent.add(node);
    return {node,update(t:number) {
      const a=t*.16+phase+.18;
      vessel.position.set(1+5*Math.cos(a),0,1+3.33*Math.sin(a));
      vessel.rotation.y=Math.atan2(-3.33*Math.cos(a),-5*Math.sin(a));
      hull.position.y=.04*Math.sin(2*t+phase);
      node.position.copy(vessel.position);node.position.y=2.28+hull.position.y;
    }};
  });
  const [a,b]=craft.map(c=>c.node.position);
  const links=[dataLink(parent,station,a,0xfaffda,0),dataLink(parent,station,b,0xfaffda,.48),
    dataLink(parent,a,b,0x1463ae,.22)];
  return (t:number)=>{
    aerial.rotation.y=t*1.55;
    craft.forEach(c=>c.update(t));
    links.forEach(update=>update(t));
  };
}

function gulls(scene:Parent) {
  return [[-11,10],[9,9],[24,6],[-21,12],[3,4]].map(([x,z],i)=>{
    const flock=new T.Group();scene.add(flock);
    const body=assembly(flock);
    const wings:T.Mesh[]=[];
    for(let j=0;j<3;j++){
      const dx=j*1.37,dz=j%2?1.08:0;
      body.ball(dx,0,dz,.094,.102,.28,white);
      body.box(dx,0,dz+.29,.06,.05,.14,gold);
      for(const side of [-1,1]){
        const wing=assembly(flock);
        wing.rod([0,0,0],[side*.31,.16,0],.053,white);
        wing.rod([side*.31,.16,0],[side*.55,.09,-.06],.044,white);
        wing.rod([side*.55,.09,-.06],[side*.68,.04,-.11],.032,navy);
        const mesh=wing.finish();mesh.position.set(dx,0,dz);wings.push(mesh);
      }
    }
    body.finish();
    return (t:number)=>{
      const a=t*.25+i*1.65;
      flock.position.set(x+3.4*Math.cos(a),2.6+i*.29+.32*Math.sin(a*3),z+2.35*Math.sin(a));
      flock.rotation.y=Math.atan2(-3.4*Math.sin(a),2.35*Math.cos(a));
      wings.forEach((wing,k)=>wing.rotation.z=(k%2?1:-1)*.53*Math.sin(t*5+i+Math.floor(k/2)));
    };
  });
}

export function buildHarbor(scene:T.Scene) {
  const stages=Array.from({length:3},(_,i)=>{
    const g=new T.Group();g.userData.stage=i;scene.add(g);return g;
  });
  const [research,standard,product]=stages;
  const ships=[ship(research,0,-.56,1.26,.22,navy,'training')];
  const practice=training(ships[0]);
  const deckTarget=vec(-.56,1.123,.42);
  const phones:T.Group[]=[];
  const pulses:{dot:T.Mesh;curve:T.QuadraticBezierCurve3}[]=[];
  function connect(parent:Parent,a:T.Vector3,b:T.Vector3,lift:number,c:number) {
    const curve=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(vec(0,lift,0)),b);
    const tube=new T.Mesh(new T.TubeGeometry(curve,32,.042,6,false),new T.MeshBasicMaterial({color:c}));
    const dot=new T.Mesh(new T.SphereGeometry(.108,12,8),new T.MeshBasicMaterial({color:0xffffff}));
    parent.add(tube,dot); pulses.push({dot,curve});
  }
  const control=portControl(standard);
  for(const side of [-1,1]) {
    const x=side*1.81,z=side*.73;
    ships.push(ship(product,x,z,.63,-.33,side===1?blue:orange,'ferry'));
    phones.push(phone(product,x,z));
    connect(product,vec(x,2.58,z),vec(-x,2.58,-z),side*.98,0xfaffea);
  }
  const pier=new T.Group();scene.add(pier);waterfront(pier);
  const trucks=district(pier);
  const bank=new T.Group();scene.add(bank);nearBank(bank);
  // Keep the moored vessels aligned with the piers in both layouts.
  for(const [x,z,scale,color] of [[-17,4.18,1.21,teal],[-8,4.24,1.39,red],[1,4.2,1.29,navy],[10,4.1,1.12,blue],[-29,14.56,1.48,navy],[30,12.56,1.35,red]]) {
    ships.push(ship(pier,x,z,scale,0,color,'cargo'));
  }
  let portrait=false;
  const lanes=[[-7,1.15,orange],[28,1.15,red],[7,-.89,navy],[-32,-.89,teal]].map(([start,speed,color])=>{
    const vessel=new T.Group();scene.add(vessel);
    const yaw=speed>0?.13:Math.PI+.15;
    ships.push(ship(vessel,0,0,speed>0?.62:.95,yaw,color,speed>0?'tug':'ferry'));
    const trail=assembly(vessel);
    for(const side of [-1,1])for(let i=0;i<12;i++){
      const x=-1.5-i*.32,z=side*(.47+i*.068);
      trail.box(x,.021,z,.23,.01,.046,i%2?0xb9ece9:white);
    }
    const wake=trail.finish();wake.rotation.y=yaw;wake.castShadow=false;
    return (t:number)=>{
      const loop=portrait?46:120;
      const origin=portrait?start*.35:start;
      const x=T.MathUtils.euclideanModulo(origin+speed*t+loop/2,loop)-loop/2;
      const lane=portrait?(speed>0?9:-8.4):(speed>0?13.5:17);
      vessel.position.set(x,0,lane-(speed>0?.13:.15)*x);
      wake.scale.z=1+.09*Math.sin(t*3);
    };
  });
  const light=new T.Group();scene.add(light);beacon(light,0,0);
  const wave=assembly(scene);
  let seed=142;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  for(let i=0;i<2450;i++){
    const x=random()*86-43,z=random()*64-32;
    wave.box(x,.011,z,.08+random()*.48,.01,.018+random()*.033,[0x62c6cc,0x95e6df,0x47bbc7,0xc1f7eb][i%4]);
    if(i%5===0)wave.box(x+.17,.01,z+.09,.18,.01,.022,0x98e6df);
  }
  const shimmer=wave.finish();shimmer.castShadow=false;
  const flocks=gulls(scene);
  function layout(vertical:boolean) {
    research.position.set(vertical?-4:-16,0,vertical?-13:4);
    standard.position.set(0,0,vertical?0:1.6);
    product.position.set(vertical?-3:16,0,vertical?15:6);
    pier.position.set(0,0,vertical?-25:-14);pier.rotation.y=.16;
    bank.position.set(0,0,vertical?39:34);bank.rotation.y=-.19;
    portrait=vertical;
    light.position.set(vertical?7:13,0,vertical?-13:-5.6);
  }
  function animate(t:number) {
    ships.forEach((s,i)=>{s.position.y=.036*Math.sin(t*1.3+i);s.rotation.x=.021*Math.sin(t+i);});
    trucks(t);
    control(t);
    practice(t);
    lanes.forEach(move=>move(t));
    phones.forEach((p,i)=>p.position.y=2.58+.085*Math.cos(t*1.5+i));
    pulses.forEach(({dot,curve},i)=>curve.getPoint((t*.35+i*.37)%1,dot.position));
    shimmer.position.x=.23*Math.sin(t*.64);
    flocks.forEach(fly=>fly(t));
  }
  const aimAtDeck=(point:T.Vector3)=>ships[0].localToWorld(point.copy(deckTarget));
  return {stages,layout,animate,aimAtDeck};
}
