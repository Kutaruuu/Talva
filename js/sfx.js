// Every sound is made on the spot from noise and tones, so there is nothing to download.
let A=null,out=null,NB=null,vol=.7;
export const volume=v=>{vol=v;if(out)out.gain.value=v*.62};
export function wake(){if(A){if(A.state=='suspended')A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=A.createGain();out.gain.value=vol*.62;const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=6;out.connect(c);c.connect(A.destination);const n=A.sampleRate*2,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;NB=b}
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function noise(t,d,p,type,f0,f1,q=.7,a=.002){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=NB;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);env(g,t,a,p,d);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+a+d+.05)}
function tone(t,d,p,type,f0,f1,a=.002){const s=A.createOscillator(),g=A.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+d);env(g,t,a,p,d);s.connect(g);g.connect(out);s.start(t);s.stop(t+a+d+.05)}
const L={
 shotgun(t,k){noise(t,.02,2.3*k,'highpass',2800,1700);noise(t,.08,2*k,'bandpass',1300,450,.6);noise(t,.5,2.6*k,'lowpass',2600,80);tone(t,.36,2.4*k,'sine',135,29);tone(t,.12,1.1*k,'triangle',230,50);noise(t+.12,1,.45*k,'lowpass',800,80,.7,.03)},
 plas(t,k){tone(t,.13,.5*k,'sawtooth',1500,210);tone(t,.09,.5*k,'square',760,120);noise(t,.05,.5*k,'bandpass',3200,900,1.5)},
 ray(t,k){tone(t,.12,.32*k,'sawtooth',118,112,.02);tone(t,.12,.3*k,'square',236,229,.02);tone(t,.12,.14*k,'sawtooth',1180,1090,.02);noise(t,.12,.4*k,'bandpass',2600,2000,2,.02)},
 orb(t,k){tone(t,.7,1.4*k,'sine',420,38);tone(t,.4,.5*k,'sawtooth',900,90);noise(t,.5,1.1*k,'lowpass',2400,120)},
 ...Object.fromEntries([0,1,2,3,4,5].map(i=>['chg'+i,(t,k)=>{const f=110*2**(i*.38);tone(t,.24,.3*k,'sawtooth',f,f*1.12,.05);tone(t,.24,.3*k,'sine',f*3,f*3.3,.05);noise(t,.2,.12*k,'bandpass',f*8,f*9,4,.05)}])),
 nova(t,k){noise(t,.12,1.6*k,'highpass',2600,700);tone(t,1.6,2*k,'sine',120,20);tone(t,.9,.7*k,'sawtooth',300,30);noise(t,2.4,1.9*k,'lowpass',1700,40);noise(t+.25,2.4,.8*k,'lowpass',420,40,.7,.3)},
 s1(t,k){tone(t,.12,.6*k,'sawtooth',1150,150);tone(t,.12,.6*k,'square',560,80);noise(t,.07,.6*k,'bandpass',2200,700,1.2)},
 s2(t,k){tone(t,.8,.5*k,'sine',820,170,.02);noise(t,.12,.6*k,'bandpass',700,300,2)},
 s3(t,k){for(let i=0;i<4;i++)noise(t+i*.045,.34,.45*k,'bandpass',700+i*150,2600,1.6,.03);tone(t,.3,.4*k,'sawtooth',240,900)},
 ebolt(t,k){tone(t,.16,.42*k,'square',980,170);tone(t,.12,.3*k,'triangle',1800,400)},
 zap(t,k){noise(t,.12,.6*k,'bandpass',3600,1500,4);tone(t,.12,.3*k,'square',1400,1900)},
 metal(t,k){tone(t,.3,.3*k,'triangle',760,640);tone(t,.22,.2*k,'square',331,240);noise(t,.22,.8*k,'bandpass',1500,400,1.4);noise(t+.1,.2,.4*k,'bandpass',2600,900,4)},
 warp(t,k){tone(t,.6,.5*k,'sawtooth',90,980,.05);tone(t+.1,.6,.4*k,'sine',240,1500,.05);noise(t,.6,.5*k,'bandpass',500,3600,2,.2)},
 engine(t,k){noise(t,.5,.3*k,'lowpass',420,360,1,.12);tone(t,.5,.16*k,'sawtooth',74,78,.12)},
 horn(t,k){for(const f of[46,69,92.5,138])tone(t,3.4,.55*k,'sawtooth',f,f*.94,.18);noise(t,3,.4*k,'lowpass',380,120,1,.3)},
 roarm(t,k){for(const f of[62,93,131])tone(t,2,.5*k,'square',f*1.6,f*.4,.1);noise(t,2,.9*k,'bandpass',900,140,1.4,.1)},
 pop(t,k){noise(t,.09,1.6*k,'lowpass',2400,300,1.5);tone(t,.2,1.1*k,'sine',260,60);noise(t+.05,.5,.8*k,'bandpass',900,260,3)},
 laser(t,k){noise(t,.05,2*k,'highpass',3800,1600);tone(t,.5,1*k,'sawtooth',1900,60);tone(t,.8,1.8*k,'sine',170,24);noise(t+.02,1.3,1.7*k,'lowpass',2200,50);noise(t+.3,1.6,.5*k,'lowpass',420,50,.7,.2)},
 pump(t,k){noise(t,.05,.5*k,'bandpass',1500,900,3);noise(t+.03,.09,.3*k,'bandpass',700,400,2);noise(t+.2,.05,.6*k,'bandpass',2200,1200,3);tone(t+.2,.04,.18*k,'square',320,160)},
 pistol(t,k){noise(t,.028,1*k,'highpass',2100,1300);noise(t,.15,.95*k,'lowpass',2900,240);tone(t,.09,.75*k,'triangle',260,70);noise(t+.03,.24,.13*k,'lowpass',900,170)},
 acid(t,k){noise(t,.5,.45*k,'bandpass',1800,500,3,.02);noise(t+.1,.7,.3*k,'highpass',3200,2400,.7,.1)},
 swell(t,k){tone(t,.55,.5*k,'sawtooth',120,520,.1);noise(t,.5,.35*k,'bandpass',500,1900,3,.2)},
 shriek(t,k){for(const f of[640,910,1270])tone(t,1.3,.2*k,'sawtooth',f,f*1.5,.12);noise(t,1.3,.35*k,'bandpass',1500,3200,2,.15)},
 ak(t,k){noise(t,.03,1*k,'highpass',2400,1400);noise(t,.16,1.05*k,'lowpass',3400,260);tone(t,.1,.8*k,'triangle',210,55);noise(t+.03,.34,.16*k,'lowpass',1000,160)},
 gl(t,k){tone(t,.18,1.2*k,'sine',240,60);noise(t,.14,.7*k,'lowpass',900,200)},
 flame(t,k){noise(t,.2,.5*k,'lowpass',700,300,.8,.05);noise(t,.16,.3*k,'bandpass',1500,900,.8,.04)},
 ignite(t,k){noise(t,.3,.6*k,'bandpass',500,1900,1.2,.04);tone(t,.05,.2*k,'square',1900,900)},
 vent(t,k){noise(t,.8,.6*k,'highpass',3600,1700,.7,.03)},
 whir(t,k){tone(t,.55,.22*k,'sawtooth',70,250,.3);noise(t,.5,.2*k,'bandpass',500,1600,3,.3)},
 // a hard crack, a chest full of air, and the cave giving it back twice
 war(t,k){noise(t,.018,2.4*k,'highpass',3200,2200);noise(t,.07,2.3*k,'bandpass',1500,500,.6);noise(t,.38,2.6*k,'lowpass',2400,70);tone(t,.34,2.6*k,'sine',118,27);tone(t,.13,1.3*k,'triangle',210,48);noise(t+.13,.42,.55*k,'lowpass',900,110,.7,.02);noise(t+.3,.7,.3*k,'lowpass',520,70,.7,.05)},
 rev(t,k){noise(t,.016,2.6*k,'highpass',3600,2400);noise(t,.06,2.2*k,'bandpass',1900,700,.6);noise(t,.3,2.3*k,'lowpass',3000,90);tone(t,.26,2.3*k,'sine',150,34);tone(t,.1,1.2*k,'triangle',300,64);noise(t+.12,.6,.42*k,'lowpass',1100,110,.7,.02);noise(t+.24,.03,.5*k,'bandpass',2600,1700,5)},
 empties(t,k){for(let i=0;i<6;i++){const q=t+.05+i*.035+Math.random()*.03;tone(q,.07,.16*k,'triangle',2600+Math.random()*900,2300);noise(q,.02,.2*k,'bandpass',4200,3300,5)}},
 clack(t,k){noise(t,.03,.8*k,'bandpass',2400,1500,3);noise(t+.07,.04,1*k,'bandpass',1500,800,2.5);tone(t+.07,.06,.35*k,'square',260,120)},
 thud(t,k){noise(t,.09,1.1*k,'lowpass',1100,140,1.2);tone(t,.12,1*k,'sine',150,45);noise(t+.02,.12,.6*k,'bandpass',650,240,3)},
 rif(t,k){noise(t,.025,1*k,'highpass',2800,1700);noise(t,.13,1*k,'lowpass',3800,300);tone(t,.09,.7*k,'triangle',280,70);tone(t,.05,.12*k,'sine',1900,1300)},
 gat(t,k){noise(t,.02,1*k,'highpass',2200,1200);noise(t,.11,1.05*k,'lowpass',2600,200);tone(t,.07,.9*k,'triangle',170,50)},
 swing(t,k){noise(t+.06,.2,.55*k,'bandpass',500,1700,1.4,.07)},
 clang(t,k){noise(t,.04,.8*k,'bandpass',2600,1700,3);tone(t,.3,.22*k,'triangle',1480,1400);tone(t,.2,.14*k,'triangle',2310,2250);noise(t+.02,.2,.5*k,'lowpass',900,200)},
 ore(t,k){[880,1175,1568].forEach((f,i)=>tone(t+i*.06,.2,.16*k,'triangle',f,f));noise(t,.25,.7*k,'lowpass',1500,200)},
 buzz(t,k){tone(t,.5,.16*k,'sawtooth',150,170,.1);tone(t,.5,.12*k,'sawtooth',157,164,.1)},
 spitout(t,k){noise(t,.16,.7*k,'bandpass',900,300,2);tone(t,.14,.35*k,'sawtooth',210,90)},
 empty(t,k){noise(t,.03,.35*k,'bandpass',2600,2000,5)},
 mag(t,k){noise(t,.05,.5*k,'bandpass',900,600,3);noise(t+.12,.03,.3*k,'bandpass',2600,1500,4)},
 slap(t,k){noise(t,.05,.7*k,'bandpass',1300,700,2);tone(t,.05,.25*k,'triangle',240,110);noise(t+.02,.04,.35*k,'bandpass',3000,1800,4)},
 shell(t,k){noise(t,.035,.45*k,'bandpass',1900,1200,4);noise(t+.05,.04,.3*k,'bandpass',900,600,3)},
 spin(t,k){for(let i=0;i<7;i++)noise(t+i*(.03+i*.006),.018,.34*k,'bandpass',2600-i*120,1900,6)},
 rack(t,k){noise(t,.06,.5*k,'bandpass',1500,2400,3);noise(t+.11,.05,.6*k,'bandpass',2300,1000,3)},
 squish(t,k){noise(t,.16,.7*k,'lowpass',900,160,2);tone(t,.12,.4*k,'sawtooth',120,40);noise(t+.05,.2,.35*k,'bandpass',500,220,4)},
 hit(t,k){tone(t,.045,.22*k,'square',1250,980)},head(t,k){tone(t,.05,.25*k,'square',1750,1500);noise(t,.1,.5*k,'lowpass',1400,200)},
 hiss(t,k){noise(t,.6,.35*k,'highpass',2600,4200,.7,.08)},
 groan(t,k){const f=70+Math.random()*50;tone(t,.7,.3*k,'sawtooth',f*1.3,f*.8,.12);noise(t,.6,.12*k,'bandpass',420,260,3,.1)},
 bite(t,k){noise(t,.1,.7*k,'lowpass',1300,300);tone(t,.16,.4*k,'sawtooth',190,70)},
 hurt(t,k){tone(t,.2,.8*k,'sine',95,45);noise(t,.1,.35*k,'lowpass',600,200)},heart(t,k){tone(t,.11,.7*k,'sine',62,42);tone(t+.16,.11,.5*k,'sine',56,38)},
 scream(t,k){const f=520+Math.random()*320;tone(t,.4,.2*k,'sawtooth',f,f*1.35,.03)},
 boom(t,k){noise(t,1.1,1.7*k,'lowpass',1500,50);tone(t,.7,1.7*k,'sine',95,24);noise(t,.07,1*k,'highpass',1200,600)},
 step(t,k){tone(t,.8,1.9*k,'sine',52,20);noise(t,.9,1.1*k,'lowpass',340,50);noise(t+.1,1.3,.4*k,'bandpass',900,200,1)},
 roar(t,k){for(const f of[58,83,117])tone(t,2.6,.5*k,'sawtooth',f*1.5,f*.6,.25);noise(t,2.4,.7*k,'bandpass',500,150,1.2,.2)},
 siren(t,k){for(let i=0;i<3;i++){tone(t+i*1.5,.75,.2*k,'triangle',430,860,.05);tone(t+.75+i*1.5,.75,.2*k,'triangle',860,430,.02)}},
 crash(t,k){noise(t,1.3,1.2*k,'lowpass',900,90);for(let i=0;i<5;i++)noise(t+.1+i*.13+Math.random()*.08,.16,.5*k,'bandpass',700-i*60,260,1.5);tone(t,.5,.7*k,'sine',70,28)},
 whoosh(t,k){noise(t,.9,.9*k,'bandpass',300,1400,1.2,.25);tone(t,.7,.5*k,'sawtooth',70,150,.15)},
 beam(t,k){tone(t,.3,.28*k,'sawtooth',210,190,.03);tone(t,.3,.2*k,'square',424,380,.03);noise(t,.3,.3*k,'bandpass',2400,1800,3,.03)},
 charge(t,k){tone(t,1.1,.5*k,'sawtooth',60,320,.5);noise(t,1.1,.5*k,'bandpass',300,2200,2,.6)},
 fall(t,k){tone(t,3.2,.3*k,'sine',1900,260,.4)},
 nuke(t,k){noise(t,.2,2*k,'highpass',900,300);noise(t,7,2*k,'lowpass',900,26);tone(t,5,2*k,'sine',58,17);noise(t+1.4,6,.9*k,'lowpass',240,40,.7,.6)},
 unlock(t,k){[523,659,784,1047].forEach((f,i)=>tone(t+i*.09,.26,.2*k,'triangle',f,f))},ping(t,k){tone(t,.12,.2*k,'triangle',880,880)},down(t,k){[392,330,262,196].forEach((f,i)=>tone(t+i*.16,.4,.22*k,'triangle',f,f*.98))}};
