'use client';
import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function BacktesterPanel({ defaultX = 'BTCUSDT', defaultY = 'ETHUSDT' }) {
  const [symX, setSymX] = useState(defaultX);
  const [symY, setSymY] = useState(defaultY);
  const [timeframe, setTimeframe] = useState('1m');
  const [window, setWindow] = useState(300);
  const [entryZ, setEntryZ] = useState(2.0);
  const [exitZ, setExitZ] = useState(0.0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    setRunning(true);
    try {
      const res = await axios.post('http://localhost:8000/backtest/pair', {
        sym_x: symX, sym_y: symY, timeframe, window, entry_z: entryZ, exit_z: exitZ
      });
      setResult(res.data);
      toast.success('Backtest complete');
    } catch (e) {
      console.error(e);
      toast.error('Backtest failed');
    } finally {
      setRunning(false);
    }
  };

  const downloadCsv = () => {
    if (!result || !result.pnl_ts) return;
    const rows = [['ts','cum_pnl','z','spread'], ...result.pnl_ts.map(r => [r.ts, r.cum_pnl, r.z, r.spread])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'backtest_pnl.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl shadow-lg max-w-2xl">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-semibold text-indigo-200">Mini Backtester</h4>
        <div className="text-xs text-slate-400">Entry when z &gt; entry_z, exit when z &lt; exit_z</div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <input
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={symX}
          onChange={(e) => setSymX(e.target.value.toUpperCase())}
          placeholder="SYM X"
        />
        <input
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={symY}
          onChange={(e) => setSymY(e.target.value.toUpperCase())}
          placeholder="SYM Y"
        />

        <select
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
        >
          <option value="1s">1s</option>
          <option value="1min">1min</option>
          <option value="5min">5min</option>
        </select>

        <input
          type="number"
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={window}
          onChange={(e) => setWindow(Number(e.target.value))}
          placeholder="window"
        />

        <input
          type="number"
          step="0.1"
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={entryZ}
          onChange={(e) => setEntryZ(Number(e.target.value))}
          placeholder="entry z"
        />

        <input
          type="number"
          step="0.1"
          className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={exitZ}
          onChange={(e) => setExitZ(Number(e.target.value))}
          placeholder="exit z"
        />
      </div>

      <div className="flex gap-3 mb-4">
        <button
          onClick={run}
          disabled={running}
          className={`px-4 py-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
            running ? 'bg-indigo-500 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500'
          }`}
        >
          {running ? 'Running...' : 'Run Backtest'}
        </button>

        {result && (
          <button
            onClick={downloadCsv}
            className="px-4 py-2 rounded-md bg-green-600 hover:bg-green-500 text-white focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            Download PnL CSV
          </button>
        )}

        <button
          onClick={() => { setResult(null); toast('Cleared result', { icon: '🧹' }); }}
          className="px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500"
        >
          Clear
        </button>
      </div>

      {result && (
        <div className="mt-2 text-sm">
          <div className="mb-2">
            <strong className="text-slate-100">Summary</strong>
            <div className="text-xs text-slate-400">
              Trades: {result.trades?.length ?? 0} • Final PnL: {result.final_pnl !== undefined ? result.final_pnl.toFixed(6) : '—'}
            </div>
          </div>

          <div className="mb-2">
            <strong className="text-slate-100">Trades</strong>
            <div className="max-h-40 overflow-auto mt-2 space-y-2">
              {(!result.trades || result.trades.length === 0) && <div className="text-slate-400">No trades</div>}
              {result.trades?.map((t, i) => (
                <div key={i} className="py-2 px-3 bg-slate-800 border border-slate-700 rounded">
                  <div className="text-slate-100">
                    <strong>{t.type}</strong> {t.side} @ {t.price} <span className="text-slate-400"> (z={t.z})</span>
                  </div>
                  {t.pnl !== undefined && (
                    <div className="text-xs text-slate-400 mt-1">
                      pnl: {Number(t.pnl).toFixed(6)} • cum: {Number(t.cum_pnl).toFixed(6)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2">
            <strong className="text-slate-100">PnL Timeseries (sample)</strong>
            <div className="max-h-40 overflow-auto mt-2 text-xs bg-slate-800 border border-slate-700 rounded p-2">
              {(!result.pnl_ts || result.pnl_ts.length === 0) && <div className="text-slate-400">No PnL timeseries</div>}
              {result.pnl_ts?.slice(0, 200).map((r, idx) => (
                <div key={idx} className="flex justify-between py-1 border-b border-slate-700 text-slate-100">
                  <div className="text-xs">{new Date(Number(r.ts)).toLocaleString()}</div>
                  <div className="text-xs text-slate-200">cum: {Number(r.cum_pnl).toFixed(6)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
