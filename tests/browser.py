"""Run against a disposable local build listening on port 3187."""
import os
import secrets
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for width in [1440, 390]:
        page = browser.new_page(viewport={"width": width, "height": 990})
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto("http://127.0.0.1:3187")
        page.wait_for_selector(".python:enabled")
        def capture(name):
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if os.getenv("CAPTURE"):
                page.screenshot(path=f"docs/{name}-{width}.png", full_page=True)
        capture("studio")
        page.click(".python")
        email = secrets.token_hex(8)+"@example.org"
        password = secrets.token_hex(12)
        def submit():
            page.fill("[name=email]",email)
            page.fill("[name=password]",password)
            page.click(".auth .primary")
        submit()
        page.wait_for_selector("blockquote")
        capture("lesson")
        page.click("text=Take quiz")
        page.check("[name=q0] >> nth=1")
        page.check("[name=q1] >> nth=2")
        page.click("text=Check answers")
        expect(page.locator(".lesson h2")).to_contain_text("100%")
        page.click("text=Practice challenge")
        page.click("text=Show hint")
        page.click("text=Worked solution")
        expect(page.locator(".lesson pre")).to_contain_text("45")
        page.click("text=Revision")
        expect(page.locator(".lesson h3")).to_have_count(3)
        page.click("[aria-label='Sign out']")
        page.click(".sign")
        submit()
        page.wait_for_selector(".course")
        page.click("nav a[href='/profile']")
        expect(page.locator(".stats")).to_contain_text("100%")
        page.once("dialog",lambda dialog:dialog.accept())
        page.click(".course button")
        page.wait_for_selector(".empty.card")
        assert not errors,errors
        print("Browser passed",width)
    browser.close()
