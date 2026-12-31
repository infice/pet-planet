// Keeping a pet with an account (LINE or Google), so that it opens on any device. Signing in is optional: without it nothing here sends anything, and the pet stays in store.js.
// The database side is supabase/account.sql. app.js takes load, save and wipe from here instead of from store.js, and gives account.join() what the pages need.
import*as store from'./store.js';import{base,key,mark,online,token as random}from'./online.js';
/** ways to sign in that are set up in Supabase. A way that is off is not shown; ?login in the address shows it anyway, to try it */
const READY={line:false,google:false};
const WAYS={line:{name:'LINE',provider:'custom:line',icon:'<svg viewBox="8 8 32 32" aria-hidden="true"><path fill="#fff" d="M24 12c-7.700 0-14 5-14 11.200 0 5.500 5 10.200 11.700 11 1.500.3 1 1.600.7 3.700 0 .8.4 1 1.300.5 5-2.800 14.300-8.500 14.300-15.200C38 17 31.700 12 24 12z"/></svg>'},
 google:{name:'Google',provider:'google',more:'&prompt=select_account',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>'}};
const box={get:k=>{try{return JSON.parse(localStorage.getItem('songnong.'+k))}catch{return null}},set:(k,v)=>{try{v?localStorage.setItem('songnong.'+k,JSON.stringify(v)):localStorage.removeItem('songnong.'+k);return true}catch{return false}}};
const trying=new URLSearchParams(location.search).has('login'),can=online&&!!globalThis.crypto?.subtle,ways=can?Object.keys(WAYS).filter(k=>READY[k]||trying):[];
/** Google refuses to open inside other apps' own browsers */
const inApp=/\bLine\/|FBAN|FBAV|Instagram|; wv\)/i.test(navigator.userAgent);
let who=can?box.get('account'):null,A,first='',news='',trouble='';      // who = {id,name,way,access,refresh,until}
const on=()=>!!who||ways.length>0,wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---- talking to Supabase
class Refused extends Error{constructor(s,t){super(s+' '+t.slice(0,200));this.status=s}}
async function ask(path,{method='POST',body,signed=true,type='application/json',raw}={}){const c=new AbortController,t=setTimeout(()=>c.abort(),30000);
 try{const h={apikey:key};if(signed)h.authorization='Bearer '+await access();if(body!==undefined)h['content-type']=type;
  const r=await fetch(base+path,{method,headers:h,body:body===undefined?undefined:type=='application/json'?JSON.stringify(body):body,signal:c.signal});if(!r.ok)throw new Refused(r.status,await r.text());if(raw)return await r.blob();const s=await r.text();return s?JSON.parse(s):null}finally{clearTimeout(t)}}
const call=(f,a={})=>ask('/rest/v1/rpc/sn_'+f,{body:a});
const signedIn=r=>{const u=r.user,m=u.user_metadata||{};who={id:u.id,name:String(m.name||m.full_name||''),way:u.app_metadata?.provider=='google'?'google':'line',access:r.access_token,refresh:r.refresh_token,until:Date.now()+r.expires_in*1000};box.set('account',who)};
/** a pass that still works. Only one tab renews it at a time, because the old one stops working */
async function access(){if(!who)throw new Refused(401,'signed out');if(who.until>Date.now()+60000)return who.access;
 const renew=async()=>{const s=box.get('account');if(!s){who=null;throw new Refused(401,'signed out')}who=s;if(s.until>Date.now()+60000)return s.access;
  try{signedIn(await ask('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:s.refresh},signed:false}))}catch(e){if(e.status>=400&&e.status<500&&e.status!=429){who=null;box.set('account',null)}throw e}return who.access};
 return navigator.locks?navigator.locks.request('songnong.account',renew):renew()}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/** goes to LINE or Google and comes back to the first page. why = 'keep' this pet, or 'find' the ones kept before */
async function signIn(way,why){const code=random(48),db=new URLSearchParams(location.search).get('db');if(!box.set('going',{code,why,way,at:Date.now()}))throw Error('no storage');
 const hash=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),back=location.origin+location.pathname+(db&&base.includes('localhost')?'?db='+db:'');
 location.href=`${base}/auth/v1/authorize?provider=${encodeURIComponent(WAYS[way].provider)}&redirect_to=${encodeURIComponent(back)}&code_challenge=${hash}&code_challenge_method=s256${WAYS[way].more||''}`}

// ---- the pictures: small jpegs in a private folder. A pet kept here names them by a fingerprint of the picture they were made from
const prints=new Map,print=async s=>{if(!prints.has(s)){if(prints.size>300)prints.clear();prints.set(s,[...new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s)))].map(v=>v.toString(16).padStart(2,'0')).join(''))}return prints.get(s)};
async function small(u){const i=new Image;i.src=u;await i.decode();const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);for(let q=.76;q>.2;q-=.12){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<280000)return b}throw Error('picture too big')}
const file=(a,n)=>`${a.uid}/${a.id}/${n}.jpg`,pics=p=>[p.photo,...p.mem.map(m=>m.pic)].filter(Boolean);
async function each(l,f,n=5){const q=[...l];await Promise.all(Array.from({length:n},async()=>{while(q.length)await f(q.shift())}))}
async function upload(p){const a=p.acct;await each(new Set(pics(p)),async u=>{const h=await print(u);if(a.pics[h])return;try{await ask('/storage/v1/object/pets/'+file(a,h),{body:await small(u),type:'image/jpeg'})}catch(e){if(!/Duplicate|already exists/i.test(e.message))throw e}a.pics[h]=h})}
async function download(a,n){let b;try{b=await ask('/storage/v1/object/authenticated/pets/'+file(a,n),{method:'GET',raw:true})}catch(e){if(/not.?found/i.test(e.message))return'';throw e}
 const u=await new Promise((y,x)=>{const r=new FileReader;r.onload=()=>y(r.result);r.onerror=x;r.readAsDataURL(new Blob([b],{type:'image/jpeg'}))});a.pics[await print(u)]=n;return u}
