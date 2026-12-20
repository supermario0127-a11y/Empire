import test from 'node:test';
import assert from 'node:assert/strict';
import {makePlan,planDetails,readPlan,writePlan,setStep,validatePlan,PLAN_KEY} from './plan.mjs';
import {evaluateOpportunity} from './opportunities.mjs';
import {createProduct,starterContent,editContent,transition,exportFile} from './products.mjs';
import {runWork} from './workforce.mjs';
import {totals,diagnose} from './core.mjs';
const base={budget:'50',goal:'1000',hours:'10',topic:'business'};
const memory=()=>{const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};};

test('budget, goal and time yield explicit sales requirement, not earnings prediction',()=>{
 const p=makePlan(base);assert.deepEqual(planDetails(p),{name:'Small business launch checklist',problem:'Difficulty organizing launch tasks',price:1500,sales:67,weeks:2,completed:0,total:4});assert.equal(p.budget,5000);
 for(const invalid of [{goal:'0'},{budget:'-5'},{hours:'0'},{hours:'1.5'},{topic:'toString'}])assert.throws(()=>makePlan({...base,...invalid}));
});
test('completion saves and reloads, with stale and corrupted snapshots protected',()=>{
 const storage=memory(),init=readPlan(storage);assert.equal(init.plan,null);
 const p=setStep(makePlan(base),'research',true);const snapshot=writePlan(storage,init.snapshot,p);
 assert.deepEqual(readPlan(storage),{snapshot,plan:p});assert.equal(planDetails(p).completed,1);
 assert.throws(()=>writePlan(storage,null,p),/another tab/);assert.equal(storage.getItem(PLAN_KEY),snapshot);
 const revised=makePlan({...base,goal:'2000'},p);assert.deepEqual(revised.completed,['research']);
 assert.deepEqual(makePlan({...base,topic:'creator'},p).completed,[]);
 assert.deepEqual(setStep(p,'research',false).completed,[]);assert.throws(()=>setStep(p,'unknown',true));
 assert.throws(()=>validatePlan({...p,completed:['research','research']}));
 storage.setItem(PLAN_KEY,'broken');assert.throws(()=>readPlan(storage));assert.equal(storage.getItem(PLAN_KEY),'broken');
});
test('complete synthetic zero-upfront-cost workflow: plan to product, approval, export and actual recorded financials',async()=>{
 let plan=makePlan(base);const d=planDetails(plan);
 const evidence=['Synthetic interview A','Synthetic interview B'];
 const assessment=evaluateOpportunity({evidence,startupCents:0,unitCostCents:0,priceCents:d.price,competition:'medium'});
 assert.equal(assessment.eligible,true);plan=setStep(plan,'research',true);
 const product=createProduct(d.name,d.problem,evidence.join('\n'),d.price);
 const notes=await runWork(product);assert.equal(notes.source,'Offline template');
 const starter=starterContent(product);const saved=editContent({...product,assessment,notes},starter.deliverable,starter.listing);
 plan=setStep(setStep(plan,'product',true),'listing',true);
 const reviewed=transition(saved,'submit');assert.throws(()=>exportFile(reviewed,'deliverable'));
 const approved=transition(reviewed,'approve');assert.equal(exportFile(approved,'deliverable').text,starter.deliverable);
 assert.equal(exportFile(approved,'listing').text,starter.listing);plan=setStep(plan,'review',true);
 const storage=memory();writePlan(storage,null,plan);assert.equal(planDetails(readPlan(storage).plan).completed,4);
 const ledger=[{type:'revenue',cents:1500},{type:'expense',cents:200}];
 assert.equal(totals(ledger).profit,1300);assert.match(diagnose(ledger),/covers recorded expenses/);
});
