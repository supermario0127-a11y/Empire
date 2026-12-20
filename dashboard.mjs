import {mountWorkforce} from "./work-panel.mjs";
import {mountEditor} from "./editor.mjs";
import {cents,totals,diagnose,workflow} from "./core.mjs";
import {LEDGER_KEY as key, encodeLedger, restoreLedger, MAX_BACKUP_SIZE} from "./ledger-backup.mjs";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
let entries=[], locked=false, ledgerSnapshot, ledgerBusy=false;
let syncBackupControls=()=>{};
try {const raw=ledgerSnapshot=localStorage.getItem(key); if(raw!==null){const data=JSON.parse(raw);if(!Array.isArray(data))throw Error("Invalid ledger");totals(data);entries=data;}}catch{locked=true;$("status").textContent="Saved ledger could not be read. Recording is disabled to protect existing data.";}
function render(){
 const t=totals(entries);
 $("metrics").replaceChildren();
 for(const [label,value] of [["Revenue",money(t.revenue)],["Expenses",money(t.expense)],["Profit",money(t.profit)],["Margin",t.margin===null?"—":t.margin.toFixed(1)+"%"]]){
 const box=document.createElement("div");box.className="metric";box.textContent=label;const strong=document.createElement("strong");strong.textContent=value;box.append(strong);$("metrics").append(box);}
 $("diagnosis").textContent=locked?"Ledger unavailable. No reliable diagnosis.":diagnose(entries);
 $("entries").replaceChildren();
 for(const e of [...entries].reverse()){const li=document.createElement("li");li.textContent=e.type+" · "+money(e.cents);$("entries").append(li);}
 syncBackupControls();
}
for(const step of workflow){const li=document.createElement("li");li.textContent=step;$("workflow").append(li);}
$("ledger").querySelector("button").disabled=locked;
$("ledger").addEventListener("submit",async event=>{
 event.preventDefault();if(locked)return;
 const formElement=event.currentTarget, button=formElement.querySelector("button");
 if(button.disabled||ledgerBusy)return;
 ledgerBusy=true;button.disabled=true;syncBackupControls();
 try{
  const form=new FormData(formElement);const entry={type:form.get("type"),cents:cents(form.get("amount"))};
  if(!entry.cents)throw Error("Enter an amount greater than zero.");
  if(!navigator.locks?.request)throw Error("Safe recording requires a browser with Web Locks. Your amount has not been saved.");
  await navigator.locks.request(key,()=>{
   if(localStorage.getItem(key)!==ledgerSnapshot)throw Error("Ledger changed in another tab. Reload before recording; your amount has not been saved.");
   const next=[...entries,entry];totals(next);
   const serialized=JSON.stringify(next);localStorage.setItem(key,serialized);ledgerSnapshot=serialized;entries=next;
  });
  render();formElement.reset();$("status").textContent="Transaction recorded locally.";
 }catch(e){$("status").textContent=e.message||"Unable to save transaction.";}
 finally{ledgerBusy=false;button.disabled=locked;syncBackupControls();}
});
render();

