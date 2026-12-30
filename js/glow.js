// The light of every torch and hearth indoors, worked out once into a small block of 3D texture round the player, which the rooms read with a single look.
// So a hall is lit from end to end and it costs the same however many flames there are.
import * as T from 'three';
import {lamps,mat} from './core.js';
const NX=48,NY=24,C=2.5,CY=1.75,W=NX*C,HY=NY*CY,RAD=17,buf=new Uint8Array(NX*NY*NX),acc=new Float32Array(NX*NY*NX),tex=new T.Data3DTexture(buf,NX,NY,NX);tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
export const DIM={value:1};const U={dim9:DIM,g9:{value:tex},lo9:{value:new T.Vector3(1e9,0,0)}};
export const glowMat=()=>{const m=mat(),f=m.onBeforeCompile,k=m.customProgramCacheKey;m.customProgramCacheKey=()=>k()+'g';m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler3D g9;uniform vec3 lo9;uniform float dim9;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 n=normalize(vN);if(dot(n,cameraPosition-vP)<0.)n=-n;vec3 q=(vP+n*1.3-lo9)/vec3(${W.toFixed(1)},${HY.toFixed(1)},${W.toFixed(1)}),e=min(q,1.-q);float k=min(min(e.x,e.z)*8.,e.y*6.);if(k>0.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.38)*texture(g9,q).r*min(k,1.)*dim9;}`)};return m};
let n0=-1,cx=1e9,cy=0,cz=0,wait=0;
export function glow(P,d){if((wait-=d)>0||P.ug)return;const mv=Math.abs(P.x-cx)>8||Math.abs(P.z-cz)>8||Math.abs(P.y-cy)>3.5;if(!mv&&lamps.length==n0)return;wait=.25;n0=lamps.length;cx=P.x;cy=P.y;cz=P.z;
 const x0=Math.round((P.x-W/2)/C)*C,y0=Math.round((P.y+3-HY/2)/CY)*CY,z0=Math.round((P.z-W/2)/C)*C;acc.fill(0);
 for(const l of lamps){if(l[3]!=1)continue;const a=(l[0]-x0)/C-.5,b=(l[1]-y0)/CY-.5,c=(l[2]-z0)/C-.5,r=RAD/C,ry=RAD*.7/CY;if(a<-r||a>NX+r||c<-r||c>NX+r||b<-ry||b>NY+ry)continue;
  for(let k=Math.max(0,Math.ceil(c-r));k<=Math.min(NX-1,c+r);k++)for(let j=Math.max(0,Math.ceil(b-ry));j<=Math.min(NY-1,b+ry);j++)for(let i=Math.max(0,Math.ceil(a-r));i<=Math.min(NX-1,a+r);i++){const q=(((i-a)/r)**2+((j-b)/ry)**2+((k-c)/r)**2);if(q<1){const s=1-q;acc[(k*NY+j)*NX+i]+=s*s*(.35+.65/(1+q*9))}}}
 for(let i=0;i<acc.length;i++)buf[i]=255*(1-Math.exp(-acc[i]*1.6));U.lo9.value.set(x0,y0,z0);tex.needsUpdate=true}
