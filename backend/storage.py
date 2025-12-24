# backend/storage.py
import sqlite3
import os
import threading
import pandas as pd

DB_PATH = "data/ticks.db"
_lock = threading.Lock()

def init_db():
    os.makedirs("data", exist_ok=True)
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute("""
            CREATE TABLE IF NOT EXISTS ticks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp INTEGER,
                symbol TEXT,
                price REAL,
                qty REAL
            )
        """)
        conn.commit()
        conn.close()

def save_tick(tick: dict):
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute("INSERT INTO ticks (timestamp, symbol, price, qty) VALUES (?, ?, ?, ?)",
                  (int(tick["timestamp"]), tick["symbol"], float(tick["price"]), float(tick["qty"])))
        conn.commit()
        conn.close()

def fetch_ticks(symbol: str, since_ms: int = 0):
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        if since_ms:
            c.execute("SELECT timestamp, symbol, price, qty FROM ticks WHERE symbol=? AND timestamp>=? ORDER BY timestamp ASC", (symbol.upper(), since_ms))
        else:
            c.execute("SELECT timestamp, symbol, price, qty FROM ticks WHERE symbol=? ORDER BY timestamp ASC", (symbol.upper(),))
        rows = c.fetchall()
        conn.close()
    return rows

def fetch_ticks_df(symbol: str, since_ms: int = 0):
    rows = fetch_ticks(symbol, since_ms)
    if not rows:
        return pd.DataFrame(columns=["timestamp", "symbol", "price", "qty"])
    df = pd.DataFrame(rows, columns=["timestamp", "symbol", "price", "qty"])
    df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
    return df
