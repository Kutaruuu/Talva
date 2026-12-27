// Other visitors. Positions travel through public MQTT relays over WebSocket, so the page itself needs no server.
import * as T from 'three';
import {Buf,into,box,cyl,blob,tube,dome,patch} from './core.js';
const HOSTS=window.TALVA_RELAYS||['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],ROOM='talva-kutaruuu/v1/p/',ID=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
export const peers=new Map();export const me={id:ID,name:'',on:false,look:[0,0,0,0,0]};
export const world={c:[0,0],l:[0,0],s:[0,0],p:[0,0],r:[0,0],n:[0,0],z:[0,0],g:[0,0],j:[0,0],f:[0,0],d:[0,0]};let onworld=()=>{};
const take=(k,v,hi)=>{if(!Array.isArray(v)||!num(v[0],hi)||!num(v[1],1e14)||v[1]<=world[k][1]||v[1]>Date.now()+5000)return;world[k]=[v[0],v[1]];onworld(k)};
export const offline=f=>{onworld=f};
export function change(k,v){world[k]=[v,Date.now()];onworld(k);cast(JSON.stringify({w:1,...share()}))}
// short names on the wire that do not collide with the position fields; untouched ones are left out
const share=()=>{const o={c:world.c,l:world.l};if(world.s[1])o.s2=world.s;if(world.p[1])o.p=world.p;if(world.r[1])o.r2=world.r;if(world.n[1])o.n2=world.n;if(world.z[1])o.z2=world.z;if(world.g[1])o.g2=world.g;if(world.j[1])o.j2=world.j;if(world.f[1])o.f2=world.f;if(world.d[1])o.d2=world.d;return o};
export const clock=()=>Date.now();
const enc=new TextEncoder(),dec=new TextDecoder(),str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pkt=(h,b)=>{let n=b.length;const l=[];do{let d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return new Uint8Array([h,...l,...b])};
const conns=[];let onchange=()=>{};
export const latency=()=>{let b=null;for(const c of conns)if(c.up&&c.ms!=null&&(b===null||c.ms<b))b=c.ms;return b===null?null:Math.max(1,Math.round(b))};
export const online=()=>conns.some(c=>c.up);
function connect(url,c={wait:2000}){if(!conns.includes(c))conns.push(c);let ws,buf=new Uint8Array(0),ping;try{ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';c.ws=ws;
 ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2|4,0,45,...str('talva'+ID+Math.floor(Math.random()*1e6).toString(36)),...str(ROOM+ID),...str('{"off":1}')]));
 ws.onmessage=e=>{const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length);n.set(buf);n.set(a,buf.length);buf=n;for(;;){let i=1,len=0,m=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*m;m*=128}while(b&128&&i<5);if(buf.length<i+len)return;const t=buf[0]>>4,d=buf.subarray(i,i+len);
   if(t==2){if(d[1]){ws.close();return}c.up=true;c.wait=2000;ws.send(pkt(0x82,[0,1,...str(ROOM+'+'),0]));const beat=()=>{if(ws.readyState==1){if(c.t0&&performance.now()-c.t0>9000)c.ms=null;c.t0=performance.now();ws.send(new Uint8Array([0xc0,0]))}};ping=setInterval(beat,4000);beat();onchange()}
   else if(t==13&&c.t0){const v=performance.now()-c.t0;c.ms=c.ms==null?v:c.ms*.6+v*.4;c.t0=0}
   else if(t==3&&len<1200){const k=d[0]<<8|d[1];got(dec.decode(d.subarray(2,2+k)),dec.decode(d.subarray(2+k)))}
   buf=buf.slice(i+len)}};
 ws.onclose=()=>{clearInterval(ping);c.up=false;onchange();c.wait=Math.min(60000,c.wait*1.8);setTimeout(()=>connect(url,c),c.wait)};ws.onerror=()=>{}}
