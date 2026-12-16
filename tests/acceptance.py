"""Run on an isolated SQLite DB and loopback-only test servers."""

import os
import sys
import tempfile
import threading
import sqlite3
import json
import io
import hashlib
import time
import zipfile
from pathlib import Path
from datetime import date, timedelta
from contextlib import closing

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
tmp = tempfile.TemporaryDirectory()
root = Path(tmp.name)
os.environ.update(
    NO_PROXY="127.0.0.1",
    no_proxy="127.0.0.1",
    BIDREADY_DB=str(root / "test.sqlite3"),
    LLM_API_KEY="",
    LLM_BASE_URL="http://127.0.0.1:1",
)
from app import app, db, b
from flask import Flask, request
from werkzeug.serving import make_server
from playwright.sync_api import sync_playwright, expect
import requests
import pymupdf
from docx import Document


def serve(app):
    server = make_server("127.0.0.1", 0, app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return "http://127.0.0.1:" + str(server.server_port)


mock = Flask("model")
test_key = "local-browser-test-credential"
calls = set()


@mock.before_request
def observe_model_requests():
    if request.headers.get("Authorization") == "Bearer " + test_key:
        calls.add(request.path)
    if request.headers.get("Authorization") == "Bearer bad-key":
        return {}, 401


@mock.get("/models")
def models():
    return dict(data=[dict(id="mock-chat"), dict(id="mock-vector")])


@mock.post("/embeddings")
def vectors():
    return dict(
        data=[dict(index=i, embedding=[1.0, 0.0]) for i in range(len(request.json["input"]))]
    )


@mock.post("/chat/completions")
def chat():
    text = request.json["messages"][1]["content"]
    rules = []
    for i, (field, value, count) in enumerate(
        [
            ("rating", "AAA", 1),
            ("certificate", "Securities", 3),
            ("certificate", "CPA", 2),
            ("special", True, 2),
            ("relevant_years", 5, 1),
            ("sanctions", 0, 1),
            ("volume", 10000000000, 1),
        ],
        3,
    ):
        quote = b.SAMPLE_DOC[f"Paragraph {i}"]
        test = dict(
            field=field,
            value=value,
            op="=" if field in ["certificate", "special", "sanctions"] else ">=",
        )
        if i == 3:
            test.update(scale=b.SCALE)
        if i == 7:
            test.update(experience_domain="bond")
        if i >= 8:
            test.update(period_years=3)
        scope = "team" if 4 <= i <= 7 else "company"
        if quote in text:
            rules.append(
                dict(
                    category=field,
                    requirement_type="Mandatory",
                    requirement_description=quote,
                    source_text=quote,
                    required_value=str(value),
                    comparison_operator=test["op"],
                    applicable_role="Project lead" if i == 7 else scope,
                    scope=scope,
                    ambiguous=False,
                    count=count,
                    count_op=">=",
                    tests=[test],
                )
            )
    content = (
        json.dumps(dict(project=b.SAMPLE_DOC["Paragraph 1"], requirements=rules))
        if rules
        else "broken"
    )
    return dict(choices=[dict(message=dict(content=content))])


db.init()
db.init()
accounts = dict(x.split() for x in db.DB.with_suffix(".accounts").read_text().splitlines())
url = serve(app)
b.BASE = serve(mock)


def client(user):
    c = requests.Session()
    c.trust_env = False
    c.headers.update({"X-BidReady": "1"})
    r = c.post(url + "/api/login", json=dict(name=user, password=accounts[user]))
    assert r.ok, (r.status_code, r.text[:180])
    return c


admin = client("admin")


def api(path, data=None, c=admin, code=200, raw=False, **kw):
    r = c.request("POST" if data is not None or kw else "GET", url + "/api" + path, json=data, **kw)
    assert r.status_code == code, (path, r.status_code, r.text[:160])
    return r.content if raw else r.json()


def project(pid):
    return api("/projects/" + pid)


def change(pid, op, c=admin, code=200, **fields):
    return api("/projects/" + pid, dict(version=project(pid)["version"], op=op, **fields), c, code)


def waitjob(pid):
    for _ in range(80):
        r = api("/projects/" + pid + "/analysis")
        if r["state"] != "running":
            break
        time.sleep(0.1)
    assert r["state"] == "done", r
    return project(pid)


def upload(filename, data, preview=False, code=200):
    return api("/preview" if preview else "/projects", files=dict(file=(filename, data)), code=code)


def docx(*lines):
    d = Document()
    for line in lines:
        d.add_paragraph(line)
    d.add_table(rows=1, cols=2).rows[0].cells[0].text = "Bond"
    out = io.BytesIO()
    d.save(out)
    return out.getvalue()


for name, h in [
    ("app", "c044dc57ede70df189bda81852cf8c5ee24f9c0e8aa3a2353a2c301de7d2ec2c"),
    ("backend", "d28de0d04b8a35d2a1f22cbc92a29828e08f12df51083b1006b0943e3e65bb73"),
]:
    assert hashlib.sha256(Path(f"legacy/{name}.py").read_bytes()).hexdigest() == h
assert api("/projects") == []
assert json.dumps(api("/me")["profiles"]) == json.dumps(db.PROFILES)
print("PASS canonical SHA and all seed fields")
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_context().new_page()
    p.set_default_timeout(5000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))

    def click(label):
        p.get_by_role("button", name=label, exact=True).first.click()

    def loc(s):
        return p.locator(s)

    def see(s):
        expect(p.locator("body")).to_contain_text(s)

    def fill(k, v):
        loc("[name=" + k + "]:visible").first.fill(v)

    p.goto(url)
    fill("password", accounts["admin"])
    click("登录")
    click("内部资质")
    loc("[data-a=company]").click()
    see("32,000,000,000")
    click("关闭")
    for x in b.TEAM:
        loc("[data-a=profile][data-v=" + x["name"] + "]").first.click()
        expect(loc("dialog tbody").last.locator("tr")).to_have_count(len(x["bond_experience"]))
        click("关闭")
    click("项目 / 历史")
    click("新建项目")
    see(b.SAMPLE_DOC["Paragraph 9"])
    click("Plan from document")
    see("内部计划目标")
    pid = p.url.split("/")[-2]
    day = date.fromisoformat(project(pid)["today"])
    due = day.isoformat()
    future = (day + timedelta(days=15)).isoformat()
    fill("target", future)
    click("保存目标")
    see("应用排期")
    click("新建任务")
    fill("title", "原始任务")
    fill("due_date", due)
    click("保存任务")
    expect(loc("dialog")).not_to_be_visible()
    click("资格分析")
    click("Run Analysis")
    see("LLM_API_KEY")
    # Configure the local fake provider from a second admin page. No real API calls.
    prefs = p.context.new_page()
    prefs.set_default_timeout(5000)
    prefs.goto(url + "/#settings")
    key_input = prefs.locator("#model-key")
    expect(key_input).to_have_attribute("type", "password")
    key_input.fill("bad-key")
    prefs.locator("[data-a=fetch]").click()
    expect(prefs.locator("#available")).to_contain_text("401")
    key_input.fill(test_key)
    prefs.locator("[data-a=fetch]").click()
    expect(prefs.locator("#available")).to_contain_text("mock-vector")
    assert not api("/settings")["configured"]
    prefs.locator("#models .primary").click()
    expect(prefs.locator(".model-card .tag")).to_have_text("密钥已保存")
    expect(key_input).to_have_value("")
    prefs.reload()
    expect(prefs.locator(".model-card .tag")).to_have_text("密钥已保存")
    expect(key_input).to_have_value("")
    assert test_key not in prefs.content()
    assert test_key not in json.dumps(api("/settings"))
    assert test_key.encode() not in db.DB.read_bytes()
    assert db.DB.with_suffix(".fernet").stat().st_mode & 0o777 == 0o600
    prefs.locator("[name=chat]").fill("mock-chat")
    prefs.locator("#models .primary").click()
    expect(prefs.locator("#notice")).to_contain_text("设置已保存")
    assert api("/settings")["key_source"] == "saved"
    prefs.close()
    click("重试")
    see("强制要求")
    assert calls == {"/models", "/chat/completions", "/embeddings"}
    print("PASS credential test, encrypted save, no echo, blank preservation and full analysis")
    first = project(pid)
    assert len(first["rows"]) == 7 and first["tasks"][0]["title"] == "原始任务"
    assert first["rows"] == [
        dict(r, suggestion=b.next_action(r)) for r in b.analyze(b.SAMPLE_DOC, "mock", "c", "v")[1]
    ]
    print("PASS five profiles, no-key draft, retry + v4 mock analysis into same project")
    loc("[data-a=review]").first.click()
    loc("select[name=review]").select_option(b.GAP)
    click("保存复核")
    see("必须填写理由")
    fill("notes", "Evidence rechecked")
    click("保存复核")
    expect(loc("dialog")).not_to_be_visible()
    reviewed = project(pid)
    assert reviewed["rows"][0]["review"] == b.GAP and reviewed["summary"] != first["summary"]
    assert reviewed["rows"][0]["ai"] == first["rows"][0]["ai"]
    click("添加复核跟进任务")
    see("新增或补齐")
    tasks = project(pid)["tasks"]
    assert len(tasks) == 1 + sum(b.status(r) != b.MATCH for r in reviewed["rows"])
    click("人员与排期")
    see("将补齐")
    click("应用排期")
    expect(loc("body")).not_to_contain_text("将补齐")
    click("应用排期")
    see("新增或补齐 0")
    assert len(project(pid)["tasks"]) == len(tasks) + 8
    click("任务日程")
    loc('.grouphead .link[data-v="' + due + '"]').click()
    expect(loc("input[name=due_date]").last).to_have_value(due)
    fill("title", "新任务")
    fill("owner", "Xia")
    click("保存任务")
    loc(".tasklink").filter(has_text="新任务").click()
    fill("owner", "Phillip")
    fill("due_date", future)
    loc("select[name=status]").last.select_option("Done")
    click("保存任务")
    expect(loc("dialog")).not_to_be_visible()
    click("周历")
    click("下一周")
    click("上一周")
    loc('.weekhead [data-v="0"]').click()
    click("列表")
    see("新任务")
    loc("[name=chosen]").first.check()
    click("批量改派 / 改期")
    loc("[name=setOwner]").check()
    fill("owner", "@admin")
    click("保存任务")
    expect(loc("dialog")).not_to_be_visible()
    p.reload()
    see("新任务")
    assert any(
        t["title"] == "新任务"
        and t["status"] == "Done"
        and t["owner"] == "Phillip"
        and t["due_date"] == future
        for t in project(pid)["tasks"]
    )
    click("我的任务")
    expect(loc(".taskrow")).to_have_count(1)
    for k in ["free", "none", "late"]:
        loc(".chips [data-v=" + k + "]").click()
        expected = sum(
            {
                "free": not t["owner"],
                "none": not t["due_date"],
                "late": bool(t["due_date"] and t["due_date"] < due and t["status"] != "Done"),
            }[k]
            for t in project(pid)["tasks"]
        )
        expect(loc(".taskrow")).to_have_count(expected)
    click("全部 All")
    for width in (390, 1440):
        p.set_viewport_size(dict(width=width, height=900))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    click("报告")
    for fmt in ["PDF", "CSV", "Markdown"]:
        with p.expect_download(timeout=20000) as download:
            click("下载 " + fmt)
        content = download.value.path().read_bytes()
        if fmt == "PDF":
            with pymupdf.open(stream=content, filetype="pdf") as pdf:
                content = " ".join(x.get_text() for x in pdf).encode()
        assert b"Evidence rechecked" in content and b"R007" in content
    p.set_viewport_size(dict(width=1280, height=960))
    click("项目 / 历史")
    click("新建项目")
    p.locator('[name=sample][value="0"]').check()
    uploaded = docx(
        "Corporate bonds",
        "Bid submission deadline: 2027-03-20 17:00 HKT",
        b.SAMPLE_DOC["Paragraph 3"],
    )
    loc("input[type=file]").set_input_files(
        dict(
            name="bonds.docx",
            mimeType="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            buffer=uploaded,
        )
    )
    expect(loc("#preview")).to_contain_text("Table 1, row 1")
    loc('[name=sample][value="1"]').check()
    expect(loc("#preview")).to_contain_text("Harbor Transit")
    loc('[name=sample][value="0"]').check()
    click("Plan from document")
    see("内部计划目标")
    duplicate_id = p.url.split("/")[-2]
    expect(loc(".dates")).to_contain_text("17:00 HKT")
    click("项目 / 历史")
    click("新建项目")
    loc('[name=sample][value="0"]').check()
    loc("input[type=file]").set_input_files(
        dict(
            name="bonds.docx",
            mimeType="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            buffer=uploaded,
        )
    )
    click("Run Analysis")
    expect(loc("#body")).to_contain_text("强制要求")
    assert p.url.split("/")[-2] == duplicate_id
    click("模型设置")
    click("查询模型列表")
    see("mock-vector")
    fill("api_key", "replacement-test-key")
    click("保存设置")
    expect(loc("#model-key")).to_have_value("")
    os.environ["LLM_API_KEY"] = "local-test-only"
    click("移除密钥")
    click("确认移除")
    see("使用环境密钥")
    assert api("/settings")["key_source"] == "environment"
    assert not errors, errors
    print(
        "PASS review guard, schedule twice, dates, edit, views, bulk, filters, desktop/mobile and 3 browser downloads"
    )
    browser.close()
