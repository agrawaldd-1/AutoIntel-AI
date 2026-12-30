import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR, formatLakhs } from '../utils/format';

export default function ValuationPage() {
  const [meta, setMeta] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      brand: 'Hyundai',
      model: 'i20',
      vehicle_age: 5,
      km_driven: 45000,
      seller_type: 'Individual',
      fuel_type: 'Petrol',
      transmission_type: 'Manual',
      mileage: 18.6,
      engine: 1197,
      max_power: 81.86,
      seats: 5,
    },
  });

  const selectedBrand = watch('brand');

  useEffect(() => {
    mlApi.getMetadata().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    if (meta?.models_by_brand?.[selectedBrand]?.length) {
      const models = meta.models_by_brand[selectedBrand];
      if (!models.includes(watch('model'))) {
        setValue('model', models[0]);
      }
    }
  }, [selectedBrand, meta, setValue, watch]);

  const onSubmit = async (values) => {
    setLoading(true);
    setError('');
    try {
      const { asking_price: _asking, ...specs } = values;
      const data = await mlApi.predictPrice({
        ...specs,
        vehicle_age: Number(specs.vehicle_age),
        km_driven: Number(specs.km_driven),
        mileage: Number(specs.mileage),
        engine: Number(specs.engine),
        max_power: Number(specs.max_power),
        seats: Number(specs.seats),
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to compute valuation. Ensure ML & backend services are running.');
    } finally {
      setLoading(false);
    }
  };

  const brandOptions = meta?.brand_options || ['Hyundai', 'Maruti', 'Honda', 'Tata', 'Toyota'];
  const modelOptions = meta?.models_by_brand?.[selectedBrand] || ['i20', 'Swift', 'City', 'Nexon', 'Innova'];
  const fuelOptions = meta?.fuel_options || ['Petrol', 'Diesel', 'CNG', 'LPG', 'Electric'];
  const transOptions = meta?.transmission_options || ['Manual', 'Automatic'];
  const sellerOptions = meta?.seller_options || ['Individual', 'Dealer', 'Trustmark Dealer'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Used Car Price Valuation</h1>
        <p className="text-sm text-slate-400 mt-1">
          Enter vehicle specifications to get an estimated listing price, 90% Split Conformal Prediction interval, K-Means segment, and local SHAP attributions.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Brand</label>
              <select {...register('brand')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
                {brandOptions.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Model</label>
              <select {...register('model')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
                {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Vehicle Age (Years)</label>
              <input type="number" {...register('vehicle_age', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Kilometers Driven</label>
              <input type="number" {...register('km_driven', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Fuel Type</label>
              <select {...register('fuel_type')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
                {fuelOptions.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Transmission</label>
              <select {...register('transmission_type')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
                {transOptions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Seller Type</label>
              <select {...register('seller_type')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
                {sellerOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Seats</label>
              <input type="number" {...register('seats', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Mileage (km/l)</label>
              <input type="number" step="any" {...register('mileage', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Engine (CC)</label>
              <input type="number" {...register('engine', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Max Power (BHP)</label>
                <input type="number" step="any" {...register('max_power', { required: true })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Asking Price (Optional INR, Deal Check)</label>
                <input type="number" placeholder="e.g. 500000" {...register('asking_price')} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition"
          >
            {loading ? 'Computing Valuation...' : 'Predict Price & Interval'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          {!result ? (
            <div className="h-full min-h-[320px] rounded-2xl border border-dashed border-slate-800 flex items-center justify-center p-8 text-center text-slate-500 text-sm">
              Submit vehicle specifications to inspect the estimated price, conformal uncertainty range, and SHAP feature drivers.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-slate-400">Estimated Listing Price</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      result.support_level === 'high'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : result.support_level === 'moderate'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    }`}>
                      Support: {result.support_level || 'high'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      {result.market_segment}
                    </span>
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {formatINR(result.estimated_price_inr)} <span className="text-base font-normal text-slate-400">({formatLakhs(result.estimated_price_inr)})</span>
                </div>
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">90% Split Conformal Interval</p>
                    <p className="text-sm font-semibold text-emerald-400 mt-0.5">
                      {formatINR(result.lower_bound_inr)} — {formatINR(result.upper_bound_inr)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Model</p>
                    <p className="text-xs font-medium text-slate-200 mt-0.5">{result.champion_model} v{result.model_version}</p>
                  </div>
                </div>

                {watch('asking_price') && Number(watch('asking_price')) > 0 && (
                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs flex items-center justify-between">
                    <span className="text-slate-400">Deal Analysis vs Asking ({formatINR(watch('asking_price'))})</span>
                    <span className={`font-semibold ${
                      Number(watch('asking_price')) < result.lower_bound_inr
                        ? 'text-emerald-400'
                        : Number(watch('asking_price')) <= result.upper_bound_inr
                        ? 'text-blue-400'
                        : 'text-rose-400'
                    }`}>
                      {Number(watch('asking_price')) < result.lower_bound_inr
                        ? 'Great Deal (Below Conformal Lower Bound)'
                        : Number(watch('asking_price')) <= result.upper_bound_inr
                        ? 'Fair Market Price (Within 90% Interval)'
                        : 'Overpriced (Above Conformal Upper Bound)'}
                    </span>
                  </div>
                )}

                {result.drift_warnings?.length > 0 ? (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-300 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="w-4 h-4" /> Data Drift Notice</div>
                    {result.drift_warnings.map((w, i) => <p key={i}>{w}</p>)}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> All input features are within typical training distribution.
                  </div>
                )}
                <p className="text-[11px] text-slate-500">{result.price_definition}</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Sparkles className="w-4 h-4 text-blue-400" /> Local SHAP Feature Contributions (Log-Price Impact)
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.shap_explanations} layout="vertical" margin={{ left: 30, right: 20 }}>
                      <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                      <YAxis type="category" dataKey="feature" stroke="#e2e8f0" fontSize={12} width={130} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                      />
                      <Bar dataKey="impact_log" radius={[4, 4, 4, 4]}>
                        {result.shap_explanations.map((entry, idx) => (
                          <Cell key={idx} fill={entry.impact_log >= 0 ? '#10b981' : '#f43f5e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
