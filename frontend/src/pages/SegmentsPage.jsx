import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Layers, Info } from 'lucide-react';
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
          Unsupervised K-Means clustering (without PCA) across price, age, kilometers driven, mileage, engine CC, and power.
        </p>
      </div>

      {error && (
        <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {!data && !error && (
        <div className="grid sm:grid-cols-3 gap-5 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-44 rounded-xl bg-slate-800/50" />)}
        </div>
      )}

      {data && (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            {data.segments.map((seg) => (
              <div key={seg.cluster_id} className="surface-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400">
                    <Layers className="w-3.5 h-3.5" /> Cluster #{seg.cluster_id}
                  </span>
                  <span className="text-xs text-slate-400">{seg.count.toLocaleString()} listings</span>
                </div>
                <h2 className="text-lg font-bold text-white">{seg.market_segment}</h2>
                <dl className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-slate-800">
                  <div>
                    <dt className="text-slate-400">Avg Listing Price</dt>
                    <dd className="font-semibold text-blue-400 mt-0.5">{formatINR(seg.avg_price_inr)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Avg Age</dt>
                    <dd className="font-semibold text-white mt-0.5">{seg.avg_age_years} yrs</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Avg Kilometers</dt>
                    <dd className="font-semibold text-white mt-0.5">{seg.avg_km_driven?.toLocaleString()} km</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Avg Mileage</dt>
                    <dd className="font-semibold text-white mt-0.5">{seg.avg_mileage} km/l</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Avg Power</dt>
                    <dd className="font-semibold text-white mt-0.5">{seg.avg_max_power_bhp} bhp</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Avg Engine</dt>
                    <dd className="font-semibold text-white mt-0.5">{seg.avg_engine_cc} cc</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="surface-card p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Average Listing Price by Segment (INR)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.segments}>
                    <XAxis dataKey="market_segment" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                    <Bar dataKey="avg_price_inr" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="surface-card p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Listing Count by Segment</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.segments}>
                    <XAxis dataKey="market_segment" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="surface-card p-6 space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-white">
              <Info className="w-4 h-4 text-blue-400" /> Clustering Methodology &amp; Limitations
            </div>
            <p>
              K-Means (<code className="text-blue-300">K = {data.optimal_k}</code>, <code className="text-blue-300">k-means++</code>) is fitted on standardized features with <code className="text-blue-300">log1p</code> applied to skewed price and odometer columns (no PCA).
            </p>
            <p className="text-slate-400">
              Validation metrics (v1.1.1): Silhouette Score ≈ 0.268, Stability ARI ≈ 0.996. A moderate Silhouette score reflects natural overlap between everyday hatchbacks and mid-range sedans rather than crisp spherical separation.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
