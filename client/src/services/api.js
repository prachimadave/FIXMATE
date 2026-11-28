/**
 * FIXMATE API Client
 * Connects with server REST endpoints with resilient client-side fallbacks.
 * Multi-service architecture support: supports both same-origin ('/api') and decoupled API domains (via VITE_API_BASE_URL).
 */

const RAW_BASE_URL = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL
  ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, '')
  : '';
const API_BASE = RAW_BASE_URL ? `${RAW_BASE_URL}/api` : '/api';

// Active Demo Persona Role Management & RBAC Headers
let currentDemoRole = 'customer';

export function setApiDemoRole(role) {
  if (role) currentDemoRole = role;
}

export function getDemoRole() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('fixmate_demo_role') || currentDemoRole;
  }
  return currentDemoRole;
}

function getAuthHeaders(extraHeaders = {}) {
  return {
    'Content-Type': 'application/json',
    'X-Demo-Role': getDemoRole(),
    ...extraHeaders
  };
}

export async function fetchHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('API offline');
    return await res.json();
  } catch (err) {
    return {
      status: 'offline_fallback',
      platform: 'FIXMATE Core API (Client Fallback)',
      aiEngine: 'FIXMATE Precision Knowledge Engine (Demo Mode)',
      hasGeminiKey: false
    };
  }
}

export async function fetchCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Categories fetch failed');
    return await res.json();
  } catch (err) {
    return [
      { id: "mobile-tablet", name: "Mobile & Tablet", fullName: "Smartphone & Tablet Repair", icon: "Smartphone", description: "Screen cracks, battery degradation, charging ports, water damage & logic boards.", avgCost: "$45 - $160", turnaround: "1 - 3 hours", commonIssues: ["Shattered OLED/LCD", "Battery drains quickly", "No power / bootloop"] },
      { id: "laptop-computer", name: "Laptop & Computer", fullName: "Laptop, Desktop & PC Diagnostics", icon: "Laptop", description: "Thermal throttling, motherboard short circuits, keyboard replacement, SSD upgrades.", avgCost: "$60 - $220", turnaround: "4 - 24 hours", commonIssues: ["Blue screen of death", "Overheating / fan grinding", "Spill damage"] },
      { id: "tv-smart-tv", name: "TV & Smart TV", fullName: "Smart TV & Display Panels", icon: "Tv", description: "Backlight LED burnouts, T-Con timing boards, HDMI port replacement, power board capacitors.", avgCost: "$50 - $210", turnaround: "24 - 48 hours", commonIssues: ["Sound works but black screen", "Horizontal / vertical colored lines", "Flickering backlight"] },
      { id: "refrigerator", name: "Refrigerator", fullName: "Refrigerator & Freezer Care", icon: "Refrigerator", description: "Inverter compressor failures, defrost timer malfunction, thermostat & gasket leaks.", avgCost: "$70 - $230", turnaround: "Same-day on-site", commonIssues: ["Freezer cold but fridge warm", "Continuous ice buildup", "Clicking sound from compressor"] },
      { id: "washing-machine", name: "Washing Machine", fullName: "Washer & Dryer Systems", icon: "Disc", description: "Drum bearing wear, drainage pump blockages, drive belts, PCB board glitches.", avgCost: "$65 - $190", turnaround: "Same-day on-site", commonIssues: ["Drum won't spin", "Violent shaking / banging", "Water will not drain"] },
      { id: "ac", name: "Air Conditioner (AC)", fullName: "Air Conditioner & HVAC Services", icon: "Wind", description: "Refrigerant gas leaks, compressor triage, coil cleaning, thermostat failure.", avgCost: "$75 - $250", turnaround: "Same-day on-site", commonIssues: ["AC blowing warm air", "Water dripping inside room", "Unusual buzzing / rattling"] },
      { id: "microwave-oven", name: "Microwave Oven", fullName: "Microwave & Convection Ovens", icon: "Microwave", description: "Magnetron heating failures, high-voltage diode burnout, sparking waveguide & turntable motor.", avgCost: "$40 - $130", turnaround: "2 - 6 hours", commonIssues: ["Runs but does not heat food", "Sparks inside cooking cavity", "Turntable plate won't rotate"] },
      { id: "water-purifier", name: "Water Purifier", fullName: "RO, UV & Alkaline Water Purifiers", icon: "Droplets", description: "RO membrane descaling, sediment/carbon filter changes, booster pump & auto-cutoff solenoid.", avgCost: "$35 - $110", turnaround: "Same-day on-site", commonIssues: ["Continuous water leakage from base", "Water flow too slow / trickling", "Foul taste or odor in water"] },
      { id: "geyser", name: "Geyser", fullName: "Electric & Gas Geyser (Water Heater)", icon: "Flame", description: "Heating element burnout, thermostat scale, pressure relief safety valve & tank leaks.", avgCost: "$45 - $140", turnaround: "Same-day on-site", commonIssues: ["Water not heating at all", "Geyser trips MCB / earth leakage", "Water leaking from safety valve"] },
      { id: "mixer-grinder", name: "Mixer & Grinder", fullName: "Mixer Grinder, Juicer & Blender", icon: "Blender", description: "Motor coupler replacement, carbon brush wear, overload switch reset & jar blade bearing freeze.", avgCost: "$25 - $75", turnaround: "1 - 3 hours", commonIssues: ["Motor humming but blade not spinning", "Burning smell during operation", "Overload trip button keeps popping"] },
      { id: "other-appliances", name: "Other Home Appliances", fullName: "Small & Major Home Appliances", icon: "Home", description: "Air purifiers, vacuum cleaners, induction cooktops, dishwashers, iron boxes & home electronics.", avgCost: "$35 - $150", turnaround: "Same-day to 48 hours", commonIssues: ["Induction stove error code", "Appliance will not power on", "Intermittent electrical cord"] }
    ];
  }
}

