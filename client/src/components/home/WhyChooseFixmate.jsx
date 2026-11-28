import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Cpu,
  BadgeDollarSign,
  Recycle,
  ShieldAlert,
  FileBadge,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function WhyChooseFixmate() {
  const perks = [
    {
      icon: Cpu,
      title: "AI Neural Diagnostics",
      description: "Isolates hardware symptoms in seconds with computer vision and failure-mode data models before opening a single screw.",
      badge: "AI 3.0",
      accent: "text-[#1769E0] bg-[#1769E0]/10 border-[#1769E0]/20"
    },
    {
      icon: BadgeDollarSign,
      title: "Escrow Shield Payment",
      description: "Your funds are held securely in escrow. Technicians are only compensated after you inspect and sign off on the successful repair.",
      badge: "No Risk",
      accent: "text-teal-400 bg-teal-500/10 border-teal-500/20"
    },
    {
      icon: FileBadge,
      title: "Digital Repair Passport",
      description: "Permanent cryptographically-backed maintenance log for every device. Elevate resale value and verify authentic parts replacement.",
      badge: "Digital Record",
      accent: "text-purple-400 bg-purple-500/10 border-purple-500/20"
    },
    {
      icon: ShieldCheck,
      title: "Rigorously Audited Technicians",
      description: "Only the top 10% of applicants qualify. Certified in ACMT, CompTIA, NATE, EPA 608 with continuous customer rating verification.",
      badge: "Certified",
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    {
      icon: Recycle,
      title: "Circular Eco-Economy",
      description: "Keep electronics out of toxic landfills. Every successful repair saves ~120kg of CO2 and preserves precious raw materials.",
      badge: "Zero E-Waste",
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    {
      icon: Clock,
      title: "Written 90-Day Warranty",
      description: "Comprehensive coverage on all replaced parts and labor. If the issue recurs within the warranty window, we fix it at zero cost.",
      badge: "Guaranteed",
      accent: "text-rose-400 bg-rose-500/10 border-rose-500/20"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-[#101B2D] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1769E0]/10 border border-[#1769E0]/30 text-xs font-semibold text-[#1769E0] mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>The FIXMATE Standard</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
            Why Choose FIXMATE
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Traditional repairs are plagued by surprise charges, counterfeit parts, and unqualified handymen. We engineered a smarter way.
          </p>
        </div>

        {/* 6 Perks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {perks.map((perk, index) => {
            const Icon = perk.icon;
            return (
              <div
                key={index}
                className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center group-hover:scale-105 group-hover:border-[#1769E0] transition-all">
                      <Icon className="w-6 h-6 text-[#1769E0] group-hover:text-teal-400 transition-colors" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${perk.accent}`}>
                      {perk.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-teal-300 transition-colors">
                    {perk.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {perk.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#243B60]/40 flex items-center gap-1.5 text-xs text-teal-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Backed by FIXMATE Service SLA</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
