// Knocking the world down, and putting it back. Triangles of the merged buildings are folded away, hitboxes go with them,
// houses and trees are swapped for heaps. Nothing here runs until something is actually hit.
import * as T from 'three';
import {G,N,C,O as O0,V as HV,hy,statics,fell,unfell,Buf,into,soft,box,blob,tube,solid,rng,lamps} from './core.js';
import {swaps,glows,RGEO,mastsM,terrain} from './world.js';
import {rooms} from './rooms.js';
import {mat} from './core.js';
const CELL=14,O=new T.Object3D(),CC=new T.Color(),nz=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
let S0,signs=[],saved=new Map(),inst=new Map(),glow=[],hidden=[],Hs=null,heap=null,heapN=0,ruinM=[],log=[],dirty=false,lampsOff=[];
export const count=()=>log.length;
export function setup(S,extra){S0=S;for(const m of extra){if(m.geometry.index){const g=m.geometry.toNonIndexed();m.geometry.dispose();m.geometry=g}m.frustumCulled=false;signs.push({m,x:-500,z:-300,R:9000})}}
// a grid over one mesh: which triangles have their middle in which square
function index(m){if(m.userData.ix)return m.userData.ix;const p=m.geometry.attributes.position.array,n=p.length/9|0,map=new Map(),key=new Int32Array(n);for(let i=0;i<n;i++){const o=i*9,k=Math.floor((p[o]+p[o+3]+p[o+6])/3/CELL)*4096+Math.floor((p[o+2]+p[o+5]+p[o+8])/3/CELL);key[i]=k;map.set(k,(map.get(k)||0)+1)}for(const[k,c]of map)map.set(k,{a:new Int32Array(c),n:0});for(let i=0;i<n;i++){const q=map.get(key[i]);q.a[q.n++]=i}return m.userData.ix=map}
// fold away every triangle for which f(x,y,z of its middle) says so
function cut(m,x,z,R,f){const at=m.geometry.attributes.position,p=at.array,ix=index(m);let sv=saved.get(m),lo=-1,hi=-1,any=false;const flush=()=>{if(lo>=0)at.addUpdateRange(lo,hi-lo)};
 for(let i=Math.floor((x-R)/CELL);i<=Math.floor((x+R)/CELL);i++)for(let j=Math.floor((z-R)/CELL);j<=Math.floor((z+R)/CELL);j++){const q=ix.get(i*4096+j);if(!q)continue;for(let e=0;e<q.n;e++){const o=q.a[e]*9;if(p[o]==p[o+3]&&p[o+2]==p[o+5]&&p[o+1]==p[o+4])continue;const cx=(p[o]+p[o+3]+p[o+6])/3,cy=(p[o+1]+p[o+4]+p[o+7])/3,cz=(p[o+2]+p[o+5]+p[o+8])/3;if(!f(cx,cy,cz))continue;if(!sv)saved.set(m,sv=p.slice());p[o+3]=p[o+6]=p[o];p[o+4]=p[o+7]=p[o+1];p[o+5]=p[o+8]=p[o+2];any=true;if(lo>=0&&o-hi<6000&&o>=lo)hi=Math.max(hi,o+9);else{flush();lo=o;hi=o+9}}}
 if(any){flush();at.needsUpdate=true}return any}
