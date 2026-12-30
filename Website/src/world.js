// The whole 3D story on one canvas: room by the window, light stairway, star. Built from the three scene pages (Scene_1, Scene_2, Scene_3).
// const w=await world(canvas,{on});  await w.enter('pet')  on(event) tells the page what happened: petstart hugstart hugshort hugend tapcat bell arrive
import*as T from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{OrbitControls}from'three/addons/controls/OrbitControls.js';
import{stageCat}from'./stage.js';import{petting,fingerLight}from'./touch.js';import{wrap,melt}from'./hug.js';import{islands}from'./island.js';import{arrange}from'./offerings.js';import{coats}from'./coats.js';import{collarOf}from'./coat.js';import{hand}from'./hand.js';import{friends}from'./friends.js';import{memoryBook}from'./book.js';import{halo as halo2}from'./halo.js';import{aliveRoom,aliveStairs}from'./alive.js';
const V=(x,y,z)=>new T.Vector3(x,z,-y).multiplyScalar(.01),sm=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),lerp=T.MathUtils.lerp;             // Blender cm -> three.js m
const BREEZE=`uniform float tm,wind;varying float vS;
float gust(float t){float g=.5+.5*sin(t*.62)*cos(t*.37+1.3)+.22*sin(t*1.13+.6);return clamp(g,.08,1.);}
vec3 blow(vec3 p){float h=clamp((.95-p.y)/.715,0.,1.),sd=p.x<0.?0.:1.7,w=h*h*(1.6-.6*h),g=gust(tm-h*.55-sd*.35)*wind;
 float z=.125*w*g+.030*w*(.25+g)*sin(h*7.5-tm*2.5+p.x*6.+sd)+.009*h*h*(.2+g)*sin(h*15.-tm*4.7+p.x*21.);
 float x=.040*w*(.3+g)*sin(tm*.95-h*1.8+sd)+.020*w*(.15+g)*sin(tm*2.6-h*7.+p.x*5.)-sign(p.x)*.085*w*g;
 float o=x*sign(p.x);x*=o>0.?.3:1.;
 return vec3(x,.055*w*g*g,max(z,0.)+.7*max(-o,0.));}
`,BLOW=`vec3 b0=blow(position),bx=blow(position+vec3(.012,0.,0.)),by=blow(position-vec3(0.,.012,0.));vec3 transformed=position+b0;
 vS=((bx.z-b0.z)*.9-(by.z-b0.z)*.55)/.012;`;
