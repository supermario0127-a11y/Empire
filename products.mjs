export function createProduct(name,problem,evidence,priceCents){
 const fields=[name,problem,evidence].map(v=>String(v??"").trim());
 if(fields.some(v=>!v||v.length>500))throw Error("Enter name, problem and evidence (1–500 characters each)");
 if(!Number.isSafeInteger(priceCents)||priceCents<0)throw Error("Invalid price");
 return {name:fields[0],problem:fields[1],evidence:fields[2],priceCents,status:"draft"};
}
export function transition(product, action) {
 const allowed={draft:{submit:"review"},review:{approve:"approved",reject:"draft"},approved:{revise:"draft"}};
 if(!Object.hasOwn(allowed,product.status)||!Object.hasOwn(allowed[product.status],action))throw Error("Invalid product transition");
 if(action==="submit"||action==="approve")validateContent(product);
 return {...product,status:allowed[product.status][action]};
}

export const contentLimits = {deliverable: 50000, listing: 5000};

export function validateContent(product) {
 for (const [field, limit] of Object.entries(contentLimits)) {
  const value = product[field];
  if (typeof value !== "string" || !value.trim() || value.length > limit) {
   throw Error(`Save the ${field} first (1–${limit} characters).`);
  }
 }
}

export function editContent(product, deliverable, listing) {
 if (product.status !== "draft") throw Error("Return to draft before editing.");
 const updated = {...product, deliverable, listing};
 validateContent(updated);
 return updated;
}

export function starterContent({name, problem, priceCents}) {
 return {
  deliverable: `${name} — Action worksheet

Challenge: ${problem}

1. Describe one recent example and its impact.
   Example: ______________________
   Impact (time, money or effort): ______________________

2. Choose one change you can test this week.
   Action: ______________________
   When and where: ______________________
   What could get in the way? ______________________
   Backup plan: ______________________

3. Check the result after one week.
   Measure before: __________  After: __________
   What helped? ______________________
   What will you keep or change next week? ______________________`,
  listing: `${name} — USD ${(priceCents / 100).toFixed(2)}

Problem: ${problem}

Use this plain-text worksheet to plan a one-week experiment, anticipate obstacles and compare your results. Open the .txt file in a text editor and make a fresh copy each week.`
 };
}

export function exportFile(product, field) {
 if (product.status !== "approved" || !Object.hasOwn(contentLimits, field)) {
  throw Error("Only approved product content can be downloaded.");
 }
 validateContent(product);
 const stem = product.name.replace(/[^a-z0-9_-]+/gi,"-").slice(0,60);
 return {filename: `${stem}-${field}.txt`, text: product[field]};
}
