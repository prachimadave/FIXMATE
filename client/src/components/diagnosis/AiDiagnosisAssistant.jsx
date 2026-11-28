import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { runDiagnosis, matchTechnicians } from '../../services/api';
import SmartDiagnosisChat from './SmartDiagnosisChat';
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Wrench,
  DollarSign,
  ArrowRight,
  RefreshCw,
  Info,
  CalendarCheck,
  Calculator,
  X,
  FileCheck,
  Activity,
  Layers,
  ChevronRight,
  Eye,
  Camera,
  Smartphone,
  Laptop,
  Tv,
  Refrigerator,
  Disc,
  Wind,
  Microwave,
  Droplets,
  Flame,
  Blender,
  Home,
  MessageSquare
} from 'lucide-react';

export default function AiDiagnosisAssistant() {
  const {
    categories,
    diagnosisPrefill,
    setDiagnosisPrefill,
    openBookingForTechnician,
    setCurrentView,
    showToast,
    apiHealth
  } = useApp();

  // Form states
  const [diagnosticMode, setDiagnosticMode] = useState('chat'); // 'chat' | 'scanner'
  const [selectedCategory, setSelectedCategory] = useState('mobile-tablet');
  const [deviceModel, setDeviceModel] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState(0);

  // Results state
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [matchedTechs, setMatchedTechs] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const fileInputRef = useRef(null);
  const resultRef = useRef(null);

  // Apply prefill if navigated from category card or hero search
  useEffect(() => {
    if (diagnosisPrefill) {
      if (diagnosisPrefill.category) setSelectedCategory(diagnosisPrefill.category.toLowerCase());
      if (diagnosisPrefill.model) setDeviceModel(diagnosisPrefill.model);
      if (diagnosisPrefill.issue) setProblemDescription(diagnosisPrefill.issue);
    }
  }, [diagnosisPrefill]);

  // Image upload handler
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG, JPG, WebP)', 'warning');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      showToast('Image size should be less than 8MB', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
      setUploadedImage(reader.result);
      showToast('Device image attached for visual inspection', 'info');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Submit diagnosis
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!problemDescription.trim() && !uploadedImage) {
      showToast('Please describe the symptom or upload a device photo', 'warning');
      return;
    }

    setIsAnalyzing(true);
    setAnalyzingStep(1);

    // Multi-stage visual progression
    const t1 = setTimeout(() => setAnalyzingStep(2), 700);
    const t2 = setTimeout(() => setAnalyzingStep(3), 1400);

    try {
      const payload = {
        category: selectedCategory,
        model: deviceModel,
        description: problemDescription,
        imageBase64: uploadedImage,
        mimeType: 'image/jpeg'
      };

      const result = await runDiagnosis(payload);
      setDiagnosisResult(result);

      // Load matching technicians
      setLoadingMatches(true);
      const matches = await matchTechnicians(result.suggestedRepairCategory, result.urgencyLevel);
      setMatchedTechs(matches);
      setLoadingMatches(false);

      showToast('AI hardware diagnosis completed successfully!', 'success');

      // Scroll to results
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } catch (err) {
      showToast(err.message || 'Diagnosis failed. Please try again.', 'error');
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsAnalyzing(false);
      setAnalyzingStep(0);
    }
  };

  // Preset symptom chips based on category (all 11 categories supported)
  const symptomPresets = {
    'mobile-tablet': [
      "Front glass cracked & touch unresponsive",
      "Battery drains rapidly or phone shuts off at 20%",
      "No charging indication or loose lightning/USB-C port",
      "Screen displays vertical green/purple lines",
      "Liquid spilled into speaker grill / muffled audio"
    ],
    mobile: [
      "Front glass cracked & touch unresponsive",
      "Battery drains rapidly or phone shuts off at 20%",
      "No charging indication or loose lightning/USB-C port",
      "Screen displays vertical green/purple lines"
    ],
    'laptop-computer': [
      "Liquid spill over keyboard; power shuts off",
      "Loud grinding fan noise & thermal overheating",
      "Screen remains black but fan spins & LEDs light up",
      "Blue screen (BSOD) crashing on intensive apps",
      "Broken display hinge or cracked chassis"
    ],
    laptop: [
      "Liquid spill over keyboard; power shuts off",
      "Loud grinding fan noise & thermal overheating",
      "Screen remains black but fan spins & LEDs light up",
      "Blue screen (BSOD) crashing on intensive apps"
    ],
    'tv-smart-tv': [
      "Sound plays clearly but display panel is totally black",
      "Horizontal or vertical color lines across panel",
      "Backlight flickers or turns off after 5 minutes",
      "Standby power light blinks error code; TV won't boot",
      "HDMI input ports show 'No Signal' on all devices"
    ],
    television: [
      "Sound plays clearly but display panel is totally black",
      "Horizontal or vertical color lines across panel",
      "Backlight flickers or turns off after 5 minutes"
    ],
    refrigerator: [
      "Freezer is freezing but fresh food section is warm",
      "Excessive solid frost buildup on freezer back panel",
      "Continuous clicking sound from rear compressor",
      "Puddle of water collecting beneath vegetable crisper",
      "Compressor runs continuously without cycling off"
    ],
    'washing-machine': [
      "Drum refuses to spin or agitate during cycle",
      "Violent banging / vibration during high spin speed",
      "Water will not drain from drum (drain error)",
      "Door lock will not open at completion of wash",
      "Water leak from bottom front base"
    ],
    ac: [
      "Indoor unit blowing room-temperature air (no cooling)",
      "Outdoor compressor makes loud clicking noise and stalls",
      "Water overflowing / dripping down inside wall",
      "Error code blinking on indoor unit display",
      "Unpleasant burning electrical odor when turned on"
    ],
    'microwave-oven': [
      "Microwave runs but food remains completely cold",
      "Visible sparks / arcing near mica waveguide plate",
      "Turntable glass tray refuses to rotate",
      "Door latch error / shuts off when door closes",
      "Touchpad keypad buttons unresponsive"
    ],
    'water-purifier': [
      "Continuous water leakage from bottom base",
      "Purified water flow is a slow trickle",
      "Foul taste, bad odor or high TDS reading",
      "Booster pump vibrating loudly with humming sound",
      "Auto-cutoff failed: reject wastewater runs continuously"
    ],
    geyser: [
      "Water not heating at all despite switch ON",
      "Geyser immediately trips home MCB / earth leakage",
      "Continuous water dripping from pressure relief valve",
      "Hot water pressure is extremely low / vapor lock",
      "Water overheating with scalding hot steam"
    ],
    'mixer-grinder': [
      "Motor hums loudly but jar blade does not spin",
      "Red overload trip button on bottom base keeps tripping",
      "Motor coupler teeth stripped / slipping under load",
      "Heavy burning smell and orange sparks from base",
      "Liquid leaking into motor socket from jar base"
    ],
    'other-appliances': [
      "Induction cooktop displays error code E0 / E1",
      "Air purifier filter indicator stuck / fan won't change speed",
      "Vacuum cleaner lost suction with high-pitched motor whine",
      "Appliance will not power on / dead electrical response",
      "Power cord has intermittent connection near plug"
    ]
  };

  const currentPresets = symptomPresets[selectedCategory] || symptomPresets['mobile-tablet'] || symptomPresets.mobile;

  return (
    <div className="py-10 lg:py-16 bg-[#101B2D] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Assistant Header & Mode Indicator */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16243C] border border-[#243B60] text-xs font-semibold text-slate-200 shadow-sm mb-4">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>Interactive AI Diagnostic Studio</span>
            <span className="text-slate-500">|</span>
            <span className="text-teal-400 font-mono text-[11px]">
              {apiHealth?.aiEngine || "Knowledge Base Mode"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white tracking-tight leading-tight">
            AI Smart Diagnosis
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3">
            Diagnose device problems interactively through our smart conversational AI, or use the instant multi-point photo scanner to isolate software vs hardware faults with step-by-step solutions.
          </p>

          {/* AI Mode Transparency Card */}
          <div className="mt-4 p-3 rounded-xl bg-[#16243C]/60 border border-[#243B60] text-xs text-slate-400 flex items-center justify-center gap-2">
            <Info className="w-4 h-4 text-[#1769E0] shrink-0" />
            <span>
              {apiHealth?.hasGeminiKey 
                ? "Live Google Gemini 1.5 Flash multimodal active with server-side key protection."
                : "Certified FIXMATE Knowledge Base active. Realistic indicative estimates without simulated hallucinations."}
            </span>
          </div>
        </div>

        {/* Diagnostic Mode Switcher Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-[#16243C] border border-[#243B60] shadow-xl">
            <button
              type="button"
              onClick={() => setDiagnosticMode('chat')}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                diagnosticMode === 'chat'
                  ? 'bg-gradient-to-r from-[#1769E0] to-[#1255B8] text-white shadow-lg shadow-[#1769E0]/30'
                  : 'text-slate-400 hover:text-white hover:bg-[#101B2D]/60'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-teal-400" />
              <span>AI Smart Diagnostic Chat</span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-400/20 text-teal-300 uppercase tracking-wider">
                Interactive
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDiagnosticMode('scanner')}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                diagnosticMode === 'scanner'
                  ? 'bg-gradient-to-r from-[#1769E0] to-[#1255B8] text-white shadow-lg shadow-[#1769E0]/30'
                  : 'text-slate-400 hover:text-white hover:bg-[#101B2D]/60'
              }`}
            >
              <Camera className="w-4 h-4 text-blue-400" />
              <span>Instant Form & Photo Scanner</span>
            </button>
          </div>
        </div>

        {/* View 1: Interactive Chat Assistant */}
        {diagnosticMode === 'chat' && (
          <SmartDiagnosisChat
            initialPrefill={diagnosisPrefill}
            onSwitchToScanner={() => setDiagnosticMode('scanner')}
          />
        )}

        {/* View 2: Instant Form & Photo Scanner */}
        {diagnosticMode === 'scanner' && (
          <>
            <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-10 shadow-2xl backdrop-blur-md mb-12">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Step 1: Device Category Selection */}
            <div>
              <label className="block text-sm font-bold text-white mb-3 flex items-center justify-between">
                <span>1. Select Device Category</span>
                <span className="text-xs font-normal text-slate-400">Required</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {[
                  { id: 'mobile-tablet', label: 'Mobile & Tablet', icon: Smartphone },
                  { id: 'laptop-computer', label: 'Laptop & Computer', icon: Laptop },
                  { id: 'tv-smart-tv', label: 'TV & Smart TV', icon: Tv },
                  { id: 'refrigerator', label: 'Refrigerator', icon: Refrigerator },
                  { id: 'washing-machine', label: 'Washing Machine', icon: Disc },
                  { id: 'ac', label: 'Air Conditioner (AC)', icon: Wind },
                  { id: 'microwave-oven', label: 'Microwave Oven', icon: Microwave },
                  { id: 'water-purifier', label: 'Water Purifier', icon: Droplets },
                  { id: 'geyser', label: 'Geyser', icon: Flame },
                  { id: 'mixer-grinder', label: 'Mixer & Grinder', icon: Blender },
                  { id: 'other-appliances', label: 'Other Appliances', icon: Home }
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = selectedCategory === cat.id || 
                    (cat.id === 'mobile-tablet' && selectedCategory === 'mobile') ||
                    (cat.id === 'laptop-computer' && selectedCategory === 'laptop') ||
                    (cat.id === 'tv-smart-tv' && selectedCategory === 'television');
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`p-3.5 rounded-2xl border text-center transition-all duration-200 flex flex-col items-center justify-center gap-2 group ${
                        isSelected
                          ? 'bg-[#1769E0] border-[#1769E0] text-white shadow-lg shadow-[#1769E0]/30 scale-[1.02] ring-1 ring-[#20BFA9]'
                          : 'bg-[#101B2D] border-[#243B60] text-slate-300 hover:border-slate-500 hover:bg-[#121E32]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                        isSelected ? 'text-white' : 'text-[#1769E0]'
                      }`} />
                      <span className="text-xs font-semibold leading-tight">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Device Model */}
            <div>
              <label className="block text-sm font-bold text-white mb-2 flex items-center justify-between">
                <span>2. Device Model & Manufacturer</span>
                <span className="text-xs font-normal text-slate-400">Optional, helps accuracy</span>
              </label>
              <input
                type="text"
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
                placeholder="e.g. iPhone 14 Pro, Dell XPS 15 9520, Daikin Inverter 1.5T, Samsung French Door..."
                className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0] focus:ring-1 focus:ring-[#1769E0] transition-colors"
              />
            </div>

            {/* Step 3: Problem Description & Common Chips */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">
                3. Describe the Problem or Symptoms
              </label>
              <textarea
                rows={4}
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Describe what occurred prior to the breakdown (drop, liquid spill, sudden pop, overheating, odor, error code)..."
                className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0] focus:ring-1 focus:ring-[#1769E0] transition-colors resize-y"
              />

              {/* Symptom quick suggestions */}
              <div className="mt-3">
                <span className="text-xs text-slate-400 font-medium block mb-2">
                  Click common symptoms for {selectedCategory}:
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setProblemDescription(preset)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-[#101B2D] border border-[#243B60] text-slate-300 hover:text-teal-300 hover:border-teal-400/50 transition-colors text-left"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 4: Image Upload (Computer Vision Analysis) */}
            <div>
              <label className="block text-sm font-bold text-white mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-teal-400" />
                  <span>4. Upload Image of Damaged Device</span>
                </span>
                <span className="text-xs font-normal text-slate-400">Optional · Computer Vision Assisted</span>
              </label>

              {!imagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#243B60] hover:border-[#1769E0] rounded-2xl p-8 text-center cursor-pointer bg-[#101B2D]/60 hover:bg-[#101B2D] transition-all group"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-xl bg-[#16243C] border border-[#243B60] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6 text-[#1769E0] group-hover:text-teal-400 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-white">
                    Click to browse or drag & drop photo
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Upload clear photo of cracked glass, port, error screen, motherboard or water mark (PNG, JPG up to 8MB)
                  </p>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden border border-[#243B60] bg-[#101B2D] p-3 flex items-center gap-4">
                  <img
                    src={imagePreview}
                    alt="Uploaded preview"
                    className="w-24 h-24 object-cover rounded-xl border border-[#243B60]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-teal-400 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Image attached for Neural Computer Vision</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Ready for surface fracture & component geometry inspection.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="p-2 rounded-xl bg-[#16243C] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Remove image"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#243B60]/60">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Zero charge · Instant triage · No signup required to diagnose</span>
              </div>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-[#1769E0]/30 hover:shadow-[#1769E0]/50 transition-all disabled:opacity-50 group cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-teal-300" />
                    <span>Analyzing Hardware Telemetry...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-teal-300 group-hover:scale-110 transition-transform" />
                    <span>Generate AI Diagnosis</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

        {/* Loading Progress State */}
        {isAnalyzing && (
          <div className="rounded-3xl bg-[#16243C] border border-[#1769E0]/50 p-8 text-center animate-in fade-in duration-300 mb-12">
            <div className="w-16 h-16 rounded-2xl bg-[#1769E0]/20 border border-[#1769E0]/40 flex items-center justify-center mx-auto mb-4">
              <Cpu className="w-8 h-8 text-teal-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Neural Hardware Inspection in Progress
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
              {analyzingStep === 1 && "Matching symptom telemetry against 24,000+ verified failure modes..."}
              {analyzingStep === 2 && "Scanning image matrices for micro-fractures, scorching & corrosion..."}
              {analyzingStep === 3 && "Synthesizing indicative cost models & safe user precautions..."}
            </p>

            {/* Progress bar */}
            <div className="w-full max-w-sm mx-auto h-2 bg-[#101B2D] rounded-full overflow-hidden border border-[#243B60]">
              <div 
                className="h-full bg-gradient-to-r from-[#1769E0] via-teal-400 to-[#1769E0] rounded-full transition-all duration-500"
                style={{ width: `${analyzingStep * 33}%` }}
              />
            </div>
          </div>
        )}

        {/* Diagnosis Results Section */}
        {diagnosisResult && (
          <div ref={resultRef} className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">
            
            {/* Top Diagnostic Banner */}
            <div className="rounded-3xl bg-[#16243C] border-2 border-[#1769E0]/60 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 blur-[90px] pointer-events-none rounded-full" />

              <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#243B60] gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-[#101B2D] border border-[#243B60] text-teal-400">
                      ID: {diagnosisResult.diagnosisId || "DIAG-AUTO"}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#1769E0]/20 border border-[#1769E0]/40 text-[#1769E0]">
                      {diagnosisResult.suggestedRepairCategory}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Urgency: {diagnosisResult.urgencyLevel}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
                    {diagnosisResult.deviceIdentified}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Analysis Engine: <strong className="text-slate-300">{diagnosisResult.provider}</strong>
                  </p>
                </div>

                {/* Indicative Cost Band Callout */}
                <div className="bg-[#101B2D] p-4 rounded-2xl border border-[#243B60] text-left md:text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Indicative Cost Estimate
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-0.5 text-teal-400">
                    ${diagnosisResult.indicativeCostRange?.min} – ${diagnosisResult.indicativeCostRange?.max}
                  </div>
                  <span className="text-[10px] text-amber-400 block mt-1 font-medium">
                    *Indicative market range. Final quote confirmed upon inspection.
                  </span>
                </div>
              </div>

              {/* 1. Critical Safety Warnings (High Visibility Callout) */}
              {diagnosisResult.safetyWarnings && diagnosisResult.safetyWarnings.length > 0 && (
                <div className="mt-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40">
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-sm mb-2">
                    <ShieldAlert className="w-5 h-5 shrink-0 animate-bounce" />
                    <span>CRITICAL HARDWARE SAFETY PRECAUTIONS</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-rose-200">
                    {diagnosisResult.safetyWarnings.map((warn, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{warn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 2. Visual Observations vs Confirmed Faults */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                
                {/* Visual / Reported Observations */}
                <div className="rounded-2xl bg-[#101B2D] border border-[#243B60] p-5">
                  <div className="flex items-center gap-2 text-slate-300 font-bold text-sm mb-3">
                    <Eye className="w-4 h-4 text-[#1769E0]" />
                    <span>Visual & Reported Observations</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {diagnosisResult.visualObservations?.map((obs, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1769E0] shrink-0 mt-0.5" />
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-slate-500 mt-4 italic border-t border-[#243B60]/40 pt-2">
                    Note: Visual observations describe physical and operational anomalies prior to teardown.
                  </p>
                </div>

                {/* Probable Root Causes */}
                <div className="rounded-2xl bg-[#101B2D] border border-[#243B60] p-5">
                  <div className="flex items-center gap-2 text-slate-300 font-bold text-sm mb-3">
                    <Cpu className="w-4 h-4 text-teal-400" />
                    <span>Probable Root Causes (Failure Mode)</span>
                  </div>
                  <div className="space-y-3">
                    {diagnosisResult.possibleCauses?.map((causeObj, idx) => (
                      <div key={idx} className="text-xs bg-[#16243C] p-3 rounded-xl border border-[#243B60]/70">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-white">{causeObj.cause}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            causeObj.probability === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {causeObj.probability} Probability
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {causeObj.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* 3. Recommended Safe Initial Checks (DIY safe checks before spending money) */}
              <div className="mt-6 rounded-2xl bg-[#101B2D] border border-teal-500/30 p-5">
                <div className="flex items-center gap-2 text-teal-300 font-bold text-sm mb-3">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  <span>Recommended Safe Initial Checks (Do Before Hiring a Tech)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                  {diagnosisResult.safeInitialChecks?.map((check, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#16243C] border border-[#243B60]">
                      <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{check}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Professional Recommendation & Calculator shortcut */}
              <div className="mt-6 pt-6 border-t border-[#243B60] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-300">Professional Assistance:</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {diagnosisResult.professionalAssistanceRecommended ? "Highly Recommended" : "Optional / Safe DIY"}
                  </span>
                  <span className="text-xs text-slate-400 hidden sm:inline">
                    · {diagnosisResult.repairComplexity} complexity
                  </span>
                </div>

                <button
                  onClick={() => {
                    setCurrentView('calculator');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-teal-400 hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Check Repair vs. Replace Math</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Smart AI Technician Matching for this Diagnosis */}
            <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#243B60] gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-400 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Neural Match Engine</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Smart Matched Technicians for this Diagnosis
                  </h3>
                  <p className="text-xs text-slate-400">
                    Specialists with verified track records in {diagnosisResult.suggestedRepairCategory} and parts availability.
                  </p>
                </div>
              </div>

              {/* Matched Cards */}
              {matchedTechs.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#101B2D] border border-[#243B60] text-center my-6">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">No matching technician available</h4>
                  <p className="text-xs text-slate-400">
                    No certified technician is currently available for this category in your selected area.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  {matchedTechs.map((tech) => (
                    <div
                      key={tech.id}
                      className="rounded-2xl bg-[#101B2D] border border-[#243B60] p-5 hover:border-teal-500/60 transition-all flex flex-col justify-between"
                    >
                      <div>
                        {/* Match Score Badge */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold text-teal-300 bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 rounded-full">
                            {tech.aiMatchScore}% AI Match
                          </span>
                          <span className="text-[11px] text-amber-400 font-bold">
                            ★ {tech.rating}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 mb-3">
                          <img
                            src={tech.avatar}
                            alt={tech.name}
                            className="w-12 h-12 rounded-xl object-cover border border-[#1769E0]"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-white">{tech.name}</h4>
                            <p className="text-[11px] text-slate-400 truncate">{tech.specialization}</p>
                          </div>
                        </div>

                        {/* Match reasons */}
                        <div className="space-y-1 my-3 text-[11px] text-slate-300 bg-[#16243C] p-2.5 rounded-xl border border-[#243B60]/60">
                          {tech.matchReasons?.map((r, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3 h-3 text-teal-400 shrink-0" />
                              <span className="truncate">{r}</span>
                            </div>
                          ))}
                        </div>

                        <div className="text-[11px] text-slate-400 mb-4">
                          <span>{tech.availability}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => openBookingForTechnician(tech, diagnosisResult)}
                        className="w-full py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#1769E0]/20 transition-colors"
                      >
                        <CalendarCheck className="w-3.5 h-3.5 text-teal-300" />
                        <span>Book This Specialist</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>
        )}
          </>
        )}

      </div>
    </div>
  );
}
