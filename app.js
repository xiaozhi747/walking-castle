(async function(T,assets){
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),vec=a=>new T.Vector3(...a),v=()=>new T.Vector3(),pi=Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,x)=>a+(b-a)*x,ease=t=>t*t*(3-2*t);
const icons={
 wheel:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2.2"/><path d="M12 1v9m0 4v9M1 12h9m4 0h9M4 4l6.4 6.4m3.2 3.2L20 20M4 20l6.4-6.4m3.2-3.2L20 4"/>',
 food:'<path d="M5 4v4c0 5 6 5 6 0V4M8 4v17M18 4q-6 5-2 10h2v7ZM18 4v10"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 sunset:'<path d="M2 16h20M5 20h14M7 16a5 5 0 0 1 10 0M12 2v6m-3-3 3 3 3-3M3 10l2.5 1.7M21 10l-2.5 1.7"/>',
 moon:'<path d="M19.9 15A8.7 8.7 0 0 1 9 3.5 8.8 8.8 0 1 0 19.9 15ZM17 2v6m-3-3h6m0 5v2m-1-1h2"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5q6 7 0 14"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 exit:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
 orbit:'<path d="M3.4 15a9 9 0 0 1 15-9l2 2m0-5v5h-5m5.2 1a9 9 0 0 1-15 9l-2-2m0 5v-5h5"/><circle cx="12" cy="12" r="2"/>',
 eye:'<path d="M1.6 12s4-7 10.4-7 10.4 7 10.4 7-4 7-10.4 7S1.6 12 1.6 12Z"/><circle cx="12" cy="12" r="3"/>',
 hidden:'<path d="m3 3 18 18M9 5.5A11.5 11.5 0 0 1 22 12q-.6 1.4-3 3.7M15 18.5A11.5 11.5 0 0 1 2 12q1-2.4 3.4-4.2"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 focus:'<circle cx="12" cy="12" r="6.6"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
 hills:'<path d="m2 19 7-12 7 12H2Zm11-6 3-5 6 11h-6M7.2 10.6l1.7 1.3 1.6-1.5"/><circle cx="17" cy="4" r="1.3"/>',
 dome:'<path d="M3 16h18v4H3zM5 16V12a7 7 0 1 1 14 0v4m-7-14v3M7 18h1m4 0h1m4 0h1"/><circle cx="9" cy="11" r="1.3"/><circle cx="15" cy="11" r="1.3"/>',
 tree:'<path d="M12 21v-8m-3 8h6m-3-5-4-4m4 2 3-4M9 17H6a4 4 0 0 1-1.3-7.8A4 4 0 0 1 8 5a4.6 4.6 0 0 1 8.5 0 4.4 4.4 0 0 1 3 5 4 4 0 0 1-1.9 7H15"/>',
 fire:'<path d="M13 2c.6 4-4 6.5-3 10-1.9-.7-2.7-2.5-2.6-4C2 13 4 21 12 21c7 0 11-7 4.7-14-.3 1.6-1 2.6-1.7 3.2Q16.4 5 13 2Z"/><path d="M11 21q-3-2 1.5-7 4 5 .5 7"/>',
 leg:'<circle cx="8" cy="6" r="3"/><circle cx="15" cy="13" r="2.5"/><path d="m10.8 6.5 5 4M8 9l4.6 4.7M17 15l-3 4H6l7-5m1 5h5l2 2H4l2-2"/>',
 clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4m-2 0v3M4 5 2 7m18-2 2 2"/>',
 fly:'<path d="M3 5q10-1 18 1l-2 4H9m10 0-3 4H8m8 0-4 4H7L3 5Zm0 0 1.5 13.5L2 21"/>',
 cabin:'<path d="M4 21h16M6 21V4l10-2v19m0-16h3v16M12 13v1"/><path d="M2 13h6m-2-2 2 2-2 2"/>',
 back:'<path d="M21 12H4m6-6-6 6 6 6"/>',
 tea:'<path d="M4 9h13v4q0 6-6.5 6T4 13zM17 10h2q4 0 2 3.5-1.4 2.2-4 2M3 21h15M8 6 7 3m6 3-1-3"/>'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
$$('[data-icon]').forEach(i=>i.outerHTML=ico(i.dataset.icon));
const main=$('#world'),body=document.body;
let renderer;
try{
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const canvas=renderer.domElement;main.append(canvas);
 const scene=new T.Scene(),inside=new T.Scene(),light=new T.Vector3(1,0,0),dayAim=light.clone();
 const camera=new T.PerspectiveCamera(46,1,.038,660);
 const city=await buildCity(scene,light);
 const meadow=await createPasture(scene,light,assets,city);
 const travel=createTravel(T,scene,city,meadow,light);
 const outer=[
  {name:'全景',icon:'hills',title:'风起草坡',desc:'循着野花间的小径，走近山谷里的移动城堡。',eye:[-22.8,5.6,16.4],target:[.2,7.32,0]},
  {name:'观测塔',icon:'dome',title:'观测塔',desc:'黄铜栏杆围着观测室，塔尖指向山脊。',eye:[-12.12,9.6,4.91],target:[-.3,9.5,0]},
  {name:'花园',icon:'tree',title:'屋顶花园',desc:'松树和花箱沿着城墙围出了一方小花园。',eye:[5.65,10.02,12.68],target:[1.3,7.1,2.65]},
  {name:'炉膛',icon:'fire',title:'城堡的心跳',desc:'黄铜齿轮驱动侧舷的风泵。',eye:[-2.93,4.13,10.23],target:[0,3.75,3.3]},
  {name:'机械足',icon:'leg',title:'草丛中的脚步',desc:'低下头，就能看见钢爪之间一根根细小的连杆。',eye:[-5.77,1.1,6.43],target:[-1.65,1.39,1.69]},
  {name:'钟楼',icon:'clock',title:'后舱露台',desc:'后舱通往室内的观景小屋。',eye:[10.65,9.07,1.75],target:[3.8,6.8,0]},
  {name:'飞行',icon:'fly',title:'乘风而起',desc:'翼膜张开，机械足慢慢收起。试试从下方仰望。',eye:[-15,5.55,22.87],target:[.44,7.51,0]}
 ];
 let room=null,isRoom=false,list=outer,selected=0,prevView=0,spin=false,sounding=false,changing=false;
 let target=new T.Vector3(),dest=new T.Vector3(),theta=0,phi=0,rad=1,az=0,el=0,range=1;
 let camFly=null,flight=0,alt=0,lastAspect=1,clock=0,first=true;
 const motionless=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function framing(i,aspect){
  return isRoom?1:Math.max(1,(i===6?1.12:i===0?.82:.73)/aspect);
 }
 function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(2930000/(w*h))));
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
  if(lastAspect!==camera.aspect&&!first){
   // Retain the current point of interest and angle across fullscreen changes.
   const scale=framing(selected,camera.aspect)/framing(selected,lastAspect);
   rad*=scale;range*=scale;
   if(camFly)camFly.rad*=scale;
   requestAnimationFrame(()=>revealView(false));
  }
  lastAspect=camera.aspect;
 }
 resize();addEventListener('resize',resize);
 const active=(b,val)=>b.setAttribute('aria-pressed',String(val));
 function setSpin(val){spin=!!val&&!isRoom;active($('#spin'),spin);$('#spin').title=spin?'停止环绕 · R':'自动环绕 · R'}
 function stop(){camFly=null;az=theta;el=phi;range=rad;dest.copy(target);setSpin(false)}
 function focus(a,b,r,instant=false){
   let off=b.clone().sub(a),a1=Math.atan2(off.x,off.z);
   az=theta+Math.atan2(Math.sin(a1-theta),Math.cos(a1-theta));
   el=Math.asin(clamp(off.y/off.length(),-1,1));range=r||off.length();dest.copy(isRoom?b:a);
   if(instant||motionless){target.copy(dest);theta=az;phi=el;rad=range;camFly=null}
   else camFly={time:0,span:isRoom?.94:clamp(.66+Math.abs(az-theta)*.29+Math.abs(range-rad)*.008,.84,1.72),from:target.clone(),theta,phi,rad,arc:isRoom?0:Math.max(0,Math.sin(Math.abs(az-theta)/2)*9-(rad+range)*.136)};
 }
 function go(i,now=false){
   if(!list[i])return;selected=i;setSpin(false);const entry=list[i];
   if(!isRoom){if(i===6)travel.air(true);else if(travel.canLand())travel.air(false)}
   const a=vec(entry.target),b=vec(entry.eye);
   let scale=framing(i,camera.aspect);
   focus(a,b,isRoom?1:scale*b.distanceTo(a),now||first);

   $('#viewTitle').textContent=entry.title;$('#desc').textContent=entry.desc;
   $('#number').textContent=String(i+1).padStart(2,'0')+'  /  '+String(list.length).padStart(2,'0');
   const nav=$('#views');
   Array.from(nav.children).forEach((button,j)=>button.setAttribute('aria-current',j===i?'true':'false'));
   revealView(!now);
   if(!now&&!motionless)$('#words').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'ease-out'});
 }
 function revealView(animate){
   const nav=$('#views'),on=nav.children[selected];if(!on)return;
   const a=nav.getBoundingClientRect(),b=on.getBoundingClientRect();
   nav.scrollTo({left:nav.scrollLeft+b.x-a.x-(a.width-b.width)/2,behavior:animate&&!motionless?'smooth':'instant'});
 }
 function buildNav(){
   const nav=$('#views');nav.replaceChildren();
   list.forEach((entry,i)=>{
     const b=document.createElement('button');
     b.title=entry.title+' · '+(i+1);b.innerHTML=ico(entry.icon||['cabin','fire','clock','tea'][i])+entry.name;b.onclick=()=>go(i);nav.append(b);
   });$('#door').innerHTML=isRoom?ico('back')+'回到室外':ico('cabin')+'进入小屋';
 }
 function chase(){
   const h=travel.flying;
   const a=vec([-1.74,h?6.24:6.6,0]),b=vec([h?27:25,h?16.4:13.8,h?18:14.8]);
   focus(a,b,b.distanceTo(a)*Math.max(1,(h?1.11:.99)/camera.aspect));
 }
 function pilot(on){
   if(changing||travel.active===on)return;
   stop();
   if(on){
    travel.start(true,isRoom);
    if(isRoom){
      if(dest.y<1.3||dest.z< -2.48){dest.set(-1.92,1.62,-1.05);el=.19}
      else if(dest.z>3.15)dest.z=3.13;
      if(dest.z<1.24&&dest.z>-.85&&dest.x>-1.8&&dest.x<2.35)dest.z=1.41;
      dest.y=1.61;
      range=1.13;
    }else chase();
   }else{
    travel.start(false,isRoom);go(isRoom?0:travel.flying?6:0)
   }
 }
 function takeoff(want){
   if(isRoom||changing)return;
   if(!want&&!travel.canLand()){travel.alert('请移至开阔处降落');return}
   if(!travel.active)pilot(true);
   if(want===travel.flying)return;
   travel.air(want);setSpin(false);chase();
 }
 $('#drive').onclick=()=>pilot(!travel.active);
 $('#take').onclick=()=>takeoff(!travel.flying);
 $('#return').onclick=()=>{
   if(changing)return;changing=true;$('#fade').style.opacity='1';travel.clear();
   setTimeout(()=>{travel.reset();flight=alt=0;travel.start(false,false);go(0,true);drawCamera(0);renderScene(0);changing=false;$('#fade').style.opacity='0'},330)
 };
 function toggleRoom(){
  if(changing)return;
  changing=true;stop();travel.clear();
  if(!isRoom){prevView=selected;if(!room)room=createCabin(inside)}
  wind.volume=isRoom?.31:.08;
  $('#fade').style.opacity=1;
  setTimeout(()=>{
   isRoom=!isRoom;list=isRoom?room.views:outer;body.classList.toggle('room',isRoom);
   travel.start(false,isRoom);buildNav();go(isRoom?0:prevView,true);
   drawCamera(0);renderScene(0);
   requestAnimationFrame(()=>{ $('#fade').style.opacity=0;changing=false });
  },335);
 }
 function applyDay(index){
  dayAim.set(+(index===0),+(index===1),+(index===2));
  $$('[data-time]').forEach((btn,i)=>active(btn,i===index));
 }
 function clean(){const off=body.classList.toggle('clean');$('#clean').innerHTML=ico(off?'hidden':'eye');$('#clean').title=off?'显示界面 · H':'隐藏界面 · H';$('#clean').setAttribute('aria-label',off?'显示界面':'隐藏界面')}
 function full(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else clean()}
 document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=ico(document.fullscreenElement?'exit':'full')});
 const wind=new Audio('data:audio/mpeg;base64,'+assets.ambience);
 wind.loop=true;wind.volume=.31;
