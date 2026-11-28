import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Wrench,
  ShieldCheck,
  Cpu,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
  Mail,
  Smartphone,
  Laptop,
  Wind,
  Refrigerator,
  Disc,
  Tv,
  Microwave,
  Droplets,
  Flame,
  Blender,
  Home,
  Heart
} from 'lucide-react';

export default function Footer() {
  const { setCurrentView, startDiagnosisWithPreset, apiHealth, showToast } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast('Please provide a valid email address', 'warning');
      return;
    }
    setSubscribed(true);
    showToast('Subscribed to FIXMATE Hardware Advisory & Tips!', 'success');
    setNewsletterEmail('');
  };

  const navTo = (view) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#09101C] border-t border-[#243B60]/80 text-slate-400">
      {/* Demo Mode Notice Callout */}
      <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2.5 text-xs text-amber-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>
              <strong>FIXMATE Interactive Demonstration Environment:</strong> All technician profiles, bookings, diagnosis reports, and financial escrow authorizations are simulated sample data. Live commercial payments are disabled.
            </span>
          </div>
          <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 shrink-0">
            Evaluation Build
          </span>
        </div>
      </div>

      {/* Upper banner: Guarantees & Trust Bar */}
      <div className="border-b border-[#243B60]/40 bg-[#0E1726]/60 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1769E0]/15 border border-[#1769E0]/30 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-[#1769E0]" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">AI-Powered Triage</h4>
              <p className="text-xs text-slate-400">Instant component symptom isolation</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">100% Verified Techs</h4>
              <p className="text-xs text-slate-400">Audited licenses, skills & background</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">FIXMATE Escrow Shield</h4>
              <p className="text-xs text-slate-400">Funds released only upon satisfactory fix</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">90-Day Parts Warranty</h4>
              <p className="text-xs text-slate-400">Digital Repair Passport tracking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1769E0] to-[#20BFA9] p-0.5 shadow-md shadow-[#1769E0]/20 flex items-center justify-center">
                <div className="w-full h-full bg-[#101B2D] rounded-[10px] flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="font-heading text-2xl font-black tracking-tight text-white">
                FIX<span className="text-[#1769E0]">MATE</span>
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              <strong className="text-white">Diagnose Smart. Repair Right.</strong>
              <br />
              FIXMATE connects consumers with intelligent AI root-cause diagnosis and top-tier certified repair technicians for home appliances and modern consumer electronics.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Hardware Health Bulletin
              </h5>
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#16243C] border border-[#243B60] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Join
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-teal-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Subscribed successfully!
                </p>
              )}
            </div>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Repair Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('mobile-tablet')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#1769E0]" />
                  <span>Mobile & Tablet</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('laptop-computer')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Laptop className="w-3.5 h-3.5 text-[#1769E0]" />
                  <span>Laptop & Computer</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('tv-smart-tv')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Tv className="w-3.5 h-3.5 text-amber-400" />
                  <span>TV & Smart TV</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('refrigerator')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Refrigerator className="w-3.5 h-3.5 text-teal-400" />
                  <span>Refrigerator</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('washing-machine')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Disc className="w-3.5 h-3.5 text-purple-400" />
                  <span>Washing Machine</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('ac')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Wind className="w-3.5 h-3.5 text-teal-400" />
                  <span>Air Conditioner (AC)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('microwave-oven')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Microwave className="w-3.5 h-3.5 text-amber-400" />
                  <span>Microwave Oven</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('water-purifier')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Water Purifier</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('geyser')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  <span>Geyser</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('mixer-grinder')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Blender className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mixer & Grinder</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => startDiagnosisWithPreset('other-appliances')}
                  className="hover:text-white flex items-center gap-2 transition-colors text-left"
                >
                  <Home className="w-3.5 h-3.5 text-slate-400" />
                  <span>Other Home Appliances</span>
                </button>
              </li>
            </ul>
          </div>

          {/* AI Tools & Features */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              AI Tools & Services
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => navTo('diagnosis')} className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <Sparkles className="w-3 h-3 text-teal-400" />
                  <span>AI Repair Assistant</span>
                </button>
              </li>
              <li>
                <button onClick={() => navTo('diagnosis')} className="hover:text-white transition-colors">
                  Visual Image Analyzer
                </button>
              </li>
              <li>
                <button onClick={() => navTo('calculator')} className="hover:text-white transition-colors">
                  Repair vs. Replace Calculator
                </button>
              </li>
              <li>
                <button onClick={() => navTo('passport-detail')} className="hover:text-white transition-colors">
                  Digital Repair Passport
                </button>
              </li>
              <li>
                <button onClick={() => navTo('marketplace')} className="hover:text-white transition-colors">
                  Smart Tech Matcher
                </button>
              </li>
              <li>
                <button onClick={() => navTo('customer-dashboard')} className="hover:text-white transition-colors">
                  Live Repair Tracker
                </button>
              </li>
            </ul>
          </div>

          {/* Platform Portals */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Portals & Trust
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => navTo('customer-dashboard')} className="hover:text-white transition-colors">
                  Customer Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navTo('technician-dashboard')} className="hover:text-white transition-colors text-teal-300">
                  Technician Workbench Portal
                </button>
              </li>
              <li>
                <button onClick={() => navTo('admin-dashboard')} className="hover:text-white transition-colors text-amber-300">
                  Admin Platform Control
                </button>
              </li>
              <li>
                <span className="block text-slate-500 pt-2 font-mono text-[11px]">
                  Safety Standards: EPA 608 · IEEE 1680 · IPC-A-610
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#243B60]/50 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>© 2026 FIXMATE Technologies Inc. All rights reserved.</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              Made for Right-to-Repair <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-400">
              Legal Disclaimer: Indicative AI diagnoses are based on failure models. Physical disassembly confirms final fault.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
