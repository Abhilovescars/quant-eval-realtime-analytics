// frontend/components/PriceChart.js
import React, { useEffect, useRef } from "react";
import { createChart } from "lightweight-charts";

/**
 * Props:
 *  - seriesData: [{time: unix_sec, value: number}, ...] optional initial series
 *  - onMount(chartApi) optional
 */
export default function PriceChart({ seriesData = [], height = 300, onMount }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    // create chart
    chartRef.current = createChart(ref.current, {
      width: ref.current.clientWidth || 800,
      height: height,
      layout: { backgroundColor: "#ffffff", textColor: "#333" },
      rightPriceScale: { scaleMargins: { top: 0.2, bottom: 0.2 } },
      timeScale: { timeVisible: true, secondsVisible: true },
    });

    lineRef.current = chartRef.current.addLineSeries({ priceLineVisible: true });
    if (seriesData && seriesData.length) {
      // lightweight-charts expects time in either yyyy-mm-dd or unix (seconds)
      const data = seriesData.map((d) => ({ time: Math.floor(d.time), value: d.value }));
      lineRef.current.setData(data);
    }

    if (onMount) onMount(chartRef.current);

    // resize observer
    const ro = new ResizeObserver(() => {
      chartRef.current.applyOptions({ width: ref.current.clientWidth });
    });
    ro.observe(ref.current);

    return () => {
      try {
        ro.disconnect();
      } catch (e) {}
      chartRef.current.remove();
    };
  }, []);

  // allow external updates via setData on the seriesRef
  useEffect(() => {
    if (!lineRef.current) return;
    if (!seriesData || seriesData.length === 0) return;
    const last = seriesData[seriesData.length - 1];
    // append latest point
    lineRef.current.update({ time: Math.floor(last.time), value: last.value });
  }, [seriesData]);

  return <div ref={ref} style={{ width: "100%", height: height }} />;
}
