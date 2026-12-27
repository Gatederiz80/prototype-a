// Production foundation draft. Existing prototype keys are not modified by this module.
export const PREFIX='manabi-quest:player:';
export const IDS=['p001','p002','p003','visitor'];
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fail=()=>{throw Error('不正なセーブ形式または非対応バージョン')};
const map=(x,test)=>obj(x)&&Object.entries(x).every(([k,v])=>/^[a-zA-Z0-9_-]+$/.test(k)&&!['__proto__','constructor','prototype'].includes(k)&&test(v));
export function validate(s){
 if(!obj(s)||!obj(s.meta)||s.meta.version!==1||!IDS.includes(s.meta.id)||typeof s.meta.savedAt!=='string'||!Number.isFinite(Date.parse(s.meta.savedAt))||!obj(s.growth)||!nat(s.growth.points)||!nat(s.growth.exp)||!obj(s.inventory)||!map(s.inventory.counts,nat)||!obj(s.inventory.equip))fail();
 const visitor=s.meta.id==='visitor';
 if(visitor){if(['completed','preferences','questSettings','recentHistory'].some(k=>Object.hasOwn(s,k))||Object.hasOwn(s.growth,'completedProblems'))fail();}
 else {if(!map(s.growth.completedProblems,v=>map(v,nat))||!map(s.completed,v=>map(v,x=>x===true))||!obj(s.preferences)||!['kana','grade2','normal'].includes(s.preferences.textMode)||!obj(s.questSettings))fail();
 if(s.meta.id==='p003'){if(s.preferences.textMode!=='normal'||Object.hasOwn(s,'recentHistory'))fail();}else if(!Array.isArray(s.recentHistory))fail();}
 return JSON.parse(JSON.stringify(s)); // Preserve unknown fields; never execute imported values.
}
export function initial(id){return validate({meta:{version:1,id,savedAt:new Date().toISOString()},growth:{points:1000,exp:0,...(id==='visitor'?{}:{completedProblems:{}})},inventory:{counts:{},equip:{}},...(id==='visitor'?{}:{completed:{},preferences:{textMode:id==='p003'?'normal':'kana'},questSettings:{},...(id==='p003'?{}:{recentHistory:[]})})});}
export function read(storage,id){if(!IDS.includes(id))fail();const raw=storage.getItem(PREFIX+id);if(raw===null)return null;const s=validate(JSON.parse(raw));if(s.meta.id!==id)fail();return s;}
export function write(storage,s){const v=validate(s);storage.setItem(PREFIX+v.meta.id,JSON.stringify(v));return v;}
export function save(storage,s){return write(storage,{...s,meta:{...s.meta,savedAt:new Date().toISOString()}});}
export function parseImport(raw){if(typeof raw!=='string'||raw.length>1000000)fail();const s=validate(JSON.parse(raw));if(s.meta.id==='visitor')fail();return s;}
export function importSave(storage,s,{confirmed=false,targetId=s?.meta?.id}={}){const v=parseImport(JSON.stringify(s));if(v.meta.id!==targetId)fail();if(read(storage,targetId)&&!confirmed)throw Error('上書き確認が必要');return write(storage,v);}
export function exportSave(s){const v=validate(s);if(v.meta.id==='visitor')fail();return JSON.stringify(v,null,2);}