assert api("/models") == ["mock-chat", "mock-vector"]
pdf = pymupdf.open()
pdf.new_page().insert_text((40, 40), "Bid submission deadline: 2027-03-20 12:00 Beijing time")
one = pdf.tobytes()
assert upload("check.pdf", one, True)["parts"] == b.parse("check.pdf", one)
assert (
    "unlock"
    in upload(
        "locked.pdf",
        pdf.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256, user_pw="secret", owner_pw="owner"),
        True,
        400,
    )["error"]
)
pdf.new_page()
assert "pages 2" in upload("check.pdf", pdf.tobytes(), True, 400)["error"]
pdf.delete_page(0)
assert "No readable" in upload("check.pdf", pdf.tobytes(), True, 400)["error"]
assert "20 MB" in upload("big.pdf", b"x" * (20 * 1024**2 + 10), True, 400)["error"]
huge = io.BytesIO()
with zipfile.ZipFile(huge, "w", compression=zipfile.ZIP_DEFLATED) as z:
    z.writestr("big", b"0" * (101 * 1024**2))
assert "100 MB" in upload("big.docx", huge.getvalue(), True, 400)["error"]
lines = [
    "Corporate bonds",
    "Bid submission deadline: 2027-03-20 12:00 Beijing time",
    "投标截止日期 2027-03-21 12:00 北京时间",
]
conflict = docx(*lines)
p2 = upload("conflict.docx", conflict)["id"]
assert project(p2)["parts"] == b.parse("sample.docx", conflict)
assert "Table 1, row 1" in project(p2)["parts"]
assert len(project(p2)["plan"]["conflicts"]) == 2 and not project(p2)["target"]
p3 = upload("coverage.docx", docx(*lines[:2], b.SAMPLE_DOC["Paragraph 8"], "A" * 25000))["id"]
change(p3, "target", target="2027-03-19")
before = project(p3)
api("/projects/" + p3 + "/analysis", dict(version=before["version"]))
after = waitjob(p3)
assert (
    after["plan"]["deadline"] == before["plan"]["deadline"]
    and after["target"] != after["plan"]["deadline"]["date"]
)
assert any(r["category"] == b.COVERAGE_CATEGORY for r in after["rows"])
change(p3, "follow")
assert all(not t["owner"] and not t["due_date"] for t in project(p3)["tasks"])
change(p3, "apply")
assert all(
    t["owner"] and t["due_date"]
    for t in project(p3)["tasks"]
    if t["requirement_id"].startswith("R")
)
task = project(p3)["tasks"][0]
change(
    p3, "task", ids=[task["id"]], patch=dict(title="edited", status="Done", owner="", due_date="")
)
change(p3, "apply")
saved = project(p3)["tasks"][0]
assert (
    saved["title"] == "edited"
    and not saved["owner"]
    and not saved["due_date"]
    and saved["status"] == "Done"
)
print("PASS PDF, DOCX, upload limits, deadlines, partial extraction, staffing and merge rules")
member, viewer, other = map(client, ["member", "viewer", "owner"])
api("/settings", dict(user="member", profile="Xia"))
api("/settings", c=member, code=403)
api("/settings", dict(chat="a", embedding="b", api_key="forbidden"), c=member, code=403)
api("/models", dict(api_key="forbidden"), c=member, code=403)
api("/settings", dict(chat="a", embedding="b", api_key="invalid key"), code=400)
for user in ["member", "viewer"]:
    change(pid, "member", user=user, role=user)
