// All sound is made in the browser, so there is nothing to download: small sounds here, the background in music.js. It starts at the first tap, unless this visitor has turned it off before.
import{music}from'./music.js';
let A,out,purrG,bg,on=false,want=['room',{}];/* seconds into the book's own movement (Offerings/web/book.js) */const OPEN=[1.1,2.05,3.25],TURN=1.35,SHUT=2.1;const saved=()=>{try{return localStorage.getItem('sound')}catch{}},keep=v=>{try{localStorage.setItem('sound',v?1:0)}catch{}};
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.97*l+.03*(Math.random()*2-1);d[i]=l*4}const s=A.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
function make(){A=new(window.AudioContext||window.webkitAudioContext);const safe=A.createDynamicsCompressor();safe.threshold.value=-8;safe.ratio.value=8;safe.connect(A.destination);out=A.createGain();out.gain.value=0;out.connect(safe);
 const pf=A.createBiquadFilter(),am=A.createGain(),o=A.createOscillator(),og=A.createGain();pf.type='lowpass';pf.frequency.value=190;am.gain.value=.5;o.frequency.value=24;og.gain.value=.5;o.connect(og).connect(am.gain);o.start();purrG=A.createGain();purrG.gain.value=0;noise().connect(pf).connect(am).connect(purrG).connect(out);
 bg=music(A,out);bg.play(...want);setInterval(()=>on&&A.state=='running'&&bg.fill(2.5),400);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)A.suspend();else if(on)A.resume()})}
const to=(p,v,t=.4)=>p.setTargetAtTime(v,A.currentTime,t);
const tone=(f,g,d,at=0)=>{const o=A.createOscillator(),e=A.createGain(),t=A.currentTime+at;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.006);e.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(e).connect(out);o.start(t);o.stop(t+d+.05)};
// ---- small sounds for things that are touched. at = seconds from now
const note=(f,g,d,at=0,{to:f2=f,up=.004,type='sine',into=out}={})=>{const o=A.createOscillator(),e=A.createGain(),t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(f2!=f)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+up);e.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(e).connect(into);o.start(t);o.stop(t+d+.05)};
let hiss,hall;
/** paper: noise through a band that moves. peak = when it is loudest, 0..1 */
const paper=(g,d,at,f1,f2,f3,peak=.35)=>{hiss??=(()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),x=b.getChannelData(0);let grain=1;for(let i=0;i<x.length;i++){if(i%170==0)grain=.45+.55*Math.random();x[i]=(Math.random()*2-1)*grain}return b})();
 const s=A.createBufferSource(),b=A.createBiquadFilter(),l=A.createBiquadFilter(),e=A.createGain(),t=A.currentTime+at;s.buffer=hiss;b.type='bandpass';b.Q.value=.8;l.type='lowpass';l.frequency.value=5200;b.frequency.setValueAtTime(f1,t);b.frequency.linearRampToValueAtTime(f2,t+d*peak);b.frequency.linearRampToValueAtTime(f3,t+d);
 e.gain.setValueAtTime(1e-4,t);e.gain.exponentialRampToValueAtTime(g,t+d*peak);e.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(b).connect(l).connect(e).connect(out);s.start(t,Math.random());s.stop(t+d+.05)};
/** a soft cover or page coming to lie */
const pat=(g,at)=>{note(150,g,.16,at,{to:82});paper(g*.7,.09,at,900,700,400,.15)};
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
 /** buttons: a soft wooden tap. The main one is lower and rounder, the others lighter */
 tap(main){if(!on)return;if(main){note(430,.125,.13,0,{to:300});note(860,.024,.06,0,{to:640})}else note(560,.075,.09,0,{to:430})},
 /** a switch goes up when it opens something and down when it closes it */
 flip(v){if(!on)return;note(v?440:554,.062,.09,0,{to:v?430:530});note(v?587:415,.066,.15,.075)},
 /** coming to the memorial: one low open chord that swells and fades, like a bowl being stroked */
 calm(){if(!on)return;if(!hall){const n=A.sampleRate*2.6|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const x=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=.22*((Math.random()*2-1)-l);x[i]=l*(1-i/n)**3}}hall=A.createConvolver();hall.buffer=b;const w=A.createGain();w.gain.value=.55;hall.connect(w).connect(out)}
  for(const[f,g,d,at]of[[130.8,.05,4.6,0],[196,.040,4.4,.10],[261.6,.034,4.2,.22],[392,.020,3.8,.45],[587.3,.010,3.2,.75]])for(const k of[1,1.0035]){note(f*k,g*.6,d,at,{up:.55});note(f*k,g*.5,d*.8,at,{up:.55,into:hall})}},
 /** the book: the cover lifts, the pages run after it. page(): one leaf turns and lies down. shut(): it closes */
 book(still){if(!on)return;if(still){pat(.06,.02);return}note(392,.016,1.6,.1,{up:.12});note(587.3,.012,1.6,.28,{up:.12});paper(.065,.55,OPEN[0],500,1300,700,.4);for(let i=0;i<4;i++)paper(.072-.008*i,.34,OPEN[1]+i*.17,1300,2900+150*i,1500,.45);pat(.085,OPEN[2])},
 page(slide){if(!on)return;if(slide){paper(.035,.38,0,1200,2300,1300,.4);return}paper(.105,.62,.12,1100,3000,1500,.4);paper(.03,.4,.62,2300,1600,900,.3);pat(.05,TURN)},
 shut(still){if(!on)return;if(still){pat(.08,.02);return}for(let i=0;i<3;i++)paper(.04,.32,.55+i*.17,1600,2500,1200,.45);pat(.095,SHUT)},
 heart(){if(!on)return;tone(54,.5,.22);tone(46,.38,.26,.24)},
 purr(v){if(A)to(purrG.gain,v*.9,.25)},hush(v){bg?.duck(v)}};
