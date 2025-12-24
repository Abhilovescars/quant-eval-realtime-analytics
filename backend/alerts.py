# backend/alerts.py
import sqlite3
import os
import threading
import time
import asyncio
from typing import List, Dict, Any, Optional
from storage import DB_PATH, fetch_ticks_df
from analytics import compute_pair_analytics

# use same DB directory as storage; create alerts tables in same DB for simplicity
ALERTS_TABLE = "alerts"
HISTORY_TABLE = "alert_history"
_lock = threading.Lock()

def init_alerts_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(f"""
            CREATE TABLE IF NOT EXISTS {ALERTS_TABLE} (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                field TEXT,    -- 'latest_z' or 'latest_spread' or 'rolling_corr_latest'
                operator TEXT, -- '>', '<', '>=', '<=', '=='
                value REAL,
                sym_x TEXT,
                sym_y TEXT,
                timeframe TEXT,
                window INTEGER,
                enabled INTEGER DEFAULT 1,
                cooldown_ms INTEGER DEFAULT 60000,
                last_triggered_ms INTEGER
            )
        """)
        c.execute(f"""
            CREATE TABLE IF NOT EXISTS {HISTORY_TABLE} (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alert_id INTEGER,
                timestamp_ms INTEGER,
                observed_value REAL
            )
        """)
        conn.commit()
        conn.close()

