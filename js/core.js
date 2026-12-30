// Shared state: the height grid, colliders and the custom building material.
import {VERSION} from './version.js';
import * as T from 'three';
import {ARM,D as DM,FU,glsl,glslOf,gone,depthM} from './field.js';
export const N=2560,C=6,O=-7500,V=560,SZ=N*C;
export const wx=x=>(x-1000)*C,wz=y=>(y-1250)*C;
// the middle of the capital, and how far the city reaches
export const CCX=-1268,CCZ=-380,CITY=700;
// inside the outer wall: how far it is away in each direction, seen from the middle
const RIM=new Float32Array(360).fill(CITY);export function setCity(P){if(!P)return;for(let i=0;i<360;i++){const a=(i+.5)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let m=0;for(let k=0;k<P.length;k++){const[x0,z0]=P[k],[x1,z1]=P[(k+1)%P.length],ex=x1-x0,ez=z1-z0,D=c*ez-s*ex;if(Math.abs(D)<1e-6)continue;const dx=x0-CCX,dz=z0-CCZ,t=(dx*ez-dz*ex)/D,u=(dx*s-dz*c)/D;if(t>0&&u>=-.001&&u<=1.001)m=Math.max(m,t)}if(m)RIM[i]=m}}
export const inCity=(x,z,m=0)=>{const dx=x-CCX,dz=z-CCZ;return Math.hypot(dx,dz)<RIM[Math.floor((Math.atan2(dz,dx)+6.2831853)*57.29578)%360]+m};            // old map pixels -> world metres
const pick=(()=>{try{return JSON.parse(localStorage.getItem('talva-set')||'{}')}catch{return{}}})();
export const lite=pick.lite==1,early=pick;export const small=lite||matchMedia('(max-width:700px)').matches||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<800);
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// a lamp that is out, or too far away to reach this spot, is not worked out at all
{const C=T.ShaderChunk,k='lights_fragment_begin',i=C[k].indexOf('getPointLightInfo( pointLight, geometryPosition, directLight );'),j=C[k].indexOf('RE_Direct( directLight',i);if(i>0&&j>0)C[k]=C[k].slice(0,j)+'if(directLight.visible)'+C[k].slice(j)}
// shadows: four samples blended, where the library takes sixteen. At this size nobody can tell, and every lit pixel pays for it
{const C=T.ShaderChunk,k='shadowmap_pars_fragment',a='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',i=C[k].indexOf(a),j=C[k].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',i);if(i>0&&j>0)C[k]=C[k].slice(0,i+a.length)+`
 vec2 tx=1./shadowMapSize,t9=shadowCoord.xy*shadowMapSize-.5,f9=fract(t9),b9=(floor(t9)+.5)*tx;
 shadow=mix(mix(texture2DCompare(shadowMap,b9,shadowCoord.z),texture2DCompare(shadowMap,b9+vec2(tx.x,0.),shadowCoord.z),f9.x),mix(texture2DCompare(shadowMap,b9+vec2(0.,tx.y),shadowCoord.z),texture2DCompare(shadowMap,b9+tx,shadowCoord.z),f9.x),f9.y);
`+C[k].slice(j).replace('return mix( 1.0, shadow, shadowIntensity );','{vec2 e9=abs(shadowCoord.xy-.5)*2.;shadow=mix(shadow,1.,smoothstep(.78,.97,max(e9.x,e9.y)));}return mix( 1.0, shadow, shadowIntensity );')}
// the ruins, the ground and the falling walls share one allowance of time per frame, so that no frame pays for all of them at once
export const G={left:6,room:b=>Math.max(.7,Math.min(b,G.left)),load:0,fx:1,now:()=>Date.now(),H:null,SD:null,mini:null,U:{t:{value:0},night:{value:0},burn:{value:new T.Vector4(0,0,0,0)}}};
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// the files of the land carry the version too: a browser that kept old ones would put new houses on old ground
export const DATA=f=>f+'?v='+VERSION;
export async function loadHeights(prog){
 const r=await fetch(DATA('height.png')),b=await r.blob();prog();
 const im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 G.H=new Uint16Array(N*N);G.SD=new Uint8Array(N*N);const h=320,c=document.createElement('canvas');c.width=N;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
 for(let y=0;y<N;y+=h){g.drawImage(im,0,-y);const d=g.getImageData(0,0,N,h).data;for(let i=0,k=y*N;i<d.length;i+=4,k++){G.H[k]=d[i]<<8|d[i+1];G.SD[k]=d[i+2]}}
 im.close?.();
}
export async function loadMini(){const im=await createImageBitmap(await(await fetch(DATA('mini.jpg'))).blob()),c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);G.mini=g.getImageData(0,0,1024,1024).data}
const bil=(a,x,z)=>{let u=(x-O)/C-.5,v=(z-O)/C-.5;u=u<0?0:u>N-1.01?N-1.01:u;v=v<0?0:v>N-1.01?N-1.01:v;const i=u|0,j=v|0,p=j*N+i;u-=i;v-=j;return(a[p]*(1-u)+a[p+1]*u)*(1-v)+(a[p+N]*(1-u)+a[p+N+1]*u)*v};
export const h0=(x,z)=>x>15000&&G.ug?G.ug.h0(x,z):(bil(G.H,x,z)/65535*1.6-.2)*V;           // the ground as it was made
// tiles of ground that have been dug into (ground.js): 24 m squares on the points of the height grid
export const TS=24,TO=O+C/2,PG=640;const tileAt=(x,z)=>{const i=Math.floor((x-TO)/TS),j=Math.floor((z-TO)/TS);return i<0||j<0||i>=PG||j>=PG?null:G.PT[j*PG+i]};
export const hy=(x,z)=>{if(x>15000&&G.ug)return G.ug.hy(x,z);if(G.PT){const t=tileAt(x,z);if(t)return t.hy(x,z)}return h0(x,z)};
export const earth=(x,y,z)=>{if(x>15000&&G.ug)return G.ug.solid(x,y,z)>0;if(G.PT){const t=tileAt(x,z);if(t)return t.val(x,y,z)>0}return y<h0(x,z)};
// inside a shaft or under an overhang: is there open space at y although the surface is higher up
export const hollow=(x,y,z)=>!!G.PT&&x<15000&&!!tileAt(x,z)&&y<hy(x,z)-.9&&!earth(x,y+.95,z);
// the floor under a point in there, and the roof over it
export const gfloor=(x,z,y)=>{if(x>15000&&G.ug)return G.ug.at(x,z,y);if(!G.PT)return h0(x,z);const h=hy(x,z);if(!(y<h-.05))return h;const t=tileAt(x,z);if(!t)return h;let q=y+.95;if(t.val(x,q,z)>0){q=y+1.6;if(y<h-1.2&&t.val(x,q,z)<=0);else return y<h-3?y+.6:h}for(let i=0;i<160;i++){if(t.val(x,q-.2,z)>0){for(let k=0;k<4;k++)if(t.val(x,q-.05,z)<=0)q-=.05;return q}q-=.2}return q};
export const groof=(x,z,y)=>{if(!G.PT||x>15000)return 1e9;const t=tileAt(x,z);if(!t||y>t.hy(x,z)-.6||t.val(x,y+1,z)>0)return 1e9;for(let q=y+1;q<y+14;q+=.2)if(t.val(x,q,z)>0)return q;return 1e9};
export const sea=(x,z)=>(bil(G.SD,x,z)-128)*C;               // metres from the shore, + on land
export const col=(x,z)=>{const i=Math.max(0,Math.min(1023,(x-O)/SZ*1024|0)),j=Math.max(0,Math.min(1023,(z-O)/SZ*1024|0)),k=(j*1024+i)*4,d=G.mini;return[d[k],d[k+1],d[k+2]]};
// ---- colliders in a spatial hash. Each has a bottom y0 and a top y1, so you can walk under, over and on top of things.
// k is a sloping top (cone or gable). Boxes: w,d half sizes, c,s rotation. Posts: r. Slabs (f) are floors: they carry you but never push sideways.
const cells=new Map(),CS=16,key=(i,j)=>i*8192+j;
const add=(o,r)=>{o.id=0;if(G.rec){o.free=1;G.rec.push(o)}for(let i=Math.floor((o.x-r)/CS);i<=Math.floor((o.x+r)/CS);i++)for(let j=Math.floor((o.z-r)/CS);j<=Math.floor((o.z+r)/CS);j++){const k=key(i,j),L=cells.get(k);L?L.push(o):cells.set(k,[o])}return o};
export const solid=(x,z,w,d,r,y0=-99,y1=999,k=0)=>add({x,z,w:w/2,d:d/2,c:Math.cos(r),s:Math.sin(r),y0,y1,k},Math.hypot(w,d)/2+1);
export const post=(x,z,r,y0=-99,y1=999,k=0)=>add({x,z,r,y0,y1,k},r+1);
export const slab=(x,z,w,d,r,y,h=.5)=>add({x,z,w:w/2,d:d/2,c:Math.cos(r),s:Math.sin(r),y0:y-h,y1:y,k:0,f:1},Math.hypot(w,d)/2+1);
export const disc=(x,z,r,y,h=.5)=>add({x,z,r,y0:y-h,y1:y,k:0,f:1},r+1);
const near=(x,z)=>cells.get(key(Math.floor(x/CS),Math.floor(z/CS)));
// height of a collider's top at a point, or null when the point is outside it by more than e
function topAt(o,x,z,e){const dx=x-o.x,dz=z-o.z;if(o.r!==undefined){const d=Math.hypot(dx,dz);return d>o.r+e?null:o.y1+(o.k?o.k*Math.max(0,1-d/o.r):0)}
 const u=Math.abs(dx*o.c-dz*o.s),v=Math.abs(dx*o.s+dz*o.c);return u>o.w+e||v>o.d+e?null:o.y1+(o.k?o.k*Math.max(0,1-v/o.d):0)}
export const STEP=.65;
// the lowest ground under the rim of something round: feet go down to there, whatever the slope
export const lowest=(x,z,r)=>{let m=hy(x,z);for(let i=0;i<14;i++)for(const k of[.55,1.05])m=Math.min(m,hy(x+Math.cos(i*.4488)*r*k,z+Math.sin(i*.4488)*r*k));return m};
export const unadd=L=>{const S=new Set(L);for(const[k,q]of cells)if(q.some(o=>S.has(o)))cells.set(k,q.filter(o=>!S.has(o)))};
export const around=(x,z,R)=>{const o=new Set();for(let i=Math.floor((x-R)/CS);i<=Math.floor((x+R)/CS);i++)for(let j=Math.floor((z-R)/CS);j<=Math.floor((z+R)/CS);j++)for(const q of cells.get(key(i,j))||[])o.add(q);return o};
// ---- masonry. A collider is not a lump: big ones have walls of a certain thickness, floors at every storey and a roof; small ones are solid
export const STOREY=4.2;const FLR=.55,half=o=>o.r??Math.min(o.w,o.d);
export const wallT=o=>o.wt??=o.st||o.f||o.sl||o.dm||o.nw||half(o)<2.4||o.y1-o.y0<4.4?1e9:Math.max(.95,Math.min(1.8,half(o)*.24));
const side=(o,x,y,z)=>{const dx=x-o.x,dz=z-o.z;if(o.r!==undefined){const d=Math.hypot(dx,dz);if(o.dm){const h=(y-o.dm[0])/(o.dm[1]*o.dm[2]);return h>=1?-1:o.dm[1]*.96*Math.sqrt(Math.max(0,1-h*Math.max(0,h)))-d}let r=o.r;if(o.tp)r*=o.tp[2]+(o.tp[3]-o.tp[2])*Math.max(0,Math.min(1,(y-o.tp[0])/o.tp[1]));if(o.fc)r*=(1+o.fc)/2;return r-d}let w=o.w,d=o.d;if(o.bt){const k=Math.max(0,Math.min(1,(y-o.bt[0])/o.bt[1]));w*=o.bt[2]+(o.bt[3]-o.bt[2])*k;d*=o.bt[4]+(o.bt[5]-o.bt[4])*k}return Math.min(w-Math.abs(dx*o.c-dz*o.s),d-Math.abs(dx*o.s+dz*o.c))};
const over1=(o,x,z)=>{if(!o.k)return o.y1;const dx=x-o.x,dz=z-o.z;if(o.r!==undefined)return o.y1+o.k*Math.max(0,1-Math.hypot(dx,dz)/o.r);let h=o.k*Math.max(0,1-Math.abs(dx*o.s+dz*o.c)/o.d);if(o.hp)h=Math.min(h,o.k*Math.max(0,(o.w-Math.abs(dx*o.c-dz*o.s))/o.d*1.1));return o.y1+h};
const storey=(o,y)=>{const t=(y-(o.fb??=h0(o.x,o.z)+.15))/STOREY;return(t-Math.floor(t))*STOREY};
export function mass(o,x,y,z){const a=side(o,x,y,z)-.05;if(a<-1.2)return a;const b=over1(o,x,z)-y-.06,e=Math.min(a,b,y-o.y0),T=wallT(o);if(e<=0||T>1e8)return e;const i=Math.min(a-T,b-(o.k?.45:.8));if(i<=0)return Math.min(e,-i+.001);const t=storey(o,y),f=t>STOREY-FLR?Math.min(t-STOREY+FLR,STOREY-t):-Math.min(t,STOREY-FLR-t);return Math.min(e,Math.max(-i,f))}
export const hollowed=(o,x,y,z)=>{const T=wallT(o);return T<1e8&&side(o,x,y,z)>T-.2&&y>o.y0+.5&&y<over1(o,x,z)-.4};
// is a hitbox empty at a point that lies inside its outline
const empty=(o,x,y,z)=>{const T=o.st?1.3:wallT(o);if(T>1e8)return false;const e=deepIn(o,x,z);return e>T&&!(storey(o,y)>STOREY-FLR&&!o.st)};
const DD0=()=>DM.on||DM.wave>0;
// how deep a point lies inside a collider, seen from above
const deepIn=(o,x,z)=>{const dx=x-o.x,dz=z-o.z;return o.r!==undefined?o.r-Math.hypot(dx,dz):Math.min(o.w-Math.abs(dx*o.c-dz*o.s),o.d-Math.abs(dx*o.s+dz*o.c))};
// is this point inside something solid
export function inside(x,y,z){const L=near(x,z);if(L)for(const o of L){if(o.y0>y||o.y1+o.k<y)continue;const t=topAt(o,x,z,0);if(t!==null&&t>=y){if(DD0()&&!o.free&&(empty(o,x,y,z)||gone(x,y,z,o.nw)))continue;return o}}return null}
// how far a shot flies before it meets the ground or a wall
export function rayHit(x,y,z,dx,dy,dz,max){for(let d=.3;d<max;){const X=x+dx*d,Y=y+dy*d,Z=z+dz*d,g=Y-hy(X,Z);if(X>15000&&G.ug){if(G.ug.solid(X,Y,Z)>0)return d}else if(g<0&&(!G.PT||earth(X,Y,Z)))return d;if(inside(X,Y,Z))return d;d+=d<40?.35:d<160?.7:1.6}return max}
export function standOn(x,z,y,g){const L=near(x,z);if(L)for(const o of L){if(o.y0>y+STEP)continue;const t=topAt(o,x,z,o.f?.02:.12);if(t!==null&&t<=y+STEP&&t>g){if(DD0()&&!o.free&&gone(x,t-.25,z,o.nw))continue;g=t}else if(DD0()&&!o.free&&!o.st&&t!==null&&y<t-2&&y>o.y0&&wallT(o)<1e8&&deepIn(o,x,z)>wallT(o)-.3){const b=o.fb??=h0(o.x,o.z)+.15,q=b+Math.floor((y+STEP-b)/STOREY)*STOREY;if(q>g&&q>o.y0&&!gone(x,q-.2,z,o.nw))g=q}}return g}
export function ceiling(x,z,y){let c=G.PT?groof(x,z,y):1e9;const L=near(x,z);if(L)for(const o of L)if(o.y0>=y+1.1&&o.y0<c&&topAt(o,x,z,0)!==null&&!(DD0()&&!o.free&&gone(x,o.y0+.2,z,o.nw)))c=o.y0;return c}
// walls that have been shot open: the hole lets you through, and past it there is a room, not solid stone
function broken(o,p,R,y){const dx=p.x-o.x,dz=p.z-o.z;let X,Z,e,nx,nz;if(o.r!==undefined){const d=Math.hypot(dx,dz)||1e-6;e=o.r-d;nx=dx/d;nz=dz/d;X=o.x+nx*o.r;Z=o.z+nz*o.r}else{let u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;const a=o.w-Math.abs(u),b=o.d-Math.abs(v);e=Math.min(a,b);let U=Math.max(-o.w,Math.min(o.w,u)),W=Math.max(-o.d,Math.min(o.d,v)),nu=0,nv=0;if(e>0){if(a<b){U=o.w*(u<0?-1:1);nu=u<0?-1:1}else{W=o.d*(v<0?-1:1);nv=v<0?-1:1}}X=o.x+U*o.c+W*o.s;Z=o.z-U*o.s+W*o.c;nx=nu*o.c+nv*o.s;nz=-nu*o.s+nv*o.c}
 if(gone(X,y+.75,Z,o.nw)&&gone(X,y+1.45,Z,o.nw))return true;if(e<.38)return false;if(Math.min(o.w??o.r,o.d??o.r)<1.6)return true;const m=R+.35-e;if(m>0){p.x-=nx*m;p.z-=nz*m}return true}
export function push(p,R,y,H=1.75){let hit=false;const L=near(p.x,p.z),dm=y!==undefined&&DD0();if(L)for(const o of L){if(o.f)continue;const dx=p.x-o.x,dz=p.z-o.z;if(y!==undefined){if(o.y0>y+H-.05||o.y1+o.k<=y+STEP)continue;if(o.k){const t=topAt(o,p.x,p.z,R);if(t===null||t<=y+STEP)continue}}
  if(o.r!==undefined){const d=Math.hypot(dx,dz),m=o.r+R;if(d<m){if(dm&&!o.free&&broken(o,p,R,y))continue;const k=d>.001?m/d:1;p.x=o.x+(d>.001?dx*k:m);p.z=o.z+dz*k;hit=true}}
  else{const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,a=o.w+R-Math.abs(u),b=o.d+R-Math.abs(v);if(a>0&&b>0){if(dm&&!o.free&&broken(o,p,R,y))continue;let U=u,W=v;if(a<b)U=(o.w+R)*(u<0?-1:1);else W=(o.d+R)*(v<0?-1:1);p.x=o.x+U*o.c+W*o.s;p.z=o.z-U*o.s+W*o.c;hit=true}}}return hit}
export const who=(x,z,R,y=hy(x,z))=>{const o=[];for(const q of near(x,z)||[])if(!q.f){const p={x,z};const s=cells.get(0);const d=q.r!==undefined?Math.hypot(x-q.x,z-q.z)-q.r:Math.max(Math.abs((x-q.x)*q.c-(z-q.z)*q.s)-q.w,Math.abs((x-q.x)*q.s+(z-q.z)*q.c)-q.d);if(d<R&&q.y1+q.k>y+.65&&q.y0<y+1.7)o.push([q.r!==undefined?'post r'+q.r.toFixed(1):'box '+(q.w*2).toFixed(1)+'x'+(q.d*2).toFixed(1),+q.x.toFixed(1),+q.z.toFixed(1),+(q.y0-y).toFixed(1),+(q.y1-y).toFixed(1)].join(' '))}return o};
// 0 to 1: how far the land has gone dead (西域, 虛神之境). Nobody lives there
let DD=null;export function setDead(w){const b=atob(w.dead),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);DD={a,b:w.deadbox}}
export const dead=(x,z)=>{const[x0,z0,x1,z1]=DD.b,i=Math.floor((x-x0)/(x1-x0)*256),j=Math.floor((z-z0)/(z1-z0)*256);return i<0||j<0||i>255||j>255?0:DD.a[j*256+i]/255};
// floors you can stand on indoors: [x,z,half w,half d,cos,sin,floor] or [x,z,r,0,1,0,floor] for round ones
export const pads=[];const inPad=(p,x,z,m)=>{const X=x-p[0],Z=z-p[1];return p[3]?Math.abs(X*p[4]-Z*p[5])<p[2]+m&&Math.abs(X*p[5]+Z*p[4])<p[3]+m:X*X+Z*Z<(p[2]+m)**2};
export const indoors=(x,z)=>pads.some(p=>inPad(p,x,z,0));
// the ground is cut down wherever it would come up through one of them; returns the grid boxes that changed
export const cuts=[],ponds=[];export const inPond=(x,z)=>ponds.some(p=>Math.abs(p[0]-x)<p[2]&&Math.abs(p[1]-z)<p[2]&&Math.hypot(p[0]-x,p[1]-z)<p[2]);
export function level(x,z,R,R1,y,keep){const i0=Math.max(0,Math.floor((x-R1-O)/C)),i1=Math.min(N-1,Math.ceil((x+R1-O)/C)),j0=Math.max(0,Math.floor((z-R1-O)/C)),j1=Math.min(N-1,Math.ceil((z+R1-O)/C)),t=(y/V+.2)/1.6*65535;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=O+(i+.5)*C,Z=O+(j+.5)*C,d=Math.hypot(X-x,Z-z);if(d>R1||keep?.(X,Z,d))continue;let k=d<R?1:1-(d-R)/(R1-R);k=k*k*(3-2*k);const q=j*N+i;G.H[q]=Math.round(G.H[q]+(t-G.H[q])*k)}cuts.push([i0,j0,i1,j1])}
export function carve(){const out=cuts.slice();for(const p of pads){const R=Math.hypot(p[2],p[3])+4,i0=Math.max(0,Math.floor((p[0]-R-O)/C)),i1=Math.min(N-1,Math.ceil((p[0]+R-O)/C)),j0=Math.max(0,Math.floor((p[1]-R-O)/C)),j1=Math.min(N-1,Math.ceil((p[1]+R-O)/C)),t=((p[6]-.16)/V+.2)/1.6*65535;let hit=false;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(G.H[j*N+i]>t&&inPad(p,O+(i+.5)*C,O+(j+.5)*C,3)){G.H[j*N+i]=t;hit=true}if(hit)out.push([i0,j0,i1,j1])}return out}
export const zones=[];                                       // [x,z,r] kept clear: markets, stages, fields
// the reserved places are many by now: they are kept by squares of 24 metres
const ZG=new Map();let zn=0;const zk=(i,j)=>i*8192+j;export function zoneAt(x,z,R=0){if(zn>zones.length){ZG.clear();zn=0}for(;zn<zones.length;zn++){const q=zones[zn];for(let i=Math.floor((q[0]-q[2])/24);i<=Math.floor((q[0]+q[2])/24);i++)for(let j=Math.floor((q[1]-q[2])/24);j<=Math.floor((q[1]+q[2])/24);j++){const L=ZG.get(zk(i,j));L?L.push(q):ZG.set(zk(i,j),[q])}}
 for(let i=Math.floor((x-R)/24);i<=Math.floor((x+R)/24);i++)for(let j=Math.floor((z-R)/24);j<=Math.floor((z+R)/24);j++){const L=ZG.get(zk(i,j));if(L)for(const q of L)if((x-q[0])**2+(z-q[1])**2<(q[2]+R)**2)return true}return false}
// ---- fields, so that nothing is put down among the crops
const FG=new Map();export function setFields(w){for(const f of w.fields||[]){const R=Math.hypot(f[3],f[4])/2+12;for(let i=Math.floor((f[0]-R)/64);i<=Math.floor((f[0]+R)/64);i++)for(let j=Math.floor((f[1]-R)/64);j<=Math.floor((f[1]+R)/64);j++){const k=zk(i,j),L=FG.get(k);L?L.push(f):FG.set(k,[f])}}}
export function fieldAt(x,z,R=0){const L=FG.get(zk(Math.floor(x/64),Math.floor(z/64)));if(L)for(const[a,b,r,W,D]of L){const dx=x-a,dz=z-b,c=Math.cos(r),s=Math.sin(r);if(Math.abs(dx*c+dz*s)<W/2+R&&Math.abs(-dx*s+dz*c)<D/2+R)return true}return false}
export const blocked=(x,z,R)=>{const y=hy(x,z);if(zoneAt(x,z,R))return true;if(fieldAt(x,z,R*.9))return true;if(indoors(x,z))return true;return push({x,z},R,y-.4,3)};
// ---- roads, so nothing gets placed on them
const RC=new Map(),RK=(i,j)=>i*4096+j;
export function setRoads(w){for(const[W,P]of w.roads)for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/3));for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n,q=RK(Math.floor(x/20),Math.floor(z/20));RC.has(q)?RC.get(q).push([x,z,W/2]):RC.set(q,[[x,z,W/2]])}}}
export function onRoad(x,z,m=0){const i=Math.floor(x/20),j=Math.floor(z/20);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=RC.get(RK(a,b));if(L)for(const[X,Z,r]of L)if(Math.hypot(X-x,Z-z)<r+m)return true}return false}
export const lamps=[];                                     // [x,y,z,indoors] every torch, lamp and hearth
// ---- one material for everything built: attribute m picks the surface (0 stone, 1 tiles, 2 planks, 3 plain, 4 window)
// what lies on the ground in rows takes the height of every one of its points from the ground itself (the same triangles world.js draws), so that no slope comes up through it
const HT={value:null};export const groundTex=()=>{const t=new T.DataTexture(G.H,N,N,T.RedIntegerFormat,T.UnsignedShortType);t.internalFormat='R16UI';t.unpackAlignment=2;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;HT.value=t};
const LIE=`uniform highp usampler2D hT;float gH(vec2 p){vec2 u=(p-vec2(${O.toFixed(1)}))/${C.toFixed(1)}-.5;ivec2 i=ivec2(floor(u));vec2 f=u-vec2(i);float a=float(texelFetch(hT,i,0).r),b=float(texelFetch(hT,i+ivec2(1,0),0).r),c=float(texelFetch(hT,i+ivec2(0,1),0).r),d=float(texelFetch(hT,i+ivec2(1,1),0).r),h;
 if(((i.x+i.y)&1)==1)h=f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);else h=f.y>f.x?a+(c-a)*f.y+(d-c)*f.x:a+(b-a)*f.x+(d-b)*f.y;return(h/65535.*1.6-.2)*${V.toFixed(1)};}`;
export function patch(m,whole){const nw=whole==3,lie=whole==4,ck='p'+(+whole||0);if(nw||lie)whole=0;ARM.L.add(m);m.addEventListener('dispose',()=>ARM.L.delete(m));m.customProgramCacheKey=()=>ck+(ARM.v?'x':'');m.userData.dm=!whole&&!nw;m.onBeforeCompile=s=>{Object.assign(s.uniforms,FU);s.uniforms.night=G.U.night;s.uniforms.burn=G.U.burn;
 if(lie){s.uniforms.hT=HT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+LIE).replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 w9=instanceMatrix*vec4(transformed,1.);transformed.y+=(gH(w9.xz)-instanceMatrix[3].y+max(0.,distance(w9.xyz,cameraPosition)-150.)*.0016)/length(instanceMatrix[1].xyz);}')}s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float m;varying float vM;varying vec3 vP,vN;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vM=mod(m,8.);vec4 q_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 q_=instanceMatrix*q_;n_=mat3(instanceMatrix)*n_;
 #endif
 ${whole==2?'vP=q_.xyz;vN=normalize(n_);':'vP=(modelMatrix*q_).xyz;vN=normalize(mat3(modelMatrix)*n_);'}`);
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=gl_Position.w*(mod(floor(m/8.),4.)*8.+floor(m/32.))*1.5e-7;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vM;varying vec3 vP,vN;uniform float night;uniform vec4 burn;float hs(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 ${whole?'':nw?glslOf(true):glsl}
 float rm_=0.;vec3 rn_;`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 ${whole||!ARM.v?'':HOLE}
 {float D=length(vP-cameraPosition),F=smoothstep(420.,90.,D);vec3 n=normalize(vN);vec2 t=normalize(vec2(-n.z,n.x)+1e-4);float u=dot(vP.xz,t),v=vP.y;
 if(rm_>.5);else if(vM<.5){if(abs(n.y)>.7){u=vP.x;v=vP.z;}float r=floor(v/.62);vec2 b=vec2(u/1.35+.5*mod(r,2.),v/.62);vec2 f=fract(b);float e=min(min(f.x,1.-f.x)*2.1,min(f.y,1.-f.y));
  diffuseColor.rgb*=mix(1.,(.86+.24*hs(floor(b)))*mix(.66,1.,smoothstep(.02,.1,e)),F);diffuseColor.rgb*=.9+.2*hs(floor(vP.xz/7.)+floor(v/6.));}
 else if(vM<1.5){float r=floor(v/.55);vec2 f=vec2(fract(u/.8+.5*mod(r,2.)),fract(v/.55));diffuseColor.rgb*=mix(1.,(.8+.3*hs(vec2(floor(u/.8+.5*mod(r,2.)),r)))*mix(.7,1.05,f.y),F);}
 else if(vM<2.5){float b=u/.45;if(abs(n.y)>.7)b=vP.x/.45;diffuseColor.rgb*=mix(1.,(.82+.3*hs(vec2(floor(b),3.)))*mix(.7,1.,smoothstep(0.,.14,fract(b))),F);}
  ${nw?`else if(vM<3.5){vec2 q=abs(n.y)>.6?vP.xz:vec2(u,v);float a=0.;for(int i=0;i<3;i++){float k=i==0?31.:i==1?11.:3.6;vec2 c=q/k;c.x+=.37*floor(c.y)*float(i+1);vec2 f=fract(c);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*k;diffuseColor.rgb*=.8+.4*hs(floor(c)+float(i)*7.);a=max(a,1.-smoothstep(.06,.3+.02*k,e));}diffuseColor.rgb*=1.-.5*a*smoothstep(900.,60.,D);}`:''}}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(rm_>.5)normal=normalize((viewMatrix*vec4(rn_,0.)).xyz);`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float bd_=length(vP.xz-burn.xy),bn_=${nw?'0.*':''}min(burn.w,1.)*(1.-smoothstep(burn.z*1.9,burn.z*3.6,bd_));${whole?'':'if(burn.w>0.&&burn.w<1.5){bn_*=step(bd_,wv.z);totalEmissiveRadiance+=vec3(1.,.4,.08)*exp(-abs(bd_-wv.z)/20.)*1.5;}'}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(.17,.148,.142),bn_*.93);
 if(vM>3.5&&bn_<.35&&rm_<.5)totalEmissiveRadiance+=vM>5.5?vec3(.1,.75,1.)*(.35+.9*night):vM>4.5?vec3(1.,.3,.05)*(.8+.9*night):vec3(1.,.47,.12)*night*.95;`)};return m}
// what is gone is not drawn (break.js draws the broken faces); near the edge the wall is sooty and cracked
const HOLE=`if(dO.x+wv.z>.4){float d_=ds(vP);if(d_<.5)discard;if(d_<.985){float e=1.-smoothstep(.5,.985,d_),c=min(abs(fract(vP.x*.31+vP.y*.23+sin(vP.z*.7)*.4)-.5),abs(fract(vP.z*.29-vP.y*.27+sin(vP.x*.6)*.4)-.5));diffuseColor.rgb*=1.-.42*e*e-.3*e*(1.-smoothstep(.012,.05,c));}}`;
export const depths=S=>S.traverse(o=>{if(o.isMesh&&o.castShadow&&o.material?.userData?.dm)o.customDepthMaterial=depthM});
export const mat=()=>patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
// ---- fast mesh writer
const tc=new T.Color(),cc=new Map(),rgb=h=>{let c=cc.get(h);if(!c){tc.set(h);cc.set(h,c=[tc.r*255|0,tc.g*255|0,tc.b*255|0])}return c};
// Two surfaces a hand apart look the same to the depth buffer from far away, and flicker. So thin things (frames, panes, bands, signs) carry a rank in
// the m attribute, and the shader brings them forward by a few of its smallest steps: nothing one can see close by, but it settles who is in front
// And two surfaces in exactly the same plane are told apart by the order they were built in: what comes later lies on top, always, instead of both taking turns
let BI=0,cyc=0,sub=0,lx=1e9,lz=0;const rank=(t,m,x,z)=>{const k=Math.min(3,(t<.14?3:t<.42?2:t<1?1:0)+(m==4?1:0));if(k<2||Math.abs(x-lx)+Math.abs(z-lz)>7)sub=0;else sub=Math.min(7,sub+1);lx=x;lz=z;BI=k<2?k+4*(cyc=cyc+1&7):k+4*sub},plainRank=()=>{BI=4*(cyc=cyc+1&7);sub=0};
export class Buf{constructor(n=3000){this.n=0;this.a(n)}
 a(n){const g=(o,A,k)=>{const b=new A(n*k);if(o)b.set(o.subarray(0,this.n*k));return b};this.p=g(this.p,Float32Array,3);this.nr=g(this.nr,Int8Array,4);this.c=g(this.c,Uint8Array,4);this.m=g(this.m,Uint8Array,1);this.cap=n}
 tri(a,b,c,h,m){if(this.n+3>this.cap)this.a(this.cap*2);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z);if(l<1e-7)return;x=x/l*127;y=y/l*127;z=z/l*127;const k=rgb(h);
  for(const q of[a,b,c]){const i=this.n++;this.p.set(q,i*3);this.nr[i*4]=x;this.nr[i*4+1]=y;this.nr[i*4+2]=z;this.c[i*4]=k[0];this.c[i*4+1]=k[1];this.c[i*4+2]=k[2];this.c[i*4+3]=255;this.m[i]=m+BI*8}}
 quad(a,b,c,d,h,m){this.tri(a,b,c,h,m);this.tri(a,c,d,h,m)}
 geo(){const g=new T.BufferGeometry(),n=this.n;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.nr.slice(0,n*4),4,true));g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,n*4),4,true));g.setAttribute('m',new T.BufferAttribute(this.m.slice(0,n),1));return g}}
// primitives; y is the bottom, r follows three's rotation.y
// small trim (merlons, windows, crates) goes to its own mesh per region, hidden once it is too far away to see
let one=null,hard=true;
export const soft=f=>{const o=hard;hard=false;const r=f();hard=o;return r};   // drawn, but you can pass through
export const intoHard=(b,f)=>{one=b;const o=hard;hard=2;f();hard=o;one=null;return b};
// the same thing many times over: its shape is written once, at the origin, and drawn as a crowd; what one bumps into is noted for each of them
const VOID={quad(){},tri(){},n:0};export const ghost=f=>{const a=one,o=hard;one=VOID;hard=2;try{return f()}finally{one=a;hard=o}};
const KINDS9=new Map();export function many(key,shape,x,y,z,r,near=0,lite=null){let k=KINDS9.get(key);if(!k)KINDS9.set(key,k={shape,lite,near,L:[]});k.L.push([x,y,z,r])}
export function manyMeshes(S,quiet){const M=mat(),o=new T.Object3D();for(const k of KINDS9.values()){const mk=(f,from,near)=>{const m=new T.InstancedMesh(quiet(()=>into(new Buf(4000),f)).geo(),M,k.L.length);k.L.forEach(([x,y,z,r],i)=>{o.position.set(x,y,z);o.rotation.y=r;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;if(from)m.userData.from=from;if(near)m.userData.near=near;S.add(m)};mk(k.shape,0,k.near);if(k.lite)mk(k.lite,k.near-6,0)}KINDS9.clear()}
const phys=()=>hard===2||(hard&&!one);
const CELL=520,CELF=260;const regs=new Map(),fine=new Map(),trims=[];const reg=(x,z,d)=>{if(one)return one;const m=d?fine:regs,Q=d?CELF:CELL,i=Math.floor(x/Q),j=Math.floor(z/Q),k=i*999+j;let b=m.get(k);if(!b){m.set(k,b=new Buf(6000));b.x=(i+.5)*Q;b.z=(j+.5)*Q}return b};
// how much of a district is drawn: its triangles lie sorted from large to small, and what would be thinner than a dot at this distance is left off
const TD=[90,140,200,280,380,520,720,1000,1400],TZ9=TD.map(d=>d*.0021);
export function trim(c,far){for(const t of statics){const cut=t.m.userData.cut;if(!cut)continue;const h=t.m.userData.f?CELF/2:CELL/2,dx=Math.max(0,Math.abs(c.x-t.x)-h),dz=Math.max(0,Math.abs(c.z-t.z)-h),D=Math.hypot(dx,dz,Math.max(0,c.y-170)*.9);t.m.zk=D;let k=0;while(k<TD.length&&D>TD[k]*(k<(t.k|0)?.94:1.04))k++;if(k!==t.k){t.k=k;t.m.userData.dr=k?cut[k-1]:Infinity;t.m.geometry.setDrawRange(0,t.m.userData.dr)}if(t.m.userData.f)t.m.visible=t.m.userData.dr>0&&D<far*(t.m.visible?1.14:1)}}
function sized(g){const p=g.attributes.position.array,n=p.length/9,B=Array.from({length:TZ9.length+1},()=>[]);for(let i=0;i<n;i++){const o=i*9,a=p[o+3]-p[o],b=p[o+4]-p[o+1],c=p[o+5]-p[o+2],d=p[o+6]-p[o],e=p[o+7]-p[o+1],f=p[o+8]-p[o+2],A2=Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d),l=Math.sqrt(Math.max(a*a+b*b+c*c,d*d+e*e+f*f,(a-d)**2+(b-e)**2+(c-f)**2))||1,s=Math.min(Math.sqrt(A2/2),A2/l*3);let k=TZ9.length;while(k>0&&s<TZ9[k-1])k--;B[k].push(i)}
 const O=[],cut=[];for(let k=TZ9.length;k>=0;k--){for(const i of B[k])O.push(i);if(k>0)cut[k-1]=O.length*3}for(const k in g.attributes){const at=g.attributes[k],s=at.itemSize*3,src=at.array,dst=new src.constructor(src.length);for(let i=0;i<n;i++)dst.set(src.subarray(O[i]*s,O[i]*s+s),i*s);at.array=dst}return cut}
export const statics=[];                                   // every merged mesh of built things, so parts can be knocked out later
export const into=(b,f)=>{one=b;f();one=null;return b};
// the large triangles of a shape first, the small ones (sides of frames, edges of beams) after them: from a distance, and for shadows, only the first part is drawn
export function bigFirst(g,A){const p=g.attributes.position.array,n=p.length/9,L=[],R=[];for(let i=0;i<n;i++){const o=i*9,a=p[o+3]-p[o],b=p[o+4]-p[o+1],c=p[o+5]-p[o+2],d=p[o+6]-p[o],e=p[o+7]-p[o+1],f=p[o+8]-p[o+2];(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)/2>A?L:R).push(i)}
 const O=L.concat(R);for(const k in g.attributes){const at=g.attributes[k],s=at.itemSize*3,src=at.array,dst=new src.constructor(src.length);for(let i=0;i<n;i++)dst.set(src.subarray(O[i]*s,O[i]*s+s),i*s);at.array=dst}return L.length*3}
export const shadeBig=(m,k)=>{m.onBeforeShadow=(r,o,c,s,g)=>g.setDrawRange(0,k);m.onAfterShadow=(r,o,c,s,g)=>g.setDrawRange(0,m.userData.dr??Infinity);return m};
export function flush(scene){const M=mat();for(const[q,d]of[[regs,0],[fine,1]]){for(const b of q.values()){const g9=b.geo(),cut=sized(g9),big=cut[4],m=new T.Mesh(g9,M);m.userData.cut=cut;if(!d)shadeBig(m,big);m.userData.big=big;m.castShadow=!d;m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.st=1;m.userData.f=d;scene.add(m);statics.push({m,x:b.x,z:b.z,R:540});}q.clear()}}
export function box(c,x,y,z,w,h,d,r=0,m=0,tx=1,tz=1){if(phys()&&w>.3&&d>.3&&h>.24&&m!=4&&!(Math.min(w,d)<.75&&h>2&&m==3)){const o=solid(x,z,w*(1+tx)/2,d*(1+tz)/2,r,y,y+h);if(tx!=1||tz!=1)o.bt=[y,h,2/(1+tx),2*tx/(1+tx),2/(1+tz),2*tz/(1+tz)]}rank(Math.min(w,d,h),m,x,z);const B=reg(x,z,w<5.6&&d<5.6&&h<5.6),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const t=y+h,a=[p(-w,-d,y),p(w,-d,y),p(w,d,y),p(-w,d,y)],b=[p(-w*tx,-d*tz,t),p(w*tx,-d*tz,t),p(w*tx,d*tz,t),p(-w*tx,d*tz,t)];
 for(let i=0;i<4;i++){const j=(i+1)%4;B.quad(a[j],a[i],b[i],b[j],c,m)}B.quad(b[3],b[2],b[1],b[0],c,m);BI=0}
export function cyl(c,x,y,z,r0,r1,h,n=8,m=0,cap=1,dx=0,dz=0){if(phys()&&Math.max(r0,r1)>.16&&h>.24){const R=Math.max(r0,r1),lean=Math.hypot(dx,dz);if(r1<r0*.4&&!lean)post(x,z,r0,y-.3,y,h);else if(lean>1){const n=Math.ceil(lean/Math.max(.6,R*.5));for(let i=0;i<n;i++){const t=(i+.5)/n;post(x+dx*t,z+dz*t,Math.max(.2,r0+(r1-r0)*t),y+h*i/n,y+h*(i+1)/n)}}else if(Math.abs(r0-r1)>.7){const n=Math.min(30,Math.max(2,Math.ceil(Math.max(Math.abs(r0-r1)/.55,h/9))));for(let i=0;i<n;i++){const o=post(x+dx/2,z+dz/2,r0+(r1-r0)*(i+(r1<r0?.35:.65))/n,y+h*i/n,y+h*(i+1)/n);o.tp=[y,h,r0/o.r,r1/o.r];o.sl=1}}else{const o=post(x+dx/2,z+dz/2,R*.98,y,y+h);if(Math.abs(r0-r1)>.12)o.tp=[y,h,r0/(R*.98),r1/(R*.98)];if(n<13)o.fc=Math.cos(Math.PI/n)}}plainRank();if(Math.max(r0,r1)<.6)BI+=1;const B=reg(x,z),a=[],b=[];for(let i=0;i<n;i++){const t=i/n*6.28319;a.push([x+Math.cos(t)*r0,y,z+Math.sin(t)*r0]);b.push([x+dx+Math.cos(t)*r1,y+h,z+dz+Math.sin(t)*r1])}
 for(let i=0;i<n;i++){const j=(i+1)%n;B.quad(a[j],a[i],b[i],b[j],c,m);if(cap&&r1>.01)B.tri([x+dx,y+h,z+dz],b[j],b[i],c,m)}}
// a ring-shaped floor: from a0 to a1, r0 (inner) to r1 (outer), top at y+h
export function annu(c,x,y,z,r0,r1,h,n=28,m=2,a0=0,a1=6.28319){plainRank();const B=reg(x,z),P=(a,q,Y)=>[x+Math.cos(a)*q,Y,z+Math.sin(a)*q],t=y+h;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,k=(a+b)/2,w=2*r1*Math.sin((b-a)/2);B.quad(P(a,r0,t),P(b,r0,t),P(b,r1,t),P(a,r1,t),c,m);B.quad(P(a,r1,y),P(b,r1,y),P(b,r0,y),P(a,r0,y),c,m);B.quad(P(a,r0,y),P(b,r0,y),P(b,r0,t),P(a,r0,t),c,m);B.quad(P(b,r1,y),P(a,r1,y),P(a,r1,t),P(b,r1,t),c,m);if(phys()){const q=(r0+r1)/2;slab(x+Math.cos(k)*q,z+Math.sin(k)*q,w+.3,r1-r0,-k+1.5708,t,h)}}}
export function gable(c,x,y,z,w,h,d,r=0,e=0xcdbd9c,m=1){if(phys())solid(x,z,w,d,r,y,y+.05,h);plainRank();const B=reg(x,z),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const a=p(-w,-d,y),b=p(w,-d,y),q=p(w,d,y),s=p(-w,d,y),t=p(-w,0,y+h),u=p(w,0,y+h);B.quad(b,a,t,u,c,m);B.quad(s,q,u,t,c,m);B.tri(a,s,t,e,2);B.tri(q,b,u,e,2);B.quad(a,b,q,s,c,3)}
export function hip(c,x,y,z,w,h,d,r=0,k=.35){if(phys()){const o=w>d?solid(x,z,w,d,r,y,y+.05,h):solid(x,z,d,w,r+1.5708,y,y+.05,h);o.hp=1}const B=reg(x,z),C=Math.cos(r),S=Math.sin(r),p=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C];w/=2;d/=2;const lw=w>d?(w-d*.9):0,ld=d>w?(d-w*.9):0,a=p(-w,-d,y),b=p(w,-d,y),q=p(w,d,y),s=p(-w,d,y),A=p(-lw,-ld,y+h),E=p(lw,ld,y+h);
 if(w>d){B.quad(b,a,A,E,c,1);B.quad(s,q,E,A,c,1);B.tri(a,s,A,c,1);B.tri(q,b,E,c,1)}else{B.quad(a,s,E,A,c,1);B.quad(q,b,A,E,c,1);B.tri(b,a,A,c,1);B.tri(s,q,E,c,1)}}
export function dome(c,x,y,z,r,n=18,m=3,sy=1){if(phys())for(let i=0;i<4;i++)post(x,z,r*Math.cos(i*.36),y+r*sy*Math.sin(i*.36),y+r*sy*Math.sin((i+1)*.36)).dm=[y,r,sy];const B=reg(x,z),R=5,P=(i,j)=>{const a=i/n*6.28319,b=j/R*1.5708;return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*sy,z+Math.sin(a)*Math.cos(b)*r]};for(let j=0;j<R;j++)for(let i=0;i<n;i++)B.quad(P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1),c,m)}
export function tube(c,P,r0,r1,n=4,m=3){if(phys()&&Math.max(r0,r1)>.2)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],q=r0+(r1-r0)*(i-.5)/(P.length-1),l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(l/Math.max(.5,q)));for(let k=0;k<n;k++){const t=(k+.5)/n,y0=a[1]+(b[1]-a[1])*k/n,y1=a[1]+(b[1]-a[1])*(k+1)/n;post(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,q,Math.min(y0,y1)-q*(l>1),Math.max(y0,y1)+q*(l>1))}}const B=one||reg(P[0][0],P[0][2]);let pr=null;P.forEach((p,i)=>{const q=P[Math.min(i+1,P.length-1)],o=P[Math.max(i-1,0)],d=new T.Vector3(q[0]-o[0],q[1]-o[1],q[2]-o[2]).normalize(),a=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),b=d.clone().cross(a),r=r0+(r1-r0)*i/(P.length-1),R=[];
 for(let k=0;k<n;k++){const t=k/n*6.28319,e=Math.cos(t)*r,f=Math.sin(t)*r;R.push([p[0]+a.x*e+b.x*f,p[1]+a.y*e+b.y*f,p[2]+a.z*e+b.z*f])}if(pr)for(let k=0;k<n;k++){const j=(k+1)%n;B.quad(pr[k],pr[j],R[j],R[k],c,m)}pr=R})}
export function blob(c,x,y,z,r,sy=1,seed=1,m=3,j=.25){if(phys()&&r>.4)post(x,z,r*.85,y-r*sy*.8,y+r*sy*.8);const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,B=reg(x,z),f=(i)=>{const a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=1+j*(Math.abs(Math.sin(a*7.1+b*13.7+d*5.3+seed*2.7))-.5)*2;return[x+a*r*k,y+b*r*sy*k,z+d*r*k]};for(let i=0;i<p.count;i+=3)B.tri(f(i),f(i+1),f(i+2),c,m)}
export const face=(a,b,c,d,h,m)=>{plainRank();reg(a[0],a[2]).quad(a,b,c,d,h,m);BI=0};

// ---- what goes to the graphics card. Crowds of the same thing are drawn from lists of positions; most of these lists are refreshed every frame out of
// habit. Here, right before drawing, a list that has not changed is held back, of the others only the part in use is sent, and empty ones are not drawn
const crowds=new Set();let crowdT=0;
const same=(a,b,n)=>{for(let i=0;i<n;i++)if(a[i]!==b[i])return false;return true};
function hold(a,n){const k=a.kept??={v:-1,n:-1,c:null};if(a.version===k.v)return;const A=a.array,m=Math.min(A.length,n*a.itemSize);if(k.c&&k.v>=0&&m<=k.n&&same(A,k.c,m)){a.version=k.v;return}if(!k.c||k.c.length<m)k.c=new A.constructor(Math.min(A.length,Math.ceil(m*1.4)));k.c.set(A.subarray(0,m));k.n=m;a.clearUpdateRanges();if(k.v>=0&&m<A.length)a.addUpdateRange(0,Math.max(a.itemSize,m));k.v=a.version}
// a crowd that has never left its place needs no new place worked out sixty times a second
const home0=m=>!m.position.x&&!m.position.y&&!m.position.z&&!m.rotation.x&&!m.rotation.y&&!m.rotation.z&&m.scale.x==1&&m.scale.y==1&&m.scale.z==1;
export function lean(S){if((crowdT-=1)<0){crowdT=80;crowds.clear();S.traverse(m=>{if(m.isInstancedMesh){crowds.add(m);if(m.parent===S&&m.matrixAutoUpdate&&!m.froze&&home0(m)){m.updateMatrix();m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.froze=true}}})}for(const m of crowds){if(m.froze&&m.froze!==2&&!home0(m)){m.froze=2;m.matrixAutoUpdate=true}if(!m.visible)continue;const n=m.count;if(!n){if(m.layers.mask)m.layers.mask=0;continue}if(!m.layers.mask)m.layers.mask=1;hold(m.instanceMatrix,n);if(m.instanceColor)hold(m.instanceColor,n)}}
// ---- a crowd is one drawing, so the card used to work through every shrub and window of a district when only its corner was in view. Before drawing, the
// big crowds are thinned to what can be seen and is larger than a dot; right after, the full lists are back, so nothing else ever notices
const FR=new T.Frustum(),FS=new T.Frustum(),PM=new T.Matrix4(),SPH=new T.Sphere(),was={x:1e9,y:0,z:0,a:0,b:0,c:0,f:0,K:0},back=[];let turn=0;export const thin={all:0,out:0};
function book(m){const a=m.instanceMatrix,n=m.count,c=m.crowd,g=m.geometry;if(!c){if(!g.boundingSphere)g.computeBoundingSphere();const t=(g.index?.count??g.attributes.position.count)/3;m.crowd={v:-1,cv:-1,n:0,t,w:Math.max(1,Math.min(2.4,Math.sqrt(t/50))),full:!!(m.userData.from||m.userData.near)||n>1&&t*n>1500,big:!Object.values(g.attributes).some(q=>q.isInstancedBufferAttribute)};return book(m)}
 if(!c.big||c.v==a.version&&c.n==n)return c;const A=a.array,b=g.boundingSphere,o=b.center;if(!c.p||c.p.length<n*4){c.p=new Float32Array(n*4);if(c.full)c.at=new T.InstancedBufferAttribute(new Float32Array(Math.max(n,a.count)*16),16);if(c.full)c.at.usage=T.DynamicDrawUsage;if(c.full&&m.instanceColor){c.ct=new T.InstancedBufferAttribute(new Float32Array(Math.max(n,a.count)*3),3);c.ct.usage=T.DynamicDrawUsage}if(c.full&&!c.bye){c.bye=1;m.addEventListener('dispose',()=>{m.instanceMatrix=c.at;if(c.ct)m.instanceColor=c.ct})}}
 if(m.frustumCulled&&!m.boundingSphere)m.computeBoundingSphere();const p=c.p;for(let i=0,k=0,q=0;i<n;i++,k+=16,q+=4){const s=Math.sqrt(Math.max(A[k]*A[k]+A[k+1]*A[k+1]+A[k+2]*A[k+2],A[k+4]*A[k+4]+A[k+5]*A[k+5]+A[k+6]*A[k+6],A[k+8]*A[k+8]+A[k+9]*A[k+9]+A[k+10]*A[k+10]));p[q]=A[k]*o.x+A[k+4]*o.y+A[k+8]*o.z+A[k+12];p[q+1]=A[k+1]*o.x+A[k+5]*o.y+A[k+9]*o.z+A[k+13];p[q+2]=A[k+2]*o.x+A[k+6]*o.y+A[k+10]*o.z+A[k+14];p[q+3]=s*b.radius}
 c.v=a.version;c.n=n;c.seen=-1;return c}
// how small is too small. It follows the load of the machine slowly and in steps: things near the limit must not come and go with every busy moment
export const restir=()=>{was.K=-1};let cs9=1,ct9=0;const coarse=q=>{const w=q<.6?1.7:q<.85?1.3:1,t=performance.now();if(w==cs9)ct9=t;else if(t-ct9>(w>cs9?1500:20000)){cs9=w;ct9=t}return cs9};
export function paint(R,S,cam,sun,far=0,q=1){lean(S);const sd=!!(sun&&R.shadowMap.needsUpdate&&sun.castShadow);cam.updateMatrixWorld();const e=cam.matrixWorld.elements,x=e[12],y=e[13],z=e[14];
 // looked at anew only once the view has moved or turned a little: the edges are generous enough for what happens in between
 const K=far?0:.0014*coarse(q),mv=Math.abs(x-was.x)+Math.abs(y-was.y)+Math.abs(z-was.z)>1.2||e[8]*was.a+e[9]*was.b+e[10]*was.c<.9992||cam.fov!=was.f||K!=was.K;if(mv||sd||was.sd){turn++;was.x=x;was.y=y;was.z=z;was.a=e[8];was.b=e[9];was.c=e[10];was.f=cam.fov;was.K=K;was.sd=sd}
 FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const L=[0,1,2,3].map(i=>FR.planes[i]);let F2=null;if(sd){sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);F2=sun.shadow.getFrustum().planes}
 const[a,b,c,d]=L,ax=a.normal.x,ay=a.normal.y,az=a.normal.z,ac=a.constant,bx=b.normal.x,by=b.normal.y,bz=b.normal.z,bc=b.constant,cx=c.normal.x,cy=c.normal.y,cz=c.normal.z,cc=c.constant,dx=d.normal.x,dy=d.normal.y,dz=d.normal.z,dc=d.constant;thin.all=thin.out=0;
 for(const m of crowds){const n=m.count;if(!m.visible||!n||m.parent!==S)continue;const h=book(m);if(!h.big)continue;
  if(m.userData.near||m.userData.from){if(!m.boundingSphere)m.computeBoundingSphere();const s=m.boundingSphere;m.zk=Math.max(0,Math.hypot(s.center.x-x,s.center.y-y,s.center.z-z)-s.radius)}
  // a whole crowd out of sight costs nothing: the library passes over it by itself
  if(m.frustumCulled&&(!sd||m.userData.near)){SPH.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);if(m.userData.near&&Math.hypot(SPH.center.x-x,SPH.center.y-y,SPH.center.z-z)-SPH.radius>m.userData.near){back.push(m,m.instanceMatrix,m.instanceColor,n);m.visible=false;continue}if(!sd&&!FR.intersectsSphere(SPH))continue}
  if(h.seen!=turn){h.seen=turn;const p=h.p,A=m.instanceMatrix.array,B=h.at?.array,C=m.instanceColor?.array,D=h.ct?.array,k2=K*h.w,nr=m.userData.near||1e9,fm=m.userData.from||0,M=m.matrixWorld.elements,mx=M[12],my=M[13],mz=M[14],cs=sd&&m.castShadow;let k=0;
   for(let i=0,o=0;i<n;i++,o+=4){const X=p[o]+mx,Y=p[o+1]+my,Z=p[o+2]+mz,r=p[o+3],D2=Math.sqrt((X-x)*(X-x)+(Y-y)*(Y-y)+(Z-z)*(Z-z)),u=-(r*1.05+1.5+D2*.05);
    let ok=D2<nr&&D2>=fm&&(r>=D2*k2||D2<130&&r>.25)&&ax*X+ay*Y+az*Z+ac>u&&bx*X+by*Y+bz*Z+bc>u&&cx*X+cy*Y+cz*Z+cc>u&&dx*X+dy*Y+dz*Z+dc>u;
    if(!ok&&cs&&r>.45&&D2>=fm&&D2<nr){ok=true;for(let j=0;j<4;j++){const P=F2[j];if(P.normal.x*X+P.normal.y*Y+P.normal.z*Z+P.constant<-r){ok=false;break}}}
    if(!ok)continue;if(!B){k=n;break}const s=i*16,t=k*16;for(let j=0;j<16;j++)B[t+j]=A[s+j];if(D){D[k*3]=C[i*3];D[k*3+1]=C[i*3+1];D[k*3+2]=C[i*3+2]}k++}
   h.k=k;if(k&&B){h.at.clearUpdateRanges();h.at.addUpdateRange(0,k*16);h.at.needsUpdate=true;if(D){h.ct.clearUpdateRanges();h.ct.addUpdateRange(0,k*3);h.ct.needsUpdate=true}}}
  thin.all+=n*h.t;thin.out+=h.k*h.t;back.push(m,m.instanceMatrix,m.instanceColor,n);if(h.k){if(h.at)m.instanceMatrix=h.at;if(h.ct)m.instanceColor=h.ct;m.count=h.k}else m.visible=false}
 // the library notes per drawing which lists it has already sent. A drawing with shadows counts as two, and the one after it then took its lists for sent although they were new:
 // for one frame whole rows of houses stood where others belong, or nowhere. So every drawing gets a number of its own
 R.info.render.frame+=2;
 try{R.render(S,cam)}finally{for(let i=0;i<back.length;i+=4){const m=back[i];m.instanceMatrix=back[i+1];m.instanceColor=back[i+2];m.count=back[i+3];m.visible=true}back.length=0}}
