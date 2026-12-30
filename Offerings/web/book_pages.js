// Draws the pages of the memory book, in the three layouts of Ice's sheet.
// const l=await bookPages([{id,pic,s,t}],{one})   pic = picture address, s = the small line (a date), t = the words. Any of them may be missing
//  -> [{id,part:'photo'|'text'|'both'|'blank',draw}]     b.pages(l.map(p=>p.draw)). Long words go on over the next pages.   one = a page at a time (narrow screens): photo and words share a page
// photoStory([{pic,s},...up to 3]) -> one page with small photos, layout 03
import{sheet}from'./book.js';
const W=900,H=1200,INK='#5c3b48',GOLD='#d98f45',LINE='#d9b99a',FONT='"Playpen Sans Thai","Noto Sans Thai",sans-serif';
const words=s=>window.Intl?.Segmenter?[...new Intl.Segmenter('th',{granularity:'word'}).segment(s)].map(o=>o.segment):[...s];
// the word list sometimes cuts inside a Thai vowel (เหมี|ยว, เพื|่อน): put those back together
const joined=s=>{const o=[];for(const w of words(s)){const p=o.at(-1);if(p&&(/เ[ก-ฮ]{1,2}[ีื][่-๋]?$/.test(p)&&/^[ยอ]/.test(w)||/^[ะ-ฺๅ-๎]/.test(w)||/เ[ก-ฮ]$/.test(p)&&/^[ก-ฮ]?[ีื]/.test(w)))o[o.length-1]+=w;else o.push(w)}return o};
const load=async u=>{if(!u)return null;const i=new Image;i.crossOrigin='anonymous';i.src=u;try{await i.decode();return i}catch{return null}};
const canvas=side=>{const k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d');sheet(g,W,H,side);g.imageSmoothingQuality='high';g.textAlign='center';return[k,g]};
const paw=(g,x,y,r)=>{g.fillStyle=GOLD;for(const[a,b,w,h,t]of[[0,.42,.62,.5,0],[-.78,-.12,.24,.34,-.5],[-.3,-.62,.25,.36,-.12],[.3,-.62,.25,.36,.12],[.78,-.12,.24,.34,.5]]){g.beginPath();g.ellipse(x+a*r,y+b*r,w*r,h*r,t,0,7);g.fill()}};
const star=(g,x,y,r)=>{g.fillStyle=g.strokeStyle=GOLD;g.lineWidth=r*.35;g.lineJoin='round';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}g.closePath();g.fill();g.stroke()};
const rule=(g,y,f,r)=>{g.strokeStyle=LINE;g.lineWidth=4;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.moveTo(W/2+s*62,y);g.lineTo(W/2+s*215,y);g.stroke()}f(g,W/2,y,r)};
/** a print with paper corners. The whole picture shows unless it is very long or very tall */
function photo(g,i,x,y,w,h,note){const m=Math.min(w,h)*.045,foot=note?Math.min(w,h)*.13:m,r=Math.max(.72,Math.min(1.45,i.width/i.height)),iw=Math.min(w-2*m,(h-m-foot)*r),ih=iw/r,pw=iw+2*m,ph=ih+m+foot,X=x+(w-pw)/2,Y=y+(h-ph)/2;
 g.save();g.shadowColor='#7a4a5a55';g.shadowBlur=22;g.shadowOffsetY=8;g.fillStyle='#fffdf9';g.fillRect(X,Y,pw,ph);g.restore();const k=Math.min(i.width/iw,i.height/ih),sw=iw*k,sh=ih*k;g.drawImage(i,(i.width-sw)/2,(i.height-sh)*.4,sw,sh,X+m,Y+m,iw,ih);
 const c=Math.min(w,h)*.115,o=c*.16;for(const[a,b,p,q]of[[X,Y,1,1],[X+pw,Y,-1,1],[X,Y+ph,1,-1],[X+pw,Y+ph,-1,-1]]){g.save();g.shadowColor='#7a4a5a44';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#f3cda2';g.beginPath();g.moveTo(a-p*o,b-q*o);g.lineTo(a+p*c,b-q*o);g.lineTo(a-p*o,b+q*c);g.closePath();g.fill();g.restore()}
 if(note)line(g,note,x+w/2,Y+ph-foot*.34,foot*.44,w*.8)}
const line=(g,s,x,y,z,max)=>{g.fillStyle=INK;g.font=`600 ${z}px ${FONT}`;while(g.measureText(s).width>max&&z>18)g.font=`600 ${--z}px ${FONT}`;g.fillText(s,x,y)};
const LH=1.72;function wrap(g,z,w,max){g.font=`500 ${z}px ${FONT}`;const out=[''];for(const q of w)for(const[n,p]of q.split('\n').entries()){if(n)out.push('');if(out.at(-1)&&g.measureText(out.at(-1)+p).width>max)out.push(p.trimStart());else out[out.length-1]+=p}return out}
const COL=W-190;
/** words -> as many boxes of lines as they need; short ones are written larger. first, next = height of the first and of the later boxes */
function flow(g,t,first,next,big,low=46){const w=joined(t.trim());for(let z=big;z>=low;z-=3){const l=wrap(g,z,w,COL);if(l.length*z*LH<=first)return[{z,l}]}const z=low,l=wrap(g,z,w,COL),out=[];let h=first;while(l.length){const n=Math.max(1,Math.floor(h/(z*LH)));out.push({z,l:l.splice(0,n)});while(l.length&&!l[0].trim())l.shift();h=next}return out}
const write=(g,b,y,h)=>{g.fillStyle=INK;g.font=`500 ${b.z}px ${FONT}`;let q=y+(h-b.l.length*b.z*LH)/2+b.z*1.16;for(const s of b.l){g.fillText(s,W/2,q);q+=b.z*LH}};
export async function bookPages(items,{one=false}={}){await Promise.all([document.fonts?.load(`500 50px ${FONT}`,'กข 12 ab'),document.fonts?.load(`600 50px ${FONT}`,'กข 12 ab')]);const out=[],m=document.createElement('canvas').getContext('2d'),add=(id,part,f)=>{const s=out.length%2?1:-1;out.push({id,part,draw:()=>{const[k,g]=canvas(s);f(g);return k}})};
 const text=(o,b,k,n)=>add(o.id,'text',g=>{rule(g,190,k?star:paw,k?17:34);if(!k&&o.s)line(g,o.s,W/2,292,40,COL);const y=!k&&o.s?320:240;write(g,b,y,1000-y);if(k==n-1)rule(g,1030,star,20)});
 for(const[n,o]of items.entries()){const i=await load(o.pic),t=String(o.t||'').trim();
  if(one&&i&&t){const f=flow(m,t,o.s?340:400,760,60,52);add(o.id,'both',g=>{photo(g,i,110,90,W-220,560);if(o.s)line(g,o.s,W/2,736,38,COL);const y=o.s?760:700;write(g,f[0],y,1100-y)});f.slice(1).forEach((b,k)=>text(o,b,k+1,f.length));continue}
  if(!one&&out.length%2)add(null,'blank',g=>paw(g,W/2,H/2,60));
  if(i)add(o.id,'photo',g=>photo(g,i,90,170,W-180,860,o.s));else if(!one)add(o.id,'blank',g=>paw(g,W/2,H/2,60));
  if(t){const p=i?{...o,s:''}:o,f=flow(m,t,p.s?680:760,760,72,one?52:46);f.forEach((b,k)=>text(p,b,k,f.length))}}
 return out}
export async function photoStory(l){const p=(await Promise.all(l.slice(0,3).map(async o=>({...o,i:await load(o.pic)})))).filter(o=>o.i);return()=>{const[k,g]=canvas(0),h=(H-120)/p.length;p.forEach((o,n)=>photo(g,o.i,110,60+n*h+15,W-220,h-30,o.s));return k}}