const SOFT={laser:.75,plas:.3,ray:.34,orb:.7,nova:.8,s1:.3,s2:.5,s3:.45,ebolt:.32,zap:.4,metal:.5,warp:.6,engine:.4,horn:.75,roarm:.6,pop:.8,rif:.4,gat:.34,war:.62,rev:.62,empties:.6,clack:.6,thud:.6,flame:.4,ignite:.6,vent:.45,whir:.6,swing:.7,clang:.5,ore:.7,buzz:.5,ak:.42,pistol:.42,shriek:.6,shotgun:.6,pump:.6,gl:.7,mag:.6,slap:.6,shell:.6,spin:.5,rack:.6,empty:.7,scream:.7,hit:.7,head:.7};
const last={};
// k: loudness, 0 to 1. The same sound never piles up on itself within a few hundredths of a second
export function play(n,k=1){if(!A||!vol||k<.02||document.hidden)return;const t=A.currentTime;if(last[n]&&t-last[n]<(n=='ak'||n=='rif'||n=='gat'||n=='pistol'||n=='shotgun'||n=='war'||n=='rev'?.01:n=='flame'||n=='ray'?.095:n=='plas'||n=='s1'?.03:.05))return;last[n]=t;try{L[n]?.(t+.001,Math.min(1,k)*(SOFT[n]||1))}catch{}}
export const at=(n,d,r=60,k=1)=>play(n,k*Math.max(0,1-d/r)**1.4);
