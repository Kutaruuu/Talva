// 輝煌城遺址: capital of the 泰爾瓦帝國. A blast at its heart threw everything outward, and centuries of growth have crept back in.
import {hy,sea,rng,box,cyl,tube,blob,soft,blocked,onRoad} from './core.js';
const A=0x5a535c,B=0x47414b,K=0x312d35,G1=0x5d6b3a,G2=0x73803f;
export function talva([X,Z,R0],smokes,sc=1,most=96){                          // sc, most: the same ruins thrown wider, for a bigger blast
 const R=rng(9137);R();
 const wob=a=>1/(1+.17*Math.sin(a*2+.8)+.10*Math.sin(a*3+2.1)+.07*Math.sin(a*5+.4)),P=(a,d,s=0)=>[X+Math.cos(a)*d-Math.sin(a)*s,Z+Math.sin(a)*d+Math.cos(a)*s],Y=p=>hy(p[0],p[1]);
 const ok=(p,m=3)=>!onRoad(p[0],p[1],m)&&sea(p[0],p[1])>6,live=d=>Math.max(0,Math.min(1,(d/sc-120)/210));
 const c3=()=>[A,B,K,B][R()*4|0];
 // ivy and moss, thicker the further from the crater
 const moss=(x,y,z,s,d)=>{if(R()<live(d)*.75)soft(()=>{for(let i=0;i<3;i++)blob(i%2?G1:G2,x+(R()-.5)*s,y+R()*s*.5,z+(R()-.5)*s,s*(.16+R()*.16),.6,i+R()*9|0,3,.35)})};
 const flung=(p,l,w,h,a)=>{if(!ok(p,l*.6))return;const y=Y(p);box(c3(),p[0],y-h*.35,p[1],l,h,w,-a+(R()-.5)*.6,0,.8+R()*.2,.7+R()*.3)};
 // a frame for building pieces: u across, v outward from the blast
 const at=(p,a)=>{const y=Y(p),r=-a+1.571,C=Math.cos(r),S=Math.sin(r);return{y,r,q:(u,v)=>[p[0]+u*C+v*S,p[1]-u*S+v*C],b(c,u,t,v,w,h,d,rr=0,tx=1,tz=1){const g=this.q(u,v);box(c,g[0],y+t,g[1],w,h,d,r+rr,0,tx,tz)},c(c,u,t,v,r0,r1,h,n=9,lu=0,lv=0){const g=this.q(u,v),e=this.q(u+lu,v+lv);cyl(c,g[0],y+t,g[1],r0,r1,h,n,0,1,e[0]-g[0],e[1]-g[1])}}};
 // a run of wall whose top is bitten away, with optional window gaps
 const run=(f,u0,v0,u1,v1,H,t,win=0,k=1)=>{const L=Math.hypot(u1-u0,v1-v0),n=Math.max(2,Math.round(L/2.6)),a=Math.atan2(v1-v0,u1-u0);let h=H*(.4+R()*.6);for(let i=0;i<n;i++){const s=(i+.5)/n,u=u0+(u1-u0)*s,v=v0+(v1-v0)*s;h=Math.max(.6,Math.min(H,h+(R()-.5)*H*.5));if(R()>k)continue;if(win&&i%3==1&&h>5){f.b(B,u,-3,v,L/n+.1,4.4,t,-a);f.b(A,u,4.4,v,L/n+.1,h-4.4,t,-a)}else f.b(i%4==2?B:A,u,-3,v,L/n+.1,3+h,t,-a,1,R()<.4?.7:1)}};
 // ---- the pieces: sixteen different ruins, all built from a seed so no two match
 const kinds=[
  (f,s)=>{const w=8+s*5,l=12+s*8;run(f,-w/2,-l/2,-w/2,l/2,6+s*9,1.4,1,.85);run(f,w/2,-l/2,w/2,l/2,4+s*8,1.4,1,.7);run(f,-w/2,l/2,w/2,l/2,5+s*5,1.4,0,.7);f.b(K,0,-2,0,w,2.4,l);for(let i=0;i<4;i++)f.b(c3(),(R()-.5)*w*.7,.3,(R()-.5)*l*.7,1.5+R()*2,.8+R(),1.2+R(),R()*3)},                                    // roofless house
  (f,s)=>{const w=9+s*4,h=8+s*8;f.b(K,-w/2,-3,0,3.4,4,3.4);f.b(K,w/2,-3,0,3.4,4,3.4);f.b(A,-w/2,1,0,2.6,h,2.6);f.b(A,w/2,1,0,2.6,h*.8,2.6);const m=R()<.45?9:4+R()*3|0;for(let i=0;i<m;i++){const t=Math.PI*(i+.5)/9;f.b(i%2?A:B,-Math.cos(t)*w/2,h+.6+Math.sin(t)*w*.44,0,2,1.9,2.5,0,.9,1)}},                   // arch, sometimes half
  (f,s)=>{const r=5+s*4,h=7+s*10;for(let i=0;i<12;i++){const t=i*.5236,g=Math.max(.12,(Math.sin(t+.4)*.5+.5)*(.7+R()*.4));f.b(i%3?A:B,Math.cos(t)*r,-3,Math.sin(t)*r,r*.55,3+h*g,1.5,-t+1.571)}for(let i=0;i<5;i++){const t=i*.42+.9;f.b(B,Math.cos(t)*(r-1.6),i*1.3,Math.sin(t)*(r-1.6),1.8,.5,2.2,-t)}},                       // round tower with its inner stair
  (f,s)=>{const n=4+s*3|0;f.b(K,0,-2,0,n*4.4+3,2.7,9);f.b(K,0,.7,0,n*4.4+1,.7,7.4);for(let i=0;i<=n;i++)for(const e of[-1,1]){const u=(i-n/2)*4.4,h=R()<.4?1+R()*4:8+s*3;f.c(A,u,1.4,e*2.8,.95,.8,h,9);if(h>8&&R()<.6){f.b(B,u+2.2,h+1.4,e*2.8,4.6,1.4,1.7)}}},                                                              // temple platform
  (f,s)=>{for(let i=0;i<4+s*3;i++){const v=i*8-10,h=9+s*4-i*1.2;if(i==2)continue;f.b(K,0,-3,v,3.4,4,2.6);f.b(A,0,1,v,2.6,h,2);if(i!=1&&i!=2)for(let j=0;j<5;j++){const t=Math.PI*(j+.5)/5;f.b(B,0,h+Math.sin(t)*2.6,v+4-Math.cos(t)*3.2,2.6,1.7,1.7)}f.b(A,0,h+3.6,v+(i>2?2:0),3,1,i>2?6:3)}},                             // aqueduct
  (f,s)=>{const h=10+s*9;f.b(K,0,-3,0,6,4.2,6);f.b(K,0,1.2,0,4.4,1,4.4);f.c(A,0,2.2,0,1.9,1.2,h*.55,4);f.c(B,3+R()*2,.8,3,1.2,.1,h*.5,4,h*.42,h*.3)},                                                                                                                                            // obelisk, snapped
  (f,s)=>{const r=6+s*3;f.c(K,0,-3,0,r*1.2,r*1.15,3.6,16);for(let i=0;i<9;i++){const t=i*.38,j=R();if(j<.12)continue;f.b(A,Math.cos(t)*r,.4,Math.sin(t)*r,r*.42,6,1.2,-t+1.571);for(let k=0;k<4;k++){const e=k*.33;if(k>1&&(i<2||i>6))break;f.b(k%2?A:B,Math.cos(t)*r*Math.cos(e+.15),6.4+Math.sin(e)*r*.95,Math.sin(t)*r*Math.cos(e+.15),r*.42*Math.cos(e),r*.34,1,-t+1.571,1,1)}}}, // half a dome
  (f,s)=>{const n=7+s*5|0;for(let i=0;i<n;i++)f.b(i%2?A:B,0,-3,i*1.1-n*.5,5,3+i*.75,1.15);f.b(A,-2.9,-3,n*.5-2,1.2,4+n*.9,n*.7);if(s>.5)f.b(K,0,n*.75-.6,n*.6+2,6,.9,4)},                                                                                                                 // stair to nowhere
  (f,s)=>{f.b(K,0,-3,0,7,5.4,7);for(const e of[-1,1])f.b(A,e*1.3,2.4,0,1.9,6+s*2,2.3,0,.9,.9);f.b(B,0,8.4+s*2,0,5,3,2.8,.2,1.1,1);const h=f.q(7,4);blob(A,h[0],f.y+1.7,h[1],2.2,1.15,7,0,.1);f.b(B,-6,0,5,6.5,1.5,1.6,.5);f.b(A,-9.4,0,6.6,1.8,1.2,2.2,.5)},                                       // colossus, broken at the waist
  (f,s)=>{const w=9+s*4,h=11+s*8;for(let i=0;i<4;i++){if(i==1&&s<.5)continue;const u=(i-1.5)*w/3.4;f.b(A,u,-3,0,1.6,3+h*(i==2?.65:1),2);f.b(B,u,-3,2.6,1.2,3+h*.5,3.4,0,1,.2)}f.b(A,0,-3,0,w,5,1.4);f.b(A,-w*.2,h*.6,0,w*.5,1.2,1.6);for(let i=0;i<5;i++){const t=.5+i*.5;f.b(B,-w*.2+Math.cos(t)*2.4,h*.62+Math.sin(t)*2.4,0,1.2,.7,1.2,0)}},              // nave wall with buttresses and a rose window
  (f,s)=>{const r=4+s*3;f.c(K,0,-2,0,r,r,2.7,14);f.c(0x232830,0,.72,0,r-.7,r-.7,.06,14);f.c(A,0,.4,0,1,.7,2.6,8);f.c(B,0,3,0,.8,1.9,.7,10);for(let i=0;i<6;i++){const t=i*1.047;if(R()<.6)f.b(B,Math.cos(t)*(r+2.6),-1,Math.sin(t)*(r+2.6),2.2,1.7,.8,-t+1.571)}},                          // dry fountain
  (f,s)=>{const n=3+s*2|0;for(let k=0;k<n;k++){const v=k*.9;f.b(k%2?A:B,k*1.1,k*3.6-3,v,9-k,3.9,8-k*.8,.06*k,.98,.98);if(k)for(const e of[-1,1])f.b(K,k*1.1+e*2,k*3.6-1.8,v+4.1-k*.42,1.1,1.8,.4)}},                                                                                          // storeys sheared sideways
  (f,s)=>{for(let i=0;i<5+s*4;i++)for(let j=0;j<4;j++){if(R()<.22)continue;f.b([A,B,K][(i+j)%3],(i-3)*2.5,-.9+R()*.3,(j-1.5)*2.5,2.4,1.1,2.4,R()*.06)}for(let i=0;i<4;i++)f.c(A,(i%2?1:-1)*6,-1,(i>1?1:-1)*4.4,.8,.7,2+R()*6,8)},                                                      // paved court
  (f,s)=>{const L=11+s*9;f.c(B,-L*.2,1.4,0,2,1.8,.1,9);for(let i=0;i<5;i++){const u=i*L/5-L/2,g=f.q(u,0),e=f.q(u+L/5*.86,.4*(i%2));tube(i%2?A:B,[[g[0],hy(...g)+1.2,g[1]],[e[0],hy(...e)+1.1,e[1]]],1.9-i*.12,1.8-i*.12,9,0)}f.b(K,-L/2-3,-2,0,4.6,3.6,4.6)},                              // fallen column, drums in a row
  (f,s)=>{const h=7+s*5;for(const e of[-1,1]){f.b(K,e*8,-3,0,5,5,7);f.b(A,e*8,2,0,4,h*(e>0?1:.55),5.6);f.b(B,e*4.7,h*.62+e*.3,0,4.4,1.7,4.6,0,1,1)}for(let i=0;i<4;i++)f.b(c3(),(R()-.5)*7,-.4,(R()-.5)*5,2+R()*2,1.4,1.6,R()*3)},                                                                    // broken bridge
  (f,s)=>{const w=12+s*7;for(let i=0;i<6;i++)f.b(i%2?A:B,0,-3+i*1.1,-i*1.8,w-i*1.6,1.3,2,0);run(f,-w/2,-12,w/2,-12,9+s*6,1.6,1,.8);for(const e of[-1,1])f.c(A,e*(w/2+1),-1,1,1.1,.9,3+R()*7,9)}];                                                                                      // amphitheatre steps
 // scatter them in loose clusters: sparse and flattened near the crater, fuller outside, some beyond the edge
 const put=[],far=(p,r)=>put.every(o=>Math.hypot(o[0]-p[0],o[1]-p[1])>r+o[2]);let last=-1,n=0;
 for(let i=0;i<900*sc*sc&&n<most;i++){const a=R()*6.283,d=((sc>1?125:95)+Math.pow(R(),.75)*(sc>1?245:285))*sc*wob(a),p=P(a,d),v=live(d);if(R()>.25+v*.75)continue;if(!ok(p,12)||!far(p,10)||blocked(p[0],p[1],7))continue;let k=R()*kinds.length|0;if(k==last)k=(k+5)%kinds.length;last=k;put.push([p[0],p[1],10]);n++;kinds[k](at(p,a+(R()-.5)*.9),R()*(.35+v*.65));moss(p[0],Y(p)+.6,p[1],7,d);moss(p[0]+4,Y(p)+2,p[1]-3,5,d)}
 // what is left of the outer wall: scattered stretches and gate stumps, never a ring
 for(let i=0;i<15;i++){const a=i*.419+R()*.25,d=(318+R()*30)*wob(a)*sc,p=P(a,d);if(!ok(p,14)||blocked(p[0],p[1],5))continue;const f=at(p,a+(R()-.5)*.3),L=12+R()*26;run(f,-L/2,0,L/2,R()*4-2,8+R()*11,5.5,0,.86);if(i%3==0){f.c(K,L/2+4,-5,0,7.5,7,7,10);f.c(A,L/2+4,2,0,6.2,5.8,5+R()*12,10,0,1.5)}moss(p[0],Y(p)+3,p[1],10,d)}
 for(let i=0;i<330*(sc>1?2:1);i++){const a=R()*6.283,d=(60+Math.pow(R(),.8)*330)*wob(a)*sc,k=.7+R()*R()*3.6;flung(P(a,d),k*2.2,k*1.2,k*.9,a)}
 if(sc>1)return;
 // the crater
 for(let i=0;i<34;i++){const a=i/34*6.283+R()*.14,d=112+R()*30,p=P(a,d),s=3+R()*10;cyl(i%3?K:0x1f1c21,p[0],Y(p)-3,p[1],s*.36,0,s+3,5,0,0,Math.cos(a)*s*.7,Math.sin(a)*s*.7)}
 for(let i=0;i<26;i++){const a=R()*6.283,p=P(a,Math.sqrt(R())*84),k=1.2+R()*3.6;blob(i%3?0x221f24:K,p[0],Y(p)+k*.1,p[1],k,.6,i,0,.4)}
 for(let i=0;i<3;i++){const p=P(R()*6.283,R()*60);smokes.push([p[0],Y(p)+1,p[1],2])}
}
