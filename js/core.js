// Shared state: the height grid, colliders and the custom building material.
import * as T from 'three';
export const N=2560,C=3,O=-3750,V=390,SZ=N*C;
export const wx=x=>(x-1000)*3,wz=y=>(y-1250)*3;            // old map pixels -> world metres
export const small=matchMedia('(max-width:700px)').matches||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<800);
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const G={H:null,SD:null,mini:null,U:{t:{value:0},night:{value:0}}};
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export async function loadHeights(prog){
 const r=await fetch('height.png'),b=await r.blob();prog();
 const im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 G.H=new Uint16Array(N*N);G.SD=new Uint8Array(N*N);const h=320,c=document.createElement('canvas');c.width=N;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
 for(let y=0;y<N;y+=h){g.drawImage(im,0,-y);const d=g.getImageData(0,0,N,h).data;for(let i=0,k=y*N;i<d.length;i+=4,k++){G.H[k]=d[i]<<8|d[i+1];G.SD[k]=d[i+2]}}
 im.close?.();
}
export async function loadMini(){const im=await createImageBitmap(await(await fetch('mini.jpg')).blob()),c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);G.mini=g.getImageData(0,0,1024,1024).data}
const bil=(a,x,z)=>{let u=(x-O)/C-.5,v=(z-O)/C-.5;u=u<0?0:u>N-1.01?N-1.01:u;v=v<0?0:v>N-1.01?N-1.01:v;const i=u|0,j=v|0,p=j*N+i;u-=i;v-=j;return(a[p]*(1-u)+a[p+1]*u)*(1-v)+(a[p+N]*(1-u)+a[p+N+1]*u)*v};
export const hy=(x,z)=>(bil(G.H,x,z)/65535*1.6-.2)*V;
export const sea=(x,z)=>(bil(G.SD,x,z)-128)*C;               // metres from the shore, + on land
export const col=(x,z)=>{const i=Math.max(0,Math.min(1023,(x-O)/SZ*1024|0)),j=Math.max(0,Math.min(1023,(z-O)/SZ*1024|0)),k=(j*1024+i)*4,d=G.mini;return[d[k],d[k+1],d[k+2]]};
// ---- colliders in a spatial hash
const cells=new Map(),CS=40,key=(i,j)=>i*4096+j;export const plats=[];
const add=(o,r)=>{for(let i=Math.floor((o.x-r)/CS);i<=Math.floor((o.x+r)/CS);i++)for(let j=Math.floor((o.z-r)/CS);j<=Math.floor((o.z+r)/CS);j++){const k=key(i,j);cells.has(k)?cells.get(k).push(o):cells.set(k,[o])}};
export const solid=(x,z,w,d,r)=>add({x,z,w:w/2,d:d/2,c:Math.cos(r),s:Math.sin(r)},Math.hypot(w,d)/2+1);
export const post=(x,z,r)=>add({x,z,r},r+1);
export function push(p,R){let hit=false;const L=cells.get(key(Math.floor(p.x/CS),Math.floor(p.z/CS)));if(L)for(const o of L){const dx=p.x-o.x,dz=p.z-o.z;
  if(o.r!==undefined){const d=Math.hypot(dx,dz),m=o.r+R;if(d<m){const k=d>.001?m/d:1;p.x=o.x+(d>.001?dx*k:m);p.z=o.z+dz*k;hit=true}}
  else{const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,a=o.w+R-Math.abs(u),b=o.d+R-Math.abs(v);if(a>0&&b>0){let U=u,W=v;if(a<b)U=(o.w+R)*(u<0?-1:1);else W=(o.d+R)*(v<0?-1:1);p.x=o.x+U*o.c+W*o.s;p.z=o.z-U*o.s+W*o.c;hit=true}}}return hit}
