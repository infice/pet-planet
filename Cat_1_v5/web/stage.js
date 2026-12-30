// The cat ready to stand in a scene: fur cat + soft contact shadow under it. const cat=await stageCat({pose:'Sit',layers:16}); scene.add(cat.scene); cat.tick(dt)
import*as T from'three';import{loadCat}from'./cat.js'
const SIZE={Idle:[.135,.25,.055],Walk:[.135,.25,.055],Sit:[.175,.215,.05],Sleep:[.235,.25,.045]}      // shadow width, length, how far behind the origin (m)
export async function stageCat({url='cat_1_anim.glb',pose='Idle',layers=16,shadow='#4a2c4c',dark=.62,lift=.0015}={}){
 const cat=await loadCat(url,{layers}),cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,64),k=new T.Color(shadow).getHexString();g.addColorStop(0,`#${k}ff`);g.addColorStop(.55,`#${k}88`);g.addColorStop(1,`#${k}00`);x.fillStyle=g;x.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;const sh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:dark}));sh.renderOrder=3;sh.position.y=lift;cat.scene.add(sh)
 let now=pose;const c=[...SIZE[pose]],play=cat.play,set=()=>{sh.scale.set(c[0]*1.45,1,c[1]*1.4);sh.position.z=-c[2]}
 cat.play=(n,f)=>{if(SIZE[n]){now=n;play(n,f)}};cat.shadow=sh;cat.pose=()=>now;cat.actionOf=n=>cat.clip(n)
 cat.tick=dt=>{const e=1-Math.exp(-dt*5);for(let i=0;i<3;i++)c[i]+=(SIZE[now][i]-c[i])*e;set();cat.update(dt)}
 cat.at(pose,0);cat.play(pose);set();return cat}
