// What has been taken out of the buildings. A cloud of points 1.5 m apart says how deep inside the remaining matter each place lies; where it
// falls below nothing, there is nothing. It is the same idea as the ground (ground.js): holes are smooth shapes with facets, not blocks.
// Shaders look it up and leave the pixel out, hitboxes ask the same question, and break.js draws the broken faces.
import * as T from 'three';
export const F0_=7680;export const BS=1.5,Y0=-30,BR=24;                              // a brick is 24 m a side: 16 steps, 17 points, the last ones shared with the next brick
const few=matchMedia('(max-width:700px)').matches,AX=few?16:32,AY=few?8:16,AZ=few?4:16,NB=AX*AY*AZ,P=17,PP=P*P*P,GX=640,F0=7680,GY=14,K=40;
const one3=f=>{const t=new T.Data3DTexture(new Uint8Array(f==T.RGFormat?2:1),1,1,1);t.format=f;t.unpackAlignment=1;t.needsUpdate=true;return t},oneF=()=>{const t=new T.DataTexture(new Float32Array(1),1,1,T.RedFormat,T.FloatType);t.needsUpdate=true;return t};
export const FU={dI:{value:one3(T.RGFormat)},dV:{value:one3(T.RedFormat)},wH:{value:oneF()},dO:{value:new T.Vector4()},wv:{value:new T.Vector4()}};
export const G1={load:0};
export const D={on:false,wave:0,x:0,z:0,n:0};
let IX=null,ixT=null,V=null,tex=null,R=null,LIM=null,used=0,ixD=false;const own=new Int32Array(NB).fill(-1),dirty=new Set();
export const changed=new Set();                                // bricks whose broken faces have to be drawn anew
// ds: 1 where matter is whole, .5 on the edge, 0 deep in a hole
export const glslOf=(nw,off)=>`${nw?'#define NOWAVE\n':''}uniform highp sampler3D dI;uniform highp sampler2D wH;uniform highp sampler3D dV;uniform vec4 dO,wv;
 float ds(vec3 p){
#ifndef NOWAVE
  if(wv.z>0.){vec2 e=p.xz-wv.xy;if(dot(e,e)<wv.z*wv.z){vec2 o=.9*vec2(sin(p.y*1.3+p.z*.7),sin(p.y*1.1+p.x*.8));if(p.y>texelFetch(wH,clamp(ivec2((e+o)/wv.w+256.),ivec2(0),ivec2(511)),0).r)return 0.;}}
#endif
  if(dO.x<.5)return 1.;${off?`p+=vec3(${off.map(v=>v.toFixed(3)).join()});`:'if(p.x>15000.)p+=vec3(-13614.,900.,0.);'}vec3 q=(p-vec3(-${F0}.,${Y0}.,-${F0}.))/${BR}.;ivec3 b=ivec3(floor(q));if(b.x<0||b.y<0||b.z<0||b.x>${GX-1}||b.y>${GY-1}||b.z>${GX-1})return 1.;
  vec4 i=texelFetch(dI,b,0);int id=int(i.r*255.+.5)+int(i.g*255.+.5)*256;if(id==0)return 1.;id--;
  vec3 a=vec3(float(id%${AX}),float((id/${AX})%${AY}),float(id/${AX*AY}));return texture(dV,(a*${P}.+(q-vec3(b))*16.+.5)/vec3(${AX*P}.,${AY*P}.,${AZ*P}.)).r;}
 float dq(vec3 p){return ds(p)<.5?1.:0.;}`;export const glsl=glslOf(false);
