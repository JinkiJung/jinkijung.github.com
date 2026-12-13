import * as T from 'three';
import { assembly,ship,vec,navy,white,blue,teal,type Parent } from './harborParts.ts';
import type { Observation } from './harborMap';

function yacht(parent:Parent,moored:boolean) {
  const group=new T.Group();parent.add(group);
  const boat=assembly(group);
  boat.box(0,.18,0,1.93,.42,.72,white,.2);
  boat.box(0,.41,0,1.18,.12,.52,moored?teal:blue,.05);
  boat.cylinder(0,1.4,0,.028,2,navy);
  const sail=new T.Shape();
  sail.moveTo(.05,.65);sail.lineTo(.71,.65);sail.lineTo(.05,2.3);sail.closePath();
  boat.add(new T.ExtrudeGeometry(sail,{depth:.035,bevelEnabled:false}),white,0,0,0);
  if(!moored) {
    boat.rod([0,.62,0],[-.76,.62,0],.035,navy);
    boat.add(new T.ExtrudeGeometry(sail,{depth:.04,bevelEnabled:false}).rotateY(Math.PI),0xffb434,0,0,0);
  }
  boat.finish();
  const user=new T.Mesh(new T.SphereGeometry(.205,18,12),new T.MeshBasicMaterial({color:0x008aff}));
  const rim=new T.Mesh(new T.TorusGeometry(.214,.046,10,24),new T.MeshBasicMaterial({color:0xffffff}));
  parent.add(user,rim);rim.rotation.x=-.63;
  return {group,mark(t:number){
    user.position.copy(group.position);user.position.y=2.74+.07*Math.cos(t);
    rim.position.copy(user.position);rim.position.z+=.05;
  }};
}

function whale(parent:Parent,refresh:()=>void) {
  const pod=new T.Group();parent.add(pod);
  const body=assembly(pod);
  body.ball(-.19,0,0,1.11,.49,.53,0x204263);
  body.ball(-.47,-.21,0,.83,.36,.5,0xb9daea);
  body.ball(.66,-.04,0,.69,.3,.29,0x204263);
  for(const s of [-1,1]){
    body.ball(-.84,.08,s*.42,.053,.057,.045,navy);
    body.add(new T.SphereGeometry(1,18,10).scale(.45,.085,.17).rotateY(-s*.73),0x315477,-.05,-.03,s*.57);
  }
  body.add(new T.ConeGeometry(.17,.4,8).rotateZ(-.52),0x204263,.32,.46,0);
  body.finish();
  const tail=assembly(pod);
  tail.rod([0,0,0],[.49,.28,0],.134,0x204263);
  for(const s of [-1,1])tail.add(new T.SphereGeometry(1,16,10).scale(.22,.088,.44).rotateY(s*.47),0x204263,.55,.29,s*.31);
  const fluke=tail.finish();fluke.position.set(.98,0,0);
  const spray=Array.from({length:12},()=>{
    const drop=new T.Mesh(new T.SphereGeometry(.065,8,6),new T.MeshBasicMaterial({color:0xe3fcff}));
    parent.add(drop);return drop;
  });
  const marker=new T.Group();parent.add(marker);
  const pin=assembly(marker);
  pin.box(0,.08,0,1.54,1.54,.19,0xe2f2f4,.09);
  pin.add(new T.BoxGeometry(.38,.38,.12).rotateZ(Math.PI/4),0xe2f2f4,0,-.65,0);
  const plate=pin.finish();plate.castShadow=false;
  // Use the supplied icon at its original aspect ratio, clipping the surrounding map.
  const icon=document.createElement('canvas');icon.width=160;icon.height=164;
  const texture=new T.CanvasTexture(icon);texture.colorSpace=T.SRGBColorSpace;
  const image=new Image();
  image.onload=()=>{
    const ctx=icon.getContext('2d')!;
    ctx.scale(2,2);ctx.beginPath();ctx.roundRect(13,12,55,55,9);
    ctx.moveTo(33,66);ctx.lineTo(40,73);ctx.lineTo(47,66);ctx.closePath();ctx.clip();
    ctx.drawImage(image,0,0);texture.needsUpdate=true;refresh();
  };
  image.src='/images/e2e/whale.png';
  const face=new T.Mesh(new T.PlaneGeometry(2.21,2.265),new T.MeshBasicMaterial({map:texture,transparent:true}));
  face.position.set(-.01,.12,.103);marker.add(face);
  marker.rotation.x=-.63;
  return {pod,update(t:number){
    const cycle=(t+.7)%5.4;
    pod.position.set(6.4+.25*Math.cos(.67*t),-.12+.26*Math.cos(2*Math.PI*cycle/5.4),-1.35+.34*Math.sin(.82*t));
    pod.rotation.z=-.12+.2*Math.sin(2*Math.PI*cycle/5.4);
    fluke.rotation.z=.29+.51*Math.sin(2*Math.PI*cycle/5.4);
    spray.forEach((drop,i)=>{
      const u=(cycle-i*.035)/1.15;
      drop.visible=u>0 && u<1;
      drop.position.copy(pod.position).add(vec(-.68+.67*u*Math.cos(i*2.4),.41+4*u*(1-u)*(.83+i*.032),u*.46*Math.sin(i*2.4)));
    });
    marker.position.set(pod.position.x,2.82+.16*Math.sin(1.9*t),pod.position.z);
    marker.rotation.y=.1*Math.sin(t);
  }};
}

