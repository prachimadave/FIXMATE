import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateRepairOrReplaceAPI } from '../../services/api';
import {
  Calculator,
  Recycle,
  DollarSign,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  TrendingDown
} from 'lucide-react';

export default function RepairOrReplaceCalculator() {
  const { setCurrentView, startDiagnosisWithPreset } = useApp();

  const [category, setCategory] = useState('laptop');
  const [deviceAgeYears, setDeviceAgeYears] = useState(2.5);
  const [originalPurchasePrice, setOriginalPurchasePrice] = useState(1200);
  const [estimatedRepairCost, setEstimatedRepairCost] = useState(160);
  const [deviceCondition, setDeviceCondition] = useState('good');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculate = async () => {
    setLoading(true);
    try {
      const data = await calculateRepairOrReplaceAPI({
        category,
        deviceAgeYears: parseFloat(deviceAgeYears),
        originalPurchasePrice: parseFloat(originalPurchasePrice),
        estimatedRepairCost: parseFloat(estimatedRepairCost),
        deviceCondition
      });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculate();
  }, [category, deviceAgeYears, originalPurchasePrice, estimatedRepairCost, deviceCondition]);

  return (
    <div className="py-10 lg:py-16 bg-[#101B2D] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
            <Calculator className="w-3.5 h-3.5 text-teal-400" />
            <span>Economic & Environmental Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white tracking-tight">
            Repair or Replace Calculator
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3">
            Should you fix it or buy a new one? Our AI decision matrix weighs depreciation, remaining component lifecycle, and carbon footprint to guide your choice.
          </p>
        </div>

        {/* Two Column Layout: Inputs on Left, Real-time Decision Matrix on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Inputs Column */}
          <div className="lg:col-span-5 rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-7 shadow-xl space-y-6">
            <h3 className="text-base font-bold text-white border-b border-[#243B60] pb-3 flex items-center justify-between">
              <span>Device Parameters</span>
              <span className="text-xs font-normal text-slate-400">Live ROI Calculation</span>
            </h3>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Device Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
              >
                <option value="mobile-tablet">Mobile & Tablet</option>
                <option value="laptop-computer">Laptop & Computer</option>
                <option value="tv-smart-tv">TV & Smart TV</option>
                <option value="refrigerator">Refrigerator</option>
                <option value="washing-machine">Washing Machine</option>
                <option value="ac">Air Conditioner (AC)</option>
                <option value="microwave-oven">Microwave Oven</option>
                <option value="water-purifier">Water Purifier</option>
                <option value="geyser">Geyser (Water Heater)</option>
                <option value="mixer-grinder">Mixer & Grinder</option>
                <option value="other-appliances">Other Home Appliances</option>
              </select>
            </div>

            {/* Device Age (Slider) */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-slate-300">Device Age (Years)</span>
                <span className="font-mono text-teal-400 font-bold">{deviceAgeYears} years</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={deviceAgeYears}
                onChange={(e) => setDeviceAgeYears(e.target.value)}
                className="w-full accent-[#1769E0] bg-[#101B2D] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>6 months</span>
                <span>5 years</span>
                <span>10+ years</span>
              </div>
            </div>

            {/* Original Purchase Price */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-slate-300">Original Purchase Price</span>
                <span className="font-mono text-white font-bold">${originalPurchasePrice}</span>
              </div>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="50"
                  max="10000"
                  step="25"
                  value={originalPurchasePrice}
                  onChange={(e) => setOriginalPurchasePrice(e.target.value)}
                  className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                />
              </div>
            </div>

            {/* Estimated Repair Cost */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-slate-300">Estimated Repair Cost</span>
                <span className="font-mono text-teal-400 font-bold">${estimatedRepairCost}</span>
              </div>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="20"
                  max="5000"
                  step="10"
                  value={estimatedRepairCost}
                  onChange={(e) => setEstimatedRepairCost(e.target.value)}
                  className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                />
              </div>
            </div>

            {/* Device Physical Condition */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Overall Physical Condition
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['mint', 'good', 'fair', 'poor'].map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setDeviceCondition(cond)}
                    className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      deviceCondition === cond
                        ? 'bg-[#1769E0] text-white border-[#1769E0]'
                        : 'bg-[#101B2D] text-slate-300 border-[#243B60] hover:border-slate-500'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Decision Matrix Output Column */}
          {result && (
            <div className="lg:col-span-7 rounded-3xl bg-[#16243C] border-2 border-[#1769E0]/50 p-6 sm:p-8 shadow-2xl relative">
              
              {/* Verdict Header */}
              <div className="pb-6 border-b border-[#243B60]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    AI Decision Verdict
                  </span>
                  <span className="text-xs font-mono font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                    {result.confidenceScore}% Confidence
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-2xl sm:text-3xl font-heading font-black tracking-tight ${
                    result.recommendation === 'Definite Repair'
                      ? 'text-teal-400'
                      : result.recommendation === 'Repair with Caution'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}>
                    {result.recommendation}
                  </span>
                </div>

                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  {result.rationale}
                </p>
              </div>

              {/* Metric Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-6">
                
                <div className="bg-[#101B2D] p-3.5 rounded-2xl border border-[#243B60]">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Current Market Value</span>
                  <span className="text-lg font-black text-white font-mono mt-1 block">
                    ${result.currentDepreciatedValue}
                  </span>
                  <span className="text-[10px] text-slate-500">Depreciated valuation</span>
                </div>

                <div className="bg-[#101B2D] p-3.5 rounded-2xl border border-[#243B60]">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Cost / Value Ratio</span>
                  <span className="text-lg font-black font-mono mt-1 block text-teal-400">
                    {result.costToValueRatioPercentage}%
                  </span>
                  <span className="text-[10px] text-slate-500">&lt;50% is strongly favorable</span>
                </div>

                <div className="bg-[#101B2D] p-3.5 rounded-2xl border border-[#243B60] col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Remaining Utility</span>
                  <span className="text-lg font-black font-mono mt-1 block text-white">
                    +{result.remainingLifespanYears} Years
                  </span>
                  <span className="text-[10px] text-slate-500">of expected operation</span>
                </div>

              </div>

              {/* Environmental Savings Callout */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Recycle className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Avoided Environmental Impact</h4>
                    <p className="text-[11px] text-emerald-300">
                      Saves approximately <strong>{result.environmentalSavingsCO2Kg} kg of CO2e</strong> e-waste emissions.
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={() => startDiagnosisWithPreset(category, '', `Estimated repair cost: $${estimatedRepairCost}`)}
                  className="w-full sm:flex-1 py-3 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1769E0]/20 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-teal-300" />
                  <span>Start Repair Diagnosis</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('marketplace');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full sm:flex-1 py-3 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  <span>Find Available Techs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
