'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ReplayPanel() {
  const [files, setFiles] = useState([]);
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [file, setFile] = useState(null);
  const [speed, setSpeed] = useState(1.0);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState({});

  const fetchFiles = async () => {
    try {
      const res = await axios.get('http://localhost:8000/ohlc/list');
      setFiles(res.data || []);
    } catch (e) {
      console.error('fetch files err', e);
      toast.error('Failed to fetch files');
    }
  };

  const start = async () => {
    try {
      const payload = {};
      if (file) payload.file = file;
      else payload.symbol = symbol;
      payload.speed = parseFloat(speed) || 1.0;
      const res = await axios.post('http://localhost:8000/replay/start', payload);
      if (res.data && res.data.ok) {
        toast.success('Replay started');
        setRunning(true);
        setTimeout(fetchStatus, 500);
      } else {
        toast.error('Failed to start replay');
      }
    } catch (e) {
      console.error('start replay err', e);
      toast.error('Failed to start replay');
    }
  };

  const stop = async () => {
    try {
      await axios.post('http://localhost:8000/replay/stop');
      toast('Replay stopped', { icon: '⏹️' });
      setRunning(false);
      setStatus({});
    } catch (e) {
      console.error('stop replay err', e);
      toast.error('Failed to stop replay');
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await axios.get('http://localhost:8000/replay/status');
      setStatus(res.data || {});
      setRunning(Boolean(res.data?.running));
    } catch (e) {
      // silent
    }
  };

  useEffect(() => {
    fetchFiles();
    fetchStatus();
    const t = setInterval(fetchStatus, 2000);
    return () => clearInterval(t);
  }, []);

  const metaString = () => {
    if (!status || !status.meta) return '';
    try {
      // show short meta summary
      const m = status.meta;
      const keys = Object.keys(m).slice(0, 4);
      return keys.map(k => `${k}: ${String(m[k])}`).join(', ');
    } catch {
      return JSON.stringify(status.meta);
    }
  };

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl shadow-lg max-w-2xl">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-semibold text-indigo-200">Replay Mode</h4>
        <div className="text-xs text-slate-400">Replay uploaded tick CSV or stored symbol ticks via socket</div>
      </div>

      <div className="mb-3 space-y-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">Symbol (use stored ticks)</label>
          <input
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="BTCUSDT"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Or choose uploaded file</label>
          <select
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={file || ''}
            onChange={(e) => setFile(e.target.value || null)}
          >
            <option value="">-- none --</option>
            {files.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Speed (1.0 = realtime)</label>
          <input
            type="number"
            step="0.1"
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
            min="0.01"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={start}
            disabled={running}
            className={`px-4 py-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-400 ${
              running ? 'bg-green-500 cursor-wait' : 'bg-green-600 hover:bg-green-500'
            }`}
          >
            Start
          </button>

          <button
            onClick={stop}
            disabled={!running}
            className={`px-4 py-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-400 ${
              !running ? 'bg-red-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            Stop
          </button>

          <button
            onClick={() => { fetchFiles(); fetchStatus(); toast('Refreshed', { icon: '🔄' }); }}
            className="px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mt-2 text-sm">
        <div className="inline-block px-3 py-2 bg-slate-800 border border-slate-700 rounded text-slate-100 text-xs">
          Status: <span className="font-medium">{status.running ? 'running' : 'stopped'}</span>
        </div>
        <div className="mt-2 text-xs text-slate-400">
          {status.running ? (
            <span>Speed: <strong className="text-slate-100">{status.meta?.speed ?? speed}</strong> — {metaString()}</span>
          ) : (
            <span>Last: <strong className="text-slate-100">{status.last_ts ? new Date(Number(status.last_ts)).toLocaleString() : '—'}</strong></span>
          )}
        </div>
      </div>
    </div>
  );
}
