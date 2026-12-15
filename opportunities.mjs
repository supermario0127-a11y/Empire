// Manual evidence rubric, not a forecast or live market research.
export function evaluateOpportunity({evidence=[],startupCents,competition,priceCents,unitCostCents}){
 if(!Array.isArray(evidence)||evidence.some(e=>typeof e!=="string"||!e.trim()))throw Error("Invalid evidence");
 for(const n of [startupCents,priceCents,unitCostCents])if(!Number.isSafeInteger(n)||n<0)throw Error("Invalid amount");
 if(!["unknown","low","medium","high"].includes(competition))throw Error("Invalid competition");
 const sources=new Set(evidence.map(e=>e.trim().toLowerCase())).size;
 const contribution=priceCents-unitCostCents;
 const score=Math.min(sources,3)*15+(startupCents===0?25:0)+({unknown:0,low:15,medium:10,high:5}[competition])+(contribution>0?15:0);
 return {score,sources,contribution,breakEvenUnits:contribution>0?Math.ceil(startupCents/contribution):null,eligible:startupCents===0&&unitCostCents===0&&sources>0&&contribution>0&&competition!=="unknown",note:"Manual inputs; evidence is not independently verified. No revenue forecast."};
}
