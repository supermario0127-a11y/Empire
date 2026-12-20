import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeLedger,decodeLedger,restoreLedger,LEDGER_KEY,MAX_BACKUP_SIZE} from './ledger-backup.mjs';
const ledger=[{type:'revenue',cents:1500},{type:'expense',cents:250}];
function memory(value=null){return {getItem:key=>{assert.equal(key,LEDGER_KEY);return value;},setItem:(key,next)=>{assert.equal(key,LEDGER_KEY);value=next;}};}
test('ledger backups round-trip exact transaction amounts',()=>{
 assert.deepEqual(decodeLedger(encodeLedger(ledger)),ledger);
 assert.deepEqual(decodeLedger(encodeLedger([{...ledger[0],private:'not included'}])),[ledger[0]]);
 for(const bad of ['broken','{}',JSON.stringify({format:'empire-ledger',version:2,entries:[]}),JSON.stringify({format:'empire-ledger',version:1,entries:[{type:'expense',cents:-2}]}),'x'.repeat(MAX_BACKUP_SIZE+1)])assert.throws(()=>decodeLedger(bad));
});
test('restore works on a new browser or empty ledger and never overwrites existing, corrupt or stale records',()=>{
 for(const initial of [null,'[]']){const storage=memory(initial);const result=restoreLedger(storage,initial,encodeLedger(ledger));assert.deepEqual(result.entries,ledger);assert.equal(storage.getItem(LEDGER_KEY),JSON.stringify(ledger));}
 for(const initial of [JSON.stringify(ledger),'broken','null']){const storage=memory(initial);assert.throws(()=>restoreLedger(storage,initial,encodeLedger(ledger)));assert.equal(storage.getItem(LEDGER_KEY),initial);}
 const storage=memory('[]');assert.throws(()=>restoreLedger(storage,null,encodeLedger(ledger)),/another tab/);assert.equal(storage.getItem(LEDGER_KEY),'[]');
 assert.throws(()=>restoreLedger(storage,'[]',encodeLedger([])),/no transactions/);assert.equal(storage.getItem(LEDGER_KEY),'[]');
});
