import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, User, Wrench, ShieldCheck, Check, ArrowRight, Sparkles } from 'lucide-react';

export default function AuthRoleModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    userRole,
    switchRole,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('switch'); // switch, register
  const [regRole, setRegRole] = useState('customer');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');

  if (!isAuthModalOpen) return null;

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      showToast('Please fill in your name and email', 'warning');
      return;
    }
    switchRole(regRole);
    showToast(`Welcome to FIXMATE, ${regName}! Enrolled as ${regRole}.`, 'success');
    setIsAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl relative">
        
        {/* Close Button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-6 right-6 p-1.5 rounded-xl bg-[#101B2D] text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <span className="text-xs font-bold text-teal-400 font-mono uppercase tracking-wider">
            PORTAL ACCESS & AUTHENTICATION
          </span>
          <h3 className="text-2xl font-bold text-white mt-1">Select Active Persona</h3>
          <p className="text-xs text-slate-400 mt-1">
            Test FIXMATE under any platform role with complete state persistence.
          </p>
        </div>

        {/* Role options */}
        <div className="space-y-3">
          {[
            {
              id: 'customer',
              label: 'Customer Persona',
              sub: 'Alex Rivera · View bookings & digital passports',
              icon: User,
              color: 'text-[#1769E0]'
            },
            {
              id: 'technician',
              label: 'Technician Persona',
              sub: 'Marcus Vance · Accept jobs, update phases & track earnings',
              icon: Wrench,
              color: 'text-teal-400'
            },
            {
              id: 'admin',
              label: 'Platform Administrator',
              sub: 'Oversee metrics, approve technicians & arbitrate disputes',
              icon: ShieldCheck,
              color: 'text-amber-400'
            }
          ].map((role) => (
            <button
              key={role.id}
              onClick={() => {
                switchRole(role.id);
                setIsAuthModalOpen(false);
              }}
              className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                userRole === role.id
                  ? 'bg-[#1769E0]/20 border-[#1769E0] text-white shadow-md'
                  : 'bg-[#101B2D] border-[#243B60] text-slate-300 hover:bg-[#121E32]'
              }`}
            >
              <div className="flex items-center gap-3">
                <role.icon className={`w-5 h-5 ${role.color}`} />
                <div>
                  <h4 className="text-xs font-bold text-white">{role.label}</h4>
                  <p className="text-[11px] text-slate-400">{role.sub}</p>
                </div>
              </div>
              {userRole === role.id && (
                <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
