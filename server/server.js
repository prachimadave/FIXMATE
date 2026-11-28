import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import os from "os";
import { categories, technicians, initialBookings, initialPassports, mockDiagnosisHistory, customerReviews, adminStats } from "./data/mockData.js";
import { runAIDiagnosis, runChatDiagnosis, calculateRepairOrReplace } from "./services/aiService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// 1. Security Hardening: Disable Express framework fingerprinting
app.disable("x-powered-by");

// 2. HTTP Security Headers Middleware
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; connect-src 'self' http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:* https://*.vercel.app https://generativelanguage.googleapis.com;"
  );
  next();
});

// 3. CORS Hardening: Authorized Origins (supports Local Dev, Vercel Deployments, & Custom Domains)
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5050,http://127.0.0.1:5050").split(",");
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      /^https:\/\/.*\.vercel\.app$/.test(origin) ||
      (process.env.VERCEL_URL && origin.includes(process.env.VERCEL_URL))
    ) {
      return callback(null, true);
    }
    return callback(new Error("CORS policy violation: Unauthorized origin blocked."));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Demo-Role", "X-Requested-With"]
}));

// Route Prefix Normalizer: Handles all Vercel serverless request variations
app.use((req, res, next) => {
  const matchedPath = req.headers["x-matched-path"] || req.headers["x-invoke-path"];
  
  // If Vercel rewrote the URL to /api/index.js, restore the original matched path
  if (req.url.startsWith("/api/index") || req.url === "/index.js" || req.url === "/") {
    if (matchedPath && !matchedPath.startsWith("/api/index")) {
      const queryIdx = req.url.indexOf("?");
      const query = queryIdx !== -1 ? req.url.substring(queryIdx) : "";
      req.url = (matchedPath.startsWith("/api") ? matchedPath : "/api" + matchedPath) + query;
    }
  } else if (!req.url.startsWith("/api") && !req.url.startsWith("/_")) {
    // If the '/api' prefix was stripped by a proxy or rewrite
    req.url = "/api" + req.url;
  }
  next();
});

// 4. Request Body Limit (Reduced from 25mb to 10mb to prevent memory exhaustion DoS)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 5. In-Memory Sliding Window Rate Limiter (DoS & Brute-force protection)
const rateLimitStore = new Map();
function createRateLimiter({ windowMs = 60000, max = 400, message = "Too many requests. Please slow down." } = {}) {
  return (req, res, next) => {
    const ip = req.ip || req.connection?.remoteAddress || "127.0.0.1";
    const now = Date.now();
    const record = rateLimitStore.get(ip) || { count: 0, resetTime: now + windowMs };

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
    } else {
      record.count++;
    }

    rateLimitStore.set(ip, record);

    res.setHeader("X-RateLimit-Limit", max);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, max - record.count));
    res.setHeader("X-RateLimit-Reset", Math.ceil(record.resetTime / 1000));

    if (record.count > max) {
      res.setHeader("Retry-After", Math.ceil((record.resetTime - now) / 1000));
      return res.status(429).json({ error: message, retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000) });
    }

    next();
  };
}
app.use("/api/", createRateLimiter({ windowMs: 60000, max: 400 }));

// 6. Input Sanitization & Prototype Pollution Defense
function sanitizeString(str) {
  if (typeof str !== "string") return str;
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;").trim();
}

function sanitizeData(input) {
  if (!input || typeof input !== "object") return input;
  const clean = Array.isArray(input) ? [] : {};
  for (const [key, val] of Object.entries(input)) {
    // Guard against prototype pollution
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      continue;
    }
    if (typeof val === "string") {
      if (key === "imageBase64" || val.startsWith("data:image")) {
        clean[key] = val;
      } else {
        clean[key] = sanitizeString(val);
      }
    } else if (typeof val === "object" && val !== null) {
      clean[key] = sanitizeData(val);
    } else {
      clean[key] = val;
    }
  }
  return clean;
}

app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeData(req.body);
  }
  next();
});

