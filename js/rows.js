// The rows of the capital. Every home is eight metres of street: its side walls lie against its neighbours, its roof runs on into theirs, and only its front is its own.
// Four quarters: 0 the avenues, 1 the stone quarter, 2 the outer city, 3 the inner city. In a row everyone builds to the same height.
import {box,cyl,gable,tube,blob} from './core.js';
const TB=0x43301f,TB2=0x5a4028,BK=0x2b2a2c,S1=0x9d978a,S2=0x857f74,S3=0xb3ab9b,GL=0x3a4a52,DR=0x3a2818,IR=0x2f2f33,GO=0xc9a24a;
const WALL=[[0xd8c8a4,0xc7a98a,0xb9ac98,0xcdb98e,0xc4b6a0],[0xaaa396,0xb5ad9e,0xa09b92,0xb8b0a4,0xa8a090],[0xd9cba8,0xc9b48c,0xb5a688,0xcdbb95,0xa89c84],[0xdccfb0,0xc8b08c,0xbfb196,0xd2c09a,0xc4b698]];
const ROOF=[[0x46525c,0x6b4434],[0x46525c,0x505a62],[0x8c5a3c,0x9a8450],[0x7d4a34,0x6b4434]],RM=[[1,1],[1,1],[1,2],[1,1]];
// storeys of the two heights of each quarter: height of the ground floor, of each floor above, how many floors there are above it, roof
const FL=[[[4,3.1,3,4.2],[4,3.1,4,4.2]],[[3.7,3.2,2,4],[3.7,3.2,3,4]],[[3.2,2.8,0,3.6],[3.2,2.8,1,3.4]],[[3.3,2.9,1,3.8],[3.3,2.9,2,3.8]]];
const SH=[0x3f6f7a,0x7c3a30,0x4d6b57,0x8a6a3a,0x5a4a6a];
export const FRONTS=5;
export function rows(win,door){const out=[];for(let q=0;q<4;q++)for(let v=0;v<2;v++){const[g,u,n,rh]=FL[q][v],e=g+u*n;for(let k=0;k<FRONTS;k++)out.push({q,v,k,e,rh,wall:WALL[q][k],roof:ROOF[q][q==2?v:v],m:RM[q][v],f(){const w=WALL[q][k],Z=3.5,c=SH[(k+q)%5],stone=q==1||k==2;
  // the body, its foot in the ground, and a strip of stone where the street splashes
  box(w,0,-3,0,8,e+3,7,0,stone?0:3);box(q==1?S2:S1,0,-3,0,8.03,3.9,7.12);
  // the back: a door to the yard, plain windows
  door(-Z*1.02,2);for(let i=0;i<=n;i++)win(-Z,(i?g+u*(i-1)+.95:1.25),i?[-2.4,1]:[-2]);
  // light in the gable ends, seen only where a row ends
  for(let i=0;i<=n;i++)for(const s of[-1,1])box(BK,s*3.97,i?g+u*(i-1)+1:1.3,.8,.12,1.25,.9,0,4);
  // ---- the ground floor to the street
  if(q==0){const shop=k;if(shop==0||shop==3){box(TB,-1.1,.35,Z,4.7,2.75,.2,0,2);box(BK,-1.1,.95,Z+.05,4.2,1.9,.2,0,4);for(const x of[-2.5,-1.1,.3])box(TB,x,.95,Z+.1,.12,1.9,.2,0,2);door(Z*1.03,2.6);for(let i=0;i<6;i++)box(i%2?0xe0d4b8:c,-3.1+i*.8,3.02,Z+.72,.8,.1,1.3,0,3);if(shop==3){box(TB2,-1.1,.55,Z+.6,4.2,.14,.9,0,2);for(let i=0;i<5;i++)blob([0xc8553a,0xe0b050,0x7a9a4a,0xd8c8a0,0xa06a8a][i],-2.7+i*.8,.8,Z+.6,.26,.8,i)}}
   else if(shop==1){for(const x of[-3.6,-1.1,1.4])box(S3,x,-1,Z+.12,.7,4.2,.5);for(const x of[-2.35,.15]){box(BK,x,.7,Z+.02,1.7,2,.16,0,4);box(S3,x,2.7,Z+.12,1.9,.45,.4)}door(Z*1.03,2.7);box(S3,0,3.2,Z+.14,8,.36,.5)}
   else if(shop==2){box(S2,-1.2,0,Z+.02,3.3,3,.2);box(DR,-1.2,0,Z+.08,2.6,2.7,.22,0,2);for(const s of[-1,1])box(IR,-1.2+s*.65,1.3,Z+.2,.9,.12,.1,0,3);door(Z*1.03,2.7);win(Z,1.3,[1.1])}
   else{cyl(w,-1.2,-1,Z-.1,1.7,1.7,4.3,8,3);for(let i=0;i<4;i++){const a=.4+i*.78;box(BK,-1.2+Math.cos(a)*1.66,.95,Z-.1+Math.sin(a)*1.66,.95,1.7,.12,-a+1.571,4)}cyl(ROOF[0][v],-1.2,3.3,Z-.1,1.95,.3,.9,8,1);door(Z*1.03,2.4)}
   box(TB,0,g-.28,Z+.03,8,.3,.24,0,2);{const x=3.5;tube(IR,[[x,g+.5,Z],[x,g+.5,Z+1.3]],.05,.05,4,3);box(c,x,g-.55,Z+.95,.08,.95,.8,0,3);box(GO,x,g-.3,Z+.95,.12,.4,.36,0,3)}}
  else if(q==1){door(Z*1.03,k%2?-2.2:0);box(S3,k%2?-2.2:0,2.25,Z+.1,1.9,.35,.4);for(const s of[-1,1])box(S3,(k%2?-2.2:0)+s*.85,0,Z+.08,.3,2.3,.3);win(Z,1.3,k%2?[.3,2.6]:[-2.6,2.6]);box(S3,0,g-.2,Z+.03,8,.26,.26);for(let i=0;i<2;i++)box(S2,k%2?-2.2:0,-1.2,Z+.4+i*.4,1.9,1.55-i*.32,.42)}
  else if(q==3){const d=[-2.4,2.4,0,-2.4,2.2][k];door(Z*1.03,d);win(Z,1.25,k==2?[-2.7,2.7]:[d<0?.3:-.3,d<0?2.7:-2.7]);if(k==1||k==4)box(TB2,d,2.4,Z+.42,1.9,.12,.95,0,2);if(k==3){box(TB2,1.5,.72,Z+.2,3.6,.14,.36,0,2);for(let i=0;i<4;i++)blob([0xd85a4a,0xf0d060,0x6c8a46,0xe89ab0][i],.2+i*.85,.98,Z+.22,.2,.9,i)}box(TB,0,g-.24,Z+.02,8,.24,.2,0,2)}
  else{const d=[-2.2,1.8,-2.4,0,2.4][k];if(k==3){box(TB2,-1.8,0,Z+.05,2.9,2.6,.2,0,2);for(const s of[-1,1])box(TB,-1.8+s*.7,1.2,Z+.14,1.1,.16,.12,0,2);door(Z*1.03,1.2);win(Z,1.2,[3])}else{door(Z*1.03,d);win(Z,1.15,[d<0?.3:-.6,d<0?2.6:-2.8])}if(k==1){for(const x of[.5,3.1])box(TB,x,-1,Z+1.35,.16,3.4,.16,0,2);box(TB2,1.8,2.4,Z+.75,3.2,.14,1.7,0,2)}if(k==4)box(0xb9a070,-1.2,-.3,Z+.5,2.4,1,.8,0,2)}
  // ---- the floors above
  for(let i=0;i<n;i++){const y=g+u*i,x4=q==0||q==1?[-2.9,-1,1,2.9]:[-2.5,0,2.5];
   if(stone){const xs=q==1?(k%2?[-2.6,0,2.6]:x4):x4;win(Z,y+.85,xs,0x5a554c);for(const x of xs)box(S3,x,y+.6,Z+.08,1.5,.18,.3);if(q==1&&k==0&&i==0){box(S3,0,y-.05,Z+.6,4.4,.24,1.2);for(let j=0;j<8;j++)box(IR,-2+j*.57,y+.2,Z+1.12,.07,.85,.07,0,3);box(IR,0,y+1.02,Z+1.12,4.3,.08,.1,0,3)}if(q==1&&k==3&&i<2){box(w,0,y-.3,Z+.4,2.6,u,.9);box(BK,0,y+.75,Z+.82,1.9,1.45,.1,0,4)}}
   else if(k==0||k==4){win(Z,y+.85,x4,TB);for(const x of[-3.95,-1.95,0,1.95,3.95])box(TB,x,y,Z+.02,.2,u,.16,0,2);box(TB,0,y+u-.22,Z+.02,8,.22,.18,0,2);if(k==0)for(const s of[-1,1])tube(TB,[[s*3.8,y+.1,Z+.03],[s*2.1,y+.75,Z+.03]],.09,.09,4,2)}
   else if(k==1){win(Z,y+.85,x4,TB2);for(const x of x4)for(const s of[-1,1])box(c,x+s*.86,y+.75,Z+.06,.42,1.5,.1,0,2)}
   else{win(Z,y+.85,x4,0xe6dcc6);if(i==0){box(TB2,0,y+.02,Z+.55,5.2,.16,1.1,0,2);for(let j=0;j<9;j++)box(TB2,-2.4+j*.6,y+.18,Z+1.02,.1,.8,.08,0,2);box(TB,0,y+.95,Z+1.02,5.1,.1,.14,0,2)}box(0xe6dcc6,0,y+u-.16,Z+.04,8,.16,.16,0,3)}}
  // ---- one roof along the whole row; dormers and chimneys as each has them
  gable(this.roof,0,e,0,8,rh,8.1,0,w,this.m);box(q==1?S3:TB,0,e-.16,Z+.3,8,.2,.5,0,q==1?0:2);
  if(q!=2&&k%2==0){const x=k==2?1.2:-1.2;box(w,x,e+.5,Z-1.05,1.7,1.7,1.7,0,3);box(BK,x,e+.8,Z-.17,.95,1.05,.08,0,4);gable(this.roof,x,e+2.2,Z-1.2,2.3,1,2.3,1.571,w,this.m)}
  if(k!=3){const x=k%2?-3.3:3.3;box(S1,x,e+rh*.45,-.8,1.1,rh*.55+1.5,.95);box(S2,x,e+rh+1.95,-.8,1.3,.22,1.15);cyl(0x8a5a44,x,e+rh+2.15,-.8,.22,.18,.55,6,3)}}})}return out}
// from afar: the wall with its rows of windows drawn as one band each, and the roof
export const rowLite=o=>{const[g,u,n]=FL[o.q][o.v];box(o.wall,0,-3,0,8,o.e+3,7,0,3);gable(o.roof,0,o.e,0,8,o.rh,8.1,0,o.wall,o.m);for(let i=0;i<=n;i++){const y=i?g+u*(i-1)+1:1.2;box(0x4a4640,0,y,3.5,5.6,1.05,.06,0,3)}};
