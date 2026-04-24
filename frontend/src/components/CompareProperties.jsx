import React, { useState } from 'react';
import { predictPrice } from '../api/housing';
import { ArrowRight, RefreshCw } from 'lucide-react';

const STATES_CITIES = {
  "Maharashtra":     ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
  "Karnataka":       ["Bangalore", "Mysore", "Hubli", "Mangalore"],
  "Delhi NCR":       ["New Delhi", "Gurgaon", "Noida", "Faridabad", "Ghaziabad"],
  "Tamil Nadu":      ["Chennai", "Coimbatore", "Madurai"],
  "Telangana":       ["Hyderabad", "Warangal"],
  "Gujarat":         ["Ahmedabad", "Surat", "Vadodara"],
  "West Bengal":     ["Kolkata", "Howrah"],
  "Rajasthan":       ["Jaipur", "Jodhpur"],
  "Uttar Pradesh":   ["Lucknow", "Kanpur", "Agra"],
};

const DEFAULT_PROP = {
  State: 'Maharashtra', City: 'Mumbai', Property_Type: 'Apartment', Furnishing: 'Unfurnished',
  Square_Feet: 1500, Bedrooms: 2, Bathrooms: 2, Age_Years: 5, Has_Garage: 1, Has_Garden: 1,
};

const NUMERIC = ['Square_Feet', 'Bedrooms', 'Bathrooms', 'Age_Years', 'Has_Garage', 'Has_Garden'];

const formatINR = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

