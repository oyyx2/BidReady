"""BidReady local web app. One process handles browser sessions and extraction jobs."""

import argparse
import hashlib
import json
import logging
import os
import secrets
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from threading import Lock
from urllib.parse import urlsplit
from zoneinfo import ZoneInfoNotFoundError

from flask import Flask, request, g, abort, jsonify, Response
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash
import storage as db
import model_keys
import personal_agent
from legacy import backend as b

app = Flask(__name__)
app.json.sort_keys = False
app.config.update(MAX_CONTENT_LENGTH=21 * 1024**2)
logging.getLogger("werkzeug").setLevel(logging.ERROR)
pool = ThreadPoolExecutor(max_workers=3)
pdf_lock = Lock()
jobs = {}
CONFLICT = "项目已被更新。请刷新并核对最新内容后再保存。"
MISSING = "请管理员在模型设置中填写 API Key 或配置 LLM_API_KEY。"


def check(ok, msg="输入无效", code=400):
    if not ok:
        abort(code, description=msg)


def token():
    return hashlib.sha256(request.cookies.get("bidready", "").encode()).hexdigest()


def clean(value, key=None):
    key = key or os.getenv("LLM_API_KEY", "")
    return value.replace(key, "[redacted]") if key else value


@app.errorhandler(Exception)
def error(exc):
    if isinstance(exc, HTTPException):
        return jsonify(
            error="文件过大，请上传不超过 20 MB 的文件" if exc.code == 413 else exc.description
        ), exc.code
    if isinstance(exc, b.ReviewError):
        return jsonify(error=clean(str(exc))), 400
    if isinstance(exc, sqlite3.IntegrityError):
        return jsonify(error="该档案已有账号关联，请先解除原关联。"), 409
    return jsonify(error="操作未完成，请检查输入和本地服务后重试。"), 500


@app.after_request
def protect(res):
    res.headers.update(
        {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        }
    )
    return res


@app.before_request
def auth():
    if not request.path.startswith("/api/"):
        return
    if request.method != "GET":
        check(request.headers.get("X-BidReady") == "1", "请求来源无效", 403)
    if request.path == "/api/login":
        return
    with db.connect() as c:
        r = c.execute(
            "SELECT name,admin,profile FROM users JOIN sessions ON name=user WHERE token=? AND expires>?",
            (token(), time.time()),
        ).fetchone()
        check(r, "请登录", 401)
        g.user = dict(r)
        g.name = r["name"]


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.post("/api/login")
def login():
    d = request.get_json()
    with db.connect() as c:
        user = c.execute("SELECT * FROM users WHERE name=?", (d["name"],)).fetchone()
    check(user and check_password_hash(user["password"], d["password"]), "账号或密码错误", 401)
    raw = secrets.token_urlsafe(32)
    with db.connect(True) as c:
        c.execute("DELETE FROM sessions WHERE expires<=? OR token=?", (time.time(), token()))
        c.execute(
            "INSERT INTO sessions VALUES(?,?,?)",
            (hashlib.sha256(raw.encode()).hexdigest(), user["name"], time.time() + 43200),
        )
    res = jsonify(ok=True)
    res.set_cookie(
        "bidready", raw, httponly=True, samesite="Strict", secure=request.is_secure, max_age=43200
    )
    return res


@app.post("/api/logout")
def logout():
    with db.connect(True) as c:
        c.execute("DELETE FROM sessions WHERE token=?", (token(),))
    res = jsonify(ok=True)
    res.delete_cookie("bidready")
    return res


@app.get("/api/me")
def me():
    return jsonify(user=g.user, profiles=db.PROFILES, sample=b.SAMPLE_DOC, zone=db.ZONE)


def admin():
    check(g.user["admin"], "仅管理员可操作", 403)


def settings(c):
    r = c.execute("SELECT chat,embedding FROM config").fetchone()
    return (
        dict(r)
        if r
        else dict(
            chat=os.getenv("LLM_MODEL", "gpt-4.1-mini"),
            embedding=os.getenv("EMBEDDING_MODEL", "text-embedding-3-small"),
        )
    )


@app.route("/api/settings", methods=["GET", "POST"])
def config():
    admin()
    with db.connect(request.method == "POST") as c:
        if request.method == "POST":
            d = request.get_json()
            if "profile" in d:
                check(not d["profile"] or d["profile"] in [p["name"] for p in b.TEAM])
                check(
                    c.execute(
                        "UPDATE users SET profile=? WHERE name=?", (d["profile"] or None, d["user"])
                    ).rowcount
                )
            elif d.get("clear_key") is True:
                model_keys.clear(c)
            else:
                chat, embedding = d["chat"].strip(), d["embedding"].strip()
                check(chat and embedding)
                key = model_keys.validate(d.get("api_key", ""))
                active = key or model_keys.resolve(c)
                check(
                    not active or all(active not in model for model in (chat, embedding)),
                    "请将 API Key 填入专用输入框。",
                )
                if key:
                    model_keys.save(c, key)
                c.execute(
                    "INSERT OR REPLACE INTO config VALUES(1,?,?)",
                    (chat, embedding),
                )
        source = model_keys.source(c)
        return jsonify(
            **settings(c),
            configured=source != "none",
            key_source=source,
            host=urlsplit(b.BASE).hostname,
            users=[dict(r) for r in c.execute("SELECT name,profile FROM users")],
        )


