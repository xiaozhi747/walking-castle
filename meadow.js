/* The high pastures. Standalone script, no texture requests. */
(function () {
  'use strict';
  window.createMeadow = function createMeadow(scene) {
    const T = window.THREE;
    const TAU = Math.PI * 2;
    const { sin, cos, exp, hypot, abs, pow, max, min } = Math;
    const A = 22 / hypot(22, 16), B = 16 / hypot(22, 16);
    let seed = 0x119befe2;
    function rng() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function ease(a, b, x) {
      const r = min(1, max(0,(x - a)/(b - a)));
      return r*r*(3 - 2*r);
    }
    function bump(u, t, r, d) {
      return exp(-u*u/(r*r)-t*t/(d*d));
    }
    // The camera begins down the positive t axis. A low saddle behind the
    // castle keeps the feet in silhouette against the two banks of the hill.
    function groundY(x,z) {
      const r2 = x*x + z*z;
      if (r2 <= 49) return 0;
      const r = Math.sqrt(r2);
      const u = B*x + A*z, t = -A*x + B*z;
      const near = 4.8*bump(u+22,t+14,15,14)
                 + 4.2*bump(u-23,t+20,15,18)
                 + 1.8*bump(u+28,t-14,13,14)
                 + 1.2*bump(u-19,t-14,14,15)
                 - 1.3*bump(u-3,t+27,18,18)
                 - 1.34*bump(u+1,t-22,10,16);
      const wave = .61*sin(.131*x+.05*z+.74)*sin(.12*z-.22) +
                   .13*sin(.26*x-.34*z+.76)+.16*sin(.23*x+.41*z+.44);
      const back = 4.9*sin(x*.041+z*.019) + 3.76*cos(z*.051-x*.017) +
                   3.4*cos(x*.063+z*.07) + 1.98*sin(z*.179+.015*x)-6;
      return (near + wave) * ease(7,19,r) + back * ease(31,88,r) - 4*ease(117,240,r);
    }
    // Shared parametric curve for the bare earth and its two planted verges.
    const center = t => .21 + 3.68*sin(.305*t+.39) + .35*cos(.101*t+1.1);
    const width = t => .875 + .13*sin(.53*t+.75) + .12*sin(.202*t-.93);
    const root = new T.Group();
    root.name = 'Pastures • hill road and wildflowers';
    scene.add(root);
    // Four channels of brush noise. Keep it tileable, with mipmapped detail
    // so that the ground stays stable when viewed from the air.
    const dim = 512, texels = new Uint8Array(dim*dim*4);
    const stamp = new Float32Array(dim*dim);
    function layer(fx,fz,gain) {
      const grid = new Float32Array(fx*fz);
      for (let i=0; i<grid.length; i++) grid[i]=rng()-.5;
      for (let j=0; j<dim; j++) {
        const z = j*fz/dim, j0 = z|0, j1=(j0+1)%fz, k=ease(0,1,z-j0);
        for (let i=0; i<dim; i++) {
          const x=i*fx/dim, i0=x|0, i1=(i0+1)%fx, a=ease(0,1,x-i0);
          const b=grid[fx*j0+i0]*(1-a)+grid[fx*j0+i1]*a;
          const c=grid[fx*j1+i0]*(1-a)+grid[fx*j1+i1]*a;
          stamp[j*dim+i]+=gain*(b*(1-k)+c*k);
        }
      }
    }
    function pack(c) {
      for (let i=0;i<stamp.length;i++)
        texels[i*4+c]=max(0,min(255,(.5+stamp[i])*255));
      stamp.fill(0);
    }
    layer(6,7,.71); layer(13,12,.40); layer(31,26,.25); layer(66,72,.12); pack(0);
    layer(30,43,.73); layer(57,103,.34); layer(124,175,.23); pack(1);
    layer(88,212,.69); layer(182,397,.46); pack(2);
    layer(253,343,.77); layer(402,411,.43); pack(3);
    const pigment = new T.DataTexture(texels,dim,dim,T.RGBAFormat);
    pigment.wrapS=pigment.wrapT=T.RepeatWrapping;
    pigment.generateMipmaps=true; pigment.magFilter=T.LinearFilter;
    pigment.minFilter=T.LinearMipmapLinearFilter; pigment.needsUpdate=true;
    const shared = {
      basePose:{value:new T.Vector4(0,0,1,0)}, paws:{value:Array.from({length:4},()=>new T.Vector3())}, phase: {value:0}, lightMix:{value:new T.Vector3(1,0,0)}, lift:{value:0},
      density:{value:.007}, haze:{value:new T.Color(0xc2dae1)}, pigment:{value:pigment}
    };
    const common = `
      uniform vec3 lightMix,haze;
      uniform vec4 basePose;uniform vec3 paws[4];
      uniform float phase,lift,density;
      uniform sampler2D pigment;
      varying vec2 worldUV;
      varying float viewDist;
      varying vec3 hue;
      // Palette given in display space. Return linear light before adding fog.
      vec3 fogMix(vec3 color) {
        float d = density * viewDist;
        vec3 linearRGB = pow(clamp(color,vec3(.0),vec3(1.0)),vec3(2.2));
        return mix(haze,linearRGB,exp(-d*d));
      }
      vec2 pathCoord(vec2 p) {
        return vec2(dot(p,vec2(.5881717,.8087361)),dot(p,vec2(-.8087361,.5881717)));
      }
      float track(vec2 p) {
        vec2 uv=pathCoord(p);
        float t=uv.y;
        float c = .21+3.68*sin(.305*t+.39)+.35*cos(.101*t+1.1);
        float w = .875+.13*sin(.53*t+.75)+.12*sin(.202*t-.93);
        return abs(uv.x-c) - w + 2.0*(1.-smoothstep(.85,2.34,t));
      }
      vec3 grassy(float q, float light) {
        vec3 day = mix(vec3(.169,.416,.134),vec3(.714,.844,.338),q);
        vec3 sunset = mix(vec3(.125,.178,.13),vec3(.518,.472,.205),q);
        vec3 moon = mix(vec3(.029,.131,.12),vec3(.172,.412,.213),q);
        return (day*lightMix.x + sunset*lightMix.y + moon*lightMix.z)*light;
      }
    `;
    const groundMat = new T.ShaderMaterial({
      transparent:true,depthWrite:true,
      uniforms:shared, toneMapped:false,
      vertexShader: common + `
        void main(){
          worldUV=position.xz;
          vec4 eye=modelViewMatrix*vec4(position,1.);
          viewDist=length(eye.xyz);
          hue=normal;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: common + `
        void main(){
          vec2 p=worldUV;
          vec4 large=texture2D(pigment,p*.00953);
          vec4 middle=texture2D(pigment,p*.0303);
          vec4 fine=texture2D(pigment,mat2(.78,.625,-.625,.78)*p*.108);
          float n=.59*large.x+.21*large.y+.20*middle.x;
          vec3 sun=normalize(vec3(-.64,.79,-.475));
          float slope=dot(normalize(hue),sun)-sun.y;
          float light=1.03 + slope*.46 + .135*(large.y-.5);
          float gust=sin(.33*p.x+.53*p.y-phase*1.34+3.*middle.x);
          float grain=.124*(middle.b-.5)+.17*(middle.a-.5)+.17*(fine.z-.5);
          float q=clamp(.471+.64*(n-.5)+.39*slope+grain+.022*gust,.04,1.);
          vec3 col=grassy(q,light);
          float d=track(p);
          float irregular=(middle.y-.5)*.40+(fine.y-.5)*.211+grain*.75;
          float path=1.-smoothstep(-.16,.13,d+irregular);
          vec3 sand=lightMix.x*vec3(.883,.819,.629)+lightMix.y*vec3(.668,.493,.331)+lightMix.z*vec3(.315,.377,.30);
          sand*=.94+.13*fine.x+.11*(fine.w-.5)+.12*(middle.x-.5)+.23*slope;
          sand*=1.-.162*smoothstep(-.46,.035,d+irregular);
          sand-=.066*smoothstep(.76,.91,fine.z);
          col=mix(col,sand,path);
          vec2 off=p-basePose.xy;
          vec2 local=mat2(basePose.z,basePose.w,-basePose.w,basePose.z)*off;
          float sh=length((local-vec2(1.55+lift*3.5,-.94))/vec2(7.8,5.67))/(1.+lift*.19);
          float cover=(1.-smoothstep(.28,1.12,sh))*(.48-lift*.26);
          for(int i=0;i<4;i++){
            float foot=length((local-paws[i].xz)*vec2(.81,1.2));
            cover+=.5*(1.-smoothstep(.17,1.12,foot))*(1.-lift);
          }
          col*=mix(vec3(1.),vec3(.11,.17,.34),min(cover,.9));
          gl_FragColor=vec4(fogMix(col),1.-smoothstep(126.,214.,viewDist));
          #include <colorspace_fragment>
        }`
    });
    const axis=[];
    for(let j=-163;j<=163;j++) {
      const k=abs(j);
      // Extra resolution on the ridge, coarse outer rings beyond visibility.
      axis.push(Math.sign(j)*(.755*k + .09*pow(max(0,k-146),2) + .052*pow(max(0,k-147),3)));
    }
    const terrain = new T.BufferGeometry(), groundPos=[], groundIndex=[];
    for(let j=0;j<axis.length;j++) for(let i=0;i<axis.length;i++) {
      const x=axis[i],z=axis[j];
      groundPos.push(x,groundY(x,z),z);
      if (i>0 && j>0) {
        const a=i+j*axis.length,b=a-axis.length;
        groundIndex.push(b-1,a-1,b, a-1,a,b);
      }
    }
    terrain.setAttribute('position',new T.Float32BufferAttribute(groundPos,3));
    terrain.setIndex(groundIndex);
    terrain.computeVertexNormals();
    const land=new T.Mesh(terrain,groundMat);
    land.renderOrder=-300;
    land.name='Rolling land • worn footpath';
    root.add(land);

    // Paint curved blade groups and flower petals into a small atlas once.
    // Their roots are planted at real mesh elevations, with separate tip motion.
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    const unit=256;
    const petals=['#ffffed','#fff4dc','#fffbee','#fff9eb','#ffcf40','#ffe15a',
                  '#ff9846','#fb7458','#f6a1ab','#d2ceff','#9396e5','#ffbc31'];
    function blade(x,y,w,h,dx,color) {
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(x-w,y);
      ctx.quadraticCurveTo(x-w+.16*dx,y-h*.51,x+dx,y-h);
      ctx.quadraticCurveTo(x+w+.35*dx,y-h*.63,x+w,y);
      ctx.fill();
    }
    for(let cell=0;cell<16;cell++) {
      ctx.save(); ctx.translate((cell%4)*unit,Math.floor(cell/4)*unit);
      if (cell<8) {
        const sign=cell%2 ? -1 : 1;
        const count=cell<4?20:12;
        for(let k=0;k<count;k++) {
          const x=40+172*rng(),h=(.52+.48*rng())*(230-abs(x-128)*.68);
          const offset=(x-128)*.22+(rng()-.45)*38+sign*h*.136;
          const grey=Math.floor(86+rng()*155);
          blade(x,242,1.5+3.29*rng(),h,max(10-x,min(246-x,offset)),'rgb('+grey+','+grey+','+grey+')');
        }
      } else {
        const k=cell-8;
        const count=k<4?6:3;
        for(let j=0;j<count;j++) {
          const x=(j+.5)/count*200+27+(rng()-.5)*16;
          const y=26+124*rng();
          const sx=128+(x-128)*.7, lean=7*(rng()-.5);
          const hue=k===0?0:k===1?4:k===2?7:k===3?10:k===4?1:k===5?5:k===6?6:9;
          ctx.strokeStyle='#638741';ctx.lineWidth=2.6;
          ctx.beginPath();ctx.moveTo(sx,250);ctx.quadraticCurveTo(sx+lean,139,x,y);ctx.stroke();
          blade(sx,243,6,(241-y)*.46,-17-rng()*22,'#85a535');
          blade(sx,243,5,(242-y)*.59,16+rng()*26,'#73953a');
          const size=(k<4?13:23)*(.72+.29*rng()),tilt=rng()*.34;
          ctx.save();ctx.translate(x,y);ctx.rotate(tilt-.14);ctx.scale(1,.57+rng()*.39);
          const color=petals[(hue+(rng()>.76?1:0))%petals.length];
          for(let p=0;p<7;p++) {
            const angle=p*TAU/7;
            ctx.fillStyle=color;
            ctx.beginPath();ctx.ellipse(cos(angle)*size*.58,sin(angle)*size*.58,size*.51,size*.32,angle,0,TAU);ctx.fill();
          }
          ctx.fillStyle=hue===4||hue===5?'#b66426':'#f5b425';
          ctx.beginPath();ctx.arc(0,0,size*.35,0,TAU);ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }
    const atlas = new T.CanvasTexture(canvas);
    atlas.premultiplyAlpha = true;
    atlas.minFilter=T.LinearMipmapLinearFilter;
    atlas.magFilter=T.LinearFilter;
    const stemMat = new T.ShaderMaterial({
      uniforms:Object.assign({atlas:{value:atlas}},shared),
      toneMapped:false, side:T.DoubleSide,
      vertexShader:common+`
        attribute vec3 stemBase;
        attribute vec4 tuft;
        varying vec2 cardUV,patchUV;
        varying float wild;
        void main(){
          vec3 base=stemBase;
          vec3 ray=cameraPosition-base;
          float clock=phase;
          float flutter=sin(base.x*.72+base.z*.35-clock*2.31+tuft.w*.21);
          float swell=sin(base.x*.39+base.z*.19-clock*1.5);
          float sway=flutter*.165+.078*swell+.032*cos(clock*4.+tuft.w*3.);
          vec3 right=normalize(vec3(ray.z+.00001,0.,-ray.x));
          vec3 up=normalize(mix(vec3(.0,1.,.0),normalize(cross(ray,right)),
                                  .17+.82*smoothstep(.5,.92,abs(normalize(ray).y))));
          vec3 pos=base+right*tuft.x*(uv.x-.5)+up*uv.y*tuft.y;
          float radius=length(base.xz);
          vec2 radial=normalize(base.xz-basePose.xy+vec2(.0001))*lift*exp(-length(base.xz-basePose.xy)*.168);
          pos.xz+=tuft.y*uv.y*uv.y*(vec2(.119+sway,.31*sway)+radial*.69);
          cardUV=uv;
          patchUV=vec2(mod(tuft.z,4.),3.-floor(tuft.z/4.))*.25+(.004+.242*uv);
          worldUV=base.xz;
          wild=step(7.5,tuft.z);
          vec4 eye=modelViewMatrix*vec4(pos,1.);
          viewDist=length(eye.xyz);
          float q=.36+.31*uv.y+.199*(tuft.w-.5)+.041*swell;
          hue=grassy(q,.909+.188*uv.y);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:common+`
        uniform sampler2D atlas;
        varying float wild;
        varying vec2 cardUV,patchUV;
        void main(){
          vec4 sampleInk=texture2D(atlas,patchUV);
          float coverage=sampleInk.a*(1.-smoothstep(44.,70.,viewDist));
          if(coverage<mix(.381,.257,wild)) discard;
          vec3 paint=sampleInk.rgb/max(.001,sampleInk.a);
          vec3 col=hue*(.919+.168*paint.r);
          if(wild>.5) {
            vec3 tint=lightMix.x*vec3(1.,1.,.985)+lightMix.y*vec3(.834,.614,.53)+lightMix.z*vec3(.481,.585,.676);
            col=paint*tint;
          }
          gl_FragColor=vec4(fogMix(col),1.);
          #include <colorspace_fragment>
        }`
    });
    const tufts=[], roots=[];
    function plant(x,z,w,h,tile) {
      roots.push(x,groundY(x,z)-h*.086-.014,z);
      tufts.push(w,h,tile,rng());
    }
    function plantField(count,radius,front) {
      let planted=0;
      for (let i=0;i<count*2 && planted<count;i++) {
        let u,t;
        if(front) {
          u=(rng()-.5)*35; t=rng()*25+1;
        } else {
          const a=TAU*rng(),r=radius*Math.sqrt(rng());
          u=r*cos(a);t=r*sin(a);
        }
        const x=B*u-A*t, z=A*u+B*t;
        const r=hypot(x,z);
        const margin=abs(u-center(t))-width(t);
        if(t>1.44 && margin<.05+rng()*.12) continue;
        const h=(.124+rng()*.25)*(.63+.37*ease(2,8,r))*(1+.48*ease(11,38,r));
        plant(x,z,h*(1.06+rng()*.88),h,(rng()*8)|0);
        planted++;
      }
    }
    plantField(19700,31,false);
    plantField(9000,26,true);
    // Uneven patches of a dominant colour with volunteer plants round the rim.
    function cluster(a,b,r,count,tile) {
      for(let i=0;i<count;i++) {
        const angle=TAU*rng(), length=r*Math.sqrt(rng());
        const u=a+cos(angle)*length,t=b+sin(angle)*length*.64;
        if(t>1.28 && abs(u-center(t))<width(t)+.134) continue;
        const x=B*u-A*t,z=A*u+B*t;
        if(hypot(x,z)<3.64)continue;
        const h=.277+.322*rng()+.114*ease(10,25,t);
        const k=rng()>.796?(rng()*8)|0:tile;
        plant(x,z,h*(.912+.397*rng()),h,8+k);
      }
    }
    for(let j=0;j<274;j++) {
      const a=TAU*rng(),r=5+30*rng();
      cluster(r*cos(a),r*sin(a),.56+3.6*rng(),3+(rng()*12|0),rng()*8|0);
    }
    for(let j=0;j<27;j++) {
      const t=rng()*29+3;
      cluster(center(t)+(j%2?-1:1)*(1.52+2.7*rng()),t,1.4,5+(rng()*9|0),rng()*8|0);
    }
    for(let i=0;i<1325;i++){
      const a=rng()*TAU,r=32+86*rng();
      cluster(r*cos(a),r*sin(a),1.2+rng()*4,9+(rng()*15|0),rng()*8|0);
    }
    plantField(18500,112,false);
    const cards=new T.InstancedBufferGeometry();
    cards.setIndex([0,1,2,0,2,3]);
    // Instanced roots are in their own attribute; the small card positions
    // are reconstructed entirely in the vertex stage.
    cards.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));
    cards.setAttribute('stemBase',new T.InstancedBufferAttribute(new Float32Array(roots),3));
    cards.setAttribute('tuft',new T.InstancedBufferAttribute(new Float32Array(tufts),4));
    cards.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    cards.instanceCount=roots.length/3;
    const blades = new T.Mesh(cards,stemMat);
    blades.name='Wildflowers • daisies, cornflowers and meadow grass';
    blades.frustumCulled=false;
    root.add(blades);

    // A second layer of modelled blades keeps a sharp, varied silhouette
    // along the road and around the castle when orbiting just over the grass.
    const leaves=new T.InstancedBufferGeometry();
    leaves.setAttribute('position',new T.Float32BufferAttribute([
      -1,0,0, 1,0,0, -.62,.54,0, .62,.54,0, 0,1,0
    ],3));
    leaves.setIndex([0,1,2,2,1,3,2,3,4]);
    const starts=[],params=[];
    for(let i=0;i<4590;i++) {
      const a=rng()*TAU,r=2.9+17.7*Math.sqrt(rng());
      let u=r*cos(a), t=r*sin(a);
      if(i<1680) {
        u=(rng()-.5)*31;
        t=4+12*rng();
      } else if(i<2470) {
        t=1.9+16*rng();
        u=center(t)+(i%2?-1:1)*(width(t)+.03+1.16*rng());
      }
      const scale=.48+.52*ease(3,10,t);
      for(let j=0;j<3;j++){
        const q=u+(rng()-.5)*.25,v=t+(rng()-.5)*.24;
        if(v>1.4 && abs(q-center(v))<width(v)-.008)continue;
        const x=B*q-A*v,z=A*q+B*v;
        starts.push(x,groundY(x,z)-.014,z);
        params.push((.013+.019*rng())*scale,(.18+.227*rng())*scale,rng()*TAU,rng());
      }
    }
    leaves.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(starts),3));
    leaves.setAttribute('blade',new T.InstancedBufferAttribute(new Float32Array(params),4));
    leaves.instanceCount=starts.length/3;
    const leafMaterial=new T.ShaderMaterial({
      uniforms:shared,toneMapped:false,side:T.DoubleSide,
      vertexShader:common+`
        attribute vec3 origin;
        attribute vec4 blade;
        void main(){
          float a=position.y,offset=blade.z;
          vec2 side=vec2(sin(offset),cos(offset));
          float wind=sin(dot(origin.xz,vec2(.72,.35))-phase*2.31+blade.w*.2);
          float gust=sin(dot(origin.xz,vec2(.39,.19))-phase*1.5);
          vec3 p=origin+vec3(0.,blade.y*a,0.);
          p.xz+=position.x*side*blade.x;
          p.xz+=a*a*blade.y*(vec2(.18+wind*.21+.09*gust,.08*wind)+vec2(side.y,-side.x)*.46);
          vec4 eye=modelViewMatrix*vec4(p,1.);
          viewDist=length(eye.xyz);
          worldUV=p.xz;
          hue=grassy(.18+.54*a+.176*blade.w,.87+.17*a+.05*wind);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:common+`
        void main(){
          gl_FragColor=vec4(fogMix(hue),1.);
          #include <colorspace_fragment>
        }`
    });
    const patch = new T.Mesh(leaves,leafMaterial);
    patch.name='Grass blades • close contours';
    patch.frustumCulled=false;
    root.add(patch);
    return {groundY,
      update(time,camera,daylight,dusk,night,airborne,move,feet) {
        shared.basePose.value.set(move.x,move.z,cos(move.yaw),sin(move.yaw));
        for(let i=0;i<4;i++)shared.paws.value[i].copy(feet[i]);
        shared.phase.value=time;
        shared.lightMix.value.set(daylight,dusk,night);
        shared.lift.value=airborne||0;
        const fog=scene.fog;
        if(fog && fog.color)shared.haze.value.copy(fog.color);
        shared.density.value=fog && fog.isFogExp2?fog.density:.007;
      }
    };
  };
})();