export function init(r){R=r}
// parts of the grid that belong to someone: f is positive where nothing may be taken, hit is told what has been carved
export const guards=[];
function open(){if(V)return;V=new Uint8Array(NB*PP).fill(255);IX=new Uint8Array(GX*GX*GY*2);ixT=new T.Data3DTexture(IX,GX,GY,GX);ixT.format=T.RGFormat;ixT.unpackAlignment=1;ixT.needsUpdate=true;FU.dI.value=ixT;tex=new T.Data3DTexture(new Uint8Array(AX*AY*AZ*PP).fill(255),AX*P,AY*P,AZ*P);tex.format=T.RedFormat;tex.type=T.UnsignedByteType;tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;R?.initTexture(tex);if(R){R.initTexture(ixT);tex.image.data=null}FU.dV.value=tex}
export const ready=()=>open();
const key=(i,j,k)=>(k*GY+j)*GX+i,idOf=(i,j,k)=>{if(i<0||j<0||k<0||i>=GX||j>=GY||k>=GX)return-1;const o=key(i,j,k)*2;return IX[o]+IX[o+1]*256-1};
export const brickAt=k=>[k%GX,(k/GX|0)%GY,k/(GX*GY)|0],brickKey=key;
// how much is left at a point, in metres: below nothing it is gone. The wave of the bomb is not counted here
export const AX0=15000,SX=13614,SY=900;
export function left(x,y,z){if(!D.on)return 3;if(x>AX0){x-=SX;y+=SY}const a=(x+F0)/BR,b=(y-Y0)/BR,c=(z+F0)/BR,i=Math.floor(a),j=Math.floor(b),k=Math.floor(c),id=idOf(i,j,k);if(id<0)return 3;let u=(a-i)*16,v=(b-j)*16,w=(c-k)*16;const p=Math.min(15,u|0),q=Math.min(15,v|0),r=Math.min(15,w|0),o=id*PP+(r*P+q)*P+p;u-=p;v-=q;w-=r;const f=o=>(V[o]*(1-u)+V[o+1]*u)*(1-v)+(V[o+P]*(1-u)+V[o+P+1]*u)*v;return((f(o)*(1-w)+f(o+P*P)*w)-127.5)/K}
export function gone(x,y,z,nw){if(!nw&&D.wave>0){const e=x-D.x,f=z-D.z;if(e*e+f*f<D.wave*D.wave&&y>limit(x,z))return true}return D.on&&left(x,y,z)<0}
// one point of the cloud by its number within a brick (may run over into the neighbours): used by break.js
export const point=(id,p,q,r)=>V[id*PP+(r*P+q)*P+p];export const raw=()=>V;export const brickId=(i,j,k)=>idOf(i,j,k);
// how wide one square of the map of the wave is: 4 m for the bomb, more for something greater
let CE=4;export const cell=v=>{CE=v};export const limit=(x,z)=>{const i=Math.floor((x-D.x)/CE)+256,j=Math.floor((z-D.z)/CE)+256;return i<0||j<0||i>511||j>511?1e9:LIM[j*512+i]};
// take something away. f(x,y,z): signed distance in metres, negative inside the shape that goes; or true/false for whole points
// low(x,z): nothing below this height goes, 1e9 leaves the column alone. Answers with how many points went
export function carve(x0,y0,z0,x1,y1,z1,f,low){if(x0>AX0){const g=f,l=low;x0-=SX;x1-=SX;y0+=SY;y1+=SY;f=g&&((x,y,z)=>g(x+SX,y-SY,z));low=l&&((x,z)=>l(x+SX,z)+SY)}open();let n=0;const gd=x0>5900&&guards.find(q=>x1>q.x0&&x0<q.x1&&z1>q.z0&&z0<q.z1);if(gd)gd.hit(x0,y0,z0,x1,y1,z1);const i0=Math.floor((x0-1.6+F0)/BR),i1=Math.floor((x1+1.6+F0)/BR),j0=Math.max(0,Math.floor((y0-1.6-Y0)/BR)),j1=Math.min(GY-1,Math.floor((y1+1.6-Y0)/BR)),k0=Math.floor((z0-1.6+F0)/BR),k1=Math.floor((z1+1.6+F0)/BR);
 for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){if(i<0||k<0||i>=GX||k>=GX)continue;const X0=i*BR-F0,Z0=k*BR-F0,a0=Math.max(0,Math.floor((x0-X0)/BS)-1),a1=Math.min(16,Math.ceil((x1-X0)/BS)+1),c0=Math.max(0,Math.floor((z0-Z0)/BS)-1),c1=Math.min(16,Math.ceil((z1-Z0)/BS)+1);if(a0>a1||c0>c1)continue;let lo=null;if(low){lo=new Float32Array(P*P);let m=1e9;for(let c=c0;c<=c1;c++)for(let a=a0;a<=a1;a++){const h=lo[c*P+a]=low(X0+a*BS,Z0+c*BS);if(h<m)m=h}if(m>1e8)continue}
  for(let j=j0;j<=j1;j++){const YB=j*BR+Y0,b0=Math.max(0,Math.floor((y0-YB)/BS)-1),b1=Math.min(16,Math.ceil((y1-YB)/BS)+1);if(b0>b1)continue;let id=idOf(i,j,k),ch=false;
   for(let c=c0;c<=c1;c++)for(let a=a0;a<=a1;a++){const x=X0+a*BS,z=Z0+c*BS,l=lo?lo[c*P+a]:-1e9;if(l>1e8)continue;for(let b=b0;b<=b1;b++){const y=YB+b*BS;let e;const o=id<0?255:V[id*PP+(c*P+b)*P+a];if(!o||y<l-3.2)continue;if(f){const v=f(x,y,z);if(v===true)e=-3.2;else if(v===false)continue;else e=v}else e=-3.2;if(l>-1e8)e=Math.max(e,l-y);if(gd&&e<3.2)e=Math.max(e,gd.f(x,y,z));if(e>=3.18)continue;const w=e<=-3.18?0:Math.round(127.5+e*K);if(w>=o)continue;if(id<0)id=take(i,j,k);V[id*PP+(c*P+b)*P+a]=w;if(o>127&&w<=127&&a<16&&b<16&&c<16)n++;ch=true}}
   if(ch){dirty.add(id);changed.add(key(i,j,k));if(a1>14&&idOf(i+1,j,k)>=0)changed.add(key(i+1,j,k));if(b1>14&&idOf(i,j+1,k)>=0)changed.add(key(i,j+1,k));if(c1>14&&idOf(i,j,k+1)>=0)changed.add(key(i,j,k+1))}}}
 if(n||dirty.size){arm();D.on=true;D.n+=n;FU.dO.value.x=1}return n}
