"""Check language changes in the local demo without saving any edits."""

from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page(viewport={"width": 1360, "height": 870})
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.set_default_timeout(4500)
    l = p.locator

    def click(selector):
        l(selector).first.click()

    def check(label):
        res = p.evaluate(
            """()=>[...document.body.querySelectorAll('*')].filter(x=>x.childNodes.length && x.offsetWidth && !x.closest('[translate=no]')).flatMap(x=>[...x.childNodes].filter(n=>n.nodeType===3&&/[一-龥]/.test(n.data)).map(n=>n.data.trim().slice(0,40)))"""
        )
        assert not res, (label, res)

    def mobile(w):
        p.set_viewport_size(dict(width=w, height=845))
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), w

    p.goto("http://127.0.0.1:5188")
    l("form#login").wait_for()
    expect(l(".brand img")).to_have_js_property("naturalWidth", 2172)
    p.screenshot(path="docs/br-login.png")
    l("[name=password]").fill("draft")
    click(".language")
    expect(l("[name=password]")).to_have_value("draft")
    expect(l("form h1")).to_have_text("Sign in to BidReady")
    l("[name=password]").fill("")
    p.screenshot(path="/tmp/br-login-en.png")
    check("login")
    l("[name=password]").fill(Path("data/bidready.accounts").read_text().split()[1])
    click("form button")
    l(".project").first.wait_for()
    check("projects")
    l("[name=q]").fill("Corporate Bond Underwriting")
    expect(l(".project").filter(has_text="Harbor • Simulated Data").first).to_be_visible()
    l("[name=q]").fill("")
    click("[data-a=new]")
    check("new")
    l("[name=title]").fill("我的任务")
    click("dialog .language")
    expect(l("[name=title]")).to_have_value("我的任务")
    click("dialog .language")
    click("[data-a=close]")
    l(".project").filter(has_text="Harbor • Simulated Data").first.click()
    l(".taskrow").first.wait_for()
    check("schedule")
    l("[name=search]").fill("due diligence checklist")
    expect(l(".taskrow")).to_have_count(1)
    l("[name=search]").fill("")
    p.screenshot(path="docs/br-en.png")
    click(".tasklink")
    l("dialog [name=title]").fill("今天")
    click("dialog .language")
    expect(l("dialog [name=title]")).to_have_value("今天")
    click("dialog .language")
    check("task")
    click("[data-a=close]")
    click("[data-a=filters]")
    l("#filters [name=priority]").select_option("High")
    click("header .language")
    expect(l("#filters [name=priority]")).to_have_value("High")
    click("header .language")
    p.reload()
    l(".taskrow").first.wait_for()
    expect(l("html")).to_have_attribute("lang", "en")
    for w in (1024, 820, 768, 320, 390):
        mobile(w)
    p.screenshot(path="/tmp/br-mob-en.png")
    for k in ["week", "list", "day"]:
        click("[data-a=view][data-v=" + k + "]")
        check(k)
    for k in ["plan", "analysis", "source", "reports", "schedule"]:
        click('.tabs [data-v$="/' + k + '"]')
        l('.tabs .on[data-v$="/' + k + '"]').wait_for()
        check(k)
        mobile(390)
    click("[data-a=members]")
    check("members")
    click("[data-a=close]")
    click("[data-v=profiles]")
    l("[data-a=company]").wait_for()
    check("profiles")
    click("[data-a=profile]")
    check("profile")
    click("[data-a=close]")
    click("[data-v=settings]")
    l("#models").wait_for()
    check("settings")
    click("header .language")
    expect(l("main h1")).to_have_text("模型设置")
    assert not errors, errors
    print("PASS language, display, preferences, unsaved forms and filters")
    b.close()
