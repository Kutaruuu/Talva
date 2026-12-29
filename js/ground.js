// The ground as a solid. Where something has hit it, a tile of 24 m is taken out of the height map and rebuilt as a block of 1.5 m cells:
// craters with overhangs, trenches, and tunnels right through a hill. Everywhere else it stays the cheap old surface.
import * as T from 'three';
import {G,N,C,O,V as HV,h0,sea,col,small,PG,TS,TO} from './core.js';
import {MINE} from './mine.js';
import {carve as clear3} from './field.js';
const Q=1.5,M=16,S=M+3,SS=S*S,CAP=small?1500:6000,WARM=small?330:640,R=Math.random;let S0=null,Mt=null,hook={},cnt=0;
const live=new Set(),wait=[];
export const setup=(S,mat,h)=>{S0=S;Mt=mat.clone();Mt.onBeforeCompile=mat.onBeforeCompile;Mt.customProgramCacheKey=()=>'ground';hook=h};
export const sample=()=>Mt;
export const stat=()=>[live.size,wait.length,BLK.size];
const at=(i,j)=>i<0||j<0||i>=PG||j>=PG?null:G.PT?.[j*PG+i];
class Tile{
 constructor(i,j){this.i=i;this.j=j;this.x=TO+i*TS;this.z=TO+j*TS;this.s=new Float32Array(SS);this.sl=new Float32Array(SS);this.top=new Float32Array(SS);this.sc=new Uint8Array(SS);this.un=new Uint8Array(SS);let a=1e9,b=-1e9;
  for(let q=0;q<S;q++)for(let p=0;p<S;p++){const h=h0(this.x+(p-1)*Q,this.z+(q-1)*Q),k=q*S+p;this.s[k]=this.top[k]=h;if(h<a)a=h;if(h>b)b=h}
  for(let q=0;q<S;q++)for(let p=0;p<S;p++){const k=q*S+p,x1=this.s[q*S+Math.min(S-1,p+1)]-this.s[q*S+Math.max(0,p-1)],z1=this.s[Math.min(S-1,q+1)*S+p]-this.s[Math.max(0,q-1)*S+p];this.sl[k]=1/Math.sqrt(1+(x1*x1+z1*z1)/(9*Q*Q)*2.25)}
  this.y0=Math.floor(a/Q)-3;this.L=Math.ceil(b/Q)+3-this.y0;this.d=new Int8Array(SS*this.L);this.fill(this.d,this.y0,0,this.L);this.mesh=null;this.dirty=true;this.t=0;this.hit=performance.now()}
 fill(d,y0,a,b){for(let k=a;k<b;k++){const y=(y0+k)*Q;for(let q=0;q<SS;q++)d[k*SS+q]=Math.max(-127,Math.min(127,(this.s[q]-y)*this.sl[q]*24))}}
 // more layers below, for something that digs deep
 deepen(y){const n=Math.floor(y/Q)-2;if(n>=this.y0)return;const add=this.y0-n,d=new Int8Array(SS*(this.L+add));this.fill(d,n,0,add);d.set(this.d,add*SS);this.d=d;this.y0=n;this.L+=add}
 val(x,y,z){const u=(x-this.x)/Q+1,v=(z-this.z)/Q+1,w=y/Q-this.y0;if(w<0)return 99;const k=Math.floor(w);if(k>=this.L-1)return-99;const i=Math.max(0,Math.min(S-2,Math.floor(u))),j=Math.max(0,Math.min(S-2,Math.floor(v))),a=u-i,b=v-j,c=w-k,o=(k*S+j)*S+i,d=this.d;const f=o=>(d[o]*(1-a)+d[o+1]*a)*(1-b)+(d[o+S]*(1-a)+d[o+S+1]*a)*b;return f(o)*(1-c)+f(o+SS)*c}
 hy(x,z){let u=(x-this.x)/Q+1,v=(z-this.z)/Q+1;const i=Math.max(0,Math.min(S-2,Math.floor(u))),j=Math.max(0,Math.min(S-2,Math.floor(v))),k=j*S+i,t=this.top;u-=i;v-=j;return(t[k]*(1-u)+t[k+1]*u)*(1-v)+(t[k+S]*(1-u)+t[k+S+1]*u)*v}
 tops(){for(let q=0;q<SS;q++){if(!this.un[q]){this.top[q]=this.s[q];continue}let k=this.L-1;while(k>=0&&this.d[k*SS+q]<=0)k--;if(k<0){this.top[q]=this.y0*Q;continue}const a=this.d[k*SS+q],b=k<this.L-1?this.d[(k+1)*SS+q]:-1,y=(this.y0+k+a/(a-b))*Q;this.top[q]=Math.min(this.s[q],y)}}
}
// ---- taking away. f: distance to the surface of the shape, negative inside
const noise=(x,y,z,k)=>Math.sin(x*k+y*k*.7+1.3)*Math.sin(z*k-y*k*.6+.7)+.5*Math.sin(x*k*2.3+z*k*1.7)*Math.sin(y*k*2.1-x*k*.9);
function low(x,z,s){if(G.pit&&Math.hypot(x-G.pit[0],z-G.pit[1])<G.pit[2]*1.02)return s-22;let l=.5;{const d=Math.hypot(x-MINE.x,z-MINE.z);if(d<470)l=Math.max(l,s-7-Math.max(0,d-400)*1.1);if(d<66)l=Math.max(l,s-Math.max(0,d-56)*.9)}{const q=sea(x,z);if(q<34)l=Math.max(l,s-Math.max(0,q-19)*1.1)}return l}
function cut(x0,y0,z0,x1,y1,z1,f,only=null){if(!S0||!only&&!room(x0,z0,x1,z1))return 0;let n=0;const big=!only&&x1-x0>44,make=true;const i0=Math.floor((x0-Q*2-TO)/TS),i1=Math.floor((x1+Q*2-TO)/TS),j0=Math.floor((z0-Q*2-TO)/TS),j1=Math.floor((z1+Q*2-TO)/TS);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||j<0||i>=PG||j>=PG||only&&(only[0]!=i||only[1]!=j))continue;if(big){const X=TO+i*TS+12-(x0+x1)/2,Z=TO+j*TS+12-(z0+z1)/2;if(Math.hypot(X,Z)<(x1-x0)/2+18){wait.push([Math.hypot(X,Z),()=>cut(x0,y0,z0,x1,y1,z1,f,[i,j])]);n+=60}continue}let t=at(i,j);const X0=TO+i*TS,Z0=TO+j*TS;if(!t){
   // is there any earth of this tile inside the shape at all
   let any=false;if(sea(X0+12,Z0+12)<1||Math.hypot(X0+12-MINE.x,Z0+12-MINE.z)<37)continue;for(let q=0;q<9&&!any;q++)for(let p=0;p<9&&!any;p++){const x=X0+p*3-.01,z=Z0+q*3-.01;if(x<x0-3||x>x1+3||z<z0-3||z>z1+3)continue;const h=h0(x,z);if(h>y0-.5&&(h>.9||G.pit&&Math.hypot(x-G.pit[0],z-G.pit[1])<G.pit[2]))any=true}if(!any||!make)continue;
   G.PT??=new Array(PG*PG).fill(null);t=new Tile(i,j);G.PT[j*PG+i]=t;live.add(t);t.fresh=true;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=at(i+a,j+b);if(q)q.dirty=true}}
  const a0=Math.max(0,Math.floor((x0-X0)/Q)),a1=Math.min(S-1,Math.ceil((x1-X0)/Q)+2),b0=Math.max(0,Math.floor((z0-Z0)/Q)),b1=Math.min(S-1,Math.ceil((z1-Z0)/Q)+2);let lo=1e9;for(let q=b0;q<=b1;q++)for(let p=a0;p<=a1;p++)lo=Math.min(lo,low(X0+(p-1)*Q,Z0+(q-1)*Q,t.s[q*S+p]));lo=Math.max(lo,y0);if(lo<1e8)t.deepen(lo);let ch=0;
  const k0=Math.max(0,Math.floor(y0/Q)-t.y0-1),k1=Math.min(t.L-1,Math.ceil(y1/Q)-t.y0+1);for(let q=b0;q<=b1;q++)for(let p=a0;p<=a1;p++){const c=q*S+p,x=X0+(p-1)*Q,z=Z0+(q-1)*Q,l=low(x,z,t.s[c]);for(let k=k0;k<=k1;k++){const o=k*SS+c,v=t.d[o];if(v<=-127)continue;const y=(t.y0+k)*Q,e=Math.max(f(x,y,z),l-y)*24;if(e<v){if(v>0&&e<=0&&p>0&&q>0&&p<S-2&&q<S-2)n++;t.d[o]=Math.max(-127,e);t.un[c]=1;ch=1}}}
  if(ch){t.dirty=true;t.tops();t.hit=performance.now()}else if(t.fresh)t.fresh=true}
 return n}
