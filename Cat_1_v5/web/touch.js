// The owner's hand: seen only as a light under the finger. const t=petting({cat,camera,dom});  each frame, after cat.tick: t.update(dt)
// Stroke the head: the cat leans into the finger, shuts its eyes, folds its ears back; slow strokes relax it sooner. t.on=false switches it off.
import{Raycaster,Sphere,Vector2,Vector3}from'three'
/** the light under the finger, as in the storyboard; ring(0..1) adds the hug ring */
export function fingerLight(){
 const e=document.createElement('div');e.innerHTML=`<svg viewBox="-70 -70 140 140" width="140" height="140"><circle class=r r="65" fill="none" stroke="#ffe3a6" stroke-width="2" opacity=".5"/><circle class=r r="48" fill="none" stroke="#ffe3a6" stroke-width="4"/><circle r="30" fill="#fff" opacity=".3"/><circle r="15" fill="#fff" opacity=".8"/></svg>`
 e.setAttribute('aria-hidden','true');e.style.cssText='position:fixed;left:0;top:0;width:140px;height:140px;margin:-70px 0 0 -70px;pointer-events:none;opacity:0;transition:opacity .35s;filter:drop-shadow(0 0 14px #ffe3a6cc)';document.body.append(e);const rings=[...e.querySelectorAll('.r')]
 return{show(v){e.style.opacity=v?1:0},at(x,y){e.style.transform=`translate(${x}px,${y}px)`},ring(k,pulse=0){rings.forEach((c,i)=>{c.style.opacity=k*(i?1:.5);c.setAttribute('r',(i?48:65)*(.7+.3*k)*(1+pulse*(i?.04:.08)))})}}}
export function petting({cat,camera,dom,light=fingerLight(),onStart,onEnd}){
 const ray=new Raycaster,m=new Vector2,ball=new Sphere,c=new Vector3,p=new Vector3,was=new Vector3,u=new Vector3,drag=new Vector3,x=new Vector3;let id=null,sx=0,sy=0,joy=0,rest=9,buzz=0,wasOn=false
 const cast=(X,Y,grow)=>{const b=dom.getBoundingClientRect();m.set((X-b.left)/b.width*2-1,1-(Y-b.top)/b.height*2);ray.setFromCamera(m,camera);const s=cat.scene.scale.x;ball.set(cat.headAt(c),.066*s*grow);return ray.ray.intersectSphere(ball,x)}
 const down=e=>{if(!api.on||id!==null||!cast(e.clientX,e.clientY,1.25))return;id=e.pointerId;sx=e.clientX;sy=e.clientY;e.stopImmediatePropagation();e.preventDefault();try{dom.setPointerCapture(id)}catch{}p.copy(x);was.copy(x);light.at(sx,sy);light.ring(0);light.show(true);onStart?.()}
 const move=e=>{if(e.pointerId!==id){if(api.on&&id===null&&e.pointerType=='mouse')dom.style.cursor=cast(e.clientX,e.clientY,1.1)?'grab':'';return}sx=e.clientX;sy=e.clientY;light.at(sx,sy)}
 const up=e=>{if(e.pointerId!==id)return;id=null;rest=0;light.show(false);navigator.vibrate?.(0);onEnd?.()}
 dom.addEventListener('pointerdown',down,true);dom.addEventListener('pointermove',move);for(const n of['pointerup','pointercancel','lostpointercapture'])dom.addEventListener(n,up)
 const api={on:true,get active(){return id!==null},get joy(){return joy},point:p,light,
  /** returns true while it is steering the head */
  update(dt){if(!api.on&&id!==null)up({pointerId:id});const lying=cat.pose()=='Sleep'
   if(id!==null){if(!cast(sx,sy,1)){ray.ray.closestPointToPoint(c,x);x.sub(c).setLength(ball.radius).add(c)}p.lerp(x,1-Math.exp(-dt*18));drag.subVectors(p,was);const sp=drag.length()/Math.max(dt,.001)/cat.scene.scale.x;was.copy(p);drag.setLength(Math.min(1,sp*6)||1e-6)
    joy=Math.min(1,joy+dt*(sp>.012?(sp<.25?.75:.3):.18));u.copy(p);cat.scene.worldToLocal(u);u.sub(cat.scene.worldToLocal(x.copy(c))).divideScalar(.066);const k=(.55+.45*joy)*(lying?.45:1)
    cat.aim({yaw:.34*u.x*k,roll:-.36*u.x*k,pitch:(u.y>0?-.26*u.y:.34*u.y)*k,ears:.75*Math.max(0,Math.min(1,u.y*1.6))*k},.8);cat.press(p,drag);cat.purr(joy);if(!lying)cat.face(joy>.3?'bliss':'content');if((buzz-=dt)<0&&joy>.2){buzz=.4;navigator.vibrate?.([12,28,12,28,12,28,12,28,12,28,12])}rest=0;wasOn=true;return true}
   rest+=dt;joy=Math.max(0,joy-dt*.35);cat.press(null);cat.purr(joy);if(wasOn&&rest>1.3){wasOn=false;if(!lying)cat.face('happy');cat.aim({yaw:0,roll:0,pitch:0,ears:0},.6)}return wasOn}}
 return api}