const WAY={meadow:[[0,.72],[0,.36]],window:[[0,.88],[0,.68]],sea:[[.29,.92],[.37,.63],[.25,.34]],blanket:[[0,.88],[0,.66]]},KEY={meadow:'Meadow',window:'Window',sea:'Sea',blanket:'Blanket'};
const SHOT={pet:[.10,.445,-.04,0,.372,-.80,.44,.31],wait:[.07,.43,-.13,0,.365,-.80,.40,.30],hug:[.015,.405,-.40,0,.402,-.79,.235,.185]},SEAT=new T.Vector3(0,.222,-.815);
// the star: what has to be in the picture, [x, y, distance, width, height] in metres. all = whole island, cat = where the cat sleeps, memo = the photo and what people left, gift = the same, above a sheet
const LOOK={wide:{all:[.42,.45,5.6,2.75,2.35],cat:[0,.36,5,1.75,1.75],memo:[1.13,.27,4,1.05,1.05],gift:[1.13,.27,4,1.05,1.05]},tall:{all:[.32,.33,5.6,2.75,2.05],cat:[.02,.3,5,1.5,1.5],memo:[1.13,.25,4,1.12,1.05],gift:[1.13,-.26,4,1.12,1.05]}},HOME=new T.Vector3(0,.86,5).normalize();
// clouds of the star that stay: the full ring hid the sky and the neighbours
const CLOUDS=new Set([2,4,6,9,12,15,17,20,23,26,29,31,35]);
export async function world(canvas,{on=()=>{},progress=()=>{}}={}){
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,touchy=matchMedia('(pointer:coarse)').matches;
 const r=new T.WebGLRenderer({canvas,antialias:true,stencil:true});let pr=Math.min(devicePixelRatio,touchy?1.75:2);r.setPixelRatio(pr);
 const s=new T.Scene,sky=new T.Scene,c=new T.PerspectiveCamera(40,1,.05,150);s.background=new T.Color('#2d2a63');
 const hemi=new T.HemisphereLight('#ffe9e0','#ecc4b4',2.2),key=new T.DirectionalLight('#ffd3a0',1.6);        // for the cat only: the scenes carry their own baked light
 const L=new GLTFLoader,TL=new T.TextureLoader,tex=u=>TL.loadAsync(u).then(t=>(t.flipY=false,t.colorSpace=T.SRGBColorSpace,t.anisotropy=8,t));
 let done=0;const step=p=>p.then(v=>(progress(++done/4),v));
 const[g,ns,np,cat]=await Promise.all([step(L.loadAsync('scene_1.glb')),step(tex('scene_1_night_shell.webp')),step(tex('scene_1_night_props.webp')),step(stageCat({pose:'Sit',layers:touchy?12:16,lift:.005}))]);
 const paint=await coats(cat);paint.collar=collarOf(cat);
 // ---- room
 const night={value:0},TI={value:0},WIND={value:.6},PATCH={value:0},outside=[],fg=[],loose=[],frames=[],seen=new Set;let skyM,rim;
 g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,b=m.name;if(/^Sky|Window_Glass/.test(b))outside.push(o);if(/^Foreground/.test(o.name))fg.push(o);if(/^Collar/.test(o.name))loose.push(o);if(b=='Photo_Insert')frames.push(o);
  if(b=='Sky_Night'){m.transparent=true;m.depthWrite=false;o.renderOrder=-1;skyM=m}if(b=='Arch_GlowRim')rim=m;if(m.map)m.map.anisotropy=8;
  if(!/^Room_(Shell|Props|Curtain)$/.test(b)||seen.has(m))return;seen.add(m);const veil=b=='Room_Curtain',props=b=='Room_Props',t2={value:b=='Room_Shell'?ns:np};
  if(veil){m.transparent=true;m.depthWrite=false;m.opacity=.8;m.side=T.DoubleSide;o.renderOrder=2}m.customProgramCacheKey=()=>'site'+b;
  m.onBeforeCompile=p=>{p.uniforms.nightMap=t2;p.uniforms.night=night;let vs=p.vertexShader,fs=p.fragmentShader;
   if(veil){p.uniforms.tm=TI;p.uniforms.wind=WIND;vs=BREEZE+vs.replace('#include <begin_vertex>',BLOW);fs='varying float vS;\n'+fs.replace('#include <opaque_fragment>','outgoingLight*=1.+clamp(vS*1.5,-.34,.26);\n#include <opaque_fragment>')}
   if(props){p.uniforms.patch0=PATCH;vs='varying vec3 vW;\n'+vs.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    fs='varying vec3 vW;uniform float patch0;\n'+fs.replace('#include <map_fragment>',`vec2 sh=vec2(-.027,-.0028);float pk=patch0*step(.19,vW.y)*(1.-smoothstep(.7,1.,length((vW.xz-vec2(.016,-.768))/vec2(.042,.034))));vec4 pa=mix(texture2D(map,vMapUv),texture2D(map,vMapUv+sh),pk),pb=mix(texture2D(nightMap,vMapUv),texture2D(nightMap,vMapUv+sh),pk);
diffuseColor.rgb*=mix(pa.rgb,pb.rgb,night);`)}      // covers the shadow baked under the loose collar while the cat wears it
   else fs=fs.replace('#include <map_fragment>','diffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,texture2D(nightMap,vMapUv).rgb,night);');
   p.vertexShader=vs;p.fragmentShader='uniform sampler2D nightMap;uniform float night;\n'+fs}});
 s.add(g.scene,cat.scene,hemi,key);const liveRoom=aliveRoom(g.scene);let liveStairs;cat.scene.rotation.order='YXZ';
 let petAt=0;const lamp=fingerLight(),palm=hand(),pet=petting({cat,camera:c,dom:canvas,light:palm,onStart:()=>{petAt=performance.now();on('petstart')},onEnd:()=>on('petend',(performance.now()-petAt)/1e3)}),fold=wrap(),blurred=melt(r),nest=new T.Group;pet.on=false;nest.add(fold.group);nest.position.copy(SEAT);s.add(nest);
 const orbit=new OrbitControls(c,canvas);Object.assign(orbit,{enabled:false,enablePan:false,enableZoom:false,enableDamping:true,minAzimuthAngle:-.8,maxAzimuthAngle:.8,minPolarAngle:1.05,maxPolarAngle:1.5,rotateSpeed:.5});
 // ---- stairs and star, fetched while the owner is still telling the story
 const face=[],tw=[],stones=[];let st,isle,P,J,ctr,pts,dir,cv,long,ground=[],cells=new Map,place,ready,air=[],halo=[];const near=friends();sky.add(near.group);
 async function far(){const[a,b,i,j]=await Promise.all([L.loadAsync('scene_2.glb'),fetch('path.json').then(r=>r.json()),islands(),fetch('islands.json').then(r=>r.json())]);st=a.scene;P=b;isle=i;J=j;tome=isle.addBook(await memoryBook());if(pic)isle.photo(pic).catch(()=>{});frame=['Memorial_Photo','Memorial_Frame'].map(n=>i.group.getObjectByName(n)).filter(Boolean);boxes=i.group.getObjectByName('Offerings');frame.push(standing(i.group.getObjectByName('Base_Static')));rim2=halo2(r,{frame,book:[tome.group]});
  st.traverse(o=>{if(!o.isMesh)return;const u=o.userData,n=o.material.name;if(u.tint){o.material=o.material.clone();o.material.color.setRGB(u.tint[0],u.tint[1],u.tint[2]);o.material.opacity=u.tint[3];if(u.face)face.push([o,u.roll||0]);o.scale.set(Math.abs(o.scale.x)*(u.flip||1),Math.abs(o.scale.y),1);if(u.flip<0)o.material.side=T.DoubleSide}
   const m=o.material;if(m.transparent||/^(Cloud|Glow$|Twinkle|Shooting|StarDots)/.test(n)){m.transparent=true;m.depthWrite=false}if(/^(Glow$|Twinkle|Shooting|StarDots)/.test(n))m.blending=T.AdditiveBlending;
   if(n=='GlowVertex'){m.stencilWrite=true;m.stencilRef=1;m.stencilZPass=T.ReplaceStencilOp}if(n=='Glow'){m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.NotEqualStencilFunc}
   if(n=='Sky'){m.depthWrite=false;o.renderOrder=-10}if(n=='StarDots'||n=='Twinkle'||n=='ShootingStar')o.renderOrder=-9;if(n=='Twinkle')tw.push([m,tw.length*1.7]);if(/^Light_Step/.test(o.name))stones.push(o)});
  st.getObjectByName('Star_Island').visible=false;st.getObjectByName('Glow_Star_Arch').visible=false;st.visible=false;s.add(st);st.updateMatrixWorld(true);liveStairs=aliveStairs(st);
  isle.group.traverse(o=>{const n=o.material?.name;if(!n)return;if(/^Cloud_\d/.test(o.name)&&!CLOUDS.has(+o.name.slice(6)))o.visible=false;else if(/^(Sky|StarDots|Moon|Bird|Cloud|Twinkle)/.test(n))air.push(o);if(o.name=='Star_Arch')halo.push([o.material,T.AlwaysStencilFunc,T.ReplaceStencilOp]);if(n=='Glow')halo.push([o.material,T.NotEqualStencilFunc,T.KeepStencilOp])});
  const[ix,iy,iz]=P.island;pts=P.steps.map(p=>V(p[0],p[1],p[2]-.4));ctr=V(ix,iy,iz+2.8);dir=ctr.clone().sub(pts[pts.length-1]).setY(0).normalize()}
 // the same island is the end of the stairs and the star the owner comes back to
 function seat(stairs){(stairs?s:sky).add(isle.group);for(const o of air)o.visible=!stairs;for(const[m,f,z]of halo){m.stencilWrite=stairs;m.stencilRef=1;m.stencilFunc=f;m.stencilZPass=z}const o=st.getObjectByName('Star_Island');if(stairs){isle.group.position.copy(o.position);isle.group.quaternion.copy(o.quaternion)}else{isle.group.position.set(0,0,0);isle.group.quaternion.identity()}isle.group.updateMatrixWorld(true)}
 const prepare=k=>{const base=ready??=far().catch(e=>{ready=null;throw e});return base.then(async()=>{const o=await isle.show(k);if(place===k)return;place=k;near.show(k);const back=isle.group.parent===sky;seat(true);ground=[];o.traverse(e=>{if(/_Static$/.test(e.name))ground.push(e)});cells=new Map;cv=new T.CatmullRomCurve3([...pts,...WAY[k].map(([x,z])=>isle.group.localToWorld(new T.Vector3(x,.028,z)))],false,'centripetal');long=cv.getLength();let b=9;for(let i=0;i<400;i++){const d=cv.getPointAt(i/2000).distanceTo(pts[2]);if(d<b){b=d;W.stop=i/2000}}if(back||mode=='star')seat(false)})};
 const ray=new T.Raycaster,down=new T.Vector3(0,-1,0),head=new T.Vector3,spot=new T.Vector3;
 const land=(x,z)=>{if(Math.hypot(x-ctr.x,z-ctr.z)>1)return;const i=Math.round(x*40),j=Math.round(z*40),k=i+','+j;if(!cells.has(k)){ray.set(new T.Vector3(i/40,ctr.y+.26,j/40),down);ray.far=.5;const h=ray.intersectObjects(ground,false)[0]?.point.y;cells.set(k,h===undefined?h:h+(place=='meadow'?.012:0))}return cells.get(k)};
 const hit=(x,z,y)=>{ray.set(new T.Vector3(x,y+.16,z),down);ray.far=.4;const a=ray.intersectObjects(stones,false)[0]?.point.y,b=land(x,z);return b===undefined||b>y+.16?a:Math.max(a??-9,b)};
 const floor=(x,z,y)=>{const a=hit(x,z,y),b=hit(x+head.x*.03,z+head.z*.03,y);return a===undefined&&b===undefined?y:Math.max(a??-9,b??-9)};
 const stand=(t,h)=>{const z=1+.5*sm(.74,.97,t);cat.scene.scale.setScalar(z);cv.getPointAt(t,spot);head.copy(h);const F=(cat.feet[0]+cat.feet[1])/2,H=(cat.feet[2]+cat.feet[3])/2,d=T.MathUtils.clamp(F-H,-.08,.08);cat.scene.position.set(spot.x,F-.14*d*z,spot.z);cat.scene.rotation.set(-Math.atan2(d*.72,.11*z),Math.atan2(h.x,h.z),0)};
 // ---- what is going on
 let tome,rim2,can=[],over='',ask='',pic='',frame=[],boxes,left=[],drop=null,view='all',eye=[...LOOK.wide.all];const goal=()=>LOOK[c.aspect<1?'tall':'wide'][view],lens=()=>2*Math.atan(Math.max(eye[3]/c.aspect,eye[4])/2/eye[2])*180/Math.PI;
 let glide=0,mode='',n=0,nTo=0,m=0,mTo=0,time=0,cover=false,dead=false;
 const H={k:0,v:0,down:false,since:0,gone:9,one:false,t:0,beat:0,was:false,best:0},W={at:0,tc:0,v:0,vc:0,s:-1,step:0,clock:0,phase:'',turn:1,look:0,stop:.05,cam:new T.Vector3,l:new T.Vector3,jump:false,bell:0},gaze={x:0,y:0,t:9};
 const calm=()=>{cat.aim({yaw:0,pitch:0,roll:0,ears:0});cat.press(null);cat.purr(0)};
 const tangent=t=>cv.getTangentAt(T.MathUtils.clamp(t,0,1)).setY(0).normalize();
 async function enter(x,{lids=false}={}){
  if(x=='gate'||x=='star')await prepare(want);const was=mode;mode=x;H.down=false;lamp.show(false);palm.show(false);glide=0;calm();pet.on=x=='pet'||x=='star';orbit.enabled=x=='star';canvas.style.cursor='';const stairs=x=='gate',star=x=='star';
  for(const o of outside)o.visible=!stairs;for(const o of fg)o.visible=x=='room';for(const o of loose)o.visible=x=='room';PATCH.value=x=='room'?0:1;fold.set(0);if(st){st.visible=stairs;isle.group.visible=stairs||star;if(stairs||star)seat(stairs)}
  const home=star?sky:s;home.add(cat.scene,hemi,key);cat.scene.visible=x!='room';cat.shadow.material.opacity=stairs?.45:.62;
  if(x=='pet'||x=='words'||x=='hug'){cat.floorAt=null;cat.scene.scale.setScalar(1);cat.scene.position.copy(SEAT);cat.scene.rotation.set(0,.06,0);cat.shadow.position.y=.005;if(was!='pet'&&was!='words'&&was!='hug')cat.play('Sit',0);cat.face(lids?'asleep':'happy');Object.assign(H,{k:0,v:0,gone:9,t:0,was:false,best:0})}
  if(stairs){Object.assign(W,{at:0,tc:0,v:0,vc:0,s:-1,step:0,clock:0,phase:'wait',turn:1,look:0,jump:false,said:0});cat.shadow.position.y=.006;cat.face('happy');cat.play('Sit',0);cat.floorAt=floor;const h=tangent(0);cv.getPointAt(0,spot);cat.scene.position.copy(spot);cat.feet.fill(spot.y);turned(0,1);cat.update(1);turned(0,1);cat.update(1)}
  if(star){cat.floorAt=null;const p=J.cat[KEY[place]];cat.scene.scale.setScalar(J.scale);cat.scene.position.set(p[0]*.01,p[2]*.01,-p[1]*.01);cat.scene.rotation.set(0,-.49,0);cat.shadow.position.y=place=='blanket'?.012:.006;cat.play('Sit',0);cat.play('Sleep',0);cat.face('asleep');cat.update(2);cat.update(1);eye=[...(view=='memo'&&!still?LOOK[c.aspect<1?'tall':'wide'].all:goal())];orbit.target.set(eye[0],eye[1],0);c.position.copy(orbit.target).addScaledVector(HOME,eye[2]);laid();size()}
 }
 let want='meadow';
 // on the stairs: k=1 faces the owner, k=0 faces the way up
 function turned(t,k){const h=tangent(t),hb=h.clone();if(k>.001){const g=Math.atan2(h.x,h.z),e=W.phase=='wait'||W.phase=='rise'?c0:W.cam,p=cv.getPointAt(t),b=Math.atan2(e.x-p.x,e.z-p.z)+(W.phase=='back'?1.3:.35);let d=b-g;d=Math.atan2(Math.sin(d),Math.cos(d));hb.set(Math.sin(g+d*k),0,Math.cos(g+d*k))}stand(t,hb)}
 const c0=V(0,-22,46),cA=new T.Vector3,cB=new T.Vector3;
 // the camera for a place on the way up, as in Scene 2
 function follow(t){const p=cv.getPointAt(t),h=tangent(t),a=tangent(Math.max(0,t-.06)),e1=ctr.clone().addScaledVector(dir,-2.9).setY(ctr.y+.62),e2=ctr.clone().setY(ctr.y+.5),h1=V(c.aspect<1?-11.5:0,-110,35);
  cA.copy(p).addScaledVector(a,-1.62);cA.y+=.60;cB.copy(p).addScaledVector(h,.9);cB.y+=.08;const l=cB.distanceTo(cA),u=cB.clone().sub(cA).normalize(),v=ctr.clone().sub(cA).normalize();cB.copy(cA).addScaledVector(u.lerp(v,.38*sm(.1,.35,t)).normalize(),l);const w0=1-sm(0,.14,t),w1=sm(.78,1,t);cA.lerp(c0,w0).lerp(e1,w1);cB.lerp(h1,w0).lerp(e2,w1);
  c.fov=c.aspect>1?Math.min(40,2*Math.atan(Math.tan(31*Math.PI/180)/c.aspect)*180/Math.PI)+8*w0:50+13*w0}
 function stairsFrame(dt){const w=W;w.clock+=dt;let goal=0,cam=0;
  if(w.phase=='wait'){w.turn=1;cat.lookAt(c0,.5)}
  if(w.phase=='rise'){if(w.step==0){w.step=1;cat.play('Idle',.7);cat.aim({yaw:0,pitch:0,roll:0,ears:0},.6);on('bell',0)}if(w.clock>1.1)w.turn+=(0-w.turn)*(1-Math.exp(-dt*2.6));if(w.clock>3){w.phase='walk';w.turn=0;w.step=0;w.clock=0;on('gone')}}
  if(w.phase=='walk'){goal=.17;cam=.17;if(w.at>=w.stop){w.at=w.stop;w.phase='back';w.clock=0;w.step=0;w.v=0;goal=0}}
  if(w.phase=='back'){const t=w.clock,stage=(i,a)=>w.step==i-1&&t>=a&&(w.step=i);cam=0;if(!w.said&&t>1.9){w.said=1;on('smile',true)}if(w.said==1&&t>6.6){w.said=2;on('smile',false)}w.look=Math.min(1,w.look+(t<6.8?dt/1.9:0));if(stage(1,0))cat.play('Walk',.25);if(stage(2,.75))cat.play('Sit',.7);if(t>1.15&&t<6.8)cat.lookAt(c.position,.62,.06);if(stage(3,2.9))cat.slowBlink();if(stage(4,6.8)){cat.aim({yaw:0,pitch:0,roll:0,ears:0},.6);cat.play('Idle',.6);on('bell',.15)}w.turn+=((t<6.8?1:0)-w.turn)*(1-Math.exp(-dt*(t<6.8?4:t>7.3?5:0)));if(t>8.2){w.phase='up';w.clock=0;w.turn=0;if(still){w.phase='done';on('arrive')}}}
  if(w.phase=='up'){w.look=Math.max(0,w.look-dt/2.2);goal=lerp(.17,.42,sm(1.5,6,w.clock));cam=w.clock<6?lerp(.2,.3,sm(0,4,w.clock)):0;if(!w.jump&&w.clock>8.5){w.jump=true;on('dissolve')}}
  if(w.phase=='last'){goal=w.at<.985?.28:.14;cam=.3;if(w.at>=1){w.at=1;w.phase='done';w.clock=0;cat.play('Sit',.8);on('bell',.5);setTimeout(()=>mode=='gate'&&w.phase=='done'&&on('arrive'),3200)}}
  w.v+=(goal-w.v)*(1-Math.exp(-dt*3));w.vc+=(cam-w.vc)*(1-Math.exp(-dt*1.6));if(w.phase!='back'&&w.phase!='wait'&&w.phase!='rise'&&w.phase!='done')w.at=Math.min(1,w.at+w.v*dt/long);w.tc=Math.min(1,w.tc+w.vc*dt/long);if(w.phase=='walk'||w.phase=='back')w.tc=Math.min(w.tc,w.at);
  const going=w.v>.02&&/walk|up|last/.test(w.phase);if(going){if(cat.pose()!='Walk')cat.play('Walk',.25);cat.actionOf('Walk').timeScale=T.MathUtils.clamp(w.v/cat.walkSpeed/cat.scene.scale.x,.7,4.6);if((w.bell-=dt)<0){w.bell=1.7;on('bell',T.MathUtils.clamp(.25+w.at*1.2,0,.92))}}else if(w.phase=='back')cat.actionOf('Walk').timeScale=.8;
  const p=cv.getPointAt(w.at);w.cam.set(p.x-.5,p.y+.2,p.z-.72);if(c.aspect<1)w.l.set(p.x+.02,p.y+.2,p.z+.075);else w.l.set(p.x+.12,p.y+.255,p.z+.44);
  turned(w.at,w.turn);cat.tick(dt);follow(w.tc);const k=still?0:sm(0,1,w.look);if(k){cA.x+=(w.cam.x-cA.x)*sm(.25,1,w.look);cA.y+=(w.cam.y-cA.y)*k;cA.z+=(w.cam.z-cA.z)*sm(0,.8,w.look);cB.lerp(w.l,k)}
  c.position.copy(cA);c.updateProjectionMatrix();c.lookAt(cB)}
 const shot=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),aim=new T.Vector3;
 function closeFrame(dt){let warm=0,e=0,sh=SHOT.pet;gaze.t+=dt;
  if(mode!='hug'){if(!(pet.on&&pet.update(dt))){if(gaze.t<2.5&&!still){c.updateMatrixWorld();aim.set(gaze.x*.7,gaze.y*.6,.5).unproject(c);aim.sub(c.position).normalize().multiplyScalar(.45).add(c.position);cat.lookAt(aim,.45)}else cat.lookAt(c.position,.5)}}
  else{H.since+=dt;H.gone+=dt;const o=H.down&&H.since>.18||!H.down&&H.gone<.7&&H.t>.3;H.t=o?H.t+dt:Math.max(0,H.t-dt*2);if(o)H.best=Math.max(H.best,H.t);const w=o?2.1:1.7;H.v+=((o?1:0)-H.k)*w*w*dt-2*w*H.v*dt;H.k+=H.v*dt;e=T.MathUtils.clamp(H.k,0,1);const breath=.5-.5*Math.cos(H.t*2*Math.PI/5.2);warm=e*breath;
   if(o){cat.face('bliss');cat.aim({yaw:-.05,pitch:.13+.03*breath,roll:.17+.02*breath,ears:.35},.45);if(!H.was){H.beat=.5;on('hugstart')}if((H.beat-=dt)<0){H.beat=Math.min(1.5,.95+H.t*.03);navigator.vibrate?.([35,110,25]);on('heart')}}
   else{if(H.was){cat.face('happy');on('hugend',H.best);H.best=0}cat.lookAt(c.position,.45)}H.was=o;cat.purr(e*.5);lamp.ring(e,breath);sh=shot(SHOT.wait,SHOT.hug,e);if(!still){sh[1]+=.0025*breath*e;sh[2]-=.008*breath*e}}
  fold.set(e,warm);cat.tick(still?dt*.35:dt);c.position.set(sh[0],sh[1],sh[2]);aim.set(sh[3],sh[4],sh[5]);c.fov=2*Math.atan(Math.max(sh[6]/2,sh[7]/2/c.aspect)/c.position.distanceTo(aim))*180/Math.PI;c.updateProjectionMatrix();c.lookAt(aim);return[e,warm]}
 function roomFrame(){c.position.copy(V(0,-70,48));c.fov=Math.min(40,2*Math.atan(Math.tan(61*Math.PI/360)/c.aspect)*180/Math.PI);c.updateProjectionMatrix();c.lookAt(c.position.x,c.position.y-.0176,c.position.z-1)}
 const col=new T.Color('#ffe3a0'),cream=new T.Color('#f0d3b8'),tmp=new T.Color;
 function light(){if(mode=='gate'){hemi.intensity=3.1;hemi.color.set('#f8ecff');hemi.groundColor.set('#ffdcb4');key.intensity=1.1;key.color.set('#ffe0b0');key.position.set(.4,1,.8)}
  else if(mode=='star'){hemi.intensity=2.45+.55*m;hemi.color.set('#e2d8ff').lerp(tmp.set('#fff1ee'),m);hemi.groundColor.set('#ffcfa0').lerp(tmp.set('#ffd9b8'),m);key.intensity=1.1;key.color.set('#ffdca6').lerp(tmp.set('#fff0dc'),m);key.position.set(-.6,1,.8)}
  else{hemi.intensity=3.1-.25*n;hemi.color.set('#ffe9e0').lerp(tmp.set('#ffd9c4'),n);hemi.groundColor.set('#ecc4b4');key.intensity=1.6*(1-.3*n);key.color.set('#ffd3a0');key.position.set(.6,1.4,1.2)}}
 let side=0,sideTo=0,lift=0,liftTo=0;
 function draw(dt){light();side+=(sideTo-side)*(1-Math.exp(-dt*1.8));lift+=(liftTo-lift)*(1-Math.exp(-dt*3.2));const hold=mode=='star'&&tome?1-tome.hold:1,sd=side*hold,lf=lift*hold;const vw=canvas.clientWidth||innerWidth,vh=canvas.clientHeight||innerHeight;if(Math.abs(sd)>.0005||Math.abs(lf)>.0005)c.setViewOffset(vw,vh,-sd*vw,lf*vh,vw,vh);else if(c.view?.enabled)c.clearViewOffset();night.value=n;skyM.opacity=n;rim.color.lerpColors(cream,col,mode=='gate'?1:0);TI.value=still?0:time;if(mode!='star')liveRoom(TI.value,mode=='gate'?1:n);
  if(mode=='room'){roomFrame();r.render(s,c)}
  else if(mode=='gate'){stairsFrame(dt);isle.update(still?0:time,0,c);tome.update(dt,c,0);liveStairs(TI.value);for(const[o,roll]of face){o.quaternion.copy(c.quaternion);if(roll)o.rotateZ(roll)}for(const[k,ph]of tw)k.opacity=.55+.45*Math.sin(time*1.1+ph);r.render(s,c)}
  else if(mode=='star'){const shut=tome.state=='rest';pet.on=shut;if(!glide)orbit.enabled=shut;cat.tick(still?dt*.35:dt);pet.update(dt);isle.update(still?0:time,m,c);near.update(still?0:time,m,c);falling(dt);const to=goal(),ez=still?1:1-Math.exp(-dt*2.2);eye=eye.map((v,i)=>v+(to[i]-v)*ez);aim.copy(c.position).sub(orbit.target).normalize();orbit.target.set(eye[0],eye[1],0);c.position.copy(orbit.target).addScaledVector(aim,eye[2]);c.fov=lens();c.updateProjectionMatrix();if(glide>0){glide=Math.max(0,glide-dt/7);const k=glide<.5?4*glide**3:1-(2-2*glide)**3/2;aim.copy(orbit.target).addScaledVector(HOME,eye[2]);c.position.set(lerp(aim.x,-2.5,k),lerp(aim.y,5.2,k),lerp(aim.z,24,k));orbit.enabled=glide==0}orbit.update();tome.update(dt,c,m);r.render(sky,c);const k=tome.state=='rest'?over||ask:'';rim2.draw(sky,c,can.includes(k)?k:'',still?1:dt,m)}
  else{const[e,w]=closeFrame(dt);key.intensity*=1+.25*w;hemi.intensity*=1-.06*e+.06*w;if(e>.004)blurred(s,c,[cat.scene,nest],e,w);else r.render(s,c)}}
 const size=()=>{const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;r.setSize(w,h,false);const a=c.aspect=w/h;if(mode=='star')c.fov=lens();c.updateProjectionMatrix()};addEventListener('resize',size);size();
 // a phone that cannot keep up gets fewer pixels, then a thinner coat, before anything else suffers
 let slow=0,cnt=0,level=0,last=performance.now();const ease=ms=>{if(document.hidden||cover){slow=cnt=0;return}slow+=ms;if(++cnt<70)return;const a=slow/cnt;slow=cnt=0;if(a<36||level>3)return;level++;if(level%2){pr=Math.max(1,pr*.75);r.setPixelRatio(pr);size()}else cat.coat.layers(level==2?11:8)};
 r.setAnimationLoop(t=>{if(dead)return;const raw=t-last;last=t;const dt=Math.max(0,Math.min(.05,raw/1e3));if(!mode)return;ease(raw);time+=dt;const w=1-Math.exp(-dt*.55);n+=(nTo-n)*w;m+=(mTo-m)*w;if(cover&&(cnt=0,++skip%6))return;draw(dt)});let skip=0;
 // ---- what people leave at the photo. The newest one comes down from the air; a candle is lit once it stands
 const laid=()=>{if(isle)isle.gifts(left)};
 function falling(dt){if(!drop)return;drop.t+=dt;const k=Math.min(1,drop.t/1.1),e=1-(1-k)**3,m=new T.Matrix4,p=new T.Vector3,q=new T.Quaternion,z=new T.Vector3;for(const[o,i,m0]of drop.own){m0.decompose(p,q,z);p.y+=.30*(1-e);o.setMatrixAt(i,m.compose(p,q,z.multiplyScalar(.55+.45*e)));o.instanceMatrix.needsUpdate=true}if(k==1){drop=null;laid();on('laid')}}
 function give(l){left=l;if(!isle||still||mode!='star'){laid();on('laid');return}const n=l.length-1,L=l.map((o,i)=>i==n?{...o,lit:false,last:1}:o),it=arrange(L,{hard:place=='window'||place=='blanket',book:true}).items.find(o=>o.last);isle.gifts(L);drop={t:0,own:[]};const m=new T.Matrix4;for(const o of boxes.children)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(Math.abs(m.elements[12]-it.at[0])+Math.abs(m.elements[14]-it.at[2])<1e-4)drop.own.push([o,i,m.clone()])}falling(0)}
 // the memorial is one piece with the island: its own triangles are picked out here, never drawn, for the touch and for the light around it