// 7. Demo Role-Based Access Control (RBAC) Middleware
function getCallerRole(req) {
  const roleHeader = (req.headers["x-demo-role"] || req.headers["x-role"] || "").toLowerCase().trim();
  if (roleHeader) return roleHeader;
  if (req.query.role) return String(req.query.role).toLowerCase().trim();
  return null;
}

function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    const role = getCallerRole(req);
    // In demo mode: if caller explicitly specifies a role that lacks permissions, reject with 403
    if (role && !allowedRoles.includes(role)) {
      return res.status(403).json({
        error: `Access Denied: Action requires ${allowedRoles.join(" or ")} privileges. Current role: '${role}'.`,
        requiredRoles: allowedRoles,
        currentRole: role
      });
    }
    next();
  };
}

// 8. In-Memory Database Guard: Memory Leak Protection Caps
const MAX_COLLECTION_ENTRIES = 500;
function enforceCollectionCap(arr, max = MAX_COLLECTION_ENTRIES) {
  if (arr.length > max) {
    arr.length = max;
  }
}

// In-memory persistent state across live server session
let activeTechnicians = [...technicians];
let activeBookings = [...initialBookings];
let activePassports = [...initialPassports];
let activeDiagnoses = [...mockDiagnosisHistory];
let activeReviews = [...customerReviews];
let complaints = [
  {
    id: "DISP-101",
    bookingId: "FXM-8700",
    customerName: "Robert Green",
    customerEmail: "r.green@example.com",
    technicianName: "Marcus Vance",
    issueType: "Delayed Part Arrival",
    status: "Resolved",
    priority: "Low",
    date: "Nov 12, 2026",
    summary: "Screen replacement delayed by 24h due to custom delivery backorder; technician offered 15% discount."
  },
  {
    id: "DISP-102",
    bookingId: "FXM-8642",
    customerName: "Jessica Wong",
    customerEmail: "jessica.w@example.com",
    technicianName: "David Chen",
    issueType: "Follow-up Question",
    status: "Under Review",
    priority: "Medium",
    date: "Nov 16, 2026",
    summary: "Customer inquiring about battery calibration steps following logic board repair."
  }
];

// Serverless Database Persistence Adapter (/tmp storage cache)
const DB_CACHE_FILE = path.join(os.tmpdir(), "fixmate_demo_db.json");

function loadPersistedState() {
  try {
    if (fs.existsSync(DB_CACHE_FILE)) {
      const raw = fs.readFileSync(DB_CACHE_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.bookings) && parsed.bookings.length > 0) {
        activeBookings = parsed.bookings;
      }
      if (parsed && Array.isArray(parsed.passports) && parsed.passports.length > 0) {
        activePassports = parsed.passports;
      }
      if (parsed && Array.isArray(parsed.diagnoses) && parsed.diagnoses.length > 0) {
        activeDiagnoses = parsed.diagnoses;
      }
      if (parsed && parsed.profile && parsed.profile.name) {
        customerProfile = parsed.profile;
      }
    }
  } catch (err) {
    // Non-blocking fallback to initial in-memory mock data
  }
}

function persistState() {
  try {
    const state = {
      bookings: activeBookings,
      passports: activePassports,
      diagnoses: activeDiagnoses,
      profile: customerProfile,
      technicians: activeTechnicians,
      savedAt: new Date().toISOString()
    };
    fs.writeFileSync(DB_CACHE_FILE, JSON.stringify(state), "utf-8");
  } catch (err) {
    // Graceful fallback for environments with locked /tmp
  }
}

loadPersistedState();

// Health & System status
app.get("/api/health", (req, res) => {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here");
  res.json({
    status: "online",
    platform: "FIXMATE Core API (Interactive Demo Mode)",
    demoMode: true,
    livePaymentsDisabled: true,
    aiEngine: hasGeminiKey ? "Google Gemini 1.5 Flash (Demo Mode Connected)" : "FIXMATE Precision Knowledge Engine (Demo Simulation Mode)",
    hasGeminiKey,
    timestamp: new Date().toISOString()
  });
});

