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
  CheckCircle2
} from 'lucide-react';

export default function KpiCards({ countryData, selectedYear }) {
  const currentRecord = countryData.find(d => d.year === selectedYear) || {};
  const prevRecord = countryData.find(d => d.year === selectedYear - 1);

  // 1. Total CO2 and YoY
  const totalCo2 = currentRecord.co2 || 0;
  const prevCo2 = prevRecord?.co2;
  let yoyChange = null;
  if (prevCo2 && prevCo2 > 0) {
    yoyChange = ((totalCo2 - prevCo2) / prevCo2) * 100;
  }

  // 2. CO2 Per Capita
  const co2PerCapita = currentRecord.co2_per_capita || 0;

  // 3. Primary Energy Consumption
  const primaryEnergy = currentRecord.primary_energy_consumption || 0;

  // 4. Dominant Sector Root
  const sectors = [
    { key: 'coal_co2', name: 'Coal Power', icon: Factory, color: 'text-red-400', bg: 'bg-red-500/10', val: currentRecord.coal_co2 || 0 },
    { key: 'oil_co2', name: 'Oil & Transport', icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10', val: currentRecord.oil_co2 || 0 },
    { key: 'gas_co2', name: 'Natural Gas', icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-500/10', val: currentRecord.gas_co2 || 0 },
    { key: 'cement_co2', name: 'Cement & Process', icon: Factory, color: 'text-purple-400', bg: 'bg-purple-500/10', val: currentRecord.cement_co2 || 0 },
    { key: 'flaring_co2', name: 'Gas Flaring', icon: Flame, color: 'text-pink-400', bg: 'bg-pink-500/10', val: currentRecord.flaring_co2 || 0 },
  ];

  const sortedSectors = [...sectors].sort((a, b) => b.val - a.val);
  const dominantSector = sortedSectors[0] || sectors[0];
  const totalSectorsCo2 = sectors.reduce((sum, s) => sum + s.val, 0);
  const dominantPct = totalSectorsCo2 > 0 ? (dominantSector.val / totalSectorsCo2) * 100 : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
      
      {/* Card 1: Total CO2 Emissions */}
      <div className="glass-panel p-5 rounded-2xl border border-gray-800/80 hover:border-emerald-500/40 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total CO₂ Emissions</span>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Cloud className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-mono">{totalCo2.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          <span className="text-xs text-gray-400 font-medium">Mt</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          {yoyChange !== null ? (
            <div className={`flex items-center gap-1 font-mono font-medium ${yoyChange > 0 ? 'text-rose-400' : yoyChange < 0 ? 'text-emerald-400' : 'text-gray-400'}`}>
              {yoyChange > 0 ? <TrendingUp className="w-3.5 h-3.5" /> : yoyChange < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
              <span>{yoyChange > 0 ? '+' : ''}{yoyChange.toFixed(2)}% YoY</span>
            </div>
          ) : (
            <span className="text-gray-500 italic">Baseline Year</span>
          )}
          <span className="text-gray-500 text-[11px]">in {selectedYear}</span>
        </div>
      </div>

      {/* Card 2: CO2 Per Capita */}
      <div className="glass-panel p-5 rounded-2xl border border-gray-800/80 hover:border-cyan-500/40 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Per Capita Footprint</span>
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <User className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-mono">{co2PerCapita.toFixed(2)}</span>
          <span className="text-xs text-gray-400 font-medium">Tons / person</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
          <span className="text-gray-500">Global Target: &lt; 2.0t</span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold font-mono ${co2PerCapita <= 2.0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'}`}>
            {co2PerCapita <= 2.0 ? 'Paris Aligned' : 'High Intensity'}
          </span>
        </div>
      </div>

      {/* Card 3: Primary Energy Consumption */}
      <div className="glass-panel p-5 rounded-2xl border border-gray-800/80 hover:border-amber-500/40 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Primary Energy Use</span>
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Zap className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-mono">{primaryEnergy.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
          <span className="text-xs text-gray-400 font-medium">TWh</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-400 font-mono">
          <span className="text-gray-500">Carbon Intensity:</span>
          <span className="text-amber-300 font-medium">
            {primaryEnergy > 0 ? (totalCo2 / primaryEnergy * 1000).toFixed(1) : 0} kt CO₂/TWh
          </span>
        </div>
      </div>

      {/* Card 4: Dominant Carbon Root Source */}
      <div className="glass-panel p-5 rounded-2xl border border-gray-800/80 hover:border-purple-500/40 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Dominant Carbon Root</span>
          <div className={`p-2 rounded-xl ${dominantSector.bg} ${dominantSector.color} border border-gray-800`}>
            <dominantSector.icon className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-xl font-extrabold font-mono ${dominantSector.color}`}>{dominantSector.name}</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="text-white font-bold">{dominantSector.val.toFixed(2)} Mt</span>
            <span className="text-gray-500">({dominantPct.toFixed(1)}%)</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300 border border-gray-700">
            Priority #1
          </span>
        </div>
      </div>

    </div>
  );
}
