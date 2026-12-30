import {IDS,initial,read,save} from './save.js?v=quests3';
export function createPlayers(storage){let active='visitor';if(!read(storage,active))save(storage,initial(active));return {list:()=>IDS.filter(id=>read(storage,id)!==null),select(id){const s=read(storage,id);if(!s)throw Error('未登録');active=id;return s;},current:()=>read(storage,active),manual:()=>save(storage,read(storage,active))};}
