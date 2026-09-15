import React from 'react';
import { Leaf, Activity } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#1e2638] bg-[#0c1017] text-slate-400 py-6 px-4 sm:px-6 lg:px-8 mt-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-mono">
        
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <span className="font-bold text-slate-200">RootZero Advisory Engine</span>
            <span className="mx-2 text-slate-600">•</span>
            <span>UN SDG 13 Climate Intelligence Platform</span>
          </div>
        </div>

        <div className="flex items-center gap-5 text-[11px] text-slate-400 tabular-nums">
          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
            <Activity className="w-3 h-3 text-emerald-400" /> BNEF Model Baseline Active
          </span>
          <span>Time Horizon: 1990–2022</span>
          <span>ISO 14064 Compliant</span>
        </div>

      </div>
    </footer>
  );
}