@app.route("/api/models", methods=["GET", "POST"])
def models():
    admin()
    # A newly entered key may be tested without replacing the saved one.
    key = model_keys.validate(request.json.get("api_key", "")) if request.method == "POST" else ""
    if not key:
        with db.connect() as c:
            key = model_keys.resolve(c)
    check(key, MISSING)
    try:
        return jsonify([clean(x, key) for x in b.models(key)])
    except b.ReviewError as exc:
        raise b.ReviewError(clean(str(exc), key)) from None


def access(c, pid, owner=False, version=None):
    r = c.execute(
        "SELECT p.*,m.role FROM projects p JOIN members m ON p.id=m.pid WHERE pid=? AND user=?",
        (pid, g.name),
    ).fetchone()
    check(r, "项目不存在或无权访问", 404)
    check(not owner or r["role"] == "owner", "仅项目负责人可操作", 403)
    if version is not None:
        check(version == r["version"], CONFLICT, 409)
    return r, json.loads(r["info"])


@app.get("/api/projects")
def projects():
    query = request.args.get("q", "").casefold()
    out = []
    with db.connect() as c:
        for r in c.execute(
            "SELECT p.*,role FROM projects p JOIN members m ON p.id=m.pid WHERE user=? ORDER BY created_at DESC",
            (g.name,),
        ):
            info = json.loads(r["info"])
            if query in (info["title"] + " " + info["filename"]).casefold():
                tasks = db.tasks(c, r["id"])
                out.append(
                    dict(
                        id=r["id"],
                        role=r["role"],
                        created=r["created_at"],
                        title=info["title"],
                        filename=info["filename"],
                        target=info["target"],
                        analyzed=bool(info["rows"]),
                        done=sum(t["status"] == "Done" for t in tasks),
                        total=len(tasks),
                    )
                )
    return jsonify(out)


def document():
    if request.form.get("sample") == "1":
        return "Harbor Transit • Simulated Data", b.SAMPLE_DOC
    f = request.files.get("file")
    check(f and f.filename, "请选择文件")
    with pdf_lock:
        return f.filename, b.parse(f.filename, f.read())


@app.post("/api/preview")
def preview():
    return jsonify(parts=document()[1])


@app.post("/api/projects")
def create():
    name, parts = document()
    try:
        info = db.planning(
            name, parts, request.form.get("title", "").strip(), request.form.get("zone") or db.ZONE
        )
    except (ZoneInfoNotFoundError, ValueError):
        abort(400, "请使用有效的 IANA 时区")
    with db.connect(True) as c:
        if request.form.get("reuse") == "1":
            for r in c.execute(
                "SELECT id,info FROM projects JOIN members ON id=pid WHERE user=? AND role='owner' ORDER BY created_at DESC",
                (g.name,),
            ):
                saved = json.loads(r["info"])
                if saved["parts"] == parts and not saved["rows"]:
                    return jsonify(id=r["id"])
        return jsonify(id=db.create(c, g.name, info))


@app.get("/api/projects/<pid>")
def detail(pid):
    with db.connect() as c:
        r, info = access(c, pid)
        tasks = db.tasks(c, pid)
        members = [
            dict(m)
            for m in c.execute(
                "SELECT user,profile,role FROM members JOIN users ON user=name WHERE pid=?", (pid,)
            )
        ]
        users = (
            [dict(u) for u in c.execute("SELECT name,profile FROM users")]
            if r["role"] == "owner"
            else []
        )
    proposed = [dict(t, change=k) for k, t, _ in db.preview(info, tasks)]
    for row in info["rows"]:
        row["suggestion"] = b.next_action(row)
    return jsonify(
        **info,
        id=pid,
        role=r["role"],
        version=r["version"],
        created=r["created_at"],
        today=db.today(info["zone"]),
        tasks=tasks,
        members=members,
        users=users,
        preview=proposed,
        summary=b.summary(info["rows"]),
    )


@app.get("/api/projects/<pid>/audit")
def history(pid):
    with db.connect() as c:
        access(c, pid)
        return jsonify(
            [
                dict(r, changes=json.loads(r["changes"]))
                for r in c.execute("SELECT * FROM audit WHERE pid=? ORDER BY id DESC", (pid,))
            ]
        )


