import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { AlertTriangle, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';
import { mlApi } from '../services/api';
import { formatINR, formatLakhs } from '../utils/format';

const FEATURE_LABELS = {
  vehicle_age: 'Vehicle Age',
  max_power: 'Max Power (BHP)',
  engine: 'Engine (CC)',
  engine_power_log: 'Engine × Power',
  km_driven: 'Kilometers Driven',
  km_per_year: 'Km / Year',
  mileage: 'Fuel Mileage',
  seats: 'Seats',
  power_to_engine_ratio: 'Power / Engine Ratio',
  brand: 'Brand',
  model: 'Model',
  brand_tier: 'Brand Segment Tier',
  brand_tier_ord: 'Brand Tier (Ordinal)',
  fuel_type: 'Fuel Type',
  transmission_type: 'Transmission',
  seller_type: 'Seller Type',
};

export default function ValuationPage() {
  const [meta, setMeta] = useState(null);
  const [result, setResult] = useState(null);
  const [lastSubmittedKey, setLastSubmittedKey] = useState('');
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
      asking_price: '',
    },
  });

  const allValues = watch();
  const selectedBrand = allValues.brand;
  const askingPrice = allValues.asking_price;

  const currentSpecKey = JSON.stringify({
    brand: allValues.brand,
    model: allValues.model,
    vehicle_age: Number(allValues.vehicle_age),
    km_driven: Number(allValues.km_driven),
    seller_type: allValues.seller_type,
    fuel_type: allValues.fuel_type,
    transmission_type: allValues.transmission_type,
    mileage: Number(allValues.mileage),
    engine: Number(allValues.engine),
    max_power: Number(allValues.max_power),
    seats: Number(allValues.seats),
  });

  const isStale = Boolean(result && lastSubmittedKey && currentSpecKey !== lastSubmittedKey);
  const prevBrandRef = useRef(selectedBrand);

  useEffect(() => {
    mlApi.getMetadata().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    if (prevBrandRef.current !== selectedBrand && meta?.models_by_brand?.[selectedBrand]?.length) {
      const models = meta.models_by_brand[selectedBrand];
      if (!models.includes(allValues.model)) {
        setValue('model', models[0]);
      }
      prevBrandRef.current = selectedBrand;
    }
  }, [selectedBrand, meta, setValue, allValues.model]);

  const onSubmit = async (values) => {
    setLoading(true);
    setError('');
    try {
      const { asking_price: _asking, ...specs } = values;
      const payload = {
        ...specs,
        vehicle_age: Number(specs.vehicle_age),
        km_driven: Number(specs.km_driven),
        mileage: Number(specs.mileage),
        engine: Number(specs.engine),
        max_power: Number(specs.max_power),
        seats: Number(specs.seats),
      };
      const data = await mlApi.predictPrice(payload);
      setResult(data);
      setLastSubmittedKey(JSON.stringify(payload));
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

  const shapChartData = (result?.shap_explanations || []).map((s) => ({
    ...s,
    label: FEATURE_LABELS[s.feature] || s.feature,
  }));

  // Compute interval range visualization positions
  const askNum = askingPrice && Number(askingPrice) > 0 ? Number(askingPrice) : null;
  let estPct = 50;
  let askPct = null;
  if (result) {
    const lo = result.lower_bound_inr;
    const hi = result.upper_bound_inr;
    const minScale = askNum ? Math.min(lo, askNum) * 0.92 : lo * 0.92;
    const maxScale = askNum ? Math.max(hi, askNum) * 1.08 : hi * 1.08;
    const span = Math.max(maxScale - minScale, 1);
    const loPct = ((lo - minScale) / span) * 100;
    const hiPct = ((hi - minScale) / span) * 100;
    estPct = ((result.estimated_price_inr - minScale) / span) * 100;
    askPct = askNum ? Math.min(Math.max(((askNum - minScale) / span) * 100, 2), 98) : null;
    result._bar = { loPct, hiPct };
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Used Car Price Valuation</h1>
        <p className="text-sm text-slate-400 mt-1">
          Estimate historical listing price with a calibrated 90% Split Conformal Prediction interval and local SHAP feature attributions.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-5 surface-card p-6 space-y-5">
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-wider text-blue-400">1. Vehicle Identity</legend>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="val-brand" className="block text-xs text-slate-400 mb-1">Brand</label>
                <select id="val-brand" {...register('brand')} className="surface-input">
                  {brandOptions.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="val-model" className="block text-xs text-slate-400 mb-1">Model</label>
                <select id="val-model" {...register('model')} className="surface-input">
                  {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label htmlFor="val-seller" className="block text-xs text-slate-400 mb-1">Seller Type</label>
                <select id="val-seller" {...register('seller_type')} className="surface-input">
                  {sellerOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-slate-800 pt-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-blue-400">2. Usage</legend>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="val-age" className="block text-xs text-slate-400 mb-1">Vehicle Age (Years)</label>
                <input id="val-age" type="number" min={0} max={50} {...register('vehicle_age', { required: true })} className="surface-input" />
              </div>
              <div>
                <label htmlFor="val-km" className="block text-xs text-slate-400 mb-1">Kilometers Driven</label>
                <input id="val-km" type="number" min={0} {...register('km_driven', { required: true })} className="surface-input" />
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-slate-800 pt-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-blue-400">3. Specifications</legend>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="val-fuel" className="block text-xs text-slate-400 mb-1">Fuel Type</label>
                <select id="val-fuel" {...register('fuel_type')} className="surface-input">
                  {fuelOptions.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="val-trans" className="block text-xs text-slate-400 mb-1">Transmission</label>
                <select id="val-trans" {...register('transmission_type')} className="surface-input">
                  {transOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="val-mileage" className="block text-xs text-slate-400 mb-1">Mileage (km/l)</label>
                <input id="val-mileage" type="number" step="any" {...register('mileage', { required: true })} className="surface-input" />
              </div>
              <div>
                <label htmlFor="val-engine" className="block text-xs text-slate-400 mb-1">Engine (CC)</label>
                <input id="val-engine" type="number" {...register('engine', { required: true })} className="surface-input" />
              </div>
              <div>
                <label htmlFor="val-power" className="block text-xs text-slate-400 mb-1">Max Power (BHP)</label>
                <input id="val-power" type="number" step="any" {...register('max_power', { required: true })} className="surface-input" />
              </div>
              <div>
                <label htmlFor="val-seats" className="block text-xs text-slate-400 mb-1">Seats</label>
                <input id="val-seats" type="number" min={2} max={14} {...register('seats', { required: true })} className="surface-input" />
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-2 border-t border-slate-800 pt-4">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">4. Optional Deal Check</legend>
            <div>
              <label htmlFor="val-asking" className="block text-xs text-slate-400 mb-1">Asking Price (INR)</label>
              <input id="val-asking" type="number" placeholder="e.g. 500000" {...register('asking_price')} className="surface-input" />
            </div>
          </fieldset>

          {error && (
            <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full btn-primary">
            {loading ? 'Computing Valuation...' : 'Predict Price & Interval'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          {loading && !result ? (
            <div className="surface-card p-6 space-y-4 animate-pulse">
              <div className="h-8 w-48 rounded bg-slate-800" />
              <div className="h-12 w-72 rounded bg-slate-800" />
              <div className="h-24 rounded-lg bg-slate-800/70" />
            </div>
          ) : !result ? (
            <div className="surface-card border-dashed min-h-[360px] flex items-center justify-center p-8 text-center text-slate-400 text-sm">
              Enter vehicle details and click <strong className="text-white mx-1">Predict Price &amp; Interval</strong> to inspect the estimated listing price, 90% conformal range, and SHAP attributions.
            </div>
          ) : (
            <>
              {isStale && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  Vehicle inputs changed since last prediction. Submit the form to refresh valuation results.
                </div>
              )}

              <div className={`surface-card p-6 space-y-5 transition ${isStale ? 'opacity-60' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Estimated Listing Price
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                      result.support_level === 'high'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : result.support_level === 'moderate'
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                    }`}>
                      Support: {result.support_level || 'high'}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                      {result.market_segment}
                    </span>
                  </div>
                </div>

                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {formatINR(result.estimated_price_inr)}{' '}
                  <span className="text-base font-normal text-slate-400">({formatLakhs(result.estimated_price_inr)})</span>
                </div>

                {/* Conformal Prediction Interval Range Visualization */}
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">90% Split Conformal Prediction Interval</span>
                    <span className="font-semibold text-blue-300">
                      {formatINR(result.lower_bound_inr)} — {formatINR(result.upper_bound_inr)}
                    </span>
                  </div>
                  <div className="relative h-4 rounded-full bg-slate-800 overflow-visible my-2" aria-label="Prediction interval range">
                    <div
                      className="absolute top-0 h-4 rounded-full bg-blue-600/40 border border-blue-500/60"
                      style={{
                        left: `${result._bar.loPct}%`,
                        width: `${Math.max(result._bar.hiPct - result._bar.loPct, 4)}%`,
                      }}
                    />
                    <div
                      title={`Estimated: ${formatINR(result.estimated_price_inr)}`}
                      className="absolute -top-1 w-1.5 h-6 rounded bg-white"
                      style={{ left: `${estPct}%` }}
                    />
                    {askPct !== null && (
                      <div
                        title={`Asking Price: ${formatINR(askNum)}`}
                        className="absolute -top-1.5 w-2 h-7 rounded bg-amber-400 border border-slate-950"
                        style={{ left: `${askPct}%` }}
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
                    <span>White marker: Estimated Price</span>
                    {askNum && (
                      <span className="text-amber-300 font-medium">
                        Amber marker: Asking {formatINR(askNum)} —{' '}
                        {askNum < result.lower_bound_inr
                          ? 'Great Deal (Below Lower Bound)'
                          : askNum <= result.upper_bound_inr
                          ? 'Fair Market Range (Within 90% Interval)'
                          : 'Above Conformal Upper Bound'}
                      </span>
                    )}
                  </div>
                </div>

                {result.drift_warnings?.length > 0 ? (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="w-4 h-4" /> Training Support &amp; OOD Notice</div>
                    {result.drift_warnings.map((w, i) => <p key={i}>{w}</p>)}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> All input features fall within typical training distribution.
                  </div>
                )}

                <p className="text-[11px] text-slate-500">
                  Model: {result.champion_model} v{result.model_version} • {result.price_definition}
                </p>
              </div>

              <div className={`surface-card p-6 space-y-3 transition ${isStale ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" /> Local SHAP Feature Attributions
                  </h2>
                  <span className="text-[11px] text-slate-400">Green: increases log-price • Red: decreases log-price</span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={shapChartData} layout="vertical" margin={{ left: 30, right: 20 }}>
                      <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                      <YAxis type="category" dataKey="label" stroke="#e2e8f0" fontSize={11} width={135} />
                      <ReferenceLine x={0} stroke="#475569" />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Bar dataKey="impact_log" radius={[4, 4, 4, 4]}>
                        {shapChartData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.impact_log >= 0 ? '#10b981' : '#f43f5e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[11px] text-slate-500">
                  SHAP impact values are additive contributions on <strong>log-price</strong>, not direct INR adjustments or causal effects.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
