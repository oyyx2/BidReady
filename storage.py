"""Project aggregates, local identities and one-way legacy import."""

import json
import os
import secrets
import sqlite3
from contextlib import contextmanager, closing
from datetime import date, datetime, timezone
from pathlib import Path
from uuid import uuid4
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

load_dotenv()
from legacy import backend as b

DB = Path(os.getenv("BIDREADY_DB", "data/bidready.sqlite3")).resolve()
ZONE = ZoneInfo(os.getenv("BIDREADY_ZONE", "Asia/Shanghai")).key
PROFILES = {
    k: getattr(b, k)
    for k in (
        "COMPANY",
        "CSRC_RESULTS",
        "CASE_CLEARANCE",
        "COMPLIANCE_FIELDS",
        "CERTIFICATE_NAMES",
        "TEAM",
    )
}


def now():
    return datetime.now(timezone.utc).isoformat()


def today(zone):
    return datetime.now(ZoneInfo(zone)).date().isoformat()


def encode(value):
    return json.dumps(value, ensure_ascii=False)


@contextmanager
def connect(write=False):
    with closing(sqlite3.connect(DB, timeout=10)) as c:
        c.row_factory = sqlite3.Row
        c.execute("pragma foreign_keys=on")
        with c:
            c.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            yield c


def init():
    DB.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with connect(True) as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(
          name TEXT PRIMARY KEY, password TEXT NOT NULL, admin INTEGER NOT NULL, profile TEXT UNIQUE);
        CREATE TABLE IF NOT EXISTS sessions(
          token TEXT PRIMARY KEY, user TEXT REFERENCES users, expires INTEGER);
        CREATE TABLE IF NOT EXISTS projects(
          id TEXT PRIMARY KEY, version INTEGER DEFAULT 1, created_at TEXT, info TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS members(
          pid TEXT REFERENCES projects ON DELETE CASCADE, user TEXT REFERENCES users,
          role TEXT CHECK(role IN ('owner','member','viewer')), PRIMARY KEY(pid,user));
        CREATE TABLE IF NOT EXISTS tasks(
          id TEXT PRIMARY KEY, pid TEXT REFERENCES projects ON DELETE CASCADE, ref TEXT, data TEXT,
          UNIQUE(pid,ref));
        CREATE TABLE IF NOT EXISTS audit(
          id INTEGER PRIMARY KEY, pid TEXT REFERENCES projects ON DELETE CASCADE, actor TEXT,
          at TEXT, subject TEXT, changes TEXT);
        CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY, chat TEXT, embedding TEXT);
        CREATE TABLE IF NOT EXISTS model_credentials(endpoint TEXT PRIMARY KEY, secret BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS imports(id TEXT PRIMARY KEY);
        BEGIN IMMEDIATE;
        """)
        if not c.execute("SELECT 1 FROM users").fetchone():
            path = DB.with_suffix(".accounts")
            with path.open("x") as f:
                path.chmod(0o600)
                for user in ["admin", "owner", "member", "viewer"]:
                    pwd = secrets.token_urlsafe(12)
                    c.execute(
                        "INSERT INTO users VALUES(?,?,?,NULL)",
                        (user, generate_password_hash(pwd), user == "admin"),
                    )
                    print(user, pwd, file=f)
            print("Local account passwords:", path)
    DB.chmod(0o600)


def audit(c, pid, user, subject, old, new):
    delta = {k: [old.get(k), v] for k, v in new.items() if k not in old or old[k] != v}
    if delta:
        c.execute(
            "INSERT INTO audit(pid,actor,at,subject,changes) VALUES(?,?,?,?,?)",
            (pid, user, now(), subject, encode(delta)),
        )


def create(c, user, info, pid=None, created=None):
    pid = pid or uuid4().hex
    c.execute(
        "INSERT INTO projects(id,created_at,info) VALUES(?,?,?)",
        (pid, created or now(), encode(info)),
    )
    c.execute("INSERT INTO members VALUES(?,?,?)", (pid, user, "owner"))
    return pid


def planning(name, parts, title="", zone=ZONE):
    ZoneInfo(zone)
    plan = b.tender_plan(parts, [])
    return dict(
        title=title or name,
        filename=name,
        zone=zone,
        parts=parts,
        rows=[],
        plan=plan,
        target=(plan.get("deadline") or {}).get("date"),
    )


def tasks(c, pid):
    return [json.loads(r[0]) for r in c.execute("SELECT data FROM tasks WHERE pid=?", (pid,))]


def save_task(c, pid, user, task, old=None):
    if old is None:
        task = (
            dict(owner="", due_date=None, status="To do", requirement_id=None, id=uuid4().hex)
            | task
        )
        c.execute(
            "INSERT INTO tasks VALUES(?,?,?,?)",
            (task["id"], pid, task["requirement_id"], encode(task)),
        )
    else:
        c.execute("UPDATE tasks SET data=? WHERE id=? AND pid=?", (encode(task), task["id"], pid))
    audit(c, pid, user, task["id"], old or {}, task)
    return task


def preview(info, existing, follow=False):
    rows = info["rows"]
    if follow:
        proposed = [
            dict(
                requirement_id=r["requirement_id"],
                title=b.next_action(r),
                priority="High"
                if r["requirement_type"] == "Mandatory" or b.status(r) == b.GAP
                else "Normal",
                owner="",
                due_date=None,
            )
            for r in rows
            if b.status(r) != b.MATCH
        ]
    elif info["target"]:
        proposed = b.planned_timeline(info["plan"], date.fromisoformat(info["target"]), rows)
    else:
        return []
    by_ref = {t["requirement_id"]: t for t in existing}
    result = []
    for item in proposed:
        old = by_ref.get(item["requirement_id"])
        current = old.copy() if old else item
        if old and not follow and old["status"] != "Done":
            for k in ("owner", "due_date"):
                if not current[k] and item[k]:
                    current[k] = item[k]
        result.append(("add" if not old else "keep" if current == old else "fill", current, old))
    return result


def import_db(path, owner="admin"):
    src = Path(path).expanduser().resolve(strict=True)
    if src == DB:
        raise ValueError("Use a separate legacy database")
    count = 0
    with closing(sqlite3.connect(src.as_uri() + "?mode=ro", uri=True)) as old, connect(True) as c:
        old.row_factory = sqlite3.Row
        old.execute("BEGIN")
        tables = {r[0] for r in old.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        plans = (
            {r[0]: json.loads(r[1]) for r in old.execute("SELECT * FROM analysis_plans")}
            if "analysis_plans" in tables
            else {}
        )
        projects = (
            {r["id"]: dict(r) for r in old.execute("SELECT * FROM analyses")}
            if "analyses" in tables
            else {}
        )
        for pid in projects.keys() | plans.keys():
            if c.execute("SELECT 1 FROM imports WHERE id=?", (pid,)).fetchone():
                continue
            row = projects.get(pid, {})
            plan = plans.get(pid) or {}
            rows = json.loads(row.get("rows_json", "[]"))
            for r in rows:
                r.setdefault("review", "")
                r.setdefault("notes", "")
            name = row.get("filename", "Legacy draft")
            info = dict(
                title=row.get("title", name),
                filename=name,
                zone=ZONE,
                parts={},
                rows=rows,
                plan=plan,
                target=plan.get("target") or (plan.get("deadline") or {}).get("date"),
            )
            create(c, owner, info, pid, row.get("created_at"))
            if "tasks" in tables:
                for task in old.execute("SELECT * FROM tasks WHERE analysis_id=?", (pid,)):
                    t = dict(task)
                    t.pop("analysis_id")
                    save_task(c, pid, "import", t)
            c.execute("INSERT INTO imports VALUES(?)", (pid,))
            count += 1
    return count
