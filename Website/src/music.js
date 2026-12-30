// Background music and places, played note by note by the browser: no recordings, nothing to download, and it never loops the same way twice.
// const m=music(ctx,out);m.play('room'|'quiet'|'gate'|'meadow'|'window'|'sea'|'blanket',{late});m.duck(true)      late = a candle is lit and it is evening
const hz=m=>440*2**((m-69)/12),R=Math.random,near=(v,d)=>v+(R()*2-1)*d;
// left hand: [chord notes]. right hand: [beat,note,...]. Everything sits in F or its neighbours, so one place can melt into the next
const SONG={
 room:{beat:.94,n:4,hand:[[41,48,57],[40,48,55],[38,45,53],[46,53,62],[45,53,60],[43,50,58],[48,53,58],[41,48,57],[46,53,58],[45,53,60],[43,50,58],[48,55,58],[38,45,53],[46,53,57],[48,53,58],[41,48,53]],
  tune:[[0,72,2,69,3,72],[0,76,2,74,3,72],[0,74,1.5,72,2,69],[0,70,2,74],[0,72,2,77,3,76],[0,74,2,70],[0,72,2,70,3,67],[0,69],[1,65,2,70,3,74],[0,72,3,69],[0,70,1.5,69,2,67],[0,67,2,72],[0,77,2,76,3,74],[0,74,2,72],[0,70,2,67],[0,65]]},
 gate:{beat:1.15,n:4,pad:[[53,60,69,72],[53,60,69,72],[46,58,65,72],[46,58,65,72],[50,57,65,69],[50,57,65,69],[48,55,64,67],[48,58,65,67]],
  tune:[[0,72,1,77,2,81,3,84],[1,79],[0,70,1,74,2,77,3,82],[2,79],[0,69,1,74,2,77,3,81],[1,84],[0,72,1,76,2,79,3,84],[2,86]]},
 meadow:{beat:.74,n:4,pad:[[41,57,60,65],0,[46,58,62,65],0,[50,57,62,65],0,[48,55,60,64],0],
  tune:[[0,77,1,72,1.5,74,2.5,69],[0,72,2,69,3,67],[0,74,1,70,1.5,72,2.5,65],[0,70,2,74],[0,81,1,77,1.5,79,2.5,74],[0,77,2,74,3,72],[0,76,1,72,1.5,74,2.5,67],[0,72]]},
 window:{beat:1.02,n:4,hand:[[48,55,64],[45,52,60],[41,48,57],[43,50,59],[40,52,59],[41,53,60],[43,50,62],[48,55,64]],
  tune:[[0,79,2,83],[0,84,2,79,3,76],[0,76,2,81],[0,79],[1,83,2,79],[0,81,2,76],[0,74,2,79],[0,76]]},
 sea:{beat:1.3,n:4,pad:[[46,53,62,69],0,[45,53,60,72],0,[43,50,58,65],0,[41,48,57,67],0],
  tune:[[0,58,.5,65,1,69,1.5,74],[2,72],[0,57,.5,65,1,72,1.5,77],[2,74],[0,55,.5,62,1,65,1.5,70],[2,69],[0,53,.5,60,1,67,1.5,69],[]]},
 blanket:{beat:.8,n:3,hand:[[53,60,65],[53,60,64],[50,57,65],[50,57,64],[46,58,62],[46,58,65],[48,55,64],[48,58,64],[53,60,65],[45,60,65],[46,58,62],[43,58,62],[48,57,65],[48,55,64],[41,53,60],[41,53,60]],
  tune:[[0,81,2,79],[0,77],[0,77,2,76],[0,74],[0,74,1,77,2,74],[0,72],[0,70,2,72],[0,67],[0,81,2,79],[0,84],[0,82,1,79,2,77],[0,74],[0,72,2,77],[0,76,2,74],[0,77],[]]}};
