/* Clockmaker's loft. One-unit metre, right-handed, Y up, an independent scene. */
window.createCabin=function(scene){
'use strict';
const T=window.THREE,pi=Math.PI,tau=2*pi,{sin,cos}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=271821;
function R(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(R()*a.length)];
function canvas(w,h,fn){
 const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
 const c=sheet.getContext('2d');fn(c,w,h);
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const noise=(c,w,h,amt)=>{let d=c.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=amt*(R()-.5);for(let k=0;k<3;k++)d.data[i+k]+=n}c.putImageData(d,0,0)};
const wood=canvas(512,192,(c,w,h)=>{
 c.fillStyle='#f2d6b1';c.fillRect(0,0,w,h);
 for(let j=0;j<300;j++){let y=R()*h;c.strokeStyle=R()<.6?'#65220628':'#fff7ee3b';c.lineWidth=.3+R()*3;
 c.beginPath();c.moveTo(0,y);c.bezierCurveTo(140,y+R()*20-10,245,y+R()*16-8,w,y);c.stroke()}
 for(let i=0;i<6;i++){c.strokeStyle='#51260e20';c.beginPath();c.ellipse(R()*w,R()*h,R()*18+8,1+R()*4,0,0,tau);c.stroke()}
 noise(c,w,h,26)
});
const plaster=canvas(512,512,(c,w,h)=>{
 c.fillStyle='#eee3ce';c.fillRect(0,0,w,h);for(let i=0;i<950;i++){c.fillStyle=pick(['#7b513510','#fff7d218','#72523708']);c.beginPath();c.arc(R()*w,R()*h,R()*34,0,tau);c.fill()}noise(c,w,h,18)
});
const fade=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [a,b] of [[0,1],[.29,.79],[.57,.38],[.79,.12],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')');c.fillStyle=g;c.fillRect(0,0,128,128)});
const face=canvas(768,768,(c,w,h)=>{
 c.translate(w/2,h/2);const g=c.createRadialGradient(0,-95,0,0,0,380);g.addColorStop(0,'#fff3c9');g.addColorStop(.84,'#e4c381');g.addColorStop(1,'#945233');c.fillStyle=g;c.fillRect(-384,-384,768,768);
 c.strokeStyle='#6f4124';for(let r of [355,348,303,297,213,209,143,57]){c.lineWidth=r===303?6:2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let j=0;j<60;j++){c.rotate(tau/60);c.fillStyle='#4d2920';c.fillRect(-2,310,j%5===0?7:3,j%5===0?31:13)}
 c.textAlign='center';c.textBaseline='middle';c.font='bold 68px Georgia,serif';for(let n of 'XII I II III IV V VI VII VIII IX X XI'.split(' ')){c.fillText(n,0,-258);c.rotate(tau/12)}
 for(let i=0;i<24;i++){c.rotate(tau/24);let r=i%3===0?196:127;c.fillStyle=i%3===0?'#874328':'#ac7441';c.beginPath();c.moveTo(0,-r);c.lineTo(0,0);c.lineTo(-20,-52);c.fill();c.fillStyle='#bf9053';c.lineTo(20,-52);c.fill()}
 c.translate(-384,-384);noise(c,w,h,22)
});
const carpet=canvas(768,512,(c,w,h)=>{
 c.fillStyle='#7f3227';c.fillRect(0,0,w,h);const gold='#dca961',blue='#264d4a',bone='#f5cb86';
 for(let i=0;i<9;i++){let q=9+i*7;c.lineWidth=i==4?26:3;c.strokeStyle=[bone,gold,blue,blue,blue,gold,bone,blue,gold][i];c.strokeRect(q,q,w-2*q,h-2*q)}
 function star(x,y,r,n,col){c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){let a=i*pi/n,d=i%2?r*.48:r;c.lineTo(x+d*cos(a),y+d*sin(a))}c.closePath();c.fill()}
 for(let x=40;x<w-20;x+=26){star(x,37,10,6,bone);star(x,h-37,10,6,bone)}
 for(let y=65;y<h-45;y+=24){star(38,y,10,6,gold);star(w-38,y,10,6,gold)}
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){star(96+i*96,112+j*96,32,8,gold);star(96+i*96,112+j*96,24,8,blue)}
 for(let i=0;i<7;i++)star(384,256,184-i*24,12,[bone,blue,gold,'#90382b',gold,blue,gold][i]);
 noise(c,w,h,38)
});
const view=canvas(1024,768,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#68b4e5');g.addColorStop(.68,'#f7ffff');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<16;i++){let u=R()*w,v=R()*370;for(let j=0;j<14;j++){c.fillStyle='#fffcf3b5';c.beginPath();c.arc(u+j*17,v-R()*14,10+46*Math.sin(j*pi/14)*R(),0,tau);c.fill()}}
 for(let j=0;j<6;j++){let color=['#91bad2','#70a5bf','#558d9b','#619c64','#95b954','#c2d664'][j];c.fillStyle=color;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=2){let y=423+j*64+43*sin(x*.007+j*4)+14*cos(x*.015+j);if(j<3)y+=46*sin(x*.021+.64*j)+R()*8;c.lineTo(x,y)}c.lineTo(w,h);c.fill()}
 for(let i=0;i<240;i++){c.fillStyle=pick(['#f6c954','#fff6c8','#efaa64']);c.fillRect(R()*w,670+R()*120,3+R()*7,4)}
 noise(c,w,h,9)
});
const bronze=0xb77938,gold=0xe7ad4f,dark=0x41251b,oak=0xb27040,teal=0x255855,ivory=0xffda9c,iron=0x30272a,ruby=0x993e2a;
const solid=new T.MeshLambertMaterial(),timber=new T.MeshLambertMaterial({map:wood}),lime=new T.MeshLambertMaterial({map:plaster}),metal=new T.MeshPhongMaterial({specular:0x75604a,shininess:36});
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),quad=new T.PlaneGeometry(),tube=new T.CylinderGeometry(1,1,1,20);
const cache=new Map(), batches=new Map(),placeholder=new T.Object3D();
function cached(key,f){if(!cache.has(key))cache.set(key,f());return cache.get(key)}
function shape(g,x,y,z,a,b,d,col,mat=solid,rx=0,ry=0,rz=0){
 const p=placeholder;p.position.set(x,y,z);p.scale.set(a,b,d);
 if(rx?.isQuaternion)p.quaternion.copy(rx);else p.rotation.set(rx,ry,rz);p.updateMatrix();
 const id=g.uuid+mat.uuid;if(!batches.has(id))batches.set(id,{g,mat,els:[]});batches.get(id).els.push([p.matrix.clone(),col])
}
const box=(...a)=>shape(cube,...a),orb=(...a)=>shape(ball,...a);
const cyl=(x,y,z,r,h,col,m=solid,top=1,rx=0,ry=0,rz=0)=>shape(top===1?tube:cached('c'+top,()=>new T.CylinderGeometry(top,1,1,28)),x,y,z,r,h,r,col,m,rx,ry,rz);
function ring(x,y,z,r,s,col,rx=0,ry=0,rz=0){shape(cached('r'+r+':'+s,()=>new T.TorusGeometry(r,s,7,48)),x,y,z,1,1,1,col,metal,rx,ry,rz)}
function rod(a,b,r,col,m=metal){const p=V(...a),v=V(...b).sub(p),mid=p.addScaledVector(v,.5);shape(tube,mid.x,mid.y,mid.z,r,v.length(),r,col,m,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))}
function mesh(g,mat,x,y,z,o=scene){const a=new T.Mesh(g,mat);o.add(a);a.position.set(x,y,z);return a}
function art(map,x,y,z,w,h,rx=0,ry=0,lit=false){
 let mat=lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
 let m=mesh(quad,mat,x,y,z);m.scale.set(w,h,1);m.rotation.set(rx,ry,0);return m
}
const shadowMat=new T.MeshBasicMaterial({map:fade,transparent:true,opacity:.73,depthWrite:false,color:0xffffff});
function ao(x,y,z,w,d,rx=-pi/2,ry=0){shape(quad,x,y,z,w,d,1,0x210e0b,shadowMat,rx,ry)}
function lightpool(x,y,z,w,h,c,op=.45,rx=0,ry=0){
 let m=mesh(quad,new T.MeshBasicMaterial({map:fade,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:op}),x,y,z);m.scale.set(w,h,1);m.rotation.set(rx,ry,0);return m
}
// Roughcast walls and heavy pegged beams.
box(0,2.15,-4.28,8.22,4.3,.16,0xbdba91,lime);
box(0,2.15,4.28,8.22,4.3,.16,0xbaa777,lime);
for(let s of [-1,1]){
 box(4.08*s,2.15,0,.16,4.3,8.4,0xbbbe91,lime);
 for(let y of [.19,.42,3.92]){box(0,y,4.13*s,8,.11,.11,dark,timber);box(3.94*s,y,0,.11,.11,8.4,dark,timber)}
 for(let x of [-3.89,0,3.89])box(x,2.13,s*4.08,.21,4.25,.23,dark,timber);
 for(let z of [-2.8,0,2.8])box(3.9*s,2.13,z,.21,4.25,.23,dark,timber);
 ao(0,.015,4.1*s,13,1.8);ao(s*3.95,.018,0,1.5,13)
}
for(let i=0;i<23;i++){
 let z=-4.02+i*.365;
 box(0,-.049,z,8.2,.096,.364,pick([0x94583c,0xa6613c,0xc17d51,0xb67545]),timber);
 box(0,4.36,z,8.1,.12,.367,0x855338,timber);
 for(let j of [-1,1])cyl(3.66*j,0,z,.019,.005,iron)
}
for(let z of [-3.96,-2.25,-.5,1.25,3]){box(0,4.12,z,8,.36,.28,0x5d3825,timber);for(let s of [-1,1])box(3.48*s,3.62,z,1.35,.17,.17,dark,timber,0,0,s*.74)}
art(carpet,.04,.012,.12,4.9,3.32,-pi/2);
for(let i=0;i<78;i++)for(let k of [-1,1])box(2.53*k,.009,-1.52+i*.042,.18,.01,.022,ivory);
// Casements with translucent sun pools.
const panes=[];
function windowBay(s,z,w,h,y){
 const x=3.86*s;
 const pane=art(view,x,y,z,w,h,0,-s*pi/2,true);panes.push(pane.material);
 for(let u of [-1,0,1]){box(x-s*.082,y,z+u*w/2,.18,h+.24,u===0?.067:.115,oak,timber);
 box(x-s*.076,y+u*h/2,z,.17,u===0?.08:.13,w+.15,oak,timber)}
 box(s*3.72,y-h*.5-.06,z,.52,.095,w+.4,0x905036,timber);
 for(let side of [-1,1]){
  let zz=z+side*(w*.5-.033);for(let j=0;j<6;j++){
   let m=zz+side*(j-3)*.063;let shade=j%2?0x9e3430:0xb34930;
   rod([3.657*s, y+h*.5+.09,m],[3.61*s,y-.39,zz+side*.24+(j-3)*.031],.063,shade,solid);
   rod([3.61*s,y-.39,zz+side*.24+(j-3)*.031],[3.654*s,y-h*.5,m+side*.18],.06,shade,solid)
  }
  ring(s*3.61,y-.39,zz+side*.24,.116,.023,gold,pi/2)
 }
 return lightpool(s*3.51,y,z,w*1.7,h*1.62,0xffdf9b,.2,0,-s*pi/2)
}
const shaft=windowBay(-1,-1.11,2.55,2.03,2.28);
const shaft2=windowBay(1,2.57,1.86,1.96,2.2);
const patch=lightpool(-2.6,.033,-.91,3.49,4.25,0xffce76,.30,-pi/2);
// Dark-brick fireplace, arched hood and brass kettle.
const hx=-1.72;
box(hx,1.16,-4.01,2.56,2.35,.27,0x41201b);
for(let j=0;j<10;j++)for(let k=0;k<6;k++){
 const x=(k-2.5)*.39+(j%2)*.195;box(hx+x,j*.213+.11,-3.845,.379,.205,.11,pick([0x2b1816,0x31201b,0x251918,0x301f1a]),lime)
}
for(let k of [-1,1]){
 for(let j=0;j<8;j++)box(hx+k*1.092,j*.227+.185,-3.52,.373,.213,.84,pick([0x633128,0x582c25,0x50312d,0x6f422f]),lime)
 box(hx+k*1.11,1.2,-3.075,.055,1.15,.07,iron)
}
box(hx,.09,-3.38,2.76,.18,1.56,0x70524a,lime);
ao(hx,.015,-2.82,4.21,1.74);
box(hx,1.99,-3.51,2.81,.18,1.19,dark,timber);
box(hx,2.121,-3.51,2.871,.118,1.21,oak,timber);
box(hx,1.86,-3.01,2.715,.088,.13,bronze,metal);
for(let j=-7;j<=7;j++)orb(hx+j*.174,1.93,-2.901,.027,.027,.028,gold,metal);
const hood=new T.CylinderGeometry(.35,1,1,4);hood.rotateY(pi/4);
shape(hood,hx,2.95,-3.53,1.92,1.53,.83,0x362c2a,metal);
box(hx,3.91,-3.53,.93,.69,.51,iron,metal);
for(let s of [-1,1])rod([hx+s*1.343,2.2,-2.925],[hx+s*.446,3.71,-3.304],.033,bronze);
for(let y of [2.24,2.3,3.68])box(hx,y,-3.53,y>3?1.16:2.741,.06,y>3?.6:1.231,bronze,metal);
const animateFire=createFire(scene,hx);
// Crown clock with a pinion train and independently moving hands.
const cx=1.52,cy=2.67;
box(cx,2.09,-4.012,2.36,3.71,.29,dark,timber);
box(cx,2.03,-3.836,2.134,3.41,.1,teal,lime);
for(let s of [-1,1]){
 let x=cx+s*1.13;
 cyl(x,1.85,-3.69,.133,3.16,oak,timber);
 for(let y of [.38,.58,2,2.1,3.56])cyl(x,y,-3.69,.155,.057,gold,metal);
 orb(x,3.67,-3.69,.164,.218,.164,bronze,metal)
}
for(let y of [.21,.32,1.56])box(cx,y,-3.73,2.53,.106,.43,oak,timber);
ao(cx,.017,-3.68,3.4,1.34);
cyl(cx,cy,-3.67,1.166,.31,0x522d20,timber,1,pi/2);
for(let [r,s,c] of [[1.126,.069,bronze],[1.06,.034,gold],[.987,.04,dark],[.945,.023,gold]])ring(cx,cy,-3.495,r,s,c);
mesh(new T.CircleGeometry(.947,80),new T.MeshLambertMaterial({map:face,emissive:0x4a2c11}),cx,cy,-3.496);
for(let i=0;i<24;i++)orb(cx+1.113*cos(i*pi/12),cy+1.113*sin(i*pi/12),-3.426,.026,.026,.031,gold,metal);
const cogMat=new T.MeshPhongMaterial({color:0xc38338,specular:0x9b7041,shininess:23});
const wheels=[];
function wheel(x,y,z,r,n,rate){
 let profile=new T.Shape();
 for(let i=0;i<n*4;i++){
  const a=i*tau/(n*4),d=(i%4<2?r:r*.877);
  if(i)profile.lineTo(d*cos(a),d*sin(a));else profile.moveTo(d*cos(a),d*sin(a))
 }
 profile.closePath();
 for(let j=0;j<6;j++){let a=(j+.5)*pi/3,p=new T.Path();p.absarc(.513*r*cos(a),.513*r*sin(a),.19*r,0,tau,true);profile.holes.push(p)}
 let o=mesh(new T.ExtrudeGeometry(profile,{depth:.037,bevelSegments:1,bevelThickness:.007,bevelSize:.005,curveSegments:8}),cogMat,x,y,z);
 cyl(x,y,z+.038,r*.211,.13,iron,metal,1,pi/2);
 orb(x,y,z+.123,.046,.046,.025,gold,metal);
 ao(x,y,-3.768,r*3.7,r*3.7,0);
 wheels.push({o,rate})
}
wheel(cx-.607,1.108,-3.671,.386,20,.255);
wheel(cx-.269,.64,-3.656,.224,12,-.425);
wheel(cx+.62,.88,-3.669,.433,22,-.2318);
wheel(cx+.289,1.34,-3.646,.184,10,.51);
const pendulum=new T.Group();pendulum.position.set(cx,1.91,-3.592);scene.add(pendulum);
mesh(cube,cogMat,0,-.626,0,pendulum).scale.set(.039,1.33,.043);
mesh(ball,cogMat,0,-1.167,.086,pendulum).scale.set(.222,.222,.091);
const hands=[];
for(let i=0;i<3;i++){
 let hand=new T.Group();scene.add(hand);hand.position.set(cx,cy,-3.432+i*.033);
 let l=[.53,.75,.831][i],s=[.049,.034,.012][i],m=new T.MeshLambertMaterial({color:i===2?0xa92313:0x251726});
 mesh(cube,m,0,l*.37,0,hand).scale.set(s,l*1.182,.024);
 mesh(cube,m,0,l*.85,0,hand).scale.set(s*1.7,s*1.7,.025);hand.children[1].rotation.z=.78;hands.push(hand)
}
orb(cx,cy,-3.316,.075,.075,.052,gold,metal);
// The bookbinder's wall and deep green cupboard.
function bottle(x,y,z,h,col){
 let r=h*.227;
 cyl(x,y+h*.29,z,r,h*.56,col,metal);
 orb(x,y+h*.548,z,r,h*.189,r,col,metal);
 cyl(x,y+h*.79,z,r*.44,h*.266,col,metal);cyl(x,y+h*.912,z,r*.56,h*.054,gold,metal);cyl(x,y+h*.96,z,r*.346,h*.089,oak);
 cyl(x,y+h*.321,z,r*1.02,.235*h,ivory)
}
const bookColors=[0x316868,0x63547b,0xa25436,0x365072,0x803233,0x94753c,0x325349];
for(let s of [-1,1]){
 let x=3.705*s,z=s===1?-1.23:2.19,len=s===1?4.41:2.217;
 box(x+.219*s,1.89,z,.06,3.69,len,0x422119,timber);
 for(let j of [-1,0,1])box(x,1.9,z+j*len*.5,.586,3.76,.089,dark,timber);
 for(let i=0;i<=6;i++){
  let y=.62+i*.502;
  box(x,y,z,.615,.074,len+.14,s===1?oak:teal,timber);
  if(i===6)continue;
  for(let j of [-1,1]){
   let left=z+(j-1)*len*.25+.09,limit=left+len*.5-.14;
   while(left<limit-.1){
    let w=.058+R()*.094,h=.286+R()*.154;
    if(R()<.16&&limit-left>.195){bottle(x-.012*s,y+.04,left+.102,.29+R()*.133,pick([teal,0x295275,ruby,0x67814d]));left+=.22;continue}
    let b=x-(.05+R()*.033)*s;
    box(b,y+.04+h/2,left+w*.5,.334,h,w-.005,pick(bookColors));
    for(let t of [.2,.81])box(b-.172*s,y+.04+h*t,left+w*.5,.012,.013,w*.91,gold,metal);
    left+=w
   }
  }
 }
 box(x,.321,z,.53,.62,len,dark,timber);
 for(let j of [-1,1]){box(x-.28*s,.33,z+j*len*.245,.075,.459,len*.456,teal,timber);
 orb(x-.344*s,.36,z+j*.162,.041,.045,.045,gold,metal)}
}
box(.07,1.39,4.058,1.95,2.86,.15,dark,timber);
for(let i=-4;i<=4;i++)box(.07+i*.19,1.34,3.953,.185,2.646,.087,teal,timber);
cyl(0,1.88,3.895,.422,.09,0xd89b4a,metal,1,pi/2);
ring(0,1.88,3.836,.431,.066,bronze);
orb(.68,.97,3.796,.103,.103,.104,bronze,metal);
function plant(x,y,z,h){
 cyl(x,y+.153*h,z,.138*h,.305*h,0x9e442a,lime,1.28);
 cyl(x,y+.308*h,z,.187*h,.056*h,0xba6039);
 cyl(x,y+.337*h,z,.157*h,.021*h,dark);
 for(let i=0;i<15;i++){
  let a=i*2.399,d=(.09+R()*.21)*h,l=(.48+R()*.36)*h;
  let xx=x+d*cos(a),zz=z+d*sin(a);rod([x,y+.311*h,z],[xx,y+l,zz],.009*h,0x2e5a2b,solid);
  orb(xx,y+l,zz,.056*h,.164*h,.075*h,pick([0x91a850,0x678f47,0x386943,0x81a050]),solid,0,-a,-.36-d*1.51)
 }
}
plant(-3.643,1.257,-1.897,.757);plant(-3.675,1.257,-.254,.535);plant(3.665,1.21,3.06,.783);plant(-3.19,0,-2.676,1.503);
plant(2.99,0,2.737,1.39);plant(-2.98,0,2.738,1.02);
for(let i=0;i<9;i++)bottle(-2.906+.128*i,2.19,-2.969,.25+.245*R(),pick([teal,0x5b8292,ruby,0x83844f]));
// Low dining table with turned legs, cloth, breakfast, a letter, ink and tea.
const tx=.1,tz=.162;
ao(tx,.024,tz,4.57,2.941);
for(let x of [-1.045,1.249])for(let z of [-.41,.731]){
 cyl(x,.47,z,.085,.876,dark,timber,1.25);
 for(let y of [.13,.24,.671])orb(x,y,z,.12,.086,.12,oak,timber);
 ao(x,.023,z,.63,.56)
}
box(tx,.851,tz,2.611,.251,1.391,dark,timber);
box(tx,.935,tz,2.776,.106,1.563,oak,timber);
for(let j=0;j<6;j++)box(tx,.999,tz-.625+j*.25,2.759,.048,.246,0xc18c5d,timber);
for(let i=-8;i<=8;i++)orb(tx+i*.143,.839,.874,.026,.026,.028,bronze,metal);
box(.324,1.026,tz,.711,.013,1.592,0xb7442e,lime);
for(let z of [-.633,.957]){
 box(.324,.873,z,.711,.324,.023,0xaf382c,lime);
 for(let i=-6;i<=6;i++)box(.324+i*.054,.697,z,.023,.082,.022,ivory)
}
for(let i of [-1,1])box(.324+i*.298,1.035,tz,.017,.01,1.591,gold);
for(let j=0;j<3;j++){
 let x=-.836,z=.313-.051*j;
 box(x,1.076+j*.086,z,.612,.086,.423,bookColors[j*2],solid,0,j*.16);
 box(x,1.076+j*.086,z,.581,.048,.427,ivory,lime,0,j*.16)
}
ao(-.821,1.029,.32,1.13,.88);
for(let x of [.063,.506]){
 orb(x,1.065,-.208,.161,.029,.161,ivory);
 cyl(x,1.168,-.208,.067,.171,0xeddeb0,metal,1.54);
 cyl(x,1.256,-.208,.09,.003,0x733818);ring(x,1.259,-.208,.101,.009,gold,pi/2);
 ring(x+.103,1.183,-.208,.057,.014,ivory)
}
ao(.357,1.037,.48,.872,.75);cyl(.343,1.064,.41,.263,.039,ivory,metal,1.167);
ring(.343,1.088,.41,.285,.012,teal,pi/2);
for(let i=0;i<6;i++){
 let x=.36+.134*cos(i),z=.41+.136*sin(i);
 orb(x,1.138,z,.091,.062,.087,pick([0xd99631,0xb1321c,0xaf4125]),metal);
 rod([x,1.19,z],[x+.02,1.234,z],.008,dark)
}
bottle(.973,1.037,.562,.385,teal);
ao(1,1.036,.55,.363,.367);
for(let [x,z] of [[-.77,-.945],[1.792,.33]]){
 const side=x>0;
 box(x,.535,z,.738,.13,.713,oak,timber);ao(x,.022,z,1.27,1.168);
 for(let i of [-1,1])for(let j of [-1,1]){
  let back=(side?i:-j)===1;
  cyl(x+i*.296,back?.585:.269,z+j*.282,.04,back?1.147:.524,dark,timber);
  if(back)orb(x+i*.296,1.164,z+j*.282,.061,.066,.061,bronze,metal)
 }
 orb(x,.615,z,.409,.122,.39,ruby,lime);
 box(x+(side?.298:0),.976,z-(side?0:.282),side?.093:.651,.298,side?.633:.098,oak,timber)
}
// Clouds of gold in the upper lamplight.
const bulbs=[];
for(let [x,y,z] of [[-.15,3.018,-.612],[-3.037,3.037,-2.761],[2.965,2.812,1.225]]){
 rod([x,4.29,z],[x,y+.14,z],.019,iron);
 orb(x,y+.218,z,.106,.099,.106,bronze,metal);cyl(x,y+.143,z,.277,.192,teal,metal,.351);
 ring(x,y+.045,z,.285,.019,gold,pi/2);
 mesh(ball,new T.MeshBasicMaterial({color:0xffe1a2}),x,y-.031,z).scale.set(.131,.164,.131);
 let m=new T.Sprite(new T.SpriteMaterial({map:fade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff9e34,opacity:.38}));
 m.position.set(x,y-.033,z);m.scale.set(1.18,1.18,1.18);scene.add(m);bulbs.push(m)
}
const animateRoom=createDecor({T,scene,box,orb,ring,cyl,rod,shape,art,mesh,canvas,ao,lightpool,pick,R,wood,plaster,solid,metal,timber,lime,oak,iron,ivory,teal,dark,gold,bronze,ball,quad,hx});
for(const {g,mat,els} of batches.values()){
 const b=new T.InstancedMesh(g,mat,els.length);
 els.forEach(([matrix,col],i)=>{b.setMatrixAt(i,matrix);b.setColorAt(i,new T.Color(col))});
 scene.add(b)
}
batches.clear();
// Sun through the western panes. Cache the depth map for the static furnishings.
const sun=new T.DirectionalLight(0xffe4ac,1.21);
sun.position.set(-3.55,3.44,-1.29);sun.target.position.set(1.25,.16,.97);
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-5.7,right:5.7,bottom:-4.6,top:4.6,near:.11,far:12});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.008;
sun.shadow.radius=3;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
scene.add(sun,sun.target);
scene.traverse(b=>{if(b.isMesh&&(b.material?.isMeshLambertMaterial||b.material?.isMeshPhongMaterial)&&!b.material.transparent){
 b.receiveShadow=true;b.castShadow=true
}});
const ambient=new T.HemisphereLight(0xfffadf,0xe2c7bc,1.64);scene.add(ambient);
function source(x,y,z,col,p,d){let m=new T.PointLight(col,p,d,1.7);m.position.set(x,y,z);scene.add(m);return m}
const fire=source(hx,.64,-3.27,0xff7c24,1.35,4.7),lamp=source(-.15,2.76,-.564,0xffbe72,4.25,6),sky=source(-3.308,2.37,-1.159,0xfff1d1,6.5,7.49),clock=source(2.164,3.03,-1.965,0xffcd84,2.39,4.471);
const daylightColor=new T.Color(0xffffff),eveningColor=new T.Color(0xff9c75),moonColor=new T.Color(0x4560a5),white=new T.Color();
const views=[
 {name:'钟楼',title:'山风里的钟楼',desc:'炉火醒了，早餐的香气漫过了旧木桌。',eye:[-.96,2.346,3.15],target:[-.254,1.833,-2.95]},
 {name:'炉火',title:'壁炉',desc:'火星从炭床上升起，照亮铁架和砖墙。',eye:[-1.72,.975,-1.63],target:[-1.72,.61,-3.35]},
 {name:'时钟',title:'大钟的心跳',desc:'四只黄铜齿轮牵着摆锤，数着山谷的时光。',eye:[.575,1.963,.962],target:[1.524,2.026,-3.638]},
 {name:'窗畔',title:'山间的早茶',desc:'茶还温着，翻过书脊就能望见雪山。',eye:[1.682,1.682,1.957],target:[-1.212,1.465,-.23]},
 {name:'早餐',icon:'food',title:'两颗煎蛋',desc:'面包和奶酪都上了桌，培根还冒着热气。',eye:[1.186,2.24,1.491],target:[.299,1.159,.069]},
 {name:'彩门',icon:'back',title:'四扇门的秘密',desc:'橱柜上摆满陶罐，门边的黄铜指针停在红色。',eye:[.2,2.194,-1.128],target:[.1,1.857,3.63]}
];
function update(t,d=1,e=0,n=0){
 const f=sin(12*t)+.59*sin(26*t+1.75)+.37*sin(17*t-.64);
 fire.intensity=1.4+.128*f+.53*n;animateFire(t,d,e,n);animateRoom(t,d,e,n);
 pendulum.rotation.z=.225*sin(t*pi);wheels.forEach(({o,rate})=>o.rotation.z=t*rate);
 hands[0].rotation.z=.96-t*tau/43200;hands[1].rotation.z=-1.06-t*tau/3600;hands[2].rotation.z=-2.27-Math.floor(t)*tau/60;
 white.setRGB(daylightColor.r*d+eveningColor.r*e+moonColor.r*n,daylightColor.g*d+eveningColor.g*e+moonColor.g*n,daylightColor.b*d+eveningColor.b*e+moonColor.b*n);
 panes.forEach(m=>m.color.copy(white));ambient.intensity=1.04*d+.793*e+.482*n;sun.intensity=1.26*d+.704*e+.145*n;sun.color.copy(white);sky.intensity=3.27*d+2.78*e+1.75*n;sky.color.copy(white);
 lamp.intensity=4.735*d+6.18*e+7.063*n;clock.intensity=2.35+1.67*n;
 bulbs.forEach(m=>m.material.opacity=.37+.22*n);patch.material.opacity=.408*d+.223*e+.041*n;
 shaft.material.opacity=shaft2.material.opacity=.209*d+.231*e+.024*n
}
function RNG(i){return Math.abs(sin(349*i))}
update(0,1,0,0);return {views,update}
};
