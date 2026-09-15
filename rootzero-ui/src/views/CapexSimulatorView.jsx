import React, { useState, useMemo } from 'react';
import { 
  Sliders, 
  Cpu, 
  Sparkles, 
  PiggyBank, 
  DollarSign, 
  FileText, 
  Zap, 
  Factory,
  Activity,
  Download,
  Building2,
  Globe2
} from 'lucide-react';
import { runModelSimulation } from '../utils/mlInference';

export default function CapexSimulatorView({ countryData = [], selectedYear, selectedCountry }) {
  const currentRecord = useMemo(() => {
    return countryData.find(d => d.year === selectedYear) || countryData[countryData.length - 1] || {};
  }, [countryData, selectedYear]);

  // Simulator Controls
  const [coalPhaseOutPct, setCoalPhaseOutPct] = useState(25);
  const [cleanEnergySwitchPct, setCleanEnergySwitchPct] = useState(30);
  const [processEfficiencyPct, setProcessEfficiencyPct] = useState(15);
  
  // Financial & Scope Controls
  const [carbonPricePerTon, setCarbonPricePerTon] = useState(85);
  const [selectedEngine, setSelectedEngine] = useState('xgboost');

  // Budget Scope Toggle State
  const [budgetScope, setBudgetScope] = useState('national'); // 'facility' vs 'national'
  const [facilityBudgetM, setFacilityBudgetM] = useState(1000); // $50M - $5,000M
  const [nationalBudgetM, setNationalBudgetM] = useState(150000); // $10B - $300B

  // Compute ML Simulation Results
  const simResults = useMemo(() => {
    return runModelSimulation(
      currentRecord,
      {
        coalPhaseOut: coalPhaseOutPct,
        cleanEnergySwitch: cleanEnergySwitchPct,
        processEfficiency: processEfficiencyPct
      },
      selectedEngine,
      carbonPricePerTon
    );
  }, [currentRecord, coalPhaseOutPct, cleanEnergySwitchPct, processEfficiencyPct, selectedEngine, carbonPricePerTon]);

  const baselineTotalCo2 = Number(currentRecord.co2) || 0;
  const baselineCoal = Number(currentRecord.coal_co2) || 0;
  const baselineOilGas = Math.max(0, (Number(currentRecord.oil_co2) || 0) + (Number(currentRecord.gas_co2) || 0));

  // Active budget target
  const currentBudgetM = budgetScope === 'facility' ? facilityBudgetM : nationalBudgetM;
  const budgetUtilization = currentBudgetM > 0 ? (simResults.totalCapExRequiredM / currentBudgetM) * 100 : 0;

  // Budget Theme Color Guards (<70% emerald, 70-100% amber, >100% rose)
  const getBudgetColorClasses = (pct) => {
    if (pct > 100) return { bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/40', badge: 'bg-rose-950/80 text-rose-300 border-rose-800' };
    if (pct >= 70) return { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'bg-amber-950/80 text-amber-300 border-amber-800' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/40', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' };
  };

  const budgetTheme = getBudgetColorClasses(budgetUtilization);

  // Formatting helper for currency values
  const formatCurrencyM = (millionsVal) => {
    if (millionsVal === 0) return '$0.0M';
    if (millionsVal >= 1000) {
      return `$${(millionsVal / 1000).toFixed(2)}B`;
    }
    return `$${millionsVal.toLocaleString(undefined, { maximumFractionDigits: 1 })}M`;
  };

  // Feature Importance Sensitivity Attribution Mapping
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
    return Object.entries(simResults.featureImportance).sort((a, b) => b[1] - a[1]);
  }, [simResults.featureImportance]);

  const maxFeatureWeight = useMemo(() => {
    if (sortedFeatures.length === 0) return 1;
    return Math.max(...sortedFeatures.map(f => f[1]));
  }, [sortedFeatures]);

  // Executive Advisory Memo Content based on ML Model Outputs
  const getExecutiveMemo = () => {
    if (simResults.projectedAbatementMt === 0) {
      return `SYSTEM ADVISORY: All decarbonization levers are currently at 0% baseline. Adjust coal phase-out, clean energy switch, or process efficiency levers to simulate dynamic carbon abatement trajectories and calculate investment payback.`;
    }
    if (baselineCoal > baselineOilGas && baselineCoal > 20) {
      return `PRIORITY RECOMMENDATION: Model marginal elasticity analysis (${simResults.modelName}) indicates thermal coal phase-out (${coalPhaseOutPct}%) yields maximum carbon abatement potential (${simResults.projectedAbatementMt} Mt avoided per annum) for ${selectedCountry}. Deploying $${simResults.thermalCapExM}M thermal replacement CapEx captures optimal tax savings ($${simResults.annualSavingsB}B/yr) with a payback horizon of ${simResults.paybackYears} years (IRR ${simResults.irrEstimate}%).`;
    }
    if (baselineOilGas > baselineCoal) {
      return `PRIORITY RECOMMENDATION: High oil & natural gas intensity identified. Accelerating a ${cleanEnergySwitchPct}% electrification and green hydrogen substitution pathway generates substantial annual abatement while deploying $${simResults.renewableCapExM}M clean energy CapEx, achieving payback in ${simResults.paybackYears} years.`;
    }
    return `PRIORITY RECOMMENDATION: Industrial process efficiency interventions (${processEfficiencyPct}%) yield immediate operational decarbonization with minimal capital expenditure intensity ($${simResults.efficiencyCapExM}M CapEx), supporting an overall ${simResults.reductionPct}% footprint reduction.`;
  };

  // CSV Audit Report Exporter
  const exportScenarioAuditCSV = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    const countryStr = `${selectedCountry || 'Global'} (${selectedYear} Baseline)`;
    const engineStr = simResults.engineLabel;

    const csvRows = [
      ['RootZero Industrial Decarbonization Audit Report'],
      ['Timestamp', timestamp],
      ['Geography', countryStr],
      ['Baseline Footprint (Mt CO2)', baselineTotalCo2.toFixed(2)],
      ['Active Predictive Engine', engineStr],
      ['Coal Phase-Out Lever', `${coalPhaseOutPct}%`],
      ['Clean Energy Switch Lever', `${cleanEnergySwitchPct}%`],
      ['Process Efficiency Lever', `${processEfficiencyPct}%`],
      ['Carbon Tax Benchmark ($/ton)', `$${carbonPricePerTon}`],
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
    <div className="space-y-5">
      
      {/* Header Bar */}
      <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-emerald-950/50 border border-emerald-800/40 flex items-center justify-center">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 font-mono tracking-wide">CapEx Decarbonization Workstation</h2>
            <p className="text-[11px] text-slate-400">
              Baseline Year: {selectedYear} • {selectedCountry} ({baselineTotalCo2.toFixed(1)} Mt CO₂ Footprint)
            </p>
          </div>
        </div>

        {/* Engine Dropdown & CSV Audit Button */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-2 bg-[#0c1017] p-1 rounded border border-[#1e2638]">
            <Cpu className="w-3.5 h-3.5 text-blue-400 ml-1" />
            <span className="text-xs text-slate-400 font-mono">Engine:</span>
            <select
              value={selectedEngine}
              onChange={(e) => setSelectedEngine(e.target.value)}
              className="bg-[#141a24] text-xs font-semibold text-emerald-400 px-2.5 py-0.5 rounded border border-[#1e2638] focus:outline-none cursor-pointer"
            >
              <option value="xgboost">XGBoost Regressor (R² = 0.999)</option>
              <option value="random_forest">Random Forest (R² = 0.9986)</option>
            </select>
          </div>

          <button
            onClick={exportScenarioAuditCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border border-emerald-400/30 transition-all cursor-pointer active:scale-95"
            title="Export full scenario audit parameters to CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-200" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Workstation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Panel (Control Workstation) - 5 Columns */}
        <div className="lg:col-span-5 space-y-4 bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
          
          <div className="border-b border-[#1e2638] pb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> Decarbonization Levers
            </h3>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
              Model: {simResults.modelMetrics?.r2 ? `R² ${(simResults.modelMetrics.r2 * 100).toFixed(1)}%` : 'Calibrated'}
            </span>
          </div>

          {/* Lever 1 */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono tabular-nums">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5 font-sans">
                <Factory className="w-3.5 h-3.5 text-slate-400" /> Target Coal Phase-Out
              </label>
              <span className="font-bold text-slate-200 bg-[#0c1017] border border-[#1e2638] px-2 py-0.5 rounded">
                {coalPhaseOutPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={coalPhaseOutPct}
              onChange={(e) => setCoalPhaseOutPct(Number(e.target.value))}
              className="w-full h-1 bg-[#1e2638] rounded cursor-pointer"
            />
          </div>

          {/* Lever 2 */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono tabular-nums">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5 font-sans">
                <Zap className="w-3.5 h-3.5 text-blue-400" /> Clean Energy Switch
              </label>
              <span className="font-bold text-slate-200 bg-[#0c1017] border border-[#1e2638] px-2 py-0.5 rounded">
                {cleanEnergySwitchPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={cleanEnergySwitchPct}
              onChange={(e) => setCleanEnergySwitchPct(Number(e.target.value))}
              className="w-full h-1 bg-[#1e2638] rounded cursor-pointer slider-cyan"
            />
          </div>

          {/* Lever 3 */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-mono tabular-nums">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5 font-sans">
                <Sliders className="w-3.5 h-3.5 text-amber-500" /> Process Efficiency
              </label>
              <span className="font-bold text-slate-200 bg-[#0c1017] border border-[#1e2638] px-2 py-0.5 rounded">
                {processEfficiencyPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              value={processEfficiencyPct}
              onChange={(e) => setProcessEfficiencyPct(Number(e.target.value))}
              className="w-full h-1 bg-[#1e2638] rounded cursor-pointer slider-amber"
            />
          </div>

          {/* Financial Valuation Parameters */}
          <div className="border-t border-[#1e2638] pt-3.5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Financial Valuation Parameters</h4>

            {/* Slider: Regulatory Carbon Tax Benchmark ($/ton) */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-mono tabular-nums">
                <label className="font-semibold text-slate-300 font-sans">Carbon Tax Benchmark</label>
                <span className="font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                  ${carbonPricePerTon}/ton
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="200"
                step="5"
                value={carbonPricePerTon}
                onChange={(e) => setCarbonPricePerTon(Number(e.target.value))}
                className="w-full h-1 bg-[#1e2638] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>$20/t Base</span>
                <span>$85/t EU ETS</span>
                <span>$200/t High</span>
              </div>
            </div>
          </div>

          {/* Model Sensitivity Attribution Chart */}
          <div className="bg-[#0c1017] p-3 rounded border border-[#1e2638] space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#1e2638] pb-1.5">
              <h4 className="text-[10px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                MODEL SENSITIVITY ATTRIBUTION (TREE WEIGHTS)
              </h4>
              <span className="text-[9px] text-emerald-400 font-mono">{simResults.modelName}</span>
            </div>

            <div className="space-y-1.5">
              {sortedFeatures.map(([featKey, weight]) => {
                const label = featureNameMap[featKey] || featKey;
                const percentage = (weight * 100).toFixed(1);
                const barWidth = Math.max(2, (weight / maxFeatureWeight) * 100);

                return (
                  <div key={featKey} className="space-y-0.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-400 truncate max-w-[170px]" title={label}>{label}</span>
                      <span className="text-emerald-400 font-bold">{percentage}%</span>
                    </div>
                    <div className="w-full h-1 bg-[#1e2638] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500/80 rounded-full transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[9px] text-slate-500 font-sans italic leading-tight pt-0.5">
              Derived from Gini impurity splits across 5,629 historical records.
            </p>
          </div>

        </div>

        {/* Right Panel (Impact & Advisory Cards) - 7 Columns */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Top Hero Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            {/* Abatement Hero Card */}
            <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Projected Abatement</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-100">{simResults.projectedAbatementMt.toFixed(2)}</span>
                <span className="text-xs text-slate-400">Mt CO₂ / yr</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-emerald-400 font-bold">-{simResults.reductionPct}% Reduction</span>
                <span className="text-slate-500">Post: {simResults.postSimCO2} Mt</span>
              </div>
            </div>

            {/* Regulatory Savings Hero Card */}
            <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Regulatory Carbon Savings</span>
                <PiggyBank className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-100">${simResults.annualSavingsB.toFixed(2)}B</span>
                <span className="text-xs text-slate-400">/ yr</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
                <span>Tax Saved @ ${carbonPricePerTon}/t</span>
                <span className="text-slate-300 font-semibold">${simResults.annualSavingsM.toLocaleString()}M / yr</span>
              </div>
            </div>

          </div>

          {/* Financial Payback & ROI Card */}
          <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4 space-y-3">
            
            {/* Header & Budget Scope Pill Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1e2638] pb-2.5">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <DollarSign className="w-3.5 h-3.5 text-amber-500" /> CapEx Payback & Financial Return
              </h3>

              {/* Segmented Scope Pill Selector */}
              <div className="flex items-center bg-[#0c1017] p-0.5 rounded border border-[#1e2638] text-[11px] font-mono">
                <button
                  onClick={() => setBudgetScope('facility')}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded transition-all cursor-pointer ${
                    budgetScope === 'facility'
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 className="w-3 h-3" />
                  <span>Facility</span>
                </button>
                <button
                  onClick={() => setBudgetScope('national')}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded transition-all cursor-pointer ${
                    budgetScope === 'national'
                      ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe2 className="w-3 h-3" />
                  <span>Sovereign</span>
                </button>
              </div>
            </div>

            {/* Scope Budget Slider & Utilization */}
            <div className="bg-[#0c1017] p-3 rounded border border-[#1e2638] space-y-2">
              <div className="flex justify-between items-center text-xs font-mono tabular-nums">
                <span className="text-slate-300 font-sans font-semibold">
                  CapEx Target Budget ({budgetScope === 'facility' ? 'Facility' : 'Sovereign Scope'}):
                </span>
                <span className="text-cyan-400 font-bold">{formatCurrencyM(currentBudgetM)}</span>
              </div>

              {budgetScope === 'facility' ? (
                <input
                  type="range"
                  min="50"
                  max="5000"
                  step="50"
                  value={facilityBudgetM}
                  onChange={(e) => setFacilityBudgetM(Number(e.target.value))}
                  className="w-full h-1 bg-[#1e2638] rounded cursor-pointer"
                />
              ) : (
                <input
                  type="range"
                  min="10000"
                  max="300000"
                  step="5000"
                  value={nationalBudgetM}
                  onChange={(e) => setNationalBudgetM(Number(e.target.value))}
                  className="w-full h-1 bg-[#1e2638] rounded cursor-pointer slider-cyan"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono tabular-nums">
              <div className="bg-[#0c1017] p-2.5 rounded border border-[#1e2638]">
                <span className="text-[10px] text-slate-500 uppercase font-sans">Payback Horizon</span>
                <div className="text-base font-bold text-slate-100 mt-0.5">
                  {simResults.projectedAbatementMt > 0 && simResults.paybackYears > 0 ? `${simResults.paybackYears} Yrs` : 'N/A'}
                </div>
              </div>
              <div className="bg-[#0c1017] p-2.5 rounded border border-[#1e2638]">
                <span className="text-[10px] text-slate-500 uppercase font-sans">Budget Used</span>
                <div className={`text-base font-bold mt-0.5 ${budgetTheme.text}`}>
                  {budgetUtilization.toFixed(1)}%
                </div>
              </div>
              <div className="bg-[#0c1017] p-2.5 rounded border border-[#1e2638]">
                <span className="text-[10px] text-slate-500 uppercase font-sans">Est. IRR</span>
                <div className="text-base font-bold text-blue-400 mt-0.5">
                  {simResults.projectedAbatementMt > 0 ? `~${simResults.irrEstimate}%` : '0.0%'}
                </div>
              </div>
            </div>

            {/* Abatement Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                <span>Baseline ({baselineTotalCo2.toFixed(1)} Mt) vs Scenario ({simResults.postSimCO2} Mt)</span>
                <span className="text-emerald-400 font-bold">-{simResults.reductionPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#0c1017] rounded flex overflow-hidden border border-[#1e2638]">
                <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${Math.min(100, simResults.reductionPct)}%` }}></div>
                <div className="bg-[#1e2638] h-full transition-all duration-300" style={{ width: `${Math.max(0, 100 - simResults.reductionPct)}%` }}></div>
              </div>
            </div>
          </div>

          {/* Executive Advisory Memo Container */}
          <div className="bg-[#141a24] border border-[#1e2638] rounded-lg p-4">
            <div className="flex items-center gap-2 border-b border-[#1e2638] pb-2 mb-2.5">
              <FileText className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Executive Advisory Memo</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{getExecutiveMemo()}</p>
          </div>

        </div>

      </div>

    </div>
  );
}