assert api("/projects", c=other) == []
assert len(api("/projects", c=member)) == 1 and not api("/projects?q=conflict", c=viewer)
for path in ["", "/audit", "/report/csv", "/analysis"]:
    api("/projects/" + p3 + path, c=viewer, code=404)
change(p3, "task", member, 404, ids=[task["id"]], patch={"status": "Done"})
change(pid, "task", patch=dict(title="for member", owner="Xia"))
assigned = next(t for t in project(pid)["tasks"] if t["title"] == "for member")
ids = [assigned["id"]]
change(pid, "task", viewer, 403, ids=ids, patch={"status": "Done"})
change(pid, "task", member, 403, ids=ids, patch={"owner": "James"})
change(
    pid, "task", member, 403, ids=ids + [project(pid)["tasks"][0]["id"]], patch={"status": "Done"}
)
old = project(pid)
assert next(t for t in old["tasks"] if t["id"] == ids[0])["status"] == "To do"
change(pid, "task", member, ids=ids, patch={"status": "Done"})
api(
    "/projects/" + pid,
    dict(version=old["version"], op="task", ids=ids, patch={"status": "In progress"}),
    code=409,
)
audit = api("/projects/" + pid + "/audit")[0]
assert audit["actor"] == "member" and audit["changes"] == {"status": ["To do", "Done"]}
api("/projects/" + pid + "/report/csv", c=viewer, raw=True)
change(pid, "delete", viewer, 403, confirm=old["title"])
change(pid, "review", id="R001", review="", notes="cleared")
assert project(pid)["rows"][0]["review"] == ""
print("PASS project scopes, mixed bulk rollback, own task, audit, stale write, review reset")
original = b.HISTORY_PATH
b.HISTORY_PATH = root / "old.sqlite3"
if original.exists():
    with (
        closing(sqlite3.connect(original.as_uri() + "?mode=ro", uri=True)) as src,
        closing(sqlite3.connect(b.HISTORY_PATH)) as dst,
    ):
        src.backup(dst)
