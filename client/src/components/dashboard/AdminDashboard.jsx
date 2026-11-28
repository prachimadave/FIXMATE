import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  fetchAdminStats,
  fetchComplaints,
  toggleTechnicianVerification
} from '../../services/api';
import {
  ShieldAlert,
  Users,
  Wrench,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  BadgeCheck,
  Search,
  Filter,
  Check,
  X,
  FileText,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    technicians,
    setTechnicians,
    bookings,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // overview, technicians, bookings, complaints, customers
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadAdminData() {
      const [s, c] = await Promise.all([fetchAdminStats(), fetchComplaints()]);
      setStats(s);
      setComplaints(c);
    }
    loadAdminData();
  }, []);

  const handleToggleVerify = async (techId) => {
    const res = await toggleTechnicianVerification(techId);
    setTechnicians(prev => prev.map(t => {
      if (t.id === techId) {
        const nextState = !t.verified;
        showToast(`Technician ${t.name} verification ${nextState ? 'approved!' : 'revoked.'}`, nextState ? 'success' : 'warning');
        return { ...t, verified: nextState };
      }
      return t;
    }));
  };

  return (
    <div className="py-10 lg:py-16 bg-[#101B2D] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 mb-8 border-b border-[#243B60] gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 mb-2">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Platform Executive Command</span>
            </div>
            <h1 className="text-3xl font-heading font-black text-white">
              FIXMATE Admin Dashboard
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Platform governance, technician audits, live booking oversight, and dispute resolution.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-300 font-bold font-mono">
              SYSTEM INTEGRITY: 100%
            </span>
          </div>
        </div>

        {/* Executive Stats Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Customers</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {stats?.totalCustomers?.toLocaleString() || "14,850"}
            </span>
            <span className="text-[10px] text-teal-400">{stats?.customerGrowth || "+18.4%"}</span>
          </div>

          <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Registered Techs</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {technicians.length}
            </span>
            <span className="text-[10px] text-teal-400">100% background cleared</span>
          </div>

          <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Bookings</span>
            <span className="text-2xl font-black text-teal-400 font-mono mt-1 block">
              {stats?.totalBookings?.toLocaleString() || "6,893"}
            </span>
            <span className="text-[10px] text-slate-400">Lifetime platform volume</span>
          </div>

          <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Completed Repairs</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {stats?.completedRepairs?.toLocaleString() || "6,412"}
            </span>
            <span className="text-[10px] text-teal-400">93% first-time fix rate</span>
          </div>

          <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Pending Requests</span>
            <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
              {bookings.filter(b => b.status === 'Booked').length}
            </span>
            <span className="text-[10px] text-amber-400">Awaiting technician accept</span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#243B60]/70 text-xs font-semibold scrollbar-none">
          {[
            { id: 'overview', label: 'Platform Overview', icon: Activity },
            { id: 'technicians', label: `Technician Verification (${technicians.length})`, icon: BadgeCheck },
            { id: 'bookings', label: `Booking Oversight (${bookings.length})`, icon: Wrench },
            { id: 'complaints', label: `Complaints & Escrow (${complaints.length})`, icon: ShieldAlert }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
                  isActive
                    ? 'bg-amber-400 text-[#101B2D] font-bold shadow-md shadow-amber-400/20'
                    : 'bg-[#16243C] text-slate-300 hover:text-white hover:bg-[#1D2F4E] border border-[#243B60]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#101B2D]' : 'text-amber-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Platform Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6">
              <h3 className="text-base font-bold text-white mb-4">Financial Flow & Escrow Shield</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Platform GMV (Gross Merchandise Volume)</span>
                  <span className="text-white font-mono font-bold">$214,800.00</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Escrow Funds Currently Protected</span>
                  <span className="text-teal-400 font-mono font-bold">$38,240.00</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Platform Commission (8%)</span>
                  <span className="text-white font-mono font-bold">$17,184.00</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Dispute Ratio</span>
                  <span className="text-emerald-400 font-mono font-bold">0.28% (Super-low)</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6">
              <h3 className="text-base font-bold text-white mb-4">Quality & SLA Performance</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Average Technician Rating</span>
                  <span className="text-amber-400 font-bold">4.93 / 5.00 ★</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Mean Time to AI Triage</span>
                  <span className="text-teal-400 font-mono font-bold">18.4 seconds</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Same-Day Dispatch Rate</span>
                  <span className="text-white font-mono font-bold">78.2%</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#101B2D] border border-[#243B60]">
                  <span className="text-slate-400">Warranty Claim Rate (&lt;90 days)</span>
                  <span className="text-teal-400 font-mono font-bold">1.4%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Technician Verification & Management */}
        {activeTab === 'technicians' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Technician Licensing & Verification Audits</h2>
              <span className="text-xs text-slate-400">Click button to toggle platform certification</span>
            </div>

            <div className="space-y-3">
              {technicians.map((tech) => (
                <div
                  key={tech.id}
                  className="rounded-2xl bg-[#16243C] border border-[#243B60] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={tech.avatar}
                      alt={tech.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#1769E0]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{tech.name}</h4>
                        {tech.verified ? (
                          <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded border border-teal-500/30 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30 font-bold">
                            Under Review
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{tech.specialization}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                        <span>{tech.completedJobs} repairs</span>
                        <span>·</span>
                        <span>{tech.certifications?.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleVerify(tech.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                      tech.verified
                        ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30'
                        : 'bg-teal-500 hover:bg-teal-400 text-[#101B2D] font-bold'
                    }`}
                  >
                    {tech.verified ? "Revoke Verification" : "Approve & Certify"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Booking Oversight */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Live Platform Repair Oversight</h2>
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-teal-400">{b.id}</span>
                      <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 font-bold">{b.status}</span>
                    </div>
                    <span className="font-bold text-white text-sm">{b.deviceModel}</span>
                    <p className="text-slate-400 mt-0.5">
                      Customer: {b.customerName} | Assigned Pro: {b.technicianName}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="font-mono text-white font-bold">{b.finalCost || b.estimatedCost}</span>
                    <span className="text-[11px] text-teal-400 block">{b.paymentStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Complaints & Dispute Resolution */}
        {activeTab === 'complaints' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Customer Disputes & Escrow Mediation</h2>
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c.id} className="rounded-2xl bg-[#16243C] border border-[#243B60] p-5 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#243B60] mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400">{c.id}</span>
                      <span className="font-bold text-white">{c.issueType}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 font-semibold">{c.status}</span>
                  </div>
                  <p className="text-slate-300 mb-2">{c.summary}</p>
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span>Customer: {c.customerName} ({c.customerEmail})</span>
                    <span>Technician: {c.technicianName}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