function standing(o){const g=o.geometry,p=g.attributes.position,v=new T.Vector3,box=new T.Box3(new T.Vector3(.87,.112,-.40),new T.Vector3(1.41,.80,0)),I=[],M=new T.Matrix4;for(let e=o;e&&e!=isle.group;e=e.parent){e.updateMatrix();M.premultiply(e.matrix)}const has=[...Array(p.count)].map((_,i)=>box.containsPoint(v.fromBufferAttribute(p,i).applyMatrix4(M)));for(let i=0;i<g.index.count;i+=3){const a=[0,1,2].map(j=>g.index.getX(i+j));if(a.every(j=>has[j]))I.push(...a)}
 const m=new T.Mesh(new T.BufferGeometry().setAttribute('position',p).setIndex(I),new T.MeshBasicMaterial);m.name='Memorial_Shape';m.layers.set(6);o.add(m);return m}
ray.layers.enable(6);
const onFrame=e=>{if(mode!='star'||!can.includes('frame')||!frame.length||glide||tome.state!='rest')return false;const b=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},c);ray.far=99;return!!ray.intersectObjects(frame,true).length};let dn;
// the book is small from afar, so a finger may land a little beside it
const onBook=e=>{if(mode!='star'||!can.includes('book')||!tome||glide||tome.state!='rest')return false;const[x,y]=api.touchAt('book'),b=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},c);ray.far=99;return!!ray.intersectObject(tome.hit,false).length||Math.hypot(e.clientX-x,e.clientY-y)<24};
 const under=e=>onBook(e)?'book':onFrame(e)?'frame':'',point=k=>{if(k!=over){over=k;on('over',k||ask)}};
