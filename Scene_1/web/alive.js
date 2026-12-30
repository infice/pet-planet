// Quiet movement for every scene: plants sway, lamps breathe, clouds drift, a little dust of light floats. All of it is slow and small, so the eye stays on the cat.
// const live=aliveRoom(root);  each frame: live(seconds, night 0..1)   seconds that stand still (reduced motion) = nothing moves
import*as T from'three';
const hook=(m,k,f)=>{const a=m.onBeforeCompile.bind(m),b=m.customProgramCacheKey();m.onBeforeCompile=(x,r)=>{a(x,r);f(x)};m.customProgramCacheKey=()=>b+k;m.needsUpdate=true};
/** slow light, never regular: about -1..1 */
export const breathe=(t,p=0)=>.55*Math.sin(t*.9+p)+.3*Math.sin(t*1.43+p*2.1)+.15*Math.sin(t*2.7+p*.7);
/** the meshes of one plant bend together: still at `base`, most at `top` (heights in the plant's own space), by `amp` of the height */
export function sway(tm,meshes,{base,top,amp=.03,phase=0}={}){
 const box=new T.Box3;for(const o of meshes){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox)}const lo=base??box.min.y,h=(top??box.max.y)-lo,own=new Map;
 for(const o of meshes){let m=own.get(o.material);if(!m){const k=o.material;m=k.clone();m.onBeforeCompile=k.onBeforeCompile;m.customProgramCacheKey=k.customProgramCacheKey;hook(m,'sway',x=>{x.uniforms.swT=tm;x.uniforms.sw={value:new T.Vector4(lo,h,amp*h,phase)};x.vertexShader='uniform float swT;uniform vec4 sw;\n'+x.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{float k=clamp((position.y-sw.x)/sw.y,0.,1.2),a=sw.z*k*sqrt(k),q=sw.w,g=.65+.35*sin(swT*.31+q);vec3 f=position/sw.y;
transformed.x+=a*g*(.62*sin(swT*.83+q+f.x*.9)+.38*sin(swT*1.37+q*1.7+f.y*1.2));transformed.z+=a*g*.7*sin(swT*.69+q*2.3+f.z*.9);
transformed.y+=a*.34*sin(swT*1.9+q+dot(f,vec3(4.3,2.1,3.7)));}`)});own.set(k,m)}o.material=m}}
/** light from lamps rises and falls on everything near them. lamps: objects or points; returns what to call each frame */
function lampGlow(mats,lamps,{reach=.42,depth=.1,own=.0}={}){
 const at={value:lamps.map(()=>new T.Vector3)},g={value:lamps.map(()=>0)},n=lamps.length;for(const m of mats)hook(m,'lamp'+n,x=>{x.uniforms.lpP=at;x.uniforms.lpG=g;x.vertexShader='varying vec3 vL;\n'+x.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(modelMatrix*vec4(position,1.)).xyz;');
  x.fragmentShader=`varying vec3 vL;uniform vec3 lpP[${n}];uniform float lpG[${n}];\n`+x.fragmentShader.replace('#include <opaque_fragment>',`for(int i=0;i<${n};i++){vec3 d=vL-lpP[i];outgoingLight*=1.+lpG[i]*exp(-dot(d,d)/${(reach*reach).toFixed(4)})*(lpG[i]>0.?vec3(1.,.86,.66):vec3(.66,.86,1.1));}\n#include <opaque_fragment>`)});
 return(t,k)=>lamps.forEach((o,i)=>{o.isVector3?at.value[i].copy(o):o.getWorldPosition(at.value[i]);g.value[i]=depth*k*breathe(t,i*2.4+1)})}
/** specks of light that float in a box and fade in and out, each at its own time */
export function motes({count=16,box,size=.006,color='#ffe3b0',speed=1,rise=.02}){
 const g=new T.BufferGeometry,P=new Float32Array(count*3),R=new Float32Array(count*3),s=box.getSize(new T.Vector3);let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<40;i++)rnd();for(let i=0;i<count*3;i+=3){P[i]=box.min.x+rnd()*s.x;P[i+1]=box.min.y+rnd()*s.y;P[i+2]=box.min.z+rnd()*s.z;R[i]=rnd();R[i+1]=rnd();R[i+2]=rnd()}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('rnd',new T.BufferAttribute(R,3));
 const u={t:{value:0},k:{value:0},H:{value:1},size:{value:size},c:{value:new T.Color(color)}},m=new T.ShaderMaterial({name:'Motes',uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`uniform float t,H,size;attribute vec3 rnd;varying float a;void main(){float w=(.05+.05*rnd.x)*${speed.toFixed(2)},f=fract(t*w+rnd.y);a=sin(f*3.14159);a*=a*(.45+.55*rnd.z);vec3 p=position;float o=6.283*rnd.z;p+=${(rise*2).toFixed(4)}*vec3(sin(t*.23+o),0.,cos(t*.19+o*1.7));p.y+=(f-.5)*${(rise*4).toFixed(4)};vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*(.6+.8*rnd.x)*projectionMatrix[1][1]*H*.5/-v.z,1.,46.);}`,
  fragmentShader:`uniform vec3 c;uniform float k;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c,a*k*(exp(-d*d*5.)-.0067));\n#include <colorspace_fragment>\n}`}),o=new T.Points(g,m),z=new T.Vector2;o.name='Motes';o.frustumCulled=false;o.renderOrder=4;o.onBeforeRender=r=>{u.H.value=r.getDrawingBufferSize(z).y};
 return{o,set(t,k){u.t.value=t;u.k.value=k;o.visible=k>.01}}}
const named=(root,re)=>{const a=[];root.traverse(o=>{if(o.isMesh&&re.test(o.name))a.push(o)});return a},topOf=(root,n)=>{const o=root.getObjectByName(n);if(!o)return;o.geometry.computeBoundingBox();return o.geometry.boundingBox.max.y},byGroup=(l,f)=>Object.values(l.reduce((a,o)=>((a[f(o.name)]??=[]).push(o),a),{}));
/** the window room (scene_1.glb), after its own materials are set up */
export function aliveRoom(root){
 const tm={value:0},mats=new Set,shades=named(root,/^Lamp_Shade/);let rim;root.traverse(o=>{const n=o.material?.name;if(n=='Room_Shell'||n=='Room_Props')mats.add(o.material);if(n=='Arch_GlowRim')rim=o.material});root.updateMatrixWorld(true);
 const lamps=shades.map(o=>{o.geometry.computeBoundingBox();return o.localToWorld(o.geometry.boundingBox.getCenter(new T.Vector3))}),glow=lampGlow(mats,lamps,{reach:.36,depth:.34}),rg={value:1};if(rim)hook(rim,'rim',x=>{x.uniforms.rg=rg;x.fragmentShader='uniform float rg;\n'+x.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=rg;\n#include <opaque_fragment>')});
 sway(tm,named(root,/^Plant_(?!.*(001|1)$)/),{base:topOf(root,'Pot'),amp:.055,phase:.4});sway(tm,named(root,/^Plant_.*1$/),{base:topOf(root,'Pot001')??.08,amp:.06,phase:2.1});sway(tm,named(root,/^Vase_Flower/),{base:topOf(root,'Vase_Body'),amp:.05,phase:3.7});sway(tm,named(root,/^Foreground/),{amp:.019,phase:5.2});
 const dust=motes({count:22,box:new T.Box3(new T.Vector3(-.5,.3,-.85),new T.Vector3(.5,.95,.25)),size:.0085,color:'#ffe0ae',rise:.025});root.add(dust.o);
 return(t,n=0)=>{tm.value=t;glow(t,.45+.55*n);rg.value=.97+.07*breathe(t*.8,2);dust.set(t,.5+.12*n)}}
/** the light stairway (scene_2.glb), after its own materials are set up */
export function aliveStairs(root){
 const tm={value:0},v=new T.Vector3,plants=byGroup(named(root,/^Path_/),n=>n.replace(/_[A-Za-z]+$/,'')),spots=plants.map(l=>l[0].getWorldPosition(new T.Vector3));plants.forEach((l,i)=>sway(tm,l,{base:-.02,amp:.05,phase:i*1.9}));
 // clouds that carry flowers stay where they are
 const clouds=named(root,/^Cloud_\d/).map((o,i)=>{o.getWorldPosition(v);const d=Math.hypot(v.x,v.z-6),near=Math.min(...spots.map(s=>s.distanceTo(v)));return[o,o.position.clone(),near<1.1?0:Math.min(.16,.012+.011*d),i*2.39]}).filter(a=>a[2]);
 // a soft light walks up the steps and starts again
 const glows=named(root,/^Glow_Step/).map(o=>[o.material,o.material.opacity,+o.name.match(/\d+$/)[0]]),st=named(root,/^Light_Step/)[0];if(st)hook(st.material,'steps',x=>{x.uniforms.swT=tm;x.vertexShader='varying float vZ;\n'+x.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=(modelMatrix*vec4(position,1.)).z;');x.fragmentShader='varying float vZ;uniform float swT;\n'+x.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=.965+.05*sin(vZ*1.15-swT*.8);\n#include <opaque_fragment>')});
 const box=new T.Box3;for(const o of named(root,/^Light_Step/))box.expandByPoint(o.getWorldPosition(v));box.min.x-=.7;box.max.x+=.7;box.min.y-=.1;box.max.y+=.75;const dust=motes({count:90,box,size:.017,color:'#ffe2a4',rise:.06});root.add(dust.o);
 return t=>{tm.value=t;for(const[o,p,a,q]of clouds){o.position.x=p.x+a*Math.sin(t*.17+q);o.position.y=p.y+a*.45*Math.sin(t*.26+q*1.7)}for(const[m,a,i]of glows)m.opacity=a*(1+.24*Math.sin(i*.4-t*.8));dust.set(t,.62)}}
/** one part of the islands; `part` is base, meadow, window, sea or blanket */
export function aliveIsland(root,part,tm){
 const run=[];if(part=='meadow'){byGroup(named(root,/^Meadow_Daisy/),n=>n.match(/Daisy_\d/)[0]).forEach((l,i)=>sway(tm,l,{base:0,amp:.07,phase:i*2.2+.8}));const lawn=named(root,/^Meadow_Lawn/)[0];if(lawn)hook(lawn.material,'lawn',x=>{x.uniforms.swT=tm;x.vertexShader='varying vec3 vG;\n'+x.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');x.fragmentShader='varying vec3 vG;uniform float swT;\n'+x.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.+.055*sin(vG.x*3.1+vG.z*1.9-swT*.85+.8*sin(vG.z*2.7+swT*.3));\n#include <opaque_fragment>')})}
 // the pot on the bookcase and the vase on the table are part of one big mesh, so they are found by place
 if(part=='window'){const o=named(root,/^Window_Static/)[0];if(o)hook(o.material,'pots',x=>{x.uniforms.swT=tm;x.vertexShader='uniform float swT;\n'+x.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 p=position;float a=smoothstep(.42,.66,p.y)*(1.-smoothstep(.17,.21,distance(p.xz,vec2(.71,-.21))))*.0125,b=smoothstep(.5,.57,p.y)*smoothstep(.04,.2,distance(p.xz,vec2(-.64,-.22)))*step(p.x,-.4)*.011,q=b>0.?p.x*9.+p.z*7.:3.1;
transformed+=(a+b)*vec3(.62*sin(swT*.83+q)+.38*sin(swT*1.37+q*1.7),b>0.?.6*sin(swT*1.1+q*1.3):0.,.6*sin(swT*.69+q*2.3));}`)})}
 if(part=='blanket')sway(tm,named(root,/^Mug_(Leaves|Stems)/),{base:topOf(root,'Mug_Body'),amp:.05,phase:1.2});
 const lamp=named(root,/^Glow_Lamp/)[0],mats=new Set;root.traverse(o=>{if(o.isMesh&&o.name.endsWith('_Static'))mats.add(o.material)});if(lamp){const g=lampGlow(mats,[lamp],{reach:.42,depth:.34});run.push((t,m)=>g(t,1-.65*m))}
 if(part=='base'){const star=named(root,/^Star_Arch/)[0];if(star){const k={value:1};hook(star.material,'star',x=>{x.uniforms.stK=k;x.fragmentShader='uniform float stK;\n'+x.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=stK;\n#include <opaque_fragment>')});run.push(t=>{k.value=.975+.03*breathe(t*.7,.5)})}
  const clouds=named(root,/^Cloud_\d/).map((o,i)=>[o,o.position.clone(),Math.min(.12,.012*o.position.length()),i*2.39]);run.push(t=>{for(const[o,p,a,q]of clouds){o.position.x=p.x+a*Math.sin(t*.15+q);o.position.y=p.y+a*.4*Math.sin(t*.24+q*1.7)}});
  const fly=motes({count:18,box:new T.Box3(new T.Vector3(-.95,.1,-.5),new T.Vector3(root.getObjectByName('Memorial_Photo')?1.6:.95,.85,.75)),size:.022,color:'#ffe08c',rise:.05,speed:.9});root.add(fly.o);run.push((t,m)=>fly.set(t,.8*(1-.75*m)))}
 return(t,m)=>{for(const f of run)f(t,m)}}
