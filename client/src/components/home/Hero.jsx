import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Search,
  Wrench,
  Users,
  ShieldCheck,
  Zap,
  ArrowRight,
  Cpu,
  CheckCircle,
  AlertTriangle,
  Smartphone,
  Laptop,
  Wind,
  Activity,
  Layers,
  Crosshair
} from 'lucide-react';

export default function Hero() {
  const { setCurrentView, startDiagnosisWithPreset } = useApp();
  const [quickQuery, setQuickQuery] = useState('');
  const [selectedQuickCat, setSelectedQuickCat] = useState('mobile-tablet');

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    startDiagnosisWithPreset(selectedQuickCat, '', quickQuery);
  };

  const quickSymptoms = [
    { label: "Screen broken / black", cat: "mobile-tablet" },
    { label: "Laptop won't turn on", cat: "laptop-computer" },
    { label: "AC blowing warm air", cat: "ac" },
    { label: "Microwave not heating", cat: "microwave-oven" },
    { label: "RO water purifier leaking", cat: "water-purifier" },
    { label: "Geyser trips power / cold water", cat: "geyser" },
    { label: "Mixer motor humming / jammed", cat: "mixer-grinder" },
    { label: "Fridge not cooling", cat: "refrigerator" },
    { label: "Washer won't drain", cat: "washing-machine" },
    { label: "TV sound but no picture", cat: "tv-smart-tv" }
  ];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24">
      {/* Background ambient lighting glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#1769E0]/20 via-[#20BFA9]/10 to-transparent blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute -top-24 right-0 w-96 h-96 bg-[#1769E0]/15 blur-[100px] pointer-events-none rounded-full" />

      {/* Subtle tech grid background pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #1769E0 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headings & Search Box */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Startup Tag Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16243C] border border-[#243B60] text-xs font-medium text-slate-200 shadow-sm flex-wrap justify-center lg:justify-start">
              <span className="flex h-2 w-2 rounded-full bg-teal-400 animate-ping" />
              <span className="text-[#20BFA9] font-semibold">FIXMATE AI 3.0</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300">Neural Hardware Triage</span>
              <span className="text-slate-500">|</span>
              <span className="text-amber-300 font-bold bg-amber-500/15 border border-amber-500/30 px-2 py-0.2 rounded text-[10px] uppercase font-mono">
                Interactive Demo
              </span>
            </div>

            {/* Main Hero Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-white leading-[1.12]">
              Something Broken? <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
                Let’s Fix It.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl font-normal leading-relaxed mx-auto lg:mx-0">
              Smart AI diagnosis and trusted repair experts, all in one place.
            </p>

            {/* Prominent AI Repair Assistant Search Box */}
            <div className="p-2 sm:p-2.5 rounded-2xl bg-[#16243C]/90 border border-[#243B60] shadow-2xl backdrop-blur-md max-w-2xl mx-auto lg:mx-0">
              <form onSubmit={handleQuickSubmit} className="space-y-3">
                {/* Category selector row */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                  {[
                    { id: 'mobile-tablet', label: 'Mobile & Tablet' },
                    { id: 'laptop-computer', label: 'Laptop & PC' },
                    { id: 'tv-smart-tv', label: 'TV & Smart TV' },
                    { id: 'refrigerator', label: 'Refrigerator' },
                    { id: 'washing-machine', label: 'Washer' },
                    { id: 'ac', label: 'AC' },
                    { id: 'microwave-oven', label: 'Microwave' },
                    { id: 'water-purifier', label: 'Water Purifier' },
                    { id: 'geyser', label: 'Geyser' },
                    { id: 'mixer-grinder', label: 'Mixer & Grinder' },
                    { id: 'other-appliances', label: 'Other Appliances' }
                  ].map((cat) => (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => setSelectedQuickCat(cat.id)}
                      className={`px-3 py-1 rounded-lg font-medium transition-all shrink-0 ${
                        selectedQuickCat === cat.id
                          ? 'bg-[#1769E0] text-white shadow-sm'
                          : 'bg-[#101B2D] text-slate-300 hover:text-white hover:bg-[#1D2F4E]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Search input + Analyze Button */}
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative w-full flex-1">
                    <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={quickQuery}
                      onChange={(e) => setQuickQuery(e.target.value)}
                      placeholder="Describe your device symptom (e.g., iPhone screen flickering after drop)..."
                      className="w-full pl-11 pr-4 py-3 bg-[#101B2D] border border-[#243B60] rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#1769E0] focus:ring-1 focus:ring-[#1769E0] transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1769E0]/30 shrink-0 transition-all group"
                  >
                    <Sparkles className="w-4 h-4 text-teal-300 group-hover:scale-110 transition-transform" />
                    <span>AI Triage</span>
                  </button>
                </div>
              </form>

              {/* Quick Symptom Chips */}
              <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-slate-400 font-medium">Popular:</span>
                {quickSymptoms.slice(0, 4).map((sym, idx) => (
                  <button
                    key={idx}
                    onClick={() => startDiagnosisWithPreset(sym.cat, '', sym.label)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-[#101B2D]/80 border border-[#243B60]/60 text-slate-300 hover:text-teal-300 hover:border-teal-400/40 transition-colors"
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => {
                  setCurrentView('diagnosis');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-xl shadow-[#1769E0]/30 transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-teal-300" />
                <span>Diagnose My Problem</span>
              </button>

              <button
                onClick={() => {
                  setCurrentView('marketplace');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] hover:border-[#1769E0]/60 text-white font-semibold text-base flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5"
              >
                <Users className="w-5 h-5 text-[#20BFA9]" />
                <span>Find a Technician</span>
              </button>
            </div>

            {/* Micro proof badges */}
            <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Indicative Cost Bands</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1769E0] shrink-0" />
                <span>Escrow Shield Protection</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Instant Root-Cause Triage</span>
              </div>
            </div>
          </div>

          {/* Right Column: Animated Technology-Inspired Hero Illustration */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Tech HUD Frame Container */}
            <div className="relative w-full max-w-md aspect-square rounded-3xl p-1 bg-gradient-to-b from-[#1769E0]/50 via-[#20BFA9]/30 to-[#101B2D]/90 shadow-2xl">
              <div className="w-full h-full bg-[#0E1726] rounded-[22px] overflow-hidden relative flex flex-col p-5 border border-[#243B60]/80">
                
                {/* HUD Top Bar */}
                <div className="flex items-center justify-between border-b border-[#243B60]/60 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                    <span className="font-mono text-[11px] text-slate-400 ml-1">AI_DIAGNOSTIC_HUD_V3</span>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded border border-teal-400/30">
                    <Activity className="w-3 h-3 animate-pulse" />
                    <span>SYSTEM ONLINE</span>
                  </div>
                </div>

                {/* Animated Scanner Area */}
                <div className="relative flex-1 my-3 rounded-xl bg-[#09101C] border border-[#243B60]/50 overflow-hidden flex items-center justify-center p-4">
                  {/* Grid Lines */}
                  <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: 'linear-gradient(to right, #1769E0 1px, transparent 1px), linear-gradient(to bottom, #1769E0 1px, transparent 1px)',
                      backgroundSize: '24px 24px'
                    }}
                  />

                  {/* Laser Scan Line Animation */}
                  <div 
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#20BFA9] to-transparent shadow-[0_0_15px_#20BFA9] pointer-events-none z-20"
                    style={{
                      animation: 'scanLaser 3.5s ease-in-out infinite'
                    }}
                  />
                  <style>{`
                    @keyframes scanLaser {
                      0% { top: 5%; opacity: 0.8; }
                      50% { top: 92%; opacity: 1; }
                      100% { top: 5%; opacity: 0.8; }
                    }
                  `}</style>

                  {/* Device Circuit Wireframe Rendering */}
                  <div className="relative z-10 w-44 h-56 rounded-2xl border-2 border-[#1769E0]/60 bg-[#101B2D]/80 flex flex-col items-center justify-between p-3 shadow-inner">
                    <div className="w-10 h-1 bg-slate-600 rounded-full" />
                    
                    {/* Simulated Motherboard / Sensor Layers */}
                    <div className="w-full flex-1 my-2 rounded-lg border border-[#243B60] bg-[#09101C]/90 p-2 flex flex-col justify-around">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>CPU_CHIP</span>
                        <span className="text-teal-400">42°C</span>
                      </div>
                      <div className="w-full h-8 rounded bg-[#1769E0]/15 border border-[#1769E0]/40 flex items-center justify-center text-[10px] font-mono text-[#1769E0]">
                        <Cpu className="w-4 h-4 mr-1 text-[#20BFA9]" />
                        <span>A16 Bionic [OK]</span>
                      </div>
                      
                      {/* Fault Target Area with Pulse Box */}
                      <div className="w-full h-10 rounded border border-rose-500/80 bg-rose-500/15 flex items-center justify-between px-2 text-[10px] font-mono text-rose-300 relative">
                        <span className="flex items-center gap-1 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                          <span>OLED Ribbon Pin 4</span>
                        </span>
                        <span className="bg-rose-500/30 px-1 rounded text-[9px] text-white">FAULT</span>
                        <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>BATT_HEALTH</span>
                        <span className="text-teal-400">89%</span>
                      </div>
                    </div>

                    <div className="w-6 h-6 rounded-full border border-slate-600" />
                  </div>

                  {/* Floating Telemetry Badge 1: Top Left */}
                  <div className="absolute top-3 left-3 z-20 px-2.5 py-1.5 rounded-lg bg-[#16243C]/95 border border-[#243B60] shadow-lg backdrop-blur-sm">
                    <div className="text-[10px] font-mono text-slate-400">FAULT CONFIDENCE</div>
                    <div className="text-xs font-bold text-teal-400 flex items-center gap-1">
                      <span>96.4% Match</span>
                    </div>
                  </div>

                  {/* Floating Telemetry Badge 2: Bottom Right */}
                  <div className="absolute bottom-3 right-3 z-20 px-2.5 py-1.5 rounded-lg bg-[#16243C]/95 border border-[#243B60] shadow-lg backdrop-blur-sm">
                    <div className="text-[10px] font-mono text-slate-400">ESTIMATED FIX</div>
                    <div className="text-xs font-bold text-white font-mono">$95 - $145</div>
                  </div>
                </div>

                {/* HUD Bottom Status Banner */}
                <div className="rounded-xl bg-[#16243C] border border-[#243B60] p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                    <span className="text-slate-300 font-medium text-[11px]">
                      Nearest Verified Tech: Marcus Vance (1.2 mi)
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentView('diagnosis');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[11px] font-semibold text-[#1769E0] hover:text-white flex items-center gap-0.5"
                  >
                    <span>View Triage</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

              </div>
            </div>

            {/* Platform metric badge under HUD */}
            <div className="absolute -bottom-6 -left-4 hidden sm:flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#101B2D]/95 border border-[#243B60] shadow-xl backdrop-blur-md">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">14,200+ Repairs Completed</div>
                <div className="text-[10px] text-slate-400">98.6% Customer Satisfaction</div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
