import React, { useState } from 'react';
import { 
  BarChart3, 
  Table, 
  TrendingUp, 
  Activity, 
  Zap, 
  DollarSign, 
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

export default function HistoricalAnalytics({ countryData, selectedCountry, selectedYear }) {
  // Toggle modes: 'gdp_co2', 'energy_intensity', 'sector_decoupling'
  const [activeToggle, setActiveToggle] = useState('gdp_co2');

  // Chart data mapping
  const chartData = countryData.map(d => {
    const co2 = d.co2 || 0;
    const gdpBillion = d.gdp ? d.gdp / 1e9 : 0;
    const energy = d.primary_energy_consumption || 0;
    const intensity = energy > 0 ? (co2 / energy) * 1000 : 0;

    return {
      year: d.year,
      co2: Number(co2.toFixed(2)),
      gdpBillion: Number(gdpBillion.toFixed(1)),
      energy: Number(energy.toFixed(1)),
      intensity: Number(intensity.toFixed(1)),
      coal: Number((d.coal_co2 || 0).toFixed(2)),
      oil: Number((d.oil_co2 || 0).toFixed(2)),
      gas: Number((d.gas_co2 || 0).toFixed(2)),
    };
  });

  // 5-Year Interval Data Matrix
  const targetYears = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2022];
  const matrixRows = targetYears.map(yr => {
    const rec = countryData.find(d => d.year === yr) || {};
    return {
      year: yr,
      totalCo2: rec.co2 || 0,
      coalCo2: rec.coal_co2 || 0,
      oilCo2: rec.oil_co2 || 0,
      gasCo2: rec.gas_co2 || 0,
      cementCo2: rec.cement_co2 || 0,
      flaringCo2: rec.flaring_co2 || 0,
      gdpBillion: rec.gdp ? rec.gdp / 1e9 : 0,
    };
  });

  return (
    <div className="space-y-5">
      
      {/* Top Header & Toggle Bar */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono tracking-wide">Historical Macro Analytics & Decoupling</h2>
          <p className="text-[11px] text-slate-400">Macro GDP Intensity & Sector Multi-Year Driver Matrix</p>
        </div>

        {/* View Toggles */}
        <div className="flex items-center gap-1 bg-[#0c1017] p-1 rounded border border-[#1e2638] self-start sm:self-auto">
          <button
            onClick={() => setActiveToggle('gdp_co2')}
            className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
              activeToggle === 'gdp_co2'
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            GDP vs. CO₂
          </button>
          <button
            onClick={() => setActiveToggle('energy_intensity')}
            className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
              activeToggle === 'energy_intensity'
                ? 'bg-blue-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Energy Intensity
          </button>
          <button
            onClick={() => setActiveToggle('sector_decoupling')}
            className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
              activeToggle === 'sector_decoupling'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Fuel Trajectory
          </button>
        </div>
      </div>

      {/* Main Panel: Macro GDP vs CO2 (Steel Slate GDP Bars #334155) */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              {activeToggle === 'gdp_co2' && 'Gross Domestic Product ($B) vs. Total CO₂ Emissions (Mt)'}
              {activeToggle === 'energy_intensity' && 'Carbon Intensity per TWh (kt CO₂/TWh) vs. Primary Energy (TWh)'}
              {activeToggle === 'sector_decoupling' && 'Fuel Sector Evolution: Coal (#475569), Oil (#f59e0b), Gas (#0284c7)'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">1990–2022 Data Series</span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {activeToggle === 'gdp_co2' ? (
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2638" vertical={false} />
                <XAxis dataKey="year" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis yAxisId="gdp" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 'auto']} />
                <YAxis yAxisId="co2" orientation="right" stroke="#10b981" tick={{ fill: '#10b981', fontSize: 11 }} domain={[0, 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0c1017', borderColor: '#1e2638', borderRadius: '6px', color: '#f8fafc', fontSize: '12px' }} />
                <Bar yAxisId="gdp" dataKey="gdpBillion" fill="#334155" name="GDP ($ Billions)" radius={[2, 2, 0, 0]} />
                <Line yAxisId="co2" type="monotone" dataKey="co2" fill="#10b981" stroke="#10b981" strokeWidth={2} name="Total CO₂ (Mt)" dot={false} />
              </ComposedChart>
            ) : activeToggle === 'energy_intensity' ? (
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2638" vertical={false} />
                <XAxis dataKey="year" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis yAxisId="intensity" stroke="#0284c7" tick={{ fill: '#0284c7', fontSize: 11 }} domain={['auto', 'auto']} />
                <YAxis yAxisId="energy" orientation="right" stroke="#d97706" tick={{ fill: '#d97706', fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0c1017', borderColor: '#1e2638', borderRadius: '6px', color: '#f8fafc', fontSize: '12px' }} />
                <Line yAxisId="intensity" type="monotone" dataKey="intensity" stroke="#0284c7" strokeWidth={2} name="Intensity (kt/TWh)" dot={false} />
                <Bar yAxisId="energy" dataKey="energy" fill="#334155" name="Primary Energy (TWh)" radius={[2, 2, 0, 0]} />
              </ComposedChart>
            ) : (
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2638" vertical={false} />
                <XAxis dataKey="year" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0c1017', borderColor: '#1e2638', borderRadius: '6px', color: '#f8fafc', fontSize: '12px' }} />
                <Line type="monotone" dataKey="coal" stroke="#475569" strokeWidth={2} name="Coal CO₂ (Mt)" dot={false} />
                <Line type="monotone" dataKey="oil" stroke="#f59e0b" strokeWidth={2} name="Oil CO₂ (Mt)" dot={false} />
                <Line type="monotone" dataKey="gas" stroke="#0284c7" strokeWidth={2} name="Gas CO₂ (Mt)" dot={false} />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Panel: 5-Year Interval Matrix Table */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-blue-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Fuel Growth Matrix (5-Year Intervals: 1990–2022)</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Emissions in Mt CO₂</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[#1e2638] text-slate-400 bg-[#0c1017]">
                <th className="py-2 px-3">Year</th>
                <th className="py-2 px-3 text-emerald-400 font-bold">Total CO₂</th>
                <th className="py-2 px-3 text-slate-400">Coal CO₂</th>
                <th className="py-2 px-3 text-amber-500">Oil CO₂</th>
                <th className="py-2 px-3 text-blue-400">Gas CO₂</th>
                <th className="py-2 px-3 text-slate-400">Cement</th>
                <th className="py-2 px-3 text-rose-400">Flaring</th>
                <th className="py-2 px-3 text-slate-300">GDP ($B)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e2638]/60">
              {matrixRows.map((row) => (
                <tr 
                  key={row.year} 
                  className={`hover:bg-[#1e2638]/40 transition-colors ${row.year === selectedYear ? 'bg-emerald-950/30 border-l-2 border-emerald-500' : ''}`}
                >
                  <td className="py-2 px-3 font-bold text-slate-100">{row.year}</td>
                  <td className="py-2 px-3 text-emerald-400 font-bold">{row.totalCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-300">{row.coalCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-300">{row.oilCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-300">{row.gasCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-400">{row.cementCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-400">{row.flaringCo2.toFixed(2)}</td>
                  <td className="py-2 px-3 text-slate-400">{row.gdpBillion > 0 ? `$${row.gdpBillion.toFixed(1)}B` : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
