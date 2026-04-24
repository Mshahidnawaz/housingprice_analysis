import React from 'react';
import { IndianRupee, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

const ResultCard = ({ result, isDarkMode }) => {
  const { predicted_price, confidence_interval, top_influential_features } = result;

  const formatINR = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);
  const tickColor = isDarkMode ? '#7a849a' : '#64748b';

  return (
    <div className="bg-white dark:bg-neon-card p-6 rounded-xl border border-slate-100 dark:border-neon-border h-full flex flex-col transition-colors duration-200">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <IndianRupee className="text-teal-600 dark:text-neon-cyan" size={20} />
        <h3 className="text-sm font-semibold text-slate-700 dark:text-neon-text uppercase tracking-wide">
          Estimated Valuation
        </h3>
      </div>

      {/* Price */}
      <div className="my-6 text-center">
        <div className="text-4xl font-black text-slate-900 dark:text-neon-text tracking-tight mb-2">
          {formatINR(predicted_price)}
        </div>
        <p className="text-xs text-slate-400 dark:text-neon-muted flex items-center justify-center gap-1">
          <Info size={12} />
          Range: {formatINR(confidence_interval.lower)} – {formatINR(confidence_interval.upper)}
        </p>
      </div>

      {/* Feature importance chart */}
      <div className="mt-auto">
        <h4 className="text-xs font-semibold text-slate-600 dark:text-neon-muted uppercase tracking-wider mb-3 border-b border-slate-100 dark:border-neon-border pb-2">
          Key Value Drivers
        </h4>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={top_influential_features} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
              <Bar dataKey="importance" radius={[0, 4, 4, 0]} barSize={16}>
                {top_influential_features.map((_, i) => (
                  <Cell key={i} fill={isDarkMode ? '#00d4e8' : '#0d9488'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
