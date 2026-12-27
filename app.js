// 試作A: JSON取得・正誤判定・音声呼び出し
import {beep,speak} from './common/sound.js';
const $=id=>document.getElementById(id);
const report=s=>$('audio').textContent=s;
async function play(correct){try{await beep(correct);report('電子音再生処理成功（聞こえ方は実機確認）');}catch(e){report('電子音エラー: '+e.message);}}
$('good').onclick=()=>play(true);$('bad').onclick=()=>play(false);
function viewport(){$('viewport').textContent=`画面幅 ${innerWidth}px / 高さ ${innerHeight}px`;}
window.addEventListener('resize',viewport);viewport();
$('status').textContent='JavaScript 起動済み / JSON 取得中';
try{
 const response=await fetch('./masters/test.json');if(!response.ok)throw new Error('HTTP '+response.status);
 const data=await response.json();if(typeof data.question!=='string'||!Array.isArray(data.choices)||data.choices.length!==4||new Set(data.choices).size!==4||!data.choices.includes(data.answer)||typeof data.word!=='string'||typeof data.sentence!=='string')throw new Error('教材形式不正');
 $('question').textContent=data.question;
 for(const n of data.choices){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{$('answer').textContent=n===data.answer?'正解！':'もう一度！';play(n===data.answer);};$('choices').append(b);}
 for(const [id,key] of [['word','word'],['sentence','sentence']])$(id).onclick=()=>{try{report('読み上げ要求: '+data[key]);speak(data[key],report);}catch(e){report('読み上げエラー: '+e.message);}};
 $('status').textContent='JavaScript / JSON 読み込み成功';
}catch(e){$('status').textContent='教材読み込みエラー: '+e.message;$('question').textContent='教材を取得できません';$('word').disabled=true;$('sentence').disabled=true;}

// 試作B: 保存検証UI。試作Aの教材・音声は上記のまま。
import {initial,read,save,parseImport,importSave,exportSave} from './common/save.js';
import {createPlayers} from './common/player.js';
const ids=['p001','p002','p003'];
const names={p001:'ゆうしゃ①',p002:'ゆうしゃ②',p003:'ゆうしゃ③',visitor:'ビジター'};
const status=s=>$('saveStatus').textContent=s;
const controls=['register','newRound','reward','purchase','manual','export','import','fail','toggleMode'];
try{
 const res=await fetch('./masters/settings.json');if(!res.ok)throw Error('設定 HTTP '+res.status);const cfg=await res.json();if(cfg.version!==1||cfg.initialPoints!==1000)throw Error('設定形式不正');
 const storage=localStorage, players=createPlayers(storage,cfg.initialPoints);let token=players.newRound();
 function render(){const s=players.current();$('players').replaceChildren();for(const id of players.list()){const b=document.createElement('button');b.textContent=names[id];b.setAttribute('aria-pressed',String(id===s.meta.id));b.onclick=()=>run(()=>{players.select(id);token=players.newRound();return '切替完了';});$('players').append(b);} $('balance').textContent=`${names[s.meta.id]} / ${s.growth.points} P / EXP ${s.growth.exp}`+(s.meta.id==='visitor'?'':` / 累計 ${s.growth.completedProblems} 問`);$('mode').textContent=s.meta.id==='visitor'?'文字設定：ひらがな固定':`文字設定：${s.preferences.textMode}`;$('toggleMode').disabled=s.meta.id==='visitor';$('export').disabled=s.meta.id==='visitor';$('register').disabled=ids.every(id=>players.list().includes(id));}
 function run(fn){try{status(fn());render();}catch(e){status('エラー: '+e.message);}}
 $('toggleMode').onclick=()=>run(()=>{const s=players.current();if(s.meta.id==='visitor')throw Error('変更不可');s.preferences.textMode=s.preferences.textMode==='normal'?'kana':'normal';save(storage,s);return '文字設定保存成功';});
 $('register').onclick=()=>run(()=>{for(const id of ids)if(!read(storage,id))save(storage,initial(id,cfg.initialPoints));return '架空プレイヤー登録完了';});
 $('newRound').onclick=()=>run(()=>{token=players.newRound();return '新しいラウンド開始';});
 $('reward').onclick=()=>run(()=>{players.reward(token);return '報酬保存成功';});
 $('purchase').onclick=()=>run(()=>{players.purchase();return '購入保存成功';});
 $('manual').onclick=()=>run(()=>{players.manual();return '手動保存成功';});
 $('export').onclick=()=>run(()=>{const s=players.current(),url=URL.createObjectURL(new Blob([exportSave(s)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`manabi-test-${s.meta.id}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return 'JSON出力要求済み（保存先を確認）';});
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async()=>{try{const f=$('file').files[0];if(!f)return;if(f.size>65536)throw Error('サイズ上限超過');const s=parseImport(await f.text()),old=read(storage,s.meta.id);const older=old&&Date.parse(s.meta.savedAt)<Date.parse(old.meta.savedAt);if(!confirm(`${names[s.meta.id]} (${s.meta.id})\n取込: ${s.growth.points} P / ${s.meta.savedAt}\n${old?`現在: ${old.growth.points} P / ${old.meta.savedAt}`:'新規登録'}${older?'\n古いデータです':''}\n${old?'上書き':'登録'}しますか？`)){status('取込中止');return;}importSave(storage,s,true);players.select(s.meta.id);token=players.newRound();render();status('取込成功');}catch(e){status('取込エラー: '+e.message);}finally{$('file').value='';}};
 $('fail').onclick=()=>run(()=>{const mock={setItem(){throw Error('模擬保存失敗（実データ変更なし）');}};save(mock,players.current());return '保存成功';});
 render();status('設定読込・保存データ復元成功');
}catch(e){for(const id of controls)$(id).disabled=true;status('初期化エラー: '+e.message);}

import {mountExtra} from "./quests/extra.js";
try {const r=await fetch("./masters/extra.json");if(!r.ok)throw Error("HTTP "+r.status);mountExtra(document,await r.json());}catch(e){$("extraResult").textContent="追加教材エラー: "+e.message;}