async function burn(pet){for(;;){const l=await ask('/storage/v1/object/list/pets',{body:{prefix:who.id+'/'+pet,limit:500,offset:0}}),n=(l||[]).filter(o=>o.id).map(o=>`${who.id}/${pet}/${o.name}`);if(!n.length)return;const gone=await ask('/storage/v1/object/pets',{method:'DELETE',body:{prefixes:n}});if(!gone?.length)throw Error('files not removed')}}

// ---- a pet as it is kept: the same fields as on this device, with names in place of the pictures. acct = {id,uid,rev,sent,pics}, only here
async function pack(p){const a=p.acct,{acct,only,photo,mem,page,...rest}=p,n=async u=>u&&a.pics[await print(u)]||'';
 return{...rest,photo:await n(photo),mem:await Promise.all(mem.map(async m=>({...m,pic:await n(m.pic)}))),page:page?{...page,photo:page.photo&&page.photo==mark(photo)?'=':''}:null}}
const sum=b=>print(JSON.stringify(b));
/** have = the pet that is on this device already, so that its pictures are not fetched again */
async function unpack(body,a,have){const got=new Map;for(const u of have?pics(have):[]){const n=a.pics[await print(u)];if(n)got.set(n,u)}const mem=Array.isArray(body.mem)?body.mem:[],ok=n=>/^[0-9a-f]{40}$/.test(n||'');
 await each(new Set([body.photo,...mem.map(m=>m.pic)].filter(n=>ok(n)&&!got.has(n))),async n=>got.set(n,await download(a,n)));
 const p={...body,photo:got.get(body.photo)||'',mem:mem.map(m=>({...m,pic:got.get(m.pic)||''})),acct:a};if(p.page)p.page={...p.page,photo:p.page.photo?mark(p.photo):''};return p}
/** both this device and another one changed the pet: nothing that was told is lost, and for the rest this device wins */
function join(mine,theirs){const seen=new Set(mine.mem.map(m=>m.d)),same=!theirs.page||!mine.page||mine.page.id==theirs.page.id;
 return{...theirs,...mine,mem:[...mine.mem,...theirs.mem.filter(m=>!seen.has(m.d))].sort((a,b)=>b.d-a.d),words:[...theirs.words||[],...mine.words.filter(t=>!theirs.words?.includes(t))],page:same&&mine.page||theirs.page||null,kept:mine.kept||theirs.kept,star:theirs.star||mine.star,counted:theirs.star?theirs.counted:mine.counted,at:mine.kept||!theirs.kept?mine.at:theirs.at}}
