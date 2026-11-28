import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Star,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  BadgeCheck,
  Award,
  CalendarCheck
} from 'lucide-react';

export default function FeaturedTechs() {
  const { technicians, setCurrentView, openBookingForTechnician, openTechnicianProfile } = useApp();

  const featuredList = technicians.slice(0, 3);

  return (
    <section className="py-16 lg:py-24 bg-[#0D1524] border-t border-[#243B60]/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
              <Award className="w-3.5 h-3.5 text-teal-400" />
              <span>Vetted Industry Masters</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
              Featured Repair Specialists
            </h2>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl">
              Every technician passes multi-point background checks, bench skill tests, and maintains a 4.7+ customer satisfaction threshold.
            </p>
          </div>

          <button
            onClick={() => {
              setCurrentView('marketplace');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1769E0] hover:text-white transition-colors"
          >
            <span>Explore All Specialists</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Featured Tech Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredList.map((tech) => (
            <div
              key={tech.id}
              className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/60 transition-all duration-300 hover:shadow-xl hover:shadow-[#1769E0]/10 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                {/* Tech Avatar & Top Badges */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative">
                    <img
                      src={tech.avatar}
                      alt={tech.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#1769E0]/50 shadow-md"
                    />
                    {tech.verified && (
                      <span className="absolute -bottom-1 -right-1 bg-teal-500 text-white p-0.5 rounded-full border-2 border-[#16243C]">
                        <BadgeCheck className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-base font-bold text-white">{tech.name}</h3>
                      {tech.badge && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30">
                          {tech.badge}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-teal-400 font-medium mt-0.5">
                      {tech.specialization}
                    </p>

                    {/* Ratings & Experience */}
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{tech.rating}</span>
                        <span className="text-slate-400 font-normal">({tech.reviewCount})</span>
                      </div>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-300 font-medium">{tech.experience} Exp</span>
                    </div>
                  </div>
                </div>

                {/* Service Location */}
                <div className="flex items-center gap-2 text-xs text-slate-300 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{tech.serviceLocation}</span>
                </div>

                {/* Availability */}
                <div className="flex items-center gap-2 text-xs text-teal-400 mb-4 bg-teal-500/10 px-2.5 py-1.5 rounded-lg border border-teal-500/20">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate font-medium">{tech.availability}</span>
                </div>

                {/* Fee info */}
                <div className="text-xs text-slate-400 bg-[#101B2D] p-2.5 rounded-xl border border-[#243B60]/60 mb-5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Indicative Rate</span>
                  <span className="text-slate-200 font-medium">{tech.indicativeFee}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => openTechnicianProfile(tech)}
                  className="flex-1 py-2.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => openBookingForTechnician(tech)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-md shadow-[#1769E0]/25 transition-colors flex items-center justify-center gap-1.5"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-teal-300" />
                  <span>Book Now</span>
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
