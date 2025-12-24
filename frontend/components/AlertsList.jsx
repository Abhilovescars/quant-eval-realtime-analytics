'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AlertsList() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => { fetchAlerts(); }, []);

  return (
    <div className="p-3 bg-slate-900 text-slate-100 rounded-xl shadow-md border border-slate-800">
      <div className="flex items-center justify-between mb-2">
        <strong className="text-slate-100">Configured alerts</strong>
        <button onClick={fetchAlerts} className="px-2 py-1 bg-slate-700 rounded hover:bg-slate-600 text-slate-200 text-sm">{loading ? '...' : 'Refresh'}</button>
      </div>

      <div className="max-h-64 overflow-auto space-y-2">
        {alerts.length === 0 && <div className="text-slate-400">No alerts</div>}
        {alerts.map(a => (
          <div key={a.id} className="flex items-center justify-between py-2 px-3 bg-slate-800 border border-slate-700 rounded">
            <div>
              <div className="font-medium text-slate-100">{a.name ?? `#${a.id}`}</div>
              <div className="text-xs text-slate-400">
                {a.sym_x}/{a.sym_y} — {a.field} {a.operator} {a.value} — tf {a.timeframe} w {a.window} — cd {a.cooldown_ms}ms
              </div>
            </div>
            <div>
              <button onClick={() => deleteAlert(a.id)} className="px-2 py-1 bg-red-600 hover:bg-red-500 rounded text-white text-sm">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
