export function openSystemInfo(root,select,makeImport){
 const doc=root.ownerDocument;
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const overlay=make('div','','system-overlay'), panel=make('section','','system-panel');
 panel.append(make('h2','System information'),make('p','Manabi Quest / Local browser edition'),make('p','Storage: local browser. Network: static resources.'));
 const admin=make('button','Administrator','system-info');panel.append(admin);overlay.append(panel);root.append(overlay);
 overlay.addEventListener('click',e=>{if(e.target!==admin)overlay.remove();});
 admin.addEventListener('click',()=>{
 root.replaceChildren();root.className='terminal';
 const output=make('pre','SYSTEM / DISPLAY\n\nFALSE   FALSE   0000\nNULL    0101    FALSE\nDISPLAY BUFFER / --\nFALSE   NULL    0000\n');
 const config=make('button','Config','config-link');output.append(make('span','NULL  01  '),config,make('span','  FALSE  --\n\n> _'));root.append(output);
 config.addEventListener('click',()=>{root.replaceChildren();root.className='';root.append(make('h1','管理者設定'),make('p','設定機能は準備中です。'));const back=make('button','プレイヤー選択');back.addEventListener('click',select);if(makeImport)root.append(makeImport(),make('p','','status'));root.append(back);});
 });
}