export async function fetchTechnicians(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.location && filters.location !== 'all') params.append('location', filters.location);
    if (filters.minRating) params.append('minRating', filters.minRating);
    if (filters.search) params.append('search', filters.search);

    const res = await fetch(`${API_BASE}/technicians?${params.toString()}`);
    if (!res.ok) throw new Error('Technicians fetch failed');
    return await res.json();
  } catch (err) {
    console.warn('Using client technician data:', err.message);
    return [];
  }
}

export function normalizeDeviceCategory(input) {
  if (!input) return "";
  const s = String(input).toLowerCase().trim();

  if (s === "refrigerator" || s.includes("refrigerator") || s.includes("fridge") || s.includes("freezer")) return "refrigerator";
  if (s === "ac" || s.includes("air conditioner") || s.includes("air-conditioner") || s.includes("hvac") || s.includes("climate") || s === "air conditioning") return "ac";
  if (s === "washing-machine" || s.includes("washing") || s.includes("washer") || s.includes("dryer") || s.includes("laundry")) return "washing-machine";
  if (s === "mobile-tablet" || s.includes("mobile") || s.includes("tablet") || s.includes("smartphone") || s.includes("phone") || s.includes("ipad")) return "mobile-tablet";
  if (s === "laptop-computer" || s.includes("laptop") || s.includes("computer") || s.includes("pc") || s.includes("desktop") || s.includes("macbook")) return "laptop-computer";
  if (s === "tv-smart-tv" || s.includes("tv") || s.includes("television")) return "tv-smart-tv";
  if (s === "microwave-oven" || s.includes("microwave") || s.includes("oven")) return "microwave-oven";
  if (s === "water-purifier" || s.includes("water purifier") || s.includes("purifier") || s.includes("ro system") || s.includes("ro purifier") || s.includes("water-filter")) return "water-purifier";
  if (s === "geyser" || s.includes("geyser") || s.includes("water heater") || s.includes("water-heater") || s.includes("water heating") || s.includes("boiler")) return "geyser";
  if (s === "mixer-grinder" || s.includes("mixer") || s.includes("grinder") || s.includes("blender") || s.includes("juicer") || s.includes("food processor")) return "mixer-grinder";
  if (s === "other-appliances" || s.includes("other") || s.includes("appliances") || s.includes("appliance") || s.includes("induction") || s.includes("vacuum") || s.includes("iron")) return "other-appliances";

  return s;
}

export function technicianMatchesCategory(tech, targetCategory) {
  const targetCanonical = normalizeDeviceCategory(targetCategory);
  if (!targetCanonical) return false;

  return (tech.categories || []).some(cat => normalizeDeviceCategory(cat) === targetCanonical);
}

export async function matchTechnicians(category, urgency = 'Medium', locationPreference = '', specialization = '', damagedComponent = '') {
  try {
    const canonicalCategory = normalizeDeviceCategory(category);
    const res = await fetch(`${API_BASE}/technicians/match`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ category: canonicalCategory, urgency, locationPreference, specialization, damagedComponent })
    });
    if (!res.ok) throw new Error('Match failed');
    return await res.json();
  } catch (err) {
    console.warn('Match fallback:', err.message);
    return [];
  }
}