const num=(v,m)=>typeof v=='number'&&isFinite(v)&&Math.abs(v)<m;
export const clean=(s,n=16)=>String(s??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
// anything can arrive on a public relay, so every field is checked before use
function got(topic,text){const id=topic.slice(ROOM.length);if(id==ID||!/^[0-9a-f]{12}$/.test(id))return;let o;try{o=JSON.parse(text)}catch{return}if(!o||typeof o!='object')return;take('c',o.c,1e4);take('l',o.l,2);take('s',o.s2,30);take('p',o.p,2);take('r',o.r2,1e7);take('n',o.n2,1e7);take('z',o.z2,1e4);take('g',o.g2,2);take('j',o.j2,1e7);take('f',o.f2,2);take('d',o.d2,1e7);if(o.w)return;if(o.off){drop(id);return}const n=clean(o.n);if(!n||!num(o.x,30000)||!num(o.y,3000)||!num(o.z,15000)||!num(o.r,1e4)||!num(o.q,1e14))return;let p=peers.get(id);
 if(!p){if(peers.size>=60)return;p={id,x:o.x,y:o.y,z:o.z,r:o.r,q:-1,sway:0};peers.set(id,p);p.hue=parseInt(id.slice(0,4),16)%360}if(o.q<=p.q)return;p.q=o.q;const nw=p.name!=n;p.name=n;p.tx=o.x;p.ty=o.y;p.tz=o.z;p.tr=o.r;p.s=o.s|0;p.g=Array.isArray(o.g)&&o.g.length==9&&o.g.every((v,i)=>num(v,[1e4,1e4,1e8,1e8,1e5,1e9,2,9,1e4][i])&&v>=0)?o.g:null;p.rdy=num(o.h,1e4)?o.h:0;p.ms=num(o.ms,1e5)&&o.ms>0?o.ms:null;p.dd=Array.isArray(o.d)&&o.d.length==3&&o.d.every((v,i)=>num(v,[1e4,1e4,40][i])&&v>=0)?o.d:null;p.ct=num(o.ct,1e7)&&o.ct>=0?Math.floor(o.ct):0;p.cv=Array.isArray(o.cv)&&o.cv.length==2&&o.cv.every(v=>num(v,1e5)&&v>=0)?o.cv:null;p.fw=num(o.w3,12)?o.w3:0;if(Array.isArray(o.k)&&o.k.length==6&&o.k.every((v,i)=>num(v,[8e3,8e3,1e4,8,1e4,1e7][i]))){p.k=o.k;p.kt=performance.now();p.j=/^[0-9a-f]{12}$/.test(o.j)?o.j:''}p.bl=Array.isArray(o.b)&&o.b.length<4&&o.b.every(q=>Array.isArray(q)&&q.length==5&&q.every((v,i)=>num(v,[1e7,3e4,3e3,3e4,30][i])))?o.b:null;const a=Array.isArray(o.a)?LOOK.map((m,i)=>Math.max(0,Math.min(m-1,o.a[i]|0))):[0,0,0,0,0];if(p.look+''!=a+''){p.look=a;p.m?.removeFromParent();p.m=null}p.at=performance.now();if(nw)onchange();me.hear?.(p,o)}
function drop(id){const p=peers.get(id);if(!p)return;p.m?.removeFromParent();p.b?.remove();p.c?.remove();p.d?.remove();peers.delete(id);onchange()}
export function start(cb,cw){onchange=cb;onworld=cw;HOSTS.forEach(h=>connect(h));addEventListener('pagehide',()=>send(null));setInterval(()=>{const n=performance.now();for(const p of peers.values())if(n-p.at>12000)drop(p.id)},2000)}
let sent=0,lx=1e9,ly=0,lz=0,lr=0;
const cast=t=>{const b=pkt(0x30,[...str(ROOM+ID),...enc.encode(t)]);for(const c of conns)if(c.up&&c.ws.readyState==1)c.ws.send(b)};
export function send(P,s=0){cast(P?JSON.stringify({n:me.name,a:me.look,x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),r:+(P.yaw%6.28319).toFixed(2),s,q:Date.now(),...(latency()?{ms:latency()}:{}),...(me.g?.()?{g:me.g()}:{}),...(me.h?{h:me.h}:{}),...(me.dd?.()?{d:me.dd()}:{}),...(me.cv?.()?{cv:me.cv()}:{}),...(me.ct?{ct:me.ct}:{}),...(me.fw?.()?{w3:me.fw()}:{}),...(me.k?.()?{k:me.k(),j:me.j()}:{}),...(me.b?.()?{b:me.b()}:{}),...(me.ex?.()||{}),...share()}):'{"off":1}')}
export function tell(P,s,now){if(!me.on||!me.name)return;const mv=Math.hypot(P.x-lx,P.y-ly,P.z-lz)>.05||Math.abs(P.yaw-lr)>.08;if(now-sent<(mv||me.hot?.()||me.hot2?.()?200:me.h?800:3000))return;sent=now;lx=P.x;ly=P.y;lz=P.z;lr=P.yaw;send(P,s)}
export function leave(){if(me.on){me.on=false;send(null)}}
// ---- how the others look
export const LOOK=[8,5,10,4,5],COLS=[0xb8433a,0x3f6fa8,0x4f8a4a,0xd09a34,0x7d4f9c,0x2f8f8f,0xc96f9a,0x3a3d44,0xe6dfce,0x8a5a34],SKIN=[0xe6bd95,0xf2d3b5,0xc48f65,0x8d5b3c,0x8b847c];
let mat;const cache=new Map();
// head: none, straw hat, crown, hood, helm, wizard hat, miner's helmet, horns. outfit: robe, armour, cape, miner, scholar
export function figure(look){const key=look+'';if(cache.has(key))return cache.get(key);const[h,o,c,b,s]=look,C=COLS[c],D=new T.Color(C).multiplyScalar(.55).getHex(),K=SKIN[s];const g=into(new Buf(1600),()=>{const st=0x9aa3aa,go=0xd8b04a;
  for(const x of[-.14,.14])box(o==1?st:0x4a3a2c,x,0,0,.2,.82,.22,0,3);for(const x of[-.14,.14])box(0x2c231b,x,0,-.05,.23,.16,.34,0,3);
  if(o==0){cyl(C,0,.25,0,.42,.21,1.22,9,3);cyl(D,0,.92,0,.33,.32,.1,9,3)}else if(o==1){cyl(st,0,.72,0,.3,.34,.42,8,3);cyl(st,0,1.12,0,.34,.24,.36,8,3);cyl(C,0,.5,0,.36,.29,.34,8,3);for(const x of[-.34,.34])blob(st,x,1.42,0,.17,.8,2,3,.05)}else if(o==2){cyl(D,0,.66,0,.31,.22,.82,8,3);box(C,0,.3,.24,.78,1.14,.07,0,3,.62,1);cyl(C,0,1.38,0,.3,.24,.12,9,3)}else if(o==3){cyl(C,0,.6,0,.33,.27,.88,8,3);box(0x5b4634,0,.72,0,.62,.12,.5,0,3);for(const x of[-.14,.14])box(0x5b4634,x,.84,-.23,.07,.58,.06,0,3);box(0x6a4a2e,0,.8,.33,.44,.56,.24,0,2)}else{cyl(D,0,.4,0,.36,.24,1.06,8,3);box(C,0,.42,-.27,.24,.98,.05,0,3);cyl(0xf0ead8,0,1.38,0,.26,.2,.1,8,3)}
  const A=o==1?st:o==2?D:C;for(const x of[-.3,.3]){tube(A,[[x*.85,1.42,0],[x*1.18,.86,-.06]],.1,.08,5);blob(K,x*1.2,.8,-.08,.08,1,1,3,.05)}
  blob(K,0,1.7,0,.2,1.12,1,3,.05);for(const x of[-.075,.075])box(0x1d1a18,x,1.7,-.2,.04,.05,.03,0,3);
  if(h!=3&&h!=4)blob(0x3a2a1e,0,1.79,.05,.2,.75,4,3,.08);
  if(b)blob([0,0x1d1a19,0xf2efe8,0x9a5428][b],0,1.55,-.12,.16,1.35,3,3,.14);
  if(h==1){cyl(0xcbb06a,0,1.8,0,.48,.05,.24,10,2)}else if(h==2){cyl(go,0,1.83,0,.2,.23,.12,8,3,0);for(let i=0;i<6;i++){const a=i*1.047;cyl(go,Math.cos(a)*.21,1.94,Math.sin(a)*.21,.05,0,.13,4,3)}}else if(h==3){blob(D,0,1.76,.07,.27,1.1,2,3,.05);cyl(D,0,1.38,.02,.32,.2,.3,8,3)}else if(h==4){cyl(st,0,1.58,.03,.235,.23,.22,8,3);dome(st,0,1.8,.03,.23,8,3);box(0x22262a,0,1.68,-.2,.3,.05,.04,0,3);box(C,0,1.9,.05,.05,.28,.42,0,3)}else if(h==5){cyl(D,0,1.8,0,.46,.42,.05,10,3);cyl(C,0,1.84,0,.24,.02,.62,8,3,1,.08,.1)}else if(h==6){dome(0xd98a2b,0,1.78,0,.25,8,3);cyl(0xd98a2b,0,1.76,0,.31,.3,.04,10,3);cyl(0xfff0b0,0,1.86,-.25,.07,.07,.09,6,5)}else if(h==7){for(const x of[-1,1])tube(0xe8dfc8,[[x*.14,1.84,0],[x*.32,1.95,0],[x*.36,2.16,-.05]],.07,.015,5,3)}}).geo();if(cache.size>150){cache.clear()}cache.set(key,g);return g}
