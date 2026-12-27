export function mountExtra(doc,data){
 if(typeof data.question!=='string'||!Array.isArray(data.choices)||data.choices.length!==2||new Set(data.choices).size!==2||!data.choices.includes(data.answer))throw Error('教材形式不正');
 doc.getElementById('extraQuestion').textContent=data.question;
 for(const choice of data.choices){const b=doc.createElement('button');b.textContent=choice;b.onclick=()=>{doc.getElementById('extraResult').textContent=choice===data.answer?'正解！':'もう一度！';};doc.getElementById('extraChoices').append(b);}
}