def valid_day(value):
    if not value:
        return None
    try:
        d = date.fromisoformat(value)
        check(2000 <= d.year <= 2100, "日期须在 2000 至 2100 年之间")
        return d.isoformat()
    except (TypeError, ValueError):
        abort(400, "日期无效")


def update_tasks(c, pid, role, existing, d):
    patch = d["patch"]
    ids = d.get("ids", [])
    check(patch and patch.keys() <= {"title", "owner", "due_date", "status", "priority"})
    check(
        role == "owner" or (role == "member" and ids and set(patch) == {"status"}),
        "没有调整权限",
        403,
    )
    if "due_date" in patch:
        patch["due_date"] = valid_day(patch["due_date"])
    if "owner" in patch:
        patch["owner"] = patch["owner"].strip()
    if "title" in patch:
        patch["title"] = patch["title"].strip()
        check(patch["title"], "请输入任务标题")
    check(
        patch.get("priority", "Normal") in b.TASK_PRIORITIES
        and patch.get("status", "To do") in b.TASK_STATUSES
    )
    if not ids:
        check(patch.get("title"))
        db.save_task(c, pid, g.name, dict(priority="Normal") | patch)
        return
    by_id = {t["id"]: t for t in existing}
    for tid in set(ids):
        t = by_id.get(tid)
        check(t, "任务不存在", 404)
        check(
            role == "owner"
            or (t["owner"] and (t["owner"] == "@" + g.name or t["owner"] == g.user["profile"])),
            "只能更新本人任务",
            403,
        )
        db.save_task(c, pid, g.name, t | patch, t)


@app.post("/api/projects/<pid>")
def edit(pid):
    d = request.get_json()
    op = d["op"]
    count = 0
    with db.connect(True) as c:
        r, info = access(c, pid, op != "task", d.get("version") or -1)
        existing = db.tasks(c, pid)
        if op == "task":
            update_tasks(c, pid, r["role"], existing, d)
        elif op in ("apply", "follow"):
            check(op == "follow" or info["target"], "请先保存计划目标")
            for kind, t, old in db.preview(info, existing, op == "follow"):
                if kind != "keep":
                    db.save_task(c, pid, g.name, t, old)
                    count += 1
        elif op == "target":
            info["target"] = valid_day(d["target"])
        elif op == "staff":
            plan = info["plan"]
            plan.update(b.staffing_plan(plan.get("products", []), info["rows"]))
        elif op == "review":
            row = next((x for x in info["rows"] if x["requirement_id"] == d["id"]), None)
            check(row and d["review"] in ("", *b.STATUSES))
            check(
                not d["review"] or d["review"] == row["ai"] or d["notes"].strip(),
                "改变 AI 结论时必须填写理由或证据",
            )
            delta = dict(review=d["review"], notes=d["notes"].strip())
            db.audit(c, pid, g.name, d["id"], row, delta)
            row.update(delta)
        elif op == "member":
            check(d["user"] != g.name and d["role"] in ("member", "viewer", ""))
            check(c.execute("SELECT 1 FROM users WHERE name=?", (d["user"],)).fetchone())
            c.execute("DELETE FROM members WHERE pid=? AND user=?", (pid, d["user"]))
            if d["role"]:
                c.execute("INSERT INTO members VALUES(?,?,?)", (pid, d["user"], d["role"]))
        elif op == "delete":
            check(d.get("confirm") == info["title"], "请核对项目名称")
            c.execute("DELETE FROM projects WHERE id=?", (pid,))
            return jsonify(ok=True)
        else:
            abort(400)
        c.execute("UPDATE projects SET info=?,version=version+1 WHERE id=?", (db.encode(info), pid))
    return jsonify(count=count)


def analyze(job, pid, version, info, config, key):
    def progress(label):
        job["message"] = label

    try:
        title, rows = b.analyze(info["parts"], key, config["chat"], config["embedding"], progress)
        info.update(rows=rows, plan=b.tender_plan(info["parts"], rows), analyzed_at=db.now())
        if info["title"] == info["filename"] and title != "Project title unavailable":
            info["title"] = title
        with db.connect(True) as c:
            if not c.execute(
                "UPDATE projects SET info=?,version=version+1 WHERE id=? AND version=?",
                (db.encode(info), pid, version),
            ).rowcount:
                raise b.ReviewError(CONFLICT)
        job.update(state="done", message="分析完成")
    except b.ReviewError as e:
        job.update(state="error", message=clean(str(e), key))
    except Exception:
        job.update(state="error", message="分析失败，请检查模型配置并重试。原有记录已保留。")


