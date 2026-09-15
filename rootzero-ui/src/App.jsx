import React, { useState, useMemo } from 'react';
import rawDashboardData from './data/dashboard_data.json';
import Header from './components/Header';
import ExecutiveOverview from './views/ExecutiveOverview';
import HistoricalAnalytics from './views/HistoricalAnalytics';
import CapexSimulatorView from './views/CapexSimulatorView';
import CountryBenchmarks from './views/CountryBenchmarks';
import Footer from './components/Footer';

export default function App() {
  // Navigation active tab state: 'overview', 'analytics', 'simulator', 'benchmarks'
  const [activeTab, setActiveTab] = useState('overview');

  // Extract unique sorted list of countries
  const countries = useMemo(() => {
    const set = new Set(rawDashboardData.map(d => d.country));
    return Array.from(set).sort();
  }, []);

  // Default to India if available
  const [selectedCountry, setSelectedCountry] = useState(() => {
    return countries.includes('India') ? 'India' : (countries[0] || '');
  });

  // Default to Year 2022
  const [selectedYear, setSelectedYear] = useState(2022);

  // Filter dataset for selected country sorted by year
  const countryData = useMemo(() => {
    return rawDashboardData
      .filter(d => d.country === selectedCountry)
      .sort((a, b) => a.year - b.year);
  }, [selectedCountry]);

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Header & Tab Sub-Navigation */}
      <Header 
        countries={countries}
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        countryData={countryData}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* View 1: Executive Overview */}
        {activeTab === 'overview' && (
          <ExecutiveOverview 
            countryData={countryData}
            selectedYear={selectedYear}
            selectedCountry={selectedCountry}
          />
        )}

        {/* View 2: Historical Analytics & Macro Drivers */}
        {activeTab === 'analytics' && (
          <HistoricalAnalytics 
            countryData={countryData}
            selectedCountry={selectedCountry}
            selectedYear={selectedYear}
          />
        )}

        {/* View 3: CapEx Decarbonization Simulator */}
        {activeTab === 'simulator' && (
          <CapexSimulatorView 
            countryData={countryData}
            selectedYear={selectedYear}
            selectedCountry={selectedCountry}
          />
        )}

        {/* View 4: Country Benchmarks & Rankings */}
        {activeTab === 'benchmarks' && (
          <CountryBenchmarks 
            rawDashboardData={rawDashboardData}
            selectedCountry={selectedCountry}
            setSelectedCountry={setSelectedCountry}
            selectedYear={selectedYear}
          />
        )}

      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}
