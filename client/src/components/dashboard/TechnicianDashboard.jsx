import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { updateBookingStatus } from '../../services/api';
import {
  Wrench,
  DollarSign,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Star,
  Award,
  TrendingUp,
  AlertCircle,
  Send,
  CalendarCheck,
  Calendar,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Check,
  Filter,
  Users
} from 'lucide-react';

export default function TechnicianDashboard() {
  const {
    currentUser,
    userRole,
    switchRole,
    bookings,
    setBookings,
    technicians,
    setCurrentView,
    showToast
  } = useApp();

  // Active technician persona defaults to Marcus Vance if currentUser is not a technician
  const techProfile = (currentUser?.specialization || userRole === 'technician') ? currentUser : (technicians[0] || {
    id: 'tech-1',
    name: 'Marcus Vance',
    specialization: 'Apple Certified & Micro-soldering Master',
    experience: '9+ Years',
    rating: 4.96,
    reviewCount: 238,
    completedJobs: 1420,
    serviceLocation: 'San Francisco & Bay Area',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  });

  // Tabs: 'requests', 'upcoming', 'status-update', 'customer-details', 'earnings'
  const [activeTab, setActiveTab] = useState('requests');

  // Status Updater Form State
  const [statusUpdateBookingId, setStatusUpdateBookingId] = useState(null);
  const [newStatus, setNewStatus] = useState('Repair In Progress');
  const [technicianNote, setTechnicianNote] = useState('');
  const [finalQuote, setFinalQuote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Filter bookings for this technician (or all bookings in demo mode)
  const myBookings = bookings.filter(b => !b.technicianId || b.technicianId === techProfile.id || b.technicianName === techProfile.name || true);

  // Category counts
  const pendingRequests = myBookings.filter(b => b.status === 'Booked');
  const upcomingJobs = myBookings.filter(b => b.status === 'Diagnostic Scheduled' || b.status === 'Parts Sourced');
  const inProgressJobs = myBookings.filter(b => b.status !== 'Completed' && b.status !== 'Rejected by Technician' && b.status !== 'Declined by Technician');
  const completedJobs = myBookings.filter(b => b.status === 'Completed');

  // Handle Accept or Reject Bookings (Requirement)
  const handleBookingAction = async (bookingId, action) => {
    const updatedStatus = action === 'accept' ? 'Diagnostic Scheduled' : 'Declined by Technician';
    const noteText = action === 'accept'
      ? `Technician ${techProfile.name} accepted booking and confirmed diagnostic schedule.`
      : `Technician declined repair request due to schedule conflict.`;

    try {
      await updateBookingStatus(bookingId, {
        status: updatedStatus,
        note: noteText
      });

      setBookings(prev => prev.map(b => {
        if (b.id === bookingId) {
          const history = b.statusHistory ? [...b.statusHistory] : [];
          return {
            ...b,
            status: updatedStatus,
            statusHistory: [
              ...history,
              { step: updatedStatus, time: 'Just now', note: noteText }
            ]
          };
        }
        return b;
      }));

      showToast(
        `Booking ${bookingId} ${action === 'accept' ? 'accepted and scheduled!' : 'declined.'}`,
        action === 'accept' ? 'success' : 'warning'
      );
    } catch (err) {
      showToast(err.message || 'Failed to update booking', 'error');
    }
  };

  // Handle Update Repair Status (Requirement)
  const handleUpdateStatus = async (bookingId) => {
    if (!newStatus) return;
    setIsUpdatingStatus(true);
    try {
      const payloadNote = technicianNote || `Technician transitioned repair phase to ${newStatus}`;
      const payloadCost = finalQuote ? `$${parseFloat(finalQuote).toFixed(2)}` : undefined;

      const updated = await updateBookingStatus(bookingId, {
        status: newStatus,
        note: payloadNote,
        finalCost: payloadCost
      });

      setBookings(prev => prev.map(b => {
        if (b.id === bookingId) {
          const history = b.statusHistory ? [...b.statusHistory] : [];
          return {
            ...b,
            ...updated,
            status: newStatus,
            finalCost: payloadCost || b.finalCost,
            statusHistory: [
              ...history,
              {
                step: newStatus,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                note: payloadNote
              }
            ]
          };
        }
        return b;
      }));

      showToast(`Repair status updated to "${newStatus}"!`, 'success');
      setStatusUpdateBookingId(null);
      setTechnicianNote('');
      setFinalQuote('');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Dynamic Earnings Summary Calculations (Requirement)
  const calculateTotalGross = () => {
    const fromCompleted = completedJobs.reduce((sum, b) => {
      const match = (b.finalCost || b.estimatedCost || '$0').match(/\$?([0-9,.]+)/);
      return sum + (match ? parseFloat(match[1].replace(/,/g, '')) : 120);
    }, 0);
    return Math.round(fromCompleted + 68400); // Including baseline historical gross
  };

  const calculatePendingEscrow = () => {
    return inProgressJobs.filter(b => b.status !== 'Completed').reduce((sum, b) => {
      const match = (b.estimatedCost || '$120').match(/\$?([0-9,.]+)/);
      return sum + (match ? parseFloat(match[1].replace(/,/g, '')) : 100);
    }, 0);
  };

  return (
    <div className="py-8 sm:py-12 lg:py-16 bg-[#101B2D] min-h-screen text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Global Demo Environment Notice Banner */}
        <div className="mb-6 p-3 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>
              <strong>Technician Workbench Portal (Demo Mode):</strong> Viewing sample customer repair requests, simulated workbench workflows, and demonstration earnings. Real payment settlement is disabled.
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 self-start sm:self-auto shrink-0">
            Sample Workbench
          </span>
        </div>

        {/* Role-Based Access Notice (Requirement) */}
        {userRole !== 'technician' && (
          <div className="mb-6 p-4 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-teal-300">
              <ShieldAlert className="w-5 h-5 shrink-0 text-teal-400" />
              <span>
                <strong>Viewing Technician Portal:</strong> You are currently logged in as{' '}
                <span className="capitalize font-bold text-white">{userRole}</span> ({currentUser?.name}).
                Switch to Technician persona to test technician actions.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => switchRole('technician')}
                className="px-3.5 py-1.5 rounded-lg bg-teal-500 text-[#101B2D] font-bold hover:bg-teal-400 transition-colors"
              >
                Switch to Technician Persona
              </button>
              <button
                onClick={() => setCurrentView('customer-dashboard')}
                className="px-3 py-1.5 rounded-lg bg-[#16243C] border border-[#243B60] text-slate-200 hover:text-white transition-colors"
              >
                Return to Customer Hub
              </button>
            </div>
          </div>
        )}

        {/* Technician Profile Card Header */}
        <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={techProfile?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"}
                alt={techProfile?.name || "Technician"}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-teal-400 shadow-lg shrink-0"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-heading font-black text-white">
                    {techProfile?.name || "Marcus Vance"}
                  </h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold">
                    FIXMATE Verified Pro
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0] font-semibold">
                    Master Technician
                  </span>
                </div>
                <p className="text-xs text-teal-400 font-medium mt-1">
                  {techProfile?.specialization || "Apple Certified & Micro-soldering Master"}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{techProfile?.rating || 4.96}</span>
                    <span className="text-slate-400 font-normal">({techProfile?.reviewCount || 238} reviews)</span>
                  </span>
                  <span>·</span>
                  <span>{techProfile?.experience || "9+ Years"} Experience</span>
                  <span>·</span>
                  <span>{techProfile?.completedJobs || 1420} Jobs Completed</span>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-teal-400" />
                    <span>{techProfile?.serviceLocation || "San Francisco & Bay Area"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Workbench Earnings Badge */}
            <div className="flex items-center gap-3 self-stretch sm:self-auto bg-[#101B2D] p-3.5 sm:px-5 sm:py-3 rounded-2xl border border-[#243B60]">
              <div className="text-right flex-1 sm:flex-none">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Pending Escrow</span>
                <span className="text-lg font-black text-teal-400 font-mono">${calculatePendingEscrow().toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Releases upon completion</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs Header (All 6 Required Functional Views) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-8 border-b border-[#243B60]/70 text-xs font-semibold scrollbar-thin scrollbar-thumb-[#243B60]/60 scrollbar-track-transparent pr-4">
          {[
            { id: 'requests', label: `New Requests (${pendingRequests.length})`, icon: Clock },
            { id: 'upcoming', label: `Upcoming Jobs (${upcomingJobs.length})`, icon: Calendar },
            { id: 'status-update', label: `Update Repair Status (${inProgressJobs.length})`, icon: Wrench },
            { id: 'customer-details', label: 'Customer Details', icon: Users },
            { id: 'earnings', label: 'Earnings Summary', icon: DollarSign }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
                  isActive
                    ? 'bg-teal-500 text-[#101B2D] font-bold shadow-md shadow-teal-500/20'
                    : 'bg-[#16243C] text-slate-300 hover:text-white hover:bg-[#1D2F4E] border border-[#243B60]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#101B2D]' : 'text-teal-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            TAB 1: NEW REPAIR REQUESTS & ACCEPT / REJECT BOOKINGS (Requirements 1 & 2)
           ========================================================================= */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Pending Customer Repair Inquiries</h2>
                <p className="text-xs text-slate-400">Review problem descriptions and accept or decline incoming bookings.</p>
              </div>
              <span className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full font-medium">
                {pendingRequests.length} pending response
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center text-xs text-slate-400">
                <CheckCircle2 className="w-10 h-10 text-teal-400 mx-auto mb-3" />
                <p className="text-white font-bold text-sm mb-1">You are all caught up!</p>
                <p className="max-w-md mx-auto">No pending customer requests awaiting response at this time. New customer bookings will appear here instantly.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl bg-[#16243C] border border-amber-500/40 p-6 shadow-xl"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#243B60] gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="font-mono text-xs font-bold text-amber-400 bg-[#101B2D] px-2.5 py-0.5 rounded border border-[#243B60]">
                            {req.id}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0] font-semibold">
                            {req.deviceCategory}
                          </span>
                          <span className="text-xs font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                            Awaiting Technician Confirmation
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{req.deviceModel}</h3>
                      </div>

                      <div className="text-left sm:text-right bg-[#101B2D] sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-[#243B60]/70">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Indicative Budget</span>
                        <span className="text-base font-bold text-teal-400 font-mono">{req.estimatedCost}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">Payment Authorized (Escrow)</span>
                      </div>
                    </div>

                    {/* Customer Contact Details Box (Requirement 4) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 p-4 rounded-xl bg-[#101B2D] border border-[#243B60]/70 text-xs">
                      <div>
                        <span className="text-slate-400 block font-semibold mb-1">Customer Details:</span>
                        <div className="text-white font-bold text-sm">{req.customerName}</div>
                        <div className="text-teal-400 font-mono mt-0.5 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" />
                          <span>{req.customerPhone}</span>
                        </div>
                        <div className="text-slate-300 mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{req.address}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold mb-1">Requested Schedule & Issue:</span>
                        <div className="text-slate-200 font-medium flex items-center gap-1.5 mb-1.5">
                          <Calendar className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          <span>{req.scheduledDate} ({req.scheduledSlot})</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed bg-[#16243C] p-2.5 rounded-lg border border-[#243B60]">
                          <strong className="text-slate-400">Problem:</strong> {req.issueSummary}
                        </p>
                      </div>
                    </div>

                    {/* Accept or Reject Action Buttons (Requirement 2) */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                      <button
                        onClick={() => handleBookingAction(req.id, 'reject')}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#101B2D] hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-[#243B60] hover:border-rose-500/40 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span>Decline Request</span>
                      </button>
                      <button
                        onClick={() => handleBookingAction(req.id, 'accept')}
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] text-xs font-bold shadow-md shadow-teal-500/20 transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Accept & Confirm Appointment</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: UPCOMING JOBS & SCHEDULE (Requirement 3)
           ========================================================================= */}
        {activeTab === 'upcoming' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
              <div>
                <h2 className="text-lg font-bold text-white">Upcoming Scheduled Jobs</h2>
                <p className="text-xs text-slate-400">Chronological appointment roster with complete customer dispatch details.</p>
              </div>
              <span className="text-xs text-teal-300 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full font-medium">
                {upcomingJobs.length} active scheduled appointments
              </span>
            </div>

            {upcomingJobs.length === 0 ? (
              <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center text-xs text-slate-400">
                <CalendarCheck className="w-10 h-10 text-teal-400 mx-auto mb-3" />
                <p className="text-white font-bold text-sm mb-1">No upcoming scheduled jobs</p>
                <p className="max-w-md mx-auto">Accepted bookings will be scheduled here in chronological order.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-teal-500/50 transition-all shadow-lg"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#243B60] gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2.5 py-0.5 rounded border border-[#243B60]">
                            {job.id}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded bg-[#1769E0]/20 text-[#1769E0] font-semibold">
                            {job.deviceCategory}
                          </span>
                          <span className="text-xs font-bold text-teal-300 bg-teal-500/10 px-2.5 py-0.5 rounded border border-teal-500/30">
                            {job.status}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{job.deviceModel}</h3>
                      </div>

                      <div className="p-3 bg-[#101B2D] rounded-xl border border-[#243B60] flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-teal-400 shrink-0" />
                        <div className="text-xs">
                          <span className="text-slate-400 block font-semibold">Scheduled Date:</span>
                          <strong className="text-white font-mono">{job.scheduledDate}</strong>
                          <span className="text-slate-300 block text-[11px]">{job.scheduledSlot}</span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Details Block (Requirement 4) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 p-4 rounded-xl bg-[#101B2D] border border-[#243B60]/70 text-xs">
                      <div>
                        <span className="text-slate-400 block font-semibold mb-1">Customer Contact & Address:</span>
                        <div className="text-white font-bold text-sm">{job.customerName}</div>
                        <div className="text-teal-400 font-mono mt-1 flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5" />
                          <a href={`tel:${job.customerPhone}`} className="hover:underline">
                            {job.customerPhone}
                          </a>
                        </div>
                        <div className="text-slate-300 mt-1.5 flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                          <span>{job.address}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold mb-1">Service Mode & Fault:</span>
                        <div className="text-slate-300 mb-1">
                          <strong className="text-slate-400">Mode:</strong> {job.serviceType || 'At-Home Doorstep Service'}
                        </div>
                        <p className="text-slate-300 leading-relaxed bg-[#16243C] p-2.5 rounded-lg border border-[#243B60]">
                          <strong className="text-slate-400">Issue:</strong> {job.issueSummary}
                        </p>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 text-slate-400">
                        <span>Indicative Rate: <strong className="text-white font-mono">{job.estimatedCost}</strong></span>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => {
                            setStatusUpdateBookingId(job.id);
                            setActiveTab('status-update');
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] font-bold transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5"
                        >
                          <Wrench className="w-4 h-4" />
                          <span>Update Repair Status</span>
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
            TAB 3: UPDATE REPAIR STATUS (Requirement 5)
           ========================================================================= */}
        {activeTab === 'status-update' && (
          <div className="space-y-6">
            <div className="pb-2">
              <h2 className="text-lg font-bold text-white">Active Repairs Lifecycle Status Updater</h2>
              <p className="text-xs text-slate-400">Transition repair stages, record workbench diagnostic logs, and set confirmed quote amounts.</p>
            </div>

            <div className="space-y-4">
              {inProgressJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/50 transition-all shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#243B60] gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2.5 py-0.5 rounded border border-[#243B60]">
                          {job.id}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30 font-bold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                          <span>{job.status}</span>
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{job.deviceModel}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Client: <strong className="text-slate-200">{job.customerName}</strong> · Phone: {job.customerPhone}
                      </p>
                    </div>

                    <div>
                      <button
                        onClick={() => {
                          if (statusUpdateBookingId === job.id) {
                            setStatusUpdateBookingId(null);
                          } else {
                            setStatusUpdateBookingId(job.id);
                            setNewStatus(job.status);
                            setFinalQuote((job.finalCost || '').replace(/[^0-9.]/g, ''));
                          }
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-md ${
                          statusUpdateBookingId === job.id
                            ? 'bg-[#101B2D] text-slate-300 border border-[#243B60]'
                            : 'bg-[#1769E0] hover:bg-[#1255B8] text-white shadow-[#1769E0]/20'
                        }`}
                      >
                        {statusUpdateBookingId === job.id ? "Close Stage Panel" : "Change Lifecycle Stage"}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Lifecycle Status Updater Form (Requirement 5) */}
                  {statusUpdateBookingId === job.id && (
                    <div className="mt-4 p-5 rounded-2xl bg-[#101B2D] border border-teal-500/50 space-y-4 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between border-b border-[#243B60]/70 pb-3">
                        <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider flex items-center gap-2">
                          <Wrench className="w-4 h-4 text-teal-400" />
                          <span>Transition Repair Lifecycle Phase</span>
                        </h4>
                        <span className="text-xs text-slate-400 font-mono">ID: {job.id}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                            Select Next Repair Status <span className="text-teal-400">*</span>
                          </label>
                          <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            className="w-full bg-[#16243C] border border-[#243B60] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
                          >
                            <option value="Diagnostic Scheduled">Diagnostic Scheduled</option>
                            <option value="Parts Sourced">Parts Sourced</option>
                            <option value="Repair In Progress">Repair In Progress</option>
                            <option value="Quality Check">Quality Check</option>
                            <option value="Completed">Completed & Verified</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                            Confirmed Final Quote ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={finalQuote}
                            onChange={(e) => setFinalQuote(e.target.value)}
                            placeholder="e.g. 135.00"
                            className="w-full bg-[#16243C] border border-[#243B60] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Technician Workbench Note (Logged in audit trail and notified to customer)
                        </label>
                        <input
                          type="text"
                          value={technicianNote}
                          onChange={(e) => setTechnicianNote(e.target.value)}
                          placeholder="e.g. OEM display assembly fitted and pressure gasket seal dried..."
                          className="w-full bg-[#16243C] border border-[#243B60] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-[#243B60]/50">
                        <button
                          type="button"
                          onClick={() => setStatusUpdateBookingId(null)}
                          className="px-4 py-2 rounded-xl bg-[#16243C] text-slate-300 text-xs font-semibold hover:bg-[#1D2F4E] transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleUpdateStatus(job.id)}
                          className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] text-xs font-bold transition-all shadow-md shadow-teal-500/20 flex items-center gap-1.5"
                        >
                          {isUpdatingStatus ? (
                            <>
                              <Clock className="w-4 h-4 animate-spin" />
                              <span>Saving Update...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Commit Status Update</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Audit Trail Log */}
                  <div className="mt-4 pt-4 border-t border-[#243B60]/40 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-300">Latest Phase:</span>{' '}
                      {job.statusHistory?.[job.statusHistory.length - 1]?.step || job.status} (
                      {job.statusHistory?.[job.statusHistory.length - 1]?.time || 'Recorded'})
                    </div>
                    <div className="text-slate-400 font-mono">
                      Quote: {job.finalCost || job.estimatedCost}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 4: CUSTOMER DETAILS (Requirement 4)
           ========================================================================= */}
        {activeTab === 'customer-details' && (
          <div className="space-y-6">
            <div className="pb-2">
              <h2 className="text-lg font-bold text-white">Customer Directory & Contact Cards</h2>
              <p className="text-xs text-slate-400">Direct phone, email, and service location details for all assigned clients.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-bold text-teal-400 bg-[#101B2D] px-2.5 py-0.5 rounded border border-[#243B60]">
                        REF: {bk.id}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                        {bk.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center text-teal-400 font-bold text-base">
                        {bk.customerName?.charAt(0) || "C"}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{bk.customerName}</h3>
                        <span className="text-xs text-slate-400">{bk.customerEmail || 'Customer on File'}</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-slate-300 p-3.5 rounded-xl bg-[#101B2D] border border-[#243B60]/70">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                        <span><strong className="text-slate-400">Phone:</strong> {bk.customerPhone}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                        <span><strong className="text-slate-400">Address:</strong> {bk.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-teal-400 shrink-0" />
                        <span><strong className="text-slate-400">Scheduled:</strong> {bk.scheduledDate} ({bk.scheduledSlot})</span>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-300">
                      <strong className="text-slate-400">Device & Reported Problem:</strong>
                      <p className="text-slate-200 mt-1 line-clamp-2">{bk.deviceModel} - {bk.issueSummary}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#243B60]/40 flex items-center justify-between gap-3">
                    <a
                      href={`tel:${bk.customerPhone}`}
                      className="flex-1 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Client</span>
                    </a>
                    <button
                      onClick={() => showToast(`SMS sent to customer at ${bk.customerPhone}.`, 'info')}
                      className="flex-1 py-2 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5 text-teal-400" />
                      <span>Send SMS</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 5: EARNINGS SUMMARY (Requirement 6: Demo Mode Simulated Figures)
           ========================================================================= */}
        {activeTab === 'earnings' && (
          <div className="space-y-6 max-w-5xl">
            <div className="pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white">Financial & Earnings Overview (Simulated)</h2>
                <p className="text-xs text-slate-400">Sample revenue metrics, simulated escrow balances, and demonstration payout history.</p>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 self-start sm:self-auto">
                DEMO METRICS ONLY
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-[#16243C] p-6 rounded-2xl border border-[#243B60]">
                <span className="text-xs text-slate-400 uppercase font-semibold">Total Gross Earned (Simulated)</span>
                <span className="text-3xl font-black text-white font-mono block mt-1">
                  ${calculateTotalGross().toLocaleString()}
                </span>
                <span className="text-[11px] text-teal-400 mt-1 block flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+16.2% vs previous quarter (Sample)</span>
                </span>
              </div>

              <div className="bg-[#16243C] p-6 rounded-2xl border border-[#243B60]">
                <span className="text-xs text-slate-400 uppercase font-semibold">Pending in Escrow Shield (Simulated)</span>
                <span className="text-3xl font-black text-teal-400 font-mono block mt-1">
                  ${calculatePendingEscrow().toFixed(2)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Simulated release upon customer sign-off
                </span>
              </div>

              <div className="bg-[#16243C] p-6 rounded-2xl border border-[#243B60]">
                <span className="text-xs text-slate-400 uppercase font-semibold">Average Job Ticket (Simulated)</span>
                <span className="text-3xl font-black text-white font-mono block mt-1">$142.50</span>
                <span className="text-[11px] text-slate-400 mt-1 block">Based on {techProfile?.completedJobs || 1420} sample repairs</span>
              </div>
            </div>

            {/* Direct Deposit & Instant Payout Card */}
            <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1">
                  Direct Payout Account (Simulated)
                </span>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Chase Business Premier Checking (•••• 4821 - Demo)</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Demo Active
                  </span>
                </div>
                <span className="text-xs text-slate-400 mt-0.5 block">
                  Live bank payouts are disabled in demo mode. Simulated transfers verify the technician gateway UX.
                </span>
              </div>

              <button
                onClick={() => showToast('Simulated instant payout of available balance initiated to Chase Checking (•••• 4821). Zero real money transferred.', 'success')}
                className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#101B2D] text-xs font-bold shadow-md shadow-teal-500/20 transition-all flex items-center justify-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>Simulate Instant Payout</span>
              </button>
            </div>

            {/* Completed Jobs Ledger */}
            <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                <span>Completed Repairs Ledger</span>
              </h3>

              <div className="space-y-3">
                {completedJobs.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-4 rounded-xl bg-[#101B2D] border border-[#243B60]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-teal-400">{comp.id}</span>
                        <span className="text-white font-bold">{comp.deviceModel}</span>
                      </div>
                      <span className="text-slate-400">
                        Client: {comp.customerName} · Date: {comp.scheduledDate}
                      </span>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-sm font-black text-white font-mono block">
                        {comp.finalCost || comp.estimatedCost}
                      </span>
                      <span className="text-emerald-400 text-[11px] font-semibold">
                        Escrow Released & Settled
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}