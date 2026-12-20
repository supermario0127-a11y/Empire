# EMPIRE private web beta

Run `python -m http.server 8000 --bind 127.0.0.1` in this folder and visit
http://127.0.0.1:8000/ in the same device's browser. Keep the server private.
Use the same browser and origin each time. Products and ledger entries live in
local storage and are lost if you clear site data. Avoid personal or secret data.
Use one active tab, especially for the ledger. The roadmap and ledger require a browser with Web Locks on a secure origin or localhost. Download a JSON ledger backup regularly from Ledger → Ledger backup & recovery. It can be restored only into an empty ledger; it does not include your products or roadmap, and is not cloud sync.

1. Build a budget-aware plan first and save your roadmap progress in the browser. Check tasks only when completed. The required sales count is arithmetic, not a forecast. In Discover, enter public demand evidence, select competition and enter a positive price. Zero startup and unit costs qualify for the zero-cost path. The score is a manual rubric.
2. Save the draft and open Workforce in Products. Templates work without a model. Try on-device AI sends only the name, problem, evidence and price to the browser's installed LanguageModel when available. Unsupported browsers fall back to labeled templates. Check suggestions and copy useful text into the editor.
3. Edit the worksheet and listing, save content and submit. In Review, return for edits or approve internally. Older records without content need to return to draft first.
4. Download the approved text files. Reopening a draft disables new exports until reapproved. Publishing, payments and external delivery remain separate owner actions. Enter actual transactions manually in Ledger.

## Verification

Run `node --test` with Node 24. Run `python smoke.py` with Python Playwright
and Chromium for touch-enabled browser checks at three widths. The test intercepts
requests locally. Before wider beta distribution, check downloads and storage on
physical iOS and Android devices and test generation on a supported installed model.

## Launch positioning

EMPIRE helps you turn a small starting budget and a business idea into an actionable plan. Build, review and download a digital product, track real transactions and work toward your own goals. Start with a no-upfront-spend workflow; hosting, selling fees and taxes are separate. We do not guarantee demand, sales or profit.

Private beta only: local templates work without a model. A real installed browser model, full mobile browser workflow, account authentication, centralized backup and a payment integration must be independently verified before a paid public release.