// only when a very great deal has been dug up: a whole crater far out of sight is filled in, never a part of one. If there is none, no more is dug
const room=(x0,z0,x1,z1)=>{const n=Math.ceil((x1-x0)/TS+1)*Math.ceil((z1-z0)/TS+1);while(live.size+wait.length+n>CAP)if(!evict())return false;return true};
function evict(){const e=hook.eye?.();if(!e)return false;const D=t=>Math.hypot(t.x+12-e.x,t.z+12-e.z);let far=null,bd=700;for(const t of live){const d=D(t);if(d>bd){bd=d;far=t}}if(!far)return false;const L=new Set([far]),Q2=[far];while(Q2.length){const t=Q2.pop();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=at(t.i+a,t.j+b);if(q&&!L.has(q)){if(D(q)<550)return false;L.add(q);Q2.push(q)}}}for(const t of L)drop(t);return true}
// ---- what is drawn. Near you every tile has its own mesh of facets; left alone for a while, five by five of them are drawn in one go; far away
// a block is only its surface at half the detail. A hit, or coming closer, takes a block apart again, and the old picture stays until the new one is whole
const BLK=new Map(),NONE=new T.BufferGeometry(),bk=t=>Math.floor(t.i/5)*4096+Math.floor(t.j/5);
function split(t){const k=bk(t),b=BLK.get(k);if(!b||b.open)return;if(!b.cold){BLK.delete(k);S0.remove(b.m);b.m.geometry.dispose();for(const q of b.L)if(q.mesh&&live.has(q))S0.add(q.mesh);return}
 b.open=1;b.left=new Set(b.L.filter(q=>live.has(q)));for(const q of b.left){q.dirty=true;q.t=0}if(!b.left.size)done(k,b)}