// Locally synthesized effects share the music switch and start on a gesture.
function createAmbience(){
 const ctx=new AudioContext(),bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
 let length=ctx.sampleRate*3,noise=ctx.createBuffer(1,length,ctx.sampleRate),ch=noise.getChannelData(0);
 for(let i=0;i<length;i++)ch[i]=2*Math.random()-1;
 function air(hz,q){
   const n=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),amp=ctx.createGain();
   n.buffer=noise;n.loop=true;tone.type='bandpass';tone.frequency.value=hz;tone.Q.value=q;
   amp.gain.value=0;n.connect(tone);tone.connect(amp);amp.connect(bus);n.start(0,Math.random()*2);
   return amp.gain
 }
 const rustle=air(378,.71),coals=air(190,.28);
 function note(t,hz,vol,span,percussion){
   const sound=percussion?ctx.createBufferSource():ctx.createOscillator(),amp=ctx.createGain();
   if(percussion){sound.buffer=noise;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.Q.value=.93;sound.connect(f);f.connect(amp)}
   else{sound.frequency.setValueAtTime(hz,t);sound.frequency.exponentialRampToValueAtTime(hz*.64,t+span);sound.connect(amp)}
   amp.gain.setValueAtTime(.00001,t);amp.gain.linearRampToValueAtTime(vol,t+.006);
   amp.gain.exponentialRampToValueAtTime(.00001,t+span);amp.connect(bus);
   if(percussion)sound.start(t,Math.random()*2);else sound.start(t);sound.stop(t+span+.01)
 }
 let pop=0,previous=null,on=false;
 return {
   set(flag){on=flag;if(flag)ctx.resume().catch(()=>{});bus.gain.setTargetAtTime(flag?1:0,ctx.currentTime,.06)},
   tick(inside,move,flight,feet){
    if(!on)return;
    const t=ctx.currentTime;
    coals.setTargetAtTime(inside?.027:0,t,.21);
    rustle.setTargetAtTime(inside?0:flight*(.015+Math.abs(move.speed)*.0023),t,.25);
    if(inside){
      previous=null;
      if(t>pop){
        pop=t+.12+Math.random()*.71;
        note(t,1550+Math.random()*2100,.014+Math.random()*.023,.038+Math.random()*.08,true);
        if(Math.random()<.3)note(t+.078,940,.018,.052,true);
      }
    }else if(!flight){
      const clearance=feet.map(a=>a.y-move.feet(a.x,a.z));
      if(previous&&Math.abs(move.speed)+Math.abs(move.turn)>.21){
        for(let i=0;i<2;i++)if(previous[i]>.23&&clearance[i]<=.23){
          note(t,89+i*9,.061,.38,false);note(t,224,.123,.195,true);
          note(t+.042,1450+190*i,.037,.117,true);note(t+.025,485+i*55,.009,.21,false);
        }
      }
      previous=clearance;
    }else previous=null
   }
 }
}
 let effects=null;
 function toggleSound(){
  sounding=!sounding;
  if(sounding&&!effects&&window.AudioContext){try{effects=createAmbience()}catch(e){console.warn(e)}}
  effects?.set(sounding);
  if(sounding){
   wind.play().catch(()=>{if(sounding)toggleSound()});
  }else{
   wind.pause();
  }
  $('#sound').innerHTML=ico(sounding?'sound':'mute');$('#sound').title=sounding?'暂停环境音 · M':'播放环境音 · M';$('#sound').setAttribute('aria-label',sounding?'暂停环境音':'播放环境音');active($('#sound'),sounding)
 }
 $$('#cycle button').forEach((b,i)=>b.onclick=()=>applyDay(i));
 $('#spin').onclick=()=>{if(!isRoom){let val=!spin;if(val&&((selected!==0&&selected!==6)||target.distanceToSquared(vec(list[selected].target))>.15||range<16))go(selected===6?6:0);setSpin(val)}};
 $('#sound').onclick=toggleSound;$('#door').onclick=toggleRoom;$('#full').onclick=full;$('#clean').onclick=clean;
 $('#home').onclick=()=>{if(travel.active&&!isRoom)chase();else if(travel.active&&isRoom){stop();dest.set(-.29,1.68,3.1);az=0;el=0;range=1.16}else go(selected)};
 const ray=new T.Raycaster();
 function hitAt(x,y){
   ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);
   const h=ray.intersectObjects(city.draws,false)[0];
   return h?travel.local(h.point.clone()).sub(new T.Vector3(0,alt,0)):null;
 }
 function zoom(f){
  if(camFly){stop()}else setSpin(false);
  range=clamp(range*f,isRoom?.21:.7,isRoom?(camera.aspect<.82?1.42:2.27):Math.max(75,43/camera.aspect));
 }
 function lockOn(x,y){
  if(changing)return;
  if(isRoom){
   stop();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);
   const d=ray.ray.direction;
   az=Math.atan2(-d.x,-d.z);az=theta+Math.atan2(Math.sin(az-theta),Math.cos(az-theta));
   el=Math.asin(-d.y);
   range=Math.max(.21,range*.56);return
  }
  let p=hitAt(x,y);if(!p){$('#home').click();return}
  stop();
  const eye=travel.local(camera.position.clone());eye.y-=alt;
  const d=p.distanceTo(eye);
  focus(p,eye,clamp(d*.51*Math.tan(camera.fov*pi/360)/Math.tan(23*pi/180),.72,6.5));
  let m=$('#focusmark');m.style.left=(x-16)+'px';m.style.top=(y-16)+'px';
  m.animate([{opacity:1,transform:'scale(1.5)'},{opacity:0,transform:'scale(.44)'}],{duration:410});
 }
 $('#plus').onclick=()=>zoom(.74);$('#minus').onclick=()=>zoom(1.35);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.041:.00128),-.44,.44)))},{passive:false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 const fingers=new Map();let lastTap=0,lastX=0,lastY=0,traceLength=0;
 function coords(){
  const [a,b]=fingers.values();return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]:[a.x,a.y,0];
 }
 function pan(dx,dy){
  const k=2*(isRoom?3.28:rad)*Math.tan((isRoom?camera.fov:46)*pi/360)/innerHeight;
  const axis=i=>v().setFromMatrixColumn(camera.matrix,i).applyAxisAngle(T.Object3D.DEFAULT_UP,isRoom?0:-travel.yaw);
  dest.addScaledVector(axis(0),-dx*k);dest.addScaledVector(axis(1),dy*k);
  if(!isRoom)dest.clamp(vec([-8,.07,-10]),vec([9,16.3,10]));
  else dest.clamp(vec([-3.06,.88,-2.55]),vec([3,3.05,3.15]));
 }
 canvas.addEventListener('pointerdown',e=>{
  if(changing)return;stop();canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});traceLength=fingers.size>1?999:0;
  canvas.classList.add('grabbing');
 });
 canvas.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId)||changing)return;
  const before=coords();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const [x,y,sz]=coords(),dx=x-before[0],dy=y-before[1];traceLength+=Math.abs(dx)+Math.abs(dy);
  if(sz||e.buttons&6||e.shiftKey){
   if(sz>1&&before[2]>1)zoom(before[2]/sz);
   pan(dx,dy);
  }else{
   const sensitivity=clamp(camera.fov/46,.17,1)*(isRoom?.57:1);
   az-=dx*sensitivity*4.12/Math.max(430,Math.min(innerWidth,innerHeight*1.37));
   el=clamp(el+dy*sensitivity*3.16/innerHeight,-1.4,1.48);
   if(!isRoom&&el<0){
    const limit=Math.max(range,8.8-.77*Math.hypot(dest.x,dest.z));
    el=Math.max(el,Math.asin(clamp((.23-dest.y-alt)/limit,-1,1)));
   }
  }
 });
 function release(e){
   if(!fingers.has(e.pointerId))return;
   fingers.delete(e.pointerId);
   if(fingers.size)return;
   canvas.classList.remove('grabbing');
   if(e.type==='pointerup'&&traceLength<6&&e.button===0){
    const n=performance.now();
    if(n-lastTap<365&&Math.hypot(lastX-e.clientX,lastY-e.clientY)<32){lastTap=-1000;lockOn(e.clientX,e.clientY)}
    else {lastTap=n;lastX=e.clientX;lastY=e.clientY}
   }
 }
 ['pointerup','pointercancel','lostpointercapture'].forEach(evt=>canvas.addEventListener(evt,release));
 const direction=k=>travel.active?({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'}[k]||k):k;
 document.addEventListener('keyup',e=>travel.press(direction(e.key.toLowerCase()),false));
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(changing)return;
  let k=direction(e.key.toLowerCase());
  if(/^[wasd]$/.test(k)||(!isRoom&&(k==='e'||k==='q'))){
    e.preventDefault();
    if(!travel.active){if(k==='q')return;pilot(true)}
    if(k==='e'&&!travel.flying)takeoff(true);
    travel.press(k,true);return;
  }
  if(e.repeat&&!k.startsWith('arrow')&&!['+','=','-'].includes(k))return;
  if(k==='escape'){if(body.classList.contains('clean'))clean();else if(travel.active)pilot(false);else if(isRoom)toggleRoom();else go(0);return}
  if(k===' '&&document.activeElement.matches('button:focus-visible')&&!travel.active&&isRoom)return;
  if(k===' '&&!isRoom){e.preventDefault();takeoff(!travel.flying);return}
  if(/^[1-8]$/.test(k)&&list[+k-1]){if(travel.active){travel.start(false,isRoom);stop()}go(+k-1)}
  else if(k==='r'&&!travel.active)$('#spin').click();
  else if(k==='f')full();
  else if(k==='h')clean();
  else if(k==='m')toggleSound();
  else if(k===' '||k==='0'){e.preventDefault();$('#home').click()}
  else if(k==='='||k==='+')zoom(.78);
  else if(k==='-')zoom(1.28);
  else if(k.startsWith('arrow')){
    e.preventDefault();setSpin(false);camFly=null;
    if(k==='arrowleft')az+=.14;
    if(k==='arrowright')az-=.14;
    if(k==='arrowup')el=clamp(el+.09,-1.39,1.49);
    if(k==='arrowdown')el=clamp(el-.09,-1.39,1.49);
  }
 });
 // Camera clearance relative to the flying base.  The volumes cover the hull,
 // roof, tail and undercarriage. Feathered edges prevent hard dolly jumps.
 function clearance(p,d,r){
   if(r>=23)return r;
   let safe=r;
   // Approximate the shell by rounded boxes. Moving towards a surface, start
   // switching to optical zoom while there is still room to move the lens.
   for(let t=r;t<23;t+=.145){
     const x=p.x+d.x*t, y=p.y+d.y*t, z=p.z+d.z*t;
     if(y< -3||y>19||Math.abs(x)>11||Math.abs(z)>11)continue;
     const box=(cx,cy,cz,w,h,b,k)=>Math.hypot(Math.max(0,Math.abs(x-cx)-w),Math.max(0,Math.abs(y-cy)-h),Math.max(0,Math.abs(z-cz)-b))-k;
     let gap=Math.min(
      box(0,6.65,0,3.93,3.2,3.42,2.12),
      box(.14,11.5,0,2.25,1.51,2.02,2.2),
      box(1.87,14.4,0,2.28,.18,2.29,1.42),
      box(5.36,5.35,0,1.86,1.41,1.31,1.35),
      box(-4.06,5.12,0,.72,1.85,1.78,1.56),
      box(0,1.54,0,2.9,.51,1.92,1.06)
     );
     safe=Math.max(safe,mix(r,t,1-ease(clamp((gap-.27)/1.34,0,1))));
   }
   return safe;
 }
 function drawCamera(dt){
  if(!isRoom){
    alt=travel.update(dt,clock);
    flight=ease(clamp((travel.height-.025)/5.94,0,1));
  }else{
    alt=0;
    if(travel.active){travel.indoorStep(dt,dest,az);el=clamp(el,-1.37,1.4)}
  }
  if(camFly){
   const a=camFly;let q=ease(clamp((a.time+=dt)/a.span,0,1));
   theta=mix(a.theta,az,q);phi=mix(a.phi,el,q);rad=mix(a.rad,range,q)+Math.sin(pi*q)*a.arc;
   target.lerpVectors(a.from,dest,q);
   if(q>=1)camFly=null;
  }else{
   if(spin)az+=dt*.205;
   const q=1-Math.exp(-dt*14.5);
   theta=mix(theta,az,q);phi=mix(phi,el,q);rad=mix(rad,range,q);
   target.lerp(dest,q);
  }
  let origin=target.clone();origin.y+=alt;
  const dir=new T.Vector3(Math.cos(phi)*Math.sin(theta),Math.sin(phi),Math.cos(phi)*Math.cos(theta));
  let eye=origin.clone(),fov=46;
  if(isRoom){
   // The preset's eye is the pivot inside: turning around now keeps the
   // viewer inside the room, even when looking away from the fireplace.
   eye.clamp(vec([-3.06,.88,-2.55]),vec([3.06,3.05,3.15]));
   const d=eye.clone().sub(vec([-.15,3.018,-.61])),length=d.length();
   if(length<.39)eye.addScaledVector(d.normalize(),.39-length);
   origin.copy(eye).addScaledVector(dir,-1);
   const norm=camera.aspect<.82?69:46;
   fov=clamp(Math.atan(rad*Math.tan(norm*pi/360))*360/pi,10,89);
  }else{
   const floor=.23;
   const bottom=Math.max(rad,8.8-.77*Math.hypot(target.x,target.z));
   const limit=Math.asin(clamp((floor-origin.y)/bottom,-1,1));
   const tilt=Math.max(phi,limit);
   if(tilt!==phi)dir.set(Math.cos(tilt)*Math.sin(theta),Math.sin(tilt),Math.cos(tilt)*Math.cos(theta));
   let distance=clearance(target,dir,rad);
   eye.addScaledVector(dir,distance);
   travel.world(eye);travel.world(origin);
   eye.y=Math.max(eye.y,floor+meadow.groundY(eye.x,eye.z));
   fov=clamp(Math.atan(Math.tan(23*pi/180)*rad/distance)*360/pi,7,46);
  }
  camera.position.copy(eye);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.lookAt(origin);camera.updateMatrixWorld();
 }
 function renderScene(dt){
  const {x,y,z}=light;
  if(isRoom){room.update(clock,x,y,z);renderer.render(inside,camera)}
  else{
   city.update(clock,flight,alt,canvas.height*camera.projectionMatrix.elements[5]*.5,travel);
   meadow.update(clock,camera,flight,travel);
   renderer.render(scene,camera);
  }
  effects?.tick(isRoom,travel,flight,city.contacts);
 }
 let last=0;
 function tick(ms){
   const dt=Math.min(.09,Math.max(.001,(ms-last)*.001));last=ms;
   clock+=dt;light.lerp(dayAim,1-Math.exp(-5.2*dt));
   drawCamera(dt);renderScene(dt);requestAnimationFrame(tick);
 }
 buildNav();go(0,true);first=false;drawCamera(0);renderScene(0);
 const loading=$('#loading');loading.style.opacity=0;loading.style.pointerEvents='none';
 setTimeout(()=>loading.remove(),600);
 requestAnimationFrame(tick);
}catch(error){
 console.error(error);if($('#status'))$('#status').innerText='请在支持 WebGL 2 的新版 Chrome 或 Edge 中打开。'+String(error.message);
}
})(THREE,MEDIA);
