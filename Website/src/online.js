// Memorial pages that other people can open. Only a page the owner opens is sent here (Supabase, set up by supabase/setup.sql); all else stays in store.js.
const URL='https://ypnzorgvjallbmrxbeol.supabase.co',KEY='sb_publishable_dR9eCfDuaBnrPjl_uziVtQ_Puq79Wur';      // KEY = the project's publishable key, made to be public. Empty: nothing is online and links carry the page inside them
const at=/^(localhost|127\.)/.test(location.hostname)&&new URLSearchParams(location.search).get('db'),base=at?'http://localhost:'+(+at):URL,key=at?'local':KEY;      // ?db=8140 tries a database on this computer
export{base,key};
export const online=!!key&&!window.claude&&!/(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname);
async function call(f,a){const c=new AbortController,t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(`${base}/rest/v1/rpc/sn_${f}`,{method:'POST',headers:{apikey:key,'content-type':'application/json'},body:JSON.stringify(a),signal:c.signal});if(!r.ok)throw Error(`${f} ${r.status} ${(await r.text()).slice(0,200)}`);const s=await r.text();return s?JSON.parse(s):null}finally{clearTimeout(t)}}
/** text nobody can guess: 12 bytes for a link, 32 for a secret */
export const token=n=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/** pictures are shown as they come, so only real ones get through */
const picture=s=>typeof s=='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s)?s:'';
async function lighter(u){const i=new Image;i.src=u;await i.decode();const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);for(let q=.82;q>.3;q-=.15){const s=c.toDataURL('image/jpeg',q);if(s.length<590000)return s}throw Error('picture too big')}
/** the day of a memory travels in front of its words, between two marks nobody can see or type */
const dated=m=>(m.day?`\u2063${m.day}\u2063`:'')+(m.t||''),undated=s=>{const k=s.match(/^\u2063(\d{4}-\d\d-\d\d)\u2063/);return k?{day:k[1],t:s.slice(12)}:{day:'',t:s}};
export const mark=u=>u?u.length+u.slice(-24):'';
/** sends what changed since last time. page = {id,secret,card,photo,mem:[ids]} and remembers what is already there, so a send that failed is tried again next time */
export async function send(page,card,photo,mem){
 if(page.card!=card||page.photo!=mark(photo)){await call('put',{id:page.id,secret:page.secret,card,photo:page.photo==mark(photo)?null:photo?await lighter(photo):''});page.card=card;page.photo=mark(photo)}
 page.mem??=[];const show=mem.filter(m=>m.show).slice(0,100);
 for(const d of page.mem.filter(d=>!show.some(m=>m.d==d))){await call('forget',{pet:page.id,secret:page.secret,id:d});page.mem=page.mem.filter(x=>x!=d)}
 for(const m of show)if(!page.mem.includes(m.d)){await call('remember',{pet:page.id,secret:page.secret,id:m.d,words:dated(m),pic:m.pic?await lighter(m.pic):null});page.mem.push(m.d)}}
export const close=p=>call('close',{id:p.id,secret:p.secret}),erase=p=>call('erase',{id:p.id,secret:p.secret});
/** {card,photo,mem} or null when the page is closed or was never there. pictures = the memories' pictures, which come a little later */
export async function visit(id){const v=await call('visit',{id});if(!v)return null;const mem=(v.mem||[]).map(m=>({d:+m.d,...undated(String(m.t??'')),pic:'',show:true,has:!!m.pic}));
 return{card:String(v.card),photo:picture(v.photo),mem,pictures:Promise.all(mem.filter(m=>m.has).map(async m=>{m.pic=picture(await call('picture',{pet:id,id:m.d}).catch(()=>''))}))}}
export const offerings=async(pet,visitor)=>(await call('offerings',{pet,visitor})).map(o=>({kind:String(o.kind),mine:o.mine?1:0,d:+o.d}));
/** a pet has reached its star: counted once, by a random number and nothing else. Trial copies of the site do not count */
export const counts=online&&(!!at||/^(songnong|pet-planet-orcin)\.vercel\.app$/.test(location.hostname));
export const star=id=>call('star',{id}),stars=()=>call('stars',{});
export const leave=(pet,visitor,kind)=>call('leave',{pet,visitor,kind});