// Local backup is explicit and portable; it is not cloud sync or accounting software.
const backup=document.createElement("details");backup.className="guide";
backup.innerHTML='<summary>Ledger backup &amp; recovery</summary><p>Download an offline copy of recorded transactions. You can restore it into an empty ledger on another device. Existing transactions will not be replaced. Keep the file private.</p><button type="button">Download ledger backup</button><form><label>Select EMPIRE ledger backup<input type="file" accept=".json,application/json" required></label><button>Restore backup into empty ledger</button></form><p role="status"></p>';
$("transactions").append(backup);
const [downloadBackup,restoreBackup]=backup.querySelectorAll("button"),backupForm=backup.querySelector("form"),backupFile=backup.querySelector("input"),backupStatus=backup.querySelector('[role="status"]');
syncBackupControls=()=>{downloadBackup.disabled=locked||ledgerBusy||!entries.length;backupFile.disabled=restoreBackup.disabled=locked||ledgerBusy||entries.length>0;};
syncBackupControls();
downloadBackup.onclick=()=>{
 try{
  if(locked||ledgerBusy||!entries.length)return;
  if(localStorage.getItem(key)!==ledgerSnapshot)throw Error("Ledger changed in another tab. Reload before downloading.");
  const url=URL.createObjectURL(new Blob([encodeLedger(entries)],{type:"application/json"})),link=document.createElement("a");
  link.href=url;link.download="empire-ledger-"+new Date().toISOString().slice(0,10)+".json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  backupStatus.textContent="Ledger backup prepared. Keep the downloaded file private.";
 }catch(error){backupStatus.textContent=error.message;}
};
backupForm.onsubmit=async event=>{
 event.preventDefault();if(locked||ledgerBusy||entries.length)return;
 const file=backupFile.files[0];if(!file)return;
 const recordButton=$("ledger").querySelector("button");ledgerBusy=true;recordButton.disabled=true;syncBackupControls();
 try{
  if(file.size>MAX_BACKUP_SIZE)throw Error("Backup is too large.");
  if(!navigator.locks?.request)throw Error("Safe restoration requires a browser with Web Locks.");
  const text=await file.text();
  await navigator.locks.request(key,()=>{const restored=restoreLedger(localStorage,ledgerSnapshot,text);entries=restored.entries;ledgerSnapshot=restored.snapshot;});
  render();backupForm.reset();backupStatus.textContent="Ledger backup restored locally.";
 }catch(error){backupStatus.textContent=error.message||"Unable to restore backup.";}
 finally{ledgerBusy=false;recordButton.disabled=locked;syncBackupControls();}
};

import {createProduct,transition} from "./products.mjs";
const productKey="empire.products.v1";
let products=[], productLocked=false, snapshot;
const productStatus=message=>{$("product-status").textContent=message;};
try{
 const raw=snapshot=localStorage.getItem(productKey);
 if(raw!==null){
  const saved=JSON.parse(raw);
  if(!Array.isArray(saved))throw Error("Invalid products");
  for(const p of saved){
   for(const field of ["name","problem","evidence","listing","deliverable"]){
    if(field in p && typeof p[field]!=="string")throw Error("Invalid product field");
   }
   if(p.notes && (typeof p.notes.source!=="string" || typeof p.notes.text!=="string"))throw Error("Invalid notes");
   createProduct(p.name,p.problem,p.evidence,p.priceCents);if(!["draft","review","approved"].includes(p.status))throw Error("Invalid status");}
  products=saved;
 }
}catch{productLocked=true;productStatus("Saved products unavailable. Changes disabled to protect data.");}
function persist(next){
 if(productLocked) throw Error("Product storage unavailable.");
 if(localStorage.getItem(productKey)!==snapshot) throw Error("Products changed in another tab. Copy your edits and reload.");
 const serialized=JSON.stringify(next);
 localStorage.setItem(productKey,serialized);
 snapshot=serialized;
 products=next;
}
// Keep the editor and workforce panel bound to the same object after a successful write.
function updateCard(index, changes){
 const current=products[index];
 const updated={...current,...changes};
 persist(products.map((item,j)=>j===index?updated:item));
 Object.assign(current,updated);
 products[index]=current;
}
function saveProducts(next){
 if(document.querySelector('[data-dirty="true"]')) throw Error("Save open content edits first.");
 persist(next);
 renderProducts();
}
function renderProducts(){
 $("review-list").replaceChildren();$("product-list").replaceChildren();
 products.forEach((p,i)=>{
  const li=document.createElement("li");
  const title=document.createElement("strong");title.textContent=p.name+" · "+money(p.priceCents)+" · "+p.status;li.append(title);
  const details=document.createElement("p");details.textContent="Problem: "+p.problem+" | Evidence: "+p.evidence;li.append(details);
  if(p.assessment){const a=p.assessment;const summary=document.createElement("p");summary.textContent="Saved assessment (manual, not verified): "+a.score+"/100 · "+a.sources+" distinct evidence entries · "+money(a.contribution)+" contribution per sale · "+(a.breakEvenUnits??"Unavailable")+" break-even units.";li.append(summary);}
  mountWorkforce(li,p,notes=>{
   updateCard(i,{notes});
  });
  const editor=mountEditor(li,p,updated=>{
   updateCard(i,updated);
   editor.querySelector('[role="status"]').textContent="Content saved locally.";
   productStatus("Content saved locally.");
  });
  const actions=p.status==="draft"?[["submit","Submit for review"]]:p.status==="review"?[["approve","Approve internally"],["reject","Return to draft"]]:[["revise","Reopen draft"]];
  for(const [action,label] of actions){
   const button=document.createElement("button");button.type="button";button.textContent=label;button.disabled=productLocked;
   button.addEventListener("click",()=>{if(productLocked)return;try{saveProducts(products.map((item,j)=>j===i?transition(item,action):item));productStatus("Product updated locally. Nothing published.");}catch(e){productStatus(e.message);}});
   li.append(button,document.createTextNode(" "));
  }
  $(p.status==="review"?"review-list":"product-list").append(li);
 });
}
$("product-form").querySelector("button").disabled=productLocked;
$("product-form").addEventListener("submit",event=>{
 event.preventDefault();if(productLocked)return;
 try{const f=new FormData(event.currentTarget);const p=createProduct(f.get("name"),f.get("problem"),f.get("evidence"),cents(f.get("price")));saveProducts([...products,p]);event.currentTarget.reset();productStatus("Draft saved locally.");}catch(e){productStatus(e.message);}
});
renderProducts();

