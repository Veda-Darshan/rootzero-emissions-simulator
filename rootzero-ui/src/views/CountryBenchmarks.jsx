import React, { useState, useMemo } from 'react';
import { 
  BarChart2, 
  Search, 
  Globe, 
  ArrowUpDown, 
  CheckCircle2, 
  Filter 
} from 'lucide-react';

export default function CountryBenchmarks({ rawDashboardData, selectedCountry, setSelectedCountry, selectedYear }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('co2');
  const [sortOrder, setSortOrder] = useState('desc');

  // Filter dataset for selectedYear
  const yearData = useMemo(() => {
    return rawDashboardData
      .filter(d => d.year === selectedYear)
      .map(d => {
        const coal = d.coal_co2 || 0;
        const oil = d.oil_co2 || 0;
        const gas = d.gas_co2 || 0;
        const cement = d.cement_co2 || 0;
        const flaring = d.flaring_co2 || 0;

        const fuels = [
          { name: 'Coal', val: coal },
          { name: 'Oil', val: oil },
          { name: 'Gas', val: gas },
          { name: 'Cement', val: cement },
          { name: 'Flaring', val: flaring },
        ];
        fuels.sort((a, b) => b.val - a.val);

        return {
          country: d.country,
          iso_code: d.iso_code || 'N/A',
          co2: d.co2 || 0,
          co2_per_capita: d.co2_per_capita || 0,
          primary_energy_consumption: d.primary_energy_consumption || 0,
          dominantFuel: fuels[0]?.val > 0 ? fuels[0].name : 'N/A',
          dominantVal: fuels[0]?.val || 0,
        };
      });
  }, [rawDashboardData, selectedYear]);

  // Sort & Search Processing
  const processedData = useMemo(() => {
    let filtered = yearData.filter(d => 
      d.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.iso_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let valA = a[sortField] || 0;
      let valB = b[sortField] || 0;
      if (sortOrder === 'asc') return valA - valB;
      return valB - valA;
    });

    return filtered;
  }, [yearData, searchTerm, sortField, sortOrder]);

  // Rank calculation for selected country
  const selectedRank = useMemo(() => {
    const sorted = [...yearData].sort((a, b) => b.co2 - a.co2);
    const index = sorted.findIndex(d => d.country === selectedCountry);
    return index !== -1 ? index + 1 : 'N/A';
  }, [yearData, selectedCountry]);

  // Global Total CO2
  const totalYearCo2 = useMemo(() => {
    return yearData.reduce((sum, d) => sum + d.co2, 0);
  }, [yearData]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Header Context Bar */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono tracking-wide">Global Peer Benchmarks & Rankings</h2>
          <p className="text-[11px] text-slate-400">Comparative Analysis across 214 Nations (Year {selectedYear})</p>
        </div>

        {/* Global Summary Cards */}
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="bg-[#0c1017] px-3 py-1.5 rounded border border-[#1e2638]">
            <span className="text-slate-500">Selected Rank:</span>{' '}
            <span className="text-emerald-400 font-bold">#{selectedRank} / {yearData.length}</span>
          </div>
          <div className="bg-[#0c1017] px-3 py-1.5 rounded border border-[#1e2638]">
            <span className="text-slate-500">Global Total:</span>{' '}
            <span className="text-slate-100 font-bold">{totalYearCo2.toFixed(0)} Mt</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
          <input
            type="text"
            placeholder="Search country or ISO..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c1017] text-xs text-slate-200 pl-9 pr-3 py-1.5 rounded border border-[#1e2638] focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Filter className="w-3.5 h-3.5 text-blue-400" />
          <span>Displaying {processedData.length} of {yearData.length} countries</span>
        </div>
      </div>

      {/* Ranking Table */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[#1e2638] text-slate-400 bg-[#0c1017]">
                <th className="py-2.5 px-3"># Rank</th>
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3">ISO</th>
                <th 
                  className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('co2')}
                >
                  <div className="flex items-center gap-1 text-emerald-400 font-bold">
                    <span>Total CO₂ (Mt)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('co2_per_capita')}
                >
                  <div className="flex items-center gap-1 text-blue-400">
                    <span>Per Capita (t)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('primary_energy_consumption')}
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    <span>Energy (TWh)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-2.5 px-3">Dominant Sector</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e2638]/60">
              {processedData.slice(0, 50).map((row, idx) => {
                const isSelected = row.country === selectedCountry;
                return (
                  <tr 
                    key={row.country}
                    onClick={() => setSelectedCountry(row.country)}
                    className={`cursor-pointer hover:bg-[#1e2638]/40 transition-colors ${
                      isSelected ? 'bg-emerald-950/30 border-l-2 border-emerald-500 font-bold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 text-slate-400">#{idx + 1}</td>
                    <td className="py-2.5 px-3 text-slate-100 font-sans font-semibold flex items-center gap-2">
                      <span>{row.country}</span>
                      {isSelected && (
                        <span className="text-[10px] bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 px-1.5 py-0.2 rounded font-mono">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{row.iso_code}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">{row.co2.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{row.co2_per_capita.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{row.primary_energy_consumption.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-[#0c1017] border border-[#1e2638] text-[11px]">
                        {row.dominantFuel} ({row.dominantVal.toFixed(1)} Mt)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {processedData.length > 50 && (
          <div className="mt-3 text-center text-[11px] text-slate-500 font-mono">
            Displaying top 50 countries matching criteria out of {processedData.length}
          </div>
        )}
      </div>

    </div>
  );
}
