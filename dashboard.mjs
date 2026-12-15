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