const done=(k,b)=>{BLK.delete(k);S0.remove(b.m);b.m.geometry.dispose();for(const q of b.L)if(q.mesh&&live.has(q))q.mesh.visible=true};
const mesh=(p,u,r,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('normal',new T.BufferAttribute(r,3,true));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();const m=new T.Mesh(g,Mt);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;S0.add(m);return m};
function merged(L){let nv=0,ni=0;for(const t of L){nv+=t.mesh.geometry.attributes.position.count;ni+=t.mesh.geometry.index.count}const p=new Float32Array(nv*3),u=new Float32Array(nv*2),r=new Int8Array(nv*3),ix=nv<65535?new Uint16Array(ni):new Uint32Array(ni);let a=0,b=0;for(const t of L){const g=t.mesh.geometry,A=g.attributes,I=g.index.array;p.set(A.position.array,a*3);u.set(A.uv.array,a*2);r.set(A.normal.array,a*3);for(let i=0;i<I.length;i++)ix[b+i]=I[i]+a;a+=A.position.count;b+=I.length;S0.remove(t.mesh);g.dispose()}return mesh(p,u,r,ix)}
function coarse(L){const p=[],u=[],r=[],ix=[];for(const t of L){{let m=-1e9;for(let q=0;q<SS;q++)m=Math.max(m,t.top[q]);const l=Math.ceil(m/Q)+4-t.y0;if(l<t.L-1){t.d=t.d.slice(0,SS*l);t.L=l}}const a=p.length/3,put=(x,y,z,d)=>{p.push(x,y,z);u.push((x-O)/(C*N),1-(z-O)/(C*N));r.push(d,127,0)};for(let j=0;j<9;j++)for(let i=0;i<9;i++){const q=(1+j*2)*S+1+i*2,dp=(t.s[q]-t.top[q])*t.sl[q];put(t.x+i*3,t.top[q],t.z+j*3,dp>.42?Math.min(1,.36+dp/16)*127:0)}for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=a+j*9+i;ix.push(q,q+9,q+1,q+1,q+9,q+10)}
  // skirts, so that nothing shows between this and finer ground
  for(const[f,h]of[[e=>e,[-1,0]],[e=>72+e,[1,0]],[e=>e*9,[0,-1]],[e=>e*9+8,[0,1]]]){const b=p.length/3;for(let e=0;e<9;e++){const q=(a+f(e))*3;put(p[q],p[q+1]-9,p[q+2],r[q])}for(let e=0;e<8;e++){const m=a+f(e),n=a+f(e+1),s=b+e;ix.push(m,n,s,n,s+1,s,m,s,n,n,s,s+1)}}
  S0.remove(t.mesh);t.mesh.geometry.dispose();t.mesh.geometry=NONE}return mesh(new Float32Array(p),new Float32Array(u),new Int8Array(r),p.length/3<65535?new Uint16Array(ix):new Uint32Array(ix))}
