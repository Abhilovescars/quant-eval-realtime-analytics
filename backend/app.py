# backend/app.py
import asyncio
import json
import os
from fastapi import FastAPI, UploadFile, File, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import socketio
from starlette.responses import JSONResponse, StreamingResponse
from ingestion import start_ingestors
from storage import init_db, save_tick, fetch_ticks_df
from analytics import compute_resampled, compute_pair_analytics
import io
import csv
import alerts
import time
from fastapi import Query
import asyncio
from fastapi import Body
import pandas as pd
# Socket.IO server
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
asgi_app = socketio.ASGIApp(sio, other_asgi_app=app)

# config
BINANCE_SYMBOLS = os.environ.get("BINANCE_SYMBOLS", "btcusdt,ethusdt").split(",")

@app.on_event("startup")
async def startup_event():
    # init DBs
    init_db()
    alerts.init_alerts_db()
    # start Binance ingestion background tasks
    asyncio.create_task(start_ingestors(sio, BINANCE_SYMBOLS))
    # start alerts monitor background task
    asyncio.create_task(alerts.start_alerts_monitor(sio, poll_interval=2.0))

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/ticks")
async def get_ticks(symbol: str, since_ms: int = 0):
    """
    Return stored ticks as JSON; since_ms is epoch ms
    """
    df = fetch_ticks_df(symbol, since_ms)
    return JSONResponse(content=json.loads(df.to_json(orient="records", date_unit="ms")))

@app.get("/resample")
async def resample_api(symbol: str, timeframe: str = "1s", window: int = 60):
    """
    timeframe: '1s','1min','5min'
    """
    df = fetch_ticks_df(symbol)
    if df.empty:
        return {"error": "no data"}
    res = compute_resampled(df, timeframe)
    res = res.reset_index()
    return JSONResponse(content=json.loads(res.to_json(orient="records", date_unit="ms")))

@app.get("/pair_analytics")
async def pair_analytics_api(sym_x: str, sym_y: str, timeframe: str = "1s", window: int = 300):
    """
    Backwards-compatible endpoint: returns summary scalars (hedge_beta, latest_z, etc.)
    """
    df_x = fetch_ticks_df(sym_x)
    df_y = fetch_ticks_df(sym_y)
    if df_x.empty or df_y.empty:
        return {"error":"insufficient data"}
    out = compute_pair_analytics(df_x, df_y, timeframe=timeframe, window=window)
    # convert numpy types where necessary
    import json as _json
    def convert(o):
        try:
            import numpy as _np
            if isinstance(o, _np.generic):
                return o.item()
        except Exception:
            pass
        return o
    return JSONResponse(content=json.loads(_json.dumps(out, default=convert)))

@app.get("/pair_analytics_full")
async def pair_analytics_full(sym_x: str, sym_y: str, timeframe: str = "1s", window: int = 300):
    """
    Returns the full timestamped series for spread and zscore along with scalars.
    Use this endpoint to fetch data for plotting the pair analytics page.
    """
    df_x = fetch_ticks_df(sym_x)
    df_y = fetch_ticks_df(sym_y)
    if df_x.empty or df_y.empty:
        return {"error":"insufficient data"}
    out = compute_pair_analytics(df_x, df_y, timeframe=timeframe, window=window)
    return JSONResponse(content=out)

@app.get("/pair_analytics_csv")
async def pair_analytics_csv(sym_x: str, sym_y: str, timeframe: str = "1s", window: int = 300):
    """
    Returns CSV with columns: timestamp(ms), spread, zscore, rolling_corr
    """
    df_x = fetch_ticks_df(sym_x)
    df_y = fetch_ticks_df(sym_y)
    if df_x.empty or df_y.empty:
        return Response(content="insufficient data", status_code=400)

    out = compute_pair_analytics(df_x, df_y, timeframe=timeframe, window=window)
    # We'll combine the three series into rows by timestamp
    spread_map = {item['timestamp']: item['value'] for item in out.get('spread_series', [])}
    z_map = {item['timestamp']: item['value'] for item in out.get('z_series', [])}
    corr_map = {item['timestamp']: item['value'] for item in out.get('rolling_corr_series', [])}
    ts_all = sorted(set(list(spread_map.keys()) + list(z_map.keys()) + list(corr_map.keys())))
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["timestamp_ms","spread","zscore","rolling_corr"])
    for ts in ts_all:
        writer.writerow([ts, spread_map.get(ts), z_map.get(ts), corr_map.get(ts)])
    buf.seek(0)
    return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv", headers={"Content-Disposition": f"attachment; filename=\"{sym_x}_{sym_y}_pair.csv\""})

