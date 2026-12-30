// Small sounds made in the browser, so there is nothing to download. Silent until the visitor turns them on.
let A,out,wind,purrG,on=false;
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.97*l+.03*(Math.random()*2-1);d[i]=l*4}const s=A.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
function make(){A=new(window.AudioContext||window.webkitAudioContext);out=A.createGain();out.gain.value=0;out.connect(A.destination);
 const f=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();f.type='lowpass';f.frequency.value=420;l.frequency.value=.09;lg.gain.value=190;l.connect(lg).connect(f.frequency);l.start();wind=A.createGain();wind.gain.value=.22;noise().connect(f).connect(wind).connect(out);
 const pf=A.createBiquadFilter(),am=A.createGain(),o=A.createOscillator(),og=A.createGain();pf.type='lowpass';pf.frequency.value=190;am.gain.value=.5;o.frequency.value=24;og.gain.value=.5;o.connect(og).connect(am.gain);o.start();purrG=A.createGain();purrG.gain.value=0;noise().connect(pf).connect(am).connect(purrG).connect(out)}
const to=(p,v,t=.4)=>p.setTargetAtTime(v,A.currentTime,t);
const tone=(f,g,d,at=0)=>{const o=A.createOscillator(),e=A.createGain(),t=A.currentTime+at;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.006);e.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(e).connect(out);o.start(t);o.stop(t+d+.05)};
export const sound={get on(){return on},
 toggle(v=!on){if(v&&!A)make();if(!A)return on;on=v;if(v)A.resume();to(out.gain,v?.8:0,.3);return on},
 /** collar bell; far 0..1 makes it quieter */
 bell(far=0){if(!on)return;const g=.085*(1-far)**2+.004;for(const[f,k,d]of[[2350,1,.9],[3710,.5,.6],[5230,.22,.35]]){tone(f,g*k,d);tone(f*1.012,g*k*.6,d,.11)}},
 heart(){if(!on)return;tone(54,.5,.22);tone(46,.38,.26,.24)},
 purr(v){if(A)to(purrG.gain,v*.9,.25)},hush(v){if(A)to(wind.gain,v?.05:.22,.8)}};