// Categories
app.get("/api/categories", (req, res) => {
  res.json(categories);
});

// Canonical device category normalizer for all 11 categories
function normalizeDeviceCategory(input) {
  if (!input) return "";
  const s = String(input).toLowerCase().trim();

  // 1. Refrigerator
  if (s === "refrigerator" || s.includes("refrigerator") || s.includes("fridge") || s.includes("freezer")) {
    return "refrigerator";
  }

  // 2. Air Conditioner (AC)
  if (s === "ac" || s.includes("air conditioner") || s.includes("air-conditioner") || s.includes("hvac") || s.includes("climate") || s === "air conditioning") {
    return "ac";
  }

  // 3. Washing Machine
  if (s === "washing-machine" || s.includes("washing") || s.includes("washer") || s.includes("dryer") || s.includes("laundry")) {
    return "washing-machine";
  }

  // 4. Mobile & Tablet
  if (s === "mobile-tablet" || s.includes("mobile") || s.includes("tablet") || s.includes("smartphone") || s.includes("phone") || s.includes("ipad")) {
    return "mobile-tablet";
  }

  // 5. Laptop & Computer
  if (s === "laptop-computer" || s.includes("laptop") || s.includes("computer") || s.includes("pc") || s.includes("desktop") || s.includes("macbook")) {
    return "laptop-computer";
  }

  // 6. TV & Smart TV
  if (s === "tv-smart-tv" || s.includes("tv") || s.includes("television")) {
    return "tv-smart-tv";
  }

  // 7. Microwave Oven
  if (s === "microwave-oven" || s.includes("microwave") || s.includes("oven")) {
    return "microwave-oven";
  }

  // 8. Water Purifier
  if (s === "water-purifier" || s.includes("water purifier") || s.includes("purifier") || s.includes("ro system") || s.includes("ro purifier") || s.includes("water-filter")) {
    return "water-purifier";
  }

  // 9. Geyser
  if (s === "geyser" || s.includes("geyser") || s.includes("water heater") || s.includes("water-heater") || s.includes("water heating") || s.includes("boiler")) {
    return "geyser";
  }

  // 10. Mixer & Grinder
  if (s === "mixer-grinder" || s.includes("mixer") || s.includes("grinder") || s.includes("blender") || s.includes("juicer") || s.includes("food processor")) {
    return "mixer-grinder";
  }

  // 11. Other Home Appliances
  if (s === "other-appliances" || s.includes("other") || s.includes("appliances") || s.includes("appliance") || s.includes("induction") || s.includes("vacuum") || s.includes("iron")) {
    return "other-appliances";
  }

  return s;
}

function technicianMatchesCategory(tech, targetCategory) {
  const targetCanonical = normalizeDeviceCategory(targetCategory);
  if (!targetCanonical) return false;

  return (tech.categories || []).some(cat => normalizeDeviceCategory(cat) === targetCanonical);
}

// Technicians listing & filtering
app.get("/api/technicians", (req, res) => {
  const { category, location, minRating, search } = req.query;
  let results = [...activeTechnicians];

  if (category && category !== "all") {
    results = results.filter(t => technicianMatchesCategory(t, category));
  }

  if (location && location !== "all") {
    results = results.filter(t => t.serviceLocation.toLowerCase().includes(location.toLowerCase()));
  }

  if (minRating) {
    results = results.filter(t => t.rating >= parseFloat(minRating));
  }

  if (search) {
    const s = search.toLowerCase();
    results = results.filter(t =>
      t.name.toLowerCase().includes(s) ||
      t.specialization.toLowerCase().includes(s) ||
      t.bio.toLowerCase().includes(s)
    );
  }

  res.json(results);
});

// Single technician
app.get("/api/technicians/:id", (req, res) => {
  const tech = activeTechnicians.find(t => t.id === req.params.id);
  if (!tech) return res.status(404).json({ error: "Technician not found" });
  res.json(tech);
});

