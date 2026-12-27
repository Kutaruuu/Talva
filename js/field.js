// What has been blown away. The world is divided into 1.5 m blocks; a block that is gone is one bit.
// Shaders look the bit up and leave the pixel out, hitboxes ask the same question, so walls open exactly where they were hit.
import * as T from 'three';
export const BS=1.5,YH=112,Y0=-30;
const BW=matchMedia('(max-width:700px)').matches?12:24,NB=BW*BW,W=BW*16;
const one3=()=>{const t=new T.Data3DTexture(new Uint8Array(1),1,1,1);t.format=T.RedFormat;t.unpackAlignment=1;t.needsUpdate=true;return t},oneF=()=>{const t=new T.DataTexture(new Float32Array(1),1,1,T.RedFormat,T.FloatType);t.needsUpdate=true;return t};
const IX=new Uint8Array(160*160*2),ixT=new T.DataTexture(IX,160,160,T.RGFormat);ixT.unpackAlignment=1;ixT.needsUpdate=true;
export const FU={dI:{value:ixT},dV:{value:one3()},wH:{value:oneF()},dO:{value:new T.Vector4()},wv:{value:new T.Vector4()}};
export const D={on:false,wave:0,x:0,z:0,n:0};
// V: gone. V2: gone without leaving a broken edge (whole buildings that came down)
let V=null,V2=null,tex=null,R=null,LIM=null,own=new Int32Array(NB).fill(-1),used=0;const dirty=new Map();
export const glslOf=nw=>`${nw?'#define NOWAVE\n':''}uniform sampler2D dI;uniform highp sampler2D wH;uniform mediump sampler3D dV;uniform vec4 dO,wv;
 float dq(vec3 p){
#ifndef NOWAVE
  if(wv.z>0.){vec2 e=p.xz-wv.xy;if(dot(e,e)<wv.z*wv.z){vec2 o=.9*vec2(sin(p.y*1.3+p.z*.7),sin(p.y*1.1+p.x*.8));if(p.y>texelFetch(wH,clamp(ivec2((e+o)/wv.w+256.),ivec2(0),ivec2(511)),0).r)return 1.;}}
#endif
  if(dO.x<.5)return 0.;
  p+=.5*vec3(sin(p.y*1.7+p.z*.8),sin(p.x*1.1-p.z*1.3),sin(p.y*1.5+p.x*.9));
  ivec3 v=ivec3(floor(p/${BS}));ivec3 t=v>>1;ivec2 c=(t.xz>>4)+80;int y=t.y+${-Y0/3};if(c.x<0||c.y<0||c.x>159||c.y>159||y<0||y>${YH-1})return 0.;
  vec4 q=texelFetch(dI,c,0);int id=int(q.r*255.+.5)+int(q.g*255.+.5)*256;if(id==0)return 0.;id--;
  vec4 tx_=texelFetch(dV,ivec3((id%${BW})*16+(t.x&15),y,(id/${BW})*16+(t.z&15)),0);int b=int(tx_.r*255.+.5);ivec3 s=v&1;int e_=s.x+s.y*2+s.z*4;if(((b>>e_)&1)==0)return 0.;return ((int(tx_.g*255.+.5)>>e_)&1)==1?2.:1.;}`;export const glsl=glslOf(false);
export function init(r){R=r}
function open(){if(V)return;V=new Uint8Array(W*W*YH);V2=new Uint8Array(W*W*YH);tex=new T.Data3DTexture(new Uint8Array(W*W*YH*2),W,YH,W);tex.format=T.RGFormat;tex.type=T.UnsignedByteType;tex.minFilter=tex.magFilter=T.NearestFilter;tex.unpackAlignment=1;tex.needsUpdate=true;R?.initTexture(tex);if(R)tex.image.data=null;FU.dV.value=tex}
export const ready=()=>open();
const idOf=(i,j)=>{const k=(j*160+i)*2;return IX[k]+IX[k+1]*256-1};
// the same slight waviness as in the shader, so block edges are ragged instead of ruler-straight
export function gone(x,y,z,nw){
 if(!nw&&D.wave>0){const e=x-D.x,f=z-D.z;if(e*e+f*f<D.wave*D.wave&&y>limit(x,z))return true}
 if(!D.on)return false;const a=x+.5*Math.sin(y*1.7+z*.8),b=y+.5*Math.sin(x*1.1-z*1.3),c=z+.5*Math.sin(y*1.5+x*.9),vx=Math.floor(a/BS),vy=Math.floor(b/BS),vz=Math.floor(c/BS),tx=vx>>1,ty=(vy>>1)-Y0/3,tz=vz>>1,i=(tx>>4)+80,j=(tz>>4)+80;if(i<0||j<0||i>159||j>159||ty<0||ty>=YH)return false;const id=idOf(i,j);if(id<0)return false;
 return(V[((id/BW|0)*16+(tz&15))*W*YH+ty*W+(id%BW)*16+(tx&15)]>>((vx&1)+(vy&1)*2+(vz&1)*4)&1)==1}
