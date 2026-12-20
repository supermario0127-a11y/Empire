import {cents} from './core.mjs';

const catalog=Object.freeze({
 planning:['Weekly planning worksheet','Difficulty organizing weekly tasks',900],
 business:['Small business launch checklist','Difficulty organizing launch tasks',1500],
 learning:['Study planning worksheet','Difficulty organizing study sessions',900],
 creator:['Content calendar worksheet','Difficulty planning consistent content',1200],
 service:['Client intake checklist','Difficulty organizing new service inquiries',1500]
});
export const steps=Object.freeze([
 {id:'research',hours:3,title:'Check demand',detail:'Find two independent examples of the customer problem and compare real alternatives.'},
 {id:'product',hours:5,title:'Create and test the product',detail:'Run the workforce templates, personalize the worksheet and test it on a realistic example.'},
 {id:'listing',hours:2,title:'Prepare the listing and sample',detail:'Describe the actual file and price; check platform fees and promotion rules.'},
 {id:'review',hours:2,title:'Review and prepare launch',detail:'Approve the saved deliverable internally, download it and decide separately whether to publish.'}
]);
export const PLAN_KEY='empire.plan.v1';
const validCents=n=>Number.isSafeInteger(n)&&n>=0&&n<=99999999999;

export function validatePlan(value){
 if(!value||value.version!==1||!validCents(value.budget)||!validCents(value.goal)||!value.goal||!Number.isInteger(value.hours)||value.hours<1||value.hours>80||!Object.hasOwn(catalog,value.topic)) throw Error('Invalid saved plan.');
 if(!Array.isArray(value.completed)||value.completed.some(id=>!steps.some(step=>step.id===id))||new Set(value.completed).size!==value.completed.length)throw Error('Invalid saved roadmap progress.');
 return {version:1,budget:value.budget,goal:value.goal,hours:value.hours,topic:value.topic,completed:[...value.completed]};
}
export function makePlan({budget,goal,hours,topic},previous=null){
 const next={version:1,budget:cents(budget),goal:cents(goal),hours:Number(hours),topic,completed:[]};
 if(previous){const prior=validatePlan(previous);if(prior.topic===topic)next.completed=prior.completed;}
 return validatePlan(next);
}
export function planDetails(value){
 const p=validatePlan(value),[name,problem,price]=catalog[p.topic];
 return {name,problem,price,sales:Math.ceil(p.goal/price),weeks:Math.ceil(steps.reduce((sum,step)=>sum+step.hours,0)/p.hours),completed:p.completed.length,total:steps.length};
}
export function setStep(value,id,checked){
 const p=validatePlan(value);
 if(!steps.some(step=>step.id===id)||typeof checked!=='boolean')throw Error('Invalid roadmap action.');
 p.completed=p.completed.filter(step=>step!==id);
 if(checked)p.completed.push(id);
 return p;
}
export function readPlan(storage){
 const snapshot=storage.getItem(PLAN_KEY);
 return {snapshot,plan:snapshot===null?null:validatePlan(JSON.parse(snapshot))};
}
// The caller uses a Web Lock to serialize writes across tabs. A stale view must reload.
export function writePlan(storage,snapshot,plan){
 if(storage.getItem(PLAN_KEY)!==snapshot)throw Error('Plan changed in another tab. Reload before saving.');
 const serialized=JSON.stringify(validatePlan(plan));
 storage.setItem(PLAN_KEY,serialized);
 return serialized;
}
