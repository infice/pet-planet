// Guesses which coats from coats.js look most like the pet in a picture. Everything happens on the page: no picture leaves the device.
//   const g=await guesser(); const l=await g.look(canvas,points); l.best -> ids of coats, likeliest first      points = where the owner stroked, 0..1; may be empty
//   g.fit(id,l) -> that coat with its colours moved towards those in the picture, for set() in coats.js
// A small image model (ai/, TinyCLIP by Microsoft, MIT) turns three cut-outs into numbers; coatguess.json, learned from 250 labelled cat pictures, turns those and the colours into coats.
import{COATS}from'./coats.js';
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},LUT=Float32Array.from({length:256},(_,i)=>lin(i));
const lab=(r,g,b)=>{const l=Math.cbrt(.4122*r+.5363*g+.0515*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};      // OKLab
const hex=h=>[1,3,5].map(i=>LUT[parseInt(h.slice(i,i+2),16)]),near=(a,b)=>Math.hypot((a[0]-b[0])*.8,(a[1]-b[1])*2,(a[2]-b[2])*2);
const kmeans=(P,k)=>{const s=[...P].sort((a,b)=>a[0]-b[0]);let C=Array.from({length:k},(_,i)=>s[(i+.5)/k*s.length|0]);for(let n=0;n<8;n++){const S=C.map(()=>[0,0,0,0]);for(const p of P){let m=0,d=9;C.forEach((c,i)=>{const e=near(p,c);if(e<d){d=e;m=i}});const t=S[m];t[0]+=p[0];t[1]+=p[1];t[2]+=p[2];t[3]++}C=C.map((c,i)=>S[i][3]?S[i].slice(0,3).map(v=>v/S[i][3]):c)}return C};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const blur=(a,m,w,h,r)=>{let A=a.map((v,i)=>v*m[i]),M=Float32Array.from(m);const pass=(s,W,H,sx,sy)=>{const o=new Float32Array(s.length);for(let y=0;y<H;y++){let t=0;for(let x=-r;x<W;x++){if(x+r<W)t+=s[y*sy+(x+r)*sx];if(x-r-1>=0)t-=s[y*sy+(x-r-1)*sx];if(x>=0)o[y*sy+x*sx]=t}}return o};for(let k=0;k<2;k++){A=pass(pass(A,w,h,1,w),h,w,w,1);M=pass(pass(M,w,h,1,w),h,w,w,1)}return A.map((v,i)=>v/(M[i]+1e-4))};
/** which part of the picture is the pet: like the stroked places, unlike the edge of the picture, and not far from the hand */
function find(d,W,H,pts){
 const n=W*H,D=Math.hypot(W,H),P=[],seed=new Uint8Array(n),dist=new Float32Array(n),R=.05*Math.max(W,H);for(let i=0;i<n;i++)P.push(lab(LUT[d[i*4]],LUT[d[i*4+1]],LUT[d[i*4+2]]));
 for(let i=0;i<n;i++){const x=i%W+.5,y=(i/W|0)+.5;let e=1e9;if(pts.length)for(const p of pts)e=Math.min(e,Math.hypot(p[0]*W-x,p[1]*H-y)-R);else e=(Math.hypot((x/W-.5)/.2,(y/H-.52)/.24)-1)*.22*Math.min(W,H);seed[i]=e<=0;dist[i]=Math.max(0,e)/D}
 const F=[],B=[];for(let i=0;i<n;i++){const x=i%W,y=i/W|0;if(seed[i])F.push(P[i]);else if(dist[i]>.06&&(x<W*.06||x>W*.94||y<H*.06||y>H*.94))B.push(P[i])}
 let m=Float32Array.from(seed);if(B.length>20&&F.length>8){const f=kmeans(F,4),b=kmeans(B,6),min=(p,C)=>C.reduce((e,c)=>Math.min(e,near(p,c)),9);let s=Float32Array.from(P,(p,i)=>seed[i]?-.15:Math.max(-.12,Math.min(.12,min(p,f)-min(p,b)*.9))+dist[i]*.7-.015);s=blur(s,new Float32Array(n).fill(1),W,H,2);
  const q=[];m=new Float32Array(n);for(let i=0;i<n;i++)if(seed[i]){m[i]=1;q.push(i)}while(q.length){const i=q.pop(),x=i%W;for(const j of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<n&&!m[j]&&s[j]<0){m[j]=1;q.push(j)}}}
 return{m,seed}}
/** what the coat looks like in numbers. mask: only for pictures whose outline is known */
export function see(img,pts=[],mask){
 const iw=img.width,ih=img.height,k=150/Math.max(iw,ih),W=Math.max(8,iw*k|0),H=Math.max(8,ih*k|0),[c,x]=canvas(W,H);x.imageSmoothingQuality='high';x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data;let m,seed;
 if(mask){m=new Float32Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>200?1:0;seed=m}else({m,seed}=find(d,W,H,pts));
 let n=0,x0=W,x1=0,y0=H,y1=0;for(let i=0;i<m.length;i++)if(m[i]){n++;const X=i%W,Y=i/W|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 // the pet at one size, whatever the size of the picture, so that stripes and patches can be compared
 const z=85/Math.sqrt(n||1),w=Math.max(4,(x1-x0+1)*z|0),h=Math.max(4,(y1-y0+1)*z|0),[c2,q]=canvas(w,h);q.imageSmoothingQuality='high';q.drawImage(img,x0/W*iw,y0/H*ih,(x1-x0+1)/W*iw,(y1-y0+1)/H*ih,0,0,w,h);const e=q.getImageData(0,0,w,h).data,M=new Float32Array(w*h),L=new Float32Array(w*h),A=new Float32Array(w*h),px=[];
 for(let i=0;i<M.length;i++){const X=x0+((i%w)/z|0),Y=y0+((i/w|0)/z|0),j=Math.min(W-1,X)+W*Math.min(H-1,Y);M[i]=m[j]&&(!mask||e[i*4+3]>200)?1:0;const v=[LUT[e[i*4]],LUT[e[i*4+1]],LUT[e[i*4+2]]],o=lab(...v);L[i]=o[0];A[i]=o[1]+o[2];if(M[i]&&i%11==0)px.push([...v,seed[j]?1:.55])}
 const one=M,b1=blur(L,one,w,h,1),b2=blur(L,one,w,h,3),b3=blur(L,one,w,h,7),a1=blur(A,one,w,h,2),a2=blur(A,one,w,h,7),core=blur(M,new Float32Array(M.length).fill(1),w,h,2),t=[0,0,0,0,0,0];let N=0,Jx=0,g2=0;
 for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X;if(core[i]<.97)continue;N++;const u=L[i]-b1[i],v=b1[i]-b2[i],s=b2[i]-b3[i];t[0]+=u*u;t[1]+=v*v;t[2]+=s*s;t[3]+=(a1[i]-a2[i])**2;t[4]+=v<-.045?1:0}
 // stripes run in one direction for a while, spots and patches do not
 const gx=new Float32Array(M.length),gy=gx.slice(),gg=gx.slice();for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X;if(core[i]<.97)continue;const u=b1[i+1]-b1[i-1],v=b1[i+w]-b1[i-w];gx[i]=u*u-v*v;gy[i]=2*u*v;gg[i]=u*u+v*v}const f1=blur(gx,one,w,h,4),f2=blur(gy,one,w,h,4),f3=blur(gg,one,w,h,4);for(let i=0;i<M.length;i++)if(core[i]>=.97){Jx+=Math.hypot(f1[i],f2[i]);g2+=f3[i]}
 N||=1;const T=[Math.sqrt(t[0]/N)*8,Math.sqrt(t[1]/N)*8,Math.sqrt(t[2]/N)*6,Math.sqrt(t[3]/N)*10,t[4]/N*2,g2/N>2e-4?Jx/g2:.4];
 return{px,T,size:n/(W*H),mask:{m,W,H}}}