const full=p=>!!(p&&(p.name||p.photo||p.at||p.mem?.length));
const ours=p=>!!who&&p?.acct?.uid==who.id;
/** brings this device up to date with what another one did. Gives the pet, the same one when nothing is new */
async function newer(p){const r=await call('pet',{id:p.acct.id});if(!r){const q={...p,only:true,page:null};delete q.acct;return q}if(r.rev<=p.acct.rev)return p;
 const dirty=await sum(await pack(p))!=p.acct.sent,a={...p.acct,rev:r.rev,pics:{...p.acct.pics}},t=await unpack(r.body,a,p);if(dirty){a.sent='';return{...join(p,t),acct:a}}a.sent=await sum(await pack(t));return t}

// ---- keeping it there
let timer,running=null,again=false,state='';      // state: '' all is kept, 'late' something is not there yet
const touch=()=>{if(!who||A?.guest())return;clearTimeout(timer);timer=setTimeout(()=>push(),1500)};
/** a pet must not change under an open panel or a form that is being filled */
const calm=()=>!document.querySelector('dialog[open]')&&!['add','card','adjust','coat','colour','name','photo','habit','place','restart'].includes(A.now);
function push(){if(running){again=true;return running}return running=(async()=>{try{for(let i=0;i<4;i++){again=false;if(!await once()&&!again)break}state='';return true}catch(e){console.warn('account',e.message);state='late';return false}finally{running=null}})()}
/** has the owner changed the pet since s was made? What is being written now must not be replaced */
const same=async(p,s)=>A.P==p&&calm()&&await sum(await pack(p))==s;
/** true = look once more */
async function once(){const p=A.P;if(!who||A.guest()||p.only)return false;if(!p.acct){if(!full(p))return false;p.acct={id:random(12),uid:who.id,rev:0,sent:'',pics:{}};await store.save(p)}if(!ours(p))return false;
 const a=p.acct;await upload(p);const b=await pack(p),s=await sum(b);if(s==a.sent)return false;const r=await call('keep',{id:a.id,body:b,rev:a.rev});if(A.P!=p)return false;
 if(r.ok){a.rev=r.rev;a.sent=s;await store.save(p);return false}
 for(let n=0;!calm();n++){if(n>600)throw Error('busy');await wait(1000)}if(A.P!=p)return false;
 const q=await newer({...p,acct:{...a,rev:0}});if(!await same(p,s))return A.P==p;await swap(q);return!!q.acct}
async function swap(q){A.P=q;await store.save(q);A.fresh()}
async function look(){if(!ours(A.P)||A.guest()||running||!calm())return;try{const p=A.P,s=await sum(await pack(p)),q=await newer(p);if(q!=p&&await same(p,s)){await swap(q);A.sync()}touch()}catch(e){console.warn('account',e.message)}}
document.addEventListener('visibilitychange',()=>{if(!who)return;if(document.hidden){clearTimeout(timer);push()}else look()});addEventListener('online',()=>who&&touch());addEventListener('storage',e=>{if(e.key=='songnong.account')who=box.get('account')});

// ---- in place of store.js
export const save=async p=>{const ok=await store.save(p);touch();return ok};
export const wipe=async()=>{const a=await store.aside(),ok=await store.wipe();if(ok&&a)await store.putAside(a);return ok};
let opened=false;
/** the pet on this device, after coming back from LINE or Google and after what other devices did */
export async function load(){let p=await store.load();if(!can||!who&&opened)return p;const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1));
 if(!opened){opened=true;const going=box.get('going'),code=q.get('code'),bad=q.get('error')||h.get('error');if(code||bad){box.set('going',null);for(const k of['code','error','error_code','error_description','state'])q.delete(k);history.replaceState(null,'',location.pathname+(q.size?'?'+q:''));
  const why=going?.why=='keep'?'where':'find';try{if(bad||!going||Date.now()-going.at>36e5)throw Error(bad||'no start');signedIn(await ask('/auth/v1/token?grant_type=pkce',{body:{auth_code:code,code_verifier:going.code},signed:false}))}catch(e){console.warn('account',e.message);trouble=bad=='access_denied'?'':'ยังเข้าไม่สำเร็จ ลองอีกครั้งนะ';first=why=='where'&&!full(p)?'find':why;return p}
  if(p?.acct&&p.acct.uid!=who.id){p={...p,only:true,page:null};delete p.acct;await store.save(p)}
  if(going.why=='keep'&&p){delete p.only;await store.save(p);first='keeping';return p}
  try{if(full(p)&&!p.acct){p.only=true;await store.save(p);first='mine';return p}if(!p?.acct){const l=await call('pets');if(l.length==1)return await take(l[0].id);first='mine';return p}}catch(e){console.warn('account',e.message);trouble='ยังเปิดไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้งนะ';first='mine';return p}}}
 if(ours(p)){const n=await Promise.race([newer(p),wait(6000)]).catch(e=>console.warn('account',e.message));if(n&&n!=p){p=n;await store.save(p)}}return p}