# simple upload for OHLC csv (mandatory)
@app.post("/upload_ohlc")
async def upload_ohlc(file: UploadFile = File(...)):
    content = await file.read()
    # store file for analysis (simple)
    path = f"uploads/{file.filename}"
    os.makedirs("uploads", exist_ok=True)
    with open(path, "wb") as f:
        f.write(content)
    return {"filename": file.filename, "path": path}
# --- add these imports at top of app.py if not present ---


# --- Add this endpoint ---
@app.get("/ohlc/get")
async def ohlc_get(file: str = None, symbol: str = None, timeframe: str = "1m"):
    """
    If 'file' provided: parse uploads/<file> and return OHLC rows:
      [{ time: ms, open, high, low, close, volume }, ...]
    If 'symbol' provided: resample live ticks for the symbol using compute_resampled
    """
    # serve uploaded file
    if file:
        path = os.path.join("uploads", file)
        if not os.path.exists(path):
            return JSONResponse(content={"error": "file not found"}, status_code=404)
        rows = []
        try:
            with open(path, "r", newline="", encoding="utf-8") as f:
                sample = f.read(4096)
                f.seek(0)
                has_header = csv.Sniffer().has_header(sample)
                if has_header:
                    reader = csv.DictReader(f)
                    for r in reader:
                        def get_val(row, keys):
                            for k in keys:
                                if k in row:
                                    return row[k]
                                for kk in row:
                                    if kk.lower() == k:
                                        return row[kk]
                            return None
                        ts_raw = get_val(r, ["timestamp","time","ms","epoch","date"])
                        o = get_val(r, ["open"])
                        h = get_val(r, ["high"])
                        l = get_val(r, ["low"])
                        c = get_val(r, ["close","last"])
                        v = get_val(r, ["volume","vol"])
                        try:
                            ts = int(float(ts_raw))
                            if ts < 1e11:
                                ts = ts * 1000
                        except Exception:
                            try:
                                from datetime import datetime
                                dt = datetime.fromisoformat(ts_raw)
                                ts = int(dt.timestamp() * 1000)
                            except Exception:
                                continue
                        try:
                            rows.append({
                                "time": int(ts),
                                "open": float(o),
                                "high": float(h),
                                "low": float(l),
                                "close": float(c),
                                "volume": float(v) if v not in (None, "") else 0.0
                            })
                        except Exception:
                            continue
                else:
                    reader = csv.reader(f)
                    for r in reader:
                        if len(r) < 5: continue
                        try:
                            ts = int(float(r[0]))
                            if ts < 1e11: ts = ts * 1000
                            rows.append({
                                "time": int(ts),
                                "open": float(r[1]),
                                "high": float(r[2]),
                                "low": float(r[3]),
                                "close": float(r[4]),
                                "volume": float(r[5]) if len(r) > 5 else 0.0
                            })
                        except Exception:
                            continue
            rows = sorted(rows, key=lambda x: x["time"])
            return JSONResponse(content=rows)
        except Exception as e:
            return JSONResponse(content={"error": f"parse error: {e}"}, status_code=500)

    # serve resampled live symbol using existing resample function
    if symbol:
        try:
            df = fetch_ticks_df(symbol)  # existing helper that returns DataFrame of ticks
            if df is None or df.empty:
                return JSONResponse(content={"error": "no data for symbol"}, status_code=400)
            res = compute_resampled(df, timeframe)  # should return DataFrame indexed by timestamp
            # produce JSON rows
            out = []
            # if index is datetime, convert to ms
            for idx, row in res.reset_index().iterrows():
                tval = row.get("time", idx)
                try:
                    if hasattr(tval, "timestamp"):
                        ms = int(tval.timestamp() * 1000)
                    else:
                        ms = int(tval)
                except Exception:
                    ms = int(time.time() * 1000)
                out.append({
                    "time": int(ms),
                    "open": float(row.get("open", row.get("price", 0))),
                    "high": float(row.get("high", row.get("price", 0))),
                    "low": float(row.get("low", row.get("price", 0))),
                    "close": float(row.get("close", row.get("price", 0))),
                    "volume": float(row.get("volume", 0))
                })
            return JSONResponse(content=out)
        except Exception as e:
            return JSONResponse(content={"error": str(e)}, status_code=500)

    return JSONResponse(content={"error": "provide file or symbol"}, status_code=400)


