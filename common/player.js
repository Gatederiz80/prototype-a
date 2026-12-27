// 試作B: 報酬はラウンド単位。成功した保存後だけ確定。
import {save,read,initial,IDS} from './save.js';
export function createPlayers(storage,points){let active='visitor',round=0,claimed=false;
 if(!read(storage,active))save(storage,initial(active,points));
 return {list:()=>IDS.filter(id=>read(storage,id)),select(id){if(!read(storage,id))throw Error('未登録');active=id;round++;claimed=false;return this.current();},current:()=>read(storage,active),newRound(){round++;claimed=false;return round;},reward(token){if(token!==round||claimed)throw Error('付与済みまたは無効なラウンド');const s=read(storage,active);s.growth.points+=100;s.growth.exp+=100;if(active!=='visitor')s.growth.completedProblems+=10;const v=save(storage,s);claimed=true;return v;},purchase(){const s=read(storage,active);if(s.growth.points<50)throw Error('残高不足');s.growth.points-=50;return save(storage,s);},manual(){return save(storage,read(storage,active));}};
}
