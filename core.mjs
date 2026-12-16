export function cents(value) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(String(value))) throw Error("Enter a nonnegative amount with up to two decimals");
  const [whole, fraction=""] = String(value).split(".");
  return Number(whole)*100 + Number(fraction.padEnd(2,"0"));
}
export function totals(entries) {
  let revenue=0, expense=0;
  for (const e of entries) {
    if (!Number.isSafeInteger(e.cents)||e.cents<0) throw Error("Invalid amount");
    if(e.type==="revenue") revenue+=e.cents;
    else if(e.type==="expense") expense+=e.cents;
    else throw Error("Invalid entry type");
    if (!Number.isSafeInteger(revenue) || !Number.isSafeInteger(expense)) throw Error("Ledger total exceeds safe range");
  }
  return {revenue,expense,profit:revenue-expense,margin:revenue?100*(revenue-expense)/revenue:null};
}
export function diagnose(entries) {
  const t=totals(entries);
  if(!entries.length) return "No recorded transactions. Record actual sales and expenses before evaluating performance.";
  if(!t.revenue) return "No recorded revenue. Validate demand before spending more.";
  if(t.profit<0) return "Recorded expenses exceed revenue. Review costs and pricing; this is not a forecast.";
  return "Recorded revenue covers recorded expenses. Gather more sales and conversion data before scaling.";
}
export const workflow=["Identify a customer problem","Validate demand with public evidence","Draft a digital product","Review product and pricing","Approve publishing separately","Record actual sales and costs"];