export const blocked=(x,z,R)=>push({x,z},R);
// ---- one material for everything built: attribute m picks the surface (0 stone, 1 tiles, 2 planks, 3 plain, 4 window)
export function patch(m){m.onBeforeCompile=s=>{s.uniforms.night=G.U.night;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float m;varying float vM;varying vec3 vP,vN;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vM=m;vec4 q_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 q_=instanceMatrix*q_;n_=mat3(instanceMatrix)*n_;
 #endif
 vP=(modelMatrix*q_).xyz;vN=normalize(mat3(modelMatrix)*n_);`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vM;varying vec3 vP,vN;uniform float night;float hs(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 {float D=length(vP-cameraPosition),F=smoothstep(420.,90.,D);vec3 n=normalize(vN);vec2 t=normalize(vec2(-n.z,n.x)+1e-4);float u=dot(vP.xz,t),v=vP.y;
 if(vM<.5){if(abs(n.y)>.7){u=vP.x;v=vP.z;}float r=floor(v/.62);vec2 b=vec2(u/1.35+.5*mod(r,2.),v/.62);vec2 f=fract(b);float e=min(min(f.x,1.-f.x)*2.1,min(f.y,1.-f.y));
  diffuseColor.rgb*=mix(1.,(.86+.24*hs(floor(b)))*mix(.66,1.,smoothstep(.02,.1,e)),F);diffuseColor.rgb*=.9+.2*hs(floor(vP.xz/7.)+floor(v/6.));}
 else if(vM<1.5){float r=floor(v/.55);vec2 f=vec2(fract(u/.8+.5*mod(r,2.)),fract(v/.55));diffuseColor.rgb*=mix(1.,(.8+.3*hs(vec2(floor(u/.8+.5*mod(r,2.)),r)))*mix(.7,1.05,f.y),F);}
 else if(vM<2.5){float b=u/.45;if(abs(n.y)>.7)b=vP.x/.45;diffuseColor.rgb*=mix(1.,(.82+.3*hs(vec2(floor(b),3.)))*mix(.7,1.,smoothstep(0.,.14,fract(b))),F);}}`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(vM>3.5)totalEmissiveRadiance+=vM>4.5?vec3(1.,.3,.05)*.8:vec3(1.,.47,.12)*night*.95;`)};return m}
export const mat=()=>patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}));
// ---- fast mesh writer
const tc=new T.Color(),cc=new Map(),rgb=h=>{let c=cc.get(h);if(!c){tc.set(h);cc.set(h,c=[tc.r*255|0,tc.g*255|0,tc.b*255|0])}return c};
export class Buf{constructor(n=3000){this.n=0;this.a(n)}
 a(n){const g=(o,A,k)=>{const b=new A(n*k);if(o)b.set(o.subarray(0,this.n*k));return b};this.p=g(this.p,Float32Array,3);this.nr=g(this.nr,Int8Array,4);this.c=g(this.c,Uint8Array,4);this.m=g(this.m,Uint8Array,1);this.cap=n}
 tri(a,b,c,h,m){if(this.n+3>this.cap)this.a(this.cap*2);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z);if(l<1e-7)return;x=x/l*127;y=y/l*127;z=z/l*127;const k=rgb(h);
  for(const q of[a,b,c]){const i=this.n++;this.p.set(q,i*3);this.nr[i*4]=x;this.nr[i*4+1]=y;this.nr[i*4+2]=z;this.c[i*4]=k[0];this.c[i*4+1]=k[1];this.c[i*4+2]=k[2];this.c[i*4+3]=255;this.m[i]=m}}
 quad(a,b,c,d,h,m){this.tri(a,b,c,h,m);this.tri(a,c,d,h,m)}
 geo(){const g=new T.BufferGeometry(),n=this.n;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.nr.slice(0,n*4),4,true));g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,n*4),4,true));g.setAttribute('m',new T.BufferAttribute(this.m.slice(0,n),1));return g}}
// primitives; y is the bottom, r follows three's rotation.y
// small trim (merlons, windows, crates) goes to its own mesh per region, hidden once it is too far away to see
let one=null;const regs=new Map(),fine=new Map(),trims=[];const reg=(x,z,d)=>{if(one)return one;const m=d?fine:regs,i=Math.floor(x/700),j=Math.floor(z/700),k=i*999+j;let b=m.get(k);if(!b){m.set(k,b=new Buf(6000));b.x=(i+.5)*700;b.z=(j+.5)*700}return b};
export function trim(c,far){for(const t of trims)t.m.visible=Math.hypot(c.x-t.x,c.z-t.z,c.y*.9)<far}
export const into=(b,f)=>{one=b;f();one=null;return b};
export function flush(scene){const M=mat();for(const[q,d]of[[regs,0],[fine,1]]){for(const b of q.values()){const m=new T.Mesh(b.geo(),M);m.castShadow=!d;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);if(d)trims.push({m,x:b.x,z:b.z})}q.clear()}}
export function box(c,x,y,z,w,h,d,r=0,m=0,tx=1,tz=1){const B=reg(x,z,w<5.6&&d<5.6&&h<5.6),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const t=y+h,a=[p(-w,-d,y),p(w,-d,y),p(w,d,y),p(-w,d,y)],b=[p(-w*tx,-d*tz,t),p(w*tx,-d*tz,t),p(w*tx,d*tz,t),p(-w*tx,d*tz,t)];
 for(let i=0;i<4;i++){const j=(i+1)%4;B.quad(a[j],a[i],b[i],b[j],c,m)}B.quad(b[3],b[2],b[1],b[0],c,m)}
export function cyl(c,x,y,z,r0,r1,h,n=8,m=0,cap=1,dx=0,dz=0){const B=reg(x,z),a=[],b=[];for(let i=0;i<n;i++){const t=i/n*6.28319;a.push([x+Math.cos(t)*r0,y,z+Math.sin(t)*r0]);b.push([x+dx+Math.cos(t)*r1,y+h,z+dz+Math.sin(t)*r1])}
 for(let i=0;i<n;i++){const j=(i+1)%n;B.quad(a[j],a[i],b[i],b[j],c,m);if(cap&&r1>.01)B.tri([x+dx,y+h,z+dz],b[j],b[i],c,m)}}
export function gable(c,x,y,z,w,h,d,r=0,e=0xcdbd9c,m=1){const B=reg(x,z),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const a=p(-w,-d,y),b=p(w,-d,y),q=p(w,d,y),s=p(-w,d,y),t=p(-w,0,y+h),u=p(w,0,y+h);B.quad(b,a,t,u,c,m);B.quad(s,q,u,t,c,m);B.tri(a,s,t,e,2);B.tri(q,b,u,e,2);B.quad(a,b,q,s,c,3)}
export function hip(c,x,y,z,w,h,d,r=0,k=.35){const B=reg(x,z),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const lw=w>d?(w-d*.9):0,ld=d>w?(d-w*.9):0,a=p(-w,-d,y),b=p(w,-d,y),q=p(w,d,y),s=p(-w,d,y),A=p(-lw,-ld,y+h),E=p(lw,ld,y+h);
 if(w>d){B.quad(b,a,A,E,c,1);B.quad(s,q,E,A,c,1);B.tri(a,s,A,c,1);B.tri(q,b,E,c,1)}else{B.quad(a,s,E,A,c,1);B.quad(q,b,A,E,c,1);B.tri(b,a,A,c,1);B.tri(s,q,E,c,1)}}
export function dome(c,x,y,z,r,n=18,m=3,sy=1){const B=reg(x,z),R=5,P=(i,j)=>{const a=i/n*6.28319,b=j/R*1.5708;return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*sy,z+Math.sin(a)*Math.cos(b)*r]};for(let j=0;j<R;j++)for(let i=0;i<n;i++)B.quad(P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1),c,m)}
export function tube(c,P,r0,r1,n=4,m=3){const B=one||reg(P[0][0],P[0][2]);let pr=null;P.forEach((p,i)=>{const q=P[Math.min(i+1,P.length-1)],o=P[Math.max(i-1,0)],d=new T.Vector3(q[0]-o[0],q[1]-o[1],q[2]-o[2]).normalize(),a=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),b=d.clone().cross(a),r=r0+(r1-r0)*i/(P.length-1),R=[];
 for(let k=0;k<n;k++){const t=k/n*6.28319,e=Math.cos(t)*r,f=Math.sin(t)*r;R.push([p[0]+a.x*e+b.x*f,p[1]+a.y*e+b.y*f,p[2]+a.z*e+b.z*f])}if(pr)for(let k=0;k<n;k++){const j=(k+1)%n;B.quad(pr[k],pr[j],R[j],R[k],c,m)}pr=R})}
export function blob(c,x,y,z,r,sy=1,seed=1,m=3,j=.25){const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,B=reg(x,z),f=(i)=>{const a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=1+j*(Math.abs(Math.sin(a*7.1+b*13.7+d*5.3+seed*2.7))-.5)*2;return[x+a*r*k,y+b*r*sy*k,z+d*r*k]};for(let i=0;i<p.count;i+=3)B.tri(f(i),f(i+1),f(i+2),c,m)}
export const face=(a,b,c,d,h,m)=>reg(a[0],a[2]).quad(a,b,c,d,h,m);