/** colours from dark to light, how much is black, white, orange or grey, and how patterned it is */
export const colours=l=>{const P=l.px.map(p=>{const o=lab(p[0],p[1],p[2]);return[o[0],o[1]*3,o[2]*3,p[3]<1?.35:1]});let W=0;for(const p of P)W+=p[3];const q=(j,qs)=>{const s=P.map(p=>[p[j],p[3]]).sort((a,b)=>a[0]-b[0]);return qs.map(z=>{let c=0;for(const v of s){c+=v[1];if(c>=z*W)return v[0]}return s.at(-1)[0]})},L=q(0,[.05,.2,.4,.6,.8,.95]),fr=f=>P.reduce((a,p)=>a+(f(p)?p[3]:0),0)/W,c=p=>Math.hypot(p[1],p[2]);
 const m=f=>{const s=[0,0,0];for(const p of P)if(f(p)){s[0]+=p[1]*p[3];s[1]+=p[2]*p[3];s[2]+=p[3]}return[s[0]/s[2]||0,s[1]/s[2]||0]},T=l.T;
 return[...L,...q(1,[.1,.5,.9]),...q(2,[.1,.5,.9]),...m(p=>p[0]<=L[1]),...m(p=>p[0]>L[1]&&p[0]<L[4]),...m(p=>p[0]>=L[4]),fr(p=>p[0]<.38&&c(p)<.12),fr(p=>p[0]>.75&&c(p)<.12),fr(p=>p[2]>.27),fr(p=>p[0]>.38&&p[0]<=.75&&c(p)<.09),T[0]*.5,T[1]*.5,T[2]*.5,T[3]*.5,T[4]*.5,T[5]]};
