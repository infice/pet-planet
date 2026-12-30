// The hand that strokes the cat, in the owner's picture and on the 3D cat (hand.webp comes from tools/hand_model.js). Same interface as fingerLight in touch.js.
export function hand(){
 const e=document.createElement('div');e.setAttribute('aria-hidden','true');e.className='hand';e.innerHTML='<img src="hand.webp" alt="" draggable="false">';document.body.append(e);const g=e.firstChild;let px,tilt=0;
 return{el:e,show(v){e.classList.toggle('on',!!v);if(!v)px=undefined},
  at(x,y){if(px!==undefined)tilt+=(Math.max(-14,Math.min(14,(x-px)*2.2))-tilt)*.18;px=x;e.style.transform=`translate(${x}px,${y}px)`;g.style.transform=`rotate(${tilt}deg)`},ring(){}}}
