// Digging where the world is a hollow and not a height map: the mine and the city underground. Both are given as a distance field (negative in the open).
// What is shot away is kept as a second field, 1.5 m apart, in bricks of 12 m. A brick that has been touched is left out of the old mesh by the
// shader and drawn anew with finer facets.
import * as T from 'three';
import {Buf,small} from './core.js';
const Q=1.5,B=12,N=9,M=11,R=Math.random;
export const noise=(x,y,z,k)=>Math.sin(x*k+y*k*.7+1.3)*Math.sin(z*k-y*k*.6+.7)+.5*Math.sin(x*k*2.3+z*k*1.7)*Math.sin(y*k*2.1-x*k*.9);
export class Cave{
 // base: the field as it was made; keep: positive where nothing may be taken; paint(x,y,z,ny,fresh) -> [colour,kind]; finish(buf) -> geometry
 constructor(o){Object.assign(this,o);this.m=new Map();this.cols=new Map();this.dirty=new Set();this.cap=small?90:520;this.d=new Uint8Array(o.nx*o.ny*o.nz);const t=this.tex=new T.Data3DTexture(this.d,o.nx,o.ny,o.nz);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.unpackAlignment=1;t.needsUpdate=true}
 key(i,j,k){return(k*this.ny+j)*this.nx+i}
 at(x,y,z){const i=Math.floor((x-this.x0)/B),j=Math.floor((y-this.y0)/B),k=Math.floor((z-this.z0)/B);return i<0||j<0||k<0||i>=this.nx||j>=this.ny||k>=this.nz?undefined:this.m.get(this.key(i,j,k))}
 // how far a point lies outside everything that was dug: below nothing it is open now
 dug(x,y,z){if(!this.m.size)return 9;const b=this.at(x,y,z);if(!b)return 9;const u=(x-b.x)/Q,v=(y-b.y)/Q,w=(z-b.z)/Q,i=Math.min(7,u|0),j=Math.min(7,v|0),k=Math.min(7,w|0),a=u-i,c=v-j,e=w-k,D=b.d,o=(k*N+j)*N+i,f=o=>(D[o]*(1-a)+D[o+1]*a)*(1-c)+(D[o+N]*(1-a)+D[o+N+1]*a)*c;return f(o)*(1-e)+f(o+81)*e}
 val(x,y,z){const d=this.base(x,y,z);return this.m.size?Math.min(d,this.dug(x,y,z)):d}
 column(x,z){return this.cols.get(Math.floor((z-this.z0)/B)*this.nx+Math.floor((x-this.x0)/B))}
 cut(x0,y0,z0,x1,y1,z1,f){let n=0;const lim=(v,o,c)=>Math.max(0,Math.min(c-1,Math.floor((v-o)/B)));for(let k=lim(z0-Q,this.z0,this.nz);k<=lim(z1+Q,this.z0,this.nz);k++)for(let j=lim(y0-Q,this.y0,this.ny);j<=lim(y1+Q,this.y0,this.ny);j++)for(let i=lim(x0-Q,this.x0,this.nx);i<=lim(x1+Q,this.x0,this.nx);i++){const X=this.x0+i*B,Y=this.y0+j*B,Z=this.z0+k*B,key=this.key(i,j,k);let b=this.m.get(key),D=b?.d,ch=0,hit=!!b;const add=[];
   for(let r=Math.max(0,Math.floor((z0-Z)/Q)-1);r<=Math.min(8,Math.ceil((z1-Z)/Q)+1);r++)for(let q=Math.max(0,Math.floor((y0-Y)/Q)-1);q<=Math.min(8,Math.ceil((y1-Y)/Q)+1);q++)for(let p=Math.max(0,Math.floor((x0-X)/Q)-1);p<=Math.min(8,Math.ceil((x1-X)/Q)+1);p++){const x=X+p*Q,y=Y+q*Q,z=Z+r*Q;let v=f(x,y,z);if(v>2.5)continue;v=Math.max(v,this.keep(x,y,z));if(v>2.5)continue;const o=(r*N+q)*N+p;if(D){if(v<D[o]){if(D[o]>0&&v<=0&&p<8&&q<8&&r<8)n++;D[o]=v;ch=1}}else{add.push(o,v);if(!hit&&v<1&&this.base(x,y,z)>-.3)hit=true}}
   if(!b&&hit&&add.length){if(this.m.size>=this.cap)continue;D=new Float32Array(729).fill(9);b={x:X,y:Y,z:Z,i,j,k,d:D,s:null,g:null};this.m.set(key,b);const c=k*this.nx+i;this.cols.set(c,(this.cols.get(c)||0)+1);for(let e=0;e<add.length;e+=2){D[add[e]]=add[e+1];if(add[e+1]<=0)n++}ch=1}
   if(ch)this.dirty.add(b)}
  return n}
 ball(x,y,z,r){const k=1.9/(r*.5+1),a=.16*r;return this.cut(x-r*1.25,y-r*1.25,z-r*1.25,x+r*1.25,y+r*1.25,z+r*1.25,(X,Y,Z)=>Math.hypot(X-x,Y-y,Z-z)-r+a*noise(X,Y,Z,k))}
 bore(a,b,r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l);let n=0;for(let s=0;s<l;s+=18){const p=a.map((v,i)=>v+u[i]*s),q=a.map((v,i)=>v+u[i]*Math.min(l,s+18)),w=r*1.4;n+=this.cut(Math.min(p[0],q[0])-w,Math.min(p[1],q[1])-w,Math.min(p[2],q[2])-w,Math.max(p[0],q[0])+w,Math.max(p[1],q[1])+w,Math.max(p[2],q[2])+w,(X,Y,Z)=>{const t=Math.max(0,Math.min(l,(X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2]));return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)-r+.17*r*noise(X,Y,Z,1.1/(r*.4+1))})}return n}
 clear(){for(const b of this.m.values())if(b.g){b.g.removeFromParent();b.g.geometry.dispose()}this.m.clear();this.cols.clear();this.dirty.clear();if(this.any){this.d.fill(0);this.tex.needsUpdate=true;this.any=false}}
 build(b){const S=b.s??=(()=>{const s=new Float32Array(M*M*M);for(let r=0;r<M;r++)for(let q=0;q<M;q++)for(let p=0;p<M;p++)s[(r*M+q)*M+p]=this.base(b.x+(p-1)*Q,b.y+(q-1)*Q,b.z+(r-1)*Q);return s})(),V=new Float32Array(M*M*M),P=new Map(),A=M,C=M*M;
  for(let r=0;r<M;r++)for(let q=0;q<M;q++)for(let p=0;p<M;p++){const o=(r*M+q)*M+p,i=p-1,j=q-1,k=r-1;V[o]=Math.min(S[o],i>=0&&j>=0&&k>=0&&i<N&&j<N&&k<N?b.d[(k*N+j)*N+i]:this.dug(b.x+i*Q,b.y+j*Q,b.z+k*Q))}
  const cr=[0,1,A,A+1,C,C+1,C+A,C+A+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let r=0;r<M-1;r++)for(let q=0;q<M-1;q++)for(let p=0;p<M-1;p++){const o=(r*M+q)*M+p;let n=0;for(const c of cr)if(V[o+c]<0)n++;if(!n||n==8)continue;let x=0,y=0,z=0,w=0,rock=9;for(const[a,e]of E){const u=V[o+cr[a]],v=V[o+cr[e]];if(u<0==v<0)continue;const t=u/(u-v);x+=(a&1)*(1-t)+(e&1)*t;y+=(a>>1&1)*(1-t)+(e>>1&1)*t;z+=(a>>2)*(1-t)+(e>>2)*t;w++}for(const c of cr)rock=Math.min(rock,S[o+c]);
    x=b.x+(p-1+x/w)*Q;y=b.y+(q-1+y/w)*Q;z=b.z+(r-1+z/w)*Q;if(rock>0){const h=s=>{const v=Math.sin(s)*43758.5;return(v-Math.floor(v)-.5)*.6};const X=x,Y=y,Z=z;x+=h(X*12.9+Y*7.1+Z*4.7);y+=h(X*3.9+Y*17.1+Z*9.7);z+=h(X*8.3+Y*5.3+Z*13.1)}{const v=[x,y,z];v.k=rock;P.set(o,v)}}
  const buf=new Buf(1500);for(let r=1;r<M-1;r++)for(let q=1;q<M-1;q++)for(let p=1;p<M-1;p++){const o=(r*M+q)*M+p,s=V[o]<0;for(let ax=0;ax<3;ax++){const st=[1,A,C][ax];if(s==V[o+st]<0)continue;const L=(ax==0?[o-A-C,o-C,o,o-A]:ax==1?[o-1-C,o-C,o,o-1]:[o-1-A,o-A,o,o-1]).map(i=>P.get(i));if(!L.every(Boolean))continue;
     // the face looks into the open
     const n=s?-1:1,[a,c,e]=L,ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2],N3=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],W=N3[ax]*n<0?[L[3],L[2],L[1],L[0]]:L,mx=(W[0][0]+W[2][0])/2,my=(W[0][1]+W[2][1])/2,mz=(W[0][2]+W[2][2])/2,fresh=(W[0].k+W[1].k+W[2].k+W[3].k)/4,[h,m]=this.paint(mx,my,mz,Math.abs(N3[1])/(Math.hypot(...N3)||1)*(N3[1]*(N3[ax]*n<0?-1:1)>0?1:-1),Math.max(0,fresh));if(p+q+r&1)buf.quad(...W,h,m);else buf.quad(W[1],W[2],W[3],W[0],h,m)}}
  const g=this.finish(buf);if(b.g){b.g.geometry.dispose();b.g.geometry=g}else{b.g=new T.Mesh(g,this.mat);b.g.matrixAutoUpdate=false;b.g.name='cave';g.computeBoundingSphere();this.root.add(b.g);this.d[this.key(b.i,b.j,b.k)]=255;this.tex.needsUpdate=true;this.any=true}g.computeBoundingSphere()}
 tick(e){if(!this.dirty.size)return;const t0=performance.now(),L=[...this.dirty].sort((a,b)=>Math.hypot(a.x+6-e.x,a.y+6-e.y,a.z+6-e.z)-Math.hypot(b.x+6-e.x,b.y+6-e.y,b.z+6-e.z));for(const b of L){this.dirty.delete(b);this.build(b);if(performance.now()-t0>(small?3:5))break}}
 // for the shader of the old mesh: skip what lies in a brick that has been drawn anew
 mask(m,vary){const o=m.onBeforeCompile,U={cvT:{value:this.tex},cvO:{value:new T.Vector3(this.x0,this.y0,this.z0)}};m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCv=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCv;'+this.glsl).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(cvIn(vCv))discard;')};m.customProgramCacheKey=()=>'cv'+this.nx;return U}
 get glsl(){return`uniform highp sampler3D cvT;uniform vec3 cvO;bool cvIn(vec3 p){ivec3 b=ivec3(floor((p-cvO)/${B}.));return b.x>=0&&b.y>=0&&b.z>=0&&b.x<${this.nx}&&b.y<${this.ny}&&b.z<${this.nz}&&texelFetch(cvT,b,0).r>.5;}`}
 get uniforms(){return{cvT:{value:this.tex},cvO:{value:new T.Vector3(this.x0,this.y0,this.z0)}}}
}