let jt=0;function join(d){if((jt-=d)>0)return;jt=.12;const e=hook.eye?.(),n=performance.now(),C2=new Map();if(!e)return;const far=k=>Math.hypot(TO+(Math.floor(k/4096)*5+2.5)*TS-e.x,TO+(k%4096*5+2.5)*TS-e.z);
 for(const[k,b]of BLK)if(b.cold&&!b.open&&far(k)<WARM){split(b.L[0]);return}
 for(const t of live){const k=bk(t),b=BLK.get(k);if(b)continue;let q=C2.get(k);if(!q)C2.set(k,q=[]);q.push(t)}
 for(const[k,b]of BLK)if(!b.cold&&!b.open&&far(k)>WARM*1.2){S0.remove(b.m);b.m.geometry.dispose();BLK.set(k,{m:coarse(b.L),L:b.L,cold:1});return}
 for(const[k,L]of C2){const D=far(k),c=D>WARM*1.2;if(L.length<(c?1:3)||L.some(t=>t.dirty||!t.mesh||n-t.hit<(c?1500:5000)))continue;BLK.set(k,{m:c?coarse(L):merged(L),L,cold:c?1:0});return}}
function drop(t){split(t);live.delete(t);{const k=bk(t),b=BLK.get(k);if(b?.open){b.left.delete(t);if(!b.left.size)done(k,b)}}G.PT[t.j*PG+t.i]=null;if(t.mesh){S0.remove(t.mesh);t.mesh.geometry.dispose()}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(t.i+a,t.j+b);if(q)q.dirty=true}hook.cut?.(t.i,t.j)}
export function clear(x,z,r){if(x===undefined)wait.length=0;for(const t of[...live])if(x===undefined||Math.hypot(t.x+12-x,t.z+12-z)<r)drop(t);if(!live.size)G.PT=null}
const soil=(x,z)=>{const c=col(x,z);return[(c[0]*.5+46)<<16|(c[1]*.46+34)<<8|(c[2]*.42+24),0x4a382a,0x6a5a48,0x3a2e24][R()*4|0]};
// what flies out of the hole: clods, dust, and sparks of stone
function spray(x,y,z,n,r,u){const g=hook.gore;if(!g||n<1)return;const e=hook.eye?.(),D=e?Math.hypot(x-e.x,z-e.z):0;if(D>520)return;const m=Math.min(small?10:46,3+n*.35);for(let i=0;i<m;i++){const a=R()*6.283,b=R(),v=5+r*1.7*R()+R()*6,s=(.22+R()*R()*.9)*Math.min(1.9,.45+r*.1);g.part(R()<.7?'rock':'slab',x+Math.cos(a)*b*r*.7,y+.4+R()*r*.3,z+Math.sin(a)*b*r*.7,Math.cos(a)*v*b+(u?u[0]*v*1.3:0),v*(.7+R()*.9)+(u?u[1]*v:0),Math.sin(a)*v*b+(u?u[2]*v*1.3:0),soil(x,z),s,0,1)}
 for(let i=0;i<Math.min(small?8:40,6+n*.5);i++){const a=R()*6.283,v=r*(1+R()*2.4)+4;g.part('bit',x+(R()-.5)*r,y+.5,z+(R()-.5)*r,Math.cos(a)*v*.7+(u?u[0]*9:0),v*(.6+R()*.9),Math.sin(a)*v*.7+(u?u[2]*9:0),soil(x,z),.5+R()*1.3,0,1)}
 g.puff(x,y+r*.25,z,0x8a7862,Math.min(13,.8+r*.5),1+Math.min(4,r*.3)|0,1.3,1,1.4+r*.05);if(r>5)for(let i=0;i<(small?6:14);i++){const a=i/(small?6:14)*6.283;g.puff(x+Math.cos(a)*r,y+.8,z+Math.sin(a)*r,0x9a8a72,r*.34,1,1,.5,1.6)}}
