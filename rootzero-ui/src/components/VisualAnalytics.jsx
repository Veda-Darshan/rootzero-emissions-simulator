import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  ReferenceLine,
  Area,
  ComposedChart
} from 'recharts';
import { LineChart as LineIcon, PieChart as PieIcon, BarChart3, Info } from 'lucide-react';

export default function VisualAnalytics({ countryData, selectedYear, selectedCountry }) {
  const currentRecord = countryData.find(d => d.year === selectedYear) || {};

  // Sector breakdown data for Pie Chart
  const sectorData = [
    { name: 'Coal CO₂', value: currentRecord.coal_co2 || 0, color: '#ef4444' },
    { name: 'Oil CO₂', value: currentRecord.oil_co2 || 0, color: '#f59e0b' },
    { name: 'Gas CO₂', value: currentRecord.gas_co2 || 0, color: '#06b6d4' },
    { name: 'Cement CO₂', value: currentRecord.cement_co2 || 0, color: '#8b5cf6' },
    { name: 'Flaring CO₂', value: currentRecord.flaring_co2 || 0, color: '#ec4899' },
  ].filter(item => item.value > 0);

  const totalSectorVal = sectorData.reduce((acc, curr) => acc + curr.value, 0);

  // Formatted data for Macro Correlation Chart (GDP converted to $ Billions)
  const macroData = countryData.map(d => ({
    year: d.year,
    co2: Number((d.co2 || 0).toFixed(2)),
    gdpBillion: d.gdp ? Number((d.gdp / 1e9).toFixed(1)) : 0,
    primaryEnergy: Number((d.primary_energy_consumption || 0).toFixed(1))
  }));

  return (
    <div className="space-y-6 my-6">
      
      {/* Top Row of Analytics: Historical Trajectory + Sector Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Historical Emission Trajectory (2 Cols wide on large screens) */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <LineIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Historical Emission Trajectory</h3>
                  <p className="text-[11px] text-gray-400">CO₂ Output (Mt) vs. Primary Energy Consumption (TWh) • 1990–2022</p>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> CO₂ (Mt)
                </span>
                <span className="flex items-center gap-1.5 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span> Primary Energy (TWh)
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={macroData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="year" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <YAxis yAxisId="left" stroke="#10b981" tick={{ fill: '#10b981', fontSize: 11 }} domain={['auto', 'auto']} />
                  <YAxis yAxisId="right" orientation="right" stroke="#06b6d4" tick={{ fill: '#06b6d4', fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value, name) => [
                      value, 
                      name === 'co2' ? 'CO₂ Emissions (Mt)' : 'Primary Energy (TWh)'
                    ]}
                  />
                  <ReferenceLine x={selectedYear} yAxisId="left" stroke="#f59e0b" strokeDasharray="3 3" label={{ value: `${selectedYear}`, fill: '#f59e0b', fontSize: 10, position: 'top' }} />
                  <Area yAxisId="left" type="monotone" dataKey="co2" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#co2Gradient)" />
                  <Line yAxisId="right" type="monotone" dataKey="primaryEnergy" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: '#06b6d4' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Chart 2: Fuel Sector Source Breakdown (Donut Chart) */}
        <div className="glass-panel p-5 rounded-2xl border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                  <PieIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Fuel Sector Source Breakdown</h3>
                  <p className="text-[11px] text-gray-400">{selectedCountry} ({selectedYear})</p>
                </div>
              </div>
            </div>

            <div className="h-56 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {sectorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value) => [`${Number(value).toFixed(2)} Mt`, 'Emission']}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Donut Center Total Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] uppercase text-gray-400 font-mono tracking-wider">Total Sector</span>
                <span className="text-base font-extrabold text-white font-mono">{totalSectorVal.toFixed(1)}</span>
                <span className="text-[10px] text-gray-400">Mt CO₂</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs font-mono">
              {sectorData.map((s) => {
                const pct = totalSectorVal > 0 ? ((s.value / totalSectorVal) * 100).toFixed(1) : 0;
                return (
                  <div key={s.name} className="flex items-center justify-between p-1.5 rounded-lg bg-gray-900/60 border border-gray-800">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }}></span>
                      <span className="text-gray-300 truncate text-[11px]">{s.name.replace(' CO₂', '')}</span>
                    </div>
                    <span className="text-gray-400 text-[11px] font-bold">{pct}%</span>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Chart: Macro GDP vs CO2 Emission Decoupling */}
      <div className="glass-panel p-5 rounded-2xl border border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Macro GDP vs. Emission Correlation</h3>
              <p className="text-[11px] text-gray-400">Gross Domestic Product ($ Billions) alongside Carbon Footprint (Mt)</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-purple-400">
              <span className="w-3 h-3 rounded bg-purple-500/80 inline-block"></span> GDP ($B)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span> CO₂ (Mt)
            </span>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={macroData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="year" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis yAxisId="gdp" stroke="#8b5cf6" tick={{ fill: '#8b5cf6', fontSize: 11 }} domain={[0, 'auto']} />
              <YAxis yAxisId="co2" orientation="right" stroke="#10b981" tick={{ fill: '#10b981', fontSize: 11 }} domain={[0, 'auto']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                formatter={(value, name) => [
                  name === 'gdpBillion' ? `$${value} Billion` : `${value} Mt`,
                  name === 'gdpBillion' ? 'Gross Domestic Product' : 'CO₂ Emissions'
                ]}
              />
              <Bar yAxisId="gdp" dataKey="gdpBillion" fill="#8b5cf6" radius={[4, 4, 0, 0]} opacity={0.6} />
              <Bar yAxisId="co2" dataKey="co2" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
