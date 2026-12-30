// Which of the coats in coats.js the pet wears, and the owner's own colours on it. The painting itself is done in coats.js.
// A pet is saved as an id and a list of colours: [underneath, first mark, second mark...], in the order of the coat
import{Color}from'three';import{COATS}from'./coats.js';
const FIRST='ginger_white',isHex=h=>/^#[0-9a-f]{6}$/i.test(h),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const kind=id=>COATS.find(c=>c.id==id)||COATS.find(c=>c.id==FIRST);
export const known=id=>COATS.some(c=>c.id==id);
export const tintOf=c=>[c.base,...c.on.map(o=>o[1])];
export const plain=id=>tintOf(kind(id));
/** the coat to paint. Colours that do not belong to it are ignored */
export function coatOf(id,tint){const c=kind(id);return c.id!=id||tint?.length!=c.on.length+1||!tint.every(isHex)?c:{...c,base:tint[0],on:c.on.map((o,i)=>[o[0],tint[i+1],...o.slice(2)])}}
/** pets saved before there were patterns had two colours: chest and legs, then head, back and tail */
export function mend(p){if(p&&!known(p.coat)&&isHex(p.base)&&isHex(p.patch)){p.coat=FIRST;p.tint=[p.base,p.patch]}if(p){delete p.base;delete p.patch;delete p.picks;if(p.word&&p.word!='RIP')p.word='ไปวิ่งเล่นบนดาวแล้ว'}return p}
// what an owner can recolour. Marks that share a colour change together
const PART={light:'แก้มและอก',rosfill:'ในดอก',tortie:'กระ',cal_o:'แต้มอ่อน',cal_k:'แต้มเข้ม',points:'หน้า หู ขา หาง',van:'หัวและหาง',tux:'หน้า อก เท้า',mitts:'ถุงเท้า',locket:'แต้มที่อก'};
export function parts(id){const c=kind(id),by=new Map;c.on.forEach((o,i)=>by.set(o[1],[...by.get(o[1])||[],i+1]));
 return[{name:c.on.length?'ขนหลัก':'สีขน',at:[0]},...[...by.values()].map(at=>{const on=at.map(i=>c.on[i-1]),[k,,,only,not]=on[0];return{at,name:on.length>1&&k=='cal_o'?'แต้ม':only?(only=='cal_k'?'ลายบนแต้มเข้ม':'ลายบนแต้มอ่อน'):k=='patch'?(not?'หน้า อก ขา':'หัว หลัง หาง'):PART[k]||'ลาย'}})]}
export function collarOf(cat){const strap=[];cat.scene.traverse(o=>{if(o.isMesh&&/^Cat1_Collar(Strap|Stitch)$/.test(o.material.name))strap.push(o.material)});
 return c=>{cat.collar(!!c);if(c)for(const m of strap)m.name=='Cat1_CollarStrap'?m.color.set(c):m.color.set(c).lerp(new Color('#fff'),.45)}}
/** the name of a colour in Thai, as an owner would say it */
export function nameOf(h){const[r,g,b]=hex(h).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;if(mx<.27)return'ดำ';if(s<.13)return mx>.8?'ขาว':'เทา';if(mx>.85&&s<.3)return'ครีม';if(mx<.58)return'น้ำตาล';return s>.42?'ส้ม':'น้ำตาลอ่อน'}