const tidy=(x,y,z,r)=>{hook.gore?.wipe?.(x,y,z,r*1.15);hook.tuft?.(x,z,r)};
// a ragged ball
export function blast(x,y,z,r,o={}){if(r<.5)return 0;const e=hook.eye?.();if(e&&Math.hypot(x-e.x,z-e.z)>(o.far||760))return 0;const h=hyT(x,z);if(y-r>h+.5&&h>-1e8){let near=false;for(let i=0;i<6&&!near;i++)near=y-r*.6<hyT(x+Math.cos(i)*r*.7,z+Math.sin(i)*r*.7);if(!near)return 0}
 const k=1.9/(r*.5+1),a=.16*r,f=(X,Y,Z)=>Math.hypot(X-x,Y-y,Z-z)-r+a*noise(X,Y,Z,k),n=cut(x-r*1.25,y-r*1.25,z-r*1.25,x+r*1.25,y+r*1.25,z+r*1.25,f);if(n||r<2){scorch(x,z,r*1.9,y);tidy(x,y,z,r);
  // plants and small things rooted in it go too
  if(n)clear3(x-r,y-r,z-r,x+r,y+r,z+r,(X,Y,Z)=>Math.max(Math.hypot(X-x,Y-y,Z-z)-r*.97,h0(X,Z)-1.2-Y))}
 if(!o.quiet)spray(x,Math.min(h,y+r*.5),z,Math.max(n,r<2?2:0),r,o.u);return n}
