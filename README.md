# EMPIRE private web beta

Run `python -m http.server 8000 --bind 127.0.0.1` in this folder and visit
http://127.0.0.1:8000/ in the same device's browser. Keep the server private.
Use the same browser and origin each time. Products and ledger entries live in
local storage and are lost if you clear site data. Avoid personal or secret data.
Use one active tab, especially for the ledger.

1. In Discover, enter public demand evidence, select competition and enter a positive price. Zero startup and unit costs qualify for the zero-cost path. The score is a manual rubric.
2. Save the draft and open Workforce in Products. Templates work without a model. Try on-device AI sends only the name, problem, evidence and price to the browser's installed LanguageModel when available. Unsupported browsers fall back to labeled templates. Check suggestions and copy useful text into the editor.
3. Edit the worksheet and listing, save content and submit. In Review, return for edits or approve internally. Older records without content need to return to draft first.
4. Download the approved text files. Reopening a draft disables new exports until reapproved. Publishing, payments and external delivery remain separate owner actions. Enter actual transactions manually in Ledger.

## Verification

Run `node --test` with Node 24. Run `python smoke.py` with Python Playwright
and Chromium for touch-enabled browser checks at three widths. The test intercepts
requests locally. Before wider beta distribution, check downloads and storage on
physical iOS and Android devices and test generation on a supported installed model.
