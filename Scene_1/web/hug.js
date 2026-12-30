// The hug: a soft blanket that closes round the cat, and a room that melts away behind it.
import*as T from'three'
/** blanket roll round the cat. h.set(0..1) raises it */
export function wrap({color='#cdaed6',edge='#ffe2c4',shells=18}={}){
 const group=new T.Group,rise={value:0},warm={value:0},g=new T.TorusGeometry(1,.42,40,120);g.rotateX(Math.PI/2);const P=g.attributes.position,N=g.attributes.normal,p=new T.Vector3
 for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);const a=Math.atan2(p.x,p.z),f=1+.13*Math.sin(a*3+.7)+.07*Math.sin(a*7+2)+.05*Math.sin(p.y*7+a*4);p.x*=f;p.z*=f;p.y=p.y*(1.12+.16*Math.sin(a*2+1.1))+.05*Math.sin(a*2+.5)+.05*Math.sin(a*5)+.14*Math.cos(a);P.setXYZ(i,p.x*.118,p.y*(p.y<0?.26:.115),p.z*.112)}g.computeVertexNormals()
 for(let s=0;s<=shells;s++){const m=new T.ShaderMaterial({uniforms:{rise,warm,h:{value:s/shells},c:{value:new T.Color(color)},e:{value:new T.Color(edge)}},vertexShader:`uniform float h;varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec3 q=position+normal*h*.0065;q.y-=h*h*.0016;vec4 v=modelViewMatrix*vec4(q,1.);vN=normalize(normalMatrix*normal);vV=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform float h,warm;uniform vec3 c,e;varying vec2 vU;varying vec3 vN,vV;float R(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec2 u=vU*vec2(620.,210.),i=floor(u),f=fract(u)-.5;float r=R(i);vec2 o=(vec2(R(i+7.),R(i+13.))-.5)*.5;if(h>0.&&(h>.25+.75*r||length(f-o)>.62*(1.05-h)))discard;float up=vN.y*.5+.5,rim=pow(1.-abs(dot(vN,vV)),2.5);vec3 k=c*mix(vec3(.74,.66,.82),vec3(1.08,1.02,1.),up)*(.80+.24*h)*(.95+.1*r);k=mix(k,e,rim*(.45+.35*warm)*up+.10*warm);gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}`});const o=new T.Mesh(g,m);o.frustumCulled=false;group.add(o)}
 group.visible=false;return{group,set(k,w=0){group.visible=k>.01;warm.value=w;const e=k*k*(3-2*k);group.position.y=-.38+.425*e;group.scale.set(1.22-.22*e,1,1.22-.22*e)}}}
/** draws the scene with everything but `front` out of focus by k (0..1), and a warm light w behind it */
export function melt(r){
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),u={map:{value:rt.texture},k:{value:0},w:{value:0},px:{value:new T.Vector2}},q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D map;uniform float k,w;uniform vec2 px;varying vec2 v;void main(){float l=k*4.6,s=exp2(l)*.9*min(1.,k*4.);vec3 a=vec3(0.);float n=0.;for(int i=0;i<24;i++){float f=float(i)+.5,t=sqrt(f/24.)*2.2,g=exp(-t*t*.45);vec2 d=vec2(cos(f*2.39996),sin(f*2.39996))*t*s*px;a+=textureLod(map,v+d,max(0.,l-.6)).rgb*g;n+=g;}a/=n;float d=length((v-vec2(.5,.48))*vec2(px.y/px.x,1.));a=mix(a,vec3(1.,.74,.55),k*(.16+.20*w)*exp(-d*d*3.2));a=mix(a,vec3(.30,.18,.42),k*.35*smoothstep(.35,1.1,d));gl_FragColor=vec4(a,1.);
#include <colorspace_fragment>
}`})),qs=new T.Scene,qc=new T.Camera,z=new T.Vector2;qs.add(q);q.frustumCulled=false
 return(s,c,front,k,w)=>{r.getDrawingBufferSize(z);if(rt.width!=z.x||rt.height!=z.y)rt.setSize(z.x,z.y);u.px.value.set(1/z.x,1/z.y);u.k.value=k;u.w.value=w;const on=front.map(o=>o.visible);front.forEach(o=>o.visible=false);r.setRenderTarget(rt);r.render(s,c);r.setRenderTarget(null);front.forEach((o,i)=>o.visible=on[i])
  r.autoClear=false;r.clear();r.render(qs,qc);const hid=[];for(const o of s.children)if(!o.isLight&&!front.includes(o)&&o.visible){o.visible=false;hid.push(o)}const bg=s.background;s.background=null;r.render(s,c);s.background=bg;hid.forEach(o=>o.visible=true);r.autoClear=true}}