# --- optional: list uploaded files ---
@app.get("/ohlc/list")
async def ohlc_list():
    files = []
    try:
        if os.path.exists("uploads"):
            for f in os.listdir("uploads"):
                if f.lower().endswith(('.csv', '.json')):
                    files.append(f)
    except Exception:
        pass
    return JSONResponse(content=files)

# Alerts CRUD endpoints
@app.post("/alerts")
async def create_alert_endpoint(payload: dict):
    required = ["field","operator","value","sym_x","sym_y"]
    for r in required:
        if r not in payload:
            raise HTTPException(status_code=400, detail=f"missing {r}")
    created = alerts.create_alert(payload)
    return JSONResponse(content=created)

@app.get("/alerts")
async def list_alerts_endpoint():
    return JSONResponse(content=alerts.list_alerts())

@app.delete("/alerts/{alert_id}")
async def delete_alert_endpoint(alert_id: int):
    ok = alerts.delete_alert(alert_id)
    if not ok:
        raise HTTPException(status_code=404, detail="alert not found")
    return {"deleted": alert_id}

@app.get("/alerts/history")
async def alerts_history(alert_id: int = None, limit: int = 200):
    return JSONResponse(content=alerts.list_alert_history(alert_id, limit))

# Test emit: force an alert payload to be emitted to all connected clients (for demos)
@app.post("/alerts/test_emit")
async def alerts_test_emit():
    """
    Emit a sample alert to all connected clients via socket.io.
    Does not persist to DB. Useful for demo/testing toast UI.
    """
    sample = {
        "alert_id": 0,
        "name": "TEST EMIT",
        "sym_x": "BTCUSDT",
        "sym_y": "ETHUSDT",
        "field": "latest_z",
        "operator": ">",
        "threshold": 0.1,
        "observed": 0.9999,
        "timeframe": "1s",
        "window": 300,
        "timestamp_ms": int(time.time() * 1000)
    }
    try:
        await sio.emit("alert", sample)
    except Exception as e:
        print("test_emit emit error:", e)
    return JSONResponse(content={"ok": True, "emitted": sample})
# --- Replay & Backtest additions for backend/app.py ---


# Replay task manager (simple single replay allowed at a time for demo)
_REPLAY_TASK = {
    "task": None,
    "running": False,
    "meta": {}
}

async def _run_replay_from_rows(rows, speed, symbol_override=None):
    """
    rows: list of dicts with at least 'timestamp' (ms) and 'price' and optionally 'symbol' and 'volume'
    speed: float (1.0 = realtime; 2.0 = twice as fast; 0 = pause)
    Emits 'tick' events via sio.emit(...)
    """
    if not rows:
        return
    # sort by timestamp
    rows = sorted(rows, key=lambda r: int(r.get("timestamp", r.get("time", 0))))
    start_idx = 0
    try:
        _REPLAY_TASK["running"] = True
        _REPLAY_TASK["meta"].update({"count": len(rows), "started_at": int(time.time()*1000)})
        # baseline: use relative deltas
        for i in range(start_idx, len(rows)):
            if not _REPLAY_TASK["running"]:
                break
            cur = rows[i]
            # emit current tick
            ts = int(cur.get("timestamp", cur.get("time", int(time.time()*1000))))
            payload = {
                "timestamp": ts,
                "symbol": symbol_override or cur.get("symbol") or cur.get("sym") or cur.get("sym_x") or "UNKNOWN",
                "price": float(cur.get("price", cur.get("close", cur.get("value", 0)))),
                "size": float(cur.get("size", cur.get("qty", cur.get("volume", 0))))
            }
            try:
                # emit to all connected clients
                await sio.emit("tick", payload)
            except Exception as e:
                print("replay emit error:", e)

            # compute sleep until next tick
            if i+1 < len(rows):
                tcur = int(rows[i].get("timestamp", rows[i].get("time", 0)))
                tnext = int(rows[i+1].get("timestamp", rows[i+1].get("time", tcur)))
                delta_ms = max(1, tnext - tcur)
                # Adjust by speed: effective_wait = delta_ms / speed
                wait_s = max(0, delta_ms / 1000.0 / max(1e-6, speed))
                # Allow cooperative cancellation
                await asyncio.sleep(wait_s)
        # replay finished
    finally:
        _REPLAY_TASK["running"] = False
        _REPLAY_TASK["task"] = None
        _REPLAY_TASK["meta"]["ended_at"] = int(time.time()*1000)


