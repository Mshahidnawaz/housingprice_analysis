import React, { useState, useEffect } from 'react';
import { getSummary, getCorrelation } from '../api/housing';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Home, IndianRupee, TrendingUp, MapPin } from 'lucide-react';

const CARD_GLOW = [
  { icon: Home,         label: 'Total Properties', key: null,           format: (s) => s.row_count.toLocaleString('en-IN'),              accent: 'neon-cyan',   iconBg: 'text-neon-cyan   dark:border-neon-cyan/50'   },
  { icon: IndianRupee,  label: 'Avg Price',         key: 'Price_INR',   format: (s) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(s.stats.Price_INR.mean), accent: 'neon-pink',   iconBg: 'text-neon-pink   dark:border-neon-pink/50'   },
  { icon: TrendingUp,   label: 'Avg Area (sqft)',   key: 'Square_Feet', format: (s) => Math.round(s.stats.Square_Feet?.mean||0).toLocaleString('en-IN'), accent: 'neon-purple', iconBg: 'text-neon-purple dark:border-neon-purple/50' },
  { icon: MapPin,       label: 'Locations',         key: null,           format: ()  => '12 Cities',                                      accent: 'neon-blue',   iconBg: 'text-neon-blue   dark:border-neon-blue/50'   },
];

const Dashboard = ({ isDarkMode }) => {
  const [summary, setSummary] = useState(null);
  const [correlation, setCorrelation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSummary(), getCorrelation()])
      .then(([s, c]) => { setSummary(s); setCorrelation(c); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center p-16">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-neon-cyan/30 border-t-neon-cyan" />
    </div>
  );
  if (!summary) return (
    <div className="text-center text-red-400 p-8 bg-red-950/20 rounded-xl border border-red-500/20">
      Failed to load data. Is the backend running?
    </div>
  );

  const gridColor  = isDarkMode ? '#1e1e35' : '#e2e8f0';
  const tickColor  = isDarkMode ? '#7a849a' : '#64748b';
  const tooltipBg  = isDarkMode ? '#10101e' : '#fff';
  const tooltipBrd = isDarkMode ? '#1e1e35' : '#e2e8f0';

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CARD_GLOW.map(({ icon: Icon, label, format, iconBg }) => (
          <div key={label} className="bg-white dark:bg-neon-card p-5 rounded-xl border border-slate-100 dark:border-neon-border flex items-start justify-between transition-colors duration-200 hover:border-slate-200 dark:hover:border-neon-cyan/30">
            <div>
              <p className="text-xs font-medium text-slate-400 dark:text-neon-muted mb-1 uppercase tracking-wide">{label}</p>
              <h3 className="text-xl font-bold text-slate-800 dark:text-neon-text">{format(summary)}</h3>
            </div>
            <div className={`p-2.5 rounded-lg bg-slate-50 dark:bg-neon-border/40 border border-slate-100 dark:border-neon-border ${iconBg}`}>
              <Icon size={20} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Correlation Bar */}
        <div className="bg-white dark:bg-neon-card p-5 rounded-xl border border-slate-100 dark:border-neon-border transition-colors duration-200">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-neon-text mb-5 uppercase tracking-wide">
            Top Features Influencing Price
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={correlation?.top_5_correlated || []} layout="vertical" margin={{ left: 40, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                <XAxis type="number" hide />
                <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: isDarkMode ? '#1e1e35' : '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: `1px solid ${tooltipBrd}`, backgroundColor: tooltipBg, fontSize: 13 }}
                  itemStyle={{ color: isDarkMode ? '#00d4e8' : '#0d9488', fontWeight: 600 }}
                />
                <Bar dataKey="correlation" radius={[0, 4, 4, 0]}>
                  {correlation?.top_5_correlated.map((e, i) => (
                    <Cell key={i} fill={e.correlation > 0 ? (isDarkMode ? '#00d4e8' : '#0d9488') : (isDarkMode ? '#e8005a' : '#f43f5e')} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dataset Stats */}
        <div className="bg-white dark:bg-neon-card p-5 rounded-xl border border-slate-100 dark:border-neon-border transition-colors duration-200">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-neon-text mb-5 uppercase tracking-wide">
            Dataset Characteristics
          </h3>
          <div className="space-y-2.5">
            {Object.entries(summary.stats)
              .filter(([k]) => k !== 'Price_INR' && k !== 'Square_Feet')
              .map(([key, stat]) => (
                <div key={key} className="flex justify-between items-center px-4 py-2.5 bg-slate-50 dark:bg-neon-border/30 rounded-lg border border-transparent dark:border-neon-border/50">
                  <span className="text-sm font-medium text-slate-600 dark:text-neon-muted">{key.replace('_', ' ')}</span>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 dark:text-neon-muted/60 block uppercase tracking-wide">Avg</span>
                    <span className="font-bold text-slate-800 dark:text-neon-text text-sm">{stat.mean.toFixed(1)}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
