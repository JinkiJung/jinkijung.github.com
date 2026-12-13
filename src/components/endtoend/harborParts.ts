import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const navy = 0x17304a, white = 0xfff8e7, orange = 0xff6429, gold = 0xffbc32;
export const teal = 0x008889, red = 0xde4234, blue = 0x327dcc, glass = 0x245477;
export const vec = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
export type Parent = T.Object3D;

// Bake each rigid assembly into a single draw call, with colors per vertex.
export function assembly(parent:Parent) {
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

export function ship(parent:Parent,x:number,z:number,scale:number,yaw:number,color:number,kind:'cargo'|'tug'|'ferry'|'training') {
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
