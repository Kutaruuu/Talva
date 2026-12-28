// Digging where the world is a hollow and not a height map: the mine and the city underground. Both are given as a distance field (negative in the open).
// What is shot away goes into the same cloud of points as the holes in buildings (field.js), in a corner of its grid where there is only sea. The shader of
// the old walls leaves out exactly what is gone; here the broken rock behind it is drawn, in facets, a cube of 12 m at a time. Nothing else is touched.
import * as T from 'three';
import {Buf,small} from './core.js';
import {carve,left,guards,healIn} from './field.js';
const Q=1.5,B=12,M=11;
export const noise=(x,y,z,k)=>Math.sin(x*k+y*k*.7+1.3)*Math.sin(z*k-y*k*.6+.7)+.5*Math.sin(x*k*2.3+z*k*1.7)*Math.sin(y*k*2.1-x*k*.9);
// broken rock ends where the old surface begins. A narrow strip beyond that is kept, but drawn as if it lay a metre further back: it only shows
// where the coarse old wall leaves a chink
export const TRIM=l=>`if(vR<-${l.toFixed(2)})discard;gl_FragDepth=vR<-.06?clamp((vZ.z/(vZ.x+1.7)-vZ.y)*.5+.5,0.,1.):gl_FragCoord.z;`;
export class Cave{
 // base: the shape one walks in; drawn: the shape as its mesh shows it (they differ a little where the mesh is coarse); keep: positive where nothing may go;
 // off: from the world into the grid of field.js; paint(x,y,z,ny) -> [colour,kind]; finish(buf) -> geometry
 constructor(o){Object.assign(this,o);this.g=new Map();this.dirty=new Set();this.on=false;this.s=new Map();const[a,b,c]=o.off;
  // whoever takes something away here, a wall included, asks first
  guards.push({x0:this.x0+a,x1:this.x0+a+o.nx*B,z0:this.z0+c,z1:this.z0+c+o.nz*B,f:(x,y,z)=>o.keep(x-a,y-b,z-c),hit:(x0,y0,z0,x1,y1,z1)=>this.touch(x0-a,y0-b,z0-c,x1-a,y1-b,z1-c)})}
 dug(x,y,z){return this.on?left(x+this.off[0],y+this.off[1],z+this.off[2]):3}
 val(x,y,z){const d=this.base(x,y,z);return this.on?Math.min(d,this.dug(x,y,z)):d}
 // is anything dug near this column
 column(x,z){if(!this.on)return false;const i=Math.floor((x-this.x0)/B),k=Math.floor((z-this.z0)/B);return this.cols.has(k*this.nx+i)}
 touch(x0,y0,z0,x1,y1,z1){this.on=true;this.cols??=new Set();const c=(v,o,n)=>Math.max(0,Math.min(n-1,Math.floor((v-o)/B)));for(let k=c(z0-Q*2,this.z0,this.nz);k<=c(z1+Q*2,this.z0,this.nz);k++)for(let i=c(x0-Q*2,this.x0,this.nx);i<=c(x1+Q*2,this.x0,this.nx);i++){this.cols.add(k*this.nx+i);for(let j=c(y0-Q*2,this.y0,this.ny);j<=c(y1+Q*2,this.y0,this.ny);j++)this.dirty.add((k*this.ny+j)*this.nx+i)}}
 cut(x0,y0,z0,x1,y1,z1,f){const[a,b,c]=this.off;return carve(x0+a,y0+b,z0+c,x1+a,y1+b,z1+c,(x,y,z)=>f(x-a,y-b,z-c))}
 ball(x,y,z,r){const k=1.9/(r*.5+1),a=.16*r;return this.cut(x-r*1.25,y-r*1.25,z-r*1.25,x+r*1.25,y+r*1.25,z+r*1.25,(X,Y,Z)=>Math.hypot(X-x,Y-y,Z-z)-r+a*noise(X,Y,Z,k))}
 bore(a,b,r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l);let n=0;for(let s=0;s<l;s+=18){const p=a.map((v,i)=>v+u[i]*s),q=a.map((v,i)=>v+u[i]*Math.min(l,s+18)),w=r*1.4;n+=this.cut(Math.min(p[0],q[0])-w,Math.min(p[1],q[1])-w,Math.min(p[2],q[2])-w,Math.max(p[0],q[0])+w,Math.max(p[1],q[1])+w,Math.max(p[2],q[2])+w,(X,Y,Z)=>{const t=Math.max(0,Math.min(l,(X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2]));return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)-r+.17*r*noise(X,Y,Z,1.1/(r*.4+1))})}return n}
 clear(){if(this.on)healIn(this.x0+this.off[0],this.z0+this.off[2],this.x0+this.off[0]+this.nx*B,this.z0+this.off[2]+this.nz*B);for(const m of this.g.values()){m.removeFromParent();m.geometry.dispose()}this.g.clear();this.dirty.clear();this.cols?.clear();this.on=false}
 // the rock in a cube, as its old mesh shows it: asked for once, kept for as long as someone shoots at it
 rock(key,x0,y0,z0){let s=this.s.get(key);if(s)return s;s=new Float32Array(M*M*M);const H=3,n=7,c=new Float32Array(n*n*n),ax=Math.floor((x0-Q-this.x0)/H)*H+this.x0,ay=Math.floor((y0-Q-this.y0)/H)*H+this.y0,az=Math.floor((z0-Q-this.z0)/H)*H+this.z0;
  if(this.grid3)for(let r=0;r<n;r++)for(let q=0;q<n;q++)for(let p=0;p<n;p++)c[(r*n+q)*n+p]=this.drawn(ax+p*H,ay+q*H,az+r*H);
  for(let r=0;r<M;r++)for(let q=0;q<M;q++)for(let p=0;p<M;p++){const x=x0+(p-1)*Q,y=y0+(q-1)*Q,z=z0+(r-1)*Q;let v;if(this.grid3){const u=(x-ax)/H,w=(y-ay)/H,t=(z-az)/H,i=Math.min(n-2,Math.floor(u+1e-6)),j=Math.min(n-2,Math.floor(w+1e-6)),k=Math.min(n-2,Math.floor(t+1e-6)),a=u-i,b=w-j,e=t-k,o=(k*n+j)*n+i,f=o=>(c[o]*(1-a)+c[o+1]*a)*(1-b)+(c[o+n]*(1-a)+c[o+n+1]*a)*b;v=f(o)*(1-e)+f(o+n*n)*e}else v=this.drawn(x,y,z);s[(r*M+q)*M+p]=v}
  if(this.s.size>400)this.s.delete(this.s.keys().next().value);this.s.set(key,s);return s}
 build(key){const i0=key%this.nx,j0=(key/this.nx|0)%this.ny,k0=key/(this.nx*this.ny)|0,X=this.x0+i0*B,Y=this.y0+j0*B,Z=this.z0+k0*B,K=new Float32Array(M*M*M),A=M,C=M*M,P=new Map();let gone=0,whole=0;
  for(let r=0;r<M;r++)for(let q=0;q<M;q++)for(let p=0;p<M;p++){const v=K[(r*M+q)*M+p]=this.dug(X+(p-1)*Q,Y+(q-1)*Q,Z+(r-1)*Q)-.24;if(v<=0)gone++;else whole++}
  const drop=()=>{const m=this.g.get(key);if(m){m.removeFromParent();m.geometry.dispose();this.g.delete(key)}};if(!gone||!whole){drop();return}
  const S=this.rock(key,X,Y,Z),F=new Float32Array(M*M*M);let any=0;for(let i=0;i<F.length;i++){F[i]=Math.min(K[i],S[i]+1.8);if(F[i]>0)any=1}if(!any){drop();return}
  const cr=[0,1,A,A+1,C,C+1,C+A,C+A+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let r=0;r<M-1;r++)for(let q=0;q<M-1;q++)for(let p=0;p<M-1;p++){const o=(r*M+q)*M+p;let n=0,deep=9;for(const c of cr){if(F[o+c]>0)n++;deep=Math.min(deep,S[o+c])}if(!n||n==8)continue;let x=0,y=0,z=0,w=0;for(const[a,e]of E){const u=F[o+cr[a]],v=F[o+cr[e]];if(u>0==v>0)continue;const t=u/(u-v);x+=(a&1)*(1-t)+(e&1)*t;y+=(a>>1&1)*(1-t)+(e>>1&1)*t;z+=(a>>2)*(1-t)+(e>>2)*t;w++}
    x=X+(p-1+x/w)*Q;y=Y+(q-1+y/w)*Q;z=Z+(r-1+z/w)*Q;if(deep>.9){const h=s=>{const v=Math.sin(s)*43758.5;return(v-Math.floor(v)-.5)*.62},a=(i0*8+p)*1.7,b=(j0*8+q)*1.3,c=(k0*8+r)*1.9;x+=h(a*12.9+b*7.1+c*4.7);y+=h(a*3.9+b*17.1+c*9.7);z+=h(a*8.3+b*5.3+c*13.1)}{const u=Math.max(0,Math.min(9.999,(x-X)/Q+1)),v=Math.max(0,Math.min(9.999,(y-Y)/Q+1)),t=Math.max(0,Math.min(9.999,(z-Z)/Q+1)),i=u|0,j=v|0,k=t|0,a=u-i,b=v-j,c=t-k,f=o=>(S[o]*(1-a)+S[o+1]*a)*(1-b)+(S[o+A]*(1-a)+S[o+A+1]*a)*b,e=(k*M+j)*M+i,V=[x,y,z];V.k=f(e)*(1-c)+f(e+C)*c;P.set(o,V)}}
  const buf=new Buf(1500),RK=[],put=(a,b,c,d,h,m)=>{for(const T3 of[[a,b,c],[a,c,d]]){const n=buf.n;buf.tri(...T3,h,m);if(buf.n>n)RK.push(T3[0].k,T3[1].k,T3[2].k)}};for(let r=1;r<9;r++)for(let q=1;q<9;q++)for(let p=1;p<9;p++){const o=(r*M+q)*M+p,s=F[o]>0;for(let ax=0;ax<3;ax++){const e=o+[1,A,C][ax];if(s==F[e]>0||K[s?e:o]>0)continue;const L=(ax==0?[o-A-C,o-C,o,o-A]:ax==1?[o-1-C,o-C,o,o-1]:[o-1-A,o-A,o,o-1]).map(i=>P.get(i));if(!L.every(Boolean))continue;
     // the face looks into the open
     const n=s?1:-1,[a,c,g]=L,ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=g[0]-a[0],vy=g[1]-a[1],vz=g[2]-a[2],N3=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],fl=N3[ax]*n<0,W=fl?[L[3],L[2],L[1],L[0]]:L,ny=N3[1]*(fl?-1:1)/(Math.hypot(...N3)||1),[h,m]=this.paint((W[0][0]+W[2][0])/2,(W[0][1]+W[2][1])/2,(W[0][2]+W[2][2])/2,ny);if(p+q+r&1)put(...W,h,m);else put(W[1],W[2],W[3],W[0],h,m)}}
  if(!buf.n){drop();return}const g=this.finish(buf);g.setAttribute('rk',new T.BufferAttribute(new Float32Array(RK),1));g.computeBoundingSphere();let m=this.g.get(key);if(m){m.geometry.dispose();m.geometry=g}else{m=new T.Mesh(g,this.mat);m.matrixAutoUpdate=false;m.name='cave';this.root.add(m);this.g.set(key,m)}}
 tick(e){if(!this.dirty.size)return;const t0=performance.now(),D=k=>Math.hypot(this.x0+(k%this.nx)*B+6-e.x,this.y0+((k/this.nx|0)%this.ny)*B+6-e.y,this.z0+(k/(this.nx*this.ny)|0)*B+6-e.z),L=[...this.dirty].map(k=>[D(k),k]).sort((a,b)=>a[0]-b[0]);for(const[,k]of L){this.dirty.delete(k);this.build(k);if(performance.now()-t0>(small?3:6))break}}
}
