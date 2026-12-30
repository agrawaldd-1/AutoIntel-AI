import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History as HistoryIcon } from 'lucide-react';
import { historyApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/format';

export default function HistoryPage() {
  const { user } = useAuth();
  const [valuations, setValuations] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError('');
    Promise.all([historyApi.getValuations(), historyApi.getRecommendations()])
      .then(([v, r]) => {
        setValuations(v.items || []);
        setRecs(r.items || []);
      })
      .catch(() => setError('Unable to load saved history.'))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="surface-card p-10 text-center space-y-4 max-w-lg mx-auto my-8">
        <div className="w-10 h-10 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
          <HistoryIcon className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-white">Saved Valuation &amp; Recommendation History</h1>
        <p className="text-sm text-slate-400">Sign in to persist and review your valuation estimates and recommendation queries.</p>
        <Link to="/auth" className="btn-primary">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Activity History</h1>
        <p className="text-sm text-slate-400 mt-1">Persisted valuation estimates and recommendation searches for {user.email}.</p>
      </div>

      {error && (
        <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid lg:grid-cols-2 gap-6 animate-pulse">
          <div className="h-48 rounded-xl bg-slate-800/50" />
          <div className="h-48 rounded-xl bg-slate-800/50" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Recent Price Valuations ({valuations.length})</h2>
            {valuations.length === 0 ? (
              <p className="text-xs text-slate-500">No saved valuations yet.</p>
            ) : (
              <div className="space-y-3">
                {valuations.map((v) => (
                  <div key={v._id} className="rounded-lg bg-slate-950 border border-slate-800 p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">{v.inputSpecs?.brand} {v.inputSpecs?.model}</p>
                      <p className="text-xs text-slate-400">
                        {v.inputSpecs?.vehicle_age} yrs • {v.inputSpecs?.fuel_type} • {v.predictionResult?.market_segment}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {v.predictionResult?.model_version ? `v${v.predictionResult.model_version} • ` : ''}
                        {v.createdAt ? new Date(v.createdAt).toLocaleString() : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-blue-400">{formatINR(v.predictionResult?.estimated_price_inr)}</p>
                      <p className="text-[11px] text-slate-400">
                        [{formatINR(v.predictionResult?.lower_bound_inr)} – {formatINR(v.predictionResult?.upper_bound_inr)}]
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Recent Recommendation Searches ({recs.length})</h2>
            {recs.length === 0 ? (
              <p className="text-xs text-slate-500">No saved recommendation searches yet.</p>
            ) : (
              <div className="space-y-3">
                {recs.map((r) => (
                  <div key={r._id} className="rounded-lg bg-slate-950 border border-slate-800 p-4 space-y-1">
                    <p className="text-sm font-semibold text-white">
                      Budget: {formatINR(r.preferences?.min_budget || 0)} – {formatINR(r.preferences?.max_budget || 0)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {r.preferences?.fuel_type || 'Any Fuel'} • {r.preferences?.transmission_type || 'Any Transmission'} • {r.totalCandidates} matches
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
