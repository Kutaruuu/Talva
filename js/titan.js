// The giant: taller than 星月城. Its walk is worked out from the shared clock, so every player sees it in the same place.
import * as T from 'three';
import {Buf,into,soft,box,blob,tube,cyl,hy} from './core.js';
import {raySeg} from './hunt.js';
const FL=0x6b7a4e,FD=0x55613f,BN=0xcfc4a0,SO=0x8a2f3a,GL=0xd8ff5a,V=T.Vector3,UP=new V(0,1,0),R=Math.random;
export const CX=-640,CZ=-190,STEPT=2.6,K=1.32;                // K: how much bigger than drawn
const MP=0;
const M=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float m;varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=m;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vG;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vG>5.5)totalEmissiveRadiance+=diffuseColor.rgb*1.6;else totalEmissiveRadiance+=diffuseColor.rgb*.08;')};return m};
// limbs run up the y axis from 0 to L
const limb=(L,a,b,extra)=>into(new Buf(900),()=>soft(()=>{tube(FL,[[0,0,0],[a*.12,L*.3,a*.1],[0,L*.65,-a*.1],[0,L,0]],a,b,9);for(let i=0;i<5;i++)blob([FD,FL,SO][i%3],Math.cos(i*2.2)*a*.7,L*(.12+i*.18),Math.sin(i*2.2)*a*.7,a*(.42+(i%2)*.14),1.2,i,3,.25);for(let i=0;i<3;i++)cyl(BN,Math.cos(i*2)*a*.8,L*(.25+i*.22),Math.sin(i*2)*a*.8,a*.16,0,a*.9,5,3,0,Math.cos(i*2)*a*.6,Math.sin(i*2)*a*.6);extra?.()})).geo();
const path=t=>[(CX+215*Math.sin(t*.0305)+48*Math.sin(t*.071))/K,(CZ+190*Math.sin(t*.0229)+44*Math.cos(t*.063)-44)/K],hk=(x,z)=>hy(x*K,z*K)/K;
const side=n=>n%2?1:-1;
function foot(n){const t=Math.max(0,n)*STEPT,p=path(t),q=path(t+1),a=Math.atan2(q[1]-p[1],q[0]-p[0]),s=side(n)*19;return[p[0]-Math.sin(a)*s,p[1]+Math.cos(a)*s,a]}
export function titan(S){const g=new T.Group();g.visible=false;g.scale.setScalar(K);S.add(g);const mt=M(),add=(geo,par=g)=>{const m=new T.Mesh(geo,mt);m.castShadow=true;m.frustumCulled=false;par.add(m);return m};
 const body=new T.Group();g.add(body);
 // pelvis at 0, neck at 92
 add(into(new Buf(5000),()=>soft(()=>{blob(FD,0,0,0,27,.72,2,3,.16);tube(FL,[[0,4,0],[2,26,0],[-3,52,0],[0,74,0]],21,31,10);blob(FL,2,58,0,37,.86,5,3,.14);for(const s of[-1,1]){blob(FD,0,74,s*32,18,.9,3,3,.2);blob(SO,14,40,s*16,10,.7,s+4,3,.3);for(let i=0;i<5;i++)tube(BN,[[-14,70-i*9,s*24],[16,66-i*9.5,s*30],[31,60-i*9.5,s*9]],2,1.5,5)}
  blob(0x3a1c20,27,50,0,13,1.05,7,3,.2);blob(GL,31,50,0,8.6,1.05,4,6,.12);for(let i=0;i<9;i++)cyl(BN,-24-Math.sin(i*.4)*7,8+i*9,0,3.6,0,17,5,3,0,-13,6);tube(FL,[[2,76,0],[8,92,0]],15,12,8);for(let i=0;i<10;i++)blob([SO,FD,0x7a8650][i%3],Math.cos(i*2.4)*24,12+i*6.4,Math.sin(i*2.4)*24,6+(i%3)*2,.7,i,3,.3);
  // what is left of a tower, stuck in its back
  cyl(0x8d877b,-26,58,-14,7,6.4,34,9,0,1,-19,-9);cyl(0x46525c,-45,92,-23,7.6,0,13,9,1)})).geo(),body);
 const head=new T.Group();head.position.set(9,92,0);body.add(head);add(into(new Buf(1800),()=>soft(()=>{blob(FL,5,15,0,18,1.02,3,3,.12);blob(FD,-4,20,0,16,.9,6,3,.14);box(FD,20,15.5,0,7,4,25,0,3);for(const s of[-1,1]){blob(0x1c140f,18.6,12.4,s*7,4.6,.8,2,3,.1);blob(GL,20.6,12.4,s*7,2.6,.9,3,6,.08);tube(BN,[[2,28,s*11],[-3,40,s*20],[8,50,s*25]],4,.6,6)}blob(0x2c1a18,21,8,0,3,.7,1);for(let i=0;i<7;i++)cyl(BN,18+Math.cos((i-3)*.42)*3.6,0,(i-3)*3,1.4,.2,4.6,4,3)})).geo(),head);
 const jaw=new T.Group();jaw.position.set(3,5,0);head.add(jaw);add(into(new Buf(500),()=>soft(()=>{box(FD,8,-7,0,20,6,20,0,3,.9,.85);for(let i=0;i<6;i++)cyl(BN,17,-2,(i-2.5)*3.2,1.4,.1,4.4,4,3)})).geo(),jaw);
 const L1=58,L2=56,A1=48,A2=46,seg={};for(const s of[0,1]){seg['t'+s]=add(limb(L1,13,10));seg['s'+s]=add(limb(L2,10.5,7.5));seg['f'+s]=add(into(new Buf(300),()=>soft(()=>{box(FD,5,-1,0,34,10,20,0,3,.72,.8);for(let i=0;i<4;i++)box(BN,22,-1,-7.5+i*5,7,5,4,0,3,.6,.8)})).geo());seg['u'+s]=add(limb(A1,10,7.5));seg['l'+s]=add(limb(A2,8.4,6.4));seg['h'+s]=add(into(new Buf(400),()=>soft(()=>{blob(FL,0,0,0,10,.9,3,3,.15);for(let i=0;i<5;i++)tube(i==4?FD:FL,[[4,-2,(i-1.6)*4],[12,-7,(i-1.6)*5],[14,-16,(i-1.6)*5]],2.4,1,5)})).geo())}
 const a=new V,b=new V,c=new V,d=new V,k=new V,put=(m,p,q,L)=>{m.position.copy(p);d.subVectors(q,p);const l=d.length();m.quaternion.setFromUnitVectors(UP,d.divideScalar(l||1));m.scale.set(1,l/L,1)};
 // two bones from p to q, bending toward dir
 const ik=(m1,m2,p,q,l1,l2,dir)=>{d.subVectors(q,p);let D=d.length();const M1=(l1+l2)*.995;if(D>M1){q=q.clone().sub(p).multiplyScalar(M1/D).add(p);D=M1}const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));d.subVectors(q,p).divideScalar(D);k.copy(dir).addScaledVector(d,-dir.dot(d)).normalize();const j=new V().copy(p).addScaledVector(d,x).addScaledVector(k,h);put(m1,p,j,l1);put(m2,j,q,l2);return[j,q]};
 const st={g,on:false,x:0,z:0,y:0,a:0,caps:[],step:-1,slam:null,flinch:0};
 st.show=v=>{st.on=v;g.visible=v;if(!v){st.step=-1;st.slam=null}};
 // t: seconds since it rose. ev(kind,x,z): feet and fists landing
 st.tick=(t,d0,ev,aim,fall=0)=>{const rise=Math.min(1,t/7),w=Math.max(0,t-7),n=Math.floor(w/STEPT),f=w/STEPT-n,e=f<.12?0:f>.82?1:(1-Math.cos((f-.12)/.7*Math.PI))/2,F=[];
  const P0=foot(n-2),P1=foot(n),Q=foot(n-1),mi=side(n)>0?1:0;for(const s of[0,1]){const mv=s==mi,p=mv?[P0[0]+(P1[0]-P0[0])*e,P0[1]+(P1[1]-P0[1])*e]:Q,y=hk(p[0],p[1])+(mv?Math.sin(e*Math.PI)*21:0)+5;F[s]=[new V(p[0],y,p[1]),mv?P0[2]+(P1[2]-P0[2])*e:Q[2],mv?Math.sin(e*Math.PI)*.35:0]}
  if(n!=st.step){if(st.step>=0&&w>0&&n>0&&!fall)ev('step',Q[0]*K,Q[1]*K);st.step=n}
  const cx=(F[0][0].x+F[1][0].x)/2,cz=(F[0][0].z+F[1][0].z)/2,p2=path(w+1.5),p1=path(w-1);let ang=Math.atan2(p2[1]-p1[1],p2[0]-p1[0]);st.x=cx*K;st.z=cz*K;st.a=ang;const gy=(F[0][0].y+F[1][0].y)/2-10,sway=Math.sin(w/STEPT*Math.PI)*4,drop=(1-rise)**1.6*250+fall*fall*150;
  const hipY=gy+106+Math.abs(Math.sin(w/STEPT*Math.PI))*3-drop,fx=Math.cos(ang),fz=Math.sin(ang);st.y=hipY*K;
  // a blow every eleven seconds: 2.6 s of warning, then the fist
  const cyc=11,sl=Math.floor((w-6)/cyc),su=(w-6)-sl*cyc;let slam=0;if(sl>=0&&su<4.2&&!fall){if(!st.slam||st.slam.n!=sl){const q=aim(cx*K,cz*K).map(v=>v/K),dx=q[0]-cx,dz=q[1]-cz,D=Math.hypot(dx,dz)||1,m=Math.min(D,92);st.slam={n:sl,x:cx+dx/D*m,z:cz+dz/D*m,hit:false,h:(sl%2)};ev('warn',st.slam.x*K,st.slam.z*K)}slam=su<2.6?su/2.6:su<2.95?1:Math.max(0,1-(su-2.95)/1.25);if(su>2.6&&!st.slam.hit){st.slam.hit=true}if(su>2.92&&!st.slam.done){st.slam.done=true;ev('slam',st.slam.x*K,st.slam.z*K)}}
  const lean=.1+(slam?slam*(su>2.6?.5:-.1):0)+fall*1.1+st.flinch*.05,roll=sway*.008;st.flinch=Math.max(0,st.flinch-d0*3);body.position.set(cx,hipY,cz);body.rotation.set(0,-ang,-lean,'YZX');body.rotateX(roll);body.updateMatrix();head.rotation.set(Math.sin(t*.7)*.12,Math.sin(t*.43)*.35,-.05+Math.sin(t*.9)*.06+st.flinch*.12);jaw.rotation.z=-(.12+.2*Math.max(0,Math.sin(t*.8))+slam*.35);
  const loc=(x,y,z)=>new V(x,y,z).applyMatrix4(body.matrix),fw=new V(fx,.15,fz);st.caps=[];
  for(const s of[0,1]){const z=s?1:-1,hip=loc(0,-6,z*15),an=F[s][0].clone();an.y+=3-drop*.96;const J=ik(seg['t'+s],seg['s'+s],hip,an,L1,L2,fw);seg['f'+s].position.copy(J[1]);seg['f'+s].rotation.set(0,-F[s][1],-F[s][2],'YZX');st.caps.push([hip,J[0],13,1],[J[0],J[1],10,1]);
   const sh=loc(0,76,z*36);let hd;if(slam&&st.slam&&st.slam.h==s){const G1=new V(st.slam.x,hk(st.slam.x,st.slam.z)+7,st.slam.z),up=loc(26,150,z*30);hd=su<2.6?loc(18,-2,z*46).lerp(up,Math.min(1,su/1.5)):su<2.95?up.lerp(G1,((su-2.6)/.35)**2):G1.lerp(loc(18,-2,z*46),(su-2.95)/1.25)}else hd=loc(20+Math.sin(w/STEPT*Math.PI+s*Math.PI)*16,-4+Math.sin(t+s)*3,z*46);
   const E=ik(seg['u'+s],seg['l'+s],sh,hd,A1,A2,new V(-fx,-.3,-fz));seg['h'+s].position.copy(E[1]);seg['h'+s].rotation.set(0,-ang,slam&&st.slam?.h==s?.6:0,'YZX');st.caps.push([sh,E[0],10,1],[E[0],E[1],9,1])}
  st.caps.push([loc(0,0,0),loc(0,70,0),33,1],[loc(31,50,0),loc(31.5,50.5,0),12,2.4],[loc(12,102,0),loc(12,112,0),18,2]);for(const c of st.caps){c[0]=c[0].clone().multiplyScalar(K);c[1]=c[1].clone().multiplyScalar(K);c[2]*=K}};
 st.ray=(o,u,max)=>{let b=null,bd=max;for(const[p,q,r,m]of st.caps){const h=raySeg(o,u,[p.x,p.y,p.z],[q.x,q.y,q.z]);if(h[0]<r){const e=h[1]-Math.sqrt(Math.max(0,r*r-h[0]*h[0]));if(e<bd-(m>1?-4:0)){bd=Math.max(0,e);b=m}}}return b&&{d:bd,m:b}};
 st.top=()=>head.getWorldPosition(new V).y+30*K;return st}
