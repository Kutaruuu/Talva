import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {trim,G,O,SZ,hy,sea,wx,wz,small,still,loadHeights,loadMini,flush,push,blocked,plats} from './core.js';
import * as B from './build.js';
import * as W from './world.js';
import {PLACES} from './places.js';
const $=i=>document.getElementById(i),say=m=>$('msg').textContent=m,fail=m=>{say(m);$('bar0').hidden=true};
let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:!small,powerPreference:'high-performance'})}catch(e){fail('這個瀏覽器無法顯示 3D，請換一個試試。');throw e}
const top=Math.min(devicePixelRatio,small?1.25:1.5);let pr=top;R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene(),fogC=new T.Color(0xb4b8b2);S.fog=new T.Fog(fogC,7800,20000);
const cam=new T.PerspectiveCamera(38,1,12,40000),ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.minDistance=45;ctl.maxDistance=12600;ctl.maxPolarAngle=1.5;ctl.zoomToCursor=true;ctl.autoRotateSpeed=.45;
const hemi=new T.HemisphereLight(0xdfe6ea,0x7a6a54,1.6),sun=new T.DirectionalLight(0xffe2b8,3.4);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1536:3072);S.add(hemi,sun,sun.target);
let U,tick,lod,grass,mode='fly',sunD=new T.Vector3(),shC=new T.Vector3(1e9,0,0),shE=0,col=new T.Color();
function shadow(c,e){if(Math.hypot(c.x-shC.x,c.z-shC.z)<e*.12&&Math.abs(e/shE-1)<.18)return;shC.copy(c);shE=e;sun.target.position.copy(c);sun.position.copy(c).addScaledVector(sunD,5200);const s=sun.shadow.camera;s.left=s.bottom=-e;s.right=s.top=e;s.near=200;s.far=11000;s.updateProjectionMatrix();sun.shadow.bias=-.00012-e*4e-7;sun.shadow.normalBias=Math.min(6,.12+e*.0016);sun.target.updateMatrixWorld();R.shadowMap.needsUpdate=true}
function light(v){const a=-2.55+v*2,k=Math.sin(v*Math.PI),el=.14+k*.8,lo=1-k;sunD.set(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)).normalize();sun.color.set(0xfff0d6).lerp(col.set(0xff9450),lo*.9);sun.intensity=3.6-lo*1.7;hemi.intensity=1.65-lo*.8;fogC.set(0xb4b8b2).lerp(col.set(0xb98468),lo*.8);
 if(U){U.sunD.value.copy(sunD);U.sunC.value.copy(sun.color);U.lum.value=1.05-lo*.35}G.U.night.value=T.MathUtils.smoothstep(lo,.55,.92);shE=0}
// ---- labels
let L=[],showL=true;const v=new T.Vector3(),lb=$('labels');
function labels(){PLACES.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.n;b.className=p.k;b.onclick=()=>go(i);lb.append(b);p.x=wx(p.px);p.z=wz(p.py);p.y=Math.max(0,hy(p.x,p.z));L.push({b,p,w:0,h:0,on:0});const o=document.createElement('option');o.value=i;o.textContent=p.n;$('go').append(o)});L.sort((a,b)=>a.p.r-b.p.r);size()}
const size=()=>L.forEach(l=>{l.w=l.b.offsetWidth;l.h=l.b.offsetHeight});
function hid(x,y,z){const c=cam.position;for(let i=1;i<46;i++){const f=(i/46)**1.7,X=x+(c.x-x)*f,Y=y+(c.y-y)*f,Z=z+(c.z-z)*f;if(Y>330)return false;if(hy(X,Z)>Y+3)return true}return false}
function place(full){const w=innerWidth,h=innerHeight,R0=[],wk=mode=='walk';if(full)for(const e of[document.querySelector('h1'),$('bar'),$('card'),$('map')]){const r=e.getBoundingClientRect();if(r.width)R0.push([r.left,r.top,r.right,r.bottom])}
 for(const l of L){const p=l.p,Y=p.y+p.up*(wk?.8:1);v.set(p.x,Y,p.z);const D=v.distanceTo(cam.position);v.project(cam);const x=(v.x+1)/2*w-l.w/2,y=(1-v.y)/2*h-l.h;
  if(full){const lim=wk?(p.k=='place'?(p.r>=4?200:800):0):p.r>=4?1500:p.r>=3?4200:p.r>2?3300:p.r==2?10500:3e4;let ok=showL&&v.z<1&&x>-20&&x<w-l.w+20&&y>0&&y<h-20&&D<lim&&!(p.k!='place'&&D<700)&&!(wk&&D<24)&&!hid(p.x,Y,p.z);
   if(ok)for(const r of R0)if(x<r[2]+3&&x+l.w>r[0]-3&&y<r[3]&&y+l.h>r[1]){ok=false;break}if(ok)R0.push([x,y,x+l.w,y+l.h]);if(ok!=l.on){l.on=ok;l.b.style.opacity=ok?1:0;l.b.style.pointerEvents=ok?'auto':'none';l.b.tabIndex=ok?0:-1}}
  if(l.on&&v.z>=1){l.on=false;l.b.style.opacity=0;l.b.style.pointerEvents='none'}if(l.on)l.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}}