// a dish: r wide and dp deep
export function bowl(x,z,r,dp){const h=hyT(x,z),R1=(r*r+dp*dp)/(2*dp);return R1>r*1.02?dish(x,h-dp+R1,z,R1,h,r):blast(x,h,z,r)}
function dish(x,y,z,R1,h,r){const e=hook.eye?.();if(e&&Math.hypot(x-e.x,z-e.z)>760)return 0;const k=1.9/(r*.4+1),a=Math.min(1.1,r*.08),n=cut(x-r*1.2,y-R1-1,z-r*1.2,x+r*1.2,h+r+4,z+r*1.2,(X,Y,Z)=>Math.hypot(X-x,Y-y,Z-z)-R1+a*noise(X,Y,Z,k));scorch(x,z,r*1.5,h);tidy(x,h,z,r);if(n)clear3(x-r,h-3,z-r,x+r,h+3,z+r,(X,Y,Z)=>Math.hypot(X-x,Z-z)-r*.95);spray(x,h,z,n,r*.7);return n}
// a round shaft from a to b
export function tunnel(a,b,r,o={}){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l),pad=r*1.4;let n=0;for(let s=0;s<l;s+=20){const p=a.map((v,i)=>v+u[i]*s),q=a.map((v,i)=>v+u[i]*Math.min(l,s+20));n+=cut(Math.min(p[0],q[0])-pad,Math.min(p[1],q[1])-pad,Math.min(p[2],q[2])-pad,Math.max(p[0],q[0])+pad,Math.max(p[1],q[1])+pad,Math.max(p[2],q[2])+pad,(X,Y,Z)=>{const t=Math.max(0,Math.min(l,(X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2]));return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)-r+.17*r*noise(X,Y,Z,1.1/(r*.4+1))*(Y<a[1]+u[1]*t-r*.35?.15:1)})}
 for(const p of[a,b]){const g=hyT(p[0],p[2]);if(Math.abs(g-p[1])<r*3+4){scorch(p[0],p[2],r*2.4,p[1]);tidy(p[0],p[1],p[2],r)}}if(n&&!o.quiet)spray(a[0],a[1],a[2],n*.5,r*1.6,u.map(v=>-v*.8));return n}
