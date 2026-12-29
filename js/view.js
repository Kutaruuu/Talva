// 觀景台: one wide terrace on the open peak south-west of 王都, arches set where the sun comes up and goes down, and the path up to it.
import {hy,sea,onRoad,blocked,box,cyl,tube,annu,soft,setRoads,lamps,blob} from './core.js';
import {over} from './mine.js';
export const VP={x:-2016,z:840,R:17,y:0,E:.55,W:2.55,scopes:[]};
const ST=0xc9bba0,DK=0x9a8c76,WD=0x6a4a2e;
export function viewpoint(){const{x:X,z:Z,R}=VP;let hi=-1e9,lo=1e9;for(let i=0;i<40;i++)for(const q of[0,.4,.7,1]){const a=i*.157,h=hy(X+Math.cos(a)*R*q,Z+Math.sin(a)*R*q);hi=Math.max(hi,h);lo=Math.min(lo,h)}const Y=VP.y=hi+.7;
 // the way up: cheapest walk over the grid from the nearest road
 const C=9,N=180,ox=X-N*C/2,oz=Z-N*C/2,D=new Float32Array(N*N).fill(1e9),F=new Int32Array(N*N).fill(-1),px=i=>ox+(i+.5)*C,Q=[],put=(d,k)=>{let i=Q.push([d,k])-1;while(i){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},get=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[i][0]<=Q[c][0])break;[Q[i],Q[c]]=[Q[c],Q[i]];i=c}}return r};
 const c0=(N>>1)*N+(N>>1);D[c0]=0;put(0,c0);let end=-1;const HH=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)HH[j*N+i]=hy(px(i),oz+(j+.5)*C);
 while(Q.length){const[d,k]=get();if(d>D[k])continue;const i=k%N,j=k/N|0,x=px(i),z=oz+(j+.5)*C;if(Math.hypot(x-X,z-Z)>60&&onRoad(x,z,0)){end=k;break}for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const I=i+a,J=j+b;if(!a&&!b||I<1||J<1||I>=N-1||J>=N-1)continue;const q=J*N+I,l=Math.hypot(a,b)*C,s=Math.abs(HH[q]-HH[k])/l,u=px(I),v=oz+(J+.5)*C;if(sea(u,v)<5||over(u,v))continue;const e=d+l*(1+Math.pow(s*3.2,3))+(Math.hypot(u-X,v-Z)>R+8&&blocked(u,v,1.6)?60:0);if(e<D[q]){D[q]=e;F[q]=k;put(e,q)}}}
 let P=[];for(let k=end;k>=0;k=F[k])P.push([px(k%N),oz+((k/N|0)+.5)*C]);for(let n=0;n<3;n++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+p[0]*2+P[i+1][0])/4,(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p);
 let cut=P.findIndex(p=>Math.hypot(p[0]-X,p[1]-Z)<R+2);if(cut<1)cut=P.length-1;const g=P[cut-1]||[X+R,Z],ang=Math.atan2(g[1]-Z,g[0]-X);P=P.slice(0,cut);VP.path=P;VP.ang=ang;
 // terrace
 cyl(DK,X,lo-4,Z,R+1.6,R+.2,Y-lo+3.5,36,0,0);annu(ST,X,Y-.5,Z,0,R+.2,.5,36,0);cyl(DK,X,Y-.02,Z,6.2,6.2,.32,24);cyl(ST,X,Y+.3,Z,4.6,4.6,.3,24);
 // sundial in the middle
 cyl(DK,X,Y+.6,Z,1.7,1.5,.7,12);soft(()=>{cyl(0xc9a24a,X,Y+1.3,Z,1.35,1.35,.07,20,3);for(let i=0;i<12;i++){const a=i*.5236;box(0x5a4420,X+Math.cos(a)*1.1,Y+1.37,Z+Math.sin(a)*1.1,.26,.02,.06,-a,3)}tube(0x7a5a24,[[X-.7,Y+1.37,Z],[X+.5,Y+2.3,Z]],.06,.03,4)});
 // balustrade, open where the steps arrive and under both arches
 const da=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));for(let i=0;i<60;i++){const a=i*.10472;if(da(a,ang)<.2)continue;const x=X+Math.cos(a)*(R-.3),z=Z+Math.sin(a)*(R-.3);box(ST,x,Y,z,.4,1,1.0,-a);box(DK,x,Y+1,z,.6,.16,1.8,-a)}
 for(const a of[VP.E,VP.W]){const c=Math.cos(a),s=Math.sin(a),q=(f,u)=>[X+c*f-s*u,Z+s*f+c*u];for(const u of[-4.6,4.6]){const p=q(R-.6,u);cyl(DK,p[0],Y,p[1],.95,.85,.9,8);cyl(ST,p[0],Y+.9,p[1],.6,.5,6.2,10);cyl(DK,p[0],Y+7.1,p[1],.8,.9,.5,8);soft(()=>{cyl(0xffa040,p[0],Y+7.6,p[1],.34,.08,.8,6,5)});lamps.push([p[0],Y+8,p[1],0])}
  const A=[];for(let i=0;i<=14;i++){const t=i/14*3.1416,p=q(R-.6,Math.cos(t)*4.6);A.push([p[0],Y+7.1+Math.sin(t)*4,p[1]])}tube(ST,A,.42,.42,6,0);soft(()=>{for(let i=0;i<13;i++){const t=(i+.5)/13*3.1416,p=q(R-.6,Math.cos(t)*5.5);cyl(0xe0b040,p[0],Y+7.1+Math.sin(t)*4.9,p[1],.12,.02,.7,4,3)}});
  for(const u of[-6.5,-2.2,2.2,6.5])for(const f of[9.4]){const p=q(f,u);box(WD,p[0],Y+.42,p[1],.6,.12,2.6,-a,2);for(const e of[-1,1]){const g=q(f,u+e);box(DK,g[0],Y,g[1],.5,.42,.3,-a)}}
  for(const u of[-2.7,2.7]){const p=q(R-2,u);tube(WD,[[p[0]-.4,Y,p[1]-.3],[p[0],Y+1.25,p[1]]],.05,.05,4,2);tube(WD,[[p[0]+.4,Y,p[1]-.3],[p[0],Y+1.25,p[1]]],.05,.05,4,2);tube(WD,[[p[0],Y,p[1]+.45],[p[0],Y+1.25,p[1]]],.05,.05,4,2);soft(()=>tube(0xc9a24a,[[p[0]-c*.65,Y+1.25,p[1]-s*.65],[p[0]+c*.1,Y+1.38,p[1]+s*.1],[p[0]+c*.9,Y+1.52,p[1]+s*.9]],.09,.15,8));VP.scopes.push([p[0]-c*.9,p[1]-s*.9,a])}}
 for(let i=0;i<6;i++){const a=ang+.55+i*.95;if(da(a,VP.E)<.42||da(a,VP.W)<.42)continue;const x=X+Math.cos(a)*(R-2.4),z=Z+Math.sin(a)*(R-2.4);cyl(DK,x,Y,z,1.1,1.25,.8,8);soft(()=>{for(let k=0;k<6;k++)blob([0x5f8a3c,0xe8a0b0,0xf0d060][k%3],x+Math.cos(k)*.6,Y+1,z+Math.sin(k)*.6,.4,.8,k)})}
 // steps from the path to the terrace, then the path itself
 {const c=Math.cos(ang),s=Math.sin(ang);for(let i=0;i<80;i++){const d=R+.2+i*.72,x=X+c*d,z=Z+s*d,t=Y-(i+1)*.34,h=hy(x,z);if(t<h+.02){VP.foot=[x,z];break}box(i%2?ST:DK,x,Math.min(h,hy(x+c*.4,z+s*.4))-.8,z,.78,t-Math.min(h,hy(x+c*.4,z+s*.4))+.8,5,-ang)}}
 for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b),r=-Math.atan2(d-b,c-a),n=Math.max(1,Math.round(l/.8));for(let k=0;k<n;k++){const t=k/n,x=a+(c-a)*t,z=b+(d-b)*t,h=hy(x,z);if(onRoad(x,z,.3))continue;soft(()=>box((i+k)%3?0xb0a28a:0x9a8c76,x,h-.8,z,.72,.92,2.7,r+((i*7+k)%5-2)*.03))}
  if(i%4==0&&!onRoad(a,b,2)){const x=a-(d-b)/l*2.1,z=b+(c-a)/l*2.1,h=hy(x,z);cyl(0x4a3422,x,h-.4,z,.09,.07,2.8,5,2);soft(()=>{box(0xffb454,x,h+2.3,z,.34,.44,.34,0,4);box(0x3a2a1c,x,h+2.74,z,.48,.1,.48,0,3)});lamps.push([x,h+2.4,z,0])}}
 {const p=P[0],q=P[2]||p,a=Math.atan2(q[1]-p[1],q[0]-p[0]),x=q[0]-Math.sin(a)*2.6,z=q[1]+Math.cos(a)*2.6,h=hy(x,z);box(WD,x,h-.4,z,.2,2.6,.2,0,2);VP.sign=[x,h+1.9,z,a]}
 setRoads({roads:[[3,P],[2*R+6,[[X-.1,Z],[X+.1,Z]]]]})}
