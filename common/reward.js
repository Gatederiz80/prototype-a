import {read,save,IDS} from './save.js?v=quests3';
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
// One in-memory handle per round. Keep the same handle for retry; discard on navigation.
export function beginRound(storage,{playerId,subject,level,questionCount}){
 if(!IDS.includes(playerId)||!key(subject)||!key(level)||!nat(questionCount)||questionCount===0||!read(storage,playerId))throw Error('不正なラウンド');
 let status='open';
 return Object.freeze({
  cancel(){if(status==='open')status='cancelled';},
  complete({points,answeredCount,history}){
   if(status!=='open')throw Error('終了済みラウンド');
   if(!nat(points)||answeredCount!==questionCount)throw Error('未完了または不正な報酬');
   const s=read(storage,playerId);if(!s)throw Error('未登録');
   s.growth.points+=points;s.growth.exp+=points;
   if(playerId!=='visitor'){
    const totals=s.growth.completedProblems;
    if(!Object.hasOwn(totals,subject))totals[subject]={};
    const levels=totals[subject];levels[level]=(Object.hasOwn(levels,level)?levels[level]:0)+questionCount;
   }
   if(Array.isArray(s.recentHistory)&&history){const now=new Date();const cutoff=new Date(now);cutoff.setMonth(cutoff.getMonth()-1);s.recentHistory=s.recentHistory.filter(x=>Date.parse(x.date)>=cutoff.getTime());s.recentHistory.push({date:now.toISOString(),subject,level,score:points,miss:history.miss,combo:history.combo});}
   const result=save(storage,s);status='completed';return result;
  }
 });
}
export function isCertified(state,subject,level){return state.meta.id!=='visitor'&&key(subject)&&key(level)&&Object.hasOwn(state.completed,subject)&&Object.hasOwn(state.completed[subject],level)&&state.completed[subject][level]===true;}