export function music(A,out,mute={}){
 const sr=A.sampleRate,buf=(sec,ch,f)=>{const b=A.createBuffer(ch,sr*sec|0,sr);for(let c=0;c<ch;c++)f(b.getChannelData(c),c);return b},gain=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g},filt=(type,f,to,q=.5)=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const main=gain(1.7,out),room=A.createConvolver();room.buffer=buf(2.8,2,d=>{let l=0;for(let i=0;i<d.length;i++){const t=i/d.length;l+=(.35-.27*t)*((R()*2-1)-l);d[i]=l*(1-t)**3.2*Math.min(1,i/sr/.012)}});room.connect(main);
 const hush=buf(6,1,d=>{let l=0;for(let i=0;i<d.length;i++){l=.97*l+.03*(R()*2-1);d[i]=l*4}for(let i=0,n=sr/4|0;i<n;i++)d[i]=d[i]*Math.sqrt(i/n)+d[d.length-n+i]*Math.sqrt(1-i/n)}),fire=()=>buf(11,2,d=>{for(let k=0;k<30;k++){let i=R()*(d.length-2000)|0;const a=.05+.5*R()**4,n=60+R()*700;let l=0;for(let j=0;j<n;j++){l+=.45*((R()*2-1)-l);d[i+j]+=l*a*Math.exp(-j/n*5)}}});
 const loop=(b,to,end=b.duration)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=end;s.connect(to);s.start(A.currentTime,R()*end);return s};
 const pan=(x,to)=>{if(!A.createStereoPanner)return to;const p=A.createStereoPanner();p.pan.value=x;p.connect(to);return p};
 /** one struck note: soft start, long fade, the brightness fading first */
 const note=(S,t,m,v,{len=3,wave='sine',cut=0,parts=[[1,1,1]],att=.008,wet=.35,x=0})=>{const to=pan(x,S.g),f=hz(m);const e=A.createGain();e.gain.value=1;let at=e;if(cut){at=filt('lowpass',cut*3,e,.3);at.frequency.setValueAtTime(cut*3,t);at.frequency.exponentialRampToValueAtTime(cut,t+len*.35)}e.connect(to);const w=gain(wet,S.wet);e.connect(w);
  for(const[k,a,d]of parts){const o=A.createOscillator(),g=gain(0,at);o.type=wave;o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+att);g.gain.exponentialRampToValueAtTime(1e-4,t+len*d);o.connect(g);o.start(t);o.stop(t+len*d+.05);if(k==parts[0][0])o.onended=()=>{e.disconnect();w.disconnect();to!=S.g&&to.disconnect()}}};
 const PLAY={felt:(S,t,m,v)=>note(S,t,m,v,{len:4.6*(261/hz(m))**.35,att:.016,cut:900,wave:'sine',parts:[[1,1,1],[1.003,.35,.8],[2.001,.3,.55],[3.004,.1,.35]],x:(m-60)/70}),
  box:(S,t,m,v)=>note(S,t,m,v,{len:2.6,att:.003,parts:[[1,1,1],[2.002,.12,.5],[4.02,.09,.16]],wet:.6,x:near(.1,.35)}),
  thumb:(S,t,m,v)=>note(S,t,m,v,{len:1.7,att:.004,parts:[[1,1,1],[2.01,.1,.4],[5.9,.07,.05]],wet:.4,x:near(-.1,.3)}),
  harp:(S,t,m,v)=>note(S,t,m,v,{len:3.6,att:.005,wave:'triangle',cut:1100,parts:[[1,.9,1],[2.001,.16,.5]],wet:.5,x:(m-66)/45}),
  glass:(S,t,m,v)=>note(S,t,m,v,{len:4.4,att:.05,parts:[[1,1,1],[1.004,.6,1],[2.003,.1,.6]],wet:.9,x:near(0,.5)})};
 const pad=(S,t,c,d,v)=>{const f=filt('lowpass',520,S.g,.2),w=gain(.7,S.wet),e=A.createGain();e.connect(f);e.connect(w);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+d*.4);e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d*1.25);let l;for(const m of c)for(const k of[-4,4]){const o=l=A.createOscillator();o.type='triangle';o.frequency.value=hz(m);o.detune.value=near(k,1);o.connect(e);o.start(t);o.stop(t+d*1.25+.05)}l.onended=()=>{f.disconnect();w.disconnect();e.disconnect()}};
 /** air: moving noise. f = how dark, v = how loud, move = how much it swells */
 const air=(S,f,v,move=.45,every=.09)=>{const g=gain(v,S.air),b=filt('lowpass',f,g),l=A.createOscillator(),a=gain(f*move,b.frequency),c=gain(v*move,g.gain);l.frequency.value=every;l.connect(a);l.connect(c);l.start();S.own.push(loop(hush,b,5.75),l)};
 const sing=(S,t,fs,len,v,x)=>{const o=A.createOscillator(),g=gain(0,pan(x,S.air));o.frequency.setValueAtTime(fs[0],t);fs.slice(1).forEach((f,i)=>o.frequency.linearRampToValueAtTime(f,t+len*(i+1)/(fs.length-1)));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*.3);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(S.wet);o.start(t);o.stop(t+len+.02);o.onended=()=>g.disconnect()};
 const bird=(S,t)=>{const f=near(3000,500),x=near(0,.8);for(let i=0,n=2+R()*3|0;i<n;i++)sing(S,t+i*near(.21,.02),[f,f*near(1.2,.08),f*near(.95,.06)],.11,.011,x)},cricket=(S,t)=>{const x=near(0,.7),f=near(4100,150);for(let i=0;i<3;i++)for(let j=0;j<4;j++)sing(S,t+i*.62+j*.045,[f,f],.036,.0055,x)};
 const chime=(S,t)=>{let k=t;for(let i=0,n=3+R()*4|0;i<n;i++){PLAY.glass(S,k,[84,86,88,91,93,96][R()*6|0],.011);k+=.12+R()*.5}};
 const wave=(S,t)=>{const d=near(9,1),s=A.createBufferSource(),g=gain(0,pan(near(0,.35),S.air)),f=filt('lowpass',300,g);s.buffer=hush;s.loop=true;s.loopEnd=5.75;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(1500,t+d*.42);f.frequency.exponentialRampToValueAtTime(280,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+d*.42);g.gain.exponentialRampToValueAtTime(.002,t+d);s.connect(f);s.start(t,R()*5);s.stop(t+d+.05);s.onended=()=>g.disconnect()};
 const fireside=(S,v)=>{S.own.push(loop(logs??=fire(),filt('lowpass',3200,gain(v,S.air))))};
 // how each place sounds. lead, hand = instrument and loudness; now and then = [what,from,to] seconds apart
 const PLACE={room:{song:'room',lead:['felt',.095],hand:['felt',.05],on(S){air(S,240,.05);fireside(S,.2)}},
  quiet:{on(S){air(S,240,.06);fireside(S,.3)}},
  gate:{song:'gate',lead:['glass',.042],pad:.016,on(S){air(S,430,.08,.45,.07)}},
  meadow:{song:'meadow',lead:['thumb',.095],pad:.013,on(S){air(S,520,.05,.5,.11)},then:S=>S.late?[cricket,2.5,6]:[bird,4,11]},
  window:{song:'window',lead:['harp',.11],hand:['harp',.08],on(S){air(S,700,.032,.5,.08)},then:()=>[chime,7,15]},
  sea:{song:'sea',lead:['harp',.09],pad:.016,on(S){air(S,300,.04)},then:()=>[wave,6,8]},
  blanket:{song:'blanket',lead:['box',.09],hand:['box',.042],on(S){air(S,200,.06,.3,.2);fireside(S,.13)}}};
 let S=null,logs;
 const start=(k,late)=>{const p=PLACE[k],g=gain(0,main),n={k,p,late,g,own:[],bar:0,at:A.currentTime+(p.song?1.2:0),odd:A.currentTime+3};n.air=gain(mute.air?0:1,g);n.wet=gain(.9,room);n.w=n.wet;p.on(n);return n};
 function fill(S,till){const p=S.p,s=SONG[p.song];if(s)while(S.at<till){const t=S.at,b=s.beat,i=S.bar%s.tune.length,again=S.bar>=s.tune.length,L=s.tune[i];
   if(s.hand)s.hand[i].forEach((m,j)=>PLAY[p.hand[0]](S,t+j*b*1+R()*.02,m,near(p.hand[1],p.hand[1]*.12)));if(s.pad?.[i])pad(S,t,s.pad[i],b*s.n*(s.pad[1]?1:2),p.pad);
   for(let j=0;j<L.length;j+=2)if(!again||j==0||R()>.22)PLAY[p.lead[0]](S,t+L[j]*b+R()*.025,L[j+1]+(again&&R()<.08?12:0),near(p.lead[1],p.lead[1]*.15));
   S.at+=b*s.n*(i==s.tune.length-1?1.5:near(1,.012));S.bar++}
  const o=p.then?.(S);if(o)while(S.odd<till){o[0](S,S.odd);S.odd+=o[1]+R()*(o[2]-o[1])}}
 const leave=(S,sec)=>{const t=A.currentTime;S.g.gain.cancelScheduledValues(t);S.g.gain.setTargetAtTime(0,t,sec/4);S.wet.gain.setTargetAtTime(0,t,sec/4);S.gone=true;setTimeout(()=>{for(const o of S.own)try{o.stop()}catch{}S.g.disconnect();S.wet.disconnect()},sec*1000+400)};
 return{fill(ahead){if(S)fill(S,A.currentTime+ahead)},get now(){return S?.k},
  play(k,{late=false,slow=3.4}={}){if(!PLACE[k])k='meadow';if(S?.k==k){S.late=late;return}if(S)leave(S,slow);S=start(k,late);S.g.gain.setTargetAtTime(1,A.currentTime,slow/3)},
  /** lets the purr and the heartbeat be heard */
  duck(v){main.gain.setTargetAtTime(v?.48:1.7,A.currentTime,.9)}}}
