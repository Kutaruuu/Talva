// Clear days, grey ones, fog, rain and now and then a thunderstorm. It is worked out from the clock, so everybody stands in the same weather.
// All drops are one mesh that travels with the eye and is moved by the graphics card alone; a small map of what lies overhead keeps it dry indoors.
import * as T from 'three';
import {small,col} from './core.js';
import {Z} from './mode.js';
import * as SFX from './sfx.js';
//            clouds, fog, rain, thunder
const KIND={clear:[0,0,0,0],grey:[.75,.12,0,0],mist:[.6,.9,0,0],rain:[.9,.45,.7,0],storm:[1,.6,1,1]},SLOT=300,EASE=45;
const h1=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)},kindOf=s=>{const h=h1(s);return h<.24?'clear':h<.3?'grey':h<.37?'mist':h<.52?'rain':'storm'};
export const PICK=['','clear','grey','mist','rain','storm'];
export const WX={c:0,f:0,r:0,s:0,snow:0,ug:0,flash:0,kind:'clear',force:null,cover:false,note(){return Math.random()<.55?'':WX.s>.6&&WX.r>.4?'storm':WX.r>.25?WX.snow>.5?'snowing':'rain':WX.f>.6?'mist':''}};
export const skyAt=(now=Date.now())=>{const t=now/1000,s=Math.floor(t/SLOT),k=Math.min(1,(t-s*SLOT)/EASE),e=k*k*(3-2*k),a=KIND[kindOf(s-1)],b=KIND[kindOf(s)];return[b.map((v,i)=>a[i]+(v-a[i])*e),kindOf(s)]};
// what it does to the light. Called at the end of light()
const GREY=new T.Color(),NIGHT=new T.Color(0x0d141c);
export function shade(sun,hemi,fogC,U,night){const c=WX.c;WX.h0=hemi.intensity;if(U?.ovc)U.ovc.value=c;if(c<.01)return;sun.intensity*=1-.74*c;hemi.intensity*=1-.27*c;WX.h0=hemi.intensity;fogC.lerp(GREY.set(0x8d969b).lerp(NIGHT,night),.62*c);if(U){U.sunC.value.multiplyScalar(1-.9*c);U.lum.value*=1-.26*c}}
export function haze(f){const k=WX.f;if(k<.01)return;f.near=f.near*Math.pow(1-k,2)+3*k;f.far=Math.pow(f.far,1-k)*Math.pow(150,k)}
export function weather(S,X){const{P,SET,cam}=X,N=32,CELL=1.5,D=new Float32Array(N*N).fill(-999),ST=new Int32Array(N*N*2).fill(1e9),tex=new T.DataTexture(D,N,N,T.RedFormat,T.FloatType);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true;
 const MAX=small?1500:4800,U={t:{value:0},eye:{value:new T.Vector3()},H:{value:tex},wind:{value:new T.Vector2(1.6,.7)},snow:{value:0},lum:{value:1},a:{value:1}},quad=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3));g.setIndex([0,1,2,0,2,3]);return g},rnd=n=>{const a=new Float32Array(n*4);for(let i=0;i<a.length;i++)a[i]=Math.random();return new T.InstancedBufferAttribute(a,4)};
 const HEAD='attribute vec4 q;uniform float t,snow;uniform vec3 eye;uniform vec2 wind;uniform sampler2D H;varying float A;varying vec2 uv9;float top(vec2 p){return texture2D(H,(floor(p/1.5)+.5)/32.).r;}\n',opt={transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U};
 const gR=quad();gR.setAttribute('q',rnd(MAX));const R=new T.Mesh(gR,new T.ShaderMaterial({...opt,vertexShader:HEAD+`void main(){vec3 b=vec3(30.,18.,30.);float v=mix(19.+6.*q.w,1.5+.8*q.w,snow);vec3 p=q.xyz*b;p.y-=t*v;p.xz+=wind*t*mix(1.,.6,snow);p.xz+=snow*vec2(sin(t*.9+q.w*40.),cos(t*.7+q.w*60.))*.6;p=mod(p-eye+b*.5,b)-b*.5+eye;
  vec3 f=normalize(vec3(-wind.x,v,-wind.y)),e=normalize(eye-p),s=normalize(cross(f,e));float d=length(p.xz-eye.xz);A=smoothstep(15.,10.,d)*smoothstep(.6,2.2,d);uv9=position.xy;
  vec3 w=p+s*position.x*mix(.016+.0011*d,.05+.03*q.w,snow)+mix(f,cross(e,s),snow)*position.y*mix(.55+.5*q.w,.05+.03*q.w,snow);if(p.y<top(p.xz)+.05)w=vec3(0.,-9999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`precision highp float;uniform float lum,snow,a;varying float A;varying vec2 uv9;void main(){float k=snow>.5?smoothstep(.5,.2,length(vec2(uv9.x,uv9.y-.5))):1.-abs(uv9.x)*1.4;gl_FragColor=vec4(mix(vec3(.72,.8,.87),vec3(.95,.97,1.),snow)*lum,A*k*a*mix(.5,.9,snow));}`}));
 const NS=small?90:320,gS=quad();gS.setAttribute('q',rnd(NS));const Q=new T.Mesh(gS,new T.ShaderMaterial({...opt,vertexShader:HEAD+`float h(float n){return fract(sin(n)*43758.5453);}void main(){float u=t*2.4+q.w*7.,n=floor(u),k=fract(u);vec2 o=vec2(h(n*1.7+q.x*91.),h(n*2.3+q.y*57.))*30.;vec2 p=mod(o-eye.xz+15.,30.)-15.+eye.xz;float y=top(p);float d=length(p-eye.xz);A=(1.-k)*smoothstep(15.,9.,d);uv9=vec2(position.x*2.,position.y*2.-1.);float r=.05+.2*k;vec3 w=vec3(p.x+uv9.x*r,y+.05,p.y+uv9.y*r);if(y<eye.y-14.||y>eye.y+3.)w=vec3(0.,-9999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`precision highp float;uniform float lum,a;varying float A;varying vec2 uv9;void main(){float r=length(uv9),k=smoothstep(1.,.86,r)*smoothstep(.55,.8,r);if(k<.02)discard;gl_FragColor=vec4(vec3(.78,.85,.9)*lum,A*k*a*.42);}`}));
 for(const m of[R,Q]){m.frustumCulled=false;m.visible=false;m.renderOrder=6;S.add(m)}
 // how high the topmost thing stands over every spot nearby. A few spots are looked at in every frame
 let at=0,far=0;const look=(i,wx,wz)=>{D[i]=P.ug?P.y-3:X.floor((wx+.5)*CELL,(wz+.5)*CELL,5000);ST[i*2]=wx;ST[i*2+1]=wz};
 function roofs(){const px=Math.floor(cam.position.x/CELL),pz=Math.floor(cam.position.z/CELL),m=v=>((v%N)+N)%N;let n=small?26:64,ch=0;for(let k=0;k<N*N&&n>0;k++){const i=(at+k)%(N*N),wx=px+((m((i%N)-px)+N/2)%N)-N/2,wz=pz+((m((i/N|0)-pz)+N/2)%N)-N/2;if(ST[i*2]!=wx||ST[i*2+1]!=wz){look(i,wx,wz);n--;ch=1}else if(k<4){look(i,wx,wz);n--;ch=1}}at=(at+4)%(N*N);if(ch)tex.needsUpdate=true;const h=D[m(pz)*N+m(px)];WX.cover=h>cam.position.y+.4}
 let t=0,bolt=-1,boomT=0,fog9=0,c9=0;
 function tick(d,inn){t+=d;const set=WX.force||PICK[X.pick()],off=!set&&Z.on,[v,kind]=set?[KIND[set],set]:skyAt(X.clock()),E=1-Math.exp(-d*(off||set?1.4:.8));WX.kind=off?'clear':kind;['c','f','r','s'].forEach((k,i)=>{WX[k]+=((off?0:v[i])-WX[k])*E;if(WX[k]<.002&&(off||!v[i]))WX[k]=0});
  // the far north gets snow; over the desert it hardly ever comes down
  const g=col(P.x,P.z);let wh=0;for(const[a,b]of[[0,0],[130,0],[-130,0],[0,130],[0,-130],[90,90],[-90,-90],[90,-90],[-90,90]]){const q=col(P.x+a,P.z+b);if(q[2]>168)wh++}const dry=g[0]-g[2]>70?.25:1;WX.snow+=((wh>3?1:0)-WX.snow)*Math.min(1,d*.7);WX.dry=(WX.dry??1)+(dry-(WX.dry??1))*Math.min(1,d*.5);
  if(Math.abs(WX.f-fog9)>.0015){fog9=WX.f;X.fog()}if(Math.abs(WX.c-c9)>.02||WX.c==0&&c9>0){c9=WX.c;X.light()}
  const wetIn=P.swim&&cam.position.y<0||P.cave,r=wetIn?0:P.ug?!Z.on?.3:0:WX.r*WX.dry,on=r>.03;R.visible=on;Q.visible=on&&WX.snow<.5;
  if(on){roofs();gR.instanceCount=Math.round(MAX*Math.min(1,SET.fx)*Math.min(1,r));gS.instanceCount=Math.round(NS*Math.min(1,SET.fx)*Math.min(1,r));U.t.value=t%3600;U.eye.value.copy(cam.position);U.snow.value=P.ug?0:WX.snow>.5?1:0;U.lum.value=P.ug?.55:Math.max(.22,1-.8*X.night())+WX.flash*.8;const w=P.ug?0:1.4+3.6*WX.s;U.wind.value.set(w*.9,w*.42)}
  SFX.rain(on&&WX.snow<.5?r*(P.ug?.5:1):0,WX.cover&&!P.ug||inn);
  // lightning, and the thunder after it. The time of each is in the clock as well
  if(WX.s>.5&&!P.ug&&!P.cave){const T9=X.clock()/1000,b=Math.floor(T9/6.5);if(b!=bolt){bolt=b;if(h1(b*3.3)<.42){WX.flash=1;boomT=.5+h1(b*7.7)*3.6;far=boomT}}}
  if(WX.flash>0){WX.flash=Math.max(0,WX.flash-d*(WX.flash>.55&&WX.flash<.7?9:3.2));if(WX.h0!==undefined)X.hemi.intensity=WX.h0+WX.flash*(inn?.5:2.6)}
  if(boomT>0&&(boomT-=d)<=0)SFX.play('thunder',Math.max(.35,1.15-far*.18))}
 return{tick,R,Q,D}}
