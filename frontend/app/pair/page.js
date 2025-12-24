'use client';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import PriceChart from '../../components/PriceChart';
import PairAnalytics from '../../components/PairAnalytics';
// split alert components
import AlertsCreate from '../../components/AlertsCreate';
import AlertsHistory from '../../components/AlertsHistory';
import AlertsList from '../../components/AlertsList';
import OHLCUpload from '../../components/OHLCUpload';
import ReplayPanel from '../../components/ReplayPanel';
import BacktesterPanel from '../../components/BacktesterPanel';
import toast from 'react-hot-toast';

export default function PairPage() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [chartMode, setChartMode] = useState('live'); // 'live' or 'uploaded'
  const [symX, setSymX] = useState('BTCUSDT');
  const [symY, setSymY] = useState('ETHUSDT');
  const [timeframe, setTimeframe] = useState('1s');
  const [windowSize, setWindow] = useState(300);

  const [stats, setStats] = useState({});
  const [spreadSeries, setSpreadSeries] = useState([]);
  const [zSeries, setZSeries] = useState([]);
  const [priceTicks, setPriceTicks] = useState([]);
  const latestZRef = useRef(null);

  // used to force remounting of AlertsHistory / AlertsList when alerts change
  const [alertsRefresh, setAlertsRefresh] = useState(0);

  const fetchPair = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:8000/pair_analytics_full', {
        params: { sym_x: symX, sym_y: symY, timeframe, window: windowSize }
      });
      const data = res.data || {};
      setStats({
        hedge_intercept: data.hedge_intercept,
        hedge_beta: data.hedge_beta,
        adf_stat: data.adf_stat,
        adf_p: data.adf_p,
        num_points: data.num_points,
        latest_z: data.latest_z
      });
      setSpreadSeries(data.spread_series || []);
      setZSeries(data.z_series || []);
      latestZRef.current = data.latest_z ?? null;
    } catch (e) {
      console.error('pair fetch err', e);
      toast.error('Failed to fetch pair analytics');
    }
  }, [symX, symY, timeframe, windowSize]);

  useEffect(() => {
    fetchPair();
    const t = setInterval(fetchPair, 2000);
    return () => clearInterval(t);
  }, [fetchPair]);

  // socket: ticks + server-side alerts
  useEffect(() => {
    const io = require('socket.io-client');
    const s = io('http://localhost:8000', { transports: ['websocket'] });

    s.on('connect', () => {
      console.log('socket connected');
    });

    s.on('tick', (d) => {
      if (!d) return;
      if (d.symbol === symX) {
        setPriceTicks((prev) => {
          const next = prev.concat([{ time: Math.floor(d.timestamp / 1000), value: d.price }]);
          return next.length > 400 ? next.slice(next.length - 400) : next;
        });
      }
    });

    // server-side alert events (emitted from backend)
    s.on('alert', (payload) => {
      console.log('server alert', payload);
      try {
        const title = payload.name || `Alert #${payload.alert_id}`;
        const thresh = payload.threshold ?? payload.value ?? payload.threshold;
        const body = `${payload.field} ${payload.operator} ${thresh} ; observed=${Number(payload.observed).toFixed(4)}`;

        toast(`${title}: ${body}`, {
          icon: 'ℹ️',
          style: { background: '#0369a1', color: 'white' },
          duration: 8000,
        });
      } catch (e) {
        toast('Alert received from server', {
          icon: '⚠️',
          style: { background: '#0369a1', color: 'white' },
          duration: 8000,
        });
      }
    });

    s.on('disconnect', () => console.log('socket disconnected'));

    return () => {
      try { s.disconnect(); } catch (e) {}
    };
  }, [symX]);

  // ensure page-level background is dark (in case globals.css isn't loaded)
  useEffect(() => {
    const prevBg = document.body.style.background;
    const prevColor = document.body.style.color;
    document.body.style.background = '#0f172a'; // tailwind slate-950
    document.body.style.color = '#e6eef8'; // near text-slate-100
    return () => {
      document.body.style.background = prevBg || '';
      document.body.style.color = prevColor || '';
    };
  }, []);

  const getLatestZ = () => latestZRef.current;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-12 gap-6">
          {/* LEFT PANEL (controls) */}
          <div className="col-span-3 space-y-4">
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <label className="block text-sm text-slate-200">Sym X</label>
              <input
                className="mt-1 w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
                value={symX}
                onChange={(e) => setSymX(e.target.value.toUpperCase())}
              />
              <label className="block text-sm mt-2 text-slate-200">Sym Y</label>
              <input
                className="mt-1 w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
                value={symY}
                onChange={(e) => setSymY(e.target.value.toUpperCase())}
              />
              <label className="block text-sm mt-2 text-slate-200">Timeframe</label>
              <select
                className="mt-1 w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1s">1s</option>
                <option value="1min">1min</option>
                <option value="5min">5min</option>
              </select>
              <label className="block text-sm mt-2 text-slate-200">Window</label>
              <input
                type="number"
                className="mt-1 w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
                value={windowSize}
                onChange={(e) => setWindow(Number(e.target.value))}
              />
              <div className="mt-3 flex items-center gap-2">
                <button
                  className="px-3 py-1 bg-indigo-600 text-white rounded"
                  onClick={() => fetchPair()}
                >
                  Refresh
                </button>
                <a
                  className="text-sm text-indigo-300"
                  href={`http://localhost:8000/pair_analytics_csv?sym_x=${symX}&sym_y=${symY}&timeframe=${timeframe}&window=${windowSize}`}
                >
                  Download CSV
                </a>
              </div>
            </div>

            {/* OHLC upload */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <OHLCUpload onUploaded={(filename) => { setUploadedFile(filename); setChartMode('uploaded'); }} />
            </div>

            {/* Chart source toggle */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <label className="block text-sm mb-2 text-slate-200">Chart Source</label>
              <div className="flex gap-2">
                <button
                  className={`px-3 py-1 rounded ${chartMode === 'live' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200'}`}
                  onClick={() => setChartMode('live')}
                >
                  Live
                </button>
                <button
                  className={`px-3 py-1 rounded ${chartMode === 'uploaded' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200'}`}
                  onClick={() => setChartMode('uploaded')}
                  disabled={!uploadedFile}
                  title={uploadedFile ? `Viewing ${uploadedFile}` : 'Upload a file first'}
                >
                  Uploaded
                </button>
              </div>
              {uploadedFile && <div className="text-xs text-slate-400 mt-2">Uploaded: {uploadedFile}</div>}
            </div>

            {/* Alerts list below chart source (left column) */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              {/* remount when alertsRefresh changes to force fetch */}
              <AlertsList key={`alerts-list-${alertsRefresh}`} />
            </div>
          </div>

          {/* CENTER: Charts + Analytics */}
          <div className="col-span-6 space-y-4">
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <h3 className="font-medium mb-2 text-slate-100">{symX} Price</h3>
              <PriceChart
                symbol={symX}
                timeframe={timeframe}
                uploadedFile={chartMode === 'uploaded' ? uploadedFile : null}
                height={360}
                seriesData={priceTicks}
              />
            </div>

            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <h3 className="font-medium mb-2 text-slate-100">Analytics</h3>
              <PairAnalytics spreadSeries={spreadSeries} zSeries={zSeries} stats={stats} />
            </div>

            {/* Alerts history below analytics (center column) */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <AlertsHistory key={`alerts-history-${alertsRefresh}`} />
            </div>
          </div>

          {/* RIGHT: Summary + Replay + Backtester + AlertsCreate */}
          <div className="col-span-3 space-y-4">
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <h3 className="font-medium mb-2 text-slate-100">Summary</h3>
              <div className="text-slate-200">Hedge beta: <span className="text-indigo-300">{stats.hedge_beta ?? 'N/A'}</span></div>
              <div className="text-slate-200">ADF p: <span className="text-indigo-300">{stats.adf_p ?? 'N/A'}</span></div>
              <div className="text-slate-200">Latest z: <span className="text-indigo-300">{stats.latest_z ?? 'N/A'}</span></div>
              <div className="text-slate-200">Points: <span className="text-indigo-300">{stats.num_points ?? '0'}</span></div>
            </div>

            {/* Replay panel */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <ReplayPanel />
            </div>

            {/* Backtester */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <BacktesterPanel defaultX={symX} defaultY={symY} />
            </div>

            {/* Alerts create below backtester (right column). onCreated increments alert refresh. */}
            <div className="p-3 bg-slate-900 rounded shadow-md border border-slate-800">
              <AlertsCreate onCreated={() => setAlertsRefresh((r) => r + 1)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