def create_alert(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    payload expected keys:
    - name, field, operator, value, sym_x, sym_y, timeframe, window, cooldown_ms (optional)
    """
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(
            f"INSERT INTO {ALERTS_TABLE} (name, field, operator, value, sym_x, sym_y, timeframe, window, enabled, cooldown_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                payload.get("name"),
                payload.get("field"),
                payload.get("operator"),
                float(payload.get("value")),
                payload.get("sym_x"),
                payload.get("sym_y"),
                payload.get("timeframe", "1s"),
                int(payload.get("window", 300)),
                1,
                int(payload.get("cooldown_ms", 60000))
            )
        )
        aid = c.lastrowid
        conn.commit()
        conn.close()
    return get_alert(aid)

def get_alert(alert_id: int) -> Optional[Dict[str, Any]]:
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(f"SELECT id,name,field,operator,value,sym_x,sym_y,timeframe,window,enabled,cooldown_ms,last_triggered_ms FROM {ALERTS_TABLE} WHERE id=?", (alert_id,))
        row = c.fetchone()
        conn.close()
    if not row:
        return None
    keys = ["id","name","field","operator","value","sym_x","sym_y","timeframe","window","enabled","cooldown_ms","last_triggered_ms"]
    return dict(zip(keys, row))

def list_alerts() -> List[Dict[str, Any]]:
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(f"SELECT id,name,field,operator,value,sym_x,sym_y,timeframe,window,enabled,cooldown_ms,last_triggered_ms FROM {ALERTS_TABLE} ORDER BY id DESC")
        rows = c.fetchall()
        conn.close()
    keys = ["id","name","field","operator","value","sym_x","sym_y","timeframe","window","enabled","cooldown_ms","last_triggered_ms"]
    return [dict(zip(keys, r)) for r in rows]

def delete_alert(alert_id: int) -> bool:
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(f"DELETE FROM {ALERTS_TABLE} WHERE id=?", (alert_id,))
        changed = c.rowcount
        conn.commit()
        conn.close()
    return changed > 0

def record_alert_history(alert_id: int, timestamp_ms: int, observed_value: float):
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(f"INSERT INTO {HISTORY_TABLE} (alert_id, timestamp_ms, observed_value) VALUES (?, ?, ?)", (alert_id, int(timestamp_ms), float(observed_value)))
        conn.commit()
        conn.close()

def list_alert_history(alert_id: Optional[int] = None, limit: int = 200) -> List[Dict[str, Any]]:
    with _lock:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        if alert_id:
            c.execute(f"SELECT id,alert_id,timestamp_ms,observed_value FROM {HISTORY_TABLE} WHERE alert_id=? ORDER BY id DESC LIMIT ?", (alert_id, limit))
        else:
            c.execute(f"SELECT id,alert_id,timestamp_ms,observed_value FROM {HISTORY_TABLE} ORDER BY id DESC LIMIT ?", (limit,))
        rows = c.fetchall()
        conn.close()
    keys = ["id","alert_id","timestamp_ms","observed_value"]
    return [dict(zip(keys, r)) for r in rows]

# helper to evaluate operator
def check_condition(observed: float, operator: str, threshold: float) -> bool:
    try:
        if operator == ">":
            return observed > threshold
        if operator == "<":
            return observed < threshold
        if operator == ">=":
            return observed >= threshold
        if operator == "<=":
            return observed <= threshold
        if operator == "==":
            return observed == threshold
    except Exception:
        return False
    return False

async def evaluate_alert_rule(rule: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Evaluate a single rule by computing the pair analytics for the pair.
    Returns payload dict if triggered, else None.
    """
    try:
        # fetch ticks as dataframes
        df_x = fetch_ticks_df(rule["sym_x"])
        df_y = fetch_ticks_df(rule["sym_y"])
        if df_x.empty or df_y.empty:
            return None
        # compute analytics in threadpool (analytics is CPU-bound/pandas)
        loop = asyncio.get_running_loop()
        out = await loop.run_in_executor(None, compute_pair_analytics, df_x, df_y, rule.get("timeframe", "1s"), int(rule.get("window", 300)))
        if not out:
            return None
        # pick observed field
        field = rule.get("field")
        observed = None
        if field == "latest_z":
            observed = out.get("latest_z", None)
        elif field == "latest_spread":
            observed = out.get("latest_spread", None)
        elif field == "rolling_corr_latest":
            observed = out.get("rolling_corr_latest", None)
        else:
            # unknown field
            return None
        if observed is None:
            return None
        if check_condition(observed, rule.get("operator"), float(rule.get("value"))):
            return {
                "alert_id": rule["id"],
                "name": rule.get("name"),
                "sym_x": rule.get("sym_x"),
                "sym_y": rule.get("sym_y"),
                "field": field,
                "operator": rule.get("operator"),
                "threshold": rule.get("value"),
                "observed": observed,
                "timeframe": rule.get("timeframe"),
                "window": rule.get("window"),
                "timestamp_ms": int(time.time() * 1000)
            }
    except Exception as e:
        # swallow errors to avoid crashing loop
        print("evaluate_alert_rule error:", e)
    return None

async def start_alerts_monitor(sio, poll_interval: float = 2.0):
    """
    Background task that runs continuously, evaluating enabled alerts every poll_interval seconds.
    Emits 'alert' events via socketio when rules trigger.
    """
    print("Starting alerts monitor (poll interval:", poll_interval, "s)")
    while True:
        try:
            rules = list_alerts()
            now_ms = int(time.time() * 1000)
            for r in rules:
                if not r.get("enabled", 1):
                    continue
                # enforce cooldown
                last = r.get("last_triggered_ms")
                cooldown = r.get("cooldown_ms") or 60000
                if last and (now_ms - int(last) < int(cooldown)):
                    continue
                # evaluate rule
                payload = await evaluate_alert_rule(r)
                if payload:
                    # record history and update last_triggered_ms atomically
                    record_alert_history(r["id"], payload["timestamp_ms"], float(payload["observed"]))
                    with _lock:
                        conn = sqlite3.connect(DB_PATH)
                        c = conn.cursor()
                        c.execute(f"UPDATE {ALERTS_TABLE} SET last_triggered_ms=? WHERE id=?", (payload["timestamp_ms"], r["id"]))
                        conn.commit()
                        conn.close()
                    # emit event to all connected clients
                    try:
                        await sio.emit("alert", payload)
                    except Exception:
                        # If emit fails in async context, print and continue
                        print("Failed to emit alert via socketio")
        except Exception as e:
            print("alerts monitor loop error:", e)
        await asyncio.sleep(poll_interval)
