/* Handball 3D coach engine. Units: cm. World: +y up, athlete faces +z, athlete's right side is -x. */
(function(){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),rad=Math.PI/180;
const b64=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),m4=new T.Matrix4();
function frame(a,b){ // orthonormal: first axis a, second from b
 const u=a.clone().normalize(),w=u.clone().cross(b).normalize(),v=w.clone().cross(u);return m4.makeBasis(u,v,w),Q().setFromRotationMatrix(m4)}
function twist(q,axis){const d=axis.x*q.x+axis.y*q.y+axis.z*q.z,t=new T.Quaternion(axis.x*d,axis.y*d,axis.z*d,q.w);if(t.lengthSq()<1e-9)return Q();t.normalize();if(t.w<0){t.x*=-1;t.y*=-1;t.z*=-1;t.w*=-1}return t}
const slerpV=(a,b,t)=>{const d=T.MathUtils.clamp(a.dot(b),-1,1);if(d>.9999)return a.clone().lerp(b,t).normalize();const o=Math.acos(d),s=Math.sin(o);if(s<1e-3)return a.clone().lerp(b,t).normalize();return a.clone().multiplyScalar(Math.sin((1-t)*o)/s).addScaledVector(b,Math.sin(t*o)/s).normalize()};
const FG=[1,2,3,4,5],SD=['.R','.L'];
class Athlete{
 constructor(M,tex){
  this.M=M;const B=M.bones,h={};B.forEach(b=>h[b]=V(...M.head[b]));this.h=h;
  this.bones=B.map(n=>{const b=new T.Bone();b.name=n;b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;return b});this.ix={};B.forEach((b,i)=>this.ix[b]=i);
  const inv=B.map(b=>new T.Matrix4().makeTranslation(-h[b].x,-h[b].y,-h[b].z));
  this.skel=new T.Skeleton(this.bones,inv);this.q={};this.p={};this.group=new T.Group();this.meshes=[];
  for(const P of M.parts){
   const g=new T.BufferGeometry(),p=b64(P.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/160;
   g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(b64(P.nr,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(b64(P.uv,Uint16Array),2,true));
   g.setAttribute('skinIndex',new T.BufferAttribute(b64(P.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(b64(P.sw,Uint8Array),4,true));let ix=b64(P.ix,Uint16Array);if(P.name=='body'){/* arm skin that sits inside the sleeve is never seen, so it cannot poke through */const in_=i=>{const s=f[i*3]<0?'.R':'.L',d=V(f[i*3],f[i*3+1],f[i*3+2]).sub(h['ua'+s]),u=h['fa'+s].clone().sub(h['ua'+s]).normalize(),t=d.dot(u);return t<9.5&&t>-2&&d.addScaledVector(u,-t).length()<10},o=[];for(let i=0;i<ix.length;i+=3)if(!(in_(ix[i])&&in_(ix[i+1])&&in_(ix[i+2])))o.push(ix[i],ix[i+1],ix[i+2]);ix=new Uint16Array(o)}g.setIndex(new T.BufferAttribute(ix,1));
   g.setAttribute('glow',new T.BufferAttribute(new Float32Array(P.n*2),2));g.userData.g=b64(P.g,Uint8Array);
   const m=new T.SkinnedMesh(g,tex[P.mat]);m.frustumCulled=false;m.castShadow=P.mat!='brows'&&P.mat!='eyes';m.receiveShadow=true;m.bind(this.skel,new T.Matrix4());m.bindMode='detached';m.name=P.name;this.group.add(m);this.meshes.push(m)}
  const D=(a,b)=>h[b].clone().sub(h[a]);
  this.arm={};this.leg={};this.hand={};
  for(const s of SD){
   const u0=D('ua'+s,'fa'+s),f0=D('fa'+s,'hand'+s),A={ua:u0.length(),fa:f0.length(),u0:u0.normalize(),f0:f0.normalize()};A.h0=A.u0.clone().cross(A.f0).normalize();this.arm[s]=A;
   const a=D('th'+s,'sh'+s),b=D('sh'+s,'foot'+s);this.leg[s]={th:a.length(),sh:b.length(),u0:a.normalize(),f0:b.normalize(),h0:X.clone()};
   const k=h['finger3-1'+s],hd=k.clone().sub(h['hand'+s]),gl=hd.length()*.74;hd.normalize();
   let n=h['finger2-1'+s].clone().sub(h['finger5-1'+s]).cross(hd).normalize();
   const cu=V(...M.tips['finger3-3'+s]).sub(h['finger3-3'+s]).normalize().sub(h['finger3-2'+s].clone().sub(k).normalize());if(cu.dot(n)<0)n.negate(); // toward palm
   const F={};for(const i of FG){const seg=[1,2,3].map(j=>h[`finger${i}-${j}${s}`]),tip=V(...M.tips[`finger${i}-3${s}`]),dir=tip.clone().sub(seg[0]).normalize();F[i]=dir.clone().cross(n).normalize()}
   // thumb opposes: axis along hand so it closes over fingers
   const td=V(...M.tips['finger1-3'+s]).sub(h['finger1-1'+s]).normalize();F[1]=td.clone().cross(n.clone().addScaledVector(h['finger5-1'+s].clone().sub(h['finger2-1'+s]).normalize(),.9)).normalize();
   /* thumb closed round a bar: three segment directions in hand space (along hand, palm, thumb side) */
   const z=h['finger2-1'+s].clone().sub(h['finger5-1'+s]);z.addScaledVector(hd,-z.dot(hd)).addScaledVector(n,-z.dot(n)).normalize();const tj=[h['finger1-1'+s],h['finger1-2'+s],h['finger1-3'+s],V(...M.tips['finger1-3'+s])],TW=[[1.,2.2,1.9],[2.1,2.4,-2.4],[2.9,.6,-.4]].map((q,j)=>Q().setFromUnitVectors(tj[j+1].clone().sub(tj[j]).normalize(),hd.clone().multiplyScalar(q[0]).addScaledVector(n,q[1]).addScaledVector(z,q[2]).normalize()));
   this.hand[s]={hd0:hd,n0:n,gl,F,TW}}
  this.pelC=h.pelvis;
 }
 set(b,q,p){this.q[b]=q;this.p[b]=p}
 child(par,b){return this.h[b].clone().sub(this.h[par]).applyQuaternion(this.q[par]).add(this.p[par])}
 /* two bone solve -> {u,f,h} */
 ik(S,G,a,b,pole){const D=G.clone().sub(S),L=D.length();D.divideScalar(L);const l=T.MathUtils.clamp(L,Math.abs(a-b)+.5,(a+b)*.9995),x=(a*a-b*b+l*l)/(2*l),r=Math.sqrt(Math.max(0,a*a-x*x));
  let p=pole.clone().addScaledVector(D,-pole.dot(D));if(p.lengthSq()<1e-6)p=Math.abs(D.y)<.9?Y.clone():Z.clone();p.addScaledVector(D,-p.dot(D)).normalize();
  const k=D.clone().multiplyScalar(x).addScaledVector(p,r),e=D.clone().multiplyScalar(l);return{u:k.clone().normalize(),f:e.sub(k).normalize(),h:p.clone().cross(D).normalize(),short:L-l}}
 torso(P){ // P.pel,P.qp,P.qc,P.qh,P.sh[2](shoulder extra vec in chest frame)
  this.set('pelvis',P.qp.clone(),P.pel.clone());
  this.set('sp1',P.qp.clone().slerp(P.qc,.3),this.child('pelvis','sp1'));this.set('sp2',P.qp.clone().slerp(P.qc,.68),this.child('sp1','sp2'));this.set('sp3',P.qc.clone(),this.child('sp2','sp3'));
  this.set('neck',P.qc.clone().slerp(P.qh,.5),this.child('sp3','neck'));this.set('head',P.qh.clone(),this.child('neck','head'))}
 clav(i,dir,ex){const s=SD[i],b='clav'+s,qi=this.q.sp3.clone().invert(),d=dir.clone().applyQuaternion(qi),c0=this.h['ua'+s].clone().sub(this.h[b]).normalize(),c=c0.clone();
  c.y+=.34*Math.max(0,d.y+.25)+(ex?ex.y:0);c.z+=.3*d.z*(d.z>0?1:.7)+(ex?ex.z:0);c.normalize();
  this.set(b,this.q.sp3.clone().multiply(Q().setFromUnitVectors(c0,c)),this.child('sp3',b));this.p['ua'+s]=this.child(b,'ua'+s)}
 armSet(i,st,H){const s=SD[i],A=this.arm[s],hn=this.hand[s],qf=(u,h,u0,h0)=>frame(u,h).multiply(frame(u0,h0).invert());
  const S=this.p['ua'+s],qu=qf(st.u,st.h,A.u0,A.h0),qF=qf(st.f,st.h,A.f0,A.h0);
  const sw=Q().setFromUnitVectors(A.u0.clone().applyQuaternion(this.q.sp3),st.u).multiply(this.q.sp3),tw=twist(qu.clone().multiply(sw.clone().invert()),st.u);
  this.set('ua'+s,Q().slerp(tw,.2).multiply(sw),S.clone());const la=st.la||A.ua,lb=st.lb||A.fa,str=(q,o,u,k)=>q.addScaledVector(u,q.clone().sub(o).dot(u)*(k-1));this.set('ua2'+s,Q().slerp(tw,.85).multiply(sw),str(this.child('ua'+s,'ua2'+s),S,st.u,la/A.ua));
  const E=S.clone().addScaledVector(st.u,la),Wr=E.clone().addScaledVector(st.f,lb);
  const hd=H.d?H.d.clone().normalize():st.f.clone();let n=H.n.clone();n.addScaledVector(hd,-n.dot(hd));if(n.lengthSq()<1e-4)n=st.h.clone();n.normalize();
  const qh=frame(hd,n).multiply(frame(hn.hd0,hn.n0).invert()),tf=twist(qh.clone().multiply(qF.clone().invert()),st.f);
  this.set('fa'+s,Q().slerp(tf,.2).multiply(qF),E);this.set('fa2'+s,Q().slerp(tf,.65).multiply(qF),str(this.child('fa'+s,'fa2'+s),E,st.f,lb/A.fa));this.set('hand'+s,qh,Wr);
  const c=H.c||[.3,.35,.25],th=H.t??.35;
  for(const f of FG){let par='hand'+s,a=0;for(let j=1;j<4;j++){const b=`finger${f}-${j}${s}`;a+=f==1?th*(j==1?.55:.75):c[j-1]*(1+.06*(f-2));const lq=Q().setFromAxisAngle(hn.F[f],a);if(f==1&&H.wr)lq.slerp(hn.TW[j-1],H.wr);this.set(b,qh.clone().multiply(lq),this.child(par,b));par=b}}
  this.grip=this.grip||{};this.grip[s]=Wr.clone().addScaledVector(hd,H.gl||hn.gl).addScaledVector(n,2.6);this.elb=this.elb||{};this.elb[s]=E}
 legSet(i,st,Ft){const s=SD[i],L=this.leg[s],Hp=this.child('pelvis','th'+s),qf=(u,h,u0,h0)=>frame(u,h).multiply(frame(u0,h0).invert());
  this.set('th'+s,qf(st.u,st.h,L.u0,L.h0),Hp);const K=Hp.clone().addScaledVector(st.u,L.th);this.set('sh'+s,qf(st.f,st.h,L.f0,L.h0),K);
  const An=K.clone().addScaledVector(st.f,L.sh);this.set('foot'+s,Ft.q.clone(),An);this.set('toe'+s,Ft.q.clone().multiply(Q().setFromAxisAngle(X,-(Ft.toe||0))),this.child('foot'+s,'toe'+s))}
 flush(){this.bones.forEach(b=>{b.matrixWorld.compose(this.p[b.name],this.q[b.name],V(1,1,1))})}
 glow(pri,sec){for(const m of this.meshes){const g=m.geometry,r=g.userData.g,a=g.attributes.glow;for(let i=0;i<r.length;i++){const k=r[i];a.array[i*2]=k&&pri.includes(k)?1:0;a.array[i*2+1]=k&&sec.includes(k)?1:0}
   // soften edges
   const ix=g.index.array,acc=new Float32Array(a.array.length),n=new Float32Array(r.length);for(let it=0;it<2;it++){acc.fill(0);n.fill(0);for(let t=0;t<ix.length;t+=3)for(let u=0;u<3;u++){const p=ix[t+u],q=ix[t+(u+1)%3];acc[p*2]+=a.array[q*2];acc[p*2+1]+=a.array[q*2+1];n[p]++}
    for(let i=0;i<r.length;i++)if(n[i]){a.array[i*2]=.5*a.array[i*2]+.5*acc[i*2]/n[i];a.array[i*2+1]=.5*a.array[i*2+1]+.5*acc[i*2+1]/n[i]}}
   a.needsUpdate=true}}
}
/* materials */
const U={glow:{value:0},time:{value:0}};
let NT;function numTex(){if(NT)return NT;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.font='900 250px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('7',128,140);NT=new T.CanvasTexture(c);NT.anisotropy=4;return NT}
function glowify(m,kit){m.customProgramCacheKey=()=>'g'+(kit||'');m.onBeforeCompile=s=>{s.uniforms.uGlow=U.glow;s.uniforms.uNum={value:kit=='tee'?numTex():null};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 glow;varying vec2 vG;varying vec3 vR;varying vec3 vRN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=glow;vR=position;vRN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vG;varying vec3 vR;varying vec3 vRN;uniform float uGlow;'+(kit=='tee'?'uniform sampler2D uNum;':'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(kit=='tee'?'{float ax=abs(vR.x);vec3 nv=vec3(.035,.075,.17),orr=vec3(1.,.27,.02);float yk=smoothstep(.25,-.25,143.5-vR.y-ax*.16);float sd=smoothstep(.55,.62,abs(vRN.x)/max(.001,length(vRN)))*step(ax,21.)*step(vR.y,131.);diffuseColor.rgb=mix(diffuseColor.rgb,nv,max(yk,0.));float pip=smoothstep(.9,.5,abs(142.3-vR.y-ax*.16));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.45,.6),pip);float hm=smoothstep(.2,-.2,abs(ax*.8-(vR.y-124.)*-.55-27.)-.9)*0.;vec2 q=vec2((vR.z<0.?-1.:1.)*vR.x,vR.y);vec2 u=vR.z<0.?vec2((-vR.x+11.)/22.,(vR.y-110.)/24.):vec2((vR.x+4.)/8.,(vR.y-126.)/8.7);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&abs(vRN.z)>.3){float a=texture2D(uNum,u).r;diffuseColor.rgb=mix(diffuseColor.rgb,nv,a);}}':kit=='shorts'?'{float s=smoothstep(.93,.96,abs(vRN.x)/max(.001,length(vRN)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75),s*step(vR.y,90.));}':'')+'float gA=smoothstep(.25,.75,vG.x)*uGlow,gB=smoothstep(.25,.75,vG.y)*uGlow*.8;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.012,.012),gA*.86);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.36,.0),gB*(1.-gA)*.98);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.30,.0,.0)*gA+vec3(.12,.03,.0)*gB*(1.-gA);')};return m}
function materials(url,ld){const t=(f,srgb=true)=>{const x=ld.load(url+f);if(srgb)x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x},S=T.MeshStandardMaterial;
 const cn=t('cloth_n.jpg',false),ao=t('cloth_ao.jpg',false);
 const fab=(c,r,k)=>glowify(new S({color:c,normalMap:cn,normalScale:new T.Vector2(1.1,1.1),aoMap:ao,aoMapIntensity:.9,roughness:r,side:T.DoubleSide}),k);
 return{skin:glowify(new S({map:t('skin.jpg'),roughness:.66})),tee:fab(0xf1f3f4,.8,'tee'),shorts:fab(0x101a30,.72,'shorts'),shoes:glowify(new S({map:t('shoes.jpg'),roughness:.6})),
 hair:new S({map:t('hair.png'),alphaTest:.42,roughness:.92,side:T.DoubleSide}),brows:new S({map:t('brows.png'),transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}),eyes:new S({map:t('eyes.jpg'),roughness:.12})}}
window.HB={T,V,Q,X,Y,Z,rad,frame,twist,slerpV,SD,Athlete,materials,U};
})();
