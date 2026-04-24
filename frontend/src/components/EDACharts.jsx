import React, { useState, useEffect } from 'react';
import { getPriceDistribution, getPriceByCategory } from '../api/housing';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const EDACharts = ({ isDarkMode }) => {
  const [distribution, setDistribution] = useState([]);
  const [cityPrices, setCityPrices] = useState([]);
  const [typePrices, setTypePrices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getPriceDistribution(),
      getPriceByCategory('City'),
      getPriceByCategory('Property_Type'),
    ]).then(([distData, cityData, typeData]) => {
      setDistribution(distData.map(d => ({
        range: `₹${(d.bin_start / 100000).toFixed(0)}L–₹${(d.bin_end / 100000).toFixed(0)}L`,
        count: d.count,
      })));
      setCityPrices(cityData);
      setTypePrices(typeData);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center p-16">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-neon-cyan/30 border-t-neon-cyan" />
    </div>
  );

  const gridColor  = isDarkMode ? '#1e1e35' : '#e2e8f0';
  const tickColor  = isDarkMode ? '#7a849a' : '#64748b';
  const tickBold   = isDarkMode ? '#dde3ed' : '#475569';
  const tooltipBg  = isDarkMode ? '#10101e' : '#fff';
  const tooltipBrd = isDarkMode ? '#1e1e35' : '#e2e8f0';

  const card = "bg-white dark:bg-neon-card p-5 rounded-xl border border-slate-100 dark:border-neon-border transition-colors duration-200";
  const title = "text-sm font-semibold text-slate-700 dark:text-neon-text mb-5 uppercase tracking-wide";
  const formatLakhs = v => `₹${(v / 100000).toFixed(1)}L`;

  const tooltip = (accentColor) => ({
    cursor: { fill: isDarkMode ? '#1e1e35' : '#f8fafc' },
    contentStyle: { borderRadius: '8px', border: `1px solid ${tooltipBrd}`, backgroundColor: tooltipBg, fontSize: 13 },
    itemStyle: { color: accentColor, fontWeight: 600 },
  });

  return (
    <div className="space-y-6">
      {/* Price Distribution */}
      <div className={card}>
        <h3 className={title}>Price Distribution</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribution} margin={{ top: 10, right: 20, left: 10, bottom: 50 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 10 }} angle={-40} textAnchor="end" interval={0} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip {...tooltip(isDarkMode ? '#00d4e8' : '#0d9488')} />
              <Bar dataKey="count" fill={isDarkMode ? '#00d4e8' : '#0d9488'} radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Avg Price by City */}
      <div className={card}>
        <h3 className={title}>Average Price by City</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cityPrices} layout="vertical" margin={{ left: 80, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
              <XAxis type="number" tickFormatter={formatLakhs} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
              <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: tickBold, fontSize: 12, fontWeight: 500 }} />
              <Tooltip formatter={v => [formatLakhs(v), 'Avg Price']} {...tooltip(isDarkMode ? '#e8005a' : '#f59e0b')} />
              <Bar dataKey="average_price" fill={isDarkMode ? '#e8005a' : '#f59e0b'} radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* NEW: Avg Price by Property Type */}
      <div className={card}>
        <h3 className={title}>Average Price by Property Type</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={typePrices} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: tickBold, fontSize: 12 }} />
              <YAxis tickFormatter={formatLakhs} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
              <Tooltip formatter={v => [formatLakhs(v), 'Avg Price']} {...tooltip(isDarkMode ? '#9b23e8' : '#7c3aed')} />
              <Bar dataKey="average_price" fill={isDarkMode ? '#9b23e8' : '#7c3aed'} radius={[4, 4, 0, 0]} maxBarSize={80} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default EDACharts;
