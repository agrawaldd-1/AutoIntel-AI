import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

export default function SegmentsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    mlApi.getSegments().then(setData).catch(() => setError('Unable to load K-Means market segments.'));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">K-Means Car Market Segmentation</h1>
        <p className="text-sm text-slate-400 mt-1">
          Unsupervised clustering (without PCA) across price, age, kilometers driven, mileage, engine CC, and power.
        </p>
      </div>

      {error && <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">{error}</p>}

      {data && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.segments.map((seg) => (
              <div key={seg.cluster_id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-400">Cluster #{seg.cluster_id}</span>
                  <span className="text-xs text-slate-400">{seg.count.toLocaleString()} cars</span>
                </div>
                <h2 className="text-base font-bold text-white">{seg.market_segment}</h2>
                <div className="space-y-1 text-xs text-slate-300">
                  <p>Avg Price: <span className="font-semibold text-blue-400">{formatINR(seg.avg_price_inr)}</span></p>
                  <p>Avg Age: {seg.avg_age_years} yrs • Avg Power: {seg.avg_max_power_bhp} bhp</p>
                  <p>Avg Engine: {seg.avg_engine_cc} cc • Mileage: {seg.avg_mileage} km/l</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Average Listing Price by Market Segment (INR)</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.segments}>
                  <XAxis dataKey="market_segment" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Bar dataKey="avg_price_inr" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
