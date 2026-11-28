import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  QrCode,
  Plus,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Smartphone,
  Laptop,
  Wind,
  Disc,
  ArrowRight,
  ExternalLink,
  Award,
  Layers,
  Wrench,
  FileCheck
} from 'lucide-react';

export default function DigitalRepairPassportView() {
  const {
    passports,
    selectedPassport,
    setSelectedPassport,
    setIsNewPassportModalOpen,
    startDiagnosisWithPreset,
    showToast
  } = useApp();

  // Active passport being inspected (defaults to selected or first passport)
  const activePassport = selectedPassport || passports[0];
  const [showQrModal, setShowQrModal] = useState(false);

  const getHealthScoreColor = (score) => {
    if (score >= 90) return 'text-teal-400 border-teal-500/50 bg-teal-500/10';
    if (score >= 75) return 'text-amber-400 border-amber-500/50 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/50 bg-rose-500/10';
  };

  return (
    <div className="py-10 lg:py-16 bg-[#101B2D] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Cryptographic Lifecycle Ledger</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
              Digital Repair Passport
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              An immutable maintenance ledger for your electronics and appliances. Verifies authentic parts, certified labor, and elevates resale valuation.
            </p>
          </div>

          <button
            onClick={() => setIsNewPassportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-md shadow-[#1769E0]/20 transition-all self-start md:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll New Device</span>
          </button>
        </div>

        {/* Device Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {passports.map((p) => {
            const isSelected = activePassport?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPassport(p)}
                className={`px-4 py-3 rounded-2xl border text-left shrink-0 transition-all flex items-center gap-3 ${
                  isSelected
                    ? 'bg-[#16243C] border-[#1769E0] shadow-lg shadow-[#1769E0]/15'
                    : 'bg-[#101B2D] border-[#243B60] text-slate-400 hover:text-white hover:bg-[#121E32]'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                  isSelected ? 'bg-[#1769E0] text-white' : 'bg-[#16243C] text-slate-300'
                }`}>
                  {p.category.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {p.deviceName}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span>Score: <strong className="text-teal-400">{p.healthScore}</strong></span>
                    <span>·</span>
                    <span>{p.records?.length || 0} repairs</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Passport Detail Card */}
        {activePassport && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Passport Identity Header Card */}
            <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#243B60] gap-6">
                
                {/* Left: Device Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#101B2D] border border-[#243B60] text-teal-400">
                      {activePassport.id}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30 font-semibold">
                      {activePassport.category}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded bg-teal-500/10 text-teal-300 border border-teal-500/20 font-medium">
                      {activePassport.status}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-heading font-black text-white">
                    {activePassport.deviceName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                    <span>Serial No: <strong className="font-mono text-slate-200">{activePassport.serialNumber}</strong></span>
                    <span>·</span>
                    <span>Enrolled: <strong className="text-slate-200">{activePassport.purchaseDate}</strong></span>
                    <span>·</span>
                    <span>Lifetime Spent: <strong className="text-slate-200">{activePassport.totalSpent}</strong></span>
                  </div>
                </div>

                {/* Right: Health Score Circle & QR Action */}
                <div className="flex items-center gap-5 self-start md:self-auto">
                  <div className="text-center">
                    <div className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center ${getHealthScoreColor(activePassport.healthScore)}`}>
                      <span className="text-2xl font-black font-mono leading-none">{activePassport.healthScore}</span>
                      <span className="text-[9px] uppercase tracking-wider font-bold mt-1">Health</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowQrModal(true)}
                    className="p-3.5 rounded-2xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 hover:text-white transition-colors flex flex-col items-center gap-1.5"
                    title="View Verification QR Code"
                  >
                    <QrCode className="w-6 h-6 text-teal-400" />
                    <span className="text-[10px] font-bold">QR Pass</span>
                  </button>
                </div>

              </div>

              {/* Maintenance & Repair Timeline */}
              <div className="pt-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-teal-400" />
                  <span>Verified Service History & Warranty Certificates</span>
                </h3>

                {activePassport.records && activePassport.records.length > 0 ? (
                  <div className="space-y-4">
                    {activePassport.records.map((rec, index) => (
                      <div
                        key={index}
                        className="rounded-2xl bg-[#101B2D] border border-[#243B60] p-4 sm:p-5 hover:border-[#1769E0]/50 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#243B60]/50 gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-teal-400" />
                            <h4 className="text-sm font-bold text-white">{rec.type}</h4>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{rec.date}</span>
                            </span>
                            <span className="font-mono text-teal-400 font-bold">{rec.cost}</span>
                          </div>
                        </div>

                        <div className="pt-3 text-xs text-slate-300 space-y-1.5">
                          <p>{rec.notes}</p>
                          <div className="flex flex-wrap items-center justify-between pt-2 text-[11px] text-slate-400">
                            <span>Technician: <strong className="text-slate-200">{rec.technician}</strong></span>
                            <span className="text-teal-400 font-medium">Warranty: {rec.warrantyUntil}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-[#101B2D] border border-[#243B60] text-center text-xs text-slate-400">
                    No repair interventions recorded yet. Device is operating in optimal baseline health.
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* QR Code Resale Modal */}
        {showQrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-sm rounded-3xl bg-[#16243C] border border-[#243B60] p-6 shadow-2xl text-center">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-teal-400 font-mono">PASSPORT VERIFICATION</span>
                <button
                  onClick={() => setShowQrModal(false)}
                  className="text-slate-400 hover:text-white text-xs font-semibold"
                >
                  Close
                </button>
              </div>

              {/* Simulated QR Code Canvas */}
              <div className="w-48 h-48 mx-auto bg-white p-3 rounded-2xl shadow-inner flex items-center justify-center mb-4">
                <div className="w-full h-full border-4 border-black border-dashed flex flex-col items-center justify-center text-black">
                  <QrCode className="w-28 h-28 text-black" />
                  <span className="text-[9px] font-mono font-bold mt-1">{activePassport.id}</span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-white mb-1">{activePassport.deviceName}</h4>
              <p className="text-xs text-slate-400 mb-4">
                Scan this QR code during private resale to inspect authenticated repair records and battery health score ({activePassport.healthScore}/100).
              </p>

              <button
                onClick={() => {
                  showToast('Passport public certificate link copied to clipboard!', 'success');
                  setShowQrModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold transition-colors"
              >
                Copy Verifiable Link
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
