import { useEffect, useState } from 'react';
import { Sparkles, Search, Info, Scale, X } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR } from '../utils/format';

export default function RecommendPage() {
  const [brands, setBrands] = useState([]);
  const [prefs, setPrefs] = useState({
    min_budget: 300000,
    max_budget: 800000,
    brand: '',
    fuel_type: 'Petrol',
    transmission_type: 'Manual',
    max_age: 7,
    max_km: '',
    min_mileage: '',
    sort_by: 'relevance',
    top_k: 9,
  });
  const [results, setResults] = useState(null);
  const [similarModal, setSimilarModal] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    mlApi.getMetadata().then((m) => setBrands(m.brand_options || [])).catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (prefs.min_budget !== '' && prefs.max_budget !== '' && Number(prefs.min_budget) > Number(prefs.max_budget)) {
      setError('Minimum budget cannot exceed maximum budget.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        min_budget: prefs.min_budget !== '' ? Number(prefs.min_budget) : null,
        max_budget: prefs.max_budget !== '' ? Number(prefs.max_budget) : null,
        brands: prefs.brand ? [prefs.brand] : null,
        fuel_type: prefs.fuel_type || null,
        transmission_type: prefs.transmission_type || null,
        max_age: prefs.max_age !== '' ? Number(prefs.max_age) : null,
        max_km: prefs.max_km !== '' ? Number(prefs.max_km) : null,
        min_mileage: prefs.min_mileage !== '' ? Number(prefs.min_mileage) : null,
        sort_by: prefs.sort_by,
        diversify: true,
        max_per_model: 2,
        top_k: Number(prefs.top_k),
        allow_relaxed: false,
      };
      const data = await mlApi.recommendCars(payload);
      setResults(data);
      setCompareList([]);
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

  const toggleCompare = (car) => {
    setCompareList((prev) => {
      const exists = prev.some((c) => c.car_id === car.car_id);
      if (exists) return prev.filter((c) => c.car_id !== car.car_id);
      if (prev.length >= 3) return prev;
      return [...prev, car];
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Hybrid Car Discovery &amp; KNN Finder</h1>
          <p className="text-sm text-slate-400 mt-1">
            Strict constraint filtering + diversity-aware re-ranking (max 2 per brand-model) + TF-IDF, numerical &amp; categorical scoring.
          </p>
        </div>
        {compareList.length >= 2 && (
          <button onClick={() => setCompareOpen(true)} className="btn-primary text-xs py-2">
            <Scale className="w-4 h-4" /> Compare Selected ({compareList.length})
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="surface-card p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div>
          <label htmlFor="rec-min-b" className="block text-xs text-slate-400 mb-1">Min Budget (INR)</label>
          <input id="rec-min-b" type="number" value={prefs.min_budget} onChange={(e) => setPrefs({ ...prefs, min_budget: e.target.value })} className="surface-input" />
        </div>
        <div>
          <label htmlFor="rec-max-b" className="block text-xs text-slate-400 mb-1">Max Budget (INR)</label>
          <input id="rec-max-b" type="number" value={prefs.max_budget} onChange={(e) => setPrefs({ ...prefs, max_budget: e.target.value })} className="surface-input" />
        </div>
        <div>
          <label htmlFor="rec-brand" className="block text-xs text-slate-400 mb-1">Preferred Brand</label>
          <select id="rec-brand" value={prefs.brand} onChange={(e) => setPrefs({ ...prefs, brand: e.target.value })} className="surface-input">
            <option value="">Any Brand</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="rec-fuel" className="block text-xs text-slate-400 mb-1">Fuel Type</label>
          <select id="rec-fuel" value={prefs.fuel_type} onChange={(e) => setPrefs({ ...prefs, fuel_type: e.target.value })} className="surface-input">
            <option value="">Any</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="CNG">CNG</option>
          </select>
        </div>
        <div>
          <label htmlFor="rec-trans" className="block text-xs text-slate-400 mb-1">Transmission</label>
          <select id="rec-trans" value={prefs.transmission_type} onChange={(e) => setPrefs({ ...prefs, transmission_type: e.target.value })} className="surface-input">
            <option value="">Any</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
        </div>
        <div>
          <label htmlFor="rec-age" className="block text-xs text-slate-400 mb-1">Max Age (Yrs)</label>
          <input id="rec-age" type="number" value={prefs.max_age} onChange={(e) => setPrefs({ ...prefs, max_age: e.target.value })} className="surface-input" />
        </div>
        <div>
          <label htmlFor="rec-km" className="block text-xs text-slate-400 mb-1">Max Kilometers</label>
          <input id="rec-km" type="number" placeholder="Any" value={prefs.max_km} onChange={(e) => setPrefs({ ...prefs, max_km: e.target.value })} className="surface-input" />
        </div>
        <div>
          <label htmlFor="rec-mileage" className="block text-xs text-slate-400 mb-1">Min Mileage (km/l)</label>
          <input id="rec-mileage" type="number" step="any" placeholder="Any" value={prefs.min_mileage} onChange={(e) => setPrefs({ ...prefs, min_mileage: e.target.value })} className="surface-input" />
        </div>
        <div>
          <label htmlFor="rec-sort" className="block text-xs text-slate-400 mb-1">Sort Within Top-K</label>
          <select id="rec-sort" value={prefs.sort_by} onChange={(e) => setPrefs({ ...prefs, sort_by: e.target.value })} className="surface-input">
            <option value="relevance">Relevance Score</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="age_asc">Age: Newest First</option>
            <option value="mileage_desc">Mileage: Highest First</option>
            <option value="km_asc">Kilometers: Lowest First</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          <Search className="w-4 h-4" /> {loading ? 'Searching...' : 'Recommend'}
        </button>
      </form>

      {error && (
        <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {loading && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-52 rounded-xl bg-slate-800/50" />)}
        </div>
      )}

      {!loading && results && (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>
              <strong>{results.total_candidates}</strong> matching candidates • Showing{' '}
              <strong>{results.unique_models_returned}</strong> unique models across{' '}
              <strong>{results.unique_brands_returned}</strong> brands ({results.latency_ms} ms).
              {results.sort_scope === 'selected_top_k' && ' Sorting applies within selected top-K diverse results.'}
              {results.diversity_fallback_used && ' Diversity fallback used due to limited distinct models.'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <Info className="w-3.5 h-3.5" /> {results.listing_notice}
            </span>
          </div>

          {results.recommendations.length === 0 ? (
            <div className="surface-card border-dashed p-10 text-center text-sm text-slate-400">
              No vehicles match all mandatory constraints. Try widening your budget, age, or kilometer limits.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {results.recommendations.map((car) => {
                const isSelected = compareList.some((c) => c.car_id === car.car_id);
                return (
                  <div key={car.car_id} className="surface-card p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="font-semibold text-white">{car.brand} {car.model}</h2>
                          <p className="text-xs text-slate-400">
                            {car.vehicle_age} yrs • {car.km_driven.toLocaleString()} km • {car.mileage} km/l
                          </p>
                          <p className="text-xs text-slate-500">
                            {car.fuel_type} • {car.transmission_type} • {car.seller_type}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-300 text-xs font-semibold">
                          {(car.match_score * 100).toFixed(0)}%
                        </span>
                      </div>

                      <div className="text-xl font-bold text-white">{formatINR(car.selling_price)}</div>

                      {car.score_explanation && (
                        <p className="text-[11px] text-slate-400">{car.score_explanation}</p>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {car.matching_preferences.map((m, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">{m}</span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => handleFindSimilar(car.car_id)}
                        className="btn-secondary py-2 px-2.5 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-blue-400" /> KNN Similar
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(car)}
                        className={`py-2 px-2.5 rounded-lg text-xs font-medium border transition ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                            : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Compare'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {similarModal && (
        <div className="surface-card border-blue-500/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              KNN Comparable Cars to {similarModal.reference_car.brand} {similarModal.reference_car.model} ({formatINR(similarModal.reference_car.selling_price)})
            </h2>
            <button onClick={() => setSimilarModal(null)} className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1">
              <X className="w-4 h-4" /> Close
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarModal.similar_cars.map((c) => (
              <div key={c.car_id} className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-1">
                <p className="font-semibold text-sm text-white">{c.brand} {c.model}</p>
                <p className="text-xs text-slate-400">{c.vehicle_age} yrs • {c.fuel_type} • {c.transmission_type}</p>
                <p className="text-sm font-bold text-blue-400">{formatINR(c.selling_price)}</p>
                <p className="text-[11px] text-emerald-400">KNN Similarity: {(c.similarity_score * 100).toFixed(1)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {compareOpen && compareList.length >= 2 && (
        <div className="surface-card border-blue-500/40 p-6 space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Vehicle Comparison ({compareList.length} Selected)</h2>
            <button onClick={() => setCompareOpen(false)} className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1">
              <X className="w-4 h-4" /> Close
            </button>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4">Attribute</th>
                {compareList.map((c) => (
                  <th key={c.car_id} className="py-2 pr-4 text-white">{c.brand} {c.model}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              <tr><td className="py-2 pr-4 text-slate-400">Listing Price</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4 font-semibold text-blue-400">{formatINR(c.selling_price)}</td>)}</tr>
              <tr><td className="py-2 pr-4 text-slate-400">Age</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4">{c.vehicle_age} yrs</td>)}</tr>
              <tr><td className="py-2 pr-4 text-slate-400">Kilometers</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4">{c.km_driven.toLocaleString()} km</td>)}</tr>
              <tr><td className="py-2 pr-4 text-slate-400">Mileage</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4">{c.mileage} km/l</td>)}</tr>
              <tr><td className="py-2 pr-4 text-slate-400">Engine / Power</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4">{c.engine} cc / {c.max_power} bhp</td>)}</tr>
              <tr><td className="py-2 pr-4 text-slate-400">Fuel / Trans</td>{compareList.map((c) => <td key={c.car_id} className="py-2 pr-4">{c.fuel_type} / {c.transmission_type}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
