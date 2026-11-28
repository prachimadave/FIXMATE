import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Sparkles,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';

export default function HowItWorks() {
  const { setCurrentView } = useApp();

  const steps = [
    {
      step: "01",
      title: "Describe Your Problem",
      description: "Enter your device model, describe the malfunction, or upload a photo of the cracked screen, error code, or damaged part.",
      icon: FileText,
      badge: "Text or Image"
    },
    {
      step: "02",
      title: "Get AI Diagnosis",
      description: "Our neural hardware engine pinpoints probable root causes, delivers critical safety checks, and calculates realistic indicative cost ranges.",
      icon: Sparkles,
      badge: "Instant Triage"
    },
    {
      step: "03",
      title: "Find a Verified Technician",
      description: "Select from vetted, background-checked technicians specialized in your device brand, with verified ratings, reviews, and proximity.",
      icon: UserCheck,
      badge: "Vetted Specialists"
    },
    {
      step: "04",
      title: "Get Your Device Repaired",
      description: "Doorstep visit or express workbench drop-off. Funds are held in Escrow Shield until you inspect the device and approve the fix.",
      icon: ShieldCheck,
      badge: "90-Day Warranty"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-[#101B2D] relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-[#1769E0]/5 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Frictionless 4-Step Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
            How FIXMATE Works
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            From first symptom to final verified fix with complete transparency, safety, and price protection.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="relative rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group flex flex-col justify-between"
              >
                {/* Step indicator & badge */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-2xl font-black text-[#1769E0]/70 group-hover:text-teal-400 transition-colors">
                      {item.step}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#101B2D] border border-[#243B60] text-slate-300">
                      {item.badge}
                    </span>
                  </div>

                  <div className="w-12 h-12 rounded-xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center mb-4 group-hover:scale-105 group-hover:border-[#1769E0] transition-all">
                    <Icon className="w-6 h-6 text-[#1769E0] group-hover:text-teal-400 transition-colors" />
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-teal-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Progress dot indicator */}
                <div className="pt-6 mt-6 border-t border-[#243B60]/40 flex items-center gap-1.5">
                  {[0, 1, 2, 3].map((dotIdx) => (
                    <span
                      key={dotIdx}
                      className={`h-1.5 rounded-full transition-all ${
                        dotIdx <= index
                          ? 'w-6 bg-gradient-to-r from-[#1769E0] to-[#20BFA9]'
                          : 'w-2 bg-[#243B60]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA trigger */}
        <div className="mt-12 text-center">
          <button
            onClick={() => {
              setCurrentView('diagnosis');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-sm font-semibold shadow-lg shadow-[#1769E0]/25 transition-all"
          >
            <span>Start Free Diagnosis in 30 Seconds</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