export async function runDiagnosis(payload) {
  try {
    const res = await fetch(`${API_BASE}/diagnosis`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Diagnosis failed');
    }
    return await res.json();
  } catch (err) {
    console.warn('Falling back to local client diagnostic generator:', err.message);
    // Safe client fallback engine
    return {
      deviceIdentified: payload.model ? `${payload.model} (${payload.category})` : `${payload.category} Device`,
      visualObservations: [
        "Exterior casing & structural alignment inspected",
        "Hardware symptom patterns consistent with component wear or sudden stress"
      ],
      possibleCauses: [
        { cause: "Component Internal Degradation or Fatigue", probability: "High", description: "Common failure signature associated with this symptom profile." },
        { cause: "Sub-assembly Ribbon or Connection Disconnect", probability: "Medium", description: "Internal contact disruption resulting in intermittent functionality." }
      ],
      safetyWarnings: [
        "Caution: Disconnect power sources and do not insert conductive tools into open electronics chassis."
      ],
      safeInitialChecks: [
        "Perform a full power cycle / hard reboot.",
        "Inspect exterior charging contacts and ventilation grills for dust blockages."
      ],
      professionalAssistanceRecommended: true,
      recommendedAction: "Schedule a certified workbench diagnostic with an authorized FIXMATE technician.",
      suggestedRepairCategory: payload.category || "Electronics",
      indicativeCostRange: { min: 65, max: 145, currency: "USD", disclaimer: "Indicative estimate only. Verified technician will confirm exact parts & labor." },
      urgencyLevel: "Medium",
      repairComplexity: "Moderate",
      mode: "client_offline_engine",
      provider: "FIXMATE Certified Knowledge Engine (Demo Mode)",
      disclaimer: "Indicative diagnostic report. Final work and pricing authorized with verified technician."
    };
  }
}

export async function sendDiagnosticChatMessage(payload) {
  try {
    const res = await fetch(`${API_BASE}/diagnosis/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Chat diagnosis failed');
    }
    return await res.json();
  } catch (err) {
    console.warn('Chat API offline fallback:', err.message);
    return {
      reply: "I've noted the details you provided. Based on these symptoms, I am compiling your diagnostic triage report.",
      quickReplies: ["Review Diagnosis Report", "Restart Chat"],
      issueClassification: "Uncertain",
      diagnosisReport: {
        issueClassification: "Uncertain",
        classificationConfidence: 75,
        summary: "Intermittent anomaly requiring physical observation or baseline hardware test.",
        possibleCauses: [
          { cause: "Component or Firmware Anomaly", probability: "Medium", description: "Inconclusive telemetry without bench testing." }
        ],
        stepByStepSolutions: [
          "1. Perform a full power drain by disconnecting power for 30 seconds.",
          "2. Test in Safe Mode to isolate software conflicts."
        ],
        hardwareRecommendation: {
          needed: true,
          reason: "Bench diagnostic recommended if safe restart fails.",
          indicativeCost: "$45 - $95",
          recommendedSpecialist: "Authorized FIXMATE Specialist"
        },
        recommendedNextStep: "Try the safe software reboot first. If failure persists, book an inspection."
      },
      mode: "client_offline_engine",
      apiIntegrationNote: "FIXMATE Knowledge Engine (Offline Client Fallback)"
    };
  }
}

export async function calculateRepairOrReplaceAPI(payload) {
  try {
    const res = await fetch(`${API_BASE}/calculator/repair-replace`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Calculation API error');
    return await res.json();
  } catch (err) {
    console.warn('Calculator fallback calculation');
    const age = parseFloat(payload.deviceAgeYears) || 2;
    const orig = parseFloat(payload.originalPurchasePrice) || 800;
    const repair = parseFloat(payload.estimatedRepairCost) || 120;
    const depreciated = Math.max(orig * 0.2, orig * Math.pow(0.85, age));
    const costRatio = repair / depreciated;

    return {
      recommendation: costRatio > 0.65 ? 'Replace' : 'Definite Repair',
      confidenceScore: 89,
      rationale: costRatio > 0.65 
        ? 'Repair cost represents a high percentage of remaining market value. Upgrading to a new unit is recommended.'
        : 'Repairing saves significant funds compared to purchasing new, with great return on investment.',
      expectedLifespanYears: 6,
      remainingLifespanYears: Math.max(1, 6 - age),
      currentDepreciatedValue: Math.round(depreciated),
      estimatedRepairCost: Math.round(repair),
      costToValueRatioPercentage: Math.round(costRatio * 100),
      environmentalSavingsCO2Kg: Math.round(orig * 0.12),
      projectedFinancialSavings: Math.max(0, Math.round(depreciated - repair))
    };
  }
}

function getLocalBookings() {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fixmate_cached_bookings');
      if (saved) return JSON.parse(saved);
    }
  } catch (e) {}
  return [];
}

function saveLocalBooking(booking) {
  try {
    if (typeof window !== 'undefined' && booking && booking.id) {
      const existing = getLocalBookings();
      const updated = [booking, ...existing.filter(b => b.id !== booking.id)].slice(0, 50);
      localStorage.setItem('fixmate_cached_bookings', JSON.stringify(updated));
    }
  } catch (e) {}
}

function updateLocalBookingStatus(id, status, finalCost) {
  try {
    if (typeof window !== 'undefined') {
      const existing = getLocalBookings();
      const item = existing.find(b => b.id === id);
      if (item) {
        if (status) item.status = status;
        if (finalCost) item.finalCost = finalCost;
        localStorage.setItem('fixmate_cached_bookings', JSON.stringify(existing));
      }
    }
  } catch (e) {}
}

export async function fetchBookings(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/bookings?${query}`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Bookings fetch failed');
    const serverBookings = await res.json();
    const local = getLocalBookings();
    if (local.length > 0 && Array.isArray(serverBookings)) {
      const serverIds = new Set(serverBookings.map(b => b.id));
      const missingLocals = local.filter(b => !serverIds.has(b.id));
      return [...missingLocals, ...serverBookings];
    }
    return serverBookings;
  } catch (err) {
    return getLocalBookings();
  }
}

export async function createBooking(bookingData) {
  try {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookingData)
    });
    if (!res.ok) throw new Error('Booking creation failed');
    const created = await res.json();
    saveLocalBooking(created);
    return created;
  } catch (err) {
    console.warn('Fallback booking creation');
    const fallbackBooking = {
      id: `FXM-${Math.floor(9000 + Math.random() * 900)}`,
      ...bookingData,
      status: 'Booked',
      statusHistory: [{ step: 'Booked', time: 'Just now', note: 'Created in offline/demo mode' }]
    };
    saveLocalBooking(fallbackBooking);
    return fallbackBooking;
  }
}

