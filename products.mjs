export function createProduct(name,problem,evidence,priceCents){
 const fields=[name,problem,evidence].map(v=>String(v??"").trim());
 if(fields.some(v=>!v||v.length>500))throw Error("Enter name, problem and evidence (1–500 characters each)");
 if(!Number.isSafeInteger(priceCents)||priceCents<0)throw Error("Invalid price");
 return {name:fields[0],problem:fields[1],evidence:fields[2],priceCents,status:"draft"};
}
export function transition(product, action) {
 const allowed={draft:{submit:"review"},review:{approve:"approved",reject:"draft"},approved:{revise:"draft"}};
 if(!Object.hasOwn(allowed,product.status)||!Object.hasOwn(allowed[product.status],action))throw Error("Invalid product transition");
 return {...product,status:allowed[product.status][action]};
}
