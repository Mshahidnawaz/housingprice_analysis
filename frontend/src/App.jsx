import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import EDACharts from './components/EDACharts';
import PredictionForm from './components/PredictionForm';
import AdminPanel from './components/AdminPanel';
import CompareProperties from './components/CompareProperties';
import { Home, BarChart2, Calculator, Sun, Moon, Database, GitCompare } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const navBtnCls = (tab) => {
    const base = "px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2 relative";
    const active = "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 dark:bg-neon-cyan/10 dark:text-neon-cyan dark:border-neon-cyan/30 bg-teal-50 text-teal-700 border-teal-300";
    const inactive = "text-slate-500 dark:text-neon-muted hover:bg-slate-100 dark:hover:bg-neon-border/40 hover:text-slate-900 dark:hover:text-neon-text border border-transparent";
    return `${base} ${activeTab === tab ? active : inactive}`;
  };

  const tabs = [
    { id: 'dashboard', label: 'Overview',  Icon: BarChart2 },
    { id: 'explore',   label: 'Explore',   Icon: ({ size }) => <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg> },
    { id: 'predict',   label: 'Predict',   Icon: Calculator },
    { id: 'compare',   label: 'Compare',   Icon: GitCompare },
    { id: 'admin',     label: 'Admin',     Icon: Database },
  ];

  const pageTitle = {
    dashboard: { h: 'Market Overview',       sub: 'Key metrics and top factors influencing Indian real estate.' },
    explore:   { h: 'Explore Data',          sub: 'Deep dive into price distributions and geographical trends.' },
    predict:   { h: 'AI Price Estimator',    sub: 'Get an instant valuation powered by our Random Forest model.' },
    compare:   { h: 'Compare Properties',    sub: 'Run side-by-side AI valuations for two properties.' },
    admin:     { h: 'Admin Data Panel',      sub: 'Manage properties and update the ML model dataset.' },
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neon-dark font-sans text-slate-800 dark:text-neon-text transition-colors duration-300 relative">
      {/* Subtle grid — dark only */}
      <div className="fixed inset-0 z-0 pointer-events-none hidden dark:block opacity-100 bg-cyber-grid bg-[size:32px_32px]" />

      {/* Header */}
      <header className="bg-white/90 dark:bg-neon-card/90 backdrop-blur-md border-b border-slate-200 dark:border-neon-border sticky top-0 z-50 shadow-sm dark:shadow-[0_2px_16px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-teal-600 dark:bg-neon-card p-2 rounded-lg dark:border dark:border-neon-cyan/40">
                <Home size={20} className="text-white dark:text-neon-cyan" />
              </div>
              <h1 className="text-xl font-black text-slate-900 dark:text-neon-text tracking-wider uppercase">
                Estate<span className="text-teal-600 dark:text-neon-cyan">IQ</span>
              </h1>
            </div>

            {/* Nav */}
            <div className="hidden md:flex items-center gap-1">
              {tabs.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)} className={navBtnCls(id)}>
                  <Icon size={15} />
                  {label}
                  {activeTab === id && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-500 dark:bg-neon-cyan rounded-t-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Theme toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full text-slate-500 dark:text-neon-muted hover:bg-slate-100 dark:hover:bg-neon-border/50 border border-slate-200 dark:border-neon-border transition-all duration-200"
              aria-label="Toggle theme"
            >
              {isDarkMode
                ? <Sun  size={18} className="text-amber-400" />
                : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden flex overflow-x-auto px-4 pt-4 pb-2 gap-2 no-scrollbar border-b border-slate-100 dark:border-neon-border bg-white dark:bg-neon-card sticky top-16 z-40">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
              activeTab === id
                ? 'bg-teal-600 dark:bg-neon-cyan/15 border-teal-600 dark:border-neon-cyan/40 text-white dark:text-neon-cyan'
                : 'bg-transparent border-slate-200 dark:border-neon-border text-slate-600 dark:text-neon-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-neon-text tracking-tight">
            {pageTitle[activeTab].h}
          </h2>
          <p className="text-slate-500 dark:text-neon-muted mt-1 text-sm">
            {pageTitle[activeTab].sub}
          </p>
        </div>

        <div className="animate-in fade-in duration-300 slide-in-from-bottom-2">
          {activeTab === 'dashboard' && <Dashboard isDarkMode={isDarkMode} />}
          {activeTab === 'explore'   && <EDACharts isDarkMode={isDarkMode} />}
          {activeTab === 'predict'   && <PredictionForm isDarkMode={isDarkMode} />}
          {activeTab === 'compare'   && <CompareProperties isDarkMode={isDarkMode} />}
          {activeTab === 'admin'     && <AdminPanel isDarkMode={isDarkMode} />}
        </div>
      </main>
    </div>
  );
}

export default App;
