import React, { useState } from 'react';
import { predictPrice } from '../api/housing';
import ResultCard from './ResultCard';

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

const NUMERIC = ['Square_Feet', 'Bedrooms', 'Bathrooms', 'Age_Years', 'Has_Garage', 'Has_Garden'];

const PredictionForm = ({ isDarkMode }) => {
  const [formData, setFormData] = useState({
    State: 'Maharashtra', City: 'Mumbai', Property_Type: 'Apartment', Furnishing: 'Unfurnished',
    Square_Feet: 1500, Bedrooms: 2, Bathrooms: 2, Age_Years: 5, Has_Garage: 1, Has_Garden: 1,
  });

  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const v = NUMERIC.includes(name) ? Number(value) : value;
    const next = { ...formData, [name]: v };
    if (name === 'State') next.City = STATES_CITIES[value][0];
    setFormData(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      setResult(await predictPrice(formData));
    } catch {
      setError('Failed to generate prediction. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full px-3 py-2 text-sm bg-slate-50 dark:bg-neon-border/30 border border-slate-200 dark:border-neon-border text-slate-800 dark:text-neon-text rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-400 dark:focus:ring-neon-cyan/50 focus:border-teal-400 dark:focus:border-neon-cyan/50 transition-all";
  const labelCls = "block text-xs font-medium text-slate-500 dark:text-neon-muted mb-1 uppercase tracking-wide";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Form */}
      <div className="bg-white dark:bg-neon-card p-6 rounded-xl border border-slate-100 dark:border-neon-border">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-neon-text uppercase tracking-wide mb-5">
          Property Details
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>State</label>
              <select name="State" value={formData.State} onChange={handleChange} className={inputCls}>
                {Object.keys(STATES_CITIES).map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>City</label>
              <select name="City" value={formData.City} onChange={handleChange} className={inputCls}>
                {STATES_CITIES[formData.State].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Property Type</label>
              <select name="Property_Type" value={formData.Property_Type} onChange={handleChange} className={inputCls}>
                {['Apartment', 'Villa', 'Independent House'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Furnishing</label>
              <select name="Furnishing" value={formData.Furnishing} onChange={handleChange} className={inputCls}>
                {['Unfurnished', 'Semi-Furnished', 'Fully Furnished'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Square Feet</label>
              <input type="number" name="Square_Feet" value={formData.Square_Feet} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Bedrooms</label>
              <input type="number" name="Bedrooms" value={formData.Bedrooms} onChange={handleChange} min="1" max="10" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Bathrooms</label>
              <input type="number" name="Bathrooms" value={formData.Bathrooms} onChange={handleChange} min="1" max="10" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Age (Years)</label>
              <input type="number" name="Age_Years" value={formData.Age_Years} onChange={handleChange} min="0" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Garage</label>
              <select name="Has_Garage" value={formData.Has_Garage} onChange={handleChange} className={inputCls}>
                <option value="1">Yes</option><option value="0">No</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Garden</label>
              <select name="Has_Garden" value={formData.Has_Garden} onChange={handleChange} className={inputCls}>
                <option value="1">Yes</option><option value="0">No</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-teal-600 dark:bg-neon-cyan/15 hover:bg-teal-700 dark:hover:bg-neon-cyan/25 text-white dark:text-neon-cyan border border-transparent dark:border-neon-cyan/40 rounded-xl font-bold text-sm uppercase tracking-wider transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-60"
          >
            {loading
              ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white dark:border-neon-cyan/30 dark:border-t-neon-cyan" /> Estimating…</>
              : 'Estimate Price'}
          </button>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-lg text-sm border border-red-100 dark:border-red-500/20">
              {error}
            </div>
          )}
        </form>
      </div>

      {/* Result */}
      <div>
        {result ? (
          <ResultCard result={result} isDarkMode={isDarkMode} />
        ) : (
          <div className="bg-slate-50 dark:bg-neon-card border-2 border-dashed border-slate-200 dark:border-neon-border rounded-xl h-full min-h-[380px] flex flex-col items-center justify-center text-slate-400 dark:text-neon-muted p-8 text-center">
            <svg className="w-14 h-14 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="text-sm">Fill in the details and click <strong>Estimate Price</strong> to get an AI valuation.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionForm;