// ---- flying camera
let tw=null;const move=(p,t)=>{tw={a:cam.position.clone(),b:p,c:ctl.target.clone(),d:t,t:still?1:0}};
function home(){const f=Math.max(1,1.32/cam.aspect);move(new T.Vector3(-330,4500*f,6100*f),new T.Vector3(180,0,180))}
const info=p=>{$('ct').textContent=p.n;$('cp').textContent=p.t;$('card').hidden=false};
function go(i){const p=PLACES[i];if(mode=='walk'){if(p.k=='sea')return;spawn(p.x,p.z,p);info(p);return}
 const d=p.d||(p.k=='place'?(p.r>=2.5?300:460):p.k=='sea'?2500:1900);info(p);const q=cam.position.clone().sub(ctl.target).setY(0).normalize(),c=new T.Vector3(p.x+q.x*d,p.y+d*.62,p.z+q.z*d);c.y=Math.max(c.y,hy(c.x,c.z)+60);move(c,new T.Vector3(p.x,p.y+(p.k=='place'?p.up*.35:0),p.z))}
// ---- first person
const P={x:0,y:0,z:0,vy:0,yaw:0,pitch:0,air:false,bob:0},keys={},joy={x:0,y:0};
const floor=(x,z,y)=>{let h=Math.max(hy(x,z),-1.05);for(const[a,b,w,d,r,t]of plats){const dx=x-a,dz=z-b,c=Math.cos(r),s=Math.sin(r);if(Math.abs(dx*c-dz*s)<w/2&&Math.abs(dx*s+dz*c)<d/2&&y>t-1.6)h=Math.max(h,t)}return h};
const dry=(x,z,y)=>floor(x,z,y)>-1||(hy(x,z)>-5&&sea(x,z)>-4);
function spawn(x,z,p){let b=null;for(let r=p&&p.r<4?p.sr||30:3;r<700&&!b;r+=5)for(let a=0;a<12;a++){const X=x+Math.sin(a*.524)*r,Z=z+Math.cos(a*.524)*r;if(sea(X,Z)>5&&hy(X,Z)>.4&&!blocked(X,Z,1.6)&&Math.abs(hy(X+2,Z)-hy(X-2,Z))<2.6){b=[X,Z];break}}
 if(!b){b=[wx(790),wz(1205)]}P.x=b[0];P.z=b[1];P.y=floor(P.x,P.z,1e9);P.vy=0;if(p){P.yaw=Math.atan2(-(x-P.x),-(z-P.z));P.pitch=.08}}
function walk(at){mode='walk';document.body.classList.add('walk');tw=null;ctl.enabled=false;$('card').hidden=true;let n=null,bd=420;for(const p of PLACES)if(p.k=='place'){const d=Math.hypot(p.x-ctl.target.x,p.z-ctl.target.z);if(d<bd){bd=d;n=p}}
 if(cam.position.distanceTo(ctl.target)>4500)n=PLACES.find(p=>p.n=='星月城');if(at){n=null;spawn(at.x,at.z)}else n?spawn(n.x,n.z,n):spawn(ctl.target.x,ctl.target.z);if(!n)P.yaw=Math.atan2(cam.position.x-ctl.target.x,cam.position.z-ctl.target.z);
 cam.fov=70;cam.near=.12;cam.far=16000;S.fog.near=900;S.fog.far=7600;U.f0.value=900;U.f1.value=7600;cam.updateProjectionMatrix();shE=0;place0();lock()}
