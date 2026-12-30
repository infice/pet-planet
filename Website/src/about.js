// The page about the site: soft 3D stars that gather into a number or a shape, and can be touched. Without WebGL the words still work.
const $=q=>document.querySelector(q),tabs=[...document.querySelectorAll('[role=tab]')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/** how many pets have been sent to their star. Fewer than 10, or not known: words in place of a number. ?n= tries one */
const asked=new URLSearchParams(location.search).get('n'),sent=/^\d{1,6}$/.test(asked??'')?+asked:0,many=sent>=10;
const says=()=>many?(open?`น้องที่กลับดาวไปแล้ว ${sent.toLocaleString('en')} ดวง`:'ดวงแล้ว ที่น้องได้กลับดาวของเขา'):'ดาวดวงแรกๆ กำลังส่องแสง';
let open='',form=()=>{},chime=()=>{};$('#count').textContent=says();
const pick=(k,focus)=>{open=open==k?'':k;for(const t of tabs){const on=t.dataset.k==open;t.ariaSelected=on;t.tabIndex=on||!open&&t==tabs[0]?0:-1;$('#p-'+t.dataset.k).classList.toggle('on',on);if(focus&&on)t.focus()}$('#p').classList.toggle('on',!open);$('#count').textContent=says();form(open);chime(tabs.findIndex(t=>t.dataset.k==open)+2)};
tabs.forEach((t,i)=>{t.onclick=()=>pick(t.dataset.k);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)pick(tabs[(i+d+4)%4].dataset.k,true)}});
/* sound: small bells, only after a touch */
let ac,loud=true,last=0;const NOTES=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];
chime=(n,v=.05)=>{if(!loud||!navigator.userActivation?.hasBeenActive)return;ac??=new AudioContext;const t=ac.currentTime;if(t-last<.05&&last)return;last=t;for(const[m,g]of[[1,1],[2.76,.25]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=NOTES[n%8]*m;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v*g,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+1.5/m);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+1.6)}};
$('#sound').onclick=e=>{loud=!loud;e.currentTarget.ariaPressed=loud;e.currentTarget.ariaLabel=loud?'ปิดเสียง':'เปิดเสียง';chime(4)};
try{const T=await import('three');
 const cv=$('#sky'),R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),S=new T.Scene,C=new T.PerspectiveCamera(30,1,.1,100);C.position.z=20;R.toneMapping=T.NoToneMapping;
 S.add(new T.HemisphereLight('#fff4e4','#b58ad6',2.1));const sun=new T.DirectionalLight('#fff0d0',1.9);sun.position.set(-4,7,9);S.add(sun);const rim=new T.DirectionalLight('#ff9ec4',1.3);rim.position.set(6,-3,-2);S.add(rim);
 /* one soft star: a ball pressed flat, its edge pulled into five round points */
 const puff=new T.SphereGeometry(1,40,12).rotateX(Math.PI/2),A=puff.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),k=.82+.2*Math.cos(5*(Math.atan2(y,x)-Math.PI/2))*Math.min(1,Math.hypot(x,y)*1.2);A.setXYZ(i,x*k,y*k,z*.5)}puff.computeVertexNormals();
 const N=300,mesh=new T.InstancedMesh(puff,new T.MeshStandardMaterial({roughness:.55}),N),COL=['#ffdf8e','#ffe9b8','#ffd27a','#ffc9a8','#ffb8c8','#fff1d6','#dcc6ff'].map(c=>new T.Color(c));mesh.frustumCulled=false;S.add(mesh);
 const rnd=(a=1,b=0)=>b+Math.random()*(a-b),st=Array.from({length:N},(_,i)=>{mesh.setColorAt(i,COL[Math.random()**1.4*7|0]);return{p:new T.Vector3(rnd(9,-9),rnd(8,-14),rnd(3,-6)),v:new T.Vector3,to:new T.Vector3,s:.01,size:.2,r:rnd(6.3),w:0,ph:rnd(6.3),d:rnd(.5),free:false,hot:0}});
 /* clouds under the stars, made of balls */
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({roughness:1,color:'#ffe3ee'}),44),puffs=Array.from({length:44},(_,i)=>({x:(i/43-.5)*2.3,y:rnd(.5,-.5),z:rnd(-1,-5),s:rnd(1.7,.8),ph:rnd(6.3)}));cloud.frustumCulled=false;S.add(cloud);
 /* a faint field of far stars */
 const far=new T.BufferGeometry;far.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:240},()=>[rnd(22,-22),rnd(13,-3),-14]).flat(),3));S.add(new T.Points(far,new T.PointsMaterial({color:'#fff3d8',size:.07,transparent:true,opacity:.75})));
 /* shapes: drawn small on a flat canvas, then filled with evenly spaced points */
 const pad=document.createElement('canvas'),X=pad.getContext('2d',{willReadFrequently:true});
 const draw={num(){const t=sent.toLocaleString('en');X.font='600 200px "Playpen Sans Thai"';X.fillText(t,300,200,560)},star(){X.beginPath();for(let a=0;a<6.29;a+=.05){const k=130*(.76+.27*Math.cos(5*a));X.lineTo(300+Math.sin(a)*k,200-Math.cos(a)*k)}X.fill()},...Object.fromEntries(tabs.map(t=>[t.dataset.k,()=>{X.translate(300-132,200-132);X.scale(11,11);X.fill(new Path2D(t.querySelector('path').getAttribute('d')))}]))};
 const spots=(k,most)=>{pad.width=600;pad.height=400;X.textAlign='center';X.textBaseline='middle';X.fillStyle='#000';X.save();draw[k]();
  if(k=='cat'){X.globalCompositeOperation='destination-out';for(const x of[7.9,16.1]){X.beginPath();X.arc(x,12.2,2,0,7);X.fill()}}X.restore();
  const D=X.getImageData(0,0,600,400).data,at=(x,y)=>D[((y|0)*600+(x|0))*4+3]>128;let lo=5,hi=50,out=[],g=0;for(let n=0;n<14;n++){const d=g=(lo+hi)/2,o=[];for(let y=8,r=0;y<392;y+=d*.866,r++)for(let x=8+(r%2)*d/2;x<592;x+=d)if(at(x,y))o.push([x,y]);if(o.length>most)lo=d;else{hi=d;out=o;g=d}}
  let a=600,b=0,c=400,e=0;for(const[x,y]of out){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);e=Math.max(e,y)}return{pts:out.map(([x,y])=>[x-(a+b)/2,(c+e)/2-y]),gap:hi,w:b-a+hi,h:e-c+hi}};
 let W=1,H=1,cx=0,cy=0,bw=1,bh=1,base=0,cloudW=1,kind='',turn=0,tilt=0,vt=0,leaving=0;
 form=k=>{kind=k||(many?'num':'star');const o=spots(kind,kind=='num'?210:180),z=Math.min(bw/o.w,bh/o.h),free=st.map((_,i)=>i).sort((a,b)=>st[a].d-st[b].d);turn=still?0:-.5;vt=0;
  st.forEach(s=>s.free=true);o.pts.forEach(([x,y],i)=>{const s=st[free[i]];s.free=false;s.to.set(x*z,y*z,0);s.size=o.gap*z*.56;s.d=Math.random()*.45;s.wait=still?0:s.d;if(!still)s.v.add(new T.Vector3(rnd(3,-3),rnd(3,-1),rnd(5,-1)))});
  let spare=0;for(const s of st)if(s.free){s.d=Math.random()*.45;s.wait=s.d;s.size=++spare<38?rnd(.17,.08):0;s.to.set(rnd(W/2,-W/2),rnd(H/2,base+.5),rnd(-2,-7))}};
 const fit=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();H=2*20*Math.tan(Math.PI/12);W=H*w/h;const u=H/h,r=$('.room').getBoundingClientRect(),c=$('#count').getBoundingClientRect(),q=$('.card').getBoundingClientRect(),wide=q.right<r.left+40,top=r.top+(wide?h*.12:22),bottom=c.top-(wide?24:8);cx=((r.left+r.right)/2-w/2)*u;cy=(h/2-(top+bottom)/2)*u;bw=Math.min((r.width-(wide?40:18))*u,H*.95);bh=(bottom-top)*u;base=wide?-H/2:(h/2-q.top)*u;cloudW=W;form(open)};
 /* touch: near stars are pushed aside, a drag turns the shape, a tap sends a ripple */
 const ray=new T.Raycaster,P=new T.Vector2,hit=new T.Vector3,plane=new T.Plane(new T.Vector3(0,0,1),0);let near=false,held=false,px=0,py=0,moved=0;
 const aim=e=>{P.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(P,C);ray.ray.intersectPlane(plane,hit)};
 const ripple=(f=9)=>{let n=0;for(const s of st){const d=s.p.distanceTo(hit);if(d<3.2){s.v.addScaledVector(s.p.clone().sub(hit).setZ(rnd(1.5,.3)).normalize(),f*(1-d/3.2));s.hot=1;s.w+=rnd(9,-9);n++}}return n};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);aim(e);held=near=true;moved=0;px=e.clientX;py=e.clientY;cv.classList.add('held');ripple();chime(Math.random()*8|0)};
 cv.onpointermove=e=>{aim(e);near=true;if(held){const dx=e.clientX-px;moved+=Math.abs(dx);vt=dx*.09;tilt+=(e.clientY-py)*.004;tilt=Math.max(-.6,Math.min(.6,tilt));px=e.clientX;py=e.clientY}};
 cv.onpointerup=cv.onpointercancel=e=>{held=false;cv.classList.remove('held');if(e.pointerType!='mouse')near=false};cv.onpointerleave=()=>near=false;
 const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,Z=new T.Vector3,goal=new T.Vector3,L=new T.Color,own=st.map((_,i)=>{const c=new T.Color;mesh.getColorAt(i,c);return c}),WHITE=new T.Color('#fffdf4');let t0=performance.now(),rung=0;
 const step=now=>{const dt=Math.min(.033,(now-t0)/1000),t=now/1000;t0=now;if(document.hidden)return;
  if(!held){turn+=vt*dt*3;vt*=Math.exp(-dt*2.2);turn=((turn+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;turn*=Math.exp(-dt*(Math.abs(vt)>.6?.1:1.5));tilt*=Math.exp(-dt*1.5)}else{turn+=vt*dt*6;vt*=Math.exp(-dt*12)}
  const sw=still?0:Math.sin(t*.5)*.13,ct=Math.cos(turn+sw),sn=Math.sin(turn+sw),cl=Math.cos(tilt),sl=Math.sin(tilt);let touched=0;
  st.forEach((s,i)=>{if(s.wait>0)s.wait-=dt;else{if(s.free)goal.copy(s.to);else goal.set(cx+s.to.x*ct,cy+s.to.y*cl+s.to.x*sn*sl,-s.to.x*sn+s.to.y*sl);if(!still){goal.x+=Math.sin(t*.7+s.ph)*(s.free?.35:.03);goal.y+=Math.cos(t*.6+s.ph*2)*(s.free?.35:.04)}
    if(leaving){s.v.y+=dt*(26+s.d*40);s.v.z+=dt*9}else s.v.addScaledVector(goal.sub(s.p),dt*(s.free?3:22))}
   if(near&&!leaving){const dx=s.p.x-hit.x,dy=s.p.y-hit.y,d=Math.hypot(dx,dy);if(d<1.15&&!s.free){const f=(1-d/1.15)*60*dt;s.v.x+=dx/(d+.05)*f;s.v.y+=dy/(d+.05)*f;s.v.z+=f*.9;if(s.hot<.25)touched++;s.hot=Math.max(s.hot,.85)}}
   s.v.multiplyScalar(Math.exp(-dt*(leaving?.4:s.free?2.6:5)));s.p.addScaledVector(s.v,dt);s.w-=s.w*dt*1.6;s.r+=s.w*dt;s.hot*=Math.exp(-dt*2);s.s+=(s.size-s.s)*Math.min(1,dt*4);
   E.set(-s.v.y*.09+tilt*.7+Math.sin(t*.8+s.ph)*.16,s.v.x*.12+(turn+sw)*.75+Math.cos(t*.7+s.ph)*.2,Math.sin(s.ph)*.22+Math.sin(s.r)*.5);Z.setScalar(s.s*(1+s.hot*.35+(still?0:Math.sin(t*1.6+s.ph*3)*.05)));mesh.setMatrixAt(i,M.compose(s.p,Q.setFromEuler(E),Z));mesh.setColorAt(i,L.copy(own[i]).lerp(WHITE,Math.min(1,s.hot*.8)))});
  if(touched&&now-rung>110){rung=now;chime(Math.random()*8|0,.022)}
  puffs.forEach((c,i)=>{const o=still?0:Math.sin(t*.25+c.ph)*.25;cloud.setMatrixAt(i,M.compose(goal.set(c.x*cloudW*.62+o,base-.75+c.y*.55+(leaving?-(t-leaving)*5:0),c.z),Q.identity(),Z.set(c.s*1.25,c.s*.8,c.s*.8)))});cloud.instanceMatrix.needsUpdate=mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;R.render(S,C)};
 $('.go').onclick=e=>{if(still||e.metaKey||e.ctrlKey)return;e.preventDefault();const to=e.currentTarget.href;leaving=performance.now()/1000;[2,4,5,7].forEach((n,i)=>setTimeout(()=>chime(n,.05),i*110));document.body.classList.add('leaving');setTimeout(()=>location.href=to,1250)};
 addEventListener('pageshow',e=>{if(e.persisted){leaving=0;document.body.classList.remove('leaving');form(open)}});
 await Promise.race([document.fonts.load('600 200px "Playpen Sans Thai"','0123456789'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});fit();if(still)for(const s of st){s.p.set(s.to.x+(s.free?0:cx),s.to.y+(s.free?0:cy),s.to.z);s.s=s.size}
 let wait;addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(fit,120)});R.setAnimationLoop(step);if(/^(localhost|127\.)/.test(location.hostname))window.S={R,step}
}catch(e){console.warn('stars',e)}