export async function updateBookingStatus(id, { status, note, finalCost }) {
  try {
    const res = await fetch(`${API_BASE}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, note, finalCost })
    });
    if (!res.ok) throw new Error('Status update failed');
    const updated = await res.json();
    updateLocalBookingStatus(id, status, finalCost);
    return updated;
  } catch (err) {
    updateLocalBookingStatus(id, status, finalCost);
    return { id, status, note, finalCost };
  }
}

export async function fetchPassports() {
  try {
    const res = await fetch(`${API_BASE}/passports`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Passports fetch failed');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function createPassport(passportData) {
  try {
    const res = await fetch(`${API_BASE}/passports`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(passportData)
    });
    if (!res.ok) throw new Error('Passport creation failed');
    return await res.json();
  } catch (err) {
    return {
      id: `PASSPORT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      ...passportData,
      healthScore: 100,
      status: 'Optimal Condition',
      records: []
    };
  }
}

export async function fetchAdminStats() {
  try {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Admin stats fetch failed');
    return await res.json();
  } catch (err) {
    return {
      totalCustomers: 14850,
      customerGrowth: '+18.4% this month',
      registeredTechnicians: 142,
      pendingVerifications: 7,
      totalBookings: 6890,
      completedRepairs: 6412,
      activeRepairs: 318,
      pendingRequests: 42,
      avgRating: 4.93,
      platformRevenue: '$214,800',
      disputeRate: '0.28%'
    };
  }
}

export async function fetchComplaints() {
  try {
    const res = await fetch(`${API_BASE}/admin/complaints`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Complaints fetch failed');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function toggleTechnicianVerification(techId) {
  try {
    const res = await fetch(`${API_BASE}/admin/technicians/${techId}/verify`, {
      method: 'PATCH',
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Verification toggle failed');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function fetchDiagnosisHistory() {
  try {
    const res = await fetch(`${API_BASE}/diagnosis/history`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Diagnosis history fetch failed');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function fetchUserProfile() {
  try {
    const res = await fetch(`${API_BASE}/users/profile`, {
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('User profile fetch failed');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function updateUserProfile(profileData) {
  try {
    const res = await fetch(`${API_BASE}/users/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    if (!res.ok) throw new Error('Profile update failed');
    return await res.json();
  } catch (err) {
    return profileData;
  }
}

// Simulated Booking Lifecycle Progression for Demo
export async function simulateBookingStage(id) {
  try {
    const res = await fetch(`${API_BASE}/bookings/${id}/simulate-stage`, {
      method: 'POST',
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Simulate stage failed');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function resetBookingStage(id) {
  try {
    const res = await fetch(`${API_BASE}/bookings/${id}/reset-stage`, {
      method: 'POST',
      headers: { 'X-Demo-Role': getDemoRole() }
    });
    if (!res.ok) throw new Error('Reset stage failed');
    return await res.json();
  } catch (err) {
    return null;
  }
}