export const skinMat=()=>mat??=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),1);
function body(p){p.m=new T.Mesh(figure(p.look||[0,0,0,0,0]),skinMat());p.m.castShadow=true;p.b?.remove();p.b=document.createElement('div');p.b.className='peer';p.b.textContent=p.name;p.b.style.setProperty('--h',p.hue);return p.m}
const v=new T.Vector3();
export function show(S,cam,dt,labels,ug){for(const p of peers.values()){if(!p.m){S.add(body(p));labels.append(p.b)}if(p.b.textContent!=p.name)p.b.textContent=p.name;p.m.visible=true;const k=1-Math.exp(-dt*9),far=Math.hypot(p.tx-p.x,p.tz-p.z)>60;p.sp=Math.hypot(p.tx-p.x,p.tz-p.z);p.x+=(p.tx-p.x)*(far?1:k);p.y+=(p.ty-p.y)*(far?1:k);p.z+=(p.tz-p.z)*(far?1:k);let d=(p.tr-p.r)%6.28319;if(d>3.1416)d-=6.28319;if(d<-3.1416)d+=6.28319;p.r+=d*k;p.sway+=dt*Math.min(10,p.sp*8);
  p.m.position.set(p.x,p.y+Math.abs(Math.sin(p.sway))*.06*(p.s==0),p.z);p.m.rotation.set(p.s==1?-1.1:p.s==2?-.5*Math.min(1,p.sp):0,p.r,0,'YXZ');const D=cam.position.distanceTo(p.m.position);p.m.scale.setScalar(cam.fov<50?Math.max(1,D*.012):1);
  v.set(p.x,p.y+2.7*p.m.scale.y,p.z).project(cam);p.m.visible=(p.x>15000)==!!ug&&!(p.g&&!p.g[6]);const on=p.m.visible&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;p.b.style.display=on?'block':'none';if(on)p.b.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}}
