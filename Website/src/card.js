// The keepsake card: the pet's picture first, their name, and their own star small below.
const load=async u=>{const i=new Image;i.src=u;await i.decode();return i};
const lines=(x,t,w,max)=>{const S=globalThis.Intl?.Segmenter?[...new Intl.Segmenter('th',{granularity:'word'}).segment(t)].map(s=>s.segment):[...t],o=[''];for(const s of S){const n=o.length-1;if(x.measureText(o[n]+s).width>w&&o[n])o.push(s.trimStart());else o[n]+=s}if(o.length>max){o.length=max;o[max-1]=o[max-1].trimEnd()+'…'}return o};
export async function card(world,{name,photo,years,line,word,tall}){
 const W=1080,H=tall?1920:1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 await Promise.all([document.fonts.load('500 90px "Playpen Sans Thai"',name+word),document.fonts.load('600 27px "Playpen Sans Thai"',`ฝากดอกไม้ให้${name}ได้ที่นี่`),document.fonts.load('400 40px "Noto Sans Thai Looped"',line+years)]).catch(()=>{});
 x.drawImage(photo?world.still(W,H,tall?.3:.291,tall?1.65:2.05):world.still(W,H,tall?.222:.185,tall?1:1.1),0,0);const e=H*(photo?.76:.55),g=x.createLinearGradient(0,0,0,e);g.addColorStop(0,'#fbe6ea');g.addColorStop(.7,'#fbe6eac0');g.addColorStop(1,'#fbe6ea00');x.fillStyle=g;x.fillRect(0,0,W,e);
 x.textAlign='center';let y=tall?170:70;
 if(photo){const i=await load(photo),mw=tall?820:640,mh=tall?770:480,a=Math.max(.85,Math.min(1.28,i.width/i.height)),w=Math.min(mw,mh*a),h=w/a,k=Math.min(i.width/w,i.height/h),b=tall?20:16;y=tall?96:56;
  x.save();x.translate(W/2,y+b+h/2);x.shadowColor='#4a325850';x.shadowBlur=46;x.shadowOffsetY=16;x.fillStyle='#fffaf4';x.beginPath();x.roundRect(-w/2-b,-h/2-b,w+2*b,h+2*b,44);x.fill();x.shadowColor='#0000';x.beginPath();x.roundRect(-w/2,-h/2,w,h,28);x.clip();x.drawImage(i,(i.width-w*k)/2,(i.height-h*k)/2,w*k,h*k,-w/2,-h/2,w,h);x.restore();y+=h+2*b+(tall?22:14)}else y+=tall?120:40;
 x.fillStyle='#4a3258';let s=tall?108:80;do x.font=`500 ${s}px "Playpen Sans Thai", sans-serif`;while(x.measureText(name).width>W-160&&(s-=6)>40);y+=s*1.1;x.fillText(name,W/2,y);
 const say=(t,z,n)=>{if(!t)return;x.font=`400 ${z}px "Noto Sans Thai Looped", sans-serif`;for(const l of lines(x,t,W-180,n)){y+=z*1.5;x.fillText(l,W/2,y)}};y+=4;say(word,tall?54:42,1);say(years,tall?44:36,1);say(line,tall?46:37,2);
 // a small badge under the star: the logo of the site and the way to the pet's memorial. c.badge = where it is, 0..1
 const a=`ฝากดอกไม้ให้${name}ได้ที่นี่`,h=104,d=42,lh=84,lw=lh*995/1148,tx=30+lw+20,logo=await load('logo.svg');let z=27,f1;do x.font=f1=`600 ${z}px "Playpen Sans Thai", sans-serif`;while(x.measureText(a).width>W-380&&--z>16);const tw=x.measureText(a).width,w=tx+tw+20+d+26,X=(W-w)/2,Y=H-(tall?66:24)-h;
 x.save();x.shadowColor='#4a325840';x.shadowBlur=20;x.shadowOffsetY=6;x.fillStyle='#fffaf4';x.beginPath();x.roundRect(X,Y,w,h,h/2);x.fill();x.restore();x.drawImage(logo,X+30,Y+(h-lh)/2,lw,lh);x.textAlign='left';x.fillStyle='#4a3258';x.font=f1;x.fillText(a,X+tx,Y+h/2+10);
 const ax=X+w-26-d/2,ay=Y+h/2;x.fillStyle='#ffd98c';x.beginPath();x.arc(ax,ay,d/2,0,7);x.fill();x.strokeStyle='#4a3258';x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(ax-10,ay);x.lineTo(ax+10,ay);x.moveTo(ax+2,ay-8);x.lineTo(ax+10,ay);x.lineTo(ax+2,ay+8);x.stroke();
 c.badge=[X/W,Y/H,(X+w)/W,(Y+h)/H];return c}
