// The neighbours: other cats on their own star islands, so the sky is not empty. Small pictures of the islands we already have, one for night and one for
// morning, made by tools/friends.mjs. const f=friends(); scene.add(f.group); f.show('meadow') leaves out the pet's own kind; f.update(seconds,mood,camera)
import*as T from'three';
// x, y, z in metres, size, turned round. The first three each show another island, the rest are far lights
const WIDE=[[-7.4,1.15,-20,1],[2.9,1.35,-24,.95,1],[-5.2,-4.6,-13,.95],[-19.5,.6,-27,1,1],[13.5,-1.5,-20,1]],TALL=[[-3.1,-6.4,-13,.95],[3,-6.7,-14,1,1],[-4.4,1.5,-24,.9],[4.6,-3.2,-26,1],[5.6,-5,-27,1,1]];
const KIND=['window','sea','blanket','meadow'];
export function friends(){const L=new T.TextureLoader,got={},group=new T.Group,U={value:0},box=new T.PlaneGeometry(1,1),q=new T.Quaternion;let tall=null,own='',seen=0;
 const pic=n=>got[n]??=L.loadAsync(`friend_${n}.webp`).then(t=>(t.colorSpace=T.SRGBColorSpace,t.anisotropy=8,t));
 const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#ffdf9e');g.addColorStop(.35,'#ffdf9e66');g.addColorStop(1,'#ffdf9e00');x.fillStyle=g;x.fillRect(0,0,128,128);const halo=new T.CanvasTexture(cv);halo.colorSpace=T.SRGBColorSpace;
 const all=WIDE.map((_,i)=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{a:{value:null},b:{value:null},mood:U,on:{value:0},far:{value:0},air0:{value:new T.Color('#5a4aa6')},air1:{value:new T.Color('#f3c9da')}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D a,b;uniform float mood,on,far;uniform vec3 air0,air1;varying vec2 v;void main(){vec4 c=mix(texture2D(a,v),texture2D(b,v),mood);c.rgb=mix(c.rgb,mix(air0,air1,mood),far);gl_FragColor=vec4(c.rgb,c.a*on);\n#include <colorspace_fragment>\n}'}),
  o=new T.Group,p=new T.Mesh(box,m),l=new T.Mesh(box,new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));p.scale.set(3.307,2.48,1);l.scale.set(3.4,3.4,1);l.position.set(-.3,.42,-.05);o.add(l,p);group.add(o);return{o,m,l,at:null}});
 const place=()=>all.forEach((f,i)=>{const[x,y,z,s,turn]=f.at=(tall?TALL:WIDE)[i];f.o.position.set(x,y,z);f.o.scale.set(turn?-s:s,s,1);f.m.uniforms.far.value=T.MathUtils.clamp((-z-10)*.02,.05,.34)});
 return{group,show(k){if(k==own)return;own=k;const n=KIND.filter(o=>o!=k);all.forEach(async(f,i)=>{const[a,b]=await Promise.all([pic(n[i%3]+'_night'),pic(n[i%3]+'_day')]);if(own!=k)return;f.m.uniforms.a.value=a;f.m.uniforms.b.value=b;f.ready=true})},
  update(t,m,c){const v=c.aspect<1;if(v!==tall){tall=v;place()}U.value=m;const dt=Math.min(.1,Math.abs(t-seen));seen=t;group.updateWorldMatrix(true,false);all.forEach((f,i)=>{const u=f.m.uniforms.on;if(f.ready)u.value=t?Math.min(1,u.value+dt*.8):1;f.o.visible=u.value>0;
   f.o.position.y=f.at[1]+.09*Math.sin(t*(.42+.05*i)+i*2.1);q.copy(c.quaternion);f.o.quaternion.copy(q);f.o.rotateZ(.012*Math.sin(t*.35+i*1.7));f.l.material.opacity=u.value*(.4-.28*m)*(1+.12*Math.sin(t*.9+i*1.9))})}}}