function fly(){chart(false);mode='fly';document.body.classList.remove('walk');document.exitPointerLock?.();ctl.enabled=true;const f=Math.max(1,1.32/cam.aspect);cam.fov=38;cam.near=12;cam.far=40000;S.fog.near=7800*f;S.fog.far=20000*f;U.f0.value=7800*f;U.f1.value=20000*f;cam.updateProjectionMatrix();shE=0;grass(P,false);
 ctl.target.set(P.x,P.y,P.z);cam.position.set(P.x+Math.sin(P.yaw)*40,P.y+30,P.z+Math.cos(P.yaw)*40);move(new T.Vector3(P.x+Math.sin(P.yaw)*420,P.y+300,P.z+Math.cos(P.yaw)*420),ctl.target.clone())}
const lock=()=>{if(!matchMedia('(pointer:coarse)').matches)try{const q=R.domElement.requestPointerLock?.();q?.catch?.(()=>{})}catch{}};
const place0=()=>{cam.rotation.order='YXZ';cam.rotation.set(P.pitch,P.yaw,0);cam.position.set(P.x,P.y+1.72,P.z)};
let near=null;
// ---- 2D map (M): north stays up, only the arrow turns
let open=false;const mapX=x=>(x/3+1060)/2100*100,mapY=z=>(z/3+1190)/2400*100;
const M={z:1,x:0,y:0,pins:[]};
// zoom and pan by moving the picture; names keep their size and give way to more important ones
function mapDraw(){const b=$('sheet'),w=b.clientWidth,h=b.clientHeight;M.x=Math.max(0,Math.min(w*(M.z-1),M.x));M.y=Math.max(0,Math.min(h*(M.z-1),M.y));const q=$('plane').style;q.width=w*M.z+'px';q.height=h*M.z+'px';q.transform=`translate(${-M.x}px,${-M.y}px)`;const R0=[];
 for(const n of M.pins){const x=n.u*w*M.z-M.x,y=n.v*h*M.z-M.y,W=n.b.offsetWidth-6,H=n.b.offsetHeight-8;let ok=x>8&&x<w-8&&y>8&&y<h-8&&!(n.p.r>2&&M.z<1.9)&&!(n.p.r>=4&&M.z<3);if(ok)for(const r of R0)if(Math.abs(x-r[0])<(W+r[2])/2&&Math.abs(y-r[1])<(H+r[3])/2){ok=false;break}if(ok)R0.push([x,y,W,H]);n.b.style.visibility=ok?'visible':'hidden';n.b.style.left=x+'px';n.b.style.top=y+'px'}arrow()}
