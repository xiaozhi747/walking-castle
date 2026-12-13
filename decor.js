/* The kitchen and apothecary. Small objects share the cabin's instancing batches. */
window.createDecor=function({T,scene,box,orb,ring,cyl,rod,shape,art,mesh,canvas,ao,lightpool,pick,R,wood,plaster,solid,metal,timber,lime,oak,iron,ivory,teal,dark,gold,bronze,ball,quad,hx}) {

const pi=Math.PI,hp=pi/2,tw=pi*2,{sin,cos}=Math;
const moss=0x637334,grass=0x405531,russet=0xb25032,red=0x9f3031,copper=0xc17548,
      china=0xffedc5,blue=0x375c83,cream=0xe6b176,ebony=0x241f23,
      sage=0x7d9751,lilac=0x896095,malachite=0x397772;
const jewel=[teal,blue,russet,red,0x7e7339,0x4c7c63];
const pebble=new T.SphereGeometry(1,7,5), tiny=(...a)=>shape(pebble,...a);
const slim=new T.TorusGeometry(1,.046,5,34),round=new T.TorusGeometry(1,.094,6,32);
function hoop(x,y,z,r,c,a=0,b=0,bold=false){shape(bold?round:slim,x,y,z,r,r,r,c,metal,a,b)}
const lathe=p=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),19);
const jug=lathe([[0,0],[.54,0],[.53,.12],[.73,.2],[.96,.44],[1,.67],[.87,1.05],[.51,1.38],[.49,1.58],[.57,1.63],[.55,1.74],[.45,1.74],[.4,1.36],[0,1.31]]),
 jar=lathe([[0,0],[.72,0],[.82,.09],[.84,1.46],[.78,1.6],[.56,1.74],[0,1.78]]),
 pan=lathe([[0,0],[.66,0],[.85,.076],[.92,.17],[1,.43],[.946,.43],[.86,.23],[.78,.14],[.62,.09],[0,.09]]),
 bud=lathe([[0,0],[.73,0],[.68,.13],[.94,.46],[1,.81],[.96,.9],[.76,.92],[0,.92]]);