canvas.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];if(e.pointerType!='mouse')point(under(e))});for(const k of['pointerup','pointercancel','pointerleave'])canvas.addEventListener(k,e=>{if(k=='pointerleave'||e.pointerType!='mouse')point('')});canvas.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<9){if(onBook(e))on('tapbook');else if(onFrame(e))on('tapframe')}dn=null});
 // ---- the owner's hand
 const press=(x,y)=>{lamp.at(x,y);if(H.one&&H.down)return release();H.down=true;H.since=0;lamp.show(true);on('press')},release=()=>{if(!H.down)return;H.down=false;H.gone=0;lamp.show(false);navigator.vibrate?.(0);if(!H.one&&H.since<.35)on('hugshort')};
 const onCat=e=>{const b=canvas.getBoundingClientRect(),p=cat.scene.getWorldPosition(new T.Vector3);p.y+=.12*cat.scene.scale.x;const d=c.position.distanceTo(p),v=p.project(c),R=.2*cat.scene.scale.x/(d*Math.tan(c.fov*Math.PI/360))*b.height/2;return Math.hypot((v.x+1)/2*b.width+b.left-e.clientX,(1-v.y)/2*b.height+b.top-e.clientY)<Math.max(44,R)};
 canvas.addEventListener('pointerdown',e=>{if(mode=='hug'){try{canvas.setPointerCapture(e.pointerId)}catch{}press(e.clientX,e.clientY)}else if(mode=='gate'&&onCat(e))on('tapcat')});
 canvas.addEventListener('pointermove',e=>{gaze.x=e.clientX/innerWidth*2-1;gaze.y=1-e.clientY/innerHeight*2;gaze.t=0;if(mode=='star'&&e.pointerType=='mouse'){point(e.buttons?'':under(e));canvas.style.cursor=over?'pointer':''};if(mode=='hug'&&H.down&&!H.one)lamp.at(e.clientX,e.clientY);if(mode=='gate')canvas.style.cursor=(W.phase=='wait'||W.phase=='rise')&&onCat(e)?'pointer':''});
 for(const k of['pointerup','pointercancel'])canvas.addEventListener(k,()=>{if(!H.one)release()});canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('keydown',e=>{if(e.code!='Space'&&e.code!='Enter')return;if(mode=='hug'){e.preventDefault();if(!e.repeat)press(innerWidth/2,innerHeight*.7)}else if(mode=='gate'){e.preventDefault();on('tapcat')}});canvas.addEventListener('keyup',e=>{if(mode=='hug'&&!H.one&&(e.code=='Space'||e.code=='Enter'))release()});addEventListener('blur',()=>{if(!H.one)release()});
 const api={cat,renderer:r,get joy(){return pet.joy},get mode(){return mode},get phase(){return W.phase},get still(){return still},W,H,frames,enter,paint,
  set night(v){nTo=v},set morning(v){mTo=v},get dawn(){return m},/** share of the width the picture moves right, to leave room for words on a wide screen */set side(v){sideTo=v},/** share of the height it moves up, to clear a sheet */set lift(v){liftTo=v},snap(){n=nTo;m=mTo;side=sideTo;lift=liftTo},set covered(v){cover=v},set oneTap(v){H.one=v;if(H.down)release()},
  place(k){want=k||'meadow';return prepare(want)},
  /** which things on the star answer a touch on this page: 'frame', 'book'. ask = the one a button beside it points at; on('over',k) tells which one is lit */
  set can(l){can=l;over=ask='';canvas.style.cursor=''},set ask(k){ask=k;on('over',over||ask)},
  /** what the star shows: all, cat, memo or gift */
  set view(v){view=v},get view(){return view},
  /** the memory book beside the photo, see book.js. pageAt = the page under a point of the screen */
  get book(){return tome},pageAt(x,y){const b=canvas.getBoundingClientRect();ray.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},c);ray.far=99;return tome.at(ray)},
  /** puts it back on its rest at once, for when the page changes */
  async dropBook(){if(!tome||tome.state=='rest')return;while(tome.state=='busy')tome.update(.05,c,m),await 0;const p=tome.close();for(let i=0;i<120;i++)tome.update(.05,c,m);await p},
  /** what people left, oldest first: [{kind}]. give() is the same with the last one just arriving */
  gifts(l){left=l;drop=null;laid()},give,
  go(){if(W.phase=='wait'){W.phase='rise';W.clock=0;W.step=0}},
  /** called back within the first moments: the cat sits down again */
  recall(){if(W.phase!='rise')return false;W.phase='wait';W.turn=1;cat.play('Sit',.6);return true},
  /** after the dissolve: the last stretch, close to the star */
  near(){W.at=.82;W.tc=.8;W.look=0;W.v=.28;W.vc=.3;W.phase='last';const y=cv.getPointAt(W.at).y;cat.feet.fill(y);cat.floorAt=(x,z)=>floor(x,z,y);for(let i=0;i<3;i++){turned(W.at,0);cat.update(1)}cat.floorAt=floor},
  /** where the cat's chest is on the screen, for the light made of words */
  catAt(){const p=cat.headAt(new T.Vector3);p.y-=.05;p.project(c);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]},
  /** where to touch, on the screen: the top of the head to stroke, the chest to hug. [x, y, radius of the rings] */
  touchAt(k,foot){const b=canvas.getBoundingClientRect();if(k=='frame'||k=='book'){const p=new T.Vector3;const B=new T.Box3().setFromObject(k=='book'?tome.hit:frame[0]);B.getCenter(p);if(foot)p.y=lerp(B.min.y,B.max.y,k=='book'?.3:.04),p.z=B.max.z;p.project(c);return[b.left+(p.x+1)/2*b.width,b.top+(1-p.y)/2*b.height,38]}const z=cat.scene.scale.x,p=cat.headAt(new T.Vector3);p.y+=(k=='head'?.048:-.112)*z;const d=c.position.distanceTo(p);p.project(c);return[b.left+(p.x+1)/2*b.width,b.top+(1-p.y)/2*b.height,Math.max(30,Math.min(58,.034*z/(d*Math.tan(c.fov*Math.PI/360))*b.height/2))]},
  /** from far above the clouds, where the star is one light among others, down to the cat */
  arrive(){if(!still){glide=1;orbit.enabled=false}},
  wake(){cat.face('happy');setTimeout(()=>cat.slowBlink(),900)},
  /** the owner's picture in the frames of the room */
  async photo(u){pic=u||'';isle?.photo(pic||null).catch(()=>{});if(!u){for(const o of frames)if(o.userData.was)o.material=o.userData.was;return}const im=new Image;im.src=u;await im.decode();for(const o of frames){const q=o.geometry;q.computeBoundingBox();const b=q.boundingBox,z=b.getSize(new T.Vector3),P=q.attributes.position,uv=new Float32Array(P.count*2),flat=z.x<z.z?'z':'x',w=z[flat],t=new T.Texture(im);for(let i=0;i<P.count;i++){uv[i*2]=((flat=='x'?P.getX(i):P.getZ(i))-b.min[flat])/w;uv[i*2+1]=(P.getY(i)-b.min.y)/z.y}q.setAttribute('uv',new T.BufferAttribute(uv,2));t.colorSpace=T.SRGBColorSpace;const a=im.width/im.height,k=w/z.y;t.repeat.set(Math.min(1,k/a),Math.min(1,a/k));t.offset.set((1-t.repeat.x)/2,(1-t.repeat.y)/2);t.needsUpdate=true;o.userData.was??=o.material;o.material=new T.MeshBasicMaterial({map:t,color:'#e9dcea'})}},
  /** a still of the star in the morning, w x h pixels, for the card */
  still(w,h,up=.2,far=1){const p=c.position.clone(),q=c.quaternion.clone(),f=c.fov,a=c.aspect,o=canvas.width,m0=m;r.setPixelRatio(1);r.setSize(w,h,false);c.aspect=w/h;c.position.set(.32,1.28,5);c.fov=2*Math.atan(1.12*far*Math.tan(13*Math.PI/180)*Math.min(1.5/c.aspect,2.35))*180/Math.PI;c.lookAt(.32,.24,0);c.setViewOffset(w,h,0,-h*up,w,h);m=1;light();isle.update(time,1,c);tome?.update(0,c,1);cat.press(null);near.group.visible=false;r.render(sky,c);near.group.visible=true;const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(canvas,0,0);c.clearViewOffset();m=m0;c.position.copy(p);c.quaternion.copy(q);c.fov=f;c.aspect=a;r.setPixelRatio(pr);size();return k},
  step:draw};
 return api}