function zoom(k,cx,cy){const b=$('sheet'),z=Math.max(1,Math.min(6,M.z*k));cx??=b.clientWidth/2;cy??=b.clientHeight/2;M.x=(M.x+cx)/M.z*z-cx;M.y=(M.y+cy)/M.z*z-cy;M.z=z;mapDraw()}
function chart(v){if(v==open)return;open=v;$('chart').hidden=!v;for(const k in keys)keys[k]=0;if(v){document.exitPointerLock?.();if(!M.pins.length){PLACES.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.n;b.className=p.k;if(p.k=='sea')b.disabled=true;else b.onclick=()=>{chart(false);go(i);lock()};$('pins').append(b);M.pins.push({b,p,u:mapX(p.x)/100,v:mapY(p.z)/100})});const pr=n=>n.p.n=='王都'?0:n.p.k=='place'?n.p.r+(n.p.zone==60?1:0):n.p.k=='sea'?2.2:1.5;M.pins.sort((a,b)=>pr(a)-pr(b))}mapDraw()}else if(mode=='walk')lock()}
const arrow=()=>{const a=$('me'),b=$('sheet');a.style.left=mapX(P.x)/100*b.clientWidth*M.z-M.x+'px';a.style.top=mapY(P.z)/100*b.clientHeight*M.z-M.y+'px';a.style.transform=`translate(-50%,-50%) rotate(${-P.yaw}rad)`};
{const b=$('sheet');let d=null;b.addEventListener('wheel',e=>{e.preventDefault();const r=b.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});b.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;d=[e.pointerId,e.clientX,e.clientY];b.setPointerCapture(e.pointerId)});b.addEventListener('pointermove',e=>{if(d?.[0]!=e.pointerId)return;M.x-=e.clientX-d[1];M.y-=e.clientY-d[2];d[1]=e.clientX;d[2]=e.clientY;mapDraw()});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>d=null);$('zi').onclick=()=>zoom(1.6);$('zo').onclick=()=>zoom(1/1.6)}
// ---- drag the little person onto the land to drop in there
const ring=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe4694a,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide})),beam=new T.Mesh(new T.CylinderGeometry(.06,.06,1,8).translate(0,.5,0),ring.material);ring.renderOrder=beam.renderOrder=9;ring.visible=beam.visible=false;S.add(ring,beam);
const ray=new T.Raycaster(),ndc=new T.Vector2();
function ground(x,y){ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(ndc,cam);const o=ray.ray.origin,d=ray.ray.direction;let t=0;for(let i=0;i<500&&t<30000;i++){const X=o.x+d.x*t,Y=o.y+d.y*t,Z=o.z+d.z*t,h=Y-Math.max(0,hy(X,Z));if(h<.4)return{x:X,z:Z,y:Math.max(0,hy(X,Z)),t};if(d.y>=0&&Y>420)return null;t+=Math.max(.6,h*.45)}return null}
{const b=$('peg'),g=$('ghost');let id=null,hit=null,sx=0,sy=0,mv=false;const end=()=>{id=null;g.hidden=true;ring.visible=beam.visible=false;document.body.classList.remove('drag')};
 b.addEventListener('pointerdown',e=>{if(mode!='fly')return;e.preventDefault();id=e.pointerId;b.setPointerCapture(id);sx=e.clientX;sy=e.clientY;mv=false;hit=null;tw=null;ctl.autoRotate=false;$('rot').setAttribute('aria-pressed',false)});
 b.addEventListener('pointermove',e=>{if(e.pointerId!=id)return;if(!mv&&Math.hypot(e.clientX-sx,e.clientY-sy)<6)return;mv=true;document.body.classList.add('drag');g.hidden=false;g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;hit=ground(e.clientX,e.clientY);const ok=hit&&sea(hit.x,hit.z)>3&&hit.y>.3;if(!ok)hit=null;g.classList.toggle('no',!ok);ring.visible=beam.visible=!!ok;
  if(ok){const k=Math.max(1.2,hit.t*.016);ring.position.set(hit.x,hit.y+k*.08,hit.z);ring.scale.setScalar(k);beam.position.copy(ring.position);beam.scale.set(k,k*3,k);let n='',bd=1e9;for(const p of PLACES){if(p.k=='sea')continue;const d=Math.hypot(p.x-hit.x,p.z-hit.z),r=p.k=='place'?p.zone||150:700,q=d/r;if(q<1&&q<bd){bd=q;n=p.n}}$('gn').textContent=n}else $('gn').textContent=''});
 b.addEventListener('pointerup',e=>{if(e.pointerId!=id)return;const h=hit,m=mv;end();if(!m){const t=$('tip');t.classList.remove('in');void t.offsetWidth;t.classList.add('in')}else if(h)walk(h)});b.addEventListener('pointercancel',end)}
function step(dt){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}
 const run=keys.ShiftLeft||keys.ShiftRight||$('run').getAttribute('aria-pressed')=='true',wet=hy(P.x,P.z)<-.2,sp=(run?27:8)*(wet?.55:1),n=Math.ceil(sp*dt/.6)||1;
 for(let i=0;i<n;i++){const k=sp*dt/n,o={x:P.x,z:P.z},q={x:P.x+(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)*k,z:P.z+(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)*k};push(q,.55);push(q,.55);const go=(x,z)=>dry(x,z,P.y)&&floor(x,z,P.y)-floor(o.x,o.z,P.y)<Math.max(.35,Math.hypot(x-o.x,z-o.z)*1.7);
  if(go(q.x,q.z)){P.x=q.x;P.z=q.z}else if(go(q.x,o.z))P.x=q.x;else if(go(o.x,q.z))P.z=q.z}
 const g=floor(P.x,P.z,P.y);if(keys.Space&&!P.air){P.vy=6.4;P.air=true}if(P.air){P.vy-=17*dt;P.y+=P.vy*dt;if(P.y<=g){P.y=g;P.air=false;P.vy=0}}else if(P.y-g>1.2)P.air=true;else P.y+=(g-P.y)*Math.min(1,dt*16);
 if(m>.05&&!P.air)P.bob+=dt*(run?13:8.5);place0();if(!still)cam.position.y+=Math.sin(P.bob)*(m>.05?.045:.0);}
function here(){let b=null,bd=1e9;for(const p of PLACES){if(p.k!='place')continue;const d=Math.hypot(p.x-P.x,p.z-P.z),r=p.r>=4?26:p.zone||110;if(d<r&&d/r<bd){bd=d/r;b=p}}if(b&&b!=near){const t=$('toast');t.textContent=b.n;t.classList.remove('in');void t.offsetWidth;t.classList.add('in')}near=b;
 const k=1500,m=$('map');m.firstElementChild.style.backgroundPosition=`${-((P.x-O)/SZ*k-m.clientWidth/2)}px ${-((P.z-O)/SZ*k-m.clientHeight/2)}px`;m.lastElementChild.style.transform=`rotate(${-P.yaw}rad)`}