@app.post("/replay/start")
async def replay_start(payload: dict = Body(...)):
    """
    Start a replay. payload can contain:
      - file: uploaded filename (from /upload_ohlc) OR
      - symbol: symbol to use from stored ticks
      - speed: float (1.0 realtime, 10.0 = 10x)
    Example: { "file": "myticks.csv", "speed": 2.0 }
    """
    if _REPLAY_TASK.get("running"):
        return JSONResponse(content={"error": "replay already running"}, status_code=400)

    file = payload.get("file")
    symbol = payload.get("symbol")
    speed = float(payload.get("speed", 1.0))

    rows = []
    # If file provided, parse CSV (accept columns timestamp,price,symbol,size)
    if file:
        path = os.path.join("uploads", file)
        if not os.path.exists(path):
            return JSONResponse(content={"error": "file not found"}, status_code=404)
        try:
            with open(path, "r", newline="", encoding="utf-8") as f:
                sn = f.read(2048); f.seek(0)
                has_header = csv.Sniffer().has_header(sn)
                if has_header:
                    reader = csv.DictReader(f)
                    for r in reader:
                        # try find timestamp and price
                        ts = None
                        for k in ["timestamp","time","ts","t"]:
                            if k in r:
                                ts = r[k]; break
                            for kk in r:
                                if kk.lower() == k:
                                    ts = r[kk]; break
                        price = None
                        for k in ["price","close","last","p"]:
                            if k in r:
                                price = r[k]; break
                            for kk in r:
                                if kk.lower() == k:
                                    price = r[kk]; break
                        symbol_val = r.get("symbol") or r.get("sym") or r.get("pair")
                        size = r.get("size") or r.get("qty") or r.get("volume")
                        if ts is None or price is None:
                            continue
                        try:
                            tms = int(float(ts))
                            if tms < 1e11:
                                tms = tms * 1000
                        except Exception:
                            # try parse ISO
                            try:
                                from datetime import datetime
                                tms = int(datetime.fromisoformat(ts).timestamp()*1000)
                            except Exception:
                                continue
                        rows.append({"timestamp": int(tms), "price": float(price), "symbol": symbol_val, "size": float(size or 0)})
                else:
                    reader = csv.reader(f)
                    for r in reader:
                        if len(r) < 2: continue
                        try:
                            tms = int(float(r[0])); 
                            if tms < 1e11: tms *= 1000
                            rows.append({"timestamp": int(tms), "price": float(r[1]), "size": float(r[2]) if len(r)>2 else 0})
                        except Exception:
                            continue
        except Exception as e:
            return JSONResponse(content={"error": f"parse error: {e}"}, status_code=500)

    elif symbol:
        # fetch stored ticks from DB into rows
        try:
            df = fetch_ticks_df(symbol)  # your helper; returns DataFrame with timestamp,price
            if df is None or df.empty:
                return JSONResponse(content={"error":"no data for symbol"}, status_code=400)
            for idx, r in df.reset_index().iterrows():
                # assume index is timestamp or there's a column 'timestamp' in ms
                ts = int(r.get("timestamp", r.get("time", idx)))
                if hasattr(ts, "timestamp"):
                    ts = int(ts.timestamp()*1000)
                rows.append({"timestamp": int(ts), "price": float(r.get("price", r.get("close", 0))), "symbol": symbol, "size": float(r.get("size", 0))})
        except Exception as e:
            return JSONResponse(content={"error": str(e)}, status_code=500)
    else:
        return JSONResponse(content={"error":"provide file or symbol"}, status_code=400)

    # create task
    loop = asyncio.get_event_loop()
    task = loop.create_task(_run_replay_from_rows(rows, speed, symbol_override=symbol))
    _REPLAY_TASK["task"] = task
    _REPLAY_TASK["running"] = True
    _REPLAY_TASK["meta"].update({"file": file, "symbol": symbol, "speed": speed})
    return JSONResponse(content={"ok": True, "meta": _REPLAY_TASK["meta"]})


@app.post("/replay/stop")
async def replay_stop():
    if not _REPLAY_TASK.get("running"):
        return JSONResponse(content={"ok": True, "running": False})
    _REPLAY_TASK["running"] = False
    # cancel task if present
    try:
        t = _REPLAY_TASK.get("task")
        if t:
            t.cancel()
    except Exception:
        pass
    _REPLAY_TASK["task"] = None
    return JSONResponse(content={"ok": True})


@app.get("/replay/status")
async def replay_status():
    return JSONResponse(content={"running": bool(_REPLAY_TASK.get("running")), "meta": _REPLAY_TASK.get("meta", {})})


