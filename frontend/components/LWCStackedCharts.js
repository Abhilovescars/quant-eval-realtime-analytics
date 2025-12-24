'use client';
import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

/**
 * LWCStackedCharts
 * Props:
 *  - spreadSeries: [{ timestamp: ms, value: number }, ...]
 *  - zSeries:     [{ timestamp: ms, value: number }, ...]
 *  - heightSpread (px), heightZ (px)
 */
export default function LWCStackedCharts({ spreadSeries = [], zSeries = [], heightSpread = 220, heightZ = 160 }) {
  const refSpread = useRef(null);
  const refZ = useRef(null);
  const chartSpread = useRef(null);
  const chartZ = useRef(null);
  const seriesSpread = useRef(null);
  const seriesZ = useRef(null);
  const thrPos = useRef(null);
  const thrNeg = useRef(null);

  // initialize charts once
  useEffect(() => {
    if (!refSpread.current || !refZ.current) return;

    // create charts
    chartSpread.current = createChart(refSpread.current, {
      width: refSpread.current.clientWidth,
      height: heightSpread,
      layout: { backgroundColor: '#ffffff', textColor: '#0f172a' },
      timeScale: { timeVisible: true, secondsVisible: true },
      rightPriceScale: { scaleMargins: { top: 0.15, bottom: 0.15 } },
    });

    chartZ.current = createChart(refZ.current, {
      width: refZ.current.clientWidth,
      height: heightZ,
      layout: { backgroundColor: '#ffffff', textColor: '#0f172a' },
      timeScale: { timeVisible: true, secondsVisible: true },
      rightPriceScale: { scaleMargins: { top: 0.15, bottom: 0.15 } },
    });

    seriesSpread.current = chartSpread.current.addLineSeries({ color: '#0b74de', lineWidth: 2 });
    seriesZ.current = chartZ.current.addLineSeries({ color: '#ef4444', lineWidth: 2 });

    // threshold lines for z score
    thrPos.current = chartZ.current.addLineSeries({ color: '#0369a1', lineWidth: 1, lineStyle: 2 });
    thrNeg.current = chartZ.current.addLineSeries({ color: '#0369a1', lineWidth: 1, lineStyle: 2 });

    // sync timeRange changes between charts
    const onVisibleRangeChangeFromSpread = (newRange) => {
      try {
        const range = chartSpread.current.timeScale().getVisibleRange();
        if (range) chartZ.current.timeScale().setVisibleRange(range);
      } catch (e) {}
    };
    const onVisibleRangeChangeFromZ = (newRange) => {
      try {
        const range = chartZ.current.timeScale().getVisibleRange();
        if (range) chartSpread.current.timeScale().setVisibleRange(range);
      } catch (e) {}
    };

    const sub1 = chartSpread.current.timeScale().subscribeVisibleTimeRangeChange(onVisibleRangeChangeFromSpread);
    const sub2 = chartZ.current.timeScale().subscribeVisibleTimeRangeChange(onVisibleRangeChangeFromZ);

    // resize observer
    const ro = new ResizeObserver(() => {
      try {
        chartSpread.current.applyOptions({ width: refSpread.current.clientWidth });
        chartZ.current.applyOptions({ width: refZ.current.clientWidth });
      } catch (e) {}
    });
    ro.observe(refSpread.current);
    ro.observe(refZ.current);

    return () => {
      try { sub1.unsubscribe(); } catch (e) {}
      try { sub2.unsubscribe(); } catch (e) {}
      try { ro.disconnect(); } catch (e) {}
      try { chartSpread.current.remove(); } catch (e) {}
      try { chartZ.current.remove(); } catch (e) {}
    };
  }, []);

  // update spread data
  useEffect(() => {
    if (!seriesSpread.current) return;
    try {
      const data = spreadSeries.map((d) => ({ time: Math.floor(d.timestamp / 1000), value: d.value }));
      if (data.length) seriesSpread.current.setData(data);
      else seriesSpread.current.setData([]);
    } catch (e) {
      console.warn('LWC spread update failed', e);
    }
  }, [spreadSeries]);

  // update z data and threshold lines
  useEffect(() => {
    if (!seriesZ.current) return;
    try {
      const data = zSeries.map((d) => ({ time: Math.floor(d.timestamp / 1000), value: d.value }));
      if (data.length) {
        seriesZ.current.setData(data);
        // threshold lines: span from first to last timestamp
        const first = data[0];
        const last = data[data.length - 1];
        const p2 = [{ time: first.time, value: 2 }, { time: last.time, value: 2 }];
        const m2 = [{ time: first.time, value: -2 }, { time: last.time, value: -2 }];
        thrPos.current.setData(p2);
        thrNeg.current.setData(m2);
      } else {
        seriesZ.current.setData([]);
        thrPos.current.setData([]);
        thrNeg.current.setData([]);
      }
    } catch (e) {
      console.warn('LWC z update failed', e);
    }
  }, [zSeries]);

  return (
    <div>
      <div ref={refSpread} style={{ width: '100%', height: heightSpread, marginBottom: 8 }} />
      <div ref={refZ} style={{ width: '100%', height: heightZ }} />
    </div>
  );
}
