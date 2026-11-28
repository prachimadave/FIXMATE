import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Wrench,
  Cpu,
  Users,
  Calculator,
  ShieldCheck,
  LayoutDashboard,
  Sparkles,
  ChevronDown,
  Menu,
  X,
  UserCheck,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function Navbar() {
  const {
    currentView,
    setCurrentView,
    userRole,
    currentUser,
    switchRole,
    setIsAuthModalOpen,
    apiHealth
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'diagnosis', label: 'AI Diagnosis', icon: Sparkles, badge: 'AI 3.0' },
    { id: 'marketplace', label: 'Technicians', icon: Users },
    { id: 'calculator', label: 'Repair or Replace', icon: Calculator },
    { id: 'passport-detail', label: 'Repair Passport', icon: ShieldCheck }
  ];

  const getDashboardTarget = () => {
    if (userRole === 'technician') return 'technician-dashboard';
    if (userRole === 'admin') return 'admin-dashboard';
    return 'customer-dashboard';
  };

  const getDashboardLabel = () => {
    if (userRole === 'technician') return 'Technician Portal';
    if (userRole === 'admin') return 'Admin Panel';
    return 'Customer Hub';
  };

  const handleNavClick = (viewId) => {
    setCurrentView(viewId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#243B60]/70 bg-[#101B2D]/90 backdrop-blur-md transition-all">
      {/* Top micro-bar for system status & live demo mode */}
      <div className="bg-[#09101C] border-b border-[#243B60]/40 px-4 py-1 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-[10px] tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
              <span>DEMO MODE ACTIVE</span>
            </span>
            <span className="font-medium text-slate-300 hidden sm:inline">
              {apiHealth?.aiEngine || 'FIXMATE Precision AI Engine'}
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-slate-400">
              Sample Data · Simulated Escrow · Zero Real Charges
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400 hidden md:inline text-[11px]">Demo Persona:</span>
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 transition-colors cursor-pointer"
                title="Switch active role demo"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${userRole === 'admin' ? 'bg-amber-400' : userRole === 'technician' ? 'bg-emerald-400' : 'bg-[#1769E0]'}`} />
                <span className="capitalize font-semibold text-xs">{userRole} (Demo)</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {roleDropdownOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-60 py-1.5 bg-[#16243C] border border-[#243B60] rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150"
                  onMouseLeave={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 border-b border-[#243B60]/50 text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Switch Demo Persona</span>
                    <span className="text-amber-400 font-normal">No Login Needed</span>
                  </div>
                  <button
                    onClick={() => { switchRole('customer'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#1D2F4E] ${userRole === 'customer' ? 'text-[#20BFA9] font-semibold' : 'text-slate-300'}`}
                  >
                    <div>
                      <span className="block font-medium">Demo Customer</span>
                      <span className="text-[10px] text-slate-400">Alex Rivera (Customer Hub)</span>
                    </div>
                    {userRole === 'customer' && <span className="text-[10px] bg-teal-500/20 px-1.5 py-0.5 rounded text-teal-300">Active</span>}
                  </button>
                  <button
                    onClick={() => { switchRole('technician'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#1D2F4E] ${userRole === 'technician' ? 'text-teal-400 font-semibold' : 'text-slate-300'}`}
                  >
                    <div>
                      <span className="block font-medium">Demo Technician</span>
                      <span className="text-[10px] text-slate-400">Marcus Vance (Workbench Pro)</span>
                    </div>
                    {userRole === 'technician' && <span className="text-[10px] bg-teal-500/20 px-1.5 py-0.5 rounded text-teal-300">Active</span>}
                  </button>
                  <button
                    onClick={() => { switchRole('admin'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#1D2F4E] ${userRole === 'admin' ? 'text-amber-400 font-semibold' : 'text-slate-300'}`}
                  >
                    <div>
                      <span className="block font-medium">Platform Admin</span>
                      <span className="text-[10px] text-slate-400">Operations Oversight</span>
                    </div>
                    {userRole === 'admin' && <span className="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300">Active</span>}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left focus:outline-none group"
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#1769E0] to-[#20BFA9] p-0.5 shadow-lg shadow-[#1769E0]/20 group-hover:scale-105 transition-transform duration-200">
              <div className="w-full h-full bg-[#101B2D] rounded-[10px] flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-teal-400 rounded-full border-2 border-[#101B2D]"></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  FIX<span className="text-[#1769E0]">MATE</span>
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-[#1769E0]/20 text-[#1769E0] rounded border border-[#1769E0]/30">
                  AI PRO
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-400 tracking-wide hidden sm:block">
                Diagnose Smart. Repair Right.
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-white bg-[#1769E0]/20 border border-[#1769E0]/40 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-[#16243C]'
                  }`}
                >
                  {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-[#20BFA9]' : 'text-slate-400'}`} />}
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-gradient-to-r from-[#1769E0] to-[#20BFA9] text-white">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#20BFA9] rounded-full shadow-[0_0_8px_#20BFA9]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action buttons */}
          <div className="hidden md:flex items-center gap-3">
            {/* Quick Diagnose CTA */}
            <button
              onClick={() => handleNavClick('diagnosis')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] shadow-md shadow-[#1769E0]/25 hover:shadow-lg hover:shadow-[#1769E0]/40 transition-all duration-200"
            >
              <Sparkles className="w-4 h-4 text-teal-300 animate-spin-slow" />
              <span>Diagnose Device</span>
            </button>

            {/* Dashboard portal button */}
            <button
              onClick={() => handleNavClick(getDashboardTarget())}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                currentView === getDashboardTarget()
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                  : 'bg-[#16243C] text-slate-200 border-[#243B60] hover:bg-[#1D2F4E] hover:border-[#1769E0]/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-[#20BFA9]" />
              <span>{getDashboardLabel()}</span>
            </button>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => handleNavClick('diagnosis')}
              className="p-2 rounded-lg bg-[#1769E0] text-white text-xs font-semibold flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Diagnose</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#16243C] border border-[#243B60] text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#243B60] bg-[#101B2D] px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-4 duration-200">
          <div className="text-xs font-semibold text-slate-400 px-3 uppercase tracking-wider mb-2">
            Navigation
          </div>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-[#1769E0]/20 text-white border border-[#1769E0]/40'
                    : 'text-slate-300 hover:bg-[#16243C]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {Icon && <Icon className="w-4 h-4 text-teal-400" />}
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1769E0] text-white font-bold">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 border-t border-[#243B60]/60 space-y-2">
            <button
              onClick={() => handleNavClick(getDashboardTarget())}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#16243C] border border-[#243B60] text-sm font-semibold text-teal-300"
            >
              <div className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                <span>{getDashboardLabel()}</span>
              </div>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex items-center justify-between text-xs text-slate-400 px-1">
              <span>Persona: <strong className="text-white capitalize">{userRole}</strong></span>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="text-[#1769E0] hover:underline font-semibold"
              >
                Change Role
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
