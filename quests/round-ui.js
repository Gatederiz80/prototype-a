import {mode} from '../common/ui.js?v=quests3';
import {beginRound} from '../common/reward.js?v=quests3';
import {beep,celebration} from '../common/sound.js?v=quests3';
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export const play=correct=>beep(correct).catch(()=>{});
export const winSound=kind=>celebration(kind).catch(()=>{});
// Common UI only. All rewards use the existing shared save module.
export function roundUI(ctx,subject,labels){
 const {root,players,home,el,button,reset}=ctx, id=players.current().meta.id,m=mode(players.current());
 const t=(a,b)=>m==='normal'?b:a;let handle=null,done=false;
 const heading=()=>{reset('kana-screen adventure-screen');root.append(el('h1',t(...labels)),el('p',`💰 ${players.current().growth.points.toLocaleString()} P`,'kana-balance'));};
 function start(level,count){handle?.cancel();handle=beginRound(localStorage,{playerId:id,subject,level,questionCount:count});done=false;}
 function cancel(){handle?.cancel();}
 function progress(n,count,combo,answered=false){const row=el('div',undefined,'kana-stats');row.append(el('span',`だい ${n+1}/${count} もん`),el('span',`🔥 ${combo} コンボ`));const bar=el('div',undefined,'kana-progress');bar.style.gridTemplateColumns=`repeat(${count},1fr)`;for(let i=0;i<count;i++)bar.append(el('span',undefined,i<n+(answered?1:0)?'filled':''));root.append(row,bar);}
 function card(icon,caption,answer,earned,cls='win'){const c=el('div',undefined,'kana-result '+cls);c.append(el('div',icon,'kana-medal'),el('h2',caption));if(answer!==undefined)c.append(el('div',String(answer),'adventure-answer'));if(earned!==undefined)c.append(el('p',earned,'kana-earned'));return c;}
 function finish({points,count,miss,best,retry,menu}){heading();if(!done){try{handle.complete({points,answeredCount:count,history:{score:points,miss,combo:best}});done=true;}catch(e){root.append(el('p','セーブできません：'+e.message),button('もういちど セーブ',()=>finish({points,count,miss,best,retry,menu})),button('もうやめる！',menu));return;}winSound('clear');heading();}root.append(card('✨ 🏆 ✨','クリア！',`${points} P / EXP +${points}`,`ミス ${miss} / コンボ ${best}`),button('もういちど',retry,'kana-primary'));const a=el('div',undefined,'kana-end-actions');a.append(button('レベルを えらぶ',menu),button('おかいもの',ctx.shop),button('ホーム',home));root.append(a);}
 function quit(menu,miss){root.append(el('p',`ミス ${miss} 回`,'kana-misses'),button('もうやめる！',menu,'kana-quiet'));}
 return {heading,start,cancel,progress,card,finish,quit,t};
}