/** puts one of the account's pets on this device. A pet that is only here is laid aside, not lost */
async function take(id){const r=await call('pet',{id});if(!r)throw Error('gone');const a={id,uid:who.id,rev:r.rev,sent:'',pics:{}},p=await unpack(r.body,a),was=await store.load();a.sent=await sum(await pack(p));if(was?.only&&full(was)&&!await store.putAside(was))throw Error('no room');if(!await store.save(p))throw Error('no room');await store.saveGifts('me',[]);return p}

// ---- the pages
const NOTE='ยังไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้งนะ';
const buttons=()=>{const l=ways.filter(k=>k!='google'||!inApp);return l.map(k=>`<button class="way ${k}" data-way="${k}">${WAYS[k].icon}<span>ใช้ ${WAYS[k].name}</span></button>`).join('')+(inApp&&ways.includes('google')?`<p class="small">${l.length?'อยากใช้ Google':'หน้านี้เปิดอยู่ในแอปอื่น'} ให้เปิดเว็บนี้ใน Safari หรือ Chrome นะ</p>`:'')};
const LAW='<a href="privacy.html" target="_blank" rel="noopener">นโยบายความเป็นส่วนตัว</a>';
const press=(e,why)=>{const n=e.querySelector('.note');n.textContent=trouble;trouble='';for(const b of e.querySelectorAll('.way'))b.onclick=async()=>{for(const o of e.querySelectorAll('.way'))o.disabled=true;n.textContent=`กำลังไปที่ ${WAYS[b.dataset.way].name}`;try{await signIn(b.dataset.way,why)}catch{n.textContent='เบราว์เซอร์นี้ไม่ยอมให้เก็บข้อมูล ลองเปิดในหน้าต่างปกติที่ไม่ใช่โหมดส่วนตัว'}finally{setTimeout(()=>{for(const o of e.querySelectorAll('.way'))o.disabled=false},4000)}}};
const busy=(b,n,f,say=NOTE)=>async()=>{b.disabled=true;n.textContent='รอแป๊บนึงนะ';try{await f();n.textContent=''}catch(e){console.warn('account',e.message);n.textContent=say}b.disabled=false};
function pages({paper,go,quiet,esc,N,show}){const name=()=>`<b class="nm">${esc(N())}</b>`,back=()=>A.P.kept?'visit':'welcome';let list=[],aside=null,missed=false;
 return{
 where:{html:()=>paper(`เก็บดาวของ${name()}<br>ไว้ที่ไหนดี`,`<p>เก็บไว้กับบัญชี แล้วมาหา${name()}ได้จากทุกเครื่อง</p><div class="ways">${buttons()}</div><p class="small">รูป เรื่องของน้อง คำที่บอกน้อง และความทรงจำทั้งหมดจะขึ้นไปอยู่บนฐานข้อมูลของเว็บ คนอื่นไม่เห็น นอกจากส่วนที่คุณเปิดให้คนมาเยี่ยม อ่าน${LAW}</p><p class="small note" role="status"></p>`,quiet('visit','เก็บแค่ในเครื่องนี้')),run(e){press(e,'keep')}},
 find:{html:()=>paper('มาหาน้องที่เก็บไว้',`<p>เลือกอันที่เคยใช้เก็บดาวของน้อง</p><div class="ways">${buttons()}</div><p class="small">อ่าน${LAW}</p><p class="small note" role="status"></p>`,quiet(back(),'กลับไปก่อน')),run(e){press(e,'find')}},
 /** just back from LINE or Google: the pet goes up while this shows */
 keeping:{html:()=>paper(`กำลังเก็บดาวของ${name()}`,'<p class="note" role="status">รอแป๊บนึงนะ</p>',`<div class="fade off">${go('','ลองอีกครั้ง','retry')}${quiet('visit','ไว้ทีหลัง')}</div>`),run(e,ok){const f=e.querySelector('.foot>div'),n=e.querySelector('.note'),t=async()=>{f.classList.add('off');n.textContent='รอแป๊บนึงนะ';const y=await push();if(!ok())return;if(y){news=`เก็บไว้กับ ${WAYS[who?.way]?.name||'บัญชี'} แล้ว มาหา${N()}ได้จากทุกเครื่อง`;show(back());return}n.textContent='ยังเก็บขึ้นบัญชีไม่ครบ แต่น้องยังอยู่ในเครื่องนี้ ไม่ได้หายไปไหน';f.classList.remove('off')};e.querySelector('#retry').onclick=t;t()}},
 mine:{async pre(){list=[];missed=false;aside=await store.aside();if(!who)return;clearTimeout(timer);await push();try{list=await call('pets')}catch(e){console.warn('account',e.message);missed=true;trouble||=NOTE}},
  html(){if(!who)return paper('ออกจากบัญชีแล้ว','<p>เข้าใหม่อีกครั้งเพื่อมาหาน้องนะ</p>',go('find','เข้าอีกครั้ง')+quiet(back(),'กลับไปก่อน'));const p=A.P,own=p.only&&full(p)?p:aside,here=ours(p)?p.acct.id:'';
   return paper(list.length||own||missed?'น้องที่เก็บไว้':'บัญชีนี้ยังไม่มีน้อง',(list.length||own?`<div class="pets">${list.map(o=>`<button data-id="${esc(o.id)}"><b>${esc(o.name||'น้อง')}</b><small>${o.id==here?'กำลังเปิดอยู่':'เปิดได้จากทุกเครื่อง'}</small></button>`).join('')}${own?`<div class="lone"><button data-id=""><b>${esc(own.name||'น้อง')}</b><small>อยู่แค่ในเครื่องนี้</small></button>${quiet('','เก็บไว้กับบัญชีด้วย','lift')}</div>`:''}</div>`:missed?'':`<p>ถ้าเคยเก็บน้องไว้ ครั้งก่อนอาจใช้ ${who.way=='google'?'LINE':'Google'} ลองออกจากบัญชีแล้วเข้าด้วยอีกแบบนะ</p>`)+`<p class="small">เข้าด้วย ${WAYS[who.way].name}${who.name?` ชื่อ ${esc(who.name)}`:''} ${LAW}</p><p class="small note" role="status"></p>`,(list.length||own||missed?'':go('name','เล่าเรื่องน้อง'))+`<div class="pair">${quiet('','ออกจากบัญชี','out')}${quiet('bye','ลบบัญชี')}</div>`)},
  run(e){const n=e.querySelector('.note');if(!n||!who)return;n.textContent=trouble||(state=='late'?'เรื่องล่าสุดยังขึ้นบัญชีไม่ครบ จะลองใหม่ให้เอง':'');trouble='';const settled=async()=>{if(!A.P.only&&full(A.P)&&!await push())throw Error('not kept yet')};
   for(const b of e.querySelectorAll('[data-id]'))b.onclick=busy(b,n,async()=>{const id=b.dataset.id;if(id?ours(A.P)&&A.P.acct.id==id:A.P.only)return show(back());await settled();if(id)await take(id);else{if(!await store.save(aside))throw Error('no room');await store.putAside(null);await store.saveGifts('me',[])}await A.own()});
   const l=e.querySelector('#lift');if(l)l.onclick=busy(l,n,async()=>{if(!A.P.only){await settled();if(!await store.save(aside))throw Error('no room');await store.putAside(null);await store.saveGifts('me',[]);A.P=aside}delete A.P.only;await store.save(A.P);A.fresh();show('keeping')});
   e.querySelector('#out').onclick=busy(e.querySelector('#out'),n,async()=>{await settled();await leave()},'เรื่องล่าสุดยังขึ้นบัญชีไม่ครบ เช็กอินเทอร์เน็ตก่อน แล้วค่อยออกนะ')}},
 bye:{html:()=>paper('ลบบัญชีไหม','<p>น้องทุกตัวที่เก็บไว้กับบัญชีนี้ รูป ความทรงจำ และลิงก์อนุสรณ์ที่ส่งให้คนอื่น จะถูกลบออกจากฐานข้อมูลและเอากลับมาไม่ได้</p><p>น้องที่เปิดอยู่ในเครื่องนี้จะยังอยู่ในเครื่องนี้</p><p class="small note" role="status"></p>',go('mine','ไม่ เก็บไว้เหมือนเดิม')+quiet('','ลบบัญชี','erase')),run(e){const b=e.querySelector('#erase'),n=e.querySelector('.note');b.onclick=busy(b,n,async()=>{clearTimeout(timer);await running;for(const o of await call('pets'))await burn(o.id);await call('bye');const p=A.P;who=null;box.set('account',null);if(p.acct){delete p.acct;p.page=null;await store.save(p)}show(back())})}}}}