function take(i,j,k){let id=used<NB?used:0;if(used++>=NB){let bd=-1;for(let n=0;n<56;n++){const q=Math.random()*NB|0,[a,,c]=own[q]>=0?brickAt(own[q]):[0,0,0],d=own[q]<0?1e9:Math.hypot(a*BR-3828-(D.ex||0),c*BR-3828-(D.ez||0));if(d>bd){bd=d;id=q}}}if(own[id]>=0){IX[own[id]*2]=IX[own[id]*2+1]=0;changed.add(own[id]);V.fill(255,id*PP,(id+1)*PP)}const q=own[id]=key(i,j,k);IX[q*2]=(id+1)&255;IX[q*2+1]=(id+1)>>8;ixD=true;dirty.add(id);return id}
const up=(t,w,h,x,y,z,a,b,c,fmt,data)=>{const gl=R.getContext(),q=R.properties.get(t).__webglTexture;if(!q)return false;R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_3D,q);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage3D(gl.TEXTURE_3D,0,x,y,z,a,b,c,fmt,gl.UNSIGNED_BYTE,data,0);return true};
// send what changed to the graphics card, a few kilobytes at a time
export function flush(){if(!R||!V||!dirty.size)return;const gl=R.getContext(),two=new Uint8Array(2);let n=0;const max=few?6:G1.load>1?6:G1.load?9:14;for(const id of dirty){if(n++>=max)break;if(!up(tex,0,0,(id%AX)*P,((id/AX|0)%AY)*P,(id/(AX*AY)|0)*P,P,P,P,gl.RED,V.subarray(id*PP,(id+1)*PP)))break;if(ixD&&own[id]>=0){const[i,j,k]=brickAt(own[id]);two[0]=(id+1)&255;two[1]=(id+1)>>8;up(ixT,0,0,i,j,k,1,1,1,gl.RG,two)}dirty.delete(id)}if(!dirty.size)ixD=false}
// the bomb: everything higher than a line drawn over the ground goes, as far out as the wave has come
export function wave(x,z,f){arm();D.x=x;D.z=z;LIM=new Float32Array(512*512);for(let j=0;j<512;j++)for(let i=0;i<512;i++)LIM[j*512+i]=f(x+(i-255.5)*CE,z+(j-255.5)*CE);const t=new T.DataTexture(LIM,512,512,T.RedFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;FU.wH.value.dispose();FU.wH.value=t;FU.wv.value.set(x,z,0,CE)}
export const reach=r=>{D.wave=r;FU.wv.value.z=r};
// everything in one part of the grid is whole again
export function healIn(x0,z0,x1,z1){if(!V)return;for(let id=0;id<Math.min(used,NB);id++){if(own[id]<0)continue;const[i,,k]=brickAt(own[id]),x=i*BR-F0,z=k*BR-F0;if(x+BR<=x0||x>=x1||z+BR<=z0||z>=z1)continue;IX[own[id]*2]=IX[own[id]*2+1]=0;changed.add(own[id]);V.fill(255,id*PP,(id+1)*PP);own[id]=-1;dirty.delete(id)}ixT.needsUpdate=true}
export function heal(){if(V){for(let id=0;id<Math.min(used,NB);id++)if(own[id]>=0)V.fill(255,id*PP,(id+1)*PP);own.fill(-1);IX.fill(0);ixT.needsUpdate=true}used=0;dirty.clear();changed.clear();D.on=false;D.n=0;D.wave=0;FU.dO.value.x=0;FU.wv.value.set(0,0,0,0);LIM=null}
// As long as nothing at all is broken, the shaders know nothing of holes: a surface that may have holes cannot hide what lies behind it before it is worked out
export const ARM={v:0,L:new Set()};export function arm(){if(ARM.v)return;ARM.v=1;for(const m of ARM.L)m.needsUpdate=true}
// ---- fitting it into materials that know nothing about it
const head0='#include <common>\nvarying vec3 vD;'+glsl,vert=s=>s.replace('#include <common>','#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec4 d_=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 d_=instanceMatrix*d_;
 #endif
 vD=(modelMatrix*d_).xyz;}`);
export function holes(m,off){ARM.L.add(m);const o=m.onBeforeCompile,head=off?'#include <common>\nvarying vec3 vD;\n'+glslOf(true,off):head0;m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);Object.assign(s.uniforms,FU);if(!ARM.v)return;s.vertexShader=vert(s.vertexShader);s.fragmentShader=s.fragmentShader.replace('#include <common>',head).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(dO.x+wv.z>.4&&'+(off?'ds(vD)<.44':'dq(vD)>.5')+')discard;')};m.customProgramCacheKey=()=>(ARM.v?'x':'')+(off?'m':'h')+(o?.toString().length||0);m.needsUpdate=true;return m}
export const depthM=holes(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}));
