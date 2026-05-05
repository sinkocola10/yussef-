"""SQLite storage for conversation history."""
from __future__ import annotations

import sqlite3
import os
from datetime import datetime, timezone
from config import CHAT_DB_PATH

# هذا الكود هو بمثابة تعليمات لإنشاء "الدفتر" (قاعدة البيانات) الذي سنسجل فيه المحادثات
# نطلب منه أن ينشئ جدولين: واحد للمحادثات (conversations) وواحد للرسائل (messages) داخل المحادثة
_SCHEMA = """
CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
"""


# هذه الدالة البسيطة تعطينا الوقت الحالي لنعرف متى كتبت كل رسالة
def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


# نتأكد هنا أن المجلد الذي سنضع فيه الدفتر موجود فعلاً
def _ensure_dir() -> None:
    d = os.path.dirname(CHAT_DB_PATH)
    if d:
        os.makedirs(d, exist_ok=True)


# هذه الدالة لفتح الدفتر لأول مرة وتجهيز الصفحات
def init_db() -> None:
    _ensure_dir()
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        conn.executescript(_SCHEMA)


# عندما يبدأ المستخدم محادثة جديدة، نفتح له "صفحة جديدة" في الدفتر ونكتب عليها التاريخ
def create_conversation(user_id: int) -> int:
    now = _utc_now()
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        cur = conn.execute(
            "INSERT INTO conversations (user_id, created_at, updated_at) VALUES (?, ?, ?)",
            (user_id, now, now),
        )
        return cur.lastrowid # نرجع له رقم هذه الصفحة الجديدة


# هذه الدالة تتأكد أن هذه المحادثة (الصفحة) تخص هذا المستخدم فعلاً وليست لشخص آخر
def get_conversation(conversation_id: int, user_id: int) -> tuple[int, int] | None:
    """Return (conversation_id, user_id) if the conversation exists and belongs to user_id."""
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        row = conn.execute(
            "SELECT id, user_id FROM conversations WHERE id = ? AND user_id = ?",
            (conversation_id, user_id),
        ).fetchone()
    return (row[0], row[1]) if row else None


# هذه الدالة تجلب قائمة بكل المحادثات السابقة لتظهر في الشاشة
# ونأخذ أول سطر من كل محادثة كـ "عنوان" ليتذكر المستخدم عن ماذا كانت
def list_conversations(user_id: int) -> list[dict]:
    """Return conversations for user, ordered by updated_at desc. Each dict: id, updated_at, preview."""
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        rows = conn.execute(
            """
            SELECT c.id, c.updated_at,
                   (SELECT m.content FROM messages m WHERE m.conversation_id = c.id AND m.role = 'user' ORDER BY m.id LIMIT 1)
            FROM conversations c
            WHERE c.user_id = ?
            ORDER BY c.updated_at DESC
            """,
            (user_id,),
        ).fetchall()
    return [
        {"id": r[0], "updated_at": r[1], "preview": (r[2][:80] + "...") if (r[2] and len(r[2]) > 80) else (r[2] or "New conversation")}
        for r in rows
    ]


# هذه الدالة تقرأ آخر 20 رسالة من الدفتر لكي يتذكر الذكاء الاصطناعي الكلام الذي قاله في نفس الجلسة
def get_recent_messages(conversation_id: int, limit: int = 20) -> list[tuple[str, str]]:
    """Return (role, content) for the last `limit` messages in order."""
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        rows = conn.execute(
            """
            SELECT role, content FROM messages
            WHERE conversation_id = ?
            ORDER BY id DESC LIMIT ?
            """,
            (conversation_id, limit),
        ).fetchall()
    # Return in chronological order
    return [(r[0], r[1]) for r in reversed(rows)]


# هذه الدالة تجلب جميع الرسائل من البداية للنهاية إذا طلب المستخدم ذلك (لقراءة المحادثة كاملة)
def get_all_messages(conversation_id: int) -> list[dict]:
    """Return all messages for a conversation: id, role, content, created_at."""
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        rows = conn.execute(
            "SELECT id, role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY id",
            (conversation_id,),
        ).fetchall()
    return [{"id": r[0], "role": r[1], "content": r[2], "created_at": r[3]} for r in rows]


# عندما يكتب المستخدم أو الذكاء الاصطناعي رسالة، نستخدم هذه الدالة لتسجيلها في الدفتر مع كتابة التاريخ
def add_message(conversation_id: int, role: str, content: str) -> int:
    now = _utc_now()
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        cur = conn.execute(
            "INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?, ?, ?, ?)",
            (conversation_id, role, content, now),
        )
        # نحدث تاريخ المحادثة لنعرف متى كانت آخر مرة تكلمنا فيها
        conn.execute(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (now, conversation_id),
        )
        return cur.lastrowid


# هذه الدالة لتمزيق صفحة المحادثة من الدفتر (حذفها) إذا رغب المستخدم بذلك
def delete_conversation(conversation_id: int, user_id: int) -> bool:
    """Delete conversation if it belongs to user_id. Return True if deleted."""
    with sqlite3.connect(CHAT_DB_PATH) as conn:
        cur = conn.execute(
            "DELETE FROM conversations WHERE id = ? AND user_id = ?",
            (conversation_id, user_id),
        )
        return cur.rowcount > 0