// Smart AI Technician Matching strictly by category (Requirements 1 - 7)
app.post("/api/technicians/match", (req, res) => {
  const { category, urgency, locationPreference, specialization, damagedComponent } = req.body;
  
  const canonicalCategory = normalizeDeviceCategory(category);
  const normLocation = (locationPreference || "").toLowerCase().trim();
  const normSpecialization = (specialization || damagedComponent || "").toLowerCase().trim();

  // 1. STRICT CATEGORY FILTERING (Requirement 1, 2, 3, 4, 5, 6)
  // Refrigerator problems must show Refrigerator specialists only.
  // AC problems must show AC specialists only.
  // Washing Machine problems must show Washing Machine specialists only.
  // Never recommend unrelated technicians.
  const strictlyMatched = activeTechnicians.filter(tech => {
    return technicianMatchesCategory(tech, canonicalCategory);
  });

  // If no technicians match this category, return empty array immediately (Requirement 7)
  if (strictlyMatched.length === 0) {
    return res.json([]);
  }

  // 2. Score ONLY the strictly matched specialists
  const scored = strictlyMatched.map(tech => {
    let matchScore = 85; // High base score for certified category specialists
    const matchReasons = [];

    // Category certification reason
    const categoryLabel = category || tech.specialization;
    matchReasons.push(`Certified ${categoryLabel} Specialist`);

    // Specialization & Damaged Component Match
    const techSpec = (tech.specialization + " " + tech.bio + " " + (tech.certifications || []).join(" ")).toLowerCase();
    if (normSpecialization && (techSpec.includes(normSpecialization) || normSpecialization.split(/\s+/).some(w => w.length > 4 && techSpec.includes(w)))) {
      matchScore += 7;
      matchReasons.push(`Direct expertise in ${specialization || damagedComponent}`);
    }

    // Customer Location & Service Area Proximity
    const techLoc = tech.serviceLocation.toLowerCase();
    if (normLocation && normLocation !== "all" && (techLoc.includes(normLocation) || normLocation.includes(techLoc) ||
        normLocation.split(/\s+/).some(word => word.length > 3 && techLoc.includes(word)))) {
      matchScore += 4;
      matchReasons.push(`Covers your service area (${tech.serviceLocation.split('&')[0].trim()})`);
    } else {
      matchReasons.push(`Servicing ${tech.serviceLocation}`);
    }

    // Rating & Experience Bonus
    if (tech.rating >= 4.95) {
      matchScore += 2;
      matchReasons.push(`Top 1% rated technician (${tech.rating} ★, ${tech.experience})`);
    } else if (tech.rating >= 4.9) {
      matchScore += 1;
    }

    // Live Availability Bonus
    if (tech.availability.toLowerCase().includes("today")) {
      matchScore += 2;
      matchReasons.push(`Same-day dispatch available`);
    }

    const uniqueReasons = [...new Set(matchReasons)].slice(0, 3);

    return {
      ...tech,
      aiMatchScore: Math.min(99, Math.max(75, matchScore)),
      matchReasons: uniqueReasons
    };
  });

  // Sort strictly matched specialists by aiMatchScore descending
  scored.sort((a, b) => b.aiMatchScore - a.aiMatchScore);

  res.json(scored);
});

