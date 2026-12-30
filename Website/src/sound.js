// All sound is made in the browser, so there is nothing to download: small sounds here, the background in music.js. It starts at the first tap, unless this visitor has turned it off before.
import{music}from'./music.js';
let A,out,purrG,bg,on=false,want=['room',{}];const saved=()=>{try{return localStorage.getItem('sound')}catch{}},keep=v=>{try{localStorage.setItem('sound',v?1:0)}catch{}};
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.97*l+.03*(Math.random()*2-1);d[i]=l*4}const s=A.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
function make(){A=new(window.AudioContext||window.webkitAudioContext);const safe=A.createDynamicsCompressor();safe.threshold.value=-8;safe.ratio.value=8;safe.connect(A.destination);out=A.createGain();out.gain.value=0;out.connect(safe);
 const pf=A.createBiquadFilter(),am=A.createGain(),o=A.createOscillator(),og=A.createGain();pf.type='lowpass';pf.frequency.value=190;am.gain.value=.5;o.frequency.value=24;og.gain.value=.5;o.connect(og).connect(am.gain);o.start();purrG=A.createGain();purrG.gain.value=0;noise().connect(pf).connect(am).connect(purrG).connect(out);
 bg=music(A,out);bg.play(...want);setInterval(()=>on&&A.state=='running'&&bg.fill(2.5),400);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)A.suspend();else if(on)A.resume()})}
const to=(p,v,t=.4)=>p.setTargetAtTime(v,A.currentTime,t);
const tone=(f,g,d,at=0)=>{const o=A.createOscillator(),e=A.createGain(),t=A.currentTime+at;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.006);e.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(e).connect(out);o.start(t);o.stop(t+d+.05)};
export const sound={get on(){return on},
 toggle(v=!on){if(v&&!A)make();if(!A)return on;on=v;if(v){A.resume();bg.fill(2.5)}to(out.gain,v?.8:0,v?.9:.3);return on},
 /** the visitor's own choice, kept for next time */
 choose(){const v=this.toggle();keep(v);return v},
 /** browsers allow sound only after a tap. told(on) when it starts */
 atFirstTap(told,not){if(saved()==='0')return;const f=e=>{if(e.target.closest?.(not))return stop();if(!on)told(this.toggle(true));if(A.state=='running')stop();else A.resume().then(stop,()=>{})},stop=()=>{for(const k of['pointerup','click','keydown'])removeEventListener(k,f,true)};for(const k of['pointerup','click','keydown'])addEventListener(k,f,true)},
 /** the place whose music and air are heard */
 place(k,o={}){want=[k,o];bg?.play(k,o)},
 /** collar bell; far 0..1 makes it quieter */
 bell(far=0){if(!on)return;const g=.085*(1-far)**2+.004;for(const[f,k,d]of[[2350,1,.9],[3710,.5,.6],[5230,.22,.35]]){tone(f,g*k,d);tone(f*1.012,g*k*.6,d,.11)}},
 heart(){if(!on)return;tone(54,.5,.22);tone(46,.38,.26,.24)},
 purr(v){if(A)to(purrG.gain,v*.9,.25)},hush(v){bg?.duck(v)}};
