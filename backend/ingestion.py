# backend/ingestion.py
import asyncio
import json
import time
import websockets
from storage import save_tick

BINANCE_WS_BASE = "wss://stream.binance.com:9443/stream?streams="

# lightweight in-memory buffer for analytics worker
# keyed by symbol, each entry is a list of recent ticks (bounded)
TICK_BUFFER = {}
TICK_BUFFER_MAX_PER_SYMBOL = 5000  # keep memory bounded

async def persist_tick_nonblocking(tick):
    """
    Run sync save_tick in a thread so it doesn't block the event loop.
    """
    try:
        # if save_tick is sync and quick, this still helps for disk/DB I/O
        await asyncio.to_thread(save_tick, tick)
    except Exception as e:
        print("persist_tick_nonblocking error:", e)


async def emit_tick_nonblocking(sio, payload):
    """
    Fire-and-forget emit to Socket.IO so emission does not block ingestion.
    We try a few approaches defensively so it works with either python-socketio or other variants.
    """
    if sio is None:
        return
    try:
        # If the server provides start_background_task, use it (no await)
        start_bg = getattr(sio, "start_background_task", None)
        if callable(start_bg):
            # background_task accepts a callable; we wrap emit in a lambda to call coroutine
            start_bg(lambda: sio.emit("tick", payload))
            return
    except Exception:
        pass

    try:
        # schedule the coroutine instead of awaiting
        # this will run the emit concurrently
        asyncio.create_task(sio.emit("tick", payload))
    except Exception:
        # last fallback: try to await but with timeout short (shouldn't happen normally)
        try:
            await asyncio.wait_for(sio.emit("tick", payload), timeout=0.2)
        except Exception:
            # swallow - we must not block ingestion
            return


def buffer_tick_for_analytics(tick):
    """
    Append tick to in-memory buffer (bounded). Used by analytics worker.
    tick: dict with at least {timestamp, symbol, price}
    """
    sym = tick.get("symbol", "UNKNOWN")
    buf = TICK_BUFFER.setdefault(sym, [])
    buf.append(tick)
    # keep buffer size bounded per symbol
    if len(buf) > TICK_BUFFER_MAX_PER_SYMBOL:
        # drop oldest entries
        del buf[0 : len(buf) - TICK_BUFFER_MAX_PER_SYMBOL]


async def ingest_symbol(symbol: str, sio=None):
    symbol_lower = symbol.lower()
    stream = f"{symbol_lower}@trade"
    url = BINANCE_WS_BASE + stream
    while True:
        try:
            async with websockets.connect(url, ping_interval=20, ping_timeout=20) as ws:
                async for message in ws:
                    msg = json.loads(message)
                    data = msg.get('data', msg)
                    ts = int(data.get('T') or data.get('E') or int(time.time()*1000))
                    price = float(data.get('p') or data.get('price') or 0.0)
                    qty = float(data.get('q') or data.get('qty') or 0.0)
                    tick = {"timestamp": ts, "symbol": symbol.upper(), "price": price, "qty": qty}

                    # 1) persist in background (non-blocking)
                    asyncio.create_task(persist_tick_nonblocking(tick))

                    # 2) emit tick to connected clients (non-blocking)
                    # Keep emitted payload small to reduce bandwidth
                    payload = {"timestamp": ts, "symbol": symbol.upper(), "price": price}
                    # schedule emit but do not await
                    try:
                        asyncio.create_task(emit_tick_nonblocking(sio, payload))
                    except Exception:
                        # defensive fallback
                        try:
                            await emit_tick_nonblocking(sio, payload)
                        except Exception:
                            pass

                    # 3) append to in-memory buffer for analytics worker
                    try:
                        buffer_tick_for_analytics(payload)
                    except Exception:
                        # non-fatal
                        pass

        except Exception as e:
            print(f"ingest {symbol} error: {e}, reconnecting in 2s")
            await asyncio.sleep(2)


async def start_ingestors(sio, symbols):
    tasks = []
    for s in symbols:
        tasks.append(asyncio.create_task(ingest_symbol(s, sio=sio)))
    # don't await here forever in case you want to keep app responsive; gather will run tasks
    await asyncio.gather(*tasks)
