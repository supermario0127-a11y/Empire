import {totals} from './core.mjs';
export const LEDGER_KEY='empire.ledger.v1';
export const MAX_BACKUP_SIZE=2_000_000;
function normalize(entries){
 if(!Array.isArray(entries))throw Error('Invalid ledger entries.');
 totals(entries);
 return entries.map(({type,cents})=>({type,cents}));
}
export function encodeLedger(entries){
 const text=JSON.stringify({format:'empire-ledger',version:1,entries:normalize(entries)},null,2);
 if(text.length>MAX_BACKUP_SIZE)throw Error('Ledger exceeds the backup size limit.');
 return text;
}
export function decodeLedger(text){
 if(typeof text!=='string'||text.length>MAX_BACKUP_SIZE)throw Error('Backup is too large.');
 let backup;try{backup=JSON.parse(text);}catch{throw Error('Backup is not valid JSON.');}
 if(!backup||backup.format!=='empire-ledger'||backup.version!==1)throw Error('Unsupported EMPIRE ledger backup.');
 return normalize(backup.entries);
}
// Call while holding the ledger Web Lock. Never replace nonempty or unexpected data.
export function restoreLedger(storage,expectedSnapshot,text){
 const entries=decodeLedger(text);
 if(!entries.length)throw Error('Backup contains no transactions.');
 const current=storage.getItem(LEDGER_KEY);
 if(current!==expectedSnapshot)throw Error('Ledger changed in another tab. Reload before restoring.');
 if(current!==null&&normalize(JSON.parse(current)).length)throw Error('Restore requires an empty ledger. Existing transactions were not changed.');
 const snapshot=JSON.stringify(entries);
 storage.setItem(LEDGER_KEY,snapshot);
 return {entries,snapshot};
}
