// Shows where to touch the cat and how: rings on the spot, a hand that acts the gesture out, and the words beside it.
// const c=cue(); c.show('stroke'|'hold'|'tap',text,()=>[x,y,r]); c.hide()     x,y = the spot on the screen, r = radius of the rings, asked every frame because the cat breathes and moves
export function cue(){
 const e=document.createElement('div');e.className='cue';e.innerHTML='<div class="spot" aria-hidden="true"><i class="wave"></i><i class="wave two"></i><i class="ring"></i><svg viewBox="-60 -60 120 120"><path class="way" d="M-44 10Q0-22 44 10M-36-6L-45 11-27 12M36-6L45 11 27 12"/><circle class="fill" r="50" pathLength="100"/></svg><i class="dot"></i><b class="palm"><img src="hand.webp" alt="" draggable="false"></b></div><span class="pill"></span>';document.body.append(e);
 const spot=e.firstChild,tip=e.lastChild;let on=false,over=false,at,x,y;
 const frame=()=>{if(!on)return;const[X,Y,r]=at();if(Number.isFinite(X+Y+r)){x=x===undefined?X:x+(X-x)*.2;y=y===undefined?Y:y+(Y-y)*.2;spot.style.transform=`translate(${x}px,${y}px) scale(${r/50})`;
   const w=tip.offsetWidth,h=tip.offsetHeight,up=e.dataset.how=='stroke'||over,gap=up?r*1.25+14:r*1.1+8,top=up?y-gap-h:y+gap;let tx=Math.max(12,Math.min(innerWidth-w-12,x-w/2)),ty=top;const aside=top<74;if(aside){tx=Math.min(innerWidth-w-12,x+r*2.6);ty=Math.max(74,y-h/2)}tip.classList.toggle('over',up&&!aside);tip.classList.toggle('aside',aside);tip.style.transform=`translate(${tx}px,${ty}px)`}
  requestAnimationFrame(frame)};
 return{el:e,get on(){return on},show(how,text,where,above=false){over=above;e.dataset.how=how;tip.textContent=text;at=where;if(!on){on=true;x=y=undefined;frame()}e.classList.add('on')},hide(){on=false;e.classList.remove('on')}}}
