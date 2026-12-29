// Things you can use. Each stands at a point, has words for the prompt and something that happens; once what it stands on is destroyed it is silent
import {hy,h0} from './core.js';
import {gone,D} from './field.js';
const G=new Map(),key=(x,z)=>Math.floor(x/8)*8192+Math.floor(z/8);export const ALL=[];
export const whole=(x,y,z)=>!(D.on||D.wave>0)||!gone(x,y,z);
// o: {x,y,z,r reach,say() words or '' for not now,go() what it does,at [[x,y,z]..] points of masonry it depends on,ground: it stands on the ground}
export function thing(o){o.r??=2.4;if(o.ground!==false&&o.y===undefined){o.y=hy(o.x,o.z);o.ground=true}if(o.ground)o.h9=h0(o.x,o.z);ALL.push(o);const k=key(o.x,o.z),L=G.get(k);L?L.push(o):G.set(k,[o]);return o}
export const MODE={ev:false,K:{}};const SEEN=new Set();
// a thing of a known kind (uses.js says what it does): k kind, place, extras; the same spot is only taken once
export function prop(k,x,z,y,o={}){if(MODE.mute)return null;const id=k+Math.round(x*2)+','+Math.round(z*2)+','+Math.round((y??0)*2);if(SEEN.has(id))return null;SEEN.add(id);const t=thing({k,x,z,y,r:2.7,ground:y===undefined,...o});t.say??=()=>MODE.K[k]?.say(t)||'';t.go??=()=>MODE.K[k].go(t);t.ev??=MODE.K[k]?.ev;if(y!==undefined)t.at??=[[x,y+.4,z]];return t}
export const sound=o=>!(MODE.ev&&!o.ev&&!MODE.K[o.k]?.ev)&&!o.off&&(!o.at||o.at.some(p=>whole(...p)))&&(!o.ground||Math.abs(hy(o.x,o.z)-o.h9)<1.4&&whole(o.x,o.y+.7,o.z));
export function nearest(P){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let b=null,bd=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=G.get((Math.floor(P.x/8)+i)*8192+Math.floor(P.z/8)+j);if(L)for(const o of L){const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz);if(d>o.r||Math.abs(o.y-P.y)>(o.v||2.2))continue;const f=d<.9?1:(dx*fx+dz*fz)/d;if(f<.1)continue;const s=d*(1.6-f*.6);if(s<bd&&sound(o)&&o.say())bd=s,b=o}}return b}
