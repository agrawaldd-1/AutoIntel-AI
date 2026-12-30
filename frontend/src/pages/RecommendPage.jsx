import { useState } from 'react';
import { Sparkles, Search } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

export default function RecommendPage() {
  const [prefs, setPrefs] = useState({
    min_budget: 300000,
    max_budget: 800000,
    fuel_type: 'Petrol',
    transmission_type: 'Manual',
    max_age: 7,
    top_k: 9,
  });
  const [results, setResults] = useState(null);
  const [similarModal, setSimilarModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        min_budget: prefs.min_budget ? Number(prefs.min_budget) : null,
        max_budget: prefs.max_budget ? Number(prefs.max_budget) : null,
        fuel_type: prefs.fuel_type || null,
        transmission_type: prefs.transmission_type || null,
        max_age: prefs.max_age ? Number(prefs.max_age) : null,
        top_k: Number(prefs.top_k),
        allow_relaxed: false,
      };
      const data = await mlApi.recommendCars(payload);
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleFindSimilar = async (carId) => {
    try {
      const data = await mlApi.similarCars({ car_id: carId, top_k: 4 });
      setSimilarModal(data);
    } catch {
      setError('Failed to fetch KNN comparable cars.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Hybrid Car Recommendation &amp; KNN Finder</h1>
        <p className="text-sm text-slate-400 mt-1">
          Mandatory constraint filtering + TF-IDF cosine similarity + scaled numerical distance + categorical matching.
        </p>
      </div>

      <form onSubmit={handleSearch} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 grid sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Min Budget (INR)</label>
          <input type="number" value={prefs.min_budget} onChange={(e) => setPrefs({ ...prefs, min_budget: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Max Budget (INR)</label>
          <input type="number" value={prefs.max_budget} onChange={(e) => setPrefs({ ...prefs, max_budget: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Fuel Type</label>
          <select value={prefs.fuel_type} onChange={(e) => setPrefs({ ...prefs, fuel_type: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
            <option value="">Any</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="CNG">CNG</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Transmission</label>
          <select value={prefs.transmission_type} onChange={(e) => setPrefs({ ...prefs, transmission_type: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
            <option value="">Any</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Max Age (Yrs)</label>
          <input type="number" value={prefs.max_age} onChange={(e) => setPrefs({ ...prefs, max_age: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
        </div>
        <button type="submit" disabled={loading} className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition">
          <Search className="w-4 h-4" /> {loading ? 'Searching...' : 'Recommend'}
        </button>
      </form>

      {error && <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">{error}</p>}

      {results && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Found {results.total_candidates} matching vehicles ({results.latency_ms} ms)</span>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.recommendations.map((car) => (
              <div key={car.car_id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-white">{car.brand} {car.model}</h3>
                      <p className="text-xs text-slate-400">{car.vehicle_age} yrs • {car.km_driven.toLocaleString()} km • {car.fuel_type} • {car.transmission_type}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                      {(car.match_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="text-xl font-bold text-blue-400">{formatINR(car.selling_price)}</div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {car.matching_preferences.map((m, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">{m}</span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => handleFindSimilar(car.car_id)}
                  className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Find KNN Similar Cars
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {similarModal && (
        <div className="rounded-2xl border border-blue-500/30 bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              KNN Comparable Cars to {similarModal.reference_car.brand} {similarModal.reference_car.model} ({formatINR(similarModal.reference_car.selling_price)})
            </h2>
            <button onClick={() => setSimilarModal(null)} className="text-xs text-slate-400 hover:text-white">Close</button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarModal.similar_cars.map((c) => (
              <div key={c.car_id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                <p className="font-semibold text-sm text-white">{c.brand} {c.model}</p>
                <p className="text-xs text-slate-400">{c.vehicle_age} yrs • {c.fuel_type} • {c.transmission_type}</p>
                <p className="text-sm font-bold text-blue-400">{formatINR(c.selling_price)}</p>
                <p className="text-[11px] text-emerald-400">Similarity: {(c.similarity_score * 100).toFixed(1)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