/** signing out on this device: the account's pet leaves it, the one that was only here comes back */
async function leave(){clearTimeout(timer);const p=A.P;await ask('/auth/v1/logout?scope=local').catch(()=>{});who=null;box.set('account',null);if(p.acct){const a=await store.aside();await store.save(a||null);await store.putAside(null);await store.saveGifts('me',[])}else if(p.only){delete p.only;await store.save(p)}await A.own('welcome')}
export const account={
 /** a = {PAGES,BACK,P,now,guest(),own(),fresh(),sync(),show,paper,go,quiet,esc,N} */
 join(a){A=a;if(!can)return;Object.assign(a.PAGES,pages(a));const home=()=>a.P.kept?'visit':'welcome';Object.assign(a.BACK,{where:home,find:home,mine:home,bye:'mine'})},
 /** where to go first, when there is something to say after signing in */
 get first(){const f=first;first='';return f},
 /** adds the ways in and out to the pages of app.js, once a page is there */
 dress(k,e){if(!A||!on()||A.guest())return;const $=q=>e.querySelector(q),add=(to,t,after,cls='')=>{const b=document.createElement('button');b.className='quiet '+cls;b.textContent=t;b.onclick=()=>A.show(to);after(b)};
  if(k=='welcome')add(who?'mine':'find',who?'น้องที่เก็บไว้':'มาหาน้องที่เก็บไว้',b=>{const w=$('.foot .what');w?w.before(b):$('.foot').append(b)});
  if(k=='message'){const b=$('#keep'),old=b.onclick;$('.note').textContent=who?'ดาวจะเก็บไว้กับบัญชีของคุณ':'เก็บไว้แค่ในเครื่องนี้ หรือเปิดได้ทุกเครื่องก็ได้';if(!who)b.onclick=async()=>{const p=A.P,was=[p.kept,p.at];p.kept=true;p.at='visit';if(await store.save(p))return A.show('where');[p.kept,p.at]=was;old.call(b)}}
  if(k=='visit')add(who?'mine':'where',who?'บัญชี':'เปิดในเครื่องอื่น',b=>$('.dock').append(b));
  if(k=='restart'&&ours(A.P)){const p=$('p'),b=$('#wipe'),old=b.onclick;p.textContent=`เรื่อง รูป และคำที่บอก${A.N()}ไว้จะหายไปจากบัญชีและจากทุกเครื่อง แล้วเอากลับมาไม่ได้${A.P.page?' ลิงก์อนุสรณ์ที่ส่งให้คนอื่นก็จะเปิดไม่ได้อีก':''}`;b.onclick=async()=>{b.disabled=true;clearTimeout(timer);await running;try{const a=A.P.acct;if(a){await burn(a.id);await call('drop',{id:a.id});delete A.P.acct;A.P.only=true;await store.save(A.P)}await old.call(b)}catch(x){console.warn('account',x.message);p.textContent='ยังลบไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้งนะ'}b.disabled=false}}
  if(news&&k!='keeping'){const t=document.createElement('p');t.className='toast';t.setAttribute('role','status');t.textContent=news;news='';document.body.append(t);setTimeout(()=>t.remove(),6200)}}};
