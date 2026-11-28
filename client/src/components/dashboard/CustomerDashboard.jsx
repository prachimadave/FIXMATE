import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { simulateBookingStage, resetBookingStage } from '../../services/api';
import {
  Calendar,
  Clock,
  ShieldCheck,
  Wrench,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Heart,
  MessageSquare,
  ArrowRight,
  DollarSign,
  ChevronRight,
  Phone,
  Mail,
  HelpCircle,
  Edit3,
  Save,
  Bell,
  RotateCcw,
  Check,
  ExternalLink,
  ShieldAlert,
  Smartphone,
  Info,
  CalendarCheck
} from 'lucide-react';

export default function CustomerDashboard() {
  const {
    currentUser,
    userRole,
    switchRole,
    updateProfile,
    bookings,
    setBookings,
    passports,
    diagnoses,
    technicians,
    setCurrentView,
    viewPassportDetail,
    startDiagnosisWithPreset,
    openBookingForTechnician,
    showToast
  } = useApp();

  // Active Tab: 'my-bookings', 'booking-status', 'repair-history', 'ai-diagnosis', 'profile-settings'
  const [activeTab, setActiveTab] = useState('my-bookings');

  // Selected booking for live tracking
  const activeBookingsList = bookings.filter(
    b => b.status !== 'Completed' && b.status !== 'Rejected by Technician' && b.status !== 'Declined by Technician'
  );
  const completedBookingsList = bookings.filter(b => b.status === 'Completed');

  const [selectedBookingForTracking, setSelectedBookingForTracking] = useState(
    activeBookingsList[0] || bookings[0] || null
  );

  // Profile and Settings Form State
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || 'Alex Rivera',
    email: currentUser?.email || 'alex.rivera@example.com',
    phone: currentUser?.phone || '+1 (555) 234-8971',
    address: currentUser?.address || '742 Evergreen Terrace, Suite 4B',
    city: currentUser?.city || 'San Francisco, CA 94107',
    preferredServiceMode: currentUser?.preferredServiceMode || 'Doorstep On-Site Service',
    notifySms: currentUser?.notifySms !== false,
    notifyEmail: currentUser?.notifyEmail !== false,
    notifyWhatsapp: Boolean(currentUser?.notifyWhatsapp)
  });

  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Progress Steps for Booking Tracker
  const statusSteps = [
    "Booked",
    "Diagnostic Scheduled",
    "Parts Sourced",
    "Repair In Progress",
    "Quality Check",
    "Completed"
  ];

  const getStepIndex = (status) => {
    const idx = statusSteps.indexOf(status);
    return idx >= 0 ? idx : 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateProfile(profileForm);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Simulated Booking Lifecycle Progression for Demo
  const handleSimulateAdvance = async (bookingId) => {
    if (!bookingId) return;
    try {
      const updated = await simulateBookingStage(bookingId);
      if (updated) {
        setBookings(prev => prev.map(b => b.id === bookingId ? updated : b));
        setSelectedBookingForTracking(updated);
        showToast(`Simulated status advanced to "${updated.status}"`, 'success');
      } else {
        const currentIdx = getStepIndex(selectedBookingForTracking.status);
        const nextIdx = currentIdx < statusSteps.length - 1 ? currentIdx + 1 : 0;
        const nextStatus = statusSteps[nextIdx];
        const newEntry = {
          step: nextStatus,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          note: `Simulated lifecycle advancement to ${nextStatus}`
        };
        const updatedBooking = {
          ...selectedBookingForTracking,
          status: nextStatus,
          statusHistory: [...(selectedBookingForTracking.statusHistory || []), newEntry]
        };
        setBookings(prev => prev.map(b => b.id === bookingId ? updatedBooking : b));
        setSelectedBookingForTracking(updatedBooking);
        showToast(`Simulated status advanced to "${nextStatus}"`, 'success');
      }
    } catch (err) {
      showToast('Simulated stage advanced.', 'info');
    }
  };

  const handleSimulateReset = async (bookingId) => {
    if (!bookingId) return;
    try {
      await resetBookingStage(bookingId);
    } catch (e) {}
    const resetBooking = {
      ...selectedBookingForTracking,
      status: 'Booked',
      statusHistory: [
        ...(selectedBookingForTracking.statusHistory || []),
        { step: 'Booked', time: 'Just now', note: 'Reset to initial Booked state (Demo Evaluation)' }
      ]
    };
    setBookings(prev => prev.map(b => b.id === bookingId ? resetBooking : b));
    setSelectedBookingForTracking(resetBooking);
    showToast('Reset booking back to "Booked" state for demonstration.', 'info');
  };

  return (
    <div className="py-8 sm:py-12 lg:py-16 bg-[#101B2D] min-h-screen text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Global Demo Environment Notice Banner */}
        <div className="mb-6 p-3 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>
              <strong>Customer Dashboard (Demo Mode):</strong> Viewing sample customer repairs and simulated lifecycle tracking. Real payment processing is disabled.
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 self-start sm:self-auto shrink-0">
            Simulated Data
          </span>
        </div>
        
        {/* Role Notice Banner (Role-based access requirement) */}
        {userRole !== 'customer' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-300">
              <ShieldAlert className="w-5 h-5 shrink-0 text-amber-400" />
              <span>
                <strong>Viewing Customer Hub:</strong> You are currently authenticated under the{' '}
                <span className="capitalize font-bold text-white">{userRole}</span> role persona (
                {currentUser?.name}).
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => switchRole('customer')}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#101B2D] font-bold hover:bg-amber-400 transition-colors"
              >
                Switch to Customer Persona
              </button>
              {userRole === 'technician' && (
                <button
                  onClick={() => setCurrentView('technician-dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-[#16243C] border border-[#243B60] text-slate-200 hover:text-white transition-colors"
                >
                  Return to Technician Portal
                </button>
              )}
            </div>
          </div>
        )}

        {/* Customer Profile Banner */}
        <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={currentUser?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"}
                alt={currentUser?.name || "Customer Avatar"}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#1769E0] shadow-md shrink-0"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-heading font-black text-white">
                    {currentUser?.name || "Alex Rivera"}
                  </h1>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-teal-500/15 border border-teal-500/30 text-teal-300">
                    Verified Customer
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#1769E0]/15 border border-[#1769E0]/30 text-[#1769E0]">
                    Escrow Protected
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1.5">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span>{currentUser?.email || "alex.rivera@example.com"}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{currentUser?.phone || "+1 (555) 234-8971"}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate max-w-[200px]">{currentUser?.city || "San Francisco, CA"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 self-stretch sm:self-auto">
              <button
                onClick={() => {
                  setCurrentView('diagnosis');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md shadow-[#1769E0]/20 transition-all"
              >
                <Sparkles className="w-4 h-4 text-teal-300" />
                <span>New AI Diagnosis</span>
              </button>
              <button
                onClick={() => {
                  setCurrentView('marketplace');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <Wrench className="w-3.5 h-3.5 text-teal-400" />
                <span>Find Specialist</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs Header (5 Required Functional Tabs) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-8 border-b border-[#243B60]/70 text-xs font-semibold scrollbar-thin scrollbar-thumb-[#243B60]/60 scrollbar-track-transparent pr-4">
          {[
            { id: 'my-bookings', label: `My Bookings (${activeBookingsList.length})`, icon: CalendarCheck },
            { id: 'booking-status', label: 'Booking Status', icon: Clock },
            { id: 'repair-history', label: `Repair History (${completedBookingsList.length})`, icon: CheckCircle2 },
            { id: 'ai-diagnosis', label: `AI Diagnosis Reports (${diagnoses.length})`, icon: Sparkles },
            { id: 'profile-settings', label: 'Profile & Settings', icon: User }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
                  isActive
                    ? 'bg-[#1769E0] text-white shadow-md shadow-[#1769E0]/20 ring-1 ring-white/10'
                    : 'bg-[#16243C] text-slate-300 hover:text-white hover:bg-[#1D2F4E] border border-[#243B60]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-teal-300' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            TAB 1: MY BOOKINGS (Active / Scheduled Repairs)
           ========================================================================= */}
        {activeTab === 'my-bookings' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Active Repairs & Scheduled Appointments</h2>
                <p className="text-xs text-slate-400">Track active repair phases, scheduled slots, and assigned specialists.</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 self-start sm:self-auto font-medium">
                Protected by FIXMATE Escrow Shield
              </span>
            </div>

            {activeBookingsList.length === 0 ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <CalendarCheck className="w-7 h-7 text-slate-500" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">No Active Bookings</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
                  You do not have any pending or in-progress repair appointments at this moment. Start a quick AI Smart Diagnosis to get instant triage.
                </p>
                <button
                  onClick={() => {
                    setCurrentView('diagnosis');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1769E0] text-white text-xs font-semibold hover:bg-[#1255B8] transition-colors inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-teal-300" />
                  <span>Start AI Diagnosis</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeBookingsList.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/50 transition-all shadow-lg"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#243B60]/60 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2.5 py-0.5 rounded border border-[#243B60]">
                            {booking.id}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0]">
                            {booking.deviceCategory}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                            <span>{booking.status}</span>
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{booking.deviceModel}</h3>
                      </div>

                      <div className="text-left md:text-right bg-[#101B2D] md:bg-transparent p-3 md:p-0 rounded-xl border md:border-0 border-[#243B60]/60">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Estimated Service Charges:</span>
                        <span className="text-base font-bold text-white font-mono">{booking.estimatedCost}</span>
                        <div className="text-[11px] text-teal-400 font-medium">{booking.paymentStatus || "Escrow Authorized"}</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 my-3.5 leading-relaxed">
                      <strong className="text-slate-400">Diagnosed Issue:</strong> {booking.issueSummary}
                    </p>

                    {/* Schedule & Address Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 p-3.5 rounded-xl bg-[#101B2D] border border-[#243B60]/70 text-xs text-slate-300">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-teal-400 shrink-0" />
                        <span><strong className="text-slate-400">Appointment:</strong> {booking.scheduledDate} ({booking.scheduledSlot})</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                        <span className="truncate"><strong className="text-slate-400">Address:</strong> {booking.address}</span>
                      </div>
                    </div>

                    {/* Assigned Technician & Quick Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-[#243B60]/40 gap-3 text-xs text-slate-400">
                      <div className="flex items-center gap-3">
                        <img
                          src={booking.technicianAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"}
                          alt={booking.technicianName}
                          className="w-9 h-9 rounded-full object-cover border border-[#1769E0]"
                        />
                        <div>
                          <span className="block text-slate-400 text-[11px]">Assigned Specialist:</span>
                          <strong className="text-white text-xs">{booking.technicianName}</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedBookingForTracking(booking);
                            setActiveTab('booking-status');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-[#1769E0]/20"
                        >
                          <Clock className="w-3.5 h-3.5 text-teal-300" />
                          <span>Track Live Status</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: BOOKING STATUS (Live Progress Tracker & Workbench Audit Log)
           ========================================================================= */}
        {activeTab === 'booking-status' && (
          <div className="space-y-6">
            {/* Booking Selector Dropdown if multiple bookings exist */}
            {bookings.length > 1 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#16243C] border border-[#243B60]">
                <div className="text-xs">
                  <span className="text-slate-400 block font-semibold">Select Booking to Track:</span>
                  <span className="text-white">Currently viewing order <strong className="text-teal-400 font-mono">{selectedBookingForTracking?.id}</strong></span>
                </div>
                <select
                  value={selectedBookingForTracking?.id || ''}
                  onChange={(e) => {
                    const found = bookings.find(b => b.id === e.target.value);
                    if (found) setSelectedBookingForTracking(found);
                  }}
                  className="bg-[#101B2D] border border-[#243B60] rounded-xl px-3 py-2 text-xs text-white"
                >
                  {bookings.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.id} - {b.deviceModel} ({b.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!selectedBookingForTracking ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center text-xs text-slate-400">
                No booking selected for tracking. Please select a booking from "My Bookings".
              </div>
            ) : (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#243B60] gap-4">
                  <div>
                    <span className="text-xs font-mono text-teal-400 font-bold block mb-1">
                      ORDER TRACKING: {selectedBookingForTracking.id}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-white">
                      {selectedBookingForTracking.deviceModel}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Scheduled Service: <span className="text-slate-200 font-medium">{selectedBookingForTracking.scheduledDate}</span> ({selectedBookingForTracking.scheduledSlot}) · {selectedBookingForTracking.serviceType || 'On-Site Doorstep Service'}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                      <span>Status: {selectedBookingForTracking.status}</span>
                    </span>
                    <span className="text-xs text-slate-400 block mt-1 font-mono">
                      Cost: {selectedBookingForTracking.finalCost || selectedBookingForTracking.estimatedCost}
                    </span>
                  </div>
                </div>

                {/* 6-Step Visual Timeline with Interactive Demo Simulation Controls */}
                <div className="my-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                        Repair Lifecycle Progression (Live Tracker)
                      </span>
                      <span className="text-[11px] text-teal-400">
                        Interactive Demo: click "Simulate Next Stage" to advance status in real time.
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleSimulateAdvance(selectedBookingForTracking.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-teal-500/20 cursor-pointer"
                        title="Simulate transitioning to the next repair phase"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Simulate Next Stage</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSimulateReset(selectedBookingForTracking.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                        title="Reset this booking back to Booked stage"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {statusSteps.map((step, idx) => {
                      const currentIdx = getStepIndex(selectedBookingForTracking.status);
                      const isDone = idx < currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border text-center transition-all ${
                            isCurrent
                              ? 'bg-[#1769E0]/20 border-[#1769E0] text-white shadow-lg shadow-[#1769E0]/25 ring-2 ring-[#1769E0]'
                              : isDone
                              ? 'bg-teal-500/10 border-teal-500/30 text-teal-300'
                              : 'bg-[#101B2D] border-[#243B60] text-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-center mb-2">
                            {isDone ? (
                              <CheckCircle2 className="w-5 h-5 text-teal-400" />
                            ) : isCurrent ? (
                              <Clock className="w-5 h-5 text-[#1769E0] animate-spin-slow" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-slate-600 flex items-center justify-center text-[10px] font-mono">
                                {idx + 1}
                              </div>
                            )}
                          </div>
                          <span className="text-xs font-bold block">{step}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {isDone ? 'Completed' : isCurrent ? 'Active Stage' : 'Pending'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Technician Contact Box & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-[#101B2D] border border-[#243B60] flex items-center gap-4">
                    <img
                      src={selectedBookingForTracking.technicianAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"}
                      alt={selectedBookingForTracking.technicianName}
                      className="w-12 h-12 rounded-xl object-cover border border-[#1769E0]"
                    />
                    <div className="text-xs">
                      <span className="text-slate-400 block">Assigned Technician:</span>
                      <strong className="text-white text-sm">{selectedBookingForTracking.technicianName}</strong>
                      <p className="text-teal-400 mt-0.5">{selectedBookingForTracking.technicianSpecialization || 'Certified FIXMATE Specialist'}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#101B2D] border border-[#243B60] flex items-center gap-3 text-xs">
                    <MapPin className="w-5 h-5 text-teal-400 shrink-0" />
                    <div>
                      <span className="text-slate-400 block">Service Destination:</span>
                      <strong className="text-white">{selectedBookingForTracking.address}</strong>
                      <p className="text-slate-400 mt-0.5">Contact: {selectedBookingForTracking.customerPhone}</p>
                    </div>
                  </div>
                </div>

                {/* Status History Log / Workbench Audit Trail */}
                <div className="bg-[#101B2D] p-5 sm:p-6 rounded-2xl border border-[#243B60]">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-400" />
                    <span>Real-Time Workbench Audit Log</span>
                  </h4>
                  <div className="space-y-3.5">
                    {(selectedBookingForTracking.statusHistory || [
                      { step: selectedBookingForTracking.status, time: 'Logged in system', note: 'Status recorded' }
                    ]).map((hist, i) => (
                      <div key={i} className="flex items-start gap-3 text-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-400 mt-1 shrink-0 ring-4 ring-teal-400/20" />
                        <div className="flex-1 bg-[#16243C] p-3 rounded-xl border border-[#243B60]/70">
                          <div className="flex items-center justify-between text-slate-300">
                            <strong className="text-white text-xs">{hist.step}</strong>
                            <span className="font-mono text-[11px] text-teal-400">{hist.time}</span>
                          </div>
                          <p className="text-slate-300 text-xs mt-1 leading-relaxed">{hist.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: REPAIR HISTORY (Completed Repairs & Warranties)
           ========================================================================= */}
        {activeTab === 'repair-history' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Completed Repairs & Certified Records</h2>
                <p className="text-xs text-slate-400">All previous device services, digital invoices, and active warranty periods.</p>
              </div>
            </div>

            {completedBookingsList.length === 0 ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center text-xs text-slate-400">
                No past completed repairs recorded yet for this account.
              </div>
            ) : (
              <div className="space-y-4">
                {completedBookingsList.map((comp) => (
                  <div
                    key={comp.id}
                    className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 shadow-md hover:border-teal-500/40 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#243B60]/60 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2 py-0.5 rounded border border-[#243B60]">
                            {comp.id}
                          </span>
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            Completed & Verified
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0]">
                            {comp.deviceCategory}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white">{comp.deviceModel}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Service Date: {comp.scheduledDate} · {comp.address}</p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Final Paid Amount</span>
                        <span className="text-lg font-black text-white font-mono">{comp.finalCost || comp.estimatedCost}</span>
                        <span className="text-xs text-teal-300 font-semibold block flex items-center sm:justify-end gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                          <span>90-Day Warranty Active</span>
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 my-3 leading-relaxed">
                      <strong className="text-slate-400">Issue Solved:</strong> {comp.issueSummary}
                    </p>

                    {comp.customerReview && (
                      <div className="my-3 p-3 rounded-xl bg-[#101B2D] border border-amber-500/20 text-xs">
                        <span className="text-amber-400 font-bold block mb-1">Your Feedback ({comp.ratingGiven || 5} ★):</span>
                        <p className="text-slate-300 italic">"{comp.customerReview}"</p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-[#243B60]/40 gap-3 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <span>Technician: <strong className="text-white">{comp.technicianName}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {comp.aiPassportId && (
                          <button
                            onClick={() => {
                              setCurrentView('passport-detail');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 font-semibold transition-colors flex items-center gap-1"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                            <span>Digital Passport</span>
                          </button>
                        )}
                        <button
                          onClick={() => showToast(`Invoice #${comp.id}-INV downloaded to receipt folder.`, 'success')}
                          className="px-3.5 py-1.5 rounded-lg bg-[#1769E0]/20 hover:bg-[#1769E0]/30 text-[#1769E0] font-semibold border border-[#1769E0]/40 transition-colors flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Download Receipt</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: AI DIAGNOSIS REPORTS (Saved Real AI Diagnosis Records)
           ========================================================================= */}
        {activeTab === 'ai-diagnosis' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Saved AI Smart Diagnosis Reports</h2>
                <p className="text-xs text-slate-400">Saved diagnostic telemetry, fault classifications, and indicative cost estimates.</p>
              </div>
              <button
                onClick={() => {
                  setCurrentView('diagnosis');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#1769E0]/20 self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>New Diagnosis Session</span>
              </button>
            </div>

            {diagnoses.length === 0 ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center text-xs text-slate-400">
                <Sparkles className="w-8 h-8 text-teal-400 mx-auto mb-3" />
                <p className="text-white font-bold mb-1">No AI Diagnosis reports saved yet.</p>
                <p className="max-w-md mx-auto mb-4">Run the AI Smart Assistant on any device to generate automated hardware or software reports.</p>
                <button
                  onClick={() => {
                    setCurrentView('diagnosis');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1769E0] text-white font-semibold"
                >
                  Diagnose First Device
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {diagnoses.map((diag) => (
                  <div
                    key={diag.id}
                    className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/50 transition-all flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2 py-0.5 rounded border border-[#243B60]">
                            {diag.id}
                          </span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0]">
                            {diag.category}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-teal-300 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                          {diag.confidence || '92%'} Confidence
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white mb-1">{diag.deviceModel}</h3>
                      <span className="text-[11px] text-slate-400 block mb-3">{diag.timestamp}</span>

                      <div className="p-3 rounded-xl bg-[#101B2D] border border-[#243B60]/70 text-xs text-slate-300 mb-4">
                        <span className="text-slate-400 block font-semibold mb-0.5">Symptom Summary:</span>
                        <p className="line-clamp-2 leading-relaxed">{diag.problemText}</p>
                      </div>

                      <div className="space-y-2 mb-4 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Indicative Cost Band:</span>
                          <span className="text-white font-bold font-mono">{diag.estimatedCost}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Recommended Action:</span>
                          <span className="text-teal-400 font-semibold">{diag.recommendedAction}</span>
                        </div>
                        {diag.safetyLevel && (
                          <div className="flex items-center gap-1.5 text-amber-300 text-[11px] mt-1 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{diag.safetyLevel}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#243B60]/40 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          startDiagnosisWithPreset(diag.category, diag.deviceModel, diag.problemText);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold transition-colors"
                      >
                        Re-open Diagnosis
                      </button>
                      <button
                        onClick={() => {
                          setCurrentView('marketplace');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold transition-colors flex items-center gap-1"
                      >
                        <span>Book Specialist</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 5: PROFILE AND SETTINGS (Functional User Profile Form)
           ========================================================================= */}
        {activeTab === 'profile-settings' && (
          <div className="max-w-3xl space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Customer Account & Service Preferences</h2>
                <p className="text-xs text-slate-400">Manage your sample customer profile, default dispatch address, and notification settings.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileForm({
                    name: 'Alex Rivera (Demo Customer)',
                    email: 'demo.customer@fixmate.test',
                    phone: '+1 (555) 019-2834',
                    address: '742 Evergreen Terrace, Suite 4B (Sample)',
                    city: 'San Francisco, CA 94107',
                    preferredServiceMode: 'Doorstep On-Site Service',
                    notifySms: true,
                    notifyEmail: true,
                    notifyWhatsapp: false
                  });
                  showToast('Loaded sample demo profile data.', 'info');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#16243C] hover:bg-[#1D2F4E] border border-teal-500/40 text-teal-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>Load Sample Customer Data</span>
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl space-y-6">
              
              {/* Demo Persona Notice */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Demo Mode Notice:</strong> Real personal contact details are NOT required. You may use any sample name, phone number, and service address.
                </span>
              </div>

              {/* Personal Details */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-teal-400" />
                  <span>Personal Contact Information</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Full Legal Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Contact Phone Number <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      City & State / Postal Code
                    </label>
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                    />
                  </div>
                </div>
              </div>

              {/* Service Address */}
              <div className="pt-4 border-t border-[#243B60]/60">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-400" />
                  <span>Default On-Site Service Address</span>
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Street Address, Apartment or Suite <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.address}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="e.g. 742 Evergreen Terrace, Suite 4B"
                    className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    This address will be pre-filled automatically when dispatching door-step technicians.
                  </span>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Preferred Service Mode
                  </label>
                  <select
                    value={profileForm.preferredServiceMode}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, preferredServiceMode: e.target.value }))}
                    className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
                  >
                    <option value="Doorstep On-Site Service">Doorstep On-Site Service (Technician visits your location)</option>
                    <option value="Workbench Express Drop-off">Workbench Express Drop-off (You visit authorized repair lab)</option>
                  </select>
                </div>
              </div>

              {/* Notification Preferences */}
              <div className="pt-4 border-t border-[#243B60]/60">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-teal-400" />
                  <span>Real-Time Notifications & Alerts</span>
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#101B2D] border border-[#243B60]/70 hover:border-[#1769E0]/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={profileForm.notifySms}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, notifySms: e.target.checked }))}
                      className="w-4 h-4 rounded text-teal-400 bg-[#16243C] border-[#243B60] focus:ring-0"
                    />
                    <div className="text-xs">
                      <strong className="text-white block">SMS Notifications</strong>
                      <span className="text-slate-400">Receive text alerts when technician departs, arrives, or transitions repair stages.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#101B2D] border border-[#243B60]/70 hover:border-[#1769E0]/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={profileForm.notifyEmail}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, notifyEmail: e.target.checked }))}
                      className="w-4 h-4 rounded text-teal-400 bg-[#16243C] border-[#243B60] focus:ring-0"
                    />
                    <div className="text-xs">
                      <strong className="text-white block">Email Invoices & Warranty Certificates</strong>
                      <span className="text-slate-400">Send PDF receipts and digital warranty ledger entries directly to your inbox.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#101B2D] border border-[#243B60]/70 hover:border-[#1769E0]/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={profileForm.notifyWhatsapp}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, notifyWhatsapp: e.target.checked }))}
                      className="w-4 h-4 rounded text-teal-400 bg-[#16243C] border-[#243B60] focus:ring-0"
                    />
                    <div className="text-xs">
                      <strong className="text-white block">WhatsApp Status Updates</strong>
                      <span className="text-slate-400">Instant workbench photos and parts verification via WhatsApp messenger.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-[#243B60]/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setProfileForm({
                      name: currentUser?.name || 'Alex Rivera',
                      email: currentUser?.email || 'alex.rivera@example.com',
                      phone: currentUser?.phone || '+1 (555) 234-8971',
                      address: currentUser?.address || '742 Evergreen Terrace, Suite 4B',
                      city: currentUser?.city || 'San Francisco, CA 94107',
                      preferredServiceMode: currentUser?.preferredServiceMode || 'Doorstep On-Site Service',
                      notifySms: true,
                      notifyEmail: true,
                      notifyWhatsapp: false
                    });
                    showToast('Form reset to default values.', 'info');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 text-xs font-semibold transition-colors"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-6 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-bold transition-all shadow-md shadow-[#1769E0]/20 flex items-center gap-2"
                >
                  {isSavingProfile ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Profile and Settings</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}