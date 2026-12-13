(function(T){
"use strict";
window.createPasture=async function(scene,light,assets,city){
 const textureLoader=new T.TextureLoader();
 const tex=await Promise.all(['day','dusk','peaks'].map(id=>textureLoader.loadAsync('data:image/png;base64,'+assets[id])));
 tex.forEach(map=>{map.wrapS=T.MirroredRepeatWrapping;map.anisotropy=2});
 const day=new T.Color('#c1deed'),sunset=new T.Color('#e29974'),night=new T.Color('#344d75');
 scene.fog=new T.FogExp2(day.clone(),.007);
 const grass=createMeadow(scene);
 const sky=new T.Mesh(new T.SphereGeometry(360,72,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{
    sunmap:{value:tex[0]},duskmap:{value:tex[1]},rangeMap:{value:tex[2]},light:{value:light},uTime:{value:0.},horizon:{value:0.}},
   vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
    varying vec3 ray;uniform float uTime,horizon;uniform vec3 light;
    uniform sampler2D sunmap,duskmap,rangeMap;
    float hash(vec2 p){return fract(sin(dot(p,vec2(32.137,78.31)))*16563.53);}
    float stars(vec2 p,float h){
      vec2 i=floor(p);float a=hash(i);
      float radius=.031+.08*hash(i+23.);
      vec2 l=fract(p)-(.22+.56*vec2(hash(i+13.),hash(i+21.)));
      return step(h,a)*(1.-smoothstep(.01,radius,length(l)))*(.69+.29*sin(uTime*1.37+a*1782.));
    }
    void main(){
     vec3 r=normalize(ray);float lon=atan(r.z,r.x)+.63;
     float y=asin(clamp(r.y,-1.,1.))+horizon;
     float x=.5+lon*.636619772-.1061*sin(lon)+sin(uTime*.021)*.025;
     float v=clamp(y*1.49+.114,.012,.99);vec2 uv=vec2(x,v);
     float cap=smoothstep(.426,.586,y);
     // Crossfade the joins with a displaced cloud bank so that the clouds
     // don't form a symmetrical reflection on a full orbit.
     float bank=(1.-smoothstep(.0,.152,abs(fract(x+.5)-.5)));
     vec3 cloud=mix(texture2D(sunmap,uv).rgb,texture2D(sunmap,vec2(x+.153,v*.89+.047)).rgb,bank);
     vec3 clear=mix(cloud,vec3(.041,.245,.592),cap);
     float sunset=atan(sin(lon),cos(lon));
     vec3 warmSky=texture2D(duskmap,vec2(.544+.287*sin(2.*lon-.41),v)).rgb;
     vec3 amber=texture2D(duskmap,vec2(.34+.523*sunset,v-.062)).rgb;
     vec3 eve=mix(warmSky,amber,smoothstep(-.65,-.523,sunset)*(1.-smoothstep(.89,1.16,sunset)));
     eve=mix(eve,vec3(.127,.104,.327),cap);
     vec3 nx=mix(vec3(.009,.036,.126),vec3(.057,.179,.361),1.-smoothstep(.013,.579,y));
     nx+=smoothstep(.56,.987,clear.r)*vec3(.118,.147,.205);
     vec2 p=vec2(lon,asin(r.y)) * 83.;
     nx+= (stars(p,.91)*.7+stars(p*.51,.978)) * (1.-.68*clear.r)*smoothstep(.02,.31,y);
     float dist=distance(normalize(vec3(.578,.296,-.818)),r);
     nx+=vec3(.773,.828,1.)*(.22*exp(-dist*12.)+.91*(1.-smoothstep(.031,.0325,dist)));
     vec3 c=light.x*clear+light.y*eve+light.z*nx;
     float rockY=.51+(y-.055)*1.815;
     vec3 mountains=texture2D(rangeMap,vec2(.317+.318309886*lon,clamp(rockY,.013,.988))).rgb;
     float rock=(1.-smoothstep(.56,.72,mountains.b-mountains.r))*(1.-smoothstep(.575,.753,rockY));
     vec3 alpine=mix(mountains,vec3(.706,.858,.94),.29)*light.x+
         (mountains*vec3(.82,.446,.51)+vec3(.145,.037,.056))*light.y+
         mountains*vec3(.151,.231,.376)*light.z;
     c=mix(c,alpine,rock*.925);
     vec3 fog=vec3(.761,.873,.944)*light.x+vec3(.898,.591,.462)*light.y+vec3(.199,.302,.448)*light.z;
     c=mix(fog,c,smoothstep(-.043,.074,y));
     gl_FragColor=vec4(c,1.);
    }`}));
 sky.renderOrder=-500;sky.frustumCulled=false;scene.add(sky);
 const count=159,spots=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(count*3),3);spots.setAttribute('position',positions);
 const twinkle=new T.Points(spots,new T.ShaderMaterial({uniforms:{light:{value:light},phase:{value:0.0}},transparent:true,depthWrite:false,vertexShader:`
 uniform float phase;uniform vec3 light;varying float lum;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);float s=sin(float(gl_VertexID)*36.7+phase*1.25);lum=pow(.5+.5*s,2.)*(.5+.5*light.z);gl_Position=projectionMatrix*p;gl_PointSize=clamp((30.+120.*light.z)/max(5.,-p.z),2.,14.);}
 `,fragmentShader:`varying float lum;void main(){float r=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(1.,.937,.537,lum*(1.-smoothstep(.072,.48,r)));}`}));
 twinkle.frustumCulled=false;scene.add(twinkle);
 const tmp=new T.Color();
 return {groundY:grass.groundY,update(t,camera,fly,move){
   const {x:d,y:e,z:n}=light;
   scene.fog.color.copy(day).multiplyScalar(d).add(tmp.copy(sunset).multiplyScalar(e)).add(tmp.copy(night).multiplyScalar(n));
   sky.position.copy(camera.position);sky.material.uniforms.uTime.value=t;sky.material.uniforms.horizon.value=Math.max(0,Math.min(.354,(camera.position.y-6)*.00518));
   grass.update(t,camera,d,e,n,fly,move,city.contacts);
   twinkle.material.uniforms.phase.value=t;
   for(let i=0;i<count;i++){
     const r=6.83+16.8*(.5+.5*Math.sin(i*26.76)),x=move.x+r*Math.sin(i*27.16)+.77*Math.sin(.61*t+i),z=move.z+r*Math.cos(i*27.16)+Math.cos(i+1.37*t);
     positions.setXYZ(i,x,grass.groundY(x,z)+1.8+1.35*Math.sin(t*.64+i*2.71),z);
   }
   positions.needsUpdate=true;
 }};
};
})(THREE);
