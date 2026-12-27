// 試作B: 独立キー、検証後の単一書き込み。全領域消去禁止。
export const PREFIX='manabi-quest:prototype:player:';
export const IDS=['p001','p002','p003','visitor'];
const nat=x=>Number.isSafeInteger(x)&&x>=0;
export function validate(s){
 if(!s||typeof s!=='object'||!s.meta||![1,2].includes(s.meta.version)||!IDS.includes(s.meta.id)||typeof s.meta.savedAt!=='string'||!Number.isFinite(Date.parse(s.meta.savedAt))||!nat(s.growth?.points)||!nat(s.growth?.exp)|| (s.meta.id!=='visitor'&&!nat(s.growth?.completedProblems)))throw Error('不正なセーブ形式または非対応バージョン');
 const {id,savedAt}=s.meta;
 const textMode=s.preferences?.textMode ?? 'normal';
 if(id!=='visitor'&&!['normal','kana'].includes(textMode))throw Error('設定形式不正'); const {points,exp,completedProblems}=s.growth;
 return {meta:{version:1,id,savedAt},growth:{points,exp,...(id==='visitor'?{}:{completedProblems})},...(id==='visitor'?{}:{preferences:{textMode}})};
}
export function initial(id,points=1000){return validate({meta:{version:1,id,savedAt:new Date().toISOString()},growth:{points,exp:0,completedProblems:0}})}
export function read(storage,id){const raw=storage.getItem(PREFIX+id);if(raw===null)return null;const s=validate(JSON.parse(raw));if(s.meta.id!==id)throw Error('ID不一致');return s;}
export function write(storage,s){const v=validate(s);storage.setItem(PREFIX+v.meta.id,JSON.stringify(v));return v;}
export function save(storage,s){return write(storage,{...s,meta:{...s.meta,savedAt:new Date().toISOString()}})}
export function parseImport(raw){if(raw.length>65536)throw Error('試作Bのサイズ上限超過');const s=validate(JSON.parse(raw));if(s.meta.id==='visitor')throw Error('ビジターは取込不可');return s;}
export function importSave(storage,s,confirmed=false){const v=parseImport(JSON.stringify(s));if(read(storage,v.meta.id)&&!confirmed)throw Error('上書き確認が必要');return write(storage,v);}
export function exportSave(s){const v=validate(s);if(v.meta.id==='visitor')throw Error('ビジターは出力不可');return JSON.stringify(v,null,2);}
