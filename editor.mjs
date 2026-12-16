import {contentLimits, editContent, exportFile, starterContent, validateContent} from "./products.mjs";

function download(file) {
 const url = URL.createObjectURL(new Blob([file.text], {type:"text/plain;charset=utf-8"}));
 const link = document.createElement("a");
 link.href = url;
 link.download = file.filename;
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function mountEditor(li, product, save) {
 const form = document.createElement("form");
 li.append(form);
 const editable = product.status === "draft";
 const starter = starterContent(product);
 const status = document.createElement("p");
 status.setAttribute("role", "status");
 const inputs = {};
 for (const [field, title] of [["deliverable","Product file (.txt)"],["listing","Sales listing"]]) {
  const label = document.createElement("label");
  const input = document.createElement("textarea");
  inputs[field] = input;
  input.name = field;
  input.rows = field === "deliverable" ? 8 : 5;
  input.maxLength = contentLimits[field];
  input.required = editable;
  input.readOnly = !editable;
  input.value = typeof product[field] === "string" ? product[field] : editable ? starter[field] : "";
  label.append(title, input);
  form.append(label);
 }
 form.append(status);
 if (editable) {
  const track = () => {
   const dirty = Object.keys(inputs).some(field => inputs[field].value !== (product[field] ?? starter[field]));
   form.dataset.dirty = String(dirty);
   status.textContent = dirty || !product.deliverable || !product.listing ? "Check both texts and save before leaving or submitting for review." : "Content saved locally.";
  };
  track();
  form.addEventListener("input", track);
  const button = document.createElement("button");
  button.textContent = "Save content";
  form.append(button);
  form.addEventListener("submit", event => {
   event.preventDefault();
   try {
    const updated = editContent(product, inputs.deliverable.value, inputs.listing.value);
    form.dataset.dirty = "false";
    save(updated);
   } catch (error) { track(); status.textContent = error.message; }
  });
 } else {
  try { validateContent(product); }
  catch {
   status.textContent = "Content missing or invalid. Return to draft to add the product and listing.";
   return form;
  }
  if (product.status === "approved") {
   for (const [field,label] of [["deliverable","Download product"],["listing","Download listing"]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => download(exportFile(product, field)));
    form.append(button);
   }
  }
 }
 return form;
}