import {evaluateOpportunity} from "./opportunities.mjs";
// Keep assessment and draft creation separate; no external actions.
const discovery=document.createElement("section");
discovery.id="discovery";
discovery.innerHTML='<h2>Business discovery</h2><p>Assess a digital product using your own public demand evidence. Scores are a manual rubric, not a forecast.</p><form><label>Product name<input name="name" maxlength="500" required></label><label>Customer problem<input name="problem" maxlength="500" required></label><label>Demand evidence (one source per line)<textarea name="evidence" maxlength="500" rows="4" required></textarea></label><label>Competition<select name="competition"><option value="unknown">Unknown</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Startup cost (USD)<input name="startup" inputmode="decimal" value="0" required></label><label>Cost per sale (USD)<input name="unit" inputmode="decimal" value="0" required></label><label>Proposed price (USD)<input name="price" inputmode="decimal" required></label><button>Evaluate opportunity</button><button type="button" disabled>Save eligible product draft</button></form><p role="status"></p>';
const discoveryForm=discovery.querySelector("form");
const draftButton=discovery.querySelector('button[type="button"]');
const discoveryStatus=discovery.querySelector('[role="status"]');
let candidate=null;
function invalidate(){candidate=null;draftButton.disabled=true;discoveryStatus.textContent="Evaluate current inputs before saving.";}
discoveryForm.addEventListener("input",invalidate);
discoveryForm.addEventListener("submit",event=>{
 event.preventDefault();invalidate();
 try{
  const f=new FormData(discoveryForm);
  const p=createProduct(f.get("name"),f.get("problem"),f.get("evidence"),cents(f.get("price")));
  const result=evaluateOpportunity({evidence:p.evidence.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),startupCents:cents(f.get("startup")),unitCostCents:cents(f.get("unit")),priceCents:p.priceCents,competition:f.get("competition")});
  discoveryStatus.textContent="Score: "+result.score+"/100. Distinct evidence entries: "+result.sources+". Contribution per sale: "+money(result.contribution)+". Break-even units: "+(result.breakEvenUnits??"Unavailable")+". "+(result.eligible?"Eligible for zero-cost draft.":"Not eligible for zero-cost draft.")+" "+result.note;
  if(result.eligible&&!productLocked){candidate={...p,assessment:{...result, rubricVersion:1, competition:f.get("competition"),startupCents:cents(f.get("startup")),unitCostCents:cents(f.get("unit"))}};draftButton.disabled=false;}
 }catch(e){discoveryStatus.textContent=e.message;}
});
draftButton.addEventListener("click",()=>{
 if(!candidate||productLocked)return;
 try{saveProducts([...products,candidate]);candidate=null;draftButton.disabled=true;discoveryStatus.textContent="Draft saved locally. Submit it for internal review in Digital products & approvals.";}catch(e){discoveryStatus.textContent=e.message;}
});
$("product-form").closest("section").before(discovery);

import {mountOnboarding} from "./onboarding.mjs";
$("metrics").before(discovery,$("products"));
mountOnboarding({before:discovery,discoveryForm,discoveryStatus,invalidate});
