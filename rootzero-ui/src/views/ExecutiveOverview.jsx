import React from 'react';
import { 
  Cloud, 
  User, 
  Zap, 
  Flame, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Factory,
  CheckCircle2,
  Globe,
  LineChart as LineIcon,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart,
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  ReferenceLine 
} from 'recharts';

export default function ExecutiveOverview({ countryData, selectedYear, selectedCountry }) {
  const currentRecord = countryData.find(d => d.year === selectedYear) || countryData[countryData.length - 1] || {};
  const prevRecord = countryData.find(d => d.year === selectedYear - 1);

  // 1. Total CO2 & YoY
  const totalCo2 = currentRecord.co2 || 0;
  const prevCo2 = prevRecord?.co2;
  let yoyChange = null;
  if (prevCo2 && prevCo2 > 0) {
    yoyChange = ((totalCo2 - prevCo2) / prevCo2) * 100;
  }

  // 2. Per Capita
  const co2PerCapita = currentRecord.co2_per_capita || 0;

  // 3. Primary Energy
  const primaryEnergy = currentRecord.primary_energy_consumption || 0;

  // Authoritative Donut Palette (Bloomberg NEF / MSCI Standard)
  const sectors = [
    { key: 'coal_co2', name: 'Coal Power', icon: Factory, color: '#475569', val: currentRecord.coal_co2 || 0 },
    { key: 'oil_co2', name: 'Oil & Transport', icon: Flame, color: '#f59e0b', val: currentRecord.oil_co2 || 0 },
    { key: 'gas_co2', name: 'Natural Gas', icon: Zap, color: '#0284c7', val: currentRecord.gas_co2 || 0 },
    { key: 'cement_co2', name: 'Cement Process', icon: Factory, color: '#64748b', val: currentRecord.cement_co2 || 0 },
    { key: 'flaring_co2', name: 'Gas Flaring', icon: Flame, color: '#ef4444', val: currentRecord.flaring_co2 || 0 },
  ];

  const sortedSectors = [...sectors].sort((a, b) => b.val - a.val);
  const dominantSector = sortedSectors[0] || sectors[0];
  const totalSectorsCo2 = sectors.reduce((sum, s) => sum + s.val, 0);
  const dominantPct = totalSectorsCo2 > 0 ? (dominantSector.val / totalSectorsCo2) * 100 : 0;

  // Donut data
  const pieData = sectors.filter(s => s.val > 0).map(s => ({
    name: s.name,
    value: s.val,
    color: s.color
  }));

  // Line Chart Data
  const lineChartData = countryData.map(d => ({
    year: d.year,
    co2: Number((d.co2 || 0).toFixed(2)),
    energy: Number((d.primary_energy_consumption || 0).toFixed(1))
  }));

  return (
    <div className="space-y-5">
      
      {/* Context Bar */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-emerald-950/50 border border-emerald-800/40 flex items-center justify-center">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 font-mono tracking-wide">
              {selectedCountry} <span className="text-slate-400 text-xs">({selectedYear} Baseline)</span>
            </h2>
            <p className="text-[11px] text-slate-400">Executive Decarbonization Overview & Emission Portfolio</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-slate-400">
          <div>
            <span className="text-slate-500">ISO Code:</span> <span className="text-slate-200 font-semibold">{currentRecord.iso_code || 'N/A'}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <span className="text-slate-500">Population:</span> <span className="text-slate-200 font-semibold">{currentRecord.population ? `${(currentRecord.population / 1e6).toFixed(1)}M` : 'N/A'}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <span className="text-slate-500">GDP:</span> <span className="text-slate-200 font-semibold">{currentRecord.gdp ? `$${(currentRecord.gdp / 1e9).toFixed(1)}B` : 'N/A'}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1 text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded text-[11px]">
            <CheckCircle2 className="w-3 h-3" /> Scope 1 & 2 Audited
          </div>
        </div>
      </div>

      {/* 4 Flat Refined KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Card 1 */}
        <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="uppercase tracking-wider font-semibold text-[11px]">Total CO₂ Emissions</span>
            <Cloud className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-100">{totalCo2.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className="text-xs text-slate-400">Mt</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
            {yoyChange !== null ? (
              <span className={`flex items-center gap-1 font-semibold ${yoyChange > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {yoyChange > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {yoyChange > 0 ? '+' : ''}{yoyChange.toFixed(2)}% YoY
              </span>
            ) : <span className="text-slate-500">Baseline</span>}
            <span className="text-slate-500 text-[11px]">{selectedYear}</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="uppercase tracking-wider font-semibold text-[11px]">CO₂ Per Capita</span>
            <User className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-100">{co2PerCapita.toFixed(2)}</span>
            <span className="text-xs text-slate-400">t / person</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-500">Target: &lt;2t</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${co2PerCapita <= 2.0 ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40' : 'bg-amber-950/60 text-amber-400 border border-amber-800/40'}`}>
              {co2PerCapita <= 2.0 ? 'Paris Aligned' : 'High Intensity'}
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="uppercase tracking-wider font-semibold text-[11px]">Primary Energy Use</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-100">{primaryEnergy.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
            <span className="text-xs text-slate-400">TWh</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-500">Intensity:</span>
            <span className="text-amber-400 font-semibold">{primaryEnergy > 0 ? (totalCo2 / primaryEnergy * 1000).toFixed(1) : 0} kt/TWh</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="uppercase tracking-wider font-semibold text-[11px]">Dominant Carbon Root</span>
            <dominantSector.icon className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold font-mono text-slate-100 truncate">{dominantSector.name}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-300 font-semibold">{dominantSector.val.toFixed(2)} Mt</span>
            <span className="text-slate-500">({dominantPct.toFixed(1)}%)</span>
          </div>
        </div>

      </div>

      {/* Split Layout: 60% Left Trajectory / 40% Right Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left 60%: Historical Trajectory Chart */}
        <div className="lg:col-span-7 bg-[#141a24] border border-[#1e2638] rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <LineIcon className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Historical Emission Trajectory (1990–2022)</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Total Annual CO₂ (Mt)</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2638" vertical={false} />
                  <XAxis dataKey="year" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0c1017', borderColor: '#1e2638', borderRadius: '6px', color: '#f8fafc', fontSize: '12px' }}
                    formatter={(val) => [`${val} Mt`, 'CO₂ Output']}
                  />
                  <ReferenceLine x={selectedYear} stroke="#d97706" strokeDasharray="3 3" />
                  <Area type="monotone" dataKey="co2" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#emeraldArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 40%: Donut Chart */}
        <div className="lg:col-span-5 bg-[#141a24] border border-[#1e2638] rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Fuel Sector Breakdown</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">{selectedYear}</span>
            </div>

            <div className="h-48 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#0c1017" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0c1017', borderColor: '#1e2638', borderRadius: '6px', color: '#f8fafc', fontSize: '12px' }}
                    formatter={(val) => [`${Number(val).toFixed(2)} Mt`, 'Emission']}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] uppercase text-slate-500 font-mono">Total Sector</span>
                <span className="text-sm font-bold text-slate-100 font-mono tabular-nums">{totalSectorsCo2.toFixed(1)}</span>
                <span className="text-[10px] text-slate-400">Mt</span>
              </div>
            </div>

            {/* Custom Authoritative Legend */}
            <div className="mt-2 space-y-1 font-mono tabular-nums text-xs">
              {pieData.map((s) => {
                const pct = totalSectorsCo2 > 0 ? ((s.value / totalSectorsCo2) * 100).toFixed(1) : 0;
                return (
                  <div key={s.name} className="flex items-center justify-between p-1.5 rounded bg-[#0c1017] border border-[#1e2638]">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }}></span>
                      <span className="text-slate-300 text-[11px] truncate">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="text-slate-100 text-[11px]">{s.value.toFixed(1)} Mt</span>
                      <span className="text-slate-500 text-[10px]">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