// ---- controls
$('go').onchange=e=>{if(e.target.value!=='')go(+e.target.value);e.target.value='';e.target.blur()};$('home').onclick=()=>{$('card').hidden=true;home()};$('cx').onclick=()=>$('card').hidden=true;$('walk').onclick=()=>{$('walk').blur();mode=='walk'?fly():walk()};
const tog=(b,f)=>b.onclick=()=>{const v=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',v);f(v);b.blur()};tog($('lab'),v=>showL=v);tog($('rot'),v=>ctl.autoRotate=v);tog($('run'),()=>{});$('mapb').onclick=()=>{$('mapb').blur();chart(!open)};$('map').onclick=()=>chart(true);$('chx').onclick=()=>chart(false);$('chart').onclick=e=>{if(e.target==$('chart'))chart(false)};$('sun').oninput=e=>light(e.target.value/100);
addEventListener('keydown',e=>{if(mode!='walk')return;if(e.code=='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){chart(!open);return}if(e.code=='Escape'&&open){chart(false);return}if(e.target.matches?.('select,input'))return;keys[e.code]=1;if(/^(Space|Arrow)/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const cv=R.domElement,turn=(x,y,k)=>{P.yaw-=x*k;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-y*k))};let drag=null;
cv.addEventListener('pointerdown',e=>{tw=null;if(mode!='walk')return;if(e.pointerType=='mouse'&&!document.pointerLockElement)lock();drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('wheel',()=>tw=null,{passive:true});
addEventListener('pointermove',e=>{if(mode!='walk')return;if(document.pointerLockElement==cv)turn(e.movementX,e.movementY,.0022);else if(drag?.id==e.pointerId){turn(e.clientX-drag.x,e.clientY-drag.y,.005);drag.x=e.clientX;drag.y=e.clientY}});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(drag?.id==e.pointerId)drag=null});
{const j=$('joy'),k=j.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!=id)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joy.x=x;joy.y=y;k.style.transform=`translate(${x*34}px,${y*34}px)`},up=e=>{if(e.pointerId!=id)return;id=null;joy.x=joy.y=0;k.style.transform=''};j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)});j.addEventListener('pointermove',mv);j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up)}
const fit=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();const f=Math.max(1,1.32/cam.aspect);ctl.maxDistance=12600*f;if(mode=='fly'&&U){U.f0.value=S.fog.near=7800*f;U.f1.value=S.fog.far=20000*f}size();if(open)mapDraw()};addEventListener('resize',fit);
let last=0,fr=0,slow=0,quick=0;function draw(now){const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now;if(!still)G.U.t.value+=dt;const t=G.U.t.value;
 if(mode=='walk'){step(dt);if(fr%6==0)here();if(open)arrow();shadow(new T.Vector3(P.x-Math.sin(P.yaw)*70,P.y,P.z-Math.cos(P.yaw)*70),small?110:170);grass(P,true)}
 else{if(tw){tw.t=Math.min(1,tw.t+dt/1.6);const k=tw.t<.5?4*tw.t**3:1-((-2*tw.t+2)**3)/2;cam.position.lerpVectors(tw.a,tw.b,k);ctl.target.lerpVectors(tw.c,tw.d,k);if(tw.t>=1)tw=null}ctl.update(dt);ctl.target.y=Math.max(-40,Math.min(300,ctl.target.y));const g=Math.max(0,hy(cam.position.x,cam.position.z))+16;if(cam.position.y<g)cam.position.y=g;
  const d=cam.position.distanceTo(ctl.target);shadow(new T.Vector3(ctl.target.x,0,ctl.target.z),Math.max(240,Math.min(4100,d*.8)));const nr=Math.max(2,Math.min(60,d*.01));if(Math.abs(nr/cam.near-1)>.2){cam.near=nr;cam.updateProjectionMatrix()}}
 const busy=lod(cam.position,mode=='walk'?2:1);if(fr%10==0){W.swap(cam.position,mode=='walk');trim(cam.position,small?700:1500)}tick(t,dt,cam.position);R.render(S,cam);place(fr%8==0);fr++;
 // step the quality down if this device can't keep up
 if(!busy&&fr>90&&dt>.036){if(++slow>50&&pr>.7){pr=Math.max(.7,pr*.8);R.setPixelRatio(pr);fit();W.lodScale(.82);quick=0;slow=0}}else{slow=Math.max(0,slow-.5);if(dt<.019&&pr<top&&++quick>900){pr=Math.min(top,pr*1.15);R.setPixelRatio(pr);fit();quick=0}}}