@app.route("/api/projects/<pid>/analysis", methods=["GET", "POST"])
def analysis(pid):
    with db.connect() as c:
        r, info = access(c, pid, True)
        if request.method == "GET":
            return jsonify(jobs.get(pid, dict(state="idle")))
        check(request.json.get("version") == r["version"], CONFLICT, 409)
        check(info["parts"], "历史记录未保留全文，请用原文件新建项目。")
        check(not info["rows"], "已有分析，重新分析请新建独立项目以保留复核记录。")
        key = model_keys.resolve(c)
        check(key, MISSING)
        config = settings(c)
    if jobs.get(pid, {}).get("state") != "running":
        jobs[pid] = dict(state="running", message="正在读取标书…")
        pool.submit(analyze, jobs[pid], pid, r["version"], info, config, key)
    return jsonify(jobs[pid])


@app.get("/api/projects/<pid>/personal-agent")
def personal_agent_export(pid):
    """Download a read-only work pack for the signed-in account/profile only."""
    with db.connect() as c:
        r, info = access(c, pid)
        check(r["role"] in ("owner", "member"), "只读成员不能导出个人 Agent 工作包", 403)
        packet = personal_agent.pack(info, db.tasks(c, pid), g.name, g.user["profile"])
        check(packet["tasks"], "暂无本人未完成任务", 404)
    lang = "en" if request.args.get("lang") == "en" else "zh"
    return Response(
        personal_agent.markdown(packet, lang),
        mimetype="text/markdown",
        headers={"Content-Disposition": "attachment; filename=BidReady-Personal-Agent.md"},
    )


@app.get("/api/projects/<pid>/report/<fmt>")
def report(pid, fmt):
    with db.connect() as c:
        r, info = access(c, pid)
        tasks = db.tasks(c, pid)
    args = (info["title"], info["filename"], info["rows"])
    check(info["rows"] and fmt in ("pdf", "csv", "md"), "暂无完整报告")
    if fmt == "pdf":
        try:
            with pdf_lock:
                content = b.pdf_report(
                    *args, info.get("analyzed_at", r["created_at"]), tasks, info["plan"]
                )
        except Exception:
            abort(422, "PDF 生成失败，请下载 CSV 或 Markdown。")
    else:
        content = b.reports(*args)[fmt == "md"]
    return Response(
        content,
        mimetype={"csv": "text/csv", "md": "text/markdown", "pdf": "application/pdf"}[fmt],
        headers={"Content-Disposition": "attachment; filename=BidReady." + fmt},
    )


def demo():
    day = date.fromisoformat(db.today(db.ZONE))
    target = day + timedelta(days=9)
    parts = {
        "Paragraph 1": "海港交通集团 2026 年公司债承销项目 · Simulated Data",
        "Paragraph 2": f"投标截止时间为 {target} 17:00 北京时间。",
        "Paragraph 3": b.SAMPLE_DOC["Paragraph 3"],
    }
    with db.connect(True) as c:
        if c.execute("SELECT 1 FROM projects").fetchone():
            return
        info = db.planning("Harbor • Simulated Data", parts, "海港交通集团 2026 年公司债承销项目")
        pid = db.create(c, "admin", info)
        for i, (title, name, offset, priority, status) in enumerate(
            [
                ("确认投标主体资质与授权范围", "Xia", -1, "High", "In progress"),
                ("核对发行人近三年财务报表", "Phillip", 0, "High", "In progress"),
                ("整理项目尽职调查清单", "Phillip", 0, "Normal", "To do"),
                ("收集同类公司债发行案例", "Jonathan", 0, "Normal", "Done"),
                ("复核承销团队资质及证明材料", "Xia", 0, "High", "To do"),
                ("提交合规声明与评级证明", "Compliance", 1, "High", "To do"),
                ("更新承销方案与报价测算", "Ouyang", 1, "Normal", "To do"),
                ("安排内部签核会议", "James", 3, "Normal", "To do"),
                ("整理投标文件目录", "", None, "Low", "To do"),
            ]
        ):
            db.save_task(
                c,
                pid,
                "demo",
                dict(
                    title=title,
                    owner=name,
                    due_date=None if offset is None else (day + timedelta(days=offset)).isoformat(),
                    priority=priority,
                    status=status,
                    requirement_id=[
                        "@eligibility",
                        "@financial",
                        None,
                        "@team",
                        None,
                        "@compliance",
                        "@draft",
                        "@signoff",
                        None,
                    ][i],
                ),
            )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "command", nargs="?", choices=["serve", "init", "import", "demo"], default="serve"
    )
    parser.add_argument("path", nargs="?", default="~/.bidready/history.sqlite3")
    parser.add_argument("--owner", default="admin")
    args = parser.parse_args()
    db.init()
    if args.command == "serve":
        app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5188")), threaded=True)
    elif args.command == "import":
        print("Imported projects:", db.import_db(args.path, args.owner))
    elif args.command == "demo":
        demo()
