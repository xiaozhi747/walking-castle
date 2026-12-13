// A few places to steer towards. All ground objects sample the same heightfield as the feet.
window.createHills=function(T,scene,meadow,light){
 const {sin,cos,PI}=Math;
 let seed=52139;
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const base=meadow.groundY,obstacles=[],spinners=[];
 const fill=new T.HemisphereLight(0xfff2cd,0xb3b49c,1.7);
 const key=new T.DirectionalLight(0xffe7c5,2);key.position.set(-4,6,2);
 scene.add(fill,key);
 const oak=0x633930,dark=0x433031,cream=0xffe7b9,red=0xb74e30,slate=0x465061;
 const roof=new T.CylinderGeometry(1,1,1,3);roof.rotateX(PI/2);
 const g={cube:new T.BoxGeometry(),top:roof,pole:new T.CylinderGeometry(.82,1,1,12),round:new T.IcosahedronGeometry(1,0),tip:new T.ConeGeometry(1,1,9),orb:new T.IcosahedronGeometry(1,1)};
 const mat=new T.MeshLambertMaterial({flatShading:true}),warm=new T.MeshBasicMaterial();
 const node=new T.Object3D(),lots=new Map();
 function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,parent=null){
    node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.set(rx,ry,rz);node.updateMatrix();
    let name=kind+(c==='lit'?'light':'');
    if(parent)name+=parent.id;
    if(!lots.has(name))lots.set(name,{kind,parent,lit:c==='lit',items:[]});
    lots.get(name).items.push([node.matrix.clone(),c==='lit'?0xffe19b:c]);
 }
 function block(x,y,z,w,h,d,c,rx,ry,rz,parent){put('cube',x,y,z,w,h,d,c,rx,ry,rz,parent)}
 function fir(x,z,s){
    const y=base(x,z),col=pick([0x315e47,0x296044,0x496d4b,0x387057]);
    put('pole',x,y+s*.16,z,.042*s,.51*s,.042*s,oak);
    for(let j=0;j<3;j++){
      const w=(.25-.045*j)*s;
      put('tip',x,y+s*(.42+j*.17),z,w,(.55-.02*j)*s,w,col,0,rand(),.025*sin(x))
    }
 }
 function yard(x,z,s){
    let y=base(x,z),roofColor=pick([red,0xa0442f,slate,0x8e3a2c]);
    obstacles.push([x,z,s*2.78]);
    const b=(u,v,k,w,h,d,col,ax=0,ay=0,az=0)=>block(x+u*s,y+v*s,z+k*s,w*s,h*s,d*s,col,ax,ay,az);
    b(0,.45,0,3.35,3.15,4.2,pick([cream,0xd5b273,0xe3bd8b]));
    b(0,.11,0,3.43,.43,4.3,0x847466);
    for(let q of [1,-1]){
     b(q*.97,2.617,0,2.54,.176,4.74,roofColor,0,0,-q*.655);
     for(let j=0;j<4;j++)b(q*(.36+.461*j),3.142-.355*j,0,.076,.135,4.79,roofColor,0,0,-q*.655);
     for(let k of [-1,1]){
        b(q*1.67,1.07,k*2.1,.125,2.08,.135,oak);
        b(q*1.65,1.29,k*.95,.148,.88,.615,dark);
        b(q*1.73,1.28,k*.95,.015,.658,.436,'lit');
        b(q*1.76,1.29,k*.95,.051,.064,.54,oak);
        b(.781*k,1.24,2.12*q,.56,.775,.11,oak);
        b(.781*k,1.24,2.18*q,.406,.607,.031,'lit');
     }
     for(let i=0;i<12;i++)b(0,2.05+i*.109,2.018*q,(3.39-.275*i),.112,.138,oak);
     b(0,.869,2.123*q,.673,1.51,.115,0x52776c);
     b(0,1.644,2.141*q,.844,.144,.198,dark);
     b(0,2.57,q*2.125,.54,.643,.114,dark);b(0,2.57,q*2.186,.4,.529,.025,'lit');
    }
    b(0,3.398,0,.194,.185,4.81,dark);
    b(.86,3.13,-1.22,.43,1.71,.47,0xa77359);b(.86,3.983,-1.22,.58,.17,.6,dark);
 }
 function mill(x,z,heading){
   const y=base(x,z);
   obstacles.push([x,z,4.38]);
   put('pole',x,y+3.48,z,2.34,9.32,2.34,cream);
   for(let i=0;i<4;i++)put('pole',x,y+1.04+2.3*i,z,2.39-.104*i,.19,2.39-.104*i,oak);
   put('tip',x,y+9.26,z,2.54,3.32,2.54,red);
   put('orb',x,y+11,z,.28,.28,.28,0xca973f);
   for(let i=0;i<12;i++){
     const a=PI/6*i,dx=sin(a),dz=cos(a);
     block(x+dx*2.25,y+3.89,z+dz*2.25,.14,.92,.14,oak);
     block(x+dx*2.19,y+4.386,z+dz*2.19,1.24,.108,.14,oak,0,a);
     if(i%3===0)for(let j of [1.32,5.47]){
       block(x+dx*(2.37-.043*j),y+j,z+dz*(2.37-.043*j),.82,1.37,.19,dark,0,a);
       block(x+dx*(2.47-.043*j),y+j+.074,z+dz*(2.47-.043*j),.537,1.03,.06,'lit',0,a);
     }
   }
   const wheel=new T.Group(),pivot=new T.Group();pivot.position.set(x+sin(heading)*2.95,y+7.5,z+cos(heading)*2.95);pivot.rotation.y=heading;
   scene.add(pivot);pivot.add(wheel);spinners.push(wheel);
   put('pole',0,0,-.54,.46,2.59,.46,dark,PI/2,0,0,wheel);
   put('orb',0,0,.38,.547,.547,.49,0xc9913b,0,0,0,wheel);
   for(let i=0;i<4;i++){
     const a=i*PI/2;
     const bar=(u,v,k,w,h,d,c)=>block(cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,k,w,h,d,c,0,0,a,wheel);
     bar(0,3,0,.16,6,.17,oak);
     bar(.62,3.68,0,1.06,4.53,.045,0xf9e5b5);
     bar(1.09,3.68,0,.08,4.65,.09,dark);
     for(let j=0;j<8;j++)bar(.55,1.41+j*.649,.033,1.27,.06,.098,0xaa6842);
   }
 }
 mill(-55,-23,1.04);mill(72,36,-1.97);mill(-46,87,2.6);
 for(const [x,z] of [[-66,-18],[-64,-9],[-56,-8],[-71,-3],[-51,76],[-58,72],[-52,63],[62,38],[69,48],[59,47],[39,-66],[45,-58],[34,-59]])yard(x,z,.85+rand()*.52);
 for(const [x,z] of [[-68,-24],[-75,-12],[-57,69],[48,-60],[69,53],[73,32]]){
   for(let j=0;j<7;j++){
    const a=j*2.4,r=2+rand()*5;let u=x+cos(a)*r,v=z+sin(a)*r;
    if(obstacles.some(([cx,cz,b])=>Math.hypot(u-cx,v-cz)<b+2))continue;
    obstacles.push([u,v,.39]);fir(u,v,2.71+rand()*2.8)
   }
 }
 for(let j=0;j<54;j++){
   const a=2*PI*rand(),r=117+52*rand(),x=cos(a)*r,z=sin(a)*r;
   for(let k=0;k<14;k++)fir(x+rand()*16-8,z+rand()*16-8,3.3+rand()*8);
   for(let k=0;k<5;k++){
     let u=x+(rand()-.5)*21,v=z+(rand()-.5)*21;
     put('round',u,base(u,v),v,2+rand()*2,1+rand()*3,2.54,0x7c8076,.2,rand(),.17);
   }
 }
 for(const {kind,items,lit,parent} of lots.values()){
   let b=new T.InstancedMesh(g[kind],lit?warm:mat,items.length);
   items.forEach(([m,c],i)=>{b.setMatrixAt(i,m);b.setColorAt(i,new T.Color(c))});(parent||scene).add(b);
 }
 lots.clear();
 return {obstacles,update(t){
   for(let i=0;i<spinners.length;i++)spinners[i].rotation.z=t*(-.28-.026*i)+i*1.4;
   const {x:d,y:e,z:n}=light;
   fill.intensity=1.97*d+1.35*e+.62*n;key.intensity=2.24*d+1.4*e+.214*n;
   fill.color.setRGB(.89*d+.9*e+.22*n,.938*d+.46*e+.37*n,1.06*d+.34*e+.79*n);
   key.color.setRGB(1,.88*d+.33*e+.66*n,.694*d+.15*e+.96*n);
   warm.color.setScalar(.87+.33*(n+e));
 }};
};