function insts(x,z,R,f){for(const s of swaps){if(Math.hypot(s[2]-x,s[3]-z)>R+360)continue;const m=s[0],a=m.instanceMatrix.array,n=m.count;let hit=false;for(let i=0;i<n;i++){const X=a[i*16+12],Z=a[i*16+14];if(a[i*16]==0&&a[i*16+5]==0||Math.abs(X-x)>R||Math.abs(Z-z)>R||Math.hypot(X-x,Z-z)>R)continue;const v=f(X,a[i*16+13],Z,s[4]===9.5,i,m);if(!v)continue;if(!inst.has(m))inst.set(m,a.slice());for(let k=0;k<11;k++)a[i*16+k]=0;hit=true}if(hit)m.instanceMatrix.needsUpdate=true}}
function pile(x,y,z,s){if(!heap){heap=new T.InstancedMesh(into(new Buf(700),()=>soft(()=>{const r=rng(5);for(let i=0;i<17;i++){const a=i*2.4,q=Math.sqrt(i)*.95;box([0x8d877b,0x75716a,0x9d978a,0x5a4a3c][i%4],Math.cos(a)*q,-.3,Math.sin(a)*q,1+r()*1.3,.6+r()*1.1*(1.4-q/4.5),.8+r(),r()*3,i%4==3?2:0)}for(let i=0;i<5;i++)tube(0x3c2c20,[[Math.cos(i*1.3)*2.6,.1,Math.sin(i*1.3)*2.6],[Math.cos(i*1.3+.5)*.6,1.5+i*.25,Math.sin(i*1.3+.5)*.6]],.14,.1,4,2)})).geo(),mat(),420);heap.count=0;heap.frustumCulled=false;heap.castShadow=heap.receiveShadow=true;heap.setColorAt(0,CC.set(0xffffff));S0.add(heap)}const i=heapN++%420;O.position.set(x,y,z);O.rotation.set(0,nz(x,z)*6,0);O.scale.setScalar(s);O.updateMatrix();heap.setMatrixAt(i,O.matrix);heap.count=Math.min(420,heapN);heap.instanceMatrix.needsUpdate=true}
const roomMeshes=(x,z,R)=>{const L=[];for(const o of rooms){if(Math.hypot(o.x-x,o.z-z)>R+o.r)continue;if(o.sh)L.push(o.sh);for(const m of o.m||[])if(m)L.push(m)}return L};
function doCut(q,only){const f=q.f;if(only){cut(only,q.x,q.z,q.R,f);return}for(const s of statics.concat(signs))if(Math.hypot(s.x-q.x,s.z-q.z)<q.R+s.R)cut(s.m,q.x,q.z,q.R,f);for(const m of roomMeshes(q.x,q.z,q.R))cut(m,q.x,q.z,q.R,f)}
function lights(x,z,R){for(const at of glows){const a=at.array;let h=false;for(let i=0;i<a.length;i+=3)if(Math.abs(a[i]-x)<R&&Math.abs(a[i+2]-z)<R&&Math.hypot(a[i]-x,a[i+2]-z)<R&&a[i+1]>-5000){glow.push([at,i+1,a[i+1]]);a[i+1]=-9999;h=true}if(h)at.needsUpdate=true}for(let i=lamps.length;i--;){const l=lamps[i];if(Math.abs(l[0]-x)<R&&Math.hypot(l[0]-x,l[2]-z)<R){lampsOff.push(l);lamps.splice(i,1)}}}
// a hit: everything within R of a point, from y0 up to y1, goes. Returns how much stood there
export function smash(x,z,R,y0,y1,opt={}){const gy=hy(x,z),q={x,z,R,f:(X,Y,Z)=>{if(Y<y0||Y>y1)return false;const d=Math.hypot(X-x,Z-z);if(opt.ball&&Math.hypot(d,Y-opt.ball)>R)return false;const n=nz(Math.floor(X/2.6),Math.floor(Z/2.6)+Math.floor(Y/3));if(d>R*(.72+.28*n))return false;return opt.ball||Y>gy+.9+n*1.6}};log.push(q);doCut(q);let h=0;
 insts(x,z,R,(X,Y,Z,house)=>{if(Y>y1+4||Y<y0-9)return 0;if(house){h++;pile(X,hy(X,Z),Z,1.15)}return 1});
 fell(x,z,R,o=>{const d=Math.hypot(o.x-x,o.z-z);if(d>R*.95||o.y0>y1||o.y1+o.k<y0)return null;if(opt.ball&&(o.y1-o.y0>7||Math.max(o.w||o.r,o.d||o.r)>4))return null;h++;return o.y0<y0-2&&y0>gy+4?y0:0});if(!opt.ball)lights(x,z,R*.9);return h}
