from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page(viewport={"width": 1410, "height": 970})
    p.on("pageerror", lambda exc: print("PAGE ERROR", exc))
    p.set_default_timeout(3500)
    p.goto("http://127.0.0.1:5188/")
    p.locator("[name=password]").fill(Path("data/bidready.accounts").read_text().split()[1])
    p.get_by_text("登录", exact=True).click()
    p.locator(".project").filter(has_text="海港交通集团 2026 年公司债承销项目").first.click()
    p.wait_for_selector(".taskrow")
    p.screenshot(path="docs/br-desk.png")
    p.set_viewport_size({"width": 390, "height": 844})
    p.screenshot(path="docs/br-mobile.png")
    b.close()
