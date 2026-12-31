// Everything the owner tells us stays in this browser (IndexedDB). Only a memorial page they open to visitors is also kept online, see online.js.
const open=()=>new Promise((y,n)=>{const r=indexedDB.open('songnong',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const run=async(m,f)=>{const d=await open();try{return await new Promise((y,n)=>{const t=d.transaction('kv',m),r=f(t.objectStore('kv'));t.oncomplete=()=>y(r.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
export const load=()=>run('readonly',s=>s.get('pet2')).catch(()=>null);
/** true when it is really on the disk */
export const save=v=>run('readwrite',s=>s.put(v,'pet2')).then(()=>true,()=>false);
/** flowers and candles left at one memorial, as this browser last saw them */
export const gifts=id=>run('readonly',s=>s.get('g:'+id)).then(l=>Array.isArray(l)?l:[],()=>[]);
export const saveGifts=(id,l)=>run('readwrite',s=>s.put(l,'g:'+id)).then(()=>true,()=>false);
/** a random number that stands for this browser, so that a visitor has one flower and one candle at each memorial */
export async function who(make){let v=await run('readonly',s=>s.get('who')).catch(()=>null);if(!v){v=make();await run('readwrite',s=>s.put(v,'who')).catch(()=>{})}return v}
export const wipe=()=>run('readwrite',s=>s.clear()).then(()=>true,()=>false);
/** a picture from the phone, made small enough to keep */
export async function shrink(file,max=1000){const b=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return c.toDataURL('image/jpeg',.86)}
/** a pet that is only on this device, laid aside while one kept with an account is open. See account.js */
export const aside=()=>run('readonly',s=>s.get('aside')).then(v=>v||null,()=>null);
export const putAside=v=>run('readwrite',s=>v?s.put(v,'aside'):s.delete('aside')).then(()=>true,()=>false);
