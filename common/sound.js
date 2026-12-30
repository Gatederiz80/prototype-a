// 試作A: 音源ファイルを使わない音声処理
let context;
export async function beep(correct){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw new Error('Web Audio 非対応');
 context ||= new Audio();
 await context.resume();
 if(context.state!=='running')throw new Error('AudioContext が起動できません');
 const t=context.currentTime;
 (correct?[660,880]:[220,165]).forEach((hz,i)=>{const o=context.createOscillator(),g=context.createGain(),s=t+i*.13;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+.12);o.connect(g);g.connect(context.destination);o.start(s);o.stop(s+.13);});
}
export function speak(text,report){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)throw new Error('読み上げ非対応');
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;
 u.onstart=()=>report('読み上げ開始: '+text);u.onend=()=>report('読み上げ終了: '+text);u.onerror=e=>report('読み上げエラー: '+e.error);
 speechSynthesis.cancel();speechSynthesis.speak(u);
}
// Short original synthesized achievement cues, no audio assets.
export async function celebration(kind){
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio 非対応');context ||= new Audio();await context.resume();if(context.state!=='running')throw Error('AudioContext が起動できません');
 const notes=kind==='clear'?[523.25,659.25,783.99,1046.5]:[1046.5,1046.5];const t=context.currentTime;
 notes.forEach((hz,i)=>{const o=context.createOscillator(),g=context.createGain(),s=t+i*(kind==='clear'?.105:.15),d=kind==='clear'?(i===notes.length-1?.24:.13):(i===0?.10:.25);o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.10,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(context.destination);o.start(s);o.stop(s+d+.01);});
}
