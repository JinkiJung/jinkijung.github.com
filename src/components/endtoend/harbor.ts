import { mountChart } from './harborMap';
import * as T from 'three';
import { buildHarbor } from './harborModels';

export function mountHarbor(host:HTMLElement, select:(i:number)=>void) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,180);
  const water=new T.Mesh(new T.PlaneGeometry(280,280),new T.MeshStandardMaterial({color:0x36b5c2,roughness:.73}));
  // Broad depth bands and small wind ripples, in world coordinates.
  const clock={value:0};
  const start=performance.now();
  water.material.onBeforeCompile=shader=>{
    shader.uniforms.harborTime=clock;
    shader.vertexShader='varying vec2 seaPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n seaPos=position.xy;');
    shader.fragmentShader=`
      varying vec2 seaPos;
      uniform float harborTime;
      float hashSea(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float seaNoise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hashSea(i),hashSea(i+vec2(1,0)),f.x),
                   mix(hashSea(i+vec2(0,1)),hashSea(i+vec2(1)),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=seaPos;
      float t=harborTime*.18;
      float depth=seaNoise(p*.23+vec2(t*.2,0.))*.58+.42*seaNoise(p*vec2(.46,1.1));
      float ripple=seaNoise(p*vec2(1.35,7.)+vec2(t,depth*1.8+t));
      diffuseColor.rgb=mix(vec3(.012,.22,.41),vec3(.09,.69,.61),depth);
      diffuseColor.rgb+=.05*(ripple-.5)+.125*smoothstep(.79,.99,ripple);
    `);
  };
  water.rotation.x=-Math.PI/2;water.receiveShadow=true;
  scene.add(water,new T.HemisphereLight(0xfffafa,0xb3d2f1,1.72));
  const sun=new T.DirectionalLight(0xffefd3,2.17);
  sun.position.set(-24,42,15);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:.1,far:105});
  sun.shadow.mapSize.set(2048,2048); sun.shadow.normalBias=.025;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(sun);
  let disposed=false;
  const harbor=buildHarbor(scene,()=>{if(!disposed)request();});
  const chart=mountChart(host);
  host.prepend(canvas);
  const labels=Array.from(host.querySelectorAll<HTMLElement>('.harbor-pin'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=-1, vertical=false, width=1,height=1, frame=0,visible=false, last=0;
  let logoScale=.6;
  let zoom=0, angle=0, targetAngle=0, elevation=.56;
  const center=new T.Vector3(), dest=new T.Vector3();
  const labelWidths=labels.map(el=>el.offsetWidth);
  const pointer=new T.Vector2(),ray=new T.Raycaster();
  const offset=new T.Vector3();
  function draw(now:number) {
    frame=0;
    const dt=Math.min(100,now-last);
    if (dt<31 && visible && !motion.matches) { request(); return; }
    last=now;
    const aspect=width/height;
    const focused=active>=0;
    const instant=motion.matches||!zoom;
    const blend=instant?1:1-Math.exp(-dt/88);
    harbor.layout(vertical && active!==2);
    clock.value=motion.matches?0:(now-start)/1000;
    harbor.animate(clock.value);
    chart.update(harbor.observation,clock.value,active===2);
    const overview=vertical?Math.max(45,20/aspect):Math.max(38,72/aspect);
    const detail=active===0?Math.max(1.12,1.47/aspect):active===1?Math.max(vertical?26:21.5,20/aspect):Math.max(14.1,19.6/aspect);
    if(active===0)harbor.aimAtDeck(dest);
    else if(focused){
      dest.copy(harbor.stages[active].position);
      dest.y=1.26;
      if(active===2)dest.set(15.85,1,1);
      if(active===1) {
        dest.x=vertical?0:-.75;
        dest.z=vertical?-11.3:-5;
        dest.y=vertical?5.3:4.35;
      }
    } else dest.set(0,0,vertical?-3.7:-5.4);
    center.lerp(dest,blend);
    // Settle over the selected vessel just ahead of the zoom, keeping it in frame.
    const size=focused?detail:overview;
    zoom=instant?size:zoom*Math.pow(size/zoom,1-Math.exp(-dt/123));
    angle+=(targetAngle-angle)*blend;
    elevation+=((active===0?.32:active===1?.5:focused?.67:vertical?.5:.56)-elevation)*blend;
    offset.setFromSphericalCoords(78,Math.PI/2-elevation,angle);
    camera.position.copy(center).add(offset);camera.lookAt(center);
    camera.top=zoom/2;camera.bottom=-zoom/2;camera.left=-zoom*aspect/2;camera.right=-camera.left;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();

    if(!focused) labels.forEach((el,i)=>{
      const point=harbor.stages[i].position.clone();
      point.z+=[2.3,7.05,3.7][i];
      if(!vertical && i===1) point.x=0;
      if(vertical && i===0) point.x-=.7;
      if(vertical && i===1) point.x-=4.9;
      point.project(camera);
      const margin=labelWidths[i]/2+6;
      el.style.left=T.MathUtils.clamp((point.x+1)*width/2,margin,width-margin)+'px';
      el.style.top=T.MathUtils.clamp((1-point.y)*height/2,4,height-42)+'px';
    });
    logoScale+=((active===1?1:.6)-logoScale)*blend;
    harbor.overlay(active,camera,height/zoom,logoScale);
    renderer.render(scene,camera);
    if(visible && !motion.matches) frame=requestAnimationFrame(draw);
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw);}
  const resize=new ResizeObserver(()=>{
    labels.forEach((el,i)=>{ if(!el.hidden) labelWidths[i]=el.offsetWidth; });
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
    host.style.setProperty('--frame-height',height+'px');
    vertical=host.parentElement!.clientWidth/host.parentElement!.clientHeight<1.08;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    renderer.setSize(width,height,false);request();
  });
  resize.observe(host);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)request();
  });
  observer.observe(host);
  function pick(event:PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(pointer,camera);
    let node:T.Object3D|undefined=ray.intersectObjects(harbor.stages,true)[0]?.object;
    while(node && node.userData.stage===undefined) node=node.parent??undefined;
    return node?.userData.stage as number|undefined;
  }
  let press:{x:number;y:number;angle:number}|undefined;
  canvas.onpointerdown=e=>{
    press={x:e.clientX,y:e.clientY,angle:targetAngle};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(press){
      targetAngle=T.MathUtils.clamp(press.angle-(e.clientX-press.x)*.005,active<0?-.18:active===0?-.22:-1.1,active<0?.18:active===0?.66:1.1);
      request();
    } else canvas.style.cursor=pick(e)!==undefined?'pointer':'grab';
  };
  canvas.onpointercancel=()=>{press=undefined;};
  canvas.onpointerup=e=>{
    if(press && Math.hypot(e.clientX-press.x,e.clientY-press.y)<7){
      const hit=pick(e);
      if(hit!==undefined) select(hit);
    }
    press=undefined;
  };
  motion.addEventListener('change',request);
  return {
    focus(i:number){
      active=i;targetAngle=i===0?.25:0;
      request();
    },
    dispose(){
      disposed=true;chart.dispose();harbor.dispose();
      resize.disconnect();observer.disconnect();cancelAnimationFrame(frame);
      motion.removeEventListener('change',request);
      scene.traverse(obj=>{
        if(obj instanceof T.Mesh){
          obj.geometry.dispose();obj.material.map?.dispose();obj.material.dispose();
        }
      });
      sun.shadow.dispose();renderer.dispose();canvas.remove();
    }
  };
}
