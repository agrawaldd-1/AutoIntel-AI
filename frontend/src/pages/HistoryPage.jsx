import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { historyApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/format';

export default function HistoryPage() {
  const { user } = useAuth();
  const [valuations, setValuations] = useState([]);
  const [recs, setRecs] = useState([]);

  useEffect(() => {
    if (!user) return;
    historyApi.getValuations().then((d) => setValuations(d.items || [])).catch(() => {});
    historyApi.getRecommendations().then((d) => setRecs(d.items || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-3">
        <h1 className="text-xl font-bold text-white">Saved Valuation &amp; Recommendation History</h1>
        <p className="text-sm text-slate-400">Sign in to persist and review your valuation and recommendation queries.</p>
        <Link to="/auth" className="inline-block px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-white">Your Activity History</h1>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Recent Price Valuations ({valuations.length})</h2>
          {valuations.length === 0 ? (
            <p className="text-xs text-slate-500">No saved valuations yet.</p>
          ) : (
            <div className="space-y-3">
              {valuations.map((v) => (
                <div key={v._id} className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{v.inputSpecs?.brand} {v.inputSpecs?.model}</p>
                    <p className="text-xs text-slate-400">{v.inputSpecs?.vehicle_age} yrs • {v.inputSpecs?.fuel_type} • {v.predictionResult?.market_segment}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400">{formatINR(v.predictionResult?.estimated_price_inr)}</p>
                    <p className="text-[11px] text-slate-500">
                      [{formatINR(v.predictionResult?.lower_bound_inr)} – {formatINR(v.predictionResult?.upper_bound_inr)}]
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Recent Recommendation Searches ({recs.length})</h2>
          {recs.length === 0 ? (
            <p className="text-xs text-slate-500">No saved recommendation searches yet.</p>
          ) : (
            <div className="space-y-3">
              {recs.map((r) => (
                <div key={r._id} className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
                  <p className="text-sm font-semibold text-white">
                    Budget: {formatINR(r.preferences?.min_budget || 0)} – {formatINR(r.preferences?.max_budget || 0)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {r.preferences?.fuel_type || 'Any Fuel'} • {r.preferences?.transmission_type || 'Any Transmission'} • {r.totalCandidates} matches
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
