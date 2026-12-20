import {makePlan, planDetails, readPlan, setStep, steps, writePlan, PLAN_KEY} from './plan.mjs';
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);

export function mountOnboarding({before, discoveryForm, discoveryStatus, invalidate}){
 const section=document.createElement('section');
 section.id='start';
 section.innerHTML=`<h2>Start your business plan</h2>
 <p>Choose your budget, monthly gross sales target and available time. Start with a free-to-create digital product.</p>
 <form><label>Starting budget (USD)<input name="budget" inputmode="decimal" value="0" required></label>
 <label>Monthly gross sales goal (USD)<input name="goal" inputmode="decimal" required></label>
 <label>Hours available per week<input name="hours" type="number" min="1" max="80" step="1" required></label>
 <label>Topic<select name="topic"><option value="planning">Organization</option><option value="business">Small business</option><option value="learning">Learning</option><option value="creator">Content creation</option><option value="service">Service business</option></select></label>
 <button>Build my plan</button><button type="button" data-replace hidden>Replace saved roadmap</button><button type="button" data-continue disabled>Continue to demand validation</button></form>
 <p role="status" data-status></p><pre role="status" hidden></pre>
 <div data-roadmap hidden><h3>Your launch roadmap</h3><p data-progress></p><progress value="0" max="4" aria-label="Roadmap completion"></progress><ul></ul><p>Check steps only after doing the work. Completion does not mean the product is published or generating sales.</p></div>`;
 before.before(section);
 const form=section.querySelector('form'),build=form.querySelector('button'),replace=form.querySelector('[data-replace]'),cont=form.querySelector('[data-continue]'),output=section.querySelector('pre'),status=section.querySelector('[data-status]'),roadmap=section.querySelector('[data-roadmap]'),list=roadmap.querySelector('ul');
 let plan=null,snapshot=null,pending=null,locked=false,busy=false,dirty=false;
 function fill(p){
  for(const [name,value] of Object.entries({budget:(p.budget/100).toFixed(2),goal:(p.goal/100).toFixed(2),hours:p.hours,topic:p.topic}))form.elements.namedItem(name).value=value;
 }
 function controls(){
  for(const input of form.querySelectorAll('input,select'))input.disabled=locked||busy;
  build.disabled=locked||busy;replace.hidden=!pending;replace.disabled=locked||busy;
  cont.disabled=!plan||dirty||busy||locked;
  for(const checkbox of list.querySelectorAll('input'))checkbox.disabled=dirty||busy||locked;
 }
 function render(){
  if(!plan){controls();return;}
  const d=planDetails(plan);
  output.hidden=false;
  output.textContent=[d.name,'Suggested test price: '+usd(d.price),'Monthly gross target: '+usd(plan.goal)+' = '+d.sales.toLocaleString()+' sales at that price, before fees, refunds and taxes.','Planned upfront spend: $0; keep your '+usd(plan.budget)+' budget unspent.','Estimated preparation: '+d.weeks+' week(s), assuming 12 hours of work. Sales timing is unknown.','Marketing: share a useful sample in relevant communities where promotion is allowed; track listing visits and purchases; revise after feedback.','This is a starting hypothesis, not verified demand or an earnings forecast. Check selling-platform fees before launch.'].join('\n\n');
  roadmap.hidden=false;roadmap.querySelector('progress').value=d.completed;roadmap.querySelector('[data-progress]').textContent=d.completed+' of '+d.total+' steps completed';
  list.replaceChildren();
  for(const step of steps){
   const li=document.createElement('li'),label=document.createElement('label'),checkbox=document.createElement('input'),description=document.createElement('span');
   label.className='roadmap-task';checkbox.type='checkbox';checkbox.checked=plan.completed.includes(step.id);description.textContent=step.title+' ('+step.hours+' hours): '+step.detail;
   label.append(checkbox,description);li.append(label);list.append(li);
   checkbox.addEventListener('change',()=>save(setStep(plan,step.id,checkbox.checked),'Roadmap progress saved.',false));
  }
  controls();
 }
 async function save(next,message,updateForm=true){
  if(locked||busy)return;
  busy=true;controls();
  try{
   if(!navigator.locks?.request)throw Error('Safe plan saving requires a browser with Web Locks.');
   await navigator.locks.request(PLAN_KEY,()=>{snapshot=writePlan(localStorage,snapshot,next);plan=next;});
   if(updateForm){dirty=false;pending=null;fill(plan);}
   status.textContent=message;
  }catch(error){status.textContent=error.message||'Plan could not be saved.';}
  finally{busy=false;render();}
 }
 try{({snapshot,plan}=readPlan(localStorage));if(plan){fill(plan);status.textContent='Saved roadmap restored.';}}
 catch{locked=true;status.textContent='Saved roadmap could not be read. Changes disabled to protect existing data.';}
 render();
 form.addEventListener('input',()=>{dirty=true;pending=null;status.textContent='Build your plan to save these changes. Your previous roadmap is still saved.';controls();});
 form.addEventListener('submit',event=>{
  event.preventDefault();if(locked||busy)return;
  try{
   const f=Object.fromEntries(new FormData(form));const next=makePlan(f,plan);
   if(plan&&plan.topic!==next.topic&&plan.completed.length){pending=next;status.textContent='Changing product topics starts a fresh roadmap. Confirm replacement or choose your original topic.';controls();return;}
   save(next,'Business plan saved locally.');
  }catch(error){status.textContent=error.message;}
 });
 replace.onclick=()=>{if(pending)save(pending,'New roadmap saved.');};
 cont.onclick=()=>{
  if(!plan||dirty||busy||locked)return;
  const d=planDetails(plan),fields=discoveryForm.elements;
  const existing=['name','problem','evidence','price'].some(name=>fields.namedItem(name).value.trim());
  const same=fields.namedItem('name').value===d.name&&fields.namedItem('problem').value===d.problem;
  if(!existing){
   for(const [name,value] of Object.entries({name:d.name,problem:d.problem,price:(d.price/100).toFixed(2),evidence:'',competition:'unknown',startup:'0',unit:'0'}))fields.namedItem(name).value=value;
   invalidate();discoveryStatus.textContent='Add real demand evidence and check competition before evaluating.';
  }else if(!same){discoveryStatus.textContent='Existing discovery inputs kept. To use the new plan, update the product name, problem and price manually.';}
  discoveryForm.closest('section').scrollIntoView({block:'start'});fields.namedItem('evidence').focus();
 };
}
