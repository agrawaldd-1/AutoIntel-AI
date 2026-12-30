import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Sparkles, Layers, BarChart3, ShieldCheck, ArrowRight, ExternalLink, AlertTriangle } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

export default function HomePage() {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    mlApi.getMetadata().then(setMeta).catch(() => {});
  }, []);

  const capabilities = [
    {
      title: 'Conformal Price Valuation',
      desc: 'Estimate used-car listing prices with calibrated 90% Split Conformal Prediction intervals and optional asking-price deal checks.',
      to: '/valuation',
      icon: Calculator,
    },
    {
      title: 'Hybrid Recommender + KNN',
      desc: 'Mandatory budget and spec filtering paired with diversity-aware re-ranking, TF-IDF similarity, and KNN comparable cars.',
      to: '/recommend',
      icon: Sparkles,
    },
    {
      title: 'K-Means Market Segments',
      desc: 'Explore three unsupervised market clusters derived from historical CarDekho listings across price, age, and power.',
      to: '/segments',
      icon: Layers,
    },
    {
      title: 'Model Analytics & SHAP',
      desc: 'Inspect validation benchmarks across all four Random Forest and XGBoost configurations alongside global SHAP drivers.',
      to: '/analytics',
      icon: BarChart3,
    },
  ];

  const champVal = meta?.validation_comparison?.[meta?.champion_model];

  return (
    <div className="space-y-12">
      <section className="surface-card p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Automotive Intelligence Platform {meta?.model_version ? `• v${meta.model_version}` : ''}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Explainable Used Car Valuation &amp; Hybrid Discovery
          </h1>
          <p className="text-slate-300 text-base leading-relaxed max-w-2xl">
            AutoIntel AI pairs tuned ensemble regression with Split Conformal uncertainty intervals, local SHAP attributions, diversity-aware car recommendations, and K-Means market segmentation.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/valuation" className="btn-primary">
              Predict Car Price <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/recommend" className="btn-secondary">
              Find Recommended Cars
            </Link>
            <a
              href="https://github.com/agrawaldd-1/AutoIntel-AI"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              GitHub <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950/80 p-6 flex flex-col items-center justify-center space-y-3">
          <svg
            viewBox="0 0 360 140"
            className="w-full max-w-xs text-blue-400"
            fill="none"
            aria-label="Illustrative vehicle silhouette"
          >
            <path
              d="M32 96 L52 96 L64 68 C72 52 96 42 130 42 L212 42 C242 42 268 54 286 72 L324 78 C332 80 336 86 336 96 L312 96"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M104 96 L248 96" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="80" cy="98" r="20" stroke="#94a3b8" strokeWidth="2.5" />
            <circle cx="80" cy="98" r="8" stroke="currentColor" strokeWidth="2" />
            <circle cx="280" cy="98" r="20" stroke="#94a3b8" strokeWidth="2.5" />
            <circle cx="280" cy="98" r="8" stroke="currentColor" strokeWidth="2" />
            <path d="M112 48 L104 70 L248 70 L228 48" stroke="#475569" strokeWidth="1.5" />
          </svg>
          <p className="text-xs text-slate-500 text-center">
            Illustrative schematic — catalog listings are historical CarDekho records, not live inventory.
          </p>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {capabilities.map(({ title, desc, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="surface-card hover:border-slate-700 p-5 flex flex-col justify-between gap-4 transition"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-white">{title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
            <span className="text-xs font-medium text-blue-400 inline-flex items-center gap-1">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">How the ML System Works</h2>
          <ol className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <li>
              <strong className="text-white">1. Leakage-Safe Feature Pipeline:</strong> Splits 15,244 deduplicated listings via 10-fold price-stratified <code className="text-blue-300">StratifiedGroupKFold</code> and engineers <code className="text-blue-300">km_per_year</code>, <code className="text-blue-300">power_to_engine_ratio</code>, <code className="text-blue-300">engine_power_log</code>, and <code className="text-blue-300">brand_tier_ord</code>.
            </li>
            <li>
              <strong className="text-white">2. Conformal Intervals &amp; SHAP:</strong> Predicts log-price with <code className="text-blue-300">XGBoost_Baseline</code>, applies independent Split Conformal calibration (<code className="text-blue-300">q_hat_log = 0.2599</code>) for 90% nominal coverage, and computes local TreeExplainer attributions.
            </li>
            <li>
              <strong className="text-white">3. Hybrid Discovery &amp; Segmentation:</strong> Enforces strict filters, ranks via weighted TF-IDF + numerical + categorical similarity with diversity capping (max 2 per brand-model), and groups vehicles via K-Means (<code className="text-blue-300">K = 3</code>).
            </li>
          </ol>
        </div>

        <div className="lg:col-span-6 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" /> Verified Model Performance Preview
            </h2>
            <Link to="/analytics" className="text-xs text-blue-400 hover:underline">
              Full Analytics →
            </Link>
          </div>
          {meta ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
                <p className="text-[11px] text-slate-400">Champion (Validation)</p>
                <p className="text-sm font-bold text-white mt-0.5">{meta.champion_model} v{meta.model_version}</p>
              </div>
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
                <p className="text-[11px] text-slate-400">Validation MAE (INR)</p>
                <p className="text-sm font-bold text-white mt-0.5">{formatINR(champVal?.mae_inr)}</p>
              </div>
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
                <p className="text-[11px] text-slate-400">Validation R² (INR)</p>
                <p className="text-sm font-bold text-blue-400 mt-0.5">{champVal?.r2_inr?.toFixed(4)}</p>
              </div>
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
                <p className="text-[11px] text-slate-400">90% Conformal Coverage</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {((meta.conformal?.empirical_test_coverage || 0) * 100).toFixed(2)}%
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 animate-pulse">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-lg bg-slate-800/60" />
              ))}
            </div>
          )}

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-slate-400 flex gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Prices reflect historical CarDekho advertised listings (not verified transaction prices). Rare luxury brands with 1–3 samples carry higher uncertainty.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