const petal=new T.OctahedronGeometry(1,1);
function pitcher(x,y,z,r,c,handle=true){
 shape(jug,x,y,z,r,r,r,c,metal);
 for(let [k,j] of [[.32,.87],[.99,.904],[1.57,.51]])hoop(x,y+k*r,z,r*j,c===china?blue:gold,hp);
 if(handle)shape(round,x+.82*r,y+.93*r,z,r*.42,r*.53,r*.44,c,metal);
 ao(x,y+.004,z,r*3.6,r*3.6)
}
function pot(x,y,z,r,c){
 shape(jar,x,y,z,r,r,r,c,metal);
 cyl(x,y+1.73*r,z,.681*r,.117*r,dark,timber);
 cyl(x,y+1.826*r,z,.796*r,.14*r,oak,timber);
 cyl(x,y+.866*r,z,.857*r,.69*r,ivory,lime);
 for(let off of [-1,1])hoop(x,y+(.84+.39*off)*r,z,r*.846,c===teal?gold:dark,hp);
 tiny(x,y+.88*r,z+r*.85,.298*r,.215*r,.055*r,pick(jewel));
 ao(x,y+.002,z,3.4*r,3.4*r)
}
function dish(x,y,z,r,c,flip=0){
 const d=flip?1:-1;
 cyl(x,y,z,r,.033,china,metal,1,hp);
 hoop(x,y,z-d*.016,r*.918,c);hoop(x,y,z-d*.018,r*.659,c);
 for(let i=0;i<12;i++){let a=i*tw/12;
  tiny(x+r*.79*cos(a),y+r*.79*sin(a),z-d*.017,r*.102,r*.046,.013,i%2?c:gold,solid,0,0,a+.54);
  tiny(x+r*.31*cos(a),y+r*.31*sin(a),z-d*.017,r*.218,r*.08,.013,c,solid,0,0,a-.41)
 }
 orb(x,y,z-d*.019,.19*r,.19*r,.011,gold)
}
const greens=[0x476231,0x69853e,0x405830,0x889940,0x8a9f68];
function vine(x,y,z,h,u=1){
 let n=Math.ceil(15*h),o=[x,y,z];
 for(let j=1;j<=n;j++){
  let t=j/n,xx=x+u*.079*sin(4*t+.5),yy=y-h*t,zz=z+.06*sin(3*t);
  rod(o,[xx,yy,zz],.009,grass,solid);o=[xx,yy,zz];
  for(let s of [-1,1]){
   let r=(.108+R()*.066)*(1-.56*t);
   shape(petal,xx+.46*s*r,yy-.3*r,zz+(R()-.5)*.15,r*.46,r,r*.24,pick(greens),solid,.2+R()*.58,R()*1.74-.87,s*(.55+R()*.81));
   if(R()<.17)tiny(xx+s*.03,yy,zz+.053,.024,.029,.023,red)
  }
 }
}
function bunch(x,y,z,h,n,color){
 for(let j=0;j<n;j++){
  let a=j*2.3999,xx=x+cos(a)*(.12+R()*.245)*h,yy=y+h*(.67+R()*.38),zz=z+sin(a)*.288*h;
  rod([x,y,z],[xx,yy,zz],.005,grass,solid);
  shape(petal,(x+xx)*.5,(y+yy)*.5,(z+zz)*.5,.054*h,.19*h,.06*h,pick(greens),solid,.3*cos(a),a,.8);
  let c=color||pick([0xe0a438,0xcc4343,0xfff1b8,0xf08a66]),r=h*(.065+R()*.062);
  for(let i=0;i<6;i++){
   let p=i*tw/6;
   tiny(xx+r*.73*cos(p),yy+r*.73*sin(p),zz,r*.631,r*.416,r*.442,c,solid,-.39,0,p)
  }
  tiny(xx,yy,zz+r*.33,.493*r,.47*r,.36*r,0xffaf27)
 }
}
function herbs(x,y,z,h,chili=false){
 rod([x,y,z],[x,y-h*.22,z],.011,bronze);
 for(let i=0;i<18;i++){
  let a=i*2.4,xx=x+.149*h*cos(a),zz=z+.14*h*sin(a),yy=y-h*(.4+.44*R());
  rod([x,y-.19*h,z],[xx,yy,zz],.005,grass,solid);
  for(let j=0;j<(chili?1:3);j++)shape(petal,xx,yy+.072*j,zz,.046*h,.189*h,.044*h,chili?pick([red,russet,0xbf3018]):pick(greens),solid,.28*cos(a)-.11,a,.47*sin(i+j))
 }
 hoop(x,y-.32*h,z,.057*h,cream,hp,0,true)
}
// Copper pan rail with S hooks over the hearth. The handle sockets, rivets,
// hammered rims and concentric wear marks are all solid objects.
rod([hx-1.28,3.606,-2.785],[hx+1.335,3.606,-2.785],.024,iron);
for(let s of [-1,1]){
 let x=hx+s*1.22;
 rod([x,3.607,-2.79],[x,4.003,-2.41],.016,iron);
 orb(x,3.605,-2.784,.053,.053,.055,bronze,metal)
}
function skillet(x,y,z,r,l,c,s){
 const q=y-l;
 hoop(x,y-.036,z,.054,bronze,0,hp,true);
 hoop(x,y-.09,z,.05,iron,0,0,true);
 rod([x,q+.67*r,z],[x,y-.138,z],.026,iron);
 rod([x,q+.91*r,z],[x,q+1.41*r,z],.043,c);
 shape(pan,x,q,z,r,r,r,c,metal,-hp*s);
 hoop(x,q,z-s*r*.43,r*.971,gold);
 if(s<0)cyl(x,q,z+.093*r,.679*r,.016,0x633631,metal,1,hp);
 for(let k of [.51,.65,.74])hoop(x,q,z+(s>0?-.018:.127)*r,r*k,k===.65?dark:bronze);
 for(let k of [-1,1])tiny(x+k*.113*r,q+r*.755,z-s*.052*r,.013,.013,.011,gold)
}
skillet(-2.538,3.61,-2.737,.24,.615,copper,1);
skillet(-2.049,3.61,-2.744,.177,.794,teal,-1);
skillet(-1.542,3.61,-2.689,.318,.6,0xa74e32,1);
skillet(-.985,3.61,-2.77,.172,.622,bronze,-1);
for(let j=0;j<2;j++){
 let x=-.669+j*.147,y=2.817+j*.156;
 hoop(x,3.566,-2.784,.051,bronze,0,hp,true);
 rod([x,3.514,-2.784],[x,y,-2.795],.017,iron);
 orb(x,y,-2.805,.074,.102,.041,j?gold:copper,metal);
}
for(let [x,r,c] of [[-1.665,.152,blue],[-1.103,.207,teal],[-.605,.14,red]])pitcher(x,2.22,-2.926,r,c);
bunch(-1.109,2.553,-2.931,.339,7,china);
herbs(-.281,3.9,-2.61,.922,true);
herbs(-.109,3.9,-2.579,1.014);
herbs(-3.37,3.942,-2.444,1.121);
for(let [x,z,h] of [[3.31,-3.379,1.397],[3.342,-3.08,.83],[3.382,-1.311,.474],[3.26,.91,1.16],[-3.343,1.341,.855],[-3.345,2.03,.684]])vine(x,3.738,z,h);
vine(2.883,3.912,-3.618,.937);
vine(-3.432,3.526,-.137,.968);
vine(-3.43,3.548,-.292,.504);
vine(-3.48,3.65,-2.384,.828);
// The stone sink and ageing olive-green cupboard under the casement.
box(-3.539,.448,-1.098,.811,.89,2.48,0x52612f,timber);
box(-3.491,.91,-1.098,.911,.115,2.611,0x915537,timber);
for(let i=-1;i<=1;i++){
 let z=-1.102+i*.796;
 box(-3.091,.486,z,.085,.714,.751,0x75853b,timber);
 box(-3.044,.477,z,.041,.541,.566,0x59642f,timber);
 orb(-3.002,.686,z,.056,.051,.051,bronze,metal);
}
ao(-3.243,.015,-1.109,1.875,3.724);
for(let i=0;i<7;i++){
 let y=.985+i*.028;
 cyl(-3.287,y,-1.92,.218,.025,i%2?teal:china,metal,1.12)
}
for(let i=0;i<3;i++)pot(-3.264,.982,-.459+i*.26,.132,pick(jewel));
pitcher(-3.344,.981,-1.46,.171,blue);
box(-3.351,1.006,-.952,.495,.022,.69,0x678ea0,metal);
for(let x of [-3.071,-3.613])box(x,1.05,-.952,.047,.169,.73,china);
for(let z of [-1.314,-.598])box(-3.351,1.05,z,.589,.169,.056,china);
pitcher(-3.621,1.266,-1.13,.161,china);
bunch(-3.621,1.53,-1.13,.492,11);
bunch(-3.67,1.579,-1.908,.44,8,0xe1565a);
bunch(3.673,1.52,3.04,.433,7,ivory);
for(let z of [2.471,2.114])pot(3.63,1.201,z,.157,pick(jewel));
// Four-colour dial, lock and wrought hinges on the wayward door.
for(let s of [-1,1]){
 box(.07+s*.942,1.38,3.914,.144,2.79,.192,dark,timber);
 box(.07+s*.84,1.38,3.852,.039,2.75,.071,bronze,metal);
 for(let y of [.31,2.467]){
  box(.07+s*.616,y,3.875,.441,.076,.061,iron,metal);
  for(let k=-1;k<=1;k++)orb(.07+s*.616+.125*k,y,3.837,.019,.019,.018,gold,metal);
 }
}
box(.07,2.754,3.91,2.157,.146,.239,oak,timber);
for(let i=0;i<4;i++){
 const g=new T.CircleGeometry(.393,32,hp*i+.012,hp-.024);
 shape(g,0,1.88,3.818,1,1,1,[0x295996,0xa82829,0x496c41,0x1b1723][i],metal,0,pi);
}
for(let i=0;i<24;i++)tiny(.433*cos(tw*i/24),1.88+.433*sin(tw*i/24),3.77,.017,.017,.017,gold);
rod([0,1.88,3.776],[.204,2.108,3.776],.026,gold);
orb(0,1.88,3.756,.084,.084,.076,bronze,metal);
box(.683,.907,3.882,.179,.39,.05,bronze,metal);
cyl(.683,.819,3.832,.028,.048,iron,metal,1,hp);
box(.683,.777,3.826,.029,.065,.047,iron);
ao(0,.01,4.049,3.386,.989);
for(let s of [-1,1]){
 let x=s*2.338;
 box(x,1.842,4.041,2.215,3.439,.11,dark,timber);
 box(x,.549,3.706,2.201,1.061,.719,moss,timber);
 for(let i=-1;i<=1;i++){
   let a=x+i*.707;
   for(let j=0;j<3;j++){
    let y=.239+j*.316;
    box(a,y,3.316,.682,.273,.081,0x8a8a43,timber);
    box(a,y,3.265,.319,.116,.048,bronze,metal);
    orb(a,y,3.208,.05,.048,.052,dark,timber);
   }
   dish(a,2.923,3.831,.295,pick(jewel),1);
 }
 for(let j of [-1,1])box(x+j*1.064,2.168,3.741,.111,2.81,.52,moss,timber);
 for(let j=0;j<4;j++)box(x,1.117+j*.741,3.698,2.33,.103,.729,moss,timber);
 for(let i=0;i<5;i++){
  let a=x-.783+i*.387;
  pot(a,1.91,3.613,.15+.062*R(),pick(jewel));
  if(i===4) {pitcher(a,1.169,3.532,.188,blue);bunch(a,1.483,3.53,.368,8)}
  else if(i<2)pitcher(a,1.169,3.507,.147+.117*R(),pick(jewel));
  else for(let j=0;j<6;j++)cyl(a,1.197+j*.048,3.613,.174,.044,j%2?china:blue,metal,1.116);
 }
 vine(x+.84,3.429,3.227,1.118);vine(x+.644,3.429,3.228,.585);
 herbs(x-.907,3.354,3.314,.601,true);
 ao(x,.01,3.701,3.41,1.884)
}
// Rustic picnic basket filled with small loaves.
function basket(x,y,z,r){
 shape(bud,x,y,z,r,r*.72,r,0xc07738,timber);
 for(let i=0;i<7;i++)hoop(x,y+.084*r*(i+1),z,r*(.727+.047*i),i%2?0xb0662f:cream,hp);
 for(let j=0;j<25;j++){
  let a=j*tw/25;
  rod([x+r*.695*cos(a),y+.063*r,z+r*.695*sin(a)],[x+r*1.026*cos(a),y+.651*r,z+r*1.026*sin(a)],r*.038,oak,solid)
 }
 shape(slim,x,y+.664*r,z,r,1.034*r,r,0xbd813d,timber);
 for(let i=-1;i<=1;i++){
  let xx=x+.48*r*i;
  orb(xx,y+.783*r,z,.327*r,.323*r,.713*r,0xc2712d,lime,.19,.218);
  for(let j=-1;j<=1;j++)tiny(xx+.062*r*j,y+(1.098-.067*Math.abs(j)-.052*j)*r,z+j*.33*r,.22*r,.039*r,.053*r,ivory,solid,.19,.15)
 }
 ao(x,y+.005,z,r*3.515,r*3.515)
}
basket(-.69,1.032,-.27,.289);basket(2.78,.01,-2.602,.43);
// Bacon, double yolks and cheese for two on blue-ringed earthenware.
const px=1.028,pz=-.224;
cyl(px,1.074,pz,.308,.043,china,metal,1.135);
hoop(px,1.1,pz,.328,blue,hp);
ao(px,1.037,pz,.98,.98);
for(let j of [-1,1]){
 let x=px-.109,z=pz+j*.102;
 for(let i=0;i<5;i++)orb(x+.047*cos(i*2.47),1.119,z+.042*sin(i*2.47),.088,.026,.076,0xfff4c6);
 orb(x,1.147,z,.064,.047,.064,0xf59b12,metal);
 // Streaks of rendered fat follow the curled edge of the bacon.
 const ribbon=(w,u,dy,c)=>{
   const strip=new T.PlaneGeometry(w,.421,4,32),a=strip.attributes.position;
   for(let i=0;i<a.count;i++){
     let s=a.getX(i)+u,k=a.getY(i);
     a.setXYZ(i,s+.012*sin(k*22+j),.012*cos(k*42+j)+.046*Math.pow(k*4.85,6)+dy+.003*sin(s*51+k*31),k)
   }
   strip.computeVertexNormals();
   const m=new T.MeshLambertMaterial({color:c,side:T.DoubleSide});
   mesh(strip,m,px+.117+j*.051,1.134,pz);
 };
 ribbon(.092,0,0,0xc9472d);ribbon(.021,.016,.004,0xffac84);ribbon(.008,-.035,.004,0xffe4a0);

}
box(-.526,1.055,.739,.39,.043,.27,oak,timber);
let cheese=new T.Shape();
cheese.moveTo(-.163,.083);cheese.lineTo(.147,.083);cheese.lineTo(.153,-.092);cheese.closePath();
shape(new T.ExtrudeGeometry(cheese,{depth:.142,bevelThickness:.003,bevelSize:.004,bevelSegments:1}),-.517,1.076,.745,1,1,1,0xedb339,lime,-hp);
for(let [x,z,r] of [[-.554,.695,.025],[-.43,.724,.043],[-.487,.751,.017]])orb(x,1.222,z,r,.004,r,0xaf6426);
for(let [x,z] of [[-.32,.23],[.759,.42]]){
 rod([x,1.049,z-.141],[x+.056,1.05,z+.13],.013,bronze);
 orb(x,1.05,z-.153,.038,.015,.061,gold,metal)
}
// Gold tooling on the book cover, brass corner bosses and a fountain pen.
function bookPoint(a,b){return [-.836+a*cos(.32)+b*sin(.32),1.296,.211-a*sin(.32)+b*cos(.32)]}
for(let i of [-1,1]){
  for(let j of [-1,1])tiny(...bookPoint(.265*i,.17*j),.026,.004,.027,bronze,metal);
  box(...bookPoint(.27*i,0),.005,.004,.345,gold,solid,0,.32);
  box(...bookPoint(0,.17*i),.54,.004,.005,gold,solid,0,.32)
}
hoop(-.836,1.296,.211,.127,gold,hp);
for(let i=0;i<8;i++){
 let a=tw*i/8;
 tiny(-.836+.058*cos(a),1.296,.211+.058*sin(a),.051,.003,.019,bronze,metal,0,-a)
}
orb(-.836,1.299,.211,.022,.005,.022,gold,metal);
rod([-1.138,1.04,.71],[-.799,1.04,.587],.014,teal);
rod([-.799,1.04,.587],[-.764,1.04,.573],.012,gold);
for(let [x,z] of [[-.39,.693],[-.432,.766],[-.462,.699]])orb(-.363,1.135+(x+.39),z,.003,.015,.017,0xb76c28);
// Warm wisps rise from the cups. A few motes trace the window shaft.
const steam=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*128),3);
steam.setAttribute('position',p);
const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 varying float b;
 void main(){
 vec4 w=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*w;
 bool mist=gl_VertexID<40;
 gl_PointSize=mist?clamp(85./max(.4,-w.z),4.,65.):2.;
 b=mist?.12*(1.-smoothstep(1.26,1.59,position.y)):.46;}`,fragmentShader:`
 varying float b;
 void main(){gl_FragColor=vec4(1.,.934,.75,b*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`});
const pts=new T.Points(steam,m);pts.frustumCulled=false;scene.add(pts);
return function(t){
 for(let i=0;i<40;i++){
  let k=(i*.05+t*.49)%1;
  p.setXYZ(i,(i<20?.063:.506)+.067*k*sin(7*k+t*2),1.261+.35*k,-.208+.03*cos(13*k+t*1.8));
 }
 for(let i=40;i<128;i++)p.setXYZ(i,-1.931+1.241*sin(i*2.769+.27*t),.735+3*((i*.618+.027*t)%1),-.79+1.51*cos(i*27+.118*t));
 p.needsUpdate=true
}
};
