// Coat colours and patterns for the cat. The marks are grey pictures in coats/ (made by source/coats.py), the colours are here, so a new coat is one more line.
//   const c=await coats(cat); await c.set('calico'); await c.set({base:'#8d6a49',on:[['mackerel','#3a2a22']],eye:'#c9b04a'})       COATS = everything there is to choose from
import{CanvasTexture,SRGBColorSpace,Color,Vector4}from'three';
const NAMES=['patch','pink','pads','light','marks','mackerel','classic','spots','rosette','rosfill','tick','tortie','cal_k','cal_o','points','van','locket','mitts','tux'];
const K='#3b3438',GREY='#8f929e',RED='#e8954a',CREAM='#f5dcb4',W='#fff6ea',CHOC='#6b4636',CINN='#b5714a',LILAC='#b9a5a3',MOUTH='#c98088',LASH='#b79aa2',FAWN='#dcbf9f',SEAL='#54402f';
const GOLD='#f0b03c',GREEN='#a9bd55',BLUE='#6aaee6',COPPER='#e08a3a',AQUA='#7cc4c4',DARK='#5b4348',ROSE='#e2939c';
const dark={mouth:MOUTH,lash:LASH};
const tabby=(p,a,b,l,x=[])=>[['light',l,.85],...(p=='rosette'?[['rosfill',x[0],.8]]:[]),['marks',b],[p,b],...(p=='rosette'?x.slice(1):x)];
// id, name, group, colour underneath, marks on top [mark, colour, strength] in order, then eyes, nose, inside of the ears, paw pads, hair roots
export const GROUPS={solid:'สีล้วน',tabby:'ลายเสือ',tortie:'กระและสามสี',point:'แต้มสี',white:'ขาวผสม',tip:'ปลายขนสี'};
export const COATS=[
 ['black','ดำ','solid',K,[],{...dark,eye:GOLD,nose:'#7d6068',ear:'#8a6a70',pad:DARK}],['white','ขาว','solid','#fffaf2',[],{eye:BLUE}],['grey','เทา','solid',GREY,[],{eye:COPPER,nose:'#75707c',ear:'#c3a3ab',pad:'#8a8492'}],
 ['orange','ส้ม','solid',RED,[['light','#f6bd80',.7]],{eye:GOLD}],['cream','ครีม','solid',CREAM,[['light','#fdf0da',.8]],{eye:GOLD}],['chocolate','ช็อกโกแลต','solid',CHOC,[],{...dark,eye:GREEN,nose:'#8d5f55',ear:'#bd8d85',pad:'#94655b'}],
 ['cinnamon','น้ำตาลแดง','solid',CINN,[],{eye:GOLD}],['lilac','ไลแลค','solid',LILAC,[],{eye:GREEN}],['fawn','น้ำตาลนวล','solid',FAWN,[],{eye:GOLD}],
 ['mackerel','ลายเสือน้ำตาล','tabby','#a98662',tabby('mackerel',0,'#4a372d','#e3c8a4'),{eye:GREEN,nose:'#c77f76'}],['mackerel_grey','ลายเสือเทา','tabby','#aeb0ba',tabby('mackerel',0,'#656875','#dfdfe4'),{eye:GOLD}],
 ['mackerel_orange','ลายเสือส้ม','tabby','#f1ab64',tabby('mackerel',0,'#cf6f2d','#fcdcb4'),{eye:GOLD}],['mackerel_cream','ลายเสือครีม','tabby','#f8e3c2',tabby('mackerel',0,'#e3b27c','#fff5e6'),{eye:GOLD}],
 ['mackerel_silver','ลายเสือเงิน','tabby','#dcdde2',tabby('mackerel',0,'#4d4b56','#f7f6f6'),{eye:GREEN}],['mackerel_cinnamon','ลายเสือน้ำตาลแดง','tabby','#d39a6c',tabby('mackerel',0,'#96512f','#f0cfab'),{eye:GOLD}],
 ['classic','ลายก้นหอยน้ำตาล','tabby','#a98662',tabby('classic',0,'#4a372d','#e3c8a4'),{eye:GOLD,nose:'#c77f76'}],['classic_silver','ลายก้นหอยเงิน','tabby','#dcdde2',tabby('classic',0,'#4d4b56','#f7f6f6'),{eye:GREEN}],['classic_orange','ลายก้นหอยส้ม','tabby','#f1ab64',tabby('classic',0,'#cf6f2d','#fcdcb4'),{eye:COPPER}],
 ['spotted','ลายจุดน้ำตาล','tabby','#c09a70',tabby('spots',0,'#4f3a2e','#ead2b0'),{eye:GREEN}],['spotted_silver','ลายจุดเงิน','tabby','#dcdde2',tabby('spots',0,'#4d4b56','#f7f6f6'),{eye:GREEN}],
 ['rosette','ลายดอก (เบงกอล)','tabby','#dba868',tabby('rosette',0,'#4a3228','#f7dfb8',['#b4733c']),{eye:GREEN}],['ticked','ลายละเอียด (อะบิสซิเนียน)','tabby','#c98d5c',[['light','#eec79a',.85],['tick','#7a4a30',.62],['marks','#7a4a30',.35]],{eye:GREEN}],
 ['tortie','กระดำส้ม','tortie',K,[['tortie','#dd8a44']],{...dark,eye:GOLD,nose:'#a96a68',ear:'#a57f80',pad:'#8a5f62'}],['tortie_dilute','กระเทาครีม','tortie','#9a9ca8',[['tortie','#f1d3ab']],{eye:GOLD,nose:'#c08c92'}],['tortie_white','กระและขาว','tortie',K,[['tortie','#dd8a44'],['tux',W]],{lash:LASH,eye:GOLD}],
 ['torbie','กระปนลายเสือ','tortie','#a98662',[['tortie','#ec9d55',.92],['light','#eacfa8',.7],['marks','#4a372d',.9],['mackerel','#4a372d',.9]],{eye:GREEN}],
 ['calico','สามสี','tortie',W,[['cal_o','#ea9448'],['cal_k',K]],{eye:GOLD}],['calico_dilute','สามสีอ่อน','tortie',W,[['cal_o','#f6d5a8'],['cal_k','#9a9ca8']],{eye:GREEN}],['caliby','สามสีลายเสือ','tortie',W,[['cal_o','#ee9d56'],['cal_k','#a98662'],['marks','#4a372d',.95,'cal_k'],['mackerel','#4a372d',.95,'cal_k'],['marks','#c96f30',.8,'cal_o'],['mackerel','#c96f30',.8,'cal_o']],{eye:GREEN}],
 ['seal','แต้มน้ำตาลเข้ม (วิเชียรมาศ)','point','#f3e2c8',[['points',SEAL]],{...dark,eye:BLUE,nose:'#5d4038',ear:'#a07a70',pad:'#6d4c42'}],['blue_point','แต้มเทา','point','#eceaea',[['points','#858a99']],{eye:BLUE,nose:'#7d7a88',ear:'#c0a3ab'}],['choc_point','แต้มช็อกโกแลต','point','#fbf0de',[['points','#94684f']],{eye:BLUE,nose:'#b27a6c'}],
 ['lilac_point','แต้มไลแลค','point','#f8f3ee',[['points','#c0aaa8']],{eye:BLUE}],['flame_point','แต้มส้ม','point','#fff5e6',[['points','#ec9d58']],{eye:BLUE}],['lynx_point','แต้มลายเสือ','point','#f6ead8',[['points','#b59c86',.85],['marks','#5d4a40',.9]],{eye:BLUE}],['snowshoe','แต้มสีและขาว','point','#f3e2c8',[['points',SEAL],['tux',W]],{eye:BLUE}],
 ['ginger_white','ส้มและขาว','white','#fff3e3',[['patch','#efa462']],{eye:GOLD}],['grey_white','เทาและขาว','white',W,[['patch',GREY]],{eye:GOLD}],['cream_white','ครีมและขาว','white','#fffaf2',[['patch','#f3d3a2']],{eye:GOLD}],['tabby_white','ลายเสือและขาว','white','#a98662',[['marks','#4a372d'],['mackerel','#4a372d'],['patch',W,1,,'not']],{eye:GREEN}],
 ['tuxedo','ทักซิโด้','white',K,[['tux',W]],{lash:LASH,eye:GOLD,ear:'#a07a80'}],['tuxedo_grey','ทักซิโด้เทา','white',GREY,[['tux',W]],{eye:GREEN}],['mitts','ถุงเท้าขาว','white',K,[['mitts',W]],{...dark,eye:GREEN,nose:'#7d6068',ear:'#8a6a70'}],['locket','แต้มขาวที่อก','white',K,[['locket',W]],{...dark,eye:GOLD,nose:'#7d6068',ear:'#8a6a70',pad:DARK}],
 ['cow','ลายวัว','white',W,[['cal_o',K],['cal_k',K]],{eye:GOLD}],['van','แต้มหัวและหางส้ม (แวน)','white','#fffaf2',[['van','#eb9a50']],{eye:BLUE}],['van_black','แต้มหัวและหางดำ','white','#fffaf2',[['van',K]],{eye:GREEN}],
 ['smoke','สโมค','tip','#57525c',[['light','#8c8791',.6]],{...dark,eye:GOLD,nose:'#7d6068',ear:'#a98f98',pad:DARK,root:'#eceaf0'}],['chinchilla','ชินชิล่า','tip','#d5d5db',[['light','#fbfafa',1]],{eye:GREEN,nose:'#c98078',root:'#ffffff'}],
].map(([id,name,group,base,on,o])=>({id,name,group,base,on,...o}));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),GIN=hex('#f1a562'),WHI=hex('#fff3e3');
export async function coats(cat,{url='coats/',size=1024}={}){
 const body=[],lid=[],eye=[],nose=[],line=[],got={},all=await load('lids');let mine=[],turn=0,now=null;
 cat.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,n=m.name;if(n=='Cat1_Fur')body.push(m);if(n=='Cat1_Lid')lid.push(m);if(n=='Cat1_Iris')eye.push([m,m.color.clone()]);if(n=='Cat1_Nose')nose.push([m,m.color.clone()]);if(n=='Cat1_Mouth')line.push([m,m.color.clone(),'mouth']);if(n=='Cat1_Lash')line.push([m,m.color.clone(),'lash'])});
 function load(n){return got[n]??=(async()=>{const i=new Image;i.src=url+n+'.webp';await i.decode();return i})()}
 const px=(i,w,h,sy=0,sh=i.height)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,sy,i.width,sh,0,0,w,h);return x.getImageData(0,0,w,h).data},grey=d=>{const o=new Uint8Array(d.length/4);for(let i=0;i<o.length;i++)o[i]=d[i*4];return o};
 const mark={},get=async n=>mark[n]??=grey(px(await load(n),size,size)),part=n=>mark['lid '+n]??=grey(px(all,128,64,NAMES.indexOf(n)*64,64)),was=[body[0].map,lid[0]?.map];
 // what is left of the first picture when its two colours are taken out: strands and the lines between the toes
 const first=await get('patch');await get('pink');await get('pads');const shade=(d,g)=>{const o=new Float32Array(g.length);for(let i=0;i<o.length;i++){const k=g[i]/255;o[i]=Math.min(1.08,d[i*4+1]/(WHI[1]+(GIN[1]-WHI[1])*k))}return o},S=[shade(px(was[0].image,size,size),first),new Float32Array(128*64).fill(1)];
 const paint=(c,m,s,w,h)=>{const n=s.length,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h),b=im.data,B=hex(c.base),R=new Float32Array(n).fill(B[0]),G=new Float32Array(n).fill(B[1]),U=new Float32Array(n).fill(B[2]);
  const lay=(a,col,f=1,only,not)=>{const[r,g,u]=hex(col),q=only&&m(only);for(let i=0;i<n;i++){let k=(not?255-a[i]:a[i])/255*f;if(q)k*=q[i]/255;if(!k)continue;R[i]+=(r-R[i])*k;G[i]+=(g-G[i])*k;U[i]+=(u-U[i])*k}};
  for(const[a,col,f,only,not]of c.on||[])lay(m(a),col,f??1,only,not);const p=m('pink'),q=m('pads');for(let i=0;i<n;i++){const k=1-Math.max(p[i],q[i])/255,v=1+(s[i]-1)*k;R[i]*=v;G[i]*=v;U[i]*=v}lay(p,c.ear||'#f8bcc6');lay(q,c.pad||'#f3bac3');
  for(let i=0;i<n;i++){b[i*4]=R[i];b[i*4+1]=G[i];b[i*4+2]=U[i];b[i*4+3]=255}x.putImageData(im,0,0);return cv};
 const tex=(c,like)=>{const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.flipY=like.flipY;t.wrapS=like.wrapS;t.wrapT=like.wrapT;t.anisotropy=8;t.channel=like.channel;mine.push(t);return t};
 return{get now(){return now},list:COATS,
  /** an id from COATS, or a coat of your own {base,on,eye,nose,ear,pad,root}. Resolves to false if another one was chosen meanwhile */
  async set(c){if(typeof c=='string')c=COATS.find(o=>o.id==c);if(!c)return false;const k=++turn;await Promise.all((c.on||[]).flatMap(o=>[o[0],o[3]]).filter(Boolean).map(get));if(k!=turn)return false;
   const old=mine;mine=[];const t=tex(paint(c,n=>mark[n],S[0],size,size),was[0]);for(const m of body)m.map=t;if(lid.length){const l=tex(paint(c,part,S[1],128,64),was[1]);for(const m of lid)m.map=l}for(const o of old)o.dispose();
   for(const[m,d]of eye)c.eye?m.color.set(c.eye):m.color.copy(d);for(const[m,d]of nose)c.nose?m.color.set(c.nose):m.color.copy(d);for(const[m,d,w]of line)c[w]?m.color.set(c[w]):m.color.copy(d);const r=cat.coat.uniforms.furRoot;if(r){const q=new Color(c.root||'#fff');r.value.set(q.r,q.g,q.b,c.root?.85:0)}now=c;return true}}}
