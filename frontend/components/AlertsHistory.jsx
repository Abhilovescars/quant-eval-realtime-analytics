'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

function humanTime(ms) {
  try { return new Date(Number(ms)).toLocaleString(); } catch { return String(ms); }
}

export default function AlertsHistory({ limit = 100 }) {
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/alerts/history?limit=${limit}`);
      setHistory(res.data || []);
    } catch (e) {
      console.error('fetch history err', e);
      toast.error('Failed to fetch alerts history');
    }
  };

  useEffect(() => {
    fetchHistory();
    const t = setInterval(fetchHistory, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="p-3 bg-slate-900 text-slate-100 rounded-xl shadow-md border border-slate-800">
      <div className="flex items-center justify-between mb-2">
        <strong className="text-slate-100">Recent history</strong>
        <span className="text-xs text-slate-400">Last triggers</span>
      </div>

      <div className="max-h-48 overflow-auto space-y-2">
        {history.length === 0 && <div className="text-slate-400">No recent triggers</div>}
        {history.map(h => (
          <div key={h.id} className="py-2 px-3 bg-slate-800 border border-slate-700 rounded text-sm">
            <div className="text-slate-100"><strong>Alert #{h.alert_id}</strong> — {Number(h.observed_value).toFixed(4)}</div>
            <div className="text-xs text-slate-400">{humanTime(h.timestamp_ms)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
