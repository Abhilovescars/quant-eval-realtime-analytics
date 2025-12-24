'use client';
import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AlertsCreate({ onCreated }) {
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

  const createAlert = async () => {
    try {
      setLoading(true);
      await axios.post('http://localhost:8000/alerts', form);
      toast.success('Alert created');
      setForm(f => ({ ...f, name: `z>${f.value} for ${f.sym_x}/${f.sym_y}` }));
      if (onCreated) onCreated();
    } catch (e) {
      console.error('create alert err', e);
      toast.error('Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  const testEmit = async () => {
    try {
      await axios.post('http://localhost:8000/alerts/test_emit');
      toast('Test emit sent (server will emit alert)', { icon: '📣' });
      if (onCreated) setTimeout(onCreated, 1200);
    } catch (e) {
      console.error('test emit err', e);
      toast.error('Failed to call test emit');
    }
  };

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl shadow-md border border-slate-800">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-indigo-200 font-semibold">Alerts (server-side)</h4>
        <div className="flex gap-2">
          <button onClick={testEmit} className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500">Test Emit</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.name} onChange={(e)=>setForm({...form, name: e.target.value})} />
        <select className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.field} onChange={(e)=>setForm({...form, field: e.target.value})}>
          <option value="latest_z">latest_z</option>
          <option value="latest_spread">latest_spread</option>
          <option value="rolling_corr_latest">rolling_corr_latest</option>
        </select>

        <select className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.operator} onChange={(e)=>setForm({...form, operator: e.target.value})}>
          <option value=">">&gt;</option>
          <option value="<">&lt;</option>
          <option value=">=">&gt;=</option>
          <option value="<=">&lt;=</option>
          <option value="==">==</option>
        </select>

        <input type="number" step="0.01" className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.value} onChange={(e)=>setForm({...form, value: Number(e.target.value)})} />

        <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.cooldown_ms} onChange={(e)=>setForm({...form, cooldown_ms: Number(e.target.value)})} />
        <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.sym_x} onChange={(e)=>setForm({...form, sym_x: e.target.value.toUpperCase()})} />

        <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.sym_y} onChange={(e)=>setForm({...form, sym_y: e.target.value.toUpperCase()})} />
        <select className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.timeframe} onChange={(e)=>setForm({...form, timeframe: e.target.value})}>
          <option value="1s">1s</option>
          <option value="1min">1min</option>
          <option value="5min">5min</option>
        </select>

        <input type="number" className="bg-slate-800 border border-slate-700 rounded px-3 py-2" value={form.window} onChange={(e)=>setForm({...form, window: Number(e.target.value)})} />
      </div>

      <div className="flex gap-2">
        <button disabled={loading} onClick={createAlert} className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white">{loading ? '...' : 'Create'}</button>
      </div>
    </div>
  );
}
