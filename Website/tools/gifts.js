// Pictures of the things people can leave at a memorial, rendered from Offerings/web/offerings.glb. Run in a page of the site: await gifts() -> {name: webp data url}
export async function gifts(S=220){
 const T=await import('three'),{offerings}=await import('./offerings.js'),r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),Z=S*4;r.setSize(Z,Z);const o=await offerings(),s=new T.Scene,out={};s.add(o.group);
 for(const m of o.group.children)if(/CandlePool|CandleHalo/.test(m.material.name))m.visible=false;
 const V={Candle:[.20,.075,.34],Daisy:[.62,.10,.30],Bouquet:[.42,.17,.62],Card:[.35,.04,.26]};
 for(const kind in o.kinds){if(kind=='Flame')continue;const[up,mid,h]=V[kind.split('_')[0]],c=new T.PerspectiveCamera(14,1,.01,20);o.set([{kind,at:[0,0,0],turn:kind=='Card'?.35:.1,lit:true}]);o.update(1.2,1);const d=new T.Vector3(0,up,1).normalize(),D=h/2/Math.tan(7*Math.PI/180)*1.25;c.position.copy(d).multiplyScalar(D).add(new T.Vector3(0,mid,0));c.lookAt(0,mid,0);r.setClearColor(0,0);r.clear();r.render(s,c);
  const a=document.createElement('canvas');a.width=a.height=Z;const x=a.getContext('2d',{willReadFrequently:true});x.drawImage(r.domElement,0,0);const p=x.getImageData(0,0,Z,Z).data;let l=1e4,t=1e4,R=0,b=0;for(let i=3;i<p.length;i+=4)if(p[i]>10){const X=(i>>2)%Z,Y=(i>>2)/Z|0;l=Math.min(l,X);R=Math.max(R,X);t=Math.min(t,Y);b=Math.max(b,Y)}
  const w=R-l+1,q=b-t+1,k=S/Math.max(w,q),n=document.createElement('canvas');n.width=n.height=S;const y=n.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(a,l,t,w,q,(S-w*k)/2,(S-q*k)/2,w*k,q*k);out[kind.toLowerCase()]=n.toDataURL('image/webp',.9)}
 return out}
