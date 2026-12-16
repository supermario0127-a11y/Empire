import {planWork, runWork} from "./workforce.mjs";

export function mountWorkforce(container, product, save) {
  const panel = document.createElement("details");
  panel.innerHTML = `<summary>Workforce · research, product and sales</summary>
    <ul></ul>
    <p>Use local templates or try an installed browser AI model with this product’s details.
    No model downloads. Check all suggestions before using them.</p>
    <button type="button">Run templates</button>
    <button type="button">Try on-device AI</button>
    <pre role="status"></pre>`;
  for (const {role, task, status} of planWork(product)) {
    const item = document.createElement("li");
    item.textContent = role + " · " + task + " — " + status;
    panel.querySelector("ul").append(item);
  }
  const buttons = panel.querySelectorAll("button");
  const output = panel.querySelector("pre");
  function display(notes) {
    output.textContent = notes.source + " · Unverified suggestions\n\n" + notes.text;
  }
  if (product.notes) display(product.notes);
  buttons.forEach((button, index) => {
    button.onclick = async () => {
      buttons.forEach(b => b.disabled = true);
      output.textContent = "Preparing suggestions…";
      try {
        const notes = await runWork(product, {useAI:index === 1});
        if (!panel.isConnected) return;
        display(notes);
        try { save(notes); } catch (error) { output.textContent += "\nUnsaved: " + error.message; }
      } catch {
        output.textContent = "Workforce unavailable. Try local templates.";
      } finally {
        buttons.forEach(b => b.disabled = false);
      }
    };
  });
  container.append(panel);
}
