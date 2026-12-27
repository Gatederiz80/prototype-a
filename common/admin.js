export function openSystemInfo(root,select,makeImport){
 const doc=root.ownerDocument;
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const overlay=make('div','','system-overlay'), panel=make('section','','system-panel');
 panel.append(make('h2','System information'),make('p','Manabi Quest / Local browser edition'),make('p','Storage: local browser. Network: static resources.'));
 const admin=make('button','Administrator','system-info');panel.append(admin);overlay.append(panel);root.append(overlay);
 overlay.addEventListener('click',e=>{if(e.target!==admin)overlay.remove();});
 admin.addEventListener('click',()=>{
 root.replaceChildren();root.className='terminal';
 const output=make('pre','','terminal-lines');const lines=['SYSTEM / DISPLAY','FALSE   FALSE   0000','NULL    0101    FALSE','DISPLAY BUFFER / --','FALSE   NULL    0000','0x004F  NULL    0101'];for(let i=0;i<80;i++)output.append(make('div',(lines[i%lines.length]+"  FALSE  NULL  0101  ").repeat(8)));
 const footer=make('div','','terminal-footer');const config=make('button','Config','config-link');footer.append(make('span','NULL  01  '),config,make('span','  FALSE  --'));root.append(output,footer);
 config.addEventListener('click',()=>{root.replaceChildren();root.className='';root.append(make('h1','管理者設定'),make('p','設定機能は準備中です。'));const back=make('button','プレイヤー選択');back.addEventListener('click',select);if(makeImport)root.append(makeImport(),make('p','','status'));root.append(back);});
 });
}
