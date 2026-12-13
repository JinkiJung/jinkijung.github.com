import * as T from 'three';
import { buildHarbor } from './harborModels';

export function mountHarbor(host:HTMLElement, select:(i:number)=>void) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,120);
  const water=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({color:0x36b5c2,roughness:.73}));
  // Broad depth bands and small wind ripples, in world coordinates.
  const clock={value:0};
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
  sun.position.set(-11,19,7);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:60});
  sun.shadow.mapSize.set(2048,2048); sun.shadow.normalBias=.025;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(sun);
  const harbor=buildHarbor(scene);
  host.prepend(canvas);
  const labels=Array.from(host.querySelectorAll<HTMLElement>('.harbor-pin'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=-1, vertical=false, width=1,height=1, frame=0,visible=false, last=0;
  let zoom=0, angle=0, targetAngle=0, spread=0, lastStage=0;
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
    const blend=motion.matches||!zoom?1:1-Math.exp(-dt/115);
    spread+=((focused?1:0)-spread)*blend;
    harbor.layout(vertical,lastStage,spread);
    const size=focused?Math.max(6.6,9.05/aspect):vertical?Math.max(20.6,11.6/aspect):Math.max(11.95,25.4/aspect);
    if(focused){
      dest.copy(harbor.stages[active].position);
      dest.y=active===0?1:1.26;
      dest.z+=active===0?.55:0;
    } else dest.set(0,vertical?.05:.38,vertical?2.84:0);
    center.lerp(dest,blend);zoom+=(size-zoom)*blend;angle+=(targetAngle-angle)*blend;
    const elevation=.67;
    offset.setFromSphericalCoords(45,Math.PI/2-elevation,angle);
    camera.position.copy(center).add(offset);camera.lookAt(center);
    camera.top=zoom/2;camera.bottom=-zoom/2;camera.left=-zoom*aspect/2;camera.right=-camera.left;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    clock.value=motion.matches?0:now/1000;
    harbor.animate(clock.value);
    if(!focused) labels.forEach((el,i)=>{
      const point=harbor.stages[i].position.clone();
      point.z+=[3.57,3.17,2.43][i];
      if(vertical && i===0) point.x-=.7;
      point.project(camera);
      const margin=labelWidths[i]/2+6;
      el.style.left=T.MathUtils.clamp((point.x+1)*width/2,margin,width-margin)+'px';
      el.style.top=T.MathUtils.clamp((1-point.y)*height/2,4,height-42)+'px';
    });
    renderer.render(scene,camera);
    if(visible && !motion.matches) frame=requestAnimationFrame(draw);
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw);}
  const resize=new ResizeObserver(()=>{
    labels.forEach((el,i)=>{ if(!el.hidden) labelWidths[i]=el.offsetWidth; });
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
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
      targetAngle=T.MathUtils.clamp(press.angle-(e.clientX-press.x)*.005,active<0?-.18:-1.1,active<0?.18:1.1);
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
      active=i;if(i>=0) lastStage=i;targetAngle=i===0?-.14:0;
      request();
    },
    dispose(){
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
