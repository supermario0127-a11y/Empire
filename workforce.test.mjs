import assert from "node:assert/strict";
import {planWork} from "./workforce.mjs";
assert.equal(planWork({name:"Template",status:"draft"}).length,4);
assert.equal(planWork({name:"Template",status:"review"})[3].status,"blocked");
assert.equal(planWork({name:"Template",status:"approved"})[3].status,"manual");
assert.throws(()=>planWork({name:" ",status:"draft"}));
assert.throws(()=>planWork({name:"Template",status:"published"}));
console.log("5 assertions passed");
