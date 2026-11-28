# FIXMATE – Diagnose Smart. Repair Right.

> Premium AI-Powered Hardware Diagnosis & Verified Repair Technician Platform

FIXMATE is a next-generation repair service platform designed with the look and feel of a venture-backed technology startup. It combines neural multimodal diagnostic triage, computer-vision image inspection, smart technician matching, transparent indicative cost modeling, and an immutable Digital Repair Passport.

---

## 🚀 Key Platform Features

### 1. Brand Identity & Visual System
- **Deep Navy (`#101B2D`)** primary background with **Electric Blue (`#1769E0`)** and **Teal (`#20BFA9`)** accents.
- **Typography:** Poppins for high-impact geometric headings and Inter for crisp, legible body text.
- Glassmorphic telemetry panels, animated holographic diagnostic scanner HUD, and responsive mobile-first architecture.

### 2. AI Hardware Diagnosis & Image Inspection
- **Multimodal AI Analysis:** Accepts natural language problem symptoms and photos of damaged components (cracked screens, scorched components, error screens).
- **Observation vs. Confirmed Fault Distinction:** Clearly separates visible observations from underlying failure-mode root causes.
- **Critical Safety Guardrails:** Dynamic, high-visibility warnings for high-voltage industrial AC capacitors, volatile lithium-ion pouch expansion, and hazardous fluorinated refrigerant gases.
- **Recommended Safe Initial Checks:** Actionable, risk-free DIY steps user can take before scheduling a pro.
- **Indicative Cost Modeling:** Transparent, historical failure-mode cost bands clearly labeled as non-binding estimates.
- **Modular AI Service Integration:** Supports server-side Google Gemini 1.5 Flash multimodal models with automatic graceful fallback to the certified FIXMATE Diagnostic Knowledge Engine (Demo Mode).

### 3. Smart Technician Matching & Marketplace
- Multi-dimensional scoring algorithm matching diagnosed device category, proximity, rating, and immediate workbench parts availability.
- Comprehensive technician profiles including licenses (ACMT, EPA 608 Universal, CompTIA, NATE), bio, reviews, indicative fees, and written warranty terms.
- Multi-parameter filtering by Category, Geographic Location, Minimum Rating, and keyword search.

### 4. Interactive Customer Dashboard & Live Repair Tracker
- 6-stage lifecycle tracking: `Booked` → `Diagnostic Scheduled` → `Parts Sourced` → `Repair In Progress` → `Quality Check` → `Completed`.
- Real-time workbench audit notes and escrow status updates.
- Saved technician favorites and dispute escalation center.

### 5. Technician Workbench Portal
- Incoming booking requests with 1-click **Accept** or **Decline**.
- Customer contact and diagnostic symptom history.
- Dynamic repair phase updater with customer workbench notes and confirmed quote inputs.
- 30-day earnings analytics, pending escrow funds, and customer review tracking.

### 6. Platform Executive Admin Dashboard
- Platform KPIs: Total customers, registered technicians, lifetime booking volume, dispute ratio (0.28%), and revenue.
- Technician verification manager: Review applications, audit credentials, and grant/revoke platform certification.
- Live repair oversight across all active platform orders.
- Escrow Shield dispute resolution center.

### 7. Unique AI Utilities
- **Repair or Replace Calculator:** Weighs device age, original purchase price, repair quote, and condition against straight-line depreciation to give an honest, mathematical buy-or-repair recommendation with CO2e emissions avoided.
- **Digital Repair Passport:** Verifiable device health passport with health score (0-100), immutable repair log, warranty status, and exportable QR code for private resale value enhancement.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React Icons, Vite 8
- **Backend:** Node.js, Express.js, REST API architecture
- **AI Engine:** Google Gemini 1.5 Flash REST API + FIXMATE Expert Diagnostic Knowledge Base
- **Security:** Server-side API key containment, Escrow Shield model, zero simulated hallucinations

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
# 1. Install root, client, and server packages
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..
```

### Running the Platform
You can run the full-stack system concurrently:
```bash
# Start both client and backend server concurrently
npm start
```
Or start them individually in separate terminals:
```bash
# Terminal 1: Backend Server (runs on http://localhost:5050)
npm run server

# Terminal 2: Client Application (runs on http://localhost:5173)
npm run client
```

### Environment Configuration (Optional)
To use a live Gemini multimodal API key, edit `server/.env`:
```env
PORT=5050
GEMINI_API_KEY=your_gemini_api_key_here
```
*If no key is configured, FIXMATE automatically operates in Certified Knowledge Base Demo Mode.*

---

## 👥 Switching Personas in the Demo
Click the **"Persona"** dropdown in the top-right micro-bar of the navigation bar to instantly switch between:
1. **Customer:** Alex Rivera (manages active repairs, tests AI diagnosis, tracks status)
2. **Technician:** Marcus Vance (accepts bookings, updates stages, views earnings)
3. **Admin:** Platform Operations Director (reviews KPIs, audits technicians, oversees disputes)
