// Other visitors. Positions travel through public MQTT relays over WebSocket, so the page itself needs no server.
import * as T from 'three';
import {Buf,into,box,cyl,blob,tube} from './core.js';
const HOSTS=window.TALVA_RELAYS||['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],ROOM='talva-kutaruuu/v1/p/',ID=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
export const peers=new Map();export const me={id:ID,name:'',on:false};
const enc=new TextEncoder(),dec=new TextDecoder(),str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pkt=(h,b)=>{let n=b.length;const l=[];do{let d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return new Uint8Array([h,...l,...b])};
const conns=[];let onchange=()=>{};
export const online=()=>conns.some(c=>c.up);
function connect(url,c={wait:2000}){if(!conns.includes(c))conns.push(c);let ws,buf=new Uint8Array(0),ping;try{ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';c.ws=ws;
 ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2|4,0,45,...str('talva'+ID+Math.floor(Math.random()*1e6).toString(36)),...str(ROOM+ID),...str('{"off":1}')]));
 ws.onmessage=e=>{const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length);n.set(buf);n.set(a,buf.length);buf=n;for(;;){let i=1,len=0,m=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*m;m*=128}while(b&128&&i<5);if(buf.length<i+len)return;const t=buf[0]>>4,d=buf.subarray(i,i+len);
   if(t==2){if(d[1]){ws.close();return}c.up=true;c.wait=2000;ws.send(pkt(0x82,[0,1,...str(ROOM+'+'),0]));ping=setInterval(()=>ws.readyState==1&&ws.send(new Uint8Array([0xc0,0])),30000);onchange()}
   else if(t==3&&len<400){const k=d[0]<<8|d[1];got(dec.decode(d.subarray(2,2+k)),dec.decode(d.subarray(2+k)))}
   buf=buf.slice(i+len)}};
 ws.onclose=()=>{clearInterval(ping);c.up=false;onchange();c.wait=Math.min(60000,c.wait*1.8);setTimeout(()=>connect(url,c),c.wait)};ws.onerror=()=>{}}
const num=(v,m)=>typeof v=='number'&&isFinite(v)&&Math.abs(v)<m;
export const clean=s=>String(s??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,16);
// anything can arrive on a public relay, so every field is checked before use
function got(topic,text){const id=topic.slice(ROOM.length);if(id==ID||!/^[0-9a-f]{12}$/.test(id))return;let o;try{o=JSON.parse(text)}catch{return}if(!o||typeof o!='object')return;if(o.off){drop(id);return}const n=clean(o.n);if(!n||!num(o.x,15000)||!num(o.y,3000)||!num(o.z,15000)||!num(o.r,1e4)||!num(o.q,1e14))return;let p=peers.get(id);
 if(!p){if(peers.size>=60)return;p={id,x:o.x,y:o.y,z:o.z,r:o.r,q:-1,sway:0};peers.set(id,p);p.hue=parseInt(id.slice(0,4),16)%360}if(o.q<=p.q)return;p.q=o.q;const nw=p.name!=n;p.name=n;p.tx=o.x;p.ty=o.y;p.tz=o.z;p.tr=o.r;p.s=o.s|0;p.at=performance.now();if(nw)onchange()}
function drop(id){const p=peers.get(id);if(!p)return;p.m?.removeFromParent();p.b?.remove();p.c?.remove();p.d?.remove();peers.delete(id);onchange()}
export function start(cb){onchange=cb;HOSTS.forEach(h=>connect(h));addEventListener('pagehide',()=>send(null));setInterval(()=>{const n=performance.now();for(const p of peers.values())if(n-p.at>12000)drop(p.id)},2000)}
let sent=0,lx=1e9,ly=0,lz=0,lr=0;
export function send(P,s=0){const out=P?JSON.stringify({n:me.name,x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),r:+(P.yaw%6.28319).toFixed(2),s,q:Date.now()}):'{"off":1}',b=pkt(0x30,[...str(ROOM+ID),...enc.encode(out)]);for(const c of conns)if(c.up&&c.ws.readyState==1)c.ws.send(b)}
export function tell(P,s,now){if(!me.on||!me.name)return;const mv=Math.hypot(P.x-lx,P.y-ly,P.z-lz)>.05||Math.abs(P.yaw-lr)>.08;if(now-sent<(mv?200:3000))return;sent=now;lx=P.x;ly=P.y;lz=P.z;lr=P.yaw;send(P,s)}
export function leave(){if(me.on){me.on=false;send(null)}}
// ---- how the others look
let geo,mat;function body(p){geo??=into(new Buf(900),()=>{for(const x of[-.14,.14])box(0x4a3a2c,x,0,0,.2,.8,.2,0,3);cyl(0xffffff,0,.62,0,.36,.22,.86,8,3);for(const x of[-.3,.3])tube(0xffffff,[[x*.85,1.42,0],[x*1.15,.82,-.08]],.09,.07,5);blob(0xe6bd95,0,1.7,0,.2,1.1,1,3,.05);cyl(0x3a2c20,0,1.78,0,.23,.06,.2,8,3);cyl(0xe4694a,0,2.35,0,0.01,.16,.26,4,5)}).geo();mat??=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});const m=mat.clone();m.color.setHSL(p.hue/360,.55,.68);p.m=new T.Mesh(geo,m);p.m.castShadow=true;p.b=document.createElement('div');p.b.className='peer';p.b.textContent=p.name;p.b.style.setProperty('--h',p.hue);return p.m}
const v=new T.Vector3();
export function show(S,cam,dt,labels){for(const p of peers.values()){if(!p.m){S.add(body(p));labels.append(p.b)}if(p.b.textContent!=p.name)p.b.textContent=p.name;const k=1-Math.exp(-dt*9),far=Math.hypot(p.tx-p.x,p.tz-p.z)>60;p.sp=Math.hypot(p.tx-p.x,p.tz-p.z);p.x+=(p.tx-p.x)*(far?1:k);p.y+=(p.ty-p.y)*(far?1:k);p.z+=(p.tz-p.z)*(far?1:k);let d=(p.tr-p.r)%6.28319;if(d>3.1416)d-=6.28319;if(d<-3.1416)d+=6.28319;p.r+=d*k;p.sway+=dt*Math.min(10,p.sp*8);
  p.m.position.set(p.x,p.y+Math.abs(Math.sin(p.sway))*.06*(p.s==0),p.z);p.m.rotation.set(p.s==1?-1.1:p.s==2?-.5*Math.min(1,p.sp):0,p.r,0,'YXZ');const D=cam.position.distanceTo(p.m.position);p.m.scale.setScalar(cam.fov<50?Math.max(1,D*.012):1);
  v.set(p.x,p.y+2.7*p.m.scale.y,p.z).project(cam);const on=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;p.b.style.display=on?'block':'none';if(on)p.b.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}}
