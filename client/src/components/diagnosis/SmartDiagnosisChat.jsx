import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { sendDiagnosticChatMessage, matchTechnicians } from '../../services/api';
import {
  Sparkles,
  Send,
  RefreshCw,
  Cpu,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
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
  MessageSquare,
  User,
  Info,
  CalendarCheck,
  Copy,
  Check,
  RotateCcw,
  Zap,
  Code2,
  Star,
  MapPin,
  Clock,
  Award,
  DollarSign,
  Eye,
  HelpCircle,
  Search
} from 'lucide-react';

export default function SmartDiagnosisChat({ initialPrefill = null, onSwitchToScanner = null }) {
  const {
    categories,
    diagnosisPrefill: contextPrefill,
    openBookingForTechnician,
    openTechnicianProfile,
    currentUser,
    setIsNewPassportModalOpen,
    setCurrentView,
    showToast,
    apiHealth,
    addDiagnosisToList
  } = useApp();

  const diagnosisPrefill = initialPrefill || contextPrefill;

  const iconComponents = {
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
    Home
  };

  // Device selection states
  const [selectedCategory, setSelectedCategory] = useState(
    diagnosisPrefill?.category || 'laptop-computer'
  );
  const [deviceModel, setDeviceModel] = useState(
    diagnosisPrefill?.model || ''
  );
  const [isDeviceConfigured, setIsDeviceConfigured] = useState(
    Boolean(diagnosisPrefill?.category || diagnosisPrefill?.issue)
  );

  // Chat conversation state
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState([]);
  const [diagnosisReport, setDiagnosisReport] = useState(null);
  const [troubleshooting, setTroubleshooting] = useState(null);
  const [copiedReport, setCopiedReport] = useState(false);

  // Smart Technician Matching state (Requirements 5, 6, 7)
  const [matchedTechnicians, setMatchedTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);
  const [customerLocation, setCustomerLocation] = useState('Downtown Metro');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const loadMatchingTechnicians = async (targetLoc = null, reportObj = null) => {
    setLoadingTechnicians(true);
    try {
      const activeRep = reportObj || diagnosisReport;
      const locToUse = targetLoc !== null ? targetLoc : customerLocation;
      const cat = selectedCategory || activeRep?.suggestedRepairCategory;
      const spec = activeRep?.hardwareRecommendation?.recommendedSpecialist || '';
      const damagedComp = activeRep?.damagedComponents?.[0]?.component || '';
      const urgency = activeRep?.urgencyLevel || 'Medium';

      const results = await matchTechnicians(cat, urgency, locToUse, spec, damagedComp);
      setMatchedTechnicians(results || []);
    } catch (err) {
      console.error('Error fetching matched technicians:', err);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  useEffect(() => {
    if (diagnosisReport && (diagnosisReport.issueClassification === 'Hardware' || diagnosisReport.issueClassification === 'Uncertain' || diagnosisReport.issueClassification === 'Mixed')) {
      loadMatchingTechnicians(null, diagnosisReport);
    } else if (troubleshooting?.isExhausted && diagnosisReport) {
      loadMatchingTechnicians(null, diagnosisReport);
    }
  }, [diagnosisReport, troubleshooting?.isExhausted]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, diagnosisReport]);

  // Handle prefill if navigated with symptom or category
  useEffect(() => {
    if (diagnosisPrefill) {
      if (diagnosisPrefill.category) setSelectedCategory(diagnosisPrefill.category);
      if (diagnosisPrefill.model) setDeviceModel(diagnosisPrefill.model);
      setIsDeviceConfigured(true);

      if (diagnosisPrefill.issue) {
        initiateChatWithSymptom(diagnosisPrefill.category || 'laptop-computer', diagnosisPrefill.model, diagnosisPrefill.issue);
      }
    }
  }, [diagnosisPrefill]);

  // Start initial greeting when device is configured
  const startChatForDevice = (catId, modelName = '') => {
    setSelectedCategory(catId);
    setDeviceModel(modelName);
    setIsDeviceConfigured(true);

    const catObj = categories.find(c => c.id === catId);
    const catName = catObj ? catObj.name : catId;
    const devLabel = modelName ? `${modelName} (${catName})` : catName;

    const initialGreeting = {
      role: 'assistant',
      content: `Hello! I am **FIXMATE Smart Diagnostic AI**.\n\nI see you need assistance with your **${devLabel}**.\n\nPlease describe what's happening with your device in your own words. For example:\n- What was the first symptom you noticed?\n- Did it happen after a drop, update, liquid spill, or sudden power pop?\n- Are there any strange sounds, lights, or error codes?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([initialGreeting]);
    setDiagnosisReport(null);
    setQuickReplies(
      catObj?.commonIssues
        ? catObj.commonIssues.slice(0, 4)
        : ["Won't turn on", "Overheating / freezing", "Physical damage", "Strange sound / smell"]
    );
  };

  const initiateChatWithSymptom = async (catId, modelName, symptom) => {
    const catObj = categories.find(c => c.id === catId);
    const catName = catObj ? catObj.name : catId;
    const devLabel = modelName ? `${modelName} (${catName})` : catName;

    const welcomeMsg = {
      role: 'assistant',
      content: `Welcome to **FIXMATE Smart Diagnostic AI** for **${devLabel}**.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const userMsg = {
      role: 'user',
      content: symptom,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([welcomeMsg, userMsg]);
    setIsTyping(true);

    try {
      const response = await sendDiagnosticChatMessage({
        messages: [userMsg],
        category: catId,
        model: modelName
      });

      const aiReply = {
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiReply]);
      setQuickReplies(response.quickReplies || []);
      if (response.troubleshooting) {
        setTroubleshooting(response.troubleshooting);
      }
      if (response.diagnosisReport) {
        setDiagnosisReport(response.diagnosisReport);
        if (addDiagnosisToList) {
          addDiagnosisToList({
            id: `DIAG-${Math.floor(100 + Math.random() * 900)}`,
            timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            category: categories.find(c => c.id === selectedCategory)?.name || selectedCategory,
            deviceModel: deviceModel || `${selectedCategory} Device`,
            problemText: response.diagnosisReport.summary,
            confidence: `${response.diagnosisReport.classificationConfidence || 92}%`,
            urgency: response.diagnosisReport.issueClassification === 'Hardware' ? 'High' : 'Medium',
            safetyLevel: response.diagnosisReport.safetyWarnings?.[0] || 'Safe to handle with normal precautions',
            estimatedCost: response.diagnosisReport.hardwareRecommendation?.indicativeCost || '$50 - $140',
            recommendedAction: response.diagnosisReport.recommendedNextStep || 'Workbench Hardware Inspection'
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  // Send message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isTyping) return;

    setInputMessage('');
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessagesHistory = [...messages, userMsg];
    setMessages(newMessagesHistory);
    setIsTyping(true);
    setQuickReplies([]);

    try {
      const payload = {
        messages: newMessagesHistory.map(m => ({ role: m.role, content: m.content })),
        category: selectedCategory,
        model: deviceModel
      };

      const response = await sendDiagnosticChatMessage(payload);

      const aiReply = {
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiReply]);
      setQuickReplies(response.quickReplies || []);

      if (response.troubleshooting) {
        setTroubleshooting(response.troubleshooting);
      }
      if (response.diagnosisReport) {
        setDiagnosisReport(response.diagnosisReport);
        if (addDiagnosisToList) {
          addDiagnosisToList({
            id: `DIAG-${Math.floor(100 + Math.random() * 900)}`,
            timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            category: categories.find(c => c.id === selectedCategory)?.name || selectedCategory,
            deviceModel: deviceModel || `${selectedCategory} Device`,
            problemText: response.diagnosisReport.summary,
            confidence: `${response.diagnosisReport.classificationConfidence || 92}%`,
            urgency: response.diagnosisReport.issueClassification === 'Hardware' ? 'High' : 'Medium',
            safetyLevel: response.diagnosisReport.safetyWarnings?.[0] || 'Safe to handle with normal precautions',
            estimatedCost: response.diagnosisReport.hardwareRecommendation?.indicativeCost || '$50 - $140',
            recommendedAction: response.diagnosisReport.recommendedNextStep || 'Workbench Hardware Inspection'
          });
        }
      }
    } catch (err) {
      showToast('Error communicating with diagnostic engine', 'error');
    } finally {
      setIsTyping(false);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setDiagnosisReport(null);
    setTroubleshooting(null);
    setMatchedTechnicians([]);
    setQuickReplies([]);
    setIsDeviceConfigured(false);
    setInputMessage('');
  };

  const handleCopyReport = () => {
    if (!diagnosisReport) return;
    const text = `FIXMATE AI DIAGNOSIS REPORT
Device: ${deviceModel || selectedCategory}
Classification: ${diagnosisReport.issueClassification} (${diagnosisReport.classificationConfidence}%)
Summary: ${diagnosisReport.summary}
Recommended Next Step: ${diagnosisReport.recommendedNextStep}
`;
    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    showToast('Diagnosis report summary copied to clipboard!', 'success');
    setTimeout(() => setCopiedReport(false), 2500);
  };

  const activeCatObj = categories.find(c => c.id === selectedCategory) || categories[0];
  const ActiveIcon = activeCatObj ? iconComponents[activeCatObj.icon] || Wrench : Wrench;

  return (
    <div className="w-full">
      {/* 1. Device Selection Bar (if not yet chosen, or expandable) */}
      {!isDeviceConfigured ? (
        <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl mb-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <span className="text-xs font-bold text-teal-400 font-mono uppercase tracking-wider">
              Step 1: Choose Your Device
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-white mt-1">
              What device needs diagnosis?
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select an electronics or appliance category to initialize the specialized diagnostic reasoning engine.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
            {categories.map((cat) => {
              const Icon = iconComponents[cat.icon] || Wrench;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 group ${
                    isSelected
                      ? 'bg-[#1769E0] border-[#1769E0] text-white shadow-lg shadow-[#1769E0]/30 scale-[1.02]'
                      : 'bg-[#101B2D] border-[#243B60] text-slate-300 hover:border-slate-500 hover:bg-[#121E32]'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                    isSelected ? 'text-white' : 'text-[#1769E0]'
                  }`} />
                  <span className="text-xs font-semibold leading-tight">{cat.name}</span>
                </button>
              );
            })}
          </div>

          <div className="max-w-xl mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              placeholder="Specific Model (e.g. MacBook Pro M2, Daikin 1.5T, iPhone 14 Pro, Kent RO)..."
              className="flex-1 bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0]"
            />
            <button
              onClick={() => startChatForDevice(selectedCategory, deviceModel)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1769E0]/25 transition-all shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-teal-300" />
              <span>Launch AI Diagnostic Chat</span>
            </button>
          </div>
        </div>
      ) : (
        /* 2. Interactive Chat Workspace */
        <div className="rounded-3xl bg-[#16243C] border border-[#243B60] shadow-2xl overflow-hidden flex flex-col h-[750px] relative">
          
          {/* Chat Top Header */}
          <div className="bg-[#0E1726] border-b border-[#243B60] px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1769E0] to-[#20BFA9] p-0.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full bg-[#101B2D] rounded-[10px] flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-teal-400" />
                  </div>
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-teal-400 rounded-full border-2 border-[#101B2D] animate-pulse" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>FIXMATE AI Smart Diagnosis</span>
                  </h3>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Demo Mode Active
                  </span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.2 rounded-full bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30 hidden sm:inline">
                    Interactive Triage
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span className="text-teal-400 flex items-center gap-1 font-medium">
                    <ActiveIcon className="w-3.5 h-3.5" />
                    <span>{deviceModel || activeCatObj?.name || 'Device'}</span>
                  </span>
                  <span>·</span>
                  <span className="text-[11px] text-slate-400">
                    {apiHealth?.hasGeminiKey ? 'Gemini 1.5 Multimodal' : 'Certified Knowledge Engine'}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="px-3 py-1.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Change device or restart session"
              >
                <RotateCcw className="w-3.5 h-3.5 text-teal-400" />
                <span className="hidden sm:inline">Change Device</span>
              </button>
            </div>
          </div>

          {/* Model Status Sub-banner */}
          <div className="bg-[#101B2D]/90 border-b border-[#243B60]/60 px-5 py-2 text-[11px] text-slate-400 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 truncate">
              <Info className="w-3.5 h-3.5 text-[#1769E0] shrink-0" />
              <span className="truncate">
                {apiHealth?.hasGeminiKey
                  ? "Live Google Gemini multimodal active with server-side API containment."
                  : "Running in FIXMATE Precision Knowledge Mode. To connect Live Gemini, configure GEMINI_API_KEY in server/.env."}
              </span>
            </div>
            {diagnosisReport && (
              <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Report Ready
              </span>
            )}
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {messages.map((msg, index) => {
              const isAi = msg.role === 'assistant';
              return (
                <div
                  key={index}
                  className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'} animate-in fade-in duration-200`}
                >
                  {isAi && (
                    <div className="w-8 h-8 rounded-xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center shrink-0 mt-1">
                      <Sparkles className="w-4 h-4 text-teal-400" />
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isAi
                      ? 'bg-[#101B2D] border border-[#243B60] text-slate-200'
                      : 'bg-gradient-to-r from-[#1769E0] to-[#1255B8] text-white shadow-md'
                  }`}>
                    {/* Message Text with markdown line support */}
                    <div className="space-y-2 whitespace-pre-line">
                      {msg.content}
                    </div>

                    <div className={`text-[10px] mt-2 text-right ${isAi ? 'text-slate-500' : 'text-blue-200'}`}>
                      {msg.timestamp}
                    </div>
                  </div>

                  {!isAi && (
                    <div className="w-8 h-8 rounded-xl bg-[#1769E0] flex items-center justify-center shrink-0 mt-1 text-white">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 justify-start animate-in fade-in duration-150">
                <div className="w-8 h-8 rounded-xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-teal-400 animate-spin-slow" />
                </div>
                <div className="bg-[#101B2D] border border-[#243B60] rounded-2xl px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="text-[11px] font-medium ml-1">AI Diagnostic Engine analyzing...</span>
                </div>
              </div>
            )}

            {/* 3. In-Chat Structured Diagnosis Report */}
            {diagnosisReport && (
              <div className="my-6 rounded-3xl bg-[#101B2D] border-2 border-[#1769E0]/60 p-6 sm:p-7 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#243B60] gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 font-mono">
                      OFFICIAL DIAGNOSIS REPORT
                    </span>
                    <h4 className="text-xl font-bold text-white mt-0.5">
                      {deviceModel || activeCatObj?.name || 'Device'} Diagnostic Report
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Classification Badge */}
                    <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full border flex items-center gap-1.5 ${
                      diagnosisReport.issueClassification === 'Software'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : diagnosisReport.issueClassification === 'Hardware'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : diagnosisReport.issueClassification === 'Mixed'
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      {diagnosisReport.issueClassification === 'Software' && <Code2 className="w-3.5 h-3.5" />}
                      {diagnosisReport.issueClassification === 'Hardware' && <Wrench className="w-3.5 h-3.5" />}
                      {diagnosisReport.issueClassification === 'Mixed' && <Zap className="w-3.5 h-3.5" />}
                      <span>{diagnosisReport.issueClassification} Issue ({diagnosisReport.classificationConfidence || 90}%)</span>
                    </span>

                    <button
                      onClick={handleCopyReport}
                      className="p-1.5 rounded-lg bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-300 hover:text-white transition-colors"
                      title="Copy report text"
                    >
                      {copiedReport ? <Check className="w-4 h-4 text-teal-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <p className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed">
                  {diagnosisReport.summary}
                </p>

                {/* Probable Root Causes */}
                {diagnosisReport.possibleCauses?.length > 0 && (
                  <div className="mt-5">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-teal-400" />
                      <span>Probable Root Causes</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {diagnosisReport.possibleCauses.map((cause, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#16243C] border border-[#243B60] text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white">{cause.cause}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                              cause.probability === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {cause.probability}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">{cause.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FOR SOFTWARE: Step-by-Step DIY Solutions */}
                {diagnosisReport.stepByStepSolutions && (
                  <div className="mt-5 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30">
                    <h5 className="text-xs font-bold text-blue-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-blue-400" />
                      <span>Step-by-Step DIY Software Solutions</span>
                    </h5>
                    <div className="space-y-2 text-xs text-slate-200">
                      {diagnosisReport.stepByStepSolutions.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2 bg-[#101B2D]/80 p-2.5 rounded-xl border border-blue-500/20">
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FOR HARDWARE & UNCERTAIN: Identified Likely Damaged Components (Requirement 3 & 4) */}
                {diagnosisReport.damagedComponents?.length > 0 && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2.5">
                      <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-rose-400" />
                        <span>Identified Likely Damaged Physical Components</span>
                      </h5>
                      <span className="text-[10px] text-teal-400 font-mono font-semibold">
                        Component-Level Diagnostic Telemetry
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {diagnosisReport.damagedComponents.map((comp, cIdx) => (
                        <div key={cIdx} className="p-3.5 rounded-2xl bg-[#16243C] border border-[#243B60] flex flex-col justify-between shadow-sm">
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <span className="font-bold text-white text-xs leading-snug">{comp.component}</span>
                              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 border ${
                                comp.probability === 'High'
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                  : comp.probability === 'Medium'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              }`}>
                                {comp.probability}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
                              {comp.description}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-[#243B60]/70 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 font-medium">Est. Part Cost:</span>
                            <span className="font-mono font-bold text-teal-400">{comp.estimatedPartCost}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FOR UNCERTAIN: Inconclusive Professional Diagnostic Inspection Notice (Requirement 8) */}
                {diagnosisReport.issueClassification === 'Uncertain' && (
                  <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-xs">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 mt-0.5">
                        <HelpCircle className="w-5 h-5 text-amber-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="font-bold text-amber-300 uppercase tracking-wider text-xs flex items-center gap-1.5">
                            <span>Diagnosis Inconclusive — Professional Bench Inspection Recommended</span>
                          </h5>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/30">
                            Standard Inspection: $35 - $60
                          </span>
                        </div>
                        <p className="text-slate-300 mt-1.5 leading-relaxed">
                          The symptoms reported are intermittent or inconclusive under remote software telemetry. Rather than risking unnecessary parts replacement or dangerous ungrounded disassembly, we recommend having a certified technician perform precision multimeter and circuit tracing on a dedicated diagnostic workbench.
                        </p>
                        <div className="mt-2.5 flex items-center gap-2 text-[11px] text-amber-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>Inspection fees are typically credited toward your final repair upon authorization.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* FOR HARDWARE: Professional Technician Service Overview */}
                {diagnosisReport.hardwareRecommendation && diagnosisReport.issueClassification !== 'Uncertain' && (
                  <div className="mt-5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h5 className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Wrench className="w-4 h-4 text-rose-400" />
                          <span>Professional Technician Service Recommended</span>
                        </h5>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {diagnosisReport.hardwareRecommendation.reason}
                        </p>
                        <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                          <span>Indicative Service Band:</span>
                          <strong className="text-teal-400 font-mono font-bold">{diagnosisReport.hardwareRecommendation.indicativeCost}</strong>
                          <span>·</span>
                          <span className="text-slate-300">{diagnosisReport.hardwareRecommendation.recommendedSpecialist}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => openBookingForTechnician(matchedTechnicians[0] || null, diagnosisReport)}
                        className="px-5 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-bold shadow-md shadow-[#1769E0]/30 shrink-0 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CalendarCheck className="w-4 h-4 text-teal-300" />
                        <span>Book Top Specialist</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Safety Warnings */}
                {diagnosisReport.safetyWarnings?.length > 0 && (
                  <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{diagnosisReport.safetyWarnings[0]}</span>
                  </div>
                )}

                {/* SMART AI MATCHED TECHNICIANS (Requirements 5, 6, 7) */}
                {(diagnosisReport.issueClassification === 'Hardware' || diagnosisReport.issueClassification === 'Uncertain' || diagnosisReport.issueClassification === 'Mixed') && (
                  <div className="mt-6 pt-5 border-t border-[#243B60]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                          <h5 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                            <Award className="w-4 h-4 text-teal-400" />
                            <span>Smart AI Matched Technicians</span>
                          </h5>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30 font-mono">
                            Auto-Matched
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Showing verified technicians matching device category, specialization, and proximity.
                        </p>
                      </div>

                      {/* Location Proximity Filter */}
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <MapPin className="w-3.5 h-3.5 text-teal-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={customerLocation}
                            onChange={(e) => setCustomerLocation(e.target.value)}
                            placeholder="Filter area (e.g. Downtown)..."
                            className="bg-[#16243C] border border-[#243B60] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0] w-40 sm:w-48"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => loadMatchingTechnicians(customerLocation)}
                          disabled={loadingTechnicians}
                          className="px-3 py-1.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Filter</span>
                        </button>
                      </div>
                    </div>

                    {/* Technicians Grid */}
                    {loadingTechnicians ? (
                      <div className="p-8 rounded-2xl bg-[#16243C] border border-[#243B60] flex items-center justify-center gap-3 text-xs text-slate-400">
                        <Sparkles className="w-4 h-4 text-teal-400 animate-spin" />
                        <span>AI Matching certified technicians in your service area...</span>
                      </div>
                    ) : matchedTechnicians.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-[#16243C] border border-[#243B60] text-center my-3">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-3">
                          <AlertTriangle className="w-6 h-6 text-amber-400" />
                        </div>
                        <h6 className="text-sm font-bold text-white mb-1">No matching technician available</h6>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          No certified specialist is currently available for this category in your selected area.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                        {matchedTechnicians.map((tech) => (
                          <div
                            key={tech.id}
                            className="rounded-2xl bg-[#16243C] border border-[#243B60] hover:border-[#1769E0]/60 p-4 transition-all duration-200 flex flex-col justify-between shadow-lg group hover:shadow-xl"
                          >
                            <div>
                              {/* Top row: Avatar, Name, Verified, Match Badge */}
                              <div className="flex items-start justify-between gap-3 mb-2.5">
                                <div className="flex items-center gap-3">
                                  <div className="relative">
                                    <img
                                      src={tech.avatar}
                                      alt={tech.name}
                                      className="w-12 h-12 rounded-xl object-cover border border-[#243B60]"
                                    />
                                    {tech.verified && (
                                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-teal-400 text-[#101B2D] flex items-center justify-center">
                                        <ShieldCheck className="w-3 h-3 stroke-[2.5]" />
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <h6 className="font-bold text-white text-sm group-hover:text-teal-300 transition-colors">
                                      {tech.name}
                                    </h6>
                                    <p className="text-[11px] text-slate-400 leading-tight line-clamp-1">
                                      {tech.specialization}
                                    </p>
                                  </div>
                                </div>

                                {tech.aiMatchScore && (
                                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 shrink-0">
                                    {tech.aiMatchScore}% Match
                                  </span>
                                )}
                              </div>

                              {/* Ratings & Experience Row (Requirement 6) */}
                              <div className="flex flex-wrap items-center gap-2 mb-2 text-xs">
                                <div className="flex items-center gap-1 text-amber-400 font-bold bg-[#101B2D] px-2 py-0.5 rounded-lg border border-[#243B60]">
                                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                                  <span>{tech.rating}</span>
                                  <span className="text-[10px] text-slate-400 font-normal">({tech.reviewCount || 200}+)</span>
                                </div>
                                <div className="flex items-center gap-1 text-slate-300 bg-[#101B2D] px-2 py-0.5 rounded-lg border border-[#243B60]">
                                  <Award className="w-3.5 h-3.5 text-teal-400" />
                                  <span>{tech.experience}</span>
                                </div>
                              </div>

                              {/* Service Location (Requirement 6) */}
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1.5">
                                <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                                <span className="truncate">{tech.serviceLocation}</span>
                              </div>

                              {/* Availability (Requirement 6) */}
                              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mb-2 font-medium">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{tech.availability}</span>
                              </div>

                              {/* Estimated Charges (Requirement 6) */}
                              <div className="p-2.5 rounded-xl bg-[#101B2D] border border-[#243B60]/80 mb-3 text-xs">
                                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                                  <span>Indicative Service Fee:</span>
                                </div>
                                <div className="font-mono font-bold text-teal-300 text-xs">
                                  {tech.indicativeFee}
                                </div>
                              </div>

                              {/* Match reasons */}
                              {tech.matchReasons?.length > 0 && (
                                <div className="space-y-1 mb-3 text-[10px] text-slate-400">
                                  {tech.matchReasons.map((r, rIdx) => (
                                    <div key={rIdx} className="flex items-center gap-1 text-slate-300">
                                      <CheckCircle2 className="w-3 h-3 text-teal-400 shrink-0" />
                                      <span className="truncate">{r}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Action Buttons: Book Specialist & View Profile (Requirement 7) */}
                            <div className="pt-2 border-t border-[#243B60] grid grid-cols-2 gap-2 mt-auto">
                              <button
                                type="button"
                                onClick={() => openTechnicianProfile(tech)}
                                className="px-3 py-2 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span>Profile</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openBookingForTechnician(tech, diagnosisReport)}
                                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-xs font-bold shadow-md shadow-[#1769E0]/25 transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <CalendarCheck className="w-3.5 h-3.5 text-teal-300" />
                                <span>Book Now</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Recommended Next Step Callout */}
                <div className="mt-5 pt-4 border-t border-[#243B60] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="text-slate-300">
                    <strong className="text-white">Next Step: </strong>
                    <span>{diagnosisReport.recommendedNextStep}</span>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentView('marketplace');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-teal-400 hover:text-white font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>View All Technicians</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}

            {/* 4. Interactive Software Troubleshooting Active Workspace */}
            {troubleshooting && troubleshooting.active && (
              <div className="my-5 rounded-3xl bg-gradient-to-b from-[#132238] to-[#0F1B2C] border-2 border-teal-500/60 p-5 sm:p-7 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-300">
                <div className="absolute top-0 right-0 w-72 h-72 bg-teal-500/10 blur-[90px] pointer-events-none rounded-full" />

                {/* Top Badge & Progress */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-300 font-mono">
                      INTERACTIVE SOFTWARE TROUBLESHOOTING
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      Step {troubleshooting.stepNumber} of {troubleshooting.totalSteps}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#1769E0]/20 text-blue-300 border border-[#1769E0]/40 flex items-center gap-1">
                      <Code2 className="w-3.5 h-3.5 text-teal-400" />
                      <span>{troubleshooting.platformLabel}</span>
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#16243C] h-2 rounded-full overflow-hidden mb-4 border border-[#243B60]">
                  <div 
                    className="h-full bg-gradient-to-r from-teal-400 via-[#1769E0] to-teal-300 transition-all duration-500 rounded-full"
                    style={{ width: `${(troubleshooting.stepNumber / troubleshooting.totalSteps) * 100}%` }}
                  />
                </div>

                {/* Platform Switcher Chips (Requirement 5) */}
                <div className="flex items-center gap-1.5 flex-wrap mb-4 pb-3 border-b border-[#243B60]/70">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Switch Platform:</span>
                  {[
                    { id: 'windows', label: 'Windows PC', icon: Laptop },
                    { id: 'ios', label: 'Apple (iPhone/Mac)', icon: Smartphone },
                    { id: 'android', label: 'Android Phone/Tablet', icon: Smartphone },
                    { id: 'smart-tv', label: 'Smart TV', icon: Tv },
                    { id: 'appliance', label: 'Smart Appliance', icon: Home }
                  ].map(p => {
                    const PIcon = p.icon;
                    const isCurrent = troubleshooting.platform === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSendMessage(`Switch interactive troubleshooting to ${p.label}`)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                          isCurrent
                            ? 'bg-[#1769E0] text-white border border-[#1769E0] shadow-md shadow-[#1769E0]/30 font-bold'
                            : 'bg-[#101B2D] border border-[#243B60] text-slate-300 hover:text-white hover:bg-[#16243C]'
                        }`}
                      >
                        <PIcon className="w-3 h-3" />
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Step Title & Instruction in Simple Language */}
                <div className="space-y-3 mb-5">
                  <h4 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-black border border-teal-500/30">
                      {troubleshooting.stepNumber}
                    </span>
                    <span>{troubleshooting.title}</span>
                  </h4>

                  <div className="p-4 rounded-2xl bg-[#0E1726]/90 border border-[#243B60] text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-normal">
                    {troubleshooting.instruction}
                  </div>

                  {/* Safety Assurance Callout (Requirement 8) */}
                  <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                    <span className="font-medium">{troubleshooting.safetyNote}</span>
                  </div>
                </div>

                {/* Question & 1-Click Interactive Action Buttons (Requirement 3 & 4) */}
                <div className="pt-3 border-t border-[#243B60]">
                  <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                    <span>Did this instruction resolve the problem?</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSendMessage("Yes, this step fixed the problem!")}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Yes, it worked!</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendMessage("No, that step didn't work. What is the next solution?")}
                      className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span>No, didn't work</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendMessage("Skip this step and show next solution.")}
                      className="px-4 py-2.5 rounded-xl bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span>Skip to next</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openBookingForTechnician(null, {
                        suggestedRepairCategory: activeCatObj?.name,
                        deviceIdentified: deviceModel || activeCatObj?.name,
                        indicativeCostRange: { min: 45, max: 145 }
                      })}
                      className="px-4 py-2.5 rounded-xl bg-[#1769E0]/20 hover:bg-[#1769E0]/30 border border-[#1769E0]/50 text-blue-300 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5 text-[#1769E0]" />
                      <span>Book Tech</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Issue Resolved Card */}
            {troubleshooting && troubleshooting.isResolved && (
              <div className="my-5 rounded-3xl bg-gradient-to-r from-emerald-950/70 via-[#101B2D] to-emerald-950/70 border-2 border-emerald-500/60 p-5 sm:p-7 shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 font-mono">
                        SUCCESSFUL REPAIR RESOLUTION
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-white mt-0.5">
                        Software Problem Fixed on {deviceModel || activeCatObj?.name}!
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Your device is running properly again. Save this diagnostic and maintenance record into your Digital Repair Passport.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewPassportModalOpen(true);
                        showToast('Opening Digital Repair Passport enrollment', 'info');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <CalendarCheck className="w-4 h-4 text-emerald-200" />
                      <span>Save to Repair Passport</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 6. All Safe Software Steps Exhausted -> Professional Support Recommendation (Requirement 7) */}
            {troubleshooting && troubleshooting.isExhausted && (
              <div className="my-5 rounded-3xl bg-gradient-to-r from-rose-950/70 via-[#101B2D] to-amber-950/70 border-2 border-rose-500/60 p-5 sm:p-7 shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0">
                      <Wrench className="w-6 h-6 text-rose-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 font-mono">
                        BENCH DIAGNOSTIC RECOMMENDED
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-white mt-0.5">
                        Safe Software Solutions Exhausted
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Because non-invasive software resets did not restore function, your {deviceModel || activeCatObj?.name} requires physical inspection by a verified specialist (SSD/flash wear, RAM integrity, or board power rails).
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBookingForTechnician(matchedTechnicians[0] || null, diagnosisReport || {
                      suggestedRepairCategory: activeCatObj?.name,
                      deviceIdentified: deviceModel || activeCatObj?.name,
                      indicativeCostRange: { min: 45, max: 145 }
                    })}
                    className="px-5 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white font-bold text-xs shadow-lg shadow-[#1769E0]/30 shrink-0 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4 text-teal-300" />
                    <span>Book Verified Technician</span>
                  </button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Demo Mode Sample Problem Presets */}
          <div className="px-4 py-2 bg-[#101B2D] border-t border-[#243B60]/70 flex items-center gap-1.5 overflow-x-auto text-xs scrollbar-none">
            <span className="text-[10px] uppercase font-bold text-amber-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Demo Presets:</span>
            </span>
            {[
              "Cracked screen, touch unresponsive",
              "Blowing warm air, clicking compressor",
              "Washer vibrating violently, won't drain",
              "Device overheating and shutting down",
              "Leaking water from base, won't start"
            ].map((sample, sIdx) => (
              <button
                key={sIdx}
                type="button"
                onClick={() => handleSendMessage(sample)}
                disabled={isTyping}
                className="px-2.5 py-1 rounded-lg bg-[#16243C] hover:bg-[#1D2F4E] border border-amber-500/30 text-slate-300 hover:text-amber-300 text-[11px] font-medium transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Quick-reply Chips Row */}
          {quickReplies.length > 0 && !isTyping && (
            <div className="px-5 py-2.5 bg-[#0E1726]/90 border-t border-[#243B60]/70 flex items-center gap-2 overflow-x-auto scrollbar-none text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">Quick Answer:</span>
              {quickReplies.map((reply, rIdx) => (
                <button
                  key={rIdx}
                  type="button"
                  onClick={() => handleSendMessage(reply)}
                  className="px-3 py-1.5 rounded-xl bg-[#16243C] hover:bg-[#1D2F4E] border border-[#243B60] hover:border-teal-400/50 text-slate-300 hover:text-teal-300 transition-colors shrink-0 text-left"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Bar */}
          <div className="p-4 bg-[#0E1726] border-t border-[#243B60]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`Describe what happened with your ${deviceModel || activeCatObj?.name}... (e.g. "Screen stopped working after drop" or "Overheating on boot")`}
                disabled={isTyping}
                className="flex-1 bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0] transition-colors disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={isTyping || !inputMessage.trim()}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#1769E0] to-[#1255B8] hover:from-[#1b73f2] hover:to-[#1769E0] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#1769E0]/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <span>Send</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </div>
  );
}
