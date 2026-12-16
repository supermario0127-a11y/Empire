import assert from "node:assert/strict";
import {planWork} from "./workforce.mjs";
assert.equal(planWork({name:"Template",status:"draft"}).length,4);
assert.equal(planWork({name:"Template",status:"review"})[3].status,"blocked");
assert.equal(planWork({name:"Template",status:"approved"})[3].status,"manual");
assert.throws(()=>planWork({name:" ",status:"draft"}));
assert.throws(()=>planWork({name:"Template",status:"published"}));
console.log("5 assertions passed");

import test from "node:test";
import {runWork} from "./workforce.mjs";
const product = {name:"Budget", problem:"Overspending", evidence:"Survey", priceCents:1234, status:"draft"};

test("default and non-boolean options never check model availability", async () => {
  let checks = 0;
  const model = {availability(){checks++}};
  const result = await runWork(product, {model});
  assert.deepEqual(await runWork(product, {model,useAI:"true"}), result);
  assert.equal(checks, 0);
  assert.match(result.text, /Budget worksheet/);
  assert.match(result.text, /\$12\.34/);
  await assert.rejects(runWork({...product, status:"live"}));
});

test("never create a session for a downloadable model", async () => {
  let creates = 0;
  const model = {availability:async () => "downloadable", create(){creates++}};
  const result = await runWork(product, {model,useAI:true});
  assert.match(result.source, /Offline template/);
  assert.equal(creates, 0);
});

test("only the brief goes to an installed model and sessions close even on failure", async () => {
  for (const response of [" Draft ", "", null]) {
    let prompt, closed = false;
    const model = {
      availability:async () => "available",
      create:async () => ({
        async prompt(input){
          prompt = input;
          if (response === null) throw Error("Unavailable");
          return response;
        },
        destroy(){closed = true}
      })
    };
    const result = await runWork({...product, assessment:"excluded"}, {useAI:true, model});
    assert.match(prompt, /Overspending/);
    assert.doesNotMatch(prompt, /excluded/);
    assert.ok(closed);
    assert.match(result.text, response ? /^Draft\n\nOwner/ : /Budget worksheet/);
  }
});