export function whaleWatch(stage:Parent,pier:Parent,refresh:()=>void) {
  // Move the ship, scan footprint and whale as a unit, leaving the marina fixed.
  const parent=new T.Group();
  parent.scale.setScalar(.82);
  parent.position.x=1.36;
  stage.add(parent);
  const vessel=ship(parent,-2.86,0,.88,.145,blue,'ferry');
  const camera=assembly(vessel);
  camera.cylinder(1.06,1.84,0,.065,.49,navy);
  camera.box(1.15,2.14,0,.61,.32,.43,white,.05);
  camera.rod([1.44,2.14,0],[1.59,2.14,0],.14,navy);
  camera.rod([1.59,2.14,0],[1.62,2.14,0],.097,0x32ebff);
  camera.finish();
  const radar=assembly(vessel);
  radar.box(0,0,0,1.05,.125,.22,white);
  radar.box(0,0,0,.23,.22,.28,teal);
  const antenna=radar.finish();antenna.position.set(-1.72,3,0);
  const scanMaterial=(color:number,opacity:number)=>new T.MeshBasicMaterial({
    color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,
  });
  const field=new T.Mesh(new T.ConeGeometry(1.42,6.95,32,1,true).rotateZ(Math.PI/2).translate(3.475,0,0),scanMaterial(0xffed83,.17));
  field.position.set(-1.45,1.89,-.21);parent.add(field);
  const radarRange=9.95;
  const rings=[3.35,6.6,radarRange].map(radius=>{
    const arc=new T.Mesh(new T.RingGeometry(radius,radius+.045,144),scanMaterial(0xe1fffc,.81));
    arc.raycast=()=>{};
    arc.rotation.x=-Math.PI/2;arc.position.set(-2.86,.061,0);parent.add(arc);return arc;
  });
  const sweep=new T.Mesh(new T.CircleGeometry(radarRange,60,-.26,.26),scanMaterial(0x69ffda,.42));
  const blade=new T.Mesh(new T.BoxGeometry(radarRange,.016,.054),scanMaterial(0xdcfff4,.9));
  blade.position.x=radarRange/2;sweep.add(blade);sweep.position.set(-2.86,.078,0);sweep.rotation.order='YXZ';sweep.rotation.x=-Math.PI/2;parent.add(sweep);
  // Sweeping over a neighboring project must not intercept clicks on it.
  sweep.raycast=blade.raycast=()=>{};
  const target=whale(parent,refresh);
  const docked=yacht(stage,true),sailing=yacht(stage,false);
  const observation:Observation={ship:vec(0,0,0),whale:vec(0,0,0),moored:vec(0,0,0),sailing:vec(0,0,0),heading:0,ownHeading:vessel.rotation.y,pierAngle:0,pierZ:0};
  return {observation,update(t:number){
    const a=t*.32;
    vessel.position.y=.04*Math.sin(1.5*t);
    const bearing=t*Math.PI/2;
    antenna.rotation.y=bearing;
    sweep.rotation.y=vessel.rotation.y+bearing;
    field.rotation.order='YXZ';field.rotation.y=.145+.12*Math.sin(t*1.6);field.rotation.z=-.255;
    field.material.opacity=.22+.06*Math.sin(t*3.2);
    rings.forEach((r,i)=>{r.material.opacity=.34+.09*Math.sin(t*3-i*1.2);});
    target.update(t);
    docked.group.position.set(17.7,0,11.4).applyQuaternion(pier.quaternion).add(pier.position).sub(stage.position);
    docked.group.rotation.y=pier.rotation.y-Math.PI/2;
    sailing.group.position.set(1.95+2.64*Math.cos(a),.04*Math.sin(t),-7.35+1.35*Math.sin(a));
    sailing.group.rotation.y=Math.atan2(-1.35*Math.cos(a),-2.64*Math.sin(a));
    docked.mark(t);sailing.mark(t+1);
    parent.localToWorld(observation.ship.copy(vessel.position));
    parent.localToWorld(observation.whale.copy(target.pod.position));
    observation.moored.copy(docked.group.position).add(stage.position);
    observation.sailing.copy(sailing.group.position).add(stage.position);
    observation.heading=sailing.group.rotation.y;
    observation.pierAngle=pier.rotation.y;observation.pierZ=pier.position.z;
  }};
}