const tex=(u,c)=>new T.TextureLoader().loadAsync(u).then(t=>{t.anisotropy=8;if(c)t.colorSpace=T.SRGBColorSpace;done();return t});
let dn=0;const done=()=>{$('bar1').style.width=++dn/8*100+'%'},rest=()=>new Promise(r=>setTimeout(r,20));
try{const[,,al,nm,w]=await Promise.all([loadHeights(done),loadMini().then(done),tex('albedo.jpg',1),tex('normal.jpg'),fetch('world.json').then(r=>r.json()).then(j=>{done();return j})]);
 say('正在築起大陸…');await rest();U=W.water(S,fogC);lod=W.terrain(S,al,nm);done();
 say('正在建造城池…');await rest();B.capital(w);B.castle(610,484,46,{r:0,keep:2.6,rc:0xe6ecef,rf:10});B.castle(905,768,38,{r:-1.4,keep:1.8,rc:0x4f8a86,rf:11});B.castle(1210,1030,38,{r:0,keep:1.8});B.castle(1212,1205,46,{r:0,rc:0x5a6f7e,rf:2});B.castle(1232,1370,46,{r:0,rc:0xd2a24e,rf:12});B.castle(1178,520,40,{r:0,keep:2,rc:0x5a6f7e,rf:2});B.marks(w.marks);B.keepTower(897,1465);B.keepTower(398,1332,1);B.mine(715,1465);B.mango(w);B.bandits();B.ruins(ruinList(w));B.docks(w.docks);
 northWall();done();
 say('正在安頓居民…');await rest();W.houses(S,w);w.towns.forEach(([x,z,,c,k])=>{if(k==0&&c>13)for(let i=0;i<20;i++){const X=x+Math.cos(i*.9)*(3+i*.8),Z=z+Math.sin(i*.9)*(3+i*.8);if(sea(X,Z)>4&&!blocked(X,Z,2.4)){B.well(X,Z);break}}});for(const[a,b]of[[930,740],[1245,600],[1262,1010],[1830,1050]]){let bs=null,bd=1e9;for(let i=-30;i<31;i++)for(let j=-30;j<31;j++){const X=wx(a)+i*6,Z=wz(b)+j*6,s=sea(X,Z),d=Math.hypot(i,j);if(s>12&&s<26&&hy(X,Z)>1&&d<bd&&!blocked(X,Z,8)){bd=d;bs=[X,Z]}}if(bs)B.lighthouse(...bs)}W.blades(S);W.plants(S,w);grass=W.grass(S);tick=W.life(S,w,B.flags);flush(S);
 labels();light(.3);fit();home();cam.position.copy(tw.b);ctl.target.copy(tw.d);tw=null;document.fonts?.ready.then(size);done();
 R.setAnimationLoop(draw);window.__w={R,cam,ctl,draw,go,walk,fly,spawn,P,S,light,PLACES,keys,mode:()=>mode};requestAnimationFrame(()=>{$('load').style.opacity=0;$('load').style.pointerEvents='none';setTimeout(()=>$('load')?.remove(),700)})}
catch(e){console.error(e);fail('地圖載入失敗，請重新整理。')}
function ruinList(w){const D=W.i16(w.ruins),a=[];for(let i=0;i<w.nr;i++){const k=i*5;a.push([D[k]/4,D[k+1]/4,D[k+2]/100,D[k+3],D[k+4]/10])}return a}
function northWall(){const n=[[492,772],[560,778],[640,768],[712,757],[830,754],[893,764]].map(p=>[wx(p[0]),wz(p[1])]),g=[[wx(712),wz(757)]];g[0][0]+=14;for(let i=0;i<n.length-1;i++){B.wall(...n[i],...n[i+1],24,8,g);const p=n[i];if(i!=3)B.tower(p[0],hy(...p),p[1],8,34,1,0x5a6f7e);const q=[(n[i][0]+n[i+1][0])/2,(n[i][1]+n[i+1][1])/2];if(Math.hypot(q[0]-g[0][0],q[1]-g[0][1])>40)B.tower(q[0],hy(...q),q[1],6,31,0)}}
