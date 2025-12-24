'use client';
import React from 'react';
import LWCStackedCharts from './LWCStackedCharts';

export default function PairAnalytics({ spreadSeries = [], zSeries = [], stats = {} }) {
  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium mb-2">Spread & Z-score (lightweight-charts)</h4>
        <LWCStackedCharts spreadSeries={spreadSeries} zSeries={zSeries} heightSpread={220} heightZ={160} />
      </div>

      <div className="p-2 border rounded text-sm">
        <strong>Stats</strong>
        <div>Hedge intercept: {stats.hedge_intercept ?? 'N/A'}</div>
        <div>Hedge beta: {stats.hedge_beta ?? 'N/A'}</div>
        <div>ADF stat: {stats.adf_stat ?? 'N/A'}, p: {stats.adf_p ?? 'N/A'}</div>
        <div>Num points: {stats.num_points ?? 0}</div>
        <div>Latest z: {stats.latest_z ?? 'N/A'}</div>
      </div>
    </div>
  );
}
