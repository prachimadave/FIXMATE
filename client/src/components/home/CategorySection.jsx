import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Smartphone,
  Laptop,
  Tv,
  Refrigerator,
  Disc,
  Wind,
  Microwave,
  Droplets,
  Flame,
  Blender,
  Home,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  Wrench
} from 'lucide-react';

export default function CategorySection() {
  const { categories, startDiagnosisWithPreset, setCurrentView } = useApp();
  const [activeFilter, setActiveFilter] = useState('all');

  const iconComponents = {
    Smartphone,
    Laptop,
    Tv,
    Refrigerator,
    Disc,
    Wind,
    Microwave,
    Droplets,
    Flame,
    Blender,
    Home,
    Wrench,
    Sparkles
  };

  // Optional category grouping for ultra-clean browsing
  const filterGroups = [
    { id: 'all', label: 'All 11 Categories' },
    { id: 'gadgets', label: 'Devices & TV', keys: ['mobile-tablet', 'laptop-computer', 'tv-smart-tv'] },
    { id: 'cooling-laundry', label: 'Cooling & Laundry', keys: ['refrigerator', 'washing-machine', 'ac'] },
    { id: 'kitchen-water', label: 'Kitchen & Water', keys: ['microwave-oven', 'water-purifier', 'geyser', 'mixer-grinder'] },
    { id: 'others', label: 'Other Appliances', keys: ['other-appliances'] }
  ];

  const filteredCategories = categories.filter((cat) => {
    if (activeFilter === 'all') return true;
    const group = filterGroups.find((g) => g.id === activeFilter);
    return group?.keys?.includes(cat.id);
  });

  return (
    <section className="py-16 lg:py-24 bg-[#0D1524] border-y border-[#243B60]/60 relative">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[350px] bg-[#1769E0]/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[300px] bg-[#20BFA9]/5 blur-[100px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1769E0]/15 border border-[#1769E0]/30 text-xs font-semibold text-[#1769E0] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Full Electronics & Appliance Spectrum</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
              Electronics Repair Categories
            </h2>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              From personal electronics and home entertainment to smart kitchen gear and climate systems—our AI isolates failure points and pairs you with verified technicians.
            </p>
          </div>

          <button
            onClick={() => {
              setCurrentView('marketplace');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-400 hover:text-teal-300 transition-colors self-start md:self-auto"
          >
            <span>Explore Verified Technicians</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 scrollbar-none text-xs">
          {filterGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => setActiveFilter(group.id)}
              className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all shrink-0 ${
                activeFilter === group.id
                  ? 'bg-[#1769E0] text-white shadow-md shadow-[#1769E0]/20'
                  : 'bg-[#16243C] text-slate-300 hover:text-white hover:bg-[#1D2F4E] border border-[#243B60]'
              }`}
            >
              {group.label}
            </button>
          ))}
        </div>

        {/* 11 Attractive Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCategories.map((cat) => {
            const Icon = iconComponents[cat.icon] || Wrench;
            return (
              <div
                key={cat.id}
                className="group relative rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/70 transition-all duration-300 hover:shadow-2xl hover:shadow-[#1769E0]/15 hover:-translate-y-1.5 flex flex-col justify-between"
              >
                {/* Top Row: Icon & Turnaround Badge */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center group-hover:scale-105 group-hover:border-[#1769E0] transition-all">
                      <Icon className="w-6 h-6 text-[#1769E0] group-hover:text-teal-400 transition-colors" />
                    </div>
                    <span className="text-[11px] font-semibold text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{cat.turnaround}</span>
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-[#20BFA9] transition-colors leading-snug">
                    {cat.name}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>

                  {/* Common issues pill tags */}
                  {cat.commonIssues && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cat.commonIssues.slice(0, 3).map((issue, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => startDiagnosisWithPreset(cat.id, '', issue)}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-[#101B2D] text-slate-300 border border-[#243B60]/60 hover:text-teal-300 hover:border-teal-400/40 transition-colors text-left"
                          title="Click to diagnose this issue"
                        >
                          {issue}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Row: Cost and CTA button */}
                <div className="pt-6 mt-6 border-t border-[#243B60]/60 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">
                      Typical Cost
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white font-mono">
                      {cat.avgCost}
                    </span>
                  </div>

                  <button
                    onClick={() => startDiagnosisWithPreset(cat.id)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1769E0]/15 hover:bg-[#1769E0] text-[#1769E0] hover:text-white border border-[#1769E0]/30 hover:border-transparent text-xs font-semibold transition-all duration-200"
                  >
                    <span>Diagnose</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-[#16243C]/80 border border-[#243B60] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Need a custom diagnostic or unlisted appliance?</h4>
              <p className="text-xs text-slate-400">Our neural diagnostic engine handles all consumer electronics and household equipment.</p>
            </div>
          </div>

          <button
            onClick={() => startDiagnosisWithPreset('other-appliances')}
            className="px-5 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-md shadow-[#1769E0]/25 transition-all shrink-0"
          >
            Diagnose Other Appliance
          </button>
        </div>

      </div>
    </section>
  );
}
