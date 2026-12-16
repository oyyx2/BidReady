"""Server-only API key storage. Encrypt credentials separately from model preferences."""

import hashlib
import os
from cryptography.fernet import Fernet, InvalidToken

import storage as db
from legacy import backend as b


def cipher(create=False):
    # Writes happen within a SQLite IMMEDIATE transaction.
    path = db.DB.with_suffix(".fernet")
    if create and not path.exists():
        with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f:
            f.write(Fernet.generate_key())
    return Fernet(path.read_bytes())


def endpoint_id():
    return hashlib.sha256(b.BASE.encode()).hexdigest()


def source(c):
    if c.execute("SELECT 1 FROM model_credentials WHERE endpoint=?", (endpoint_id(),)).fetchone():
        return "saved"
    return "environment" if os.getenv("LLM_API_KEY", "").strip() else "none"


def resolve(c):
    row = c.execute(
        "SELECT secret FROM model_credentials WHERE endpoint=?", (endpoint_id(),)
    ).fetchone()
    if not row:
        return os.getenv("LLM_API_KEY", "").strip()
    try:
        return cipher().decrypt(row[0]).decode()
    except (InvalidToken, OSError, ValueError):
        raise b.ReviewError("无法读取已保存的密钥，请在模型设置中重新配置。") from None


def validate(value):
    if (
        not isinstance(value, str)
        or len(value) > 4096
        or any(not 33 <= ord(ch) <= 126 for ch in value.strip())
    ):
        raise b.ReviewError("API Key 格式无效，请检查空格和换行。")
    return value.strip()


def save(c, key):
    encrypted = cipher(create=True).encrypt(key.encode())
    c.execute(
        "INSERT OR REPLACE INTO model_credentials(endpoint, secret) VALUES(?,?)",
        (endpoint_id(), encrypted),
    )


def clear(c):
    c.execute("DELETE FROM model_credentials WHERE endpoint=?", (endpoint_id(),))