/** three squares: around the strokes, a little wider, and the whole picture */
export const crops=(img,p)=>{if(!p.length)p=[[.33,.36],[.67,.68]];const W=img.width,H=img.height,X=p.map(q=>q[0]*W),Y=p.map(q=>q[1]*H),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),sq=k=>{const z=Math.max(k*Math.max(x1-x0,y1-y0),.3*Math.min(W,H));return[(x0+x1-z)/2,(y0+y1-z)/2,z]},b=Math.max(W,H);return[sq(1.1),sq(1.9),[(W-b)/2,(H-b)/2,b]]};
const ME=[.48145466,.4578275,.40821073],SD=[.26862954,.26130258,.27577711];
export async function eye(url='ai/'){const o=await import(new URL(url+'ort.wasm.min.mjs',document.baseURI).href);o.env.wasm.wasmPaths=new URL(url,document.baseURI).href;o.env.wasm.numThreads=1;const s=await o.InferenceSession.create(new URL(url+'vision_model_quantized.onnx',document.baseURI).href),[,x]=canvas(224,224);
 return async(img,X,Y,z)=>{x.fillStyle='#7a7672';x.fillRect(0,0,224,224);x.imageSmoothingQuality='high';x.drawImage(img,X,Y,z,z,0,0,224,224);const d=x.getImageData(0,0,224,224).data,a=new Float32Array(150528);for(let i=0;i<50176;i++)for(let c=0;c<3;c++)a[c*50176+i]=(d[i*4+c]/255-ME[c])/SD[c];const r=await s.run({[s.inputNames[0]]:new o.Tensor('float32',a,[1,3,224,224])}),v=r[s.outputNames[0]].data,n=Math.hypot(...v);return Float32Array.from(v,q=>q/n)}}
/** loads the model (about 10 MB sent over the network when the server compresses files), so call it when the owner has chosen a picture, not before */
export async function guesser({ai='ai/',book='coatguess.json'}={}){
 const[see1,B]=await Promise.all([eye(ai),fetch(new URL(book,document.baseURI)).then(r=>r.json())]),R=B.rows.map(r=>({id:r.id,b:r.b,k:r.k,f:r.f,w:Int8Array.from(atob(r.w),c=>c.charCodeAt(0))}));
 return{
  async look(img,pts=[]){const l=see(img,pts),F=colours(l),E=[];for(const c of crops(img,pts))E.push(...await see1(img,...c));const all=R.map(r=>{let s=0;for(let i=0;i<E.length;i++)s+=E[i]*r.w[i];s=s*r.k+r.b;r.f.forEach((v,i)=>s+=v*F[i]);return{id:r.id,sure:s}}).sort((a,b)=>b.sure-a.sure);return{...l,all,best:all.map(o=>o.id)}},
  fit(c,l,much=.5){if(typeof c=='string')c=COATS.find(o=>o.id==c);const H=[c.base,...c.on.filter(o=>o[0]!='pink'&&o[0]!='pads').map(o=>o[1])],P=H.map(h=>{const v=hex(h);return{v,l:lab(...v),s:[0,0,0],n:0}});let N=0;for(const p of l.px){const o=lab(p[0],p[1],p[2]);let b=P[0],d=9;for(const q of P){const e=near(o,q.l);if(e<d){d=e;b=q}}N+=p[3];if(d>.3)continue;for(let j=0;j<3;j++)b.s[j]+=p[j]*p[3];b.n+=p[3]}
   const out=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0'),floor=[.034,.027,.031],to=h=>{const q=P[H.indexOf(h)];if(!q||q.n<N*.05)return h;return'#'+q.v.map((v,j)=>out(Math.min(1,Math.max(floor[j],v+(q.s[j]/q.n-v)*much)))).join('')};return{...c,base:to(c.base),on:c.on.map(o=>[o[0],to(o[1]),...o.slice(2)])}}}}
