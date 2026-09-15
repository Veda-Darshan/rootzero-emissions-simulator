import React, { useState, useMemo } from 'react';
import { 
  Sliders, 
  Cpu, 
  Sparkles, 
  DollarSign, 
  PiggyBank, 
  Zap, 
  Factory, 
  Activity,
  Download,
  Building2,
  Globe2
} from 'lucide-react';
import { runModelSimulation } from '../utils/mlInference';

export default function CapexSimulator({ countryData = [], selectedYear, selectedCountry }) {
  const currentRecord = useMemo(() => {
    return countryData.find(d => d.year === selectedYear) || countryData[countryData.length - 1] || {};
  }, [countryData, selectedYear]);

  // Simulator Lever States
  const [coalReductionPct, setCoalReductionPct] = useState(25); // 0% to 50%
  const [renewableOffsetPct, setRenewableOffsetPct] = useState(30); // 0% to 50%
  const [processEfficiencyPct, setProcessEfficiencyPct] = useState(15); // 0% to 30%

  // Model Engine & Financial Settings
  const [selectedEngine, setSelectedEngine] = useState('xgboost');
  const [taxBenchmark, setTaxBenchmark] = useState(85);

  // Dynamic Budget Scope & Budget Allocation States
  const [budgetScope, setBudgetScope] = useState('national'); // 'facility' vs 'national'
  const [facilityBudgetM, setFacilityBudgetM] = useState(1000); // $50M - $5,000M
  const [nationalBudgetM, setNationalBudgetM] = useState(150000); // $10B - $300B ($10,000M - $300,000M)

  // Run ML Model Simulation
  const simResults = useMemo(() => {
    return runModelSimulation(
      currentRecord,
      {
        coalPhaseOut: coalReductionPct,
        cleanEnergySwitch: renewableOffsetPct,
        processEfficiency: processEfficiencyPct
      },
      selectedEngine,
      taxBenchmark
    );
  }, [currentRecord, coalReductionPct, renewableOffsetPct, processEfficiencyPct, selectedEngine, taxBenchmark]);

  // Current active budget target
  const currentBudgetM = budgetScope === 'facility' ? facilityBudgetM : nationalBudgetM;
  const budgetUsedPct = currentBudgetM > 0 ? (simResults.totalCapExRequiredM / currentBudgetM) * 100 : 0;

  // Progress Bar & Budget Color Guards (<70% emerald, 70-100% amber, >100% rose)
  const getBudgetColorClasses = (pct) => {
    if (pct > 100) return { bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/40', badge: 'bg-rose-950/80 text-rose-300 border-rose-800' };
    if (pct >= 70) return { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'bg-amber-950/80 text-amber-300 border-amber-800' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/40', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' };
  };

  const budgetTheme = getBudgetColorClasses(budgetUsedPct);

  // Formatting helper for currency values
  const formatCurrencyM = (millionsVal) => {
    if (millionsVal === 0) return '$0.0M';
    if (millionsVal >= 1000) {
      return `$${(millionsVal / 1000).toFixed(2)} Billion`;
    }
    return `$${millionsVal.toLocaleString(undefined, { maximumFractionDigits: 1 })} Million`;
  };

  // Feature Importance Map & Formatting for Model Sensitivity Attribution
  const featureNameMap = {
    primary_energy_consumption: 'Primary Energy Consumption',
    coal_co2: 'Coal CO₂ Emissions',
    oil_co2: 'Oil CO₂ Emissions',
    gas_co2: 'Gas CO₂ Emissions',
    cement_co2: 'Industrial Cement CO₂',
    flaring_co2: 'Gas Flaring CO₂',
    population: 'Demographic Population',
    gdp: 'Gross Domestic Product (GDP)',
    year: 'Temporal Inertia (Year)'
  };

  const sortedFeatures = useMemo(() => {
    if (!simResults.featureImportance) return [];
    return Object.entries(simResults.featureImportance)
      .sort((a, b) => b[1] - a[1]);
  }, [simResults.featureImportance]);

  // Max weight for scaling bars
  const maxFeatureWeight = useMemo(() => {
    if (sortedFeatures.length === 0) return 1;
    return Math.max(...sortedFeatures.map(f => f[1]));
  }, [sortedFeatures]);

  // Client-side CSV Scenario Audit Exporter
  const exportScenarioAuditCSV = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    const countryStr = `${selectedCountry || 'Global'} (${selectedYear} Baseline)`;
    const engineStr = simResults.engineLabel;

    const csvRows = [
      ['RootZero Industrial Decarbonization Audit Report'],
      ['Timestamp', timestamp],
      ['Geography', countryStr],
      ['Baseline Footprint (Mt CO2)', (currentRecord.co2 || 0).toFixed(2)],
      ['Active Predictive Engine', engineStr],
      ['Coal Phase-Out Lever', `${coalReductionPct}%`],
      ['Clean Energy Switch Lever', `${renewableOffsetPct}%`],
      ['Process Efficiency Lever', `${processEfficiencyPct}%`],
      ['Carbon Tax Benchmark ($/ton)', `$${taxBenchmark}`],
      ['Projected Abatement (Mt CO2/yr)', simResults.projectedAbatementMt.toFixed(2)],
      ['Post-Simulation Footprint (Mt CO2)', simResults.postSimCO2.toFixed(2)],
      ['Net Footprint Reduction (%)', `-${simResults.reductionPct.toFixed(1)}%`],
      ['Capital Expenditure Required ($M)', `$${simResults.totalCapExRequiredM.toFixed(1)}`],
      ['Annual Regulatory Tax Savings ($B)', `$${simResults.annualSavingsB.toFixed(2)}`],
      ['Payback Horizon (Years)', simResults.paybackYears > 0 ? simResults.paybackYears.toFixed(1) : 'N/A'],
      ['Estimated IRR (%)', `${simResults.irrEstimate.toFixed(1)}%`]
    ];

    const csvContent = csvRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RootZero_Scenario_Audit_${(selectedCountry || 'Global').replace(/\s+/g, '_')}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-gray-800 my-8 relative overflow-hidden shadow-2xl">
      
      {/* Decorative Gradient Background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-cyan-500/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Title, Model Selector & CSV Export Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-gray-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 border border-emerald-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight">RootZero CapEx ML Simulation Workstation</h2>
              <p className="text-xs text-gray-400">
                Calibrated against {selectedCountry || 'Global Baseline'} ({selectedYear}) • Baseline Emissions: {(currentRecord.co2 || 0).toFixed(1)} Mt CO₂
              </p>
            </div>
          </div>
        </div>

        {/* Right Actions: Predictive Engine Selector & CSV Exporter */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Engine Dropdown */}
          <div className="flex items-center gap-2 bg-gray-950/80 p-1.5 rounded-xl border border-gray-800">
            <Cpu className="w-4 h-4 text-cyan-400 ml-2" />
            <span className="text-xs text-gray-400 font-mono">Engine:</span>
            <select
              value={selectedEngine}
              onChange={(e) => setSelectedEngine(e.target.value)}
              className="bg-gray-900 text-xs font-semibold text-emerald-400 px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="xgboost">XGBoost Regressor (R² = 0.999)</option>
              <option value="random_forest">Random Forest (R² = 0.9986)</option>
            </select>
          </div>

          {/* CSV Exporter Button */}
          <button
            onClick={exportScenarioAuditCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border border-emerald-400/30 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer active:scale-95"
            title="Export full scenario audit parameters to CSV"
          >
            <Download className="w-4 h-4 text-emerald-200" />
            <span>Export Scenario Audit (.CSV)</span>
          </button>

        </div>
      </div>

      {/* Main Simulator Content: Controls (Left) vs Real-Time Impact (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        
        {/* Left Column: Interactive Controls & Model Sensitivity Attribution */}
        <div className="lg:col-span-5 space-y-6 bg-gray-900/60 p-5 rounded-2xl border border-gray-800/80">
          
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> Decarbonization Levers
            </span>
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-800 px-2 py-0.5 rounded">
              Model: {simResults.modelMetrics?.r2 ? `R² ${(simResults.modelMetrics.r2 * 100).toFixed(1)}%` : 'Active'}
            </span>
          </div>

          {/* Slider 1: Target Coal Reduction (%) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-200 flex items-center gap-1.5">
                <Factory className="w-3.5 h-3.5 text-red-400" /> Target Coal Phase-Out
              </label>
              <span className="font-mono font-bold text-red-400 bg-red-950/80 border border-red-800 px-2 py-0.5 rounded">
                {coalReductionPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={coalReductionPct}
              onChange={(e) => setCoalReductionPct(Number(e.target.value))}
              className="w-full h-2 bg-gray-800 rounded-lg cursor-pointer accent-red-500"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>0% (Baseline)</span>
              <span>25%</span>
              <span>50% (Max Phase-Out)</span>
            </div>
          </div>

          {/* Slider 2: Clean Energy Transition Offset (%) */}
          <div className="space-y-2 pt-1">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Clean Energy Switch
              </label>
              <span className="font-mono font-bold text-cyan-400 bg-cyan-950/80 border border-cyan-800 px-2 py-0.5 rounded">
                {renewableOffsetPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={renewableOffsetPct}
              onChange={(e) => setRenewableOffsetPct(Number(e.target.value))}
              className="w-full h-2 bg-gray-800 rounded-lg cursor-pointer slider-cyan"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>0% (Grid Baseline)</span>
              <span>25%</span>
              <span>50% (Green Power)</span>
            </div>
          </div>

          {/* Slider 3: Industrial Process Efficiency (%) */}
          <div className="space-y-2 pt-1">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" /> Process Efficiency Gain
              </label>
              <span className="font-mono font-bold text-amber-400 bg-amber-950/80 border border-amber-800 px-2 py-0.5 rounded">
                {processEfficiencyPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={processEfficiencyPct}
              onChange={(e) => setProcessEfficiencyPct(Number(e.target.value))}
              className="w-full h-2 bg-gray-800 rounded-lg cursor-pointer slider-amber"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>0% (Standard)</span>
              <span>15%</span>
              <span>30% (High Tech)</span>
            </div>
          </div>

          {/* Regulatory Carbon Tax Benchmark Selector */}
          <div className="pt-2 border-t border-gray-800/80 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-gray-300 font-sans font-semibold">Carbon Tax Benchmark:</span>
              <span className="text-emerald-400 font-bold bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded">
                ${taxBenchmark} / ton
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="200"
              step="5"
              value={taxBenchmark}
              onChange={(e) => setTaxBenchmark(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded cursor-pointer accent-emerald-500"
            />
          </div>

          {/* Model Sensitivity Attribution Chart (Feature Importance) */}
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <h4 className="text-[11px] font-bold text-gray-300 uppercase tracking-wider font-mono">
                MODEL SENSITIVITY ATTRIBUTION (TREE WEIGHTS)
              </h4>
              <span className="text-[10px] text-emerald-400 font-mono">{simResults.modelName}</span>
            </div>

            {/* Horizontal Micro-Bar Chart */}
            <div className="space-y-2">
              {sortedFeatures.map(([featKey, weight]) => {
                const label = featureNameMap[featKey] || featKey;
                const percentage = (weight * 100).toFixed(1);
                const barWidth = Math.max(2, (weight / maxFeatureWeight) * 100);

                return (
                  <div key={featKey} className="space-y-0.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-300 truncate max-w-[200px]" title={label}>{label}</span>
                      <span className="text-emerald-400 font-bold">{percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500/80 rounded-full transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-gray-500 font-sans italic leading-tight pt-1">
              Derived from Gini impurity splits across 5,629 historical records.
            </p>
          </div>

        </div>

        {/* Right Column: Dynamic Output Impact Cards & Financial ROI */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Top Dynamic Output Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Output Card 1: Projected CO2 Abatement */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-gray-900 border border-emerald-500/30 glow-emerald relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Projected Abatement</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white font-mono">{simResults.projectedAbatementMt.toFixed(2)}</span>
                <span className="text-xs text-gray-400 font-medium">Mt CO₂ / year</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  -{simResults.reductionPct.toFixed(1)}% Footprint
                </span>
                <span className="text-[11px] text-gray-400 font-mono">Post: {simResults.postSimCO2} Mt</span>
              </div>
            </div>

            {/* Output Card 2: Estimated Regulatory Carbon Savings */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/40 to-gray-900 border border-cyan-500/30 glow-cyan relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Regulatory Savings</span>
                <PiggyBank className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white font-mono">${simResults.annualSavingsB.toFixed(2)}B</span>
                <span className="text-xs text-gray-400 font-medium">/ year</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-gray-400 font-mono">
                <span>Tax Saved @ ${taxBenchmark}/t</span>
                <span className="text-cyan-300 font-semibold">${simResults.annualSavingsM.toLocaleString()}M / yr</span>
              </div>
            </div>

          </div>

          {/* Bottom Card: CapEx Investment, Dynamic Budget Scope & Financial Payback */}
          <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 space-y-4">
            
            {/* CapEx Title & Budget Scope Pill Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-200">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>CapEx Capital Allocation & Budget Horizon</span>
              </div>

              {/* Segmented Pill Selector for Budget Scope */}
              <div className="flex items-center bg-gray-950 p-1 rounded-xl border border-gray-800 text-xs font-mono">
                <button
                  onClick={() => setBudgetScope('facility')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    budgetScope === 'facility'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Facility Scope</span>
                </button>
                <button
                  onClick={() => setBudgetScope('national')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    budgetScope === 'national'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Sovereign / Grid</span>
                </button>
              </div>
            </div>

            {/* Dynamic Scope Budget Slider & Metrics */}
            <div className="space-y-3 bg-gray-950/60 p-3.5 rounded-xl border border-gray-800/80">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-gray-300 font-semibold font-sans flex items-center gap-1.5">
                  Target CapEx Budget:
                  <span className="font-mono text-cyan-400 font-bold">{formatCurrencyM(currentBudgetM)}</span>
                </span>
                
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-gray-400">CapEx Required:</span>
                  <span className="text-amber-400 font-extrabold">{formatCurrencyM(simResults.totalCapExRequiredM)}</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${budgetTheme.badge}`}>
                    {budgetUsedPct.toFixed(1)}% Used
                  </span>
                </div>
              </div>

              {/* Scope Slider */}
              {budgetScope === 'facility' ? (
                <div className="space-y-1">
                  <input
                    type="range"
                    min="50"
                    max="5000"
                    step="50"
                    value={facilityBudgetM}
                    onChange={(e) => setFacilityBudgetM(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-800 rounded cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                    <span>$50M</span>
                    <span>$1,000M (Facility Base)</span>
                    <span>$5,000M</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <input
                    type="range"
                    min="10000"
                    max="300000"
                    step="5000"
                    value={nationalBudgetM}
                    onChange={(e) => setNationalBudgetM(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-800 rounded cursor-pointer accent-cyan-500"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                    <span>$10B</span>
                    <span>$150B (Sovereign Grid)</span>
                    <span>$300B</span>
                  </div>
                </div>
              )}

              {/* Dynamic Capped Progress Bar with Color Transitions */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] font-mono text-gray-400">
                  <span>Budget Utilization ({budgetScope === 'facility' ? 'Facility' : 'Sovereign Scope'})</span>
                  <span className={`font-bold ${budgetTheme.text}`}>{budgetUsedPct.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2.5 bg-gray-950 rounded-full overflow-hidden flex border border-gray-800 p-0.5">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${budgetTheme.bg}`}
                    style={{ width: `${Math.min(100, budgetUsedPct)}%` }}
                  ></div>
                </div>
              </div>

            </div>

            {/* Financial Payback & ROI Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              
              <div className="p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                <span className="text-[10px] uppercase text-gray-400 font-mono">Payback Horizon</span>
                <div className="text-xl font-bold text-white font-mono mt-0.5">
                  {simResults.projectedAbatementMt > 0 && simResults.paybackYears > 0 ? `${simResults.paybackYears} Yrs` : 'N/A'}
                </div>
                <span className="text-[10px] text-emerald-400 font-medium">Est. IRR: ~{simResults.irrEstimate}%</span>
              </div>

              <div className="p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                <span className="text-[10px] uppercase text-gray-400 font-mono">Thermal Replacement CapEx</span>
                <div className="text-xl font-bold text-red-400 font-mono mt-0.5">
                  ${simResults.thermalCapExM}M
                </div>
                <span className="text-[10px] text-gray-500">Thermal ($88/ton)</span>
              </div>

              <div className="p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                <span className="text-[10px] uppercase text-gray-400 font-mono">Solar & Wind CapEx</span>
                <div className="text-xl font-bold text-cyan-400 font-mono mt-0.5">
                  ${simResults.renewableCapExM}M
                </div>
                <span className="text-[10px] text-cyan-400 font-medium">Clean ($72/ton)</span>
              </div>

            </div>

            {/* Visual Abatement Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] font-mono text-gray-400">
                <span>Decarbonization Trajectory Progress</span>
                <span className="text-emerald-400 font-bold">{simResults.reductionPct}% Reduction</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden flex p-0.5 border border-gray-800">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500 shadow-lg shadow-emerald-500/50" 
                  style={{ width: `${Math.min(100, simResults.reductionPct)}%` }}
                ></div>
                <div 
                  className="h-full bg-gray-800 rounded-r-full transition-all duration-500" 
                  style={{ width: `${Math.max(0, 100 - simResults.reductionPct)}%` }}
                ></div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
