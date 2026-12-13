/* A living hearth: a small volume of advected incandescent gas, cast-iron firedogs and glowing charcoal. */
window.createFire=function(scene,hx){
 const T=window.THREE,root=new T.Group(),v=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI;
 scene.add(root);root.position.set(hx,.18,-3.35);
 let seed=2026;function rnd(){seed=Math.imul(seed,16807)>>>0;return seed/4294967296}
 const pixels=Uint8Array.from({length:65536},()=>rnd()*256);
 const noise=new T.DataTexture(pixels,256,256,T.RedFormat);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;
 const uniforms={grit:{value:noise},t:{value:0},viewOrigin:{value:root.position},blink:{value:1},gaze:{value:new T.Vector2()}};
 const nGL=`uniform sampler2D grit;uniform float t;
 float noise(vec2 p){return texture2D(grit,(p+.5)/256.).r;}
 float sq(float p){return p*p;}`;
 const flame=new T.Mesh(new T.BoxGeometry(1.66,1.48,1.1),new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 local;uniform vec3 viewOrigin;
 void main(){vec4 w=modelMatrix*vec4(position,1.);local=w.xyz-viewOrigin;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:nGL+`
 uniform mat4 projectionMatrix;uniform float blink;uniform vec2 gaze;uniform vec3 viewOrigin;varying vec3 local;
 float body(vec3 p){
   float y=p.y;
   float h=y-.116;
   float w=sin(4.5*t-h*11.)*.053+sin(7.*t-h*23.)*.016;
   p.x-=w*y+sin(2.*t)*.023;
   float lean=sin(2.3*t)*.075;
   p.x-=lean*y*y+.054*smoothstep(.58,.95,y)*sin(29.*y-6.2*t);
   vec2 j=vec2(p.x+.55*p.z,y-t*.88);
   float rough=(noise(j*6.2)-.5)*.076+(noise(j*14.6)-.5)*.029;
   float radius=.381-.347*max(0.,h-.077)-.042*smoothstep(.61,.91,y);
   radius+=sin(23.*h-5.*t)*.011+rough*(.48+.83*y);
   float d=length(p.xz*vec2(1.,1.17))-radius;
   float tip=y-1.014-.097*sin(t*4.9);d+=.75*max(0.,tip+.018)+.285*max(0.,tip+.126);
   d=max(d,.039-y+.079*smoothstep(.25,.38,abs(p.x)));
   for(int k=0;k<3;k++){
     float a=float(k),s=k==1?1.:-1.;
     float h1=.356+a*.209+.082*sin(5.9*t+a*2.);
     vec3 q=vec3(p.x-s*(.381-.262*h1+.043*sin(5.*t+a*3.)+.057*(y-h1)),(y-h1)*.53,p.z*1.13);
     float dd=length(q)-.091+.29*(y-h1)+.63*rough;
     d=min(d,dd);
   }
   return d;
 }
 void main(){
   vec3 eye=cameraPosition-viewOrigin;
   vec2 ax=normalize(eye.xz+vec2(.00001));mat2 turn=mat2(ax.y,ax.x,-ax.x,ax.y);
   vec3 p=local;p.xz=turn*p.xz;eye.xz=turn*eye.xz;
   vec3 rd=normalize(p-eye);
   float nearest=1.;vec3 nearPt=p;
   for(int i=0;i<23;i++){
     float d=body(p);
     if(d<nearest){nearest=d;nearPt=p;}
     if(d<.002||p.z<-.47||p.y<-.01)break;
     p+=rd*max(.003,d*.73);
   }
   p=nearPt;
   if(nearest>.067)discard;
   float alpha=1.-smoothstep(.0005,.016+max(0.,p.y-.29)*.021,nearest);
   vec2 f=vec2(p.x,p.y-t*.71);
   float n=(noise(f*5.)-.5)*.061+(noise(f*15.5)-.5)*.023+(noise(f*33.)-.5)*.011;
   vec2 mid=vec2((p.x-.017*sin(t*3.))*1.53,p.y-.287);
   float r=length(mid)+n+.025*sin(t*4.)+.15*(.26-p.z);
   vec3 c=mix(vec3(1.,.837,.301),vec3(1.,.532,.082),smoothstep(.03,.362,r));
   c=mix(c,vec3(.869,.216,.052),smoothstep(.235,.61,r));
   c=mix(c,vec3(.627,.109,.052),smoothstep(.435,.721,r));
   alpha*=.987-.28*smoothstep(.35,.77,r);
   vec3 wp=p;wp.xz=transpose(turn)*wp.xz;
   vec4 clip=projectionMatrix*viewMatrix*vec4(wp+viewOrigin,1.);
   gl_FragDepth=.5+.5*clip.z/clip.w;
   gl_FragColor=vec4(c,alpha);
 }`}));
 flame.position.y=.707;flame.renderOrder=4;root.add(flame);
 const metal=new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 P,N;uniform vec3 viewOrigin;
 void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz-viewOrigin;N=normalMatrix*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:nGL+`
 varying vec3 P,N;
 void main(){
   vec3 n=normalize(N);vec3 l=normalize(mat3(viewMatrix)*(vec3(0.,.45,0.)-P));
   vec3 vv=normalize(mat3(viewMatrix)*(vec3(0.,.8,1.8)-P));
   float lit=max(0.,dot(l,n));
   float r=pow(1.-abs(n.z),3.);
   float spec=pow(max(0.,dot(normalize(l+vv),n)),9.);
   vec3 c=vec3(.057,.041,.056)+vec3(.147,.068,.028)*lit+
        vec3(.731,.256,.077)*(.46*spec+.8*lit*r)+vec3(.043,.106,.14)*r;
   c*=.79+.29*noise(P.xy*117.)+.13*noise(P.yz*222.);
   gl_FragColor=vec4(abs(P.x)>.897?vec3(.116,.057,.042):c,1.);
 }`});
 const bits=[];
 function part(g,x,y,z,a=1,b=1,c=1,angle=0){const h=g.index?g.toNonIndexed():g;h.scale(a,b,c);h.rotateZ(angle);h.translate(x,y,z);bits.push(h)}
 const orb=(x,y,z,a,b,c,r)=>part(new T.SphereGeometry(1,16,12),x,y,z,a,b,c,r);
 function tube(r,...p){part(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>v(...q))),24,r,9,false),0,0,0)}
 const Z=.505;
 for(const s of [-1,1]){
   let x=s*.7;
   part(new T.BoxGeometry(.347,1.611,.795),s*1.09,.831,-.17);
   tube(.032,[x-.142,0,Z],[x-.105,.131,Z],[x,.176,Z],[x+.105,.131,Z],[x+.142,0,Z]);
   tube(.026,[x,.154,Z],[x,.181,.17],[x,.164,-.259],[x,0,-.31]);
   orb(x,.309,Z,.055,.176,.054);orb(x,.519,Z,.059,.078,.062);
   orb(x,.514,Z+.054,.013,.032,.015);orb(x,.478,Z+.049,.025,.006,.008);
   for(let k of [-1,1]){
     orb(x+k*.024,.533,Z+.055,.019,.009,.008,k*.15);
     tube(.012,[x+k*.032,.438,Z],[x+k*.051,.374,Z+.035],[x+k*.041,.337,Z+.051],[x+k*.008,.414,Z+.058],[x+k*.007,.443,Z+.065]);
   }
   orb(x,.205,Z,.068,.016,.068);
 }
 tube(.022,[-.709,.206,Z],[0,.206,Z],[.709,.206,Z]);
 // Forged scrolls catch a thin rim of firelight against the back wall.
 for(const s of [-1,1]){
   const line=[[s*.695,.19,-.295],[s*.695,.36,-.295],[s*.586,.57,-.295],[s*.44,.69,-.295]];
   for(let i=0;i<=12;i++){
     let a=i*.448,r=.159-i*.0085;
     line.push([s*(.433+r*Math.cos(a-1.57)),.859+r*Math.sin(a-1.57),-.295]);
   }
   tube(.018,...line);
   tube(.011,[s*.79,.095,-.295],[s*.73,.361,-.295],[s*.569,.43,-.295],[s*.22,.55,-.295],[s*.09,.7,-.295]);
   orb(s*.69,.526,Z+.063,.009,.003,.003);
 }
 const merged=new T.BufferGeometry();
 for(let id of ['position','normal']){
   let a=new Float32Array(bits.reduce((s,g)=>s+g.attributes[id].array.length,0));let i=0;
   for(let g of bits){let b=g.attributes[id].array;a.set(b,i);i+=b.length}
   merged.setAttribute(id,new T.BufferAttribute(a,3));
 }
 root.add(new T.Mesh(merged,metal));
 const coal=new T.ShaderMaterial({uniforms,
 vertexShader:`varying vec3 P,N,V;uniform vec3 viewOrigin;
 void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);P=w.xyz-viewOrigin;N=mat3(instanceMatrix)*normal;V=position;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:nGL+`
 varying vec3 P,N,V;
 void main(){
   vec3 n=normalize(N);
   vec2 p=vec2(P.x+.47*P.y,P.z+.88*P.y);
   float a=noise(p*55.);
   float b=noise(p*118.);
   float crack=abs(noise(p*vec2(23.,14.)+a*.33)-.49);
   float fire=1.-smoothstep(.2,.85,length(vec3(P.x,P.y-.09,P.z)));
   float line=(1.-smoothstep(.011,.086,crack))*(.27+.73*a);
   float ember=smoothstep(.41,.88,fire*.53+line*.57+.23*b+.051*sin(t*4.+P.x*6.))*(.184+.816*smoothstep(.016,.093,P.y));
   vec3 c=mix(vec3(.041,.025,.031),vec3(.189,.099,.087),a*.66+b*.31);
   c*=.53+.67*max(0.,n.y);
   c+=vec3(.335,.103,.028)*fire*max(0.,dot(n,normalize(vec3(0.,.28,0.)-P)));
   c+=vec3(.888,.082+.159*ember,.031)*ember;
   gl_FragColor=vec4(c,1.);
 }`});
 const logs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),coal,512);
 const tmp=new T.Object3D();let count=0;
 function briquette(x,y,z,a,b,c,r){
   tmp.position.set(x,y,z);tmp.scale.set(a,b,c);tmp.rotation.set(.08*rnd(),r,.13*(rnd()-.5));tmp.updateMatrix();logs.setMatrixAt(count++,tmp.matrix);
 }
 for(let k=0;k<2;k++)for(let s of [-1,1]){
   let x=.337*s,z=k?.227:-.215,r=(k?-.33:.33)*s;
   briquette(x,.101,z,.363,.091,.093,r);
   for(let j=0;j<26;j++){
      let u=(rnd()-.5)*.622,q=(rnd()-.5)*.128;
      briquette(x+u,.129+rnd()*.026,z-u*r+q,.055+.061*rnd(),.029+.022*rnd(),.035+rnd()*.027,r);
   }
 }
 for(let i=0;i<384;i++){
   let x=rnd()*1.722-.861,z=rnd()*1.083-.38;
   let a=.006+.035*Math.pow(rnd(),3);
   briquette(x,.004+.197*a,z,a,.487*a,.81*a,rnd()*pi)
 }
 logs.count=count;root.add(logs);
 const floorMat=new T.ShaderMaterial({uniforms,vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:nGL+`varying vec2 p;
 void main(){
   vec2 w=p*vec2(1.026,.573);
   float z=w.y-.174;
   float v=noise(w*5.3)*.24+noise(w*22.)*.23+noise(w*91.)*.154+noise(w*223.)*.155;
   float ash=1.-smoothstep(.4,.56,abs(w.x)*.54+z*z+v*.247);
   vec3 c=mix(vec3(.255,.164,.112),vec3(.491,.301,.168),ash)*(.47+v);
   c*=1.-.608*exp(-sq((w.y+.337)*15.));
   c*=1.-.798*exp(-sq((abs(w.x)-.688)*7.)-sq((w.y+.319)*5.));
   c*=1.-.785*exp(-sq((abs(w.x)-.396)*3.)-sq((abs(z)-.199)*8.));
   gl_FragColor=vec4(c,1.);
 }`});
 const ash=new T.Mesh(new T.PlaneGeometry(2.052,1.133),floorMat);ash.position.set(0,.004,.175);ash.rotation.x=-pi/2;root.add(ash);
 const glowMat=new T.ShaderMaterial({uniforms,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:nGL+`varying vec2 p;void main(){float d=dot(p,p);
 gl_FragColor=vec4(vec3(.781,.176,.025)*exp(-d*5.),.786+.085*sin(t*6.));}`});
 const halo=new T.Mesh(new T.PlaneGeometry(1.978,1.972),glowMat);halo.position.set(0,.527,-.209);halo.renderOrder=1;root.add(halo);
 const glow=new T.Mesh(new T.PlaneGeometry(2.4,2.39),glowMat);glow.position.set(0,.012,0);glow.rotation.x=-pi/2;glow.renderOrder=1;root.add(glow);
 const flying=new T.InstancedMesh(new T.SphereGeometry(1,6,6),new T.MeshBasicMaterial({color:0xffba4f}),19);flying.frustumCulled=false;root.add(flying);
 return function(t){
  uniforms.t.value=t;
  let u=t+.38*Math.sin(1.31*t);
  uniforms.blink.value=1-.954*Math.exp(-Math.pow(((u+.72)%4.73-2.365)/.078,2));
  uniforms.gaze.value.set(.136*Math.tanh(5*Math.sin(t*1.21))+.046*Math.sin(2.19*t),.096*Math.sin(1.57*t));
  for(let i=0;i<19;i++){
    let q=(i*.3717+t*(.332+.131*Math.sin(i*3.11)))%1;
    let size=(.006+.003*Math.sin(i*52))*Math.sin(pi*q)*(.38+.62*Math.sin(4.2*t+i)**2);
    tmp.position.set(.12*Math.sin(i+q*8)+.417*Math.sin(i*328),.091+q*(.921+.561*Math.cos(i*32)),.044+.25*Math.sin(i*28.5));
    tmp.scale.set(size,1.87*size,size);tmp.rotation.set(0,0,.58*Math.sin(t*4.1+i));tmp.updateMatrix();flying.setMatrixAt(i,tmp.matrix)
  }flying.instanceMatrix.needsUpdate=true
 }
};
