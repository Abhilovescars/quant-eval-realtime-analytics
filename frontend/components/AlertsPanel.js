'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

function humanTime(ms) {
  try {
    const d = new Date(Number(ms));
    return d.toLocaleString();
  } catch (e) {
    return String(ms);
  }
}

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: 'z>1 for pair',
    field: 'latest_z',
    operator: '>',
    value: 1.0,
    sym_x: 'BTCUSDT',
    sym_y: 'ETHUSDT',
    timeframe: '1s',
    window: 300,
    cooldown_ms: 60000
  });

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/alerts');
      setAlerts(res.data || []);
    } catch (e) {
      console.error('fetch alerts err', e);
      toast.error('Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:8000/alerts/history?limit=100');
      setHistory(res.data || []);
    } catch (e) {
      console.error('fetch history err', e);
    }
  };

  useEffect(() => { fetchAlerts(); fetchHistory(); }, []);

  const createAlert = async () => {
    try {
      const payload = { ...form };
      await axios.post('http://localhost:8000/alerts', payload);
      toast.success('Alert created');
      setForm((f) => ({ ...f, name: `z>${form.value} for ${form.sym_x}/${form.sym_y}` }));
      fetchAlerts();
    } catch (e) {
      console.error('create alert err', e);
      toast.error('Failed to create alert');
    }
  };

  const deleteAlert = async (id) => {
    try {
      await axios.delete(`http://localhost:8000/alerts/${id}`);
      toast.success('Alert deleted');
      fetchAlerts();
    } catch (e) {
      console.error('delete alert err', e);
      toast.error('Failed to delete alert');
    }
  };

  const testEmit = async () => {
    try {
      await axios.post('http://localhost:8000/alerts/test_emit');
      toast('Test emit sent (server will emit alert)', { icon: '📣' });
      setTimeout(fetchHistory, 1200);
    } catch (e) {
      console.error('test emit err', e);
      toast.error('Failed to call test emit');
    }
  };

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl shadow-lg max-w-2xl">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold text-lg text-indigo-200">Alerts (server-side)</h4>
        <div className="flex gap-2">
          <button
            onClick={testEmit}
            className="px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            title="Emit a test alert from server"
          >
            Test Emit
          </button>
          <button
            onClick={() => { fetchAlerts(); fetchHistory(); }}
            className="px-3 py-1 rounded-md bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-500"
            title="Refresh alerts & history"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <input
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.name}
            onChange={(e) => setForm({...form, name: e.target.value})}
            placeholder="Alert name"
          />
          <select
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.field}
            onChange={(e)=>setForm({...form, field: e.target.value})}
          >
            <option value="latest_z">latest_z</option>
            <option value="latest_spread">latest_spread</option>
            <option value="rolling_corr_latest">rolling_corr_latest</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.operator}
            onChange={(e)=>setForm({...form, operator: e.target.value})}
          >
            <option value=">">&gt;</option>
            <option value="<">&lt;</option>
            <option value=">=">&gt;=</option>
            <option value="<=">&lt;=</option>
            <option value="==">==</option>
          </select>

          <input
            type="number"
            step="0.01"
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.value}
            onChange={(e)=>setForm({...form, value: Number(e.target.value)})}
          />

          <input
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.cooldown_ms}
            onChange={(e)=>setForm({...form, cooldown_ms: Number(e.target.value)})}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.sym_x}
            onChange={(e) => setForm({...form, sym_x: e.target.value.toUpperCase()})}
            placeholder="SYM X"
          />
          <input
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.sym_y}
            onChange={(e) => setForm({...form, sym_y: e.target.value.toUpperCase()})}
            placeholder="SYM Y"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.timeframe}
            onChange={(e)=>setForm({...form, timeframe: e.target.value})}
          >
            <option value="1s">1s</option>
            <option value="1min">1min</option>
            <option value="5min">5min</option>
          </select>

          <input
            type="number"
            className="bg-slate-800 border border-slate-700 text-slate-100 rounded px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.window}
            onChange={(e)=>setForm({...form, window: Number(e.target.value)})}
          />
        </div>

        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
            onClick={createAlert}
          >
            Create
          </button>
          <button
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            onClick={fetchAlerts}
            disabled={loading}
          >
            {loading ? '...' : 'Refresh'}
          </button>
        </div>
      </div>

      <hr className="my-4 border-slate-700" />

      <div className="mb-3 text-sm">
        <div className="flex items-center justify-between">
          <strong className="text-slate-100">Recent history</strong>
          <span className="text-xs text-slate-400">Last triggers (server-side)</span>
        </div>
        <div className="max-h-40 overflow-auto mt-3 space-y-2">
          {history.length === 0 && <div className="text-slate-400">No recent triggers</div>}
          {history.map(h => (
            <div key={h.id} className="flex items-center justify-between py-2 px-3 bg-slate-800 border border-slate-700 rounded text-sm">
              <div>
                <div className="text-slate-100"><strong>Alert #{h.alert_id}</strong> — {Number(h.observed_value).toFixed(4)}</div>
                <div className="text-xs text-slate-400">{humanTime(h.timestamp_ms)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-h-60 overflow-auto text-sm space-y-2">
        <div className="flex items-center justify-between">
          <strong className="text-slate-100">Configured alerts</strong>
        </div>
        {alerts.length === 0 && <div className="text-slate-400 mt-2">No alerts</div>}
        {alerts.map((a) => (
          <div key={a.id} className="flex items-center justify-between py-2 px-3 bg-slate-800 border border-slate-700 rounded">
            <div>
              <div className="font-medium text-slate-100">{a.name ?? `#${a.id}`}</div>
              <div className="text-xs text-slate-400">
                {a.sym_x}/{a.sym_y} — {a.field} {a.operator} {a.value} — tf {a.timeframe} w {a.window} — cd {a.cooldown_ms}ms
              </div>
            </div>
            <div>
              <button
                className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-red-400"
                onClick={() => deleteAlert(a.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