// the bomb: a bowl where the middle was, broken stumps round it, burnt ground
const R0=150,R1=430;
export const nuked=()=>!!Hs;
export function nuke(x,z){if(Hs)return;const i0=Math.floor((x-R0*1.4-O0)/C),i1=Math.ceil((x+R0*1.4-O0)/C),j0=Math.floor((z-R0*1.4-O0)/C),j1=Math.ceil((z+R0*1.4-O0)/C),w=i1-i0+1;Hs={i0,i1,j0,j1,a:[]};
 const g0=(X,Z)=>hy(X,Z),lim=(X,Z,g)=>{const d=Math.hypot(X-x,Z-z);if(d<R0*1.1)return-99;const t=Math.min(1,(d-R0*1.1)/(R1-R0*1.1)),k=nz(Math.floor(X/11),Math.floor(Z/11)),b=nz(Math.floor(X/47)+9,Math.floor(Z/47));return g+1+(3+70*t**1.5)*(.15+1.25*k*(.35+.65*b))+Math.max(0,t-.86)*900};
 const hc=new Map(),gh=(X,Z)=>{const k=Math.floor(X/6)*8192+Math.floor(Z/6);let v=hc.get(k);if(v===undefined)hc.set(k,v=g0(X,Z));return v},q={x,z,R:R1,nuke:1,f:(X,Y,Z)=>{const d=Math.hypot(X-x,Z-z);return d<R1&&Y>lim(X,Z,gh(X,Z))}};
 for(let j=j0-40;j<=j1+40;j+=2)for(let i=i0-40;i<=i1+40;i+=2)gh(O0+(i+.5)*C,O0+(j+.5)*C);
 log.push(q);doCut(q);
 const RU=RGEO.map(()=>[]);insts(x,z,R1,(X,Y,Z,house)=>{const d=Math.hypot(X-x,Z-z);if(house&&d>R0*1.12){if(d>R1*.9&&nz(X,Z)>.6)return 0;RU[Math.floor(nz(X*1.7,Z)*RGEO.length)].push([X,Z]);return 1}return house||d<R0*1.12||nz(X,Z)<.75?1:0});
 RU.forEach((L,t)=>{if(!L.length)return;const m=new T.InstancedMesh(RGEO[t],mat(),L.length);L.forEach(([X,Z],i)=>{O.position.set(X,hy(X,Z),Z);O.rotation.set(0,nz(X,Z)*6.28,0);O.scale.set(1,.8+nz(Z,X)*.5,1);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,CC.setScalar(.7+nz(X,Z)*.4))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S0.add(m);ruinM.push(m)});
 fell(x,z,R1,o=>{if(Math.hypot(o.x-x,o.z-z)>R1)return null;const l=lim(o.x,o.z,gh(o.x,o.z));return o.y0>l-.5?0:l});lights(x,z,R1);
 for(const[m,X,Z]of mastsM)if(Math.hypot(X-x,Z-z)<R1&&m.visible){m.visible=false;hidden.push(m)}
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;Hs.a.push(G.H[k]);const X=O0+(i+.5)*C,Z=O0+(j+.5)*C,d=Math.hypot(X-x,Z-z),h=(G.H[k]/65535*1.6-.2)*HV;let y=h;if(d<R0){const b=(1-(d/R0)**2);y=h-Math.min(46,h-3)*Math.pow(b,.75)+(nz(i,j)-.5)*2.2}else if(d<R0*1.36){const t=(d-R0)/(R0*.36);y=h+7*Math.sin(Math.PI*Math.min(1,t*1.15+.12))*Math.max(0,1-t)+(nz(i,j)-.5)*1.2*(1-t)}G.H[k]=Math.max(0,Math.min(65535,Math.round((y/HV+.2)/1.6*65535)))}
 terrain.redo([[i0,j0,i1,j1]]);G.U.burn.value.set(x,z,560,1);if(heap){heapN=0;heap.count=0}}
// rooms are built while you walk up to them; damage done earlier has to reach them too
export const made=m=>{for(const q of log)cut(m,q.x,q.z,q.R,q.f)};
export function restore(){if(!log.length&&!Hs)return;for(const[m,a]of saved){const at=m.geometry.attributes.position;at.array.set(a);at.clearUpdateRanges();at.needsUpdate=true}saved.clear();for(const[m,a]of inst){m.instanceMatrix.array.set(a);m.instanceMatrix.needsUpdate=true}inst.clear();unfell();for(const[at,i,y]of glow){at.array[i]=y;at.needsUpdate=true}glow=[];lamps.push(...lampsOff);lampsOff=[];for(const m of hidden)m.visible=true;hidden=[];for(const m of ruinM){S0.remove(m);m.dispose()}ruinM=[];if(heap){heap.count=0;heapN=0}
 if(Hs){let k=0;for(let j=Hs.j0;j<=Hs.j1;j++)for(let i=Hs.i0;i<=Hs.i1;i++)G.H[j*N+i]=Hs.a[k++];terrain.redo([[Hs.i0,Hs.j0,Hs.i1,Hs.j1]]);Hs=null}G.U.burn.value.set(0,0,0,0);log=[]}