# --- Mini backtester endpoint ---
@app.post("/backtest/pair")
async def backtest_pair(params: dict = Body(...)):
    """
    params:
      sym_x, sym_y, timeframe (eg '1m'), window (rolling window used for zscore),
      entry_z (default 2.0), exit_z (default 0.0)
    Returns: trades list and pnl series
    """
    try:
        sym_x = params.get("sym_x")
        sym_y = params.get("sym_y")
        timeframe = params.get("timeframe", "1m")
        window = int(params.get("window", 300))
        entry_z = float(params.get("entry_z", 2.0))
        exit_z = float(params.get("exit_z", 0.0))

        # fetch resampled OHLC or prices for both symbols
        df_x = fetch_ticks_df(sym_x)
        df_y = fetch_ticks_df(sym_y)
        if df_x is None or df_y is None or df_x.empty or df_y.empty:
            return JSONResponse(content={"error":"insufficient data for symbols"}, status_code=400)

        # resample to timeframe (use existing compute_resampled)
        rx = compute_resampled(df_x, timeframe)
        ry = compute_resampled(df_y, timeframe)

        # align by index (timestamp)
        joined = rx[["close"]].rename(columns={"close":"px"}).join(ry[["close"]].rename(columns={"close":"py"}), how="inner")
        joined = joined.dropna()
        if joined.empty:
            return JSONResponse(content={"error":"no overlapping resampled data"}, status_code=400)

        # compute rolling hedge via OLS on window
        from statsmodels.api import OLS, add_constant
        spreads = []
        zseries = []
        times = []
        # we'll compute a rolling beta using OLS on last `window` points (simple approach)
        for i in range(window, len(joined)):
            sub = joined.iloc[i-window:i]
            X = add_constant(sub["px"])
            y = sub["py"]
            try:
                model = OLS(y, X).fit()
                beta = float(model.params[1]) if len(model.params)>1 else 0.0
                intercept = float(model.params[0]) if len(model.params)>0 else 0.0
            except Exception:
                beta = 0.0
                intercept = 0.0
            # current spread at timestamp i (py - beta*px - intercept)
            t = joined.index[i]
            spread = joined["py"].iloc[i] - (beta * joined["px"].iloc[i] + intercept)
            spreads.append(spread)
            # compute zscore on last 'window' spreads
            hist = pd.Series(sub["py"] - (beta * sub["px"] + intercept))
            z = float((spread - hist.mean()) / (hist.std() if hist.std()!=0 else 1.0))
            zseries.append(z)
            times.append(int(pd.to_datetime(t).timestamp() * 1000) if hasattr(t, 'to_pydatetime') else int(t))

        # simulate trades: simple state machine
        position = 0  # 0 = flat, 1 = long spread (buy spread), -1 = short spread (sell spread)
        entry_price = None
        trades = []
        pnl_ts = []
        cum_pnl = 0.0

        for idx in range(len(zseries)):
            z = zseries[idx]
            spread = spreads[idx]
            ts = times[idx]
            # Entry: if z > entry_z -> open SHORT spread (position = -1)
            if position == 0 and z > entry_z:
                position = -1
                entry_price = spread
                trades.append({"type":"entry","side":"short_spread","z":z,"price":spread,"ts":ts})
            # Entry opposite: if z < -entry_z -> open LONG spread
            elif position == 0 and z < -entry_z:
                position = 1
                entry_price = spread
                trades.append({"type":"entry","side":"long_spread","z":z,"price":spread,"ts":ts})
            # Exit: if position !=0 and z crosses below exit_z (for short) or above -exit_z (for long)
            elif position == -1 and z < exit_z:
                # close short
                exit_price = spread
                pnl = (entry_price - exit_price)  # since short spread, profit if spread decreases
                cum_pnl += pnl
                trades.append({"type":"exit","side":"short_spread","z":z,"price":exit_price,"ts":ts,"pnl":pnl,"cum_pnl":cum_pnl})
                position = 0
                entry_price = None
            elif position == 1 and z > -exit_z:
                exit_price = spread
                pnl = (exit_price - entry_price)  # long spread profit if spread increases
                cum_pnl += pnl
                trades.append({"type":"exit","side":"long_spread","z":z,"price":exit_price,"ts":ts,"pnl":pnl,"cum_pnl":cum_pnl})
                position = 0
                entry_price = None

            pnl_ts.append({"ts": ts, "cum_pnl": cum_pnl, "z": z, "spread": spread})

        return JSONResponse(content={"trades": trades, "pnl_ts": pnl_ts})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# Socket.IO events
@sio.event
async def connect(sid, environ):
    print("Client connected:", sid)

@sio.event
async def disconnect(sid):
    print("Client disconnected:", sid)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:asgi_app", host="0.0.0.0", port=8000, reload=True)
