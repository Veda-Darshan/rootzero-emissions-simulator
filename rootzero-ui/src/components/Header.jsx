import React from 'react';
import { 
  Leaf, 
  Globe, 
  Calendar, 
  ShieldCheck, 
  LayoutDashboard, 
  LineChart, 
  Sliders, 
  BarChart2,
  CheckCircle2
} from 'lucide-react';

export default function Header({ 
  countries, 
  selectedCountry, 
  setSelectedCountry, 
  selectedYear, 
  setSelectedYear,
  countryData,
  activeTab,
  setActiveTab
}) {
  const currentRecord = countryData.find(d => d.year === selectedYear) || countryData[countryData.length - 1] || {};

  const tabs = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Historical Analytics & Drivers', icon: LineChart },
    { id: 'simulator', label: 'CapEx Decarbonization Simulator', icon: Sliders, badge: 'Advisor' },
    { id: 'benchmarks', label: 'Country Benchmarks & Rankings', icon: BarChart2 },
  ];

  return (
    <header className="border-b border-[#1e2638] bg-[#0c1017] sticky top-0 z-50">
      
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Title & Understated ESG Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center">
            <Leaf className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-slate-100 font-mono">RootZero</h1>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded bg-emerald-950/50 text-emerald-400 border border-emerald-800/40 font-mono">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                UN SDG 13 • Decarbonization & CapEx Advisor
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Institutional ESG Climate Action & Capital Allocation Platform</p>
          </div>
        </div>

        {/* Low-Profile Persistent Controls */}
        <div className="flex flex-wrap items-center gap-2.5 bg-[#141a24] p-1.5 rounded-lg border border-[#1e2638]">
          
          {/* Country Dropdown Selector */}
          <div className="flex items-center gap-2 px-2.5 py-1 bg-[#0c1017] rounded border border-[#1e2638]">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer max-w-[140px] truncate"
            >
              {countries.map((c) => (
                <option key={c} value={c} className="bg-[#141a24] text-slate-200">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Year Range Slider */}
          <div className="flex items-center gap-2.5 px-2.5 py-1 bg-[#0c1017] rounded border border-[#1e2638]">
            <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono tabular-nums">
                <span>1990</span>
                <span className="font-bold text-amber-400 text-xs px-1 bg-amber-950/50 rounded border border-amber-800/30">{selectedYear}</span>
                <span>2022</span>
              </div>
              <input
                type="range"
                min="1990"
                max="2022"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-28 sm:w-32 h-1 bg-[#1e2638] rounded cursor-pointer slider-amber"
              />
            </div>
          </div>

          {/* Metadata Indicator Pill */}
          {currentRecord && (
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 bg-[#0c1017] text-[11px] font-mono tabular-nums text-slate-400 rounded border border-[#1e2638]">
              <span className="text-slate-500">ISO:</span>
              <span className="text-emerald-400 font-semibold">{currentRecord.iso_code || 'N/A'}</span>
              <span className="text-slate-700">|</span>
              <span className="flex items-center gap-1 text-slate-300">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> BNEF Data Validated
              </span>
            </div>
          )}

        </div>

      </div>

      {/* Sub-Navigation Bar */}
      <div className="bg-[#111622] border-t border-[#1e2638]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors border-b-2 whitespace-nowrap ${
                  isActive
                    ? 'text-slate-100 border-emerald-500 bg-[#141a24]'
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-[#141a24]/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

    </header>
  );
}