if not b.list_analyses():
    example = b.save_analysis("Test", "old", b.analyze(b.SAMPLE_DOC, "x", "test", "test")[1])
    b.save_task(example["id"], "Legacy task", "Xia", day, "Normal", "Done")
items = b.list_analyses()
legacy = next(b.load_analysis(r["id"]) for r in items if b.load_analysis(r["id"])["rows"])
lid = legacy["id"]
b.save_review(lid, legacy["rows"][0]["requirement_id"], b.GAP, "Legacy review note")
assert db.import_db(b.HISTORY_PATH) == len(items)
assert db.import_db(b.HISTORY_PATH) == 0
total = 0
for r in items:
    old = b.load_analysis(r["id"])
    new = project(r["id"])
    assert new["plan"] == (old["plan"] or {})
    assert new["rows"] == [dict(row, suggestion=b.next_action(row)) for row in old["rows"]]
    assert {t["id"]: t for t in new["tasks"]} == {
        t["id"]: {k: v for k, v in t.items() if k != "analysis_id"} for t in b.list_tasks(r["id"])
    }
    total += len(new["tasks"])
assert b"Legacy review note" in api("/projects/" + lid + "/report/csv", raw=True)
assert api("/projects/" + lid + "/report/pdf", raw=True).startswith(b"%PDF")
b.HISTORY_PATH = root / "extra.sqlite3"
n = b.save_analysis("No plan", "n", [])
with sqlite3.connect(b.HISTORY_PATH) as c:
    c.execute("INSERT INTO analysis_plans VALUES('orphan','{}')")
assert db.import_db(b.HISTORY_PATH) == 2
for i in [n["id"], "orphan"]:
    change(i, "staff")
    assert project(i)["plan"]["assignments"]
change(p2, "delete", confirm=project(p2)["title"])
api("/projects/" + p2, code=404)
print(
    f"PASS legacy copy {len(items)} projects, {total} tasks, reviewed row, repeat import, PDF/CSV, orphan, missing plan, delete"
)
