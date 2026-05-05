import os

TIJ_AUTH_URL = os.getenv("TIJ_AUTH_URL", "http://localhost:8080").rstrip("/")
TIJ_API_URL = os.getenv("TIJ_API_URL", "http://localhost:9000").rstrip("/")
GEMINI_PRO_API_KEY = os.getenv("GEMINI_PRO_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
PORT = int(os.getenv("PORT", "8000"))
CHAT_DB_PATH = os.getenv("CHAT_DB_PATH", os.path.join(os.path.dirname(__file__), "data", "chat.db"))