// AI Diagnosis & Image Analysis
app.post("/api/diagnosis", async (req, res) => {
  try {
    const { category, model, description, imageBase64, mimeType } = req.body;

    if (!category && !description) {
      return res.status(400).json({ error: "Please provide a device category or problem description." });
    }

    const diagnosisResult = await runAIDiagnosis({
      category: category || "General Electronics",
      model: model || "",
      description: description || "Device exhibiting malfunction",
      imageBase64,
      mimeType
    });

    // Save to diagnosis history
    const newDiag = {
      id: `DIAG-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toLocaleString(),
      category: diagnosisResult.suggestedRepairCategory,
      deviceModel: model || `${diagnosisResult.suggestedRepairCategory} Device`,
      problemText: description,
      confidence: "93%",
      urgency: diagnosisResult.urgencyLevel,
      safetyLevel: diagnosisResult.safetyWarnings[0] || "Safe to handle",
      estimatedCost: `$${diagnosisResult.indicativeCostRange.min} - $${diagnosisResult.indicativeCostRange.max}`,
      recommendedAction: diagnosisResult.recommendedAction
    };
    activeDiagnoses.unshift(newDiag);
    enforceCollectionCap(activeDiagnoses, 200);
    persistState();

    res.json({
      ...diagnosisResult,
      diagnosisId: newDiag.id
    });
  } catch (error) {
    console.error("Diagnosis error:", error?.message?.slice(0, 150));
    res.status(500).json({ error: "Failed to generate diagnosis. Please try again." });
  }
});

// Saved AI Diagnosis History
app.get("/api/diagnosis/history", (req, res) => {
  res.json(activeDiagnoses);
});

// Conversational AI Smart Diagnosis Endpoint
app.post("/api/diagnosis/chat", async (req, res) => {
  try {
    const { messages = [], category = "mobile-tablet", model = "", platform = null } = req.body;
    if (!messages.length) {
      return res.status(400).json({ error: "Please provide conversation messages." });
    }

    const chatResponse = await runChatDiagnosis({ messages, category, model, platform });
    res.json(chatResponse);
  } catch (error) {
    console.error("Chat diagnosis error:", error?.message?.slice(0, 150));
    res.status(500).json({ error: "Failed to generate chat diagnosis. Please try again." });
  }
});

// Repair or Replace Calculator
app.post("/api/calculator/repair-replace", (req, res) => {
  try {
    const result = calculateRepairOrReplace(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: "Calculation failed", details: err.message });
  }
});

// Bookings (Data Minimization & Privacy Protection)
app.get("/api/bookings", (req, res) => {
  const { customerId, technicianId, role } = req.query;
  const callerRole = getCallerRole(req) || role;
  let results = [...activeBookings];

  if (customerId) {
    results = results.filter(b => b.customerId === customerId);
  } else if (technicianId) {
    results = results.filter(b => b.technicianId === technicianId);
  } else if (callerRole === "customer") {
    // Privacy: customer role only accesses their own demo bookings
    results = results.filter(b => b.customerId === "cust-1");
  } else if (callerRole === "technician") {
    // Privacy: technician role only accesses their assigned repair jobs
    results = results.filter(b => b.technicianId === "tech-1" || b.technicianId === "tech-5");
  }

  res.json(results);
});

app.get("/api/bookings/:id", (req, res) => {
  const booking = activeBookings.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json(booking);
});

app.post("/api/bookings", (req, res) => {
  const {
    customerId = "cust-1",
    customerName,
    customerEmail = "alex.rivera@example.com",
    customerPhone,
    deviceCategory,
    deviceModel,
    technicianId,
    issueSummary,
    serviceType = "Doorstep On-Site Service",
    address,
    scheduledDate,
    scheduledSlot,
    estimatedCost = "$80 - $140"
  } = req.body;

  // Demo-friendly Validation (Requirements 3, 4, 7: sample data, no real personal info required)
  if (!customerName || !customerName.trim()) {
    return res.status(400).json({ error: "Customer name is required (sample/demo name accepted)." });
  }

  const cleanPhone = (customerPhone || "").replace(/\D/g, "");
  if (!customerPhone || cleanPhone.length < 3) {
    return res.status(400).json({ error: "Please provide a valid sample phone number (at least 3 digits)." });
  }

  if (!address || !address.trim()) {
    return res.status(400).json({ error: "Service address is required (sample/demo address accepted)." });
  }

  if (!technicianId) {
    return res.status(400).json({ error: "A matched technician must be selected." });
  }

  const tech = activeTechnicians.find(t => t.id === technicianId);
  if (!tech) {
    return res.status(404).json({ error: "Selected technician was not found in registry." });
  }

  if (!deviceCategory || !deviceCategory.trim()) {
    return res.status(400).json({ error: "Device category is required." });
  }

  if (!issueSummary || !issueSummary.trim()) {
    return res.status(400).json({ error: "Diagnosed problem description is required." });
  }

  if (!scheduledDate || !scheduledDate.trim()) {
    return res.status(400).json({ error: "Scheduled appointment date is required." });
  }

  if (!scheduledSlot || !scheduledSlot.trim()) {
    return res.status(400).json({ error: "Scheduled appointment time slot is required." });
  }

  // Unique Booking ID Generation (Requirement 6)
  let bookingId;
  do {
    bookingId = `FXM-${Math.floor(8900 + Math.random() * 1000)}`;
  } while (activeBookings.some(b => b.id === bookingId));

  const newBooking = {
    id: bookingId,
    customerId,
    customerName: customerName.trim(),
    customerEmail: (customerEmail || "demo.customer@fixmate.test").trim(),
    customerPhone: customerPhone.trim(),
    deviceCategory: deviceCategory.trim(),
    deviceModel: (deviceModel || `${deviceCategory} Device`).trim(),
    technicianId: tech.id,
    technicianName: tech.name,
    technicianAvatar: tech.avatar,
    technicianSpecialization: tech.specialization,
    issueSummary: issueSummary.trim(),
    status: "Booked",
    isDemo: true,
    isSimulatedTransaction: true,
    statusHistory: [
      { step: "Booked", time: "Just now", note: "Demo booking confirmed (Simulated Escrow Protection)" }
    ],
    estimatedCost: estimatedCost || "$85 - $160",
    finalCost: "Pending Diagnostic",
    scheduledDate: scheduledDate.trim(),
    scheduledSlot: scheduledSlot.trim(),
    serviceType: serviceType.trim(),
    address: address.trim(),
    paymentStatus: "Simulated Escrow (Demo Mode - $0 Charged)",
    createdAt: new Date().toISOString(),
    aiPassportId: `PASSPORT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  };

  activeBookings.unshift(newBooking);
  enforceCollectionCap(activeBookings);
  persistState();
  res.status(201).json(newBooking);
});

// Demo Simulated Stage Progression Endpoint (Requirement 6)
app.post("/api/bookings/:id/simulate-stage", (req, res) => {
  const { id } = req.params;
  const booking = activeBookings.find(b => b.id === id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  const sequence = [
    "Booked",
    "Diagnostic Scheduled",
    "Parts Sourced",
    "Repair In Progress",
    "Quality Check",
    "Completed"
  ];
  const currentIdx = sequence.indexOf(booking.status);
  const nextIdx = currentIdx < sequence.length - 1 ? currentIdx + 1 : 0;
  const nextStatus = sequence[nextIdx];

  const notesMap = {
    "Diagnostic Scheduled": "Technician confirmed appointment; dispatched diagnostic toolkit.",
    "Parts Sourced": "OEM-certified component assembly checked from regional inventory.",
    "Repair In Progress": "Hardware disassembly and precision soldering in clean environment.",
    "Quality Check": "Bench diagnostic multi-meter & thermal imaging verification passed.",
    "Completed": "Customer sign-off simulated; Escrow released to technician.",
    "Booked": "Reset to initial booking stage for demonstration."
  };

  booking.status = nextStatus;
  if (!booking.statusHistory) booking.statusHistory = [];
  booking.statusHistory.push({
    step: nextStatus,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    note: notesMap[nextStatus] || `Stage transitioned to ${nextStatus} (Demo Simulation)`
  });

  if (nextStatus === "Completed" && (!booking.finalCost || booking.finalCost === "Pending Diagnostic")) {
    booking.finalCost = "$145.00";
  }

  persistState();
  res.json(booking);
});

// Demo Reset Booking Stage Endpoint
app.post("/api/bookings/:id/reset-stage", (req, res) => {
  const { id } = req.params;
  const booking = activeBookings.find(b => b.id === id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  booking.status = "Booked";
  if (!booking.statusHistory) booking.statusHistory = [];
  booking.statusHistory.push({
    step: "Booked",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    note: "Reset to initial Booked state for demonstration."
  });

  persistState();
  res.json(booking);
});

// Update booking status (RBAC: Technician or Admin only)
app.patch("/api/bookings/:id/status", requireRole(["technician", "admin"]), (req, res) => {
  const { id } = req.params;
  const { status, note, finalCost } = req.body;

  const booking = activeBookings.find(b => b.id === id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  if (status) {
    booking.status = status;
    booking.statusHistory.push({
      step: status,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: note || `Status transitioned to ${status}`
    });
  }

  if (finalCost) {
    booking.finalCost = finalCost;
  }

  persistState();
  res.json(booking);
});

// Passports
app.get("/api/passports", (req, res) => {
  res.json(activePassports);
});

app.get("/api/passports/:id", (req, res) => {
  const p = activePassports.find(pass => pass.id === req.params.id);
  if (!p) return res.status(404).json({ error: "Passport not found" });
  res.json(p);
});

app.post("/api/passports", (req, res) => {
  const { deviceName, category, serialNumber, purchaseDate } = req.body;
  const newPassport = {
    id: `PASSPORT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    deviceName: deviceName || "Registered Device",
    category: category || "Electronics",
    serialNumber: serialNumber || `SN-${Math.floor(100000 + Math.random() * 900000)}`,
    purchaseDate: purchaseDate || "2024",
    healthScore: 100,
    status: "Optimal Condition",
    totalRepairs: 0,
    totalSpent: "$0",
    records: [
      {
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        type: "Initial Device Registration & Health Baseline Scan",
        technician: "FIXMATE Diagnostic Engine",
        cost: "$0.00",
        notes: "Baseline hardware specs verified; device passport activated.",
        warrantyUntil: "Active"
      }
    ]
  };
  activePassports.unshift(newPassport);
  enforceCollectionCap(activePassports, 200);
  persistState();
  res.status(201).json(newPassport);
});

// Admin stats & operations (RBAC Protected)
app.get("/api/admin/stats", (req, res) => {
  res.json({
    ...adminStats,
    totalBookings: activeBookings.length + 6890,
    totalTechnicians: activeTechnicians.length,
    activeRepairs: activeBookings.filter(b => b.status === "Repair In Progress").length + 318,
    pendingBookings: activeBookings.filter(b => b.status === "Booked" || b.status === "Diagnostic Scheduled").length
  });
});

app.get("/api/admin/complaints", requireRole(["admin"]), (req, res) => {
  res.json(complaints);
});

app.patch("/api/admin/technicians/:id/verify", requireRole(["admin"]), (req, res) => {
  const tech = activeTechnicians.find(t => t.id === req.params.id);
  if (!tech) return res.status(404).json({ error: "Technician not found" });
  tech.verified = !tech.verified;
  persistState();
  res.json(tech);
});

// Customer Profile (Whitelisted Fields & Prototype Pollution Guard)
let customerProfile = {
  id: "cust-1",
  name: "Alex Rivera",
  email: "alex.rivera@example.com",
  phone: "+1 (555) 234-8971",
  address: "742 Evergreen Terrace, Suite 4B",
  city: "San Francisco, CA 94107",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
  preferredServiceMode: "Doorstep On-Site Service",
  notifySms: true,
  notifyEmail: true,
  notifyWhatsapp: false
};

app.get("/api/users/profile", (req, res) => {
  res.json(customerProfile);
});

app.put("/api/users/profile", (req, res) => {
  const allowedFields = [
    "name", "email", "phone", "address", "city",
    "avatar", "preferredServiceMode", "notifySms",
    "notifyEmail", "notifyWhatsapp"
  ];
  const sanitizedUpdate = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      sanitizedUpdate[field] = req.body[field];
    }
  }
  customerProfile = { ...customerProfile, ...sanitizedUpdate };
  persistState();
  res.json(customerProfile);
});

// Reviews and Testimonials
app.get("/api/reviews", (req, res) => {
  res.json(activeReviews);
});

// Start Server (Standalone Local Process only - never during serverless imports)
const isDirectRun = process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("server/server.js");
if (isDirectRun && process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`FIXMATE Backend Server listening on port ${PORT}`);
    console.log(`API Health: http://localhost:${PORT}/api/health`);
  });
}

export default app;
