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
