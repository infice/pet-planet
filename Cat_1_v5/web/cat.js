// One cat with fur, body actions and face. const cat=await loadCat('cat_1_anim.glb'); scene.add(cat.scene); cat.play('Walk'); cat.update(dt)
import{AnimationMixer,Euler,Quaternion,Vector3}from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{furCoat}from'./catfur.js'
export const FACES={happy:{lid:0,calm:0},calm:{lid:0,calm:1},content:{lid:.5,calm:0},farewell:{lid:.2,calm:0},asleep:{lid:1,calm:0},bliss:{lid:1,calm:0}}
const STEPS=[['L25',.25],['L50',.5],['L75',.75],['L100',1]]      // lid shapes from open to shut
export async function loadCat(url,fur){
 const g=await new GLTFLoader().loadAsync(url),scene=g.scene,mixer=new AnimationMixer(scene),acts={},morph=[],lids=[],eyes=[],collar=[];let rig
 scene.traverse(o=>{if(o.userData.walkSpeed)rig=o;if(!o.isMesh)return;o.receiveShadow=o.name.startsWith('Cat1_Body');o.castShadow=!/Whisk|Catch|Lid/.test(o.name);o.frustumCulled=false;if(o.morphTargetDictionary)morph.push(o);if(/Lid/.test(o.name))lids.push(o);if(/_Eye_|Catch/.test(o.name))eyes.push(o);if(/Collar|Bell/.test(o.name))collar.push(o)})
 const coat=furCoat(scene,fur);for(const a of g.animations)acts[a.name]=mixer.clipAction(a)
 scene.updateMatrixWorld(true);const legs=['F_','H_'].flatMap(k=>['L','R'].map(n=>[scene.getObjectByName(k+'Lo_'+n),scene.getObjectByName(k+'Paw_'+n)])).filter(l=>l[0]&&l[1]).map(([lo,paw])=>({lo,paw,q:paw.getWorldQuaternion(new Quaternion()),y:paw.getWorldPosition(new Vector3()).y-scene.position.y}))
 let fading=0,now=null,then=null,face='happy',lid=0,calm=0,go={k:1,a:[0,0],b:[0,0]},next=2.5,bl=-1
 // while two poses blend, the joints alone would push a foot through the floor or tip it: put it back flat on the ground
 const v1=new Vector3(),v2=new Vector3(),q1=new Quaternion(),q2=new Quaternion(),q3=new Quaternion()
 const plant=()=>{const k=1-(acts.Walk?.isRunning()?acts.Walk.getEffectiveWeight():0);scene.updateMatrixWorld(true);const floor=scene.getWorldPosition(v1).y,size=scene.getWorldScale(v2).y;scene.getWorldQuaternion(q3)
  for(const l of legs){l.paw.getWorldPosition(v1);const up=floor+l.y*size-v1.y;if(up>0){l.lo.getWorldPosition(v2);v2.y+=up*.5;l.lo.position.copy(l.lo.parent.worldToLocal(v2));l.lo.updateMatrixWorld(true);v1.y+=up;l.paw.position.copy(l.lo.worldToLocal(v1))}
   l.paw.getWorldQuaternion(q1).premultiply(q2.copy(q3).invert()).multiply(q2.copy(l.q).invert());q1.set(0,q1.y,0,q1.w).normalize().multiply(l.q).premultiply(q3);l.lo.getWorldQuaternion(q2).invert();l.paw.quaternion.slerp(q2.multiply(q1),k)}}
 // uneven ground: every paw is set down on floorAt(x,z,y) below it, flat, and the soft leg gets longer or shorter
 const eu=new Euler(),v3=new Vector3(),keep=legs.map(l=>({a:new Vector3(),b:new Vector3(),c:new Quaternion(),h:null}));let held=false
 const lift=()=>{if(!held)return;legs.forEach((l,i)=>{l.lo.position.copy(keep[i].a);l.paw.position.copy(keep[i].b);l.paw.quaternion.copy(keep[i].c)});held=false}
 const stairs=dt=>{scene.updateMatrixWorld(true);scene.getWorldQuaternion(q3);eu.setFromQuaternion(q3,'YXZ');eu.x=eu.z=0;q1.setFromEuler(eu);const size=scene.getWorldScale(v2).y
  legs.forEach((l,i)=>{const k=keep[i];k.a.copy(l.lo.position);k.b.copy(l.paw.position);k.c.copy(l.paw.quaternion);l.paw.getWorldPosition(v1);const up=scene.worldToLocal(v3.copy(v1)).y*size,g=api.floorAt(v1.x,v1.z,k.h??v1.y);k.h=k.h===null||dt>=1?g:k.h+(g-k.h)*(1-Math.exp(-dt*(g>k.h?22:12)));api.feet[i]=k.h
   const d=k.h+up-v1.y;l.paw.getWorldQuaternion(q2).premultiply(q3.clone().invert()).premultiply(q1);l.lo.getWorldPosition(v2);v2.y+=d*.5;l.lo.position.copy(l.lo.parent.worldToLocal(v2));l.lo.updateMatrixWorld(true);v1.y+=d;l.paw.position.copy(l.lo.worldToLocal(v1));l.paw.quaternion.copy(l.lo.getWorldQuaternion(new Quaternion()).invert().multiply(q2))});held=true}
 // head and ears on top of the action: yaw + to the cat's left, pitch + down, roll + to its right (radians), ears 0..1 folded back
 const B=n=>scene.getObjectByName(n),neck=B('Neck'),hd=B('Head'),chest=B('Chest'),el=B('Ear_L'),er=B('Ear_R'),hb=[chest,neck,hd,el,er],hk=hb.map(()=>new Quaternion()),want={yaw:0,pitch:0,roll:0,ears:0},cur={yaw:0,pitch:0,roll:0,ears:0},vel={yaw:0,pitch:0,roll:0,ears:0};let turned=false,quick=1,purr=0,clock=0,sb=-1
 const restHead=hd.matrixWorld.clone().premultiply(scene.matrixWorld.clone().invert()),mid=hd.worldToLocal(scene.localToWorld(new Vector3(0,.172,.006)))
 const twist=(b,y,p,r)=>{eu.set(p,y,r,'YXZ');q2.setFromEuler(eu);scene.getWorldQuaternion(q3);q2.premultiply(q3).multiply(q3.invert());b.parent.getWorldQuaternion(q1);b.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1));b.updateMatrixWorld(true)}
 const unturn=()=>{if(turned)hb.forEach((b,i)=>b.quaternion.copy(hk[i]));turned=false}
 const turn=dt=>{clock+=dt;const w=7*quick;for(const k in want){const n=Math.max(1,Math.ceil(dt/.02)),h=Math.min(dt,.2)/n;for(let i=0;i<n;i++){vel[k]+=((want[k]-cur[k])*w*w-2*w*vel[k])*h;cur[k]+=vel[k]*h}}
  if(!purr&&Math.abs(cur.yaw)+Math.abs(cur.pitch)+Math.abs(cur.roll)+cur.ears<1e-4)return;hb.forEach((b,i)=>hk[i].copy(b.quaternion));turned=true;scene.updateMatrixWorld(true);const v=purr*.0035*Math.sin(clock*58)
  twist(chest,cur.yaw*.12,0,0);twist(neck,cur.yaw*.4,cur.pitch*.4,cur.roll*.4+v);twist(hd,cur.yaw*.48,cur.pitch*.6,cur.roll*.6);if(cur.ears>.001){twist(el,0,-.35*cur.ears,-.5*cur.ears);twist(er,0,-.35*cur.ears,.5*cur.ears)}}
 const put=()=>{let v=lid;if(bl>=0)v=Math.max(v,Math.sin(Math.min(1,bl)*Math.PI));if(sb>=0){const s=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));v=Math.max(v,s(sb/.6)*(1-s((sb-1.05)/.85)))}const furLid=Math.min(1,v*4);for(const m of coat.meshes)if(/Lid/.test(m.name))m.furLength.value=furLid
  for(const o of morph){const d=o.morphTargetDictionary,i=o.morphTargetInfluences;if('L25'in d)for(const[k,at]of STEPS)i[d[k]]=Math.max(0,1-Math.abs(v-at)*4);if('Calm'in d)i[d.Calm]=calm;for(const k of['Sit','Sleep'])if(k in d){const a=acts[k];i[d[k]]=a&&a.enabled&&a.isRunning()?a.getEffectiveWeight():0}}for(const l of lids)l.visible=v>.004;for(const e of eyes)e.visible=v<.985}
 const api={scene,mixer,coat,actions:Object.keys(acts),walkSpeed:rig?.userData.walkSpeed??0,
  /** Idle, Walk, Sit, Sleep. Going to or from Sleep passes through Sit. */
  play(n,fade=.7){const a=acts[n];then=null;if(!a||a===now)return;const S=acts.Sit,Z=acts.Sleep;if(now&&S&&(a===Z||now===Z)&&now!==S&&a!==S){api.play('Sit',.6);then=[n,.95];return}a.reset().play();if(now){a.crossFadeFrom(now,fade,false);fading=fade+.05}now=a;face=n==='Sleep'?'asleep':face==='asleep'?'happy':face},
  clip:n=>acts[n],floorAt:null,feet:[0,0,0,0],
  aim(a,speed=1){Object.assign(want,a);quick=speed},purr(v){purr=v},headAt:v=>hd.localToWorld((v??new Vector3()).copy(mid)),
  /** turn the head to a point in the world, as far as the neck goes */
  lookAt(p,speed=1,roll=0){const a=scene.worldToLocal(v1.copy(p)),b=scene.worldToLocal(hd.localToWorld(v2.copy(mid)));a.sub(b);const c=(x,m)=>Math.min(m,Math.max(-m,x));api.aim({yaw:c(Math.atan2(a.x,a.z),1.15),pitch:c(-Math.atan2(a.y,Math.hypot(a.x,a.z)),.5),roll,ears:0},speed)},
  /** one slow blink, about two seconds */
  slowBlink(){sb=0;bl=-1;next=4},blinking:()=>sb>=0,
  /** a finger on the fur: p in the world (null = lifted), drag = direction of the stroke in the world */
  press(p,drag){const u=coat.uniforms;if(!p){u.furTouch.value.y=-9;u.furDrag.value.set(0,0,0);return}v1.copy(p);hd.worldToLocal(v1).applyMatrix4(restHead);u.furTouch.value.set(v1.x,v1.y,v1.z,.026);v2.copy(drag).transformDirection(hd.matrixWorld.clone().invert()).transformDirection(restHead).multiplyScalar(Math.min(1,drag.length()));u.furDrag.value.copy(v2)},
  face(n){if(FACES[n])face=n},collar(v){for(const o of collar)o.visible=v},
  lids(v){lid=v;put()},at(n,t,f){for(const k in acts)acts[k].stop();acts[n].reset().play();now=acts[n];mixer.setTime(t*acts[n].getClip().duration);face=f??(n==='Sleep'?'asleep':'happy');lid=FACES[face].lid;calm=FACES[face].calm;go={k:1,a:[lid,calm],b:[lid,calm]};bl=-1;put()},      // a still, for checking
  update(dt){unturn();lift();mixer.update(dt);if(fading>0){fading-=dt;if(!api.floorAt)plant()};if(api.floorAt)stairs(dt);if(then&&(then[1]-=dt)<0)api.play(then[0],.8);const f=FACES[face];if(go.b[0]!==f.lid||go.b[1]!==f.calm)go={k:0,a:[lid,calm],b:[f.lid,f.calm]}
   go.k=Math.min(1,go.k+dt/.5);const e=go.k*go.k*(3-2*go.k);lid=go.a[0]+(go.b[0]-go.a[0])*e;calm=go.a[1]+(go.b[1]-go.a[1])*e
   turn(dt);if(sb>=0&&(sb+=dt)>1.95)sb=-1;if(bl>=0){bl+=dt/.32;if(bl>1){bl=-1;next=2+Math.random()*3.5}}else if((next-=dt)<0&&f.lid<.9&&sb<0)bl=0;put()}}
 put();return api}