function PropertyForm({ label, data, onChange, accent }) {
  const inputCls = "w-full px-3 py-2 text-sm bg-slate-50 dark:bg-neon-border/30 border border-slate-200 dark:border-neon-border text-slate-800 dark:text-neon-text rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-400 dark:focus:ring-neon-cyan/50 focus:border-teal-400 dark:focus:border-neon-cyan/50 transition-all";
  const labelCls = "block text-xs font-medium text-slate-500 dark:text-neon-muted mb-1 uppercase tracking-wide";

  return (
    <div className="bg-white dark:bg-neon-card p-5 rounded-xl border dark:border-neon-border border-slate-100 flex-1">
      <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${accent}`}>
        {label}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>State</label>
          <select name="State" value={data.State} onChange={onChange} className={inputCls}>
            {Object.keys(STATES_CITIES).map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>City</label>
          <select name="City" value={data.City} onChange={onChange} className={inputCls}>
            {STATES_CITIES[data.State].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Property Type</label>
          <select name="Property_Type" value={data.Property_Type} onChange={onChange} className={inputCls}>
            {['Apartment', 'Villa', 'Independent House'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Furnishing</label>
          <select name="Furnishing" value={data.Furnishing} onChange={onChange} className={inputCls}>
            {['Unfurnished', 'Semi-Furnished', 'Fully Furnished'].map(f => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className={labelCls}>Square Feet</label>
          <input type="number" name="Square_Feet" value={data.Square_Feet} onChange={onChange} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Bedrooms</label>
          <input type="number" name="Bedrooms" value={data.Bedrooms} onChange={onChange} min="1" max="10" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Bathrooms</label>
          <input type="number" name="Bathrooms" value={data.Bathrooms} onChange={onChange} min="1" max="10" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Age (Years)</label>
          <input type="number" name="Age_Years" value={data.Age_Years} onChange={onChange} min="0" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Garage</label>
          <select name="Has_Garage" value={data.Has_Garage} onChange={onChange} className={inputCls}>
            <option value="1">Yes</option><option value="0">No</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className={labelCls}>Garden</label>
          <select name="Has_Garden" value={data.Has_Garden} onChange={onChange} className={inputCls}>
            <option value="1">Yes</option><option value="0">No</option>
          </select>
        </div>
      </div>
    </div>
  );
}

const CompareProperties = ({ isDarkMode }) => {
  const [propA, setPropA] = useState({ ...DEFAULT_PROP });
  const [propB, setPropB] = useState({ ...DEFAULT_PROP, Property_Type: 'Villa', Square_Feet: 2500, Bedrooms: 4 });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const makeHandler = (setter) => (e) => {
    const { name, value } = e.target;
    const v = NUMERIC.includes(name) ? Number(value) : value;
    setter(prev => {
      const next = { ...prev, [name]: v };
      if (name === 'State') next.City = STATES_CITIES[value][0];
      return next;
    });
  };

  const handleCompare = async () => {
    setLoading(true); setError(null); setResults(null);
    try {
      const [a, b] = await Promise.all([predictPrice(propA), predictPrice(propB)]);
      setResults({ a, b });
    } catch {
      setError('Failed to fetch predictions. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const diff = results ? results.b.predicted_price - results.a.predicted_price : 0;
  const pct  = results ? Math.abs((diff / results.a.predicted_price) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Property forms */}
      <div className="flex flex-col lg:flex-row gap-4">
        <PropertyForm label="Property A" data={propA} onChange={makeHandler(setPropA)} accent="bg-teal-100 text-teal-700 dark:bg-neon-cyan/10 dark:text-neon-cyan" />
        <div className="self-center text-slate-300 dark:text-neon-border hidden lg:block">
          <ArrowRight size={28} />
        </div>
        <PropertyForm label="Property B" data={propB} onChange={makeHandler(setPropB)} accent="bg-purple-100 text-purple-700 dark:bg-neon-purple/10 dark:text-neon-purple" />
      </div>

      {/* Compare button */}
      <button
        onClick={handleCompare}
        disabled={loading}
        className="w-full py-3 bg-teal-600 dark:bg-neon-cyan/15 hover:bg-teal-700 dark:hover:bg-neon-cyan/25 text-white dark:text-neon-cyan border border-transparent dark:border-neon-cyan/40 rounded-xl font-bold text-sm uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading
          ? <><RefreshCw size={16} className="animate-spin" /> Comparing…</>
          : 'Compare Properties'}
      </button>

      {error && (
        <div className="text-red-400 text-sm bg-red-950/20 p-3 rounded-lg border border-red-500/20">{error}</div>
      )}

      {/* Results */}
      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Property A result */}
          <div className="bg-white dark:bg-neon-card p-5 rounded-xl border border-teal-200 dark:border-neon-cyan/30">
            <p className="text-xs font-bold uppercase tracking-wide text-teal-600 dark:text-neon-cyan mb-3">Property A</p>
            <p className="text-2xl font-black text-slate-800 dark:text-neon-text">{formatINR(results.a.predicted_price)}</p>
            <p className="text-xs text-slate-400 dark:text-neon-muted mt-1">{propA.Property_Type} · {propA.Square_Feet} sqft · {propA.City}</p>
          </div>

          {/* Difference */}
          <div className={`p-5 rounded-xl border flex flex-col items-center justify-center text-center ${diff >= 0 ? 'bg-purple-50 dark:bg-neon-purple/5 border-purple-200 dark:border-neon-purple/30' : 'bg-teal-50 dark:bg-neon-cyan/5 border-teal-200 dark:border-neon-cyan/30'}`}>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-neon-muted mb-2">Difference</p>
            <p className={`text-xl font-black ${diff >= 0 ? 'text-purple-600 dark:text-neon-purple' : 'text-teal-600 dark:text-neon-cyan'}`}>
              {diff >= 0 ? '+' : ''}{formatINR(diff)}
            </p>
            <p className="text-sm text-slate-400 dark:text-neon-muted mt-1">
              B is {pct}% {diff >= 0 ? 'more expensive' : 'cheaper'}
            </p>
          </div>

          {/* Property B result */}
          <div className="bg-white dark:bg-neon-card p-5 rounded-xl border border-purple-200 dark:border-neon-purple/30">
            <p className="text-xs font-bold uppercase tracking-wide text-purple-600 dark:text-neon-purple mb-3">Property B</p>
            <p className="text-2xl font-black text-slate-800 dark:text-neon-text">{formatINR(results.b.predicted_price)}</p>
            <p className="text-xs text-slate-400 dark:text-neon-muted mt-1">{propB.Property_Type} · {propB.Square_Feet} sqft · {propB.City}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareProperties;