const hyT=(x,z)=>{const t=at(Math.floor((x-TO)/TS),Math.floor((z-TO)/TS));return t?t.hy(x,z):h0(x,z)};
// soot on what is left of the surface
function scorch(x,z,r,y){for(let j=Math.floor((z-r-TO)/TS);j<=Math.floor((z+r-TO)/TS);j++)for(let i=Math.floor((x-r-TO)/TS);i<=Math.floor((x+r-TO)/TS);i++){const t=at(i,j);if(!t)continue;let c=0;for(let q=0;q<S;q++)for(let p=0;p<S;p++){const X=t.x+(p-1)*Q,Z=t.z+(q-1)*Q,d=Math.hypot(X-x,Z-z)/r;if(d>1)continue;const v=255*Math.min(1,(1-d)*1.9)*(.7+.3*Math.sin(X*2.1+Z*1.3)),k=q*S+p;if(v>t.sc[k]){t.sc[k]=v;c=1}}if(c)t.dirty=true}}G.scorch=(x,z,r)=>{if(!at(Math.floor((x-TO)/TS),Math.floor((z-TO)/TS)))return false;scorch(x,z,r*1.2);return true};
// how far a beam of light gets: through at most `deep` metres of earth. Answers with the end and with every stretch of earth on the way
export function pierce(o,u,max,deep){const L=[];let inT=-1,left=deep,t=1;for(;t<max;){const x=o[0]+u[0]*t,y=o[1]+u[1]*t,z=o[2]+u[2]*t,h=hyT(x,z);let s=.9;if(y>h+12)s=Math.min(14,(y-h)*.35);const e=y<h&&earth3(x,y,z);if(e){if(inT<0)inT=t;left-=s;if(left<=0)break}else if(inT>=0){L.push([inT,t]);inT=-1}t+=s}if(inT>=0)L.push([inT,Math.min(t,max)]);return[Math.min(t,max),L]}
const earth3=(x,y,z)=>{const t=at(Math.floor((x-TO)/TS),Math.floor((z-TO)/TS));return t?t.val(x,y,z)>0:y<h0(x,z)};
// ---- the skin over the cells (surface nets), a tile at a time
const vi=new Int32Array(18*18*400),PX=new Float32Array(3*60000),NR=new Int8Array(3*60000),UV=new Float32Array(2*60000);let IX=new Uint32Array(6*70000);
function build(t){split(t);const d=t.d,L=t.L,W=18;if(W*W*L>vi.length){t.dirty=false;return}vi.fill(-1,0,W*W*L);let n=0,m=0;
 // soot fades out before it reaches ground that is still the plain old surface, or it would end in a straight line
 const nb=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]].map(q=>!at(t.i+q[0],t.j+q[1])),fd=(x,z)=>{const a=(x-t.x)/14,b=(t.x+TS-x)/14,c=(z-t.z)/14,e=(t.z+TS-z)/14;let f=1;if(nb[0])f=Math.min(f,a);if(nb[1])f=Math.min(f,b);if(nb[2])f=Math.min(f,c);if(nb[3])f=Math.min(f,e);if(nb[4])f=Math.min(f,Math.max(a,c));if(nb[5])f=Math.min(f,Math.max(b,c));if(nb[6])f=Math.min(f,Math.max(a,e));if(nb[7])f=Math.min(f,Math.max(b,e));f=Math.max(0,f);return f*f*(3-2*f)};
 const px=(i)=>t.x+(i-1)*Q,pz=(j)=>t.z+(j-1)*Q;
 for(let k=0;k<L-1;k++)for(let j=0;j<W;j++)for(let i=0;i<W;i++){const o=(k*S+j)*S+i,a=d[o],b=d[o+1],c=d[o+S],e=d[o+S+1],f=d[o+SS],g=d[o+SS+1],h=d[o+SS+S],q=d[o+SS+S+1],s=(a>0)+(b>0)+(c>0)+(e>0)+(f>0)+(g>0)+(h>0)+(q>0);if(!s||s==8||n>59000)continue;let X=0,Y=0,Z=0,w=0;const E=(p,r,x0,y0,z0,x1,y1,z1)=>{if((p>0)==(r>0))return;const u=p/(p-r);X+=x0+(x1-x0)*u;Y+=y0+(y1-y0)*u;Z+=z0+(z1-z0)*u;w++};
   E(a,b,0,0,0,1,0,0);E(c,e,0,0,1,1,0,1);E(f,g,0,1,0,1,1,0);E(h,q,0,1,1,1,1,1);E(a,c,0,0,0,0,0,1);E(b,e,1,0,0,1,0,1);E(f,h,0,1,0,0,1,1);E(g,q,1,1,0,1,1,1);E(a,f,0,0,0,0,1,0);E(b,g,1,0,0,1,1,0);E(c,h,0,0,1,0,1,1);E(e,q,1,0,1,1,1,1);
   let x=px(i)+X/w*Q,y=(t.y0+k+Y/w)*Q,z=pz(j)+Z/w*Q;const u=X/w,v=Z/w,c0=j*S+i,sf=(t.s[c0]*(1-u)+t.s[c0+1]*u)*(1-v)+(t.s[c0+S]*(1-u)+t.s[c0+S+1]*u)*v,un=t.un[c0]|t.un[c0+1]|t.un[c0+S]|t.un[c0+S+1],dp=(sf-y)*t.sl[c0];let dg;
   if(!un||dp<.42){y=Math.max(y,un?y:sf-.02);if(!un)y=sf;dg=Math.min(.21,((t.sc[c0]*(1-u)+t.sc[c0+1]*u)*(1-v)+(t.sc[c0+S]*(1-u)+t.sc[c0+S+1]*u)*v)/255*.21*fd(x,z))}else{const r1=Math.sin(x*12.9+y*7.1+z*4.7)*43.7,r2=Math.sin(x*3.9+y*17.1+z*9.7)*33.7,r3=Math.sin(x*8.3+y*5.3+z*13.1)*51.3,q9=.42;x+=(r1-Math.floor(r1)-.5)*q9;y+=(r2-Math.floor(r2)-.5)*q9;z+=(r3-Math.floor(r3)-.5)*q9;dg=.36+Math.min(.64,dp/16)}
   PX[n*3]=x;PX[n*3+1]=y;PX[n*3+2]=z;NR[n*3]=dg*127;NR[n*3+1]=127;NR[n*3+2]=0;UV[n*2]=(x-O)/(C*N);UV[n*2+1]=1-(z-O)/(C*N);vi[(k*W+j)*W+i]=n++}
 const quad=(a,b,c,e,fl)=>{if(a<0||b<0||c<0||e<0||m>IX.length-7)return;if(fl){IX[m++]=a;IX[m++]=c;IX[m++]=b;IX[m++]=a;IX[m++]=e;IX[m++]=c}else{IX[m++]=a;IX[m++]=b;IX[m++]=c;IX[m++]=a;IX[m++]=c;IX[m++]=e}},id=(i,j,k)=>vi[(k*W+j)*W+i];
 for(let k=1;k<L-1;k++)for(let j=1;j<=M+1;j++)for(let i=1;i<=M+1;i++){const o=(k*S+j)*S+i,a=d[o]>0;if(i<=M){const b=d[o+1]>0;if(a!=b)quad(id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k),a)}if(j<=M){const b=d[o+S]>0;if(a!=b)quad(id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1),a)}{const b=d[o+SS]>0;if(a!=b)quad(id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k),a)}}
 // a hem down the sides that meet the plain surface, so no light shows through where the two differ
 const hem=(ax,az,bx,bz)=>{for(let e=0;e<8;e++){const u=e/8,v=(e+1)/8,x0=t.x+(ax+(bx-ax)*u)*TS,z0=t.z+(az+(bz-az)*u)*TS,x1=t.x+(ax+(bx-ax)*v)*TS,z1=t.z+(az+(bz-az)*v)*TS;const dp=x=>Math.max(7,x-t.y0*Q);for(const[x,z,l]of[[x0,z0,0],[x1,z1,0],[x1,z1,dp(hyT(x1,z1))],[x0,z0,dp(hyT(x0,z0))]]){PX[n*3]=x;PX[n*3+1]=hyT(x,z)-l-.04;PX[n*3+2]=z;NR[n*3]=0;NR[n*3+1]=127;NR[n*3+2]=0;UV[n*2]=(x-O)/(C*N);UV[n*2+1]=1-(z-O)/(C*N);n++}const a=n-4;for(const p of[a,a+1,a+2,a,a+2,a+3,a,a+2,a+1,a,a+3,a+2])IX[m++]=p}};
 if(!at(t.i-1,t.j))hem(0,0,0,1);if(!at(t.i+1,t.j))hem(1,0,1,1);if(!at(t.i,t.j-1))hem(0,0,1,0);if(!at(t.i,t.j+1))hem(0,1,1,1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(PX.slice(0,n*3),3));g.setAttribute('uv',new T.BufferAttribute(UV.slice(0,n*2),2));g.setAttribute('normal',new T.BufferAttribute(NR.slice(0,n*3),3,true));g.setIndex(new T.BufferAttribute(n<65535?new Uint16Array(IX.subarray(0,m)):IX.slice(0,m),1));g.computeBoundingSphere();
 if(t.mesh){if(t.mesh.geometry!=NONE)t.mesh.geometry.dispose();t.mesh.geometry=g}else{t.mesh=new T.Mesh(g,Mt);t.mesh.castShadow=t.mesh.receiveShadow=true;t.mesh.matrixAutoUpdate=false;S0.add(t.mesh);hook.cut?.(t.i,t.j)}t.dirty=false;t.tris=m/3;{const k=bk(t),b=BLK.get(k);if(b?.open&&b.left.has(t)){t.mesh.visible=false;if(t.mesh.parent!=S0)S0.add(t.mesh);b.left.delete(t);if(!b.left.size)done(k,b)}else if(t.mesh.parent!=S0)S0.add(t.mesh)}}
export function tick(d){if(wait.length){const t0=performance.now();wait.sort((a,b)=>b[0]-a[0]);while(wait.length&&performance.now()-t0<G.room(small?4:G.load?3:6))wait.pop()[1]();G.left-=performance.now()-t0}if(!live.size)return;join(d);const e=hook.eye?.(),L=[];for(const t of live){t.t-=d;if(t.dirty&&(t.t<=0||!t.mesh))L.push([Math.hypot(t.x+12-e.x,t.z+12-e.z)-(t.mesh?0:400),t])}L.sort((a,b)=>a[0]-b[0]);const T1=performance.now(),B1=G.room(small?3:G.load>1?2:G.load?3:5);for(const[,t]of L){build(t);t.t=G.load>1?.2:G.load?.1:.05;if(performance.now()-T1>B1)break}G.left-=performance.now()-T1}