// how wide one square of the map of the wave is: 4 m for the bomb, more for something greater
let CE=4;export const cell=v=>{CE=v};export const limit=(x,z)=>{const i=Math.floor((x-D.x)/CE)+256,j=Math.floor((z-D.z)/CE)+256;return i<0||j<0||i>511||j>511?1e9:LIM[j*512+i]};
// take away every block in a box for which f(x,y,z) agrees. Returns how many went
// low(x,z): the lowest height that may go in a column, 1e9 to leave the column alone
const lw=[0,0,0,0];export function carve(x0,y0,z0,x1,y1,z1,f,low,clean=1e9){open();let n=0;const a0=Math.floor(x0/3),a1=Math.floor(x1/3),b0=Math.max(0,Math.floor(y0/3)-Y0/3),b1=Math.min(YH-1,Math.floor(y1/3)-Y0/3),c0=Math.floor(z0/3),c1=Math.floor(z1/3);
 for(let c=c0;c<=c1;c++)for(let a=a0;a<=a1;a++){const i=(a>>4)+80,j=(c>>4)+80;if(i<0||j<0||i>159||j>159)continue;let mn=-1e9;if(low){mn=1e9;for(let s=0;s<4;s++){const q=lw[s]=low(a*3+(s&1?2.25:.75),c*3+(s&2?2.25:.75));if(q<mn)mn=q}if(mn>1e8)continue}let id=idOf(i,j),base=0,lo=999,hi=-1;if(id>=0)base=((id/BW|0)*16+(c&15))*W*YH+(id%BW)*16+(a&15);
  for(let b=b0;b<=b1;b++){let m=0;const yb=(b+Y0/3)*3;if(yb+3<mn)continue;const o=id>=0?V[base+b*W]:0,o2=id>=0?V2[base+b*W]:0,cy=yb+3>clean;if(o==255&&(!cy||o2==255))continue;let m2=0;for(let s=0;s<8;s++){const has=o>>s&1,cb=cy&&yb+(s&2?2.25:.75)>clean;if(has&&(!cb||o2>>s&1)||low&&yb+(s&2?2.25:.75)<=lw[(s&1)|(s>>1&2)])continue;if(!f||f(a*3+(s&1?2.25:.75),(b+Y0/3)*3+(s&2?2.25:.75),c*3+(s&4?2.25:.75))){if(!has)m|=1<<s;if(cb)m2|=1<<s}}if(!m&&!m2)continue;
   if(id<0){id=take(i,j);base=((id/BW|0)*16+(c&15))*W*YH+(id%BW)*16+(a&15)}V[base+b*W]=o|m;V2[base+b*W]=o2|m2;for(let s=m;s;s&=s-1)n++;if(b<lo)lo=b;if(b>hi)hi=b}
  if(hi>=0){const d=dirty.get(id);if(d){if(lo<d[0])d[0]=lo;if(hi>d[1])d[1]=hi}else dirty.set(id,[lo,hi])}}
 if(n){D.on=true;D.n+=n;FU.dO.value.x=1}return n}
function take(i,j){const id=used++%NB;if(own[id]>=0){IX[own[id]*2]=IX[own[id]*2+1]=0;clearBrick(id)}own[id]=j*160+i;IX[(j*160+i)*2]=(id+1)&255;IX[(j*160+i)*2+1]=(id+1)>>8;ixT.needsUpdate=true;return id}
function clearBrick(id){for(let z=0;z<16;z++)for(let y=0;y<YH;y++){const k=((id/BW|0)*16+z)*W*YH+y*W+(id%BW)*16;V.fill(0,k,k+16);V2.fill(0,k,k+16)}dirty.set(id,[0,YH-1])}
const tmp=new Uint8Array(16*16*YH*2);
// send what changed to the graphics card, a few kilobytes at a time
export function flush(){if(!dirty.size||!R)return;const gl=R.getContext(),h=R.properties.get(tex).__webglTexture;if(!h){dirty.clear();return}R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_3D,h);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 for(const[id,[lo,hi]]of dirty){const X=(id%BW)*16,Zz=(id/BW|0)*16,H=hi-lo+1;let k=0;for(let z=0;z<16;z++)for(let y=lo;y<=hi;y++){const o=(Zz+z)*W*YH+y*W+X;for(let i=0;i<16;i++){tmp[k++]=V[o+i];tmp[k++]=V2[o+i]}}gl.texSubImage3D(gl.TEXTURE_3D,0,X,lo,Zz,16,H,16,gl.RG,gl.UNSIGNED_BYTE,tmp,0)}dirty.clear()}
// the bomb: everything higher than a line drawn over the ground goes, as far out as the wave has come
export function wave(x,z,f){D.x=x;D.z=z;LIM=new Float32Array(512*512);for(let j=0;j<512;j++)for(let i=0;i<512;i++)LIM[j*512+i]=f(x+(i-255.5)*CE,z+(j-255.5)*CE);const t=new T.DataTexture(LIM,512,512,T.RedFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;FU.wH.value.dispose();FU.wH.value=t;FU.wv.value.set(x,z,0,CE)}
export const reach=r=>{D.wave=r;FU.wv.value.z=r};
export function heal(){for(let id=0;id<Math.min(used,NB);id++)if(own[id]>=0)clearBrick(id);own.fill(-1);used=0;IX.fill(0);ixT.needsUpdate=true;D.on=false;D.n=0;D.wave=0;FU.dO.value.x=0;FU.wv.value.set(0,0,0,0);LIM=null}
// ---- fitting it into materials that know nothing about it
const head='#include <common>\nvarying vec3 vD;'+glsl,vert=s=>s.replace('#include <common>','#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec4 d_=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 d_=instanceMatrix*d_;
 #endif
 vD=(modelMatrix*d_).xyz;}`);
export function holes(m){const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);Object.assign(s.uniforms,FU);s.vertexShader=vert(s.vertexShader);s.fragmentShader=s.fragmentShader.replace('#include <common>',head).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(dO.x+wv.z>.4&&dq(vD)>.5)discard;')};m.customProgramCacheKey=()=>'h'+(o?.toString().length||0);m.needsUpdate=true;return m}
export const depthM=holes(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}));
