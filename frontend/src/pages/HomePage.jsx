import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Sparkles, Layers, ShieldCheck, Activity, ArrowRight } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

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

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 p-8 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium">
            <Activity className="w-3.5 h-3.5" /> Production ML + Full-Stack Platform
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Intelligent Used Car Valuation &amp; Recommendation
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            AutoIntel AI combines tuned ensemble regression (Random Forest &amp; XGBoost), Split Conformal Prediction intervals, SHAP explainability, hybrid TF-IDF + KNN recommendation, and K-Means segmentation.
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
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Active Champion Model Telemetry
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Champion Model</p>
              <p className="text-base font-bold text-white mt-1">{meta.champion_model}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Test MAE (INR)</p>
              <p className="text-base font-bold text-emerald-400 mt-1">{formatINR(meta.final_test_metrics?.mae_inr)}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Test R² (INR)</p>
              <p className="text-base font-bold text-blue-400 mt-1">{meta.final_test_metrics?.r2_inr?.toFixed(4)}</p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Conformal Coverage</p>
              <p className="text-base font-bold text-purple-400 mt-1">
                {((meta.conformal?.empirical_test_coverage || 0) * 100).toFixed(1)}% (90% nom.)
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Note: {meta.target_definition}
          </p>
        </section>
      )}
    </div>
  );
}
