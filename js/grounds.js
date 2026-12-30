// The places the map of the capital sets aside: the sacred ground round 神殿 with its hedge and its two pools, the squares, the park, each with what belongs there and nothing else.
import {box,cyl,soft,hy,onRoad,push,zones,blob,tube,mat,solid,G} from './core.js';
const S1=0xb8b0a0,S2=0x8f887a,WA=0x4f93a8,GR=0x4d7438,GR2=0x5c8444,GO=0xc9a24a;
function pool(x,z,w,d){const y=Math.max(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>hy(x+a*w/2,z+b*d/2)))),lo=Math.min(...[-1,1].flatMap(a=>[-1,1].map(b=>hy(x+a*w/2,z+b*d/2))))-1.5;
 for(const s of[-1,1]){box(S1,x+s*(w/2+.5),lo,z,1,y+.62-lo,d+2,0);box(S1,x,lo,z+s*(d/2+.5),w,y+.62-lo,1,0)}box(WA,x,lo,z,w+.1,y+.34-lo,d+.1,0,3);
 soft(()=>{for(const s of[-1,1]){box(0xd8d0be,x+s*(w/2+.5),y+.62,z,1.3,.14,d+2.3,0);box(0xd8d0be,x,y+.62,z+s*(d/2+.5),w,.14,1.3,0)}for(let i=0;i<14;i++){const a=x+(((i*7.3)%10)/10-.5)*w*.86,b=z+(((i*3.7)%10)/10-.5)*d*.86;cyl(GR2,a,y+.35,b,.75,.75,.05,8,3);if(i%2)blob([0xf4d8e4,0xf6f0dc,0xe8a8c4][i%3],a+.2,y+.52,b,.3,.7,i)}});zones.push([x,z,Math.max(w,d)/2+1])}
export function grounds(w){const P=w.cap.sacred;if(!P)return;
 // a clipped hedge along the edge, open where the four roads come in
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/4)),r=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(onRoad(x,z,3.4)||push({x,z},2,hy(x,z)))continue;const y=Math.min(hy(x,z),hy(x+Math.cos(r)*2,z-Math.sin(r)*2),hy(x-Math.cos(r)*2,z+Math.sin(r)*2));box((k+i)%2?GR:0x527a3c,x,y-.4,z,l/n+.05,1.65+hy(x,z)-y,1.1,r,0,1,.86)}}
 pool(-1607.5,-227.5,55,15);pool(-1720,-55,15,72)}
