// Local, deterministic workforce planning. No AI or network calls.
export function planWork(product) {
 if (!product || typeof product.name !== "string" || !product.name.trim()) throw new Error("Product name required");
 if (!["draft","review","approved"].includes(product.status)) throw new Error("Invalid product status");
 const tasks=[
 {role:"Research",task:"Verify demand evidence against independent sources",status:"manual"},
 {role:"Product",task:"Create and quality-check the digital deliverable",status:"manual"},
 {role:"Sales",task:"Draft a zero-cost listing and define conversion metrics",status:"manual"},
 {role:"Owner",task:"Review deliverable and authorize any external action",status:product.status==="approved"?"manual":"blocked"}
 ];
 return tasks;
}
