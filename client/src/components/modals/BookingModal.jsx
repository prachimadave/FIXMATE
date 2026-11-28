import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { createBooking, technicianMatchesCategory } from '../../services/api';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  Sparkles,
  Lock,
  User,
  Phone,
  Mail,
  Copy,
  Check,
  ArrowRight,
  ArrowLeft,
  Wrench,
  Star,
  Award,
  ChevronDown,
  FileCheck
} from 'lucide-react';

export default function BookingModal() {
  const {
    isBookingModalOpen,
    setIsBookingModalOpen,
    selectedTechnician,
    setSelectedTechnician,
    activeDiagnosis,
    currentUser,
    technicians,
    addBookingToList,
    setCurrentView,
    setIsNewPassportModalOpen,
    showToast
  } = useApp();

  // Wizard Steps: 1: Device & Problem, 2: Schedule & Customer Info, 3: Review & Escrow, 'confirmed': Confirmation Page
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [errors, setErrors] = useState({});

  // Form Fields
  const [deviceCategory, setDeviceCategory] = useState('Electronics');
  const [deviceModel, setDeviceModel] = useState('');
  const [notes, setNotes] = useState('');
  const [serviceType, setServiceType] = useState('Doorstep On-Site Service');

  // Customer Contact Fields (Requirement 3)
  const [customerName, setCustomerName] = useState(currentUser?.name || 'Alex Rivera');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '+1 (555) 234-8971');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || 'alex.rivera@example.com');
  const [address, setAddress] = useState(currentUser?.address || '742 Evergreen Terrace, Suite 4B');

  // Schedule Fields (Requirement 2)
  const today = new Date();
  const todayISO = today.toISOString().split('T')[0];
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().split('T')[0];
  const in2Days = new Date(today);
  in2Days.setDate(in2Days.getDate() + 2);
  const in2DaysISO = in2Days.toISOString().split('T')[0];

  const [scheduledDate, setScheduledDate] = useState(tomorrowISO);
  const [scheduledSlot, setScheduledSlot] = useState('02:00 PM - 04:00 PM');

  // Available Time Slots
  const timeSlots = [
    { slot: '09:00 AM - 11:00 AM', label: '09:00 AM - 11:00 AM', period: 'Morning Slot' },
    { slot: '11:00 AM - 01:00 PM', label: '11:00 AM - 01:00 PM', period: 'Midday Slot' },
    { slot: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM', period: 'Afternoon Slot' },
    { slot: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM', period: 'Late Afternoon' },
    { slot: '06:00 PM - 08:00 PM', label: '06:00 PM - 08:00 PM', period: 'Evening Slot' }
  ];

  // Prefill details from activeDiagnosis
  useEffect(() => {
    if (activeDiagnosis) {
      if (activeDiagnosis.suggestedRepairCategory) {
        setDeviceCategory(activeDiagnosis.suggestedRepairCategory);
      }
      if (activeDiagnosis.deviceIdentified) {
        setDeviceModel(activeDiagnosis.deviceIdentified);
      } else if (activeDiagnosis.deviceModel) {
        setDeviceModel(activeDiagnosis.deviceModel);
      }

      const parts = activeDiagnosis.damagedComponents?.map(c => c.component).join(', ');
      const text = parts
        ? `Diagnosed Faults: ${parts}. ${activeDiagnosis.summary || ''}`
        : (activeDiagnosis.summary || activeDiagnosis.problemText || 'Physical inspection and hardware service requested.');
      if (text) setNotes(text);
    }
  }, [activeDiagnosis]);

  // Sync profile info if changed
  useEffect(() => {
    if (currentUser) {
      if (currentUser.name && !customerName) setCustomerName(currentUser.name);
      if (currentUser.phone && !customerPhone) setCustomerPhone(currentUser.phone);
      if (currentUser.email && !customerEmail) setCustomerEmail(currentUser.email);
      if (currentUser.address && !address) setAddress(currentUser.address);
    }
  }, [currentUser]);

  // Reset modal state on close/open
  const handleClose = () => {
    setIsBookingModalOpen(false);
    setTimeout(() => {
      setStep(1);
      setConfirmedBooking(null);
      setErrors({});
    }, 200);
  };

  if (!isBookingModalOpen || !selectedTechnician) return null;

  // Other available specialists strictly for this device category (Requirement 1)
  const categorySpecialists = (technicians || []).filter(t => 
    technicianMatchesCategory(t, deviceCategory)
  );

  // Estimated charges
  const estimatedChargesDisplay = activeDiagnosis?.indicativeCostRange?.formatted ||
    (activeDiagnosis?.indicativeCostRange ? `$${activeDiagnosis.indicativeCostRange.min} - $${activeDiagnosis.indicativeCostRange.max}` : null) ||
    selectedTechnician.indicativeFee ||
    "$85 - $160";

  // Step 1 validation
  const validateStep1 = () => {
    const errs = {};
    if (!deviceModel.trim()) errs.deviceModel = "Please enter the specific device model.";
    if (!notes.trim()) errs.notes = "Please provide or confirm the diagnosed problem description.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 2 validation (Demo friendly: accepts sample data)
  const validateStep2 = () => {
    const errs = {};
    if (!customerName.trim()) errs.customerName = "Customer name is required.";
    const cleanDigits = customerPhone.replace(/\D/g, "");
    if (!customerPhone.trim() || cleanDigits.length < 3) {
      errs.customerPhone = "Sample phone number is required (at least 3 digits).";
    }
    if (!address.trim()) errs.address = "Service address is required (sample address accepted).";
    if (!scheduledDate) errs.scheduledDate = "Please select a date.";
    if (!scheduledSlot) errs.scheduledSlot = "Please choose an appointment time window.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit Booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep1() || !validateStep2()) {
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerId: currentUser?.id || 'cust-1',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim() || 'customer@example.com',
        customerPhone: customerPhone.trim(),
        deviceCategory,
        deviceModel: deviceModel.trim(),
        technicianId: selectedTechnician.id,
        issueSummary: notes.trim(),
        serviceType,
        address: address.trim(),
        scheduledDate,
        scheduledSlot,
        estimatedCost: estimatedChargesDisplay
      };

      const newBooking = await createBooking(payload);
      addBookingToList(newBooking);
      setConfirmedBooking(newBooking);
      setStep('confirmed');
    } catch (err) {
      showToast(err.message || 'Failed to complete booking', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!confirmedBooking?.id) return;
    navigator.clipboard.writeText(confirmedBooking.id);
    setCopiedId(true);
    showToast('Booking ID copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-3xl bg-[#16243C] border border-[#243B60] p-5 sm:p-7 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        
        {/* Demo Mode Notice Banner */}
        <div className="mb-4 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-[11px] text-amber-200">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span><strong>DEMO BOOKING MODE:</strong> Real payments disabled. Simulated escrow evaluation only.</span>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
            $0.00 REAL CHARGES
          </span>
        </div>

        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#243B60] mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-teal-400 font-mono tracking-wider uppercase">
                {step === 'confirmed' ? 'DEMO BOOKING CONFIRMED' : `DEMO WIZARD: STEP ${step} OF 3`}
              </span>
              <span className="text-[11px] text-slate-400">· Simulated Escrow Protection</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              {step === 'confirmed' ? 'Demo Appointment Scheduled' : `Demo Booking: ${selectedTechnician.name}`}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl bg-[#101B2D] text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: Device Category, Model & Diagnosed Problem (Requirements 1 & 4) */}
        {step === 1 && (
          <div className="space-y-4 text-xs">
            
            {/* Matched Technician Profile Card (Requirement 1) */}
            <div className="p-3.5 rounded-2xl bg-[#101B2D] border border-[#243B60]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={selectedTechnician.avatar}
                      alt={selectedTechnician.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#1769E0]"
                    />
                    {selectedTechnician.verified && (
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-teal-400 text-[#101B2D] flex items-center justify-center">
                        <ShieldCheck className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm">{selectedTechnician.name}</h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        {selectedTechnician.badge || 'Verified Specialist'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      {selectedTechnician.specialization}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-300">
                      <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                        <Star className="w-3 h-3 fill-amber-400" />
                        {selectedTechnician.rating}
                      </span>
                      <span>·</span>
                      <span>{selectedTechnician.experience}</span>
                      <span>·</span>
                      <span className="text-emerald-400">{selectedTechnician.availability}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Allow selecting alternative matched specialist if available (Requirement 1) */}
              {categorySpecialists.length > 1 && (
                <div className="mt-3 pt-3 border-t border-[#243B60]/70 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Switch Matched Specialist:</span>
                  <div className="flex items-center gap-1.5">
                    {categorySpecialists.map((tech) => (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() => setSelectedTechnician(tech)}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-medium ${
                          selectedTechnician.id === tech.id
                            ? 'bg-[#1769E0] text-white shadow-sm'
                            : 'bg-[#16243C] text-slate-300 hover:text-white'
                        }`}
                      >
                        {tech.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Device Category & Model (Requirement 4) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Device Category</label>
                <div className="px-3.5 py-2.5 rounded-xl bg-[#101B2D] border border-[#243B60] text-teal-300 font-bold flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>{deviceCategory}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Device Model <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => {
                    setDeviceModel(e.target.value);
                    if (errors.deviceModel) setErrors(prev => ({ ...prev, deviceModel: null }));
                  }}
                  placeholder="e.g. Samsung Double Door Inverter, iPhone 14 Pro..."
                  className={`w-full bg-[#101B2D] border rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-colors ${
                    errors.deviceModel ? 'border-rose-500' : 'border-[#243B60] focus:border-[#1769E0]'
                  }`}
                />
                {errors.deviceModel && (
                  <p className="text-rose-400 text-[10px] mt-1">{errors.deviceModel}</p>
                )}
              </div>
            </div>

            {/* Service Mode Selection */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Preferred Service Mode</label>
              <div className="grid grid-cols-2 gap-3">
                {['Doorstep On-Site Service', 'Workbench Express Drop-off'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setServiceType(mode)}
                    className={`p-3 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      serviceType === mode
                        ? 'bg-[#1769E0] text-white border-[#1769E0] shadow-sm'
                        : 'bg-[#101B2D] text-slate-300 border-[#243B60] hover:bg-[#121E32]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnosed Problem & Notes (Requirement 4) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">
                  Diagnosed Problem & Symptoms <span className="text-rose-400">*</span>
                </label>
                <span className="text-[10px] text-teal-400 font-mono">From AI Diagnostic Telemetry</span>
              </div>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (errors.notes) setErrors(prev => ({ ...prev, notes: null }));
                }}
                placeholder="Describe symptoms, diagnosed component faults, error codes..."
                className={`w-full bg-[#101B2D] border rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none transition-colors leading-relaxed ${
                  errors.notes ? 'border-rose-500' : 'border-[#243B60] focus:border-[#1769E0]'
                }`}
              />
              {errors.notes && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.notes}</p>
              )}
            </div>

            {/* Action */}
            <div className="pt-3 border-t border-[#243B60] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#1769E0]/20"
              >
                <span>Continue to Schedule & Address</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Customer Info, Date & Available Slot (Requirements 2 & 3) */}
        {step === 2 && (
          <div className="space-y-4 text-xs">
            
            {/* Customer Details (Requirement 3: Demo friendly, no real customer info required) */}
            <div className="p-4 rounded-2xl bg-[#101B2D] border border-[#243B60] space-y-3">
              <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-teal-400" />
                  <span>Customer Contact & Service Location</span>
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerName('Alex Rivera (Demo)');
                    setCustomerPhone('+1 (555) 019-2834');
                    setCustomerEmail('demo.customer@fixmate.test');
                    setAddress('742 Evergreen Terrace, Suite 4B (Demo Address)');
                    if (showToast) showToast('Filled sample customer details!', 'info');
                    setErrors({});
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#16243C] hover:bg-[#1D2F4E] border border-teal-500/40 text-teal-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                  title="Click to automatically fill sample demonstration details"
                >
                  <Sparkles className="w-3 h-3 text-teal-400" />
                  <span>Fill Demo Details</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Customer Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName) setErrors(prev => ({ ...prev, customerName: null }));
                    }}
                    placeholder="e.g. Alex Rivera"
                    className={`w-full bg-[#16243C] border rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-colors ${
                      errors.customerName ? 'border-rose-500' : 'border-[#243B60] focus:border-[#1769E0]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-rose-400 text-[10px] mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Phone Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (errors.customerPhone) setErrors(prev => ({ ...prev, customerPhone: null }));
                    }}
                    placeholder="e.g. +1 (555) 234-8971"
                    className={`w-full bg-[#16243C] border rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-colors ${
                      errors.customerPhone ? 'border-rose-500' : 'border-[#243B60] focus:border-[#1769E0]'
                    }`}
                  />
                  {errors.customerPhone && (
                    <p className="text-rose-400 text-[10px] mt-1">{errors.customerPhone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Service Address (Doorstep Location) <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors(prev => ({ ...prev, address: null }));
                  }}
                  placeholder="Street address, apartment or suite #, neighborhood/area..."
                  className={`w-full bg-[#16243C] border rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none transition-colors ${
                    errors.address ? 'border-rose-500' : 'border-[#243B60] focus:border-[#1769E0]'
                  }`}
                />
                {errors.address && (
                  <p className="text-rose-400 text-[10px] mt-1">{errors.address}</p>
                )}
              </div>
            </div>

            {/* Date & Slot Selection (Requirement 2) */}
            <div className="p-4 rounded-2xl bg-[#101B2D] border border-[#243B60] space-y-3">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-400" />
                <span>Appointment Date & Time Window</span>
              </h5>

              {/* Date Input + Presets */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Select Date <span className="text-rose-400">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {[
                    { label: 'Today (Express)', val: todayISO },
                    { label: 'Tomorrow', val: tomorrowISO },
                    { label: 'In 2 Days', val: in2DaysISO }
                  ].map((p) => (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => setScheduledDate(p.val)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        scheduledDate === p.val
                          ? 'bg-[#1769E0] text-white shadow-sm'
                          : 'bg-[#16243C] text-slate-300 hover:text-white border border-[#243B60]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <input
                  type="date"
                  min={todayISO}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-[#16243C] border border-[#243B60] rounded-xl px-3.5 py-2 text-white text-xs focus:outline-none focus:border-[#1769E0]"
                />
                {errors.scheduledDate && (
                  <p className="text-rose-400 text-[10px] mt-1">{errors.scheduledDate}</p>
                )}
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Available Time Slot <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {timeSlots.map((ts) => {
                    const isSelected = scheduledSlot === ts.slot;
                    return (
                      <button
                        key={ts.slot}
                        type="button"
                        onClick={() => setScheduledSlot(ts.slot)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#1769E0] border-[#1769E0] text-white shadow-md'
                            : 'bg-[#16243C] border-[#243B60] text-slate-300 hover:text-white hover:bg-[#1a2d4b]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Clock className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-teal-400'}`} />
                          <span className="font-semibold text-xs">{ts.label}</span>
                        </div>
                        <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                          {ts.period}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.scheduledSlot && (
                  <p className="text-rose-400 text-[10px] mt-1">{errors.scheduledSlot}</p>
                )}
              </div>

              {/* Live Technician Availability Indicator */}
              <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center gap-2.5 text-teal-200">
                <Clock className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="text-[11px] font-medium leading-tight">
                  {selectedTechnician.name}: {selectedTechnician.availability}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#243B60] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl bg-[#101B2D] text-slate-300 hover:text-white font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#1769E0]/20"
              >
                <span>Review & Confirm Charges</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Estimated Service Charges (Requirement 5 & 7) */}
        {step === 3 && (
          <div className="space-y-4 text-xs">
            
            {/* Escrow Shield Protection Banner (Demo Mode) */}
            <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider">
                    Simulated Escrow Protection (Demo Mode)
                  </h4>
                  <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded font-mono font-bold">
                    $0.00 REAL CHARGES
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Live payment gateways are disabled in this demonstration build. Simulated escrow authorizes this appointment with sample data and zero actual charges.
                </p>
              </div>
            </div>

            {/* Comprehensive Appointment & Charges Breakdown (Requirement 4 & 5) */}
            <div className="bg-[#101B2D] p-4 sm:p-5 rounded-2xl border border-[#243B60] space-y-3">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider pb-2 border-b border-[#243B60]">
                Appointment & Diagnostic Summary
              </h5>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Assigned Specialist:</span>
                  <span className="text-white font-bold">{selectedTechnician.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Specialization:</span>
                  <span className="text-white font-bold truncate block">{selectedTechnician.specialization}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Device Category:</span>
                  <span className="text-teal-300 font-bold">{deviceCategory}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Device Model:</span>
                  <span className="text-white font-bold">{deviceModel}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Scheduled Date:</span>
                  <span className="text-white font-bold">{scheduledDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Time Window:</span>
                  <span className="text-white font-bold">{scheduledSlot}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#243B60]/70 text-xs">
                <span className="text-slate-400 block text-[11px]">Service Location:</span>
                <span className="text-white font-medium">{address}</span>
              </div>

              <div className="pt-2 border-t border-[#243B60]/70 text-xs">
                <span className="text-slate-400 block text-[11px]">Diagnosed Problem:</span>
                <p className="text-slate-300 text-[11px] leading-relaxed mt-0.5 line-clamp-2">
                  {notes}
                </p>
              </div>

              {/* Estimated Charges Card (Requirement 5) */}
              <div className="mt-3 p-3.5 rounded-xl bg-[#16243C] border border-[#243B60]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Indicative Diagnostic & Repair Band:</span>
                  <span className="text-teal-400 font-mono font-bold text-sm">
                    {estimatedChargesDisplay}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-[#243B60]/60">
                  <span>Payment Gateway:</span>
                  <span className="text-emerald-400 font-medium">Disabled (Simulated $0.00 Transaction)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#243B60] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-[#101B2D] text-slate-300 hover:text-white font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleBookingSubmit}
                disabled={submitting}
                className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-300 hover:to-emerald-400 text-[#101B2D] font-extrabold shadow-lg shadow-teal-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-[#101B2D]" />
                    <span>Securing Demo Booking...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#101B2D]" />
                    <span>Confirm Demo Booking (Simulated Escrow)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Booking Confirmation Page with Unique Booking ID (Requirement 6) */}
        {step === 'confirmed' && confirmedBooking && (
          <div className="space-y-4 py-2 text-xs text-center animate-in zoom-in-95 duration-300">
            
            {/* Success Shield Icon */}
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center mx-auto mb-2 text-emerald-400">
              <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
            </div>

            <div>
              <span className="text-[10px] font-bold text-teal-400 font-mono tracking-widest uppercase">
                DEMO BOOKING CONFIRMED · SIMULATED TRANSACTION
              </span>
              <h4 className="text-xl sm:text-2xl font-bold text-white mt-1">
                Demo Appointment Scheduled & Escrow Simulated
              </h4>
              <p className="text-xs text-slate-300 max-w-md mx-auto mt-1 leading-relaxed">
                This booking has been saved to the demo database. You can track its live lifecycle progression in the Customer Dashboard or manage it in the Technician Portal.
              </p>
            </div>

            {/* Demo Transaction Notice Pill */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] text-left">
              <strong>Demo Environment:</strong> Zero real payments were charged. Live commercial processing is disabled.
            </div>

            {/* Unique Booking ID Card (Requirement 6) */}
            <div className="p-4 rounded-2xl bg-[#101B2D] border-2 border-teal-500/50 max-w-sm mx-auto shadow-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                UNIQUE BOOKING TRACKING ID
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-black text-teal-300 tracking-wider">
                  {confirmedBooking.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="p-1.5 rounded-lg bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Copy Booking ID"
                >
                  {copiedId ? <Check className="w-4 h-4 text-teal-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Booking Details Card */}
            <div className="p-4 rounded-2xl bg-[#101B2D] border border-[#243B60] text-left space-y-2 text-xs">
              <div className="flex justify-between pb-2 border-b border-[#243B60]/70">
                <span className="text-slate-400">Assigned Specialist:</span>
                <span className="text-white font-bold">{confirmedBooking.technicianName}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#243B60]/70">
                <span className="text-slate-400">Appointment Window:</span>
                <span className="text-white font-bold">{confirmedBooking.scheduledDate} ({confirmedBooking.scheduledSlot})</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#243B60]/70">
                <span className="text-slate-400">Device & Problem:</span>
                <span className="text-white font-bold">{confirmedBooking.deviceModel} ({confirmedBooking.deviceCategory})</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#243B60]/70">
                <span className="text-slate-400">Service Address:</span>
                <span className="text-white font-medium truncate max-w-[220px]">{confirmedBooking.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Escrow Authorized Charges:</span>
                <span className="text-teal-400 font-mono font-bold">{confirmedBooking.estimatedCost}</span>
              </div>
            </div>

            {/* Action Buttons (Requirement 6 & 8) */}
            <div className="pt-3 border-t border-[#243B60] flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  setCurrentView('customer-dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white font-bold transition-all shadow-md shadow-[#1769E0]/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-teal-300" />
                <span>View in Customer Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  setIsNewPassportModalOpen(true);
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#101B2D] hover:bg-[#16243C] border border-[#243B60] text-teal-300 font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>Save to Digital Passport</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
