"""Run with Python Playwright and Chromium. Serve only local app assets in memory."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
origin = "http://localhost:8119/"
assets = {origin + f.name: f for f in root.iterdir() if f.suffix in (".css", ".mjs", ".html")}


def route_request(route):
    path = assets.get(route.request.url)
    if path:
        route.fulfill(path=path, content_type="text/javascript" if path.suffix == ".mjs" else None)
    else:
        route.abort()


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 780}, has_touch=True)
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", route_request)
    page.add_init_script("Object.defineProperty(window,'LanguageModel',{value:undefined})")
    page.goto(origin + "index.html")
    def click(label):
        page.get_by_role("button", name=label, exact=True).click()

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width

    fits()
    start = page.locator("#start")
    start.locator('[name="budget"]').fill("50")
    start.locator('[name="goal"]').fill("1000")
    start.locator('[name="hours"]').fill("10")
    start.locator('[name="topic"]').select_option("business")
    click("Build my plan")
    assert "67 sales" in start.inner_text("pre")
    assert "$0" in start.inner_text("pre")
    fits()
    click("Continue to demand validation")
    form = page.locator("#discovery")
    assert form.locator('[name="name"]').input_value() == "Small business launch checklist"
    assert form.locator('[name="price"]').input_value() == "15.00"
    assert form.locator('[name="evidence"]').input_value() == ""
    for key, value in dict(name="Weekly planner", problem="Missed deadlines",
                           evidence="Forum posts\nInterviews", price="12.50").items():
        form.locator(f'[name="{key}"]').fill(value)
    form.locator("select").select_option("medium")
    click("Evaluate opportunity")
    click("Save eligible product draft")
    click("Submit for review")
    assert "Save the deliverable" in page.inner_text("#product-status")
    page.locator("#product-list summary").click()
    click("Run templates")
    assert "Offline template" in page.inner_text("#product-list pre")
    fits()
    click("Try on-device AI")
    assert "AI unavailable" in page.inner_text("#product-list pre")
    content = {"deliverable": "Weekly worksheet <test> ✓", "listing": "Weekly planner $12.50"}
    for field, text in content.items():
        page.fill(f'textarea[name="{field}"]', text)
    click("Save content")
    click("Submit for review")
    page.reload()
    assert "Offline template" in page.text_content("#review-list pre")
    assert "Saved assessment" in page.inner_text("#review-list")
    click("Approve internally")
    fits()
    for label, expected in zip(["Download product", "Download listing"], content.values()):
        with page.expect_download() as event:
            click(label)
        assert event.value.path().read_text() == expected
    click("Reopen draft")
    assert page.locator("a[download], button:text('Download product')").count() == 0
    page.fill('#ledger [name="amount"]', "12.50")
    click("Record transaction")
    page.wait_for_function("document.querySelector('#status').textContent.includes('Transaction recorded')")
    page.reload()
    assert "$12.50" in page.inner_text("#metrics")
    # Simulate another tab saving a transaction before this tab submits.
    page.evaluate("""localStorage.setItem('empire.ledger.v1', JSON.stringify([{type:'revenue',cents:1250},{type:'expense',cents:250}]))""")
    saved = page.evaluate("localStorage.getItem('empire.ledger.v1')")
    page.fill('#ledger [name="amount"]', "3.00")
    click("Record transaction")
    page.wait_for_function("document.querySelector('#status').textContent.includes('another tab')")
    assert page.evaluate("localStorage.getItem('empire.ledger.v1')") == saved
    assert page.locator('#ledger [name="amount"]').input_value() == "3.00"
    page.reload()
    assert "$2.50" in page.inner_text("#metrics")
    page.evaluate("localStorage.setItem('empire.products.v1','[]')")
    page.fill('textarea[name="listing"]', "new edit")
    click("Save content")
    assert "another tab" in page.inner_text("#product-list")
    assert page.evaluate("localStorage.getItem('empire.products.v1')") == "[]"
    page.evaluate("localStorage.setItem('empire.products.v1','broken')")
    page.reload()
    assert page.locator("#product-form button").is_disabled()
    assert not errors, errors
    page.close()
    print(f"{width}px passed")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"))
    for width in (320, 390, 1024):
        check(browser, width)
    browser.close()
