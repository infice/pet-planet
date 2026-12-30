// The petting hand, modelled as one soft shape and lit like the cat. makeHand(size) returns a canvas with a clear background.
export function makeHand(S=512){
 const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),H=Math.hypot;
 const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)};
 const cap=(p,a,b,r,s)=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],t=cl((x*u+y*v+z*w)/(u*u+v*v+w*w));return H(x-u*t,y-v*t,z-w*t)-mix(r,s,t)};
 // knuckle, middle joint, tip: relaxed and curling a little away, as a hand lies on a round head
 const F=[[[-.33,.22,.02],[-.40,.54,.06],[-.435,.76,-.05],.155,.140],[[-.115,.28,.04],[-.14,.66,.09],[-.15,.91,-.04],.158,.144],[[.105,.27,.03],[.135,.63,.07],[.15,.86,-.05],.154,.140],[[.31,.18,0],[.38,.47,.03],[.41,.65,-.06],.140,.126]];
 const th=[[-.24,-.28,.03],[-.56,-.06,.08],[-.76,.12,.05]];
 const sdf=p=>{let d=9;for(const f of F){const a=Math.min(cap(p,f[0],f[1],f[3],f[3]*.97),cap(p,f[1],f[2],f[3]*.97,f[4]));d=smin(d,a,.022)}
  const q=[Math.abs(p[0]+.0)-.25,Math.abs(p[1]+.02)-.27,Math.abs(p[2]+.02)-.03],b=H(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(...q),0)-.155;d=smin(d,b,.10);
  d=smin(d,Math.min(cap(p,th[0],th[1],.185,.158),cap(p,th[1],th[2],.158,.138)),.12);
  const w=cap([p[0],p[1],p[2]*1.25],[.0,-.25,-.02],[.0,-.62,-.02],.30,.235);return smin(d,w,.17)};
 const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),D=im.data,nrm=v=>{const l=H(...v);return v.map(a=>a/l)},K=nrm([-.45,.75,.7]),R=1.1,ss=2;
 const A=-.42,ca=Math.cos(A),sa=Math.sin(A);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){let o=[0,0,0,0];for(let n=0;n<ss*ss;n++){const u=((i+(n%ss+.5)/ss)/S*2-1)*R,v=(1-(j+((n/ss|0)+.5)/ss)/S*2)*R,X=u*ca+v*sa,Y=-u*sa+v*ca;let z=.7,h=0,p;
   for(let k=0;k<70;k++){p=[X,Y,z];const d=sdf(p);if(d<.002){h=1;break}z-=d*.9;if(z<-.6)break}if(!h)continue;
   const e=.004,N=nrm([0,1,2].map(a=>{const q=[...p],r=[...p];q[a]+=e;r[a]-=e;return sdf(q)-sdf(r)}));let ao=0;for(let k=1;k<5;k++){const t=k*.045;ao+=(t-sdf(p.map((m,a)=>m+N[a]*t)))/(1<<k)}ao=cl(1-5.5*ao);
   const L=[N[0]*ca-N[1]*sa,N[0]*sa+N[1]*ca,N[2]],w=cl((L[0]*K[0]+L[1]*K[1]+L[2]*K[2]+.45)/1.45),sh=w*(.45+.55*ao),rim=(1-cl(N[2]))**2.6;
   const lo=[226,142,128],me=[250,199,176],hi=[255,232,216],q=[0,1,2].map(a=>sh<.55?mix(lo[a],me[a],sh/.55):mix(me[a],hi[a],(sh-.55)/.45)).map((m,a)=>mix(m,[255,190,196][a],rim*.4)),al=1;
   for(let a=0;a<3;a++)o[a]+=q[a]*al;o[3]+=al}
  const t=(j*S+i)*4;if(o[3]){for(let a=0;a<3;a++)D[t+a]=o[a]/o[3];D[t+3]=o[3]/(ss*ss)*255}}
 x.putImageData(im,0,0);return c}
