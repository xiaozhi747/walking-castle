// Steering, ground following and cabin navigation.
window.createTravel=function(T,scene,city,meadow,light){
 const $=s=>document.querySelector(s),keyset=new Set(),pads=new Map(),buttons=Array.from(document.querySelectorAll('[data-hold]'));
 const rig=new T.Group();rig.name='Crossing the hills';scene.add(rig);rig.add(city.root);
 const hills=createHills(T,scene,meadow,light);
 const {abs,cos,sin,hypot,min,max,exp}=Math,clamp=(x,a,b)=>max(a,min(b,x)),ease=(a,b,f)=>a+(b-a)*f;
 const m={x:0,z:0,yaw:0,base:0,step:0,speed:0,turn:0,height:0,desired:11,flying:false,active:false,indoor:false};
 function worldXY(x,z){const c=cos(m.yaw),s=sin(m.yaw);return [m.x+x*c+z*s,m.z-x*s+z*c]}
 const ground=(x,z)=>meadow.groundY(...worldXY(x,z));
 m.feet=(x,z)=>ground(x,z)-m.base;
 m.world=p=>p.applyAxisAngle(T.Object3D.DEFAULT_UP,m.yaw).add(rig.position);
 m.local=p=>p.sub(rig.position).applyAxisAngle(T.Object3D.DEFAULT_UP,-m.yaw);
 let hint='',last=-1;
 const held=k=>keyset.has(k)||[...pads.values()].includes(k);
 function lightKeys(){for(const b of buttons)b.classList.toggle('held',held(b.dataset.hold))}
 m.press=(k,b)=>{b?keyset.add(k):keyset.delete(k);lightKeys()};
 m.clear=()=>{keyset.clear();pads.clear();lightKeys()};
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pads.set(e.pointerId,b.dataset.hold);lightKeys()});
  b.addEventListener('contextmenu',e=>e.preventDefault());
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{pads.delete(e.pointerId);lightKeys()});
 }
 window.addEventListener('blur',m.clear);document.addEventListener('visibilitychange',m.clear);
 function text(id,txt){const el=$(id);if(el.textContent!==txt)el.textContent=txt}
 m.start=(on,indoor)=>{
   m.clear();m.active=on;m.indoor=indoor;
   document.body.classList.toggle('pilot',on);
   text('#drive span',on?(indoor?'结束走动':'退出驾驶'):(indoor?'自由走动':'驾驶城堡'));
   text('#drive kbd',on?'Esc':'W');
   $('#drive').title=on?'退出 · Esc':indoor?'室内走动 · WASD':'驾驶城堡 · WASD';
   if(!on){m.speed=m.turn=0}last=-1;
 };
 const within=(a,b,c,d)=>a*a+b*b<(c+d)**2;
 function block(x,z,margin){return hills.obstacles.some(([cx,cz,r])=>within(cx-x,cz-z,r,margin))}
 m.canLand=()=>!block(m.x,m.z,5.55);
 let message='',timeout=0;
 m.alert=s=>{message=s;timeout=performance.now()+2250};
 m.air=on=>{
   m.flying=on;document.body.classList.toggle('flying',on);
   $('#take').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(on?'M4 6l8 8 8-8M4 19h16':'M4 14l8-8 8 8M4 19h16')+'"/></svg>'+(on?'降落':'起飞')+'<kbd>空格</kbd>';
   if(!on)m.desired=11;
   last=-1;
 };
 m.reset=()=>{m.clear();m.air(false);m.base=m.x=m.z=m.yaw=m.step=m.speed=m.turn=m.height=0;timeout=0;rig.position.set(0,0,0);rig.rotation.y=0};
 function gauges(dt){
  if(!m.active)return;
  last-=dt;if(last>0)return;last=.09;
  const indoors=m.indoor,air=m.flying;
  let note=timeout>performance.now()?message:hint;
  text('#mode',indoors?'屋内漫游':note||(air?'空中飞行':m.height>.16?'缓慢降落':abs(m.speed)<.08?'草坡停驻':'草坡行走'));
  text('#meters',indoors?'':(air?'离地 '+m.height.toFixed(0)+' m  ·  ':'')+abs(m.speed).toFixed(1)+' m/s');
  text('#tip',indoors?'拖动环顾　·　WASD 走动':air?'W/S 前后　 A/D 转向　 E/Q 升降':'W/S 前后　 A/D 转向　 空格起飞');
 }
 m.indoorStep=(dt,pos,angle)=>{
  gauges(dt);
  const f=+held('w')-held('s'),r=+held('d')-held('a');
  if(!f&&!r)return;
  const v=1.86*dt/hypot(f,r);
  const dx=(-sin(angle)*f+cos(angle)*r)*v,dz=(-cos(angle)*f-sin(angle)*r)*v;
  const free=(x,z)=>x>=-3.04&&x<=3.02&&z>-2.54&&z<3.15&&
   !(x>-1.69&&x<1.58&&z>-.84&&z<1.17)&&!(x>-1.31&&x<-.24&&z>-1.45&&z<-.7)&&
   !(x>1.42&&x<2.34&&z>-.24&&z<.92);
  if(free(pos.x+dx,pos.z))pos.x+=dx;
  if(free(pos.x,pos.z+dz))pos.z+=dz;
  pos.y=ease(pos.y,1.64,1-exp(-dt*4));
 };
 m.update=(dt,t)=>{
   hint='';
   const controls=m.active&&!m.indoor;
   const f=controls?(+held('w')-held('s')):0,r=controls?(+held('a')-held('d')):0;
   if(m.flying&&controls)m.desired=clamp(m.desired+dt*7*(+held('e')-held('q')),5,36);
   // Smooth acceleration and braking. Rise away from the ground before cruising.
   const air=clamp(m.height/7,0,1);
   const target=f*(f<0?.63:1)*ease(3.56,11.8,air);
   m.turn=ease(m.turn,r*ease(.77,.89,air),1-exp(-6.1*dt));
   m.yaw+=m.turn*dt;
   m.speed=ease(m.speed,target,1-exp(-(f?3.24:5.55)*dt));
   if(abs(m.speed)<.003)m.speed=0;
   const dx=-cos(m.yaw)*dt*m.speed,dz=sin(m.yaw)*dt*m.speed;
   const x=m.x+dx,z=m.z+dz,dist=hypot(x,z);
   if(dist>99&&dist>=hypot(m.x,m.z)){
    hint='山谷边缘 · 请转向';m.speed=0
   }else if((!m.flying||m.height<9)&&block(x,z,5.54)){
    hint='前方有屋舍 · 请绕行';m.speed=0;
   }else{
    m.x=x;m.z=z;
   }
   // Avoid descending through roofs and windmill sails while flying nearby.
   let floor=m.flying?m.desired:0;
   if(m.flying&&block(m.x,m.z,11))floor=max(floor,15.4);
   else if(m.flying&&block(m.x,m.z,18))floor=max(floor,11.5);
   const lift=clamp((floor-m.height)*2.18,-8.5,8.5);
   m.height+=lift*dt;
   if(abs(floor-m.height)<.016)m.height=floor;
   m.step+=dt*(m.speed+abs(m.turn)*2.1);
   const h=ground(0,0),avg=(ground(2.3,-2)+ground(2.3,2)+ground(-2.3,-2)+ground(-2.3,2))*.25;
   const base=.29*h+.71*avg;
   m.base=ease(m.base,base,1-exp(-dt*ease(32,3.74,air)));
   rig.position.set(m.x,m.base,m.z);rig.rotation.y=m.yaw;rig.updateMatrixWorld(true);
   hills.update(t);gauges(dt);
   return m.height+min(1,m.height/4)*.238*Math.sin(1.6*t);
 };
 m.air(false);m.start(false,false);
 return m;
};
