import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, BarChart3, CheckCircle2 } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

const MODEL_ORDER = [
  'XGBoost_Baseline',
  'XGBoost_Tuned',
  'RandomForest_Tuned',
  'RandomForest_Baseline',
];

export default function AnalyticsPage() {
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    mlApi.getMetadata().then(setMeta).catch(() => setError('Unable to load model analytics metadata.'));
  }, []);

  if (error) {
    return <div className="surface-card p-6 text-sm text-rose-400">{error}</div>;
  }

  if (!meta) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded bg-slate-800/70" />
        <div className="h-48 rounded-xl bg-slate-800/50" />
        <div className="h-64 rounded-xl bg-slate-800/50" />
      </div>
    );
  }

  const valComp = meta.validation_comparison || {};
  const modelRows = MODEL_ORDER.filter((k) => valComp[k]).map((k) => ({ name: k, ...valComp[k] }));
  const diag = meta.final_test_metrics || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Model Analytics &amp; Benchmarks</h1>
          <p className="text-sm text-slate-400 mt-1">
            Technical evaluation of Random Forest &amp; XGBoost configurations, conformal calibration, and global SHAP drivers.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-xs font-semibold text-blue-300">
          <CheckCircle2 className="w-3.5 h-3.5" /> Champion: {meta.champion_model} v{meta.model_version}
        </span>
      </div>

      <section className="surface-card p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Validation Comparison (4 Evaluated Configurations)</h2>
        <p className="text-xs text-slate-400">
          Champion selection uses Validation RMSE and MAE only. Baseline configurations did not run cross-validation search, so CV/tuning fields are reported as N/A.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4">Configuration</th>
                <th className="py-2.5 pr-4">Val MAE (INR)</th>
                <th className="py-2.5 pr-4">Val RMSE (INR)</th>
                <th className="py-2.5 pr-4">Val R² (INR)</th>
                <th className="py-2.5 pr-4">Val R² (Log-Scale)</th>
                <th className="py-2.5 pr-4">CV RMSE (Log)</th>
                <th className="py-2.5 pr-4">Latency</th>
                <th className="py-2.5">Model Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              {modelRows.map((m) => (
                <tr key={m.name} className={m.name === meta.champion_model ? 'bg-blue-500/5' : ''}>
                  <td className="py-3 pr-4 font-semibold">
                    {m.name}
                    {m.name === meta.champion_model && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-600/20 text-blue-300 text-[10px]">Champion</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">{formatINR(m.mae_inr)}</td>
                  <td className="py-3 pr-4">{formatINR(m.rmse_inr)}</td>
                  <td className="py-3 pr-4">{m.r2_inr?.toFixed(4)}</td>
                  <td className="py-3 pr-4">{m.r2_log?.toFixed(4)}</td>
                  <td className="py-3 pr-4">{m.cv_rmse_log_mean !== undefined ? m.cv_rmse_log_mean.toFixed(4) : 'N/A'}</td>
                  <td className="py-3 pr-4">{m.inference_ms_per_sample !== undefined ? `${m.inference_ms_per_sample.toFixed(3)} ms` : 'N/A'}</td>
                  <td className="py-3">{m.model_size_mb !== undefined ? `${m.model_size_mb.toFixed(2)} MB` : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Diagnostic Test Metrics ({meta.champion_model})</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Diagnostic Test MAE (INR)</p>
              <p className="text-sm font-bold text-white mt-0.5">{formatINR(diag.mae_inr)}</p>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Diagnostic Test MedAE (INR)</p>
              <p className="text-sm font-bold text-white mt-0.5">{formatINR(diag.medae_inr)}</p>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Diagnostic Test RMSE (INR)</p>
              <p className="text-sm font-bold text-white mt-0.5">{formatINR(diag.rmse_inr)}</p>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Diagnostic R² (INR)</p>
              <p className="text-sm font-bold text-blue-400 mt-0.5">{diag.r2_inr?.toFixed(4)}</p>
            </div>
          </div>
          <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Log-Scale R² (not INR accuracy)</span>
            <span className="font-semibold text-slate-200">{diag.r2_log?.toFixed(4)}</span>
          </div>
          <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Split Conformal Empirical Coverage (90% Nominal)</span>
              <span className="font-semibold text-white">{((meta.conformal?.empirical_test_coverage || 0) * 100).toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Average Conformal Interval Width</span>
              <span className="font-semibold text-white">{formatINR(meta.conformal?.avg_test_interval_width_inr)}</span>
            </div>
          </div>
        </div>

        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" /> Global SHAP Feature Importance
            </h2>
            <span className="text-[11px] text-slate-400">Mean |SHAP| on log-price</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={meta.global_shap_top10 || []} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis type="category" dataKey="Feature" stroke="#e2e8f0" fontSize={11} width={125} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                <Bar dataKey="Mean_Abs_SHAP_Log" fill="#3b82f6" radius={[4, 4, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-500">
            Provenance: Computed via TreeExplainer on diagnostic test samples during v1.1.1 artifact export; reflects log-price magnitude, not direct INR causality.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 text-xs text-slate-300 space-y-1.5">
        <div className="flex items-center gap-2 text-amber-300 font-semibold">
          <AlertTriangle className="w-4 h-4" /> Dataset &amp; Evaluation Limitations
        </div>
        <p>• The diagnostic test partition was inspected during prior evaluation and is not an independent holdout confirmation.</p>
        <p>• {meta.target_definition} (CarDekho snapshot; 15,411 raw rows, 15,244 deduplicated listings).</p>
        <p>• Rare luxury vehicles (1–3 training samples) inflate squared INR RMSE and trigger OOD warnings during inference.</p>
      </section>
    </div>
  );
}
