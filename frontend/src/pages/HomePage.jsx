import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Sparkles, Layers, ShieldCheck, Activity, ArrowRight, AlertTriangle } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

const MODEL_ORDER = [
  'XGBoost_Baseline',
  'XGBoost_Tuned',
  'RandomForest_Tuned',
  'RandomForest_Baseline',
];

export default function HomePage() {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    mlApi.getMetadata().then(setMeta).catch(() => {});
  }, []);

  const cards = [
    {
      title: 'Conformal Price Valuation',
      desc: 'Predict used car listing prices with calibrated 90% Split Conformal Prediction intervals and SHAP feature explanations.',
      to: '/valuation',
      icon: Calculator,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      title: 'Hybrid Recommender + KNN',
      desc: 'Mandatory budget & spec filtering combined with TF-IDF cosine similarity, numerical distance, and KNN comparable cars.',
      to: '/recommend',
      icon: Sparkles,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'K-Means Market Segments',
      desc: 'Unsupervised clustering of 15,000+ CarDekho listings into interpretable automotive price and usage segments.',
      to: '/segments',
      icon: Layers,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    },
  ];

  const valComp = meta?.validation_comparison || {};
  const modelRows = MODEL_ORDER.filter((k) => valComp[k]).map((k) => ({ name: k, ...valComp[k] }));

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 p-8 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium">
            <Activity className="w-3.5 h-3.5" /> Production ML + Full-Stack Platform {meta?.model_version ? `• v${meta.model_version}` : ''}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Intelligent Used Car Valuation &amp; Recommendation
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            AutoIntel AI combines ensemble regression (Random Forest &amp; XGBoost), Split Conformal Prediction intervals, SHAP explainability, hybrid TF-IDF + KNN recommendation, and K-Means segmentation.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/valuation"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition"
            >
              Estimate Car Price <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/recommend"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-sm transition"
            >
              Find Matching Cars
            </Link>
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {cards.map(({ title, desc, to, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 p-6 transition flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-white group-hover:text-blue-400 transition">{title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
            <span className="text-xs font-medium text-blue-400 inline-flex items-center gap-1">
              Open tool <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </section>

      {meta && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Champion Model Telemetry (v{meta.model_version})
            </div>
            <span className="text-xs text-slate-400">Selected on Validation RMSE &amp; MAE</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Champion Model</p>
              <p className="text-base font-bold text-white mt-1">{meta.champion_model}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Diagnostic Test MAE</p>
              <p className="text-base font-bold text-emerald-400 mt-1">{formatINR(meta.final_test_metrics?.mae_inr)}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Diagnostic Test R² (INR)</p>
              <p className="text-base font-bold text-blue-400 mt-1">{meta.final_test_metrics?.r2_inr?.toFixed(4)}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Conformal Coverage</p>
              <p className="text-base font-bold text-purple-400 mt-1">
                {((meta.conformal?.empirical_test_coverage || 0) * 100).toFixed(2)}% (90% nom.)
              </p>
            </div>
          </div>

          {modelRows.length > 0 && (
            <div className="overflow-x-auto">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Validation Model Comparison (4 Evaluated Configurations)
              </h3>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-4">Model</th>
                    <th className="py-2 pr-4">Val MAE (INR)</th>
                    <th className="py-2 pr-4">Val RMSE (INR)</th>
                    <th className="py-2 pr-4">Val R² (INR)</th>
                    <th className="py-2 pr-4">CV RMSE (log)</th>
                    <th className="py-2 pr-4">Latency</th>
                    <th className="py-2">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {modelRows.map((m) => (
                    <tr key={m.name} className={m.name === meta.champion_model ? 'bg-blue-500/5' : ''}>
                      <td className="py-2.5 pr-4 font-semibold">
                        {m.name}
                        {m.name === meta.champion_model && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px]">
                            Champion
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4">{formatINR(m.mae_inr)}</td>
                      <td className="py-2.5 pr-4">{formatINR(m.rmse_inr)}</td>
                      <td className="py-2.5 pr-4">{m.r2_inr?.toFixed(4)}</td>
                      <td className="py-2.5 pr-4">
                        {m.cv_rmse_log_mean !== undefined ? m.cv_rmse_log_mean.toFixed(4) : 'N/A'}
                      </td>
                      <td className="py-2.5 pr-4">
                        {m.inference_ms_per_sample !== undefined ? `${m.inference_ms_per_sample.toFixed(3)} ms` : 'N/A'}
                      </td>
                      <td className="py-2.5">
                        {m.model_size_mb !== undefined ? `${m.model_size_mb.toFixed(2)} MB` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4 text-xs text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" /> Model &amp; Data Limitations
            </div>
            <p>• {meta.target_definition} (historical CarDekho snapshot, not verified final sale price).</p>
            <p>• Rare luxury brands (1–3 training examples, e.g., Ferrari, Rolls-Royce, Bentley) have high uncertainty and trigger OOD warnings.</p>
            <p>• Diagnostic test metrics are reported for transparency after prior split inspection and are not an independent holdout confirmation.</p>
          </div>
        </section>
      )}
    </div>
  );
}
