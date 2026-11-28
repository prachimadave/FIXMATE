import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  BadgeCheck,
  CalendarCheck,
  Award,
  Phone,
  Mail,
  CheckCircle2
} from 'lucide-react';

export default function TechnicianProfileModal() {
  const {
    isProfileModalOpen,
    setIsProfileModalOpen,
    selectedTechnician,
    openBookingForTechnician
  } = useApp();

  if (!isProfileModalOpen || !selectedTechnician) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={() => setIsProfileModalOpen(false)}
          className="absolute top-6 right-6 p-2 rounded-xl bg-[#101B2D] text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-[#243B60]">
          <div className="relative">
            <img
              src={selectedTechnician.avatar}
              alt={selectedTechnician.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-[#1769E0]"
            />
            {selectedTechnician.verified && (
              <span className="absolute -bottom-1 -right-1 bg-teal-500 text-white p-1 rounded-full border-2 border-[#16243C]">
                <BadgeCheck className="w-4 h-4" />
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white">{selectedTechnician.name}</h2>
              {selectedTechnician.badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30">
                  {selectedTechnician.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-teal-400 font-medium mt-0.5">{selectedTechnician.specialization}</p>

            <div className="flex items-center gap-3 mt-2 text-xs">
              <div className="flex items-center gap-1 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{selectedTechnician.rating}</span>
                <span className="text-slate-400 font-normal">({selectedTechnician.reviewCount} reviews)</span>
              </div>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300">{selectedTechnician.experience} Experience</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300">{selectedTechnician.completedJobs} Jobs</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="py-5 border-b border-[#243B60] text-xs">
          <h4 className="font-bold text-white uppercase tracking-wider mb-2">Professional Background</h4>
          <p className="text-slate-300 leading-relaxed">{selectedTechnician.bio}</p>
        </div>

        {/* Certifications & Badges */}
        <div className="py-5 border-b border-[#243B60] text-xs">
          <h4 className="font-bold text-white uppercase tracking-wider mb-3">Audited Licenses & Certifications</h4>
          <div className="flex flex-wrap gap-2">
            {selectedTechnician.certifications?.map((cert, idx) => (
              <span key={idx} className="px-3 py-1 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                <span>{cert}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Service Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-[#243B60] text-xs text-slate-300">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{selectedTechnician.serviceLocation}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{selectedTechnician.workingHours}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>{selectedTechnician.warrantyPeriod}</span>
            </div>
            <div className="text-teal-400 font-mono font-bold">
              {selectedTechnician.indicativeFee}
            </div>
          </div>
        </div>

        {/* Action Bottom */}
        <div className="pt-6 flex items-center justify-between">
          <span className="text-xs text-slate-400">Escrow Protected Guarantee</span>
          <button
            onClick={() => {
              setIsProfileModalOpen(false);
              openBookingForTechnician(selectedTechnician);
            }}
            className="px-6 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-lg shadow-[#1769E0]/25 flex items-center gap-2"
          >
            <CalendarCheck className="w-4 h-4 text-teal-300" />
            <span>Book Appointment</span>
          </button>
        </div>

      </div>
    </div>
  );
}
