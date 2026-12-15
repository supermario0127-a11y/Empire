import {planWork} from "./workforce.mjs";
import {cents,totals,diagnose,workflow} from "./core.mjs";
const key="empire.ledger.v1";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
let entries=[], locked=false;
try {const raw=localStorage.getItem(key); if(raw!==null){const data=JSON.parse(raw);if(!Array.isArray(data))throw Error("Invalid ledger");totals(data);entries=data;}}catch{locked=true;$("status").textContent="Saved ledger could not be read. Recording is disabled to protect existing data.";}
function render(){
 const t=totals(entries);
 $("metrics").replaceChildren();
 for(const [label,value] of [["Revenue",money(t.revenue)],["Expenses",money(t.expense)],["Profit",money(t.profit)],["Margin",t.margin===null?"—":t.margin.toFixed(1)+"%"]]){
 const box=document.createElement("div");box.className="metric";box.textContent=label;const strong=document.createElement("strong");strong.textContent=value;box.append(strong);$("metrics").append(box);}
 $("diagnosis").textContent=locked?"Ledger unavailable. No reliable diagnosis.":diagnose(entries);
 $("entries").replaceChildren();
 for(const e of [...entries].reverse()){const li=document.createElement("li");li.textContent=e.type+" · "+money(e.cents);$("entries").append(li);}
}
for(const step of workflow){const li=document.createElement("li");li.textContent=step;$("workflow").append(li);}
$("ledger").querySelector("button").disabled=locked;
$("ledger").addEventListener("submit",event=>{
 event.preventDefault();if(locked)return;
 try{const form=new FormData(event.currentTarget);const entry={type:form.get("type"),cents:cents(form.get("amount"))};if(!entry.cents)throw Error("Enter an amount greater than zero.");const next=[...entries,entry];totals(next);localStorage.setItem(key,JSON.stringify(next));entries=next;render();event.currentTarget.reset();$("status").textContent="Transaction recorded locally.";}catch(e){$("status").textContent=e.message||"Unable to save transaction.";}
});
render();

import {createProduct,transition} from "./products.mjs";
const productKey="empire.products.v1";
let products=[], productLocked=false;
const productStatus=message=>{$("product-status").textContent=message;};
try{
 const raw=localStorage.getItem(productKey);
 if(raw!==null){
  const saved=JSON.parse(raw);
  if(!Array.isArray(saved))throw Error("Invalid products");
  for(const p of saved){createProduct(p.name,p.problem,p.evidence,p.priceCents);if(!["draft","review","approved"].includes(p.status))throw Error("Invalid status");}
  products=saved;
 }
}catch{productLocked=true;productStatus("Saved products unavailable. Changes disabled to protect data.");}
function saveProducts(next){localStorage.setItem(productKey,JSON.stringify(next));products=next;renderProducts();}
function renderProducts(){
 $("review-list").replaceChildren();$("product-list").replaceChildren();
 products.forEach((p,i)=>{
  const li=document.createElement("li");
  const title=document.createElement("strong");title.textContent=p.name+" · "+money(p.priceCents)+" · "+p.status;li.append(title);
  const details=document.createElement("p");details.textContent="Problem: "+p.problem+" | Evidence: "+p.evidence;li.append(details);
  const heading=document.createElement("h4");heading.textContent="Workforce checklist (manual, not live AI)";li.append(heading);
  const checklist=document.createElement("ul");
  for(const task of planWork(p)){
   const item=document.createElement("li");item.textContent=task.role+" · "+task.task+" — "+task.status;checklist.append(item);
  }
  li.append(checklist);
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
