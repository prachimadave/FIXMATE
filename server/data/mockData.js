export const categories = [
  {
    id: "mobile-tablet",
    aliases: ["mobile", "tablet"],
    name: "Mobile & Tablet",
    fullName: "Smartphone & Tablet Repair",
    icon: "Smartphone",
    description: "Screen cracks, battery degradation, charging ports, water damage & logic boards.",
    avgCost: "$45 - $160",
    turnaround: "1 - 3 hours",
    commonIssues: ["Shattered OLED/LCD", "Battery drains quickly", "No power / bootloop", "Speaker or microphone distortion", "Camera lens cracked"]
  },
  {
    id: "laptop-computer",
    aliases: ["laptop", "computer", "pc"],
    name: "Laptop & Computer",
    fullName: "Laptop, Desktop & PC Diagnostics",
    icon: "Laptop",
    description: "Thermal throttling, motherboard short circuits, keyboard replacement, SSD upgrades & data recovery.",
    avgCost: "$60 - $220",
    turnaround: "4 - 24 hours",
    commonIssues: ["Blue screen of death", "Overheating / fan grinding", "Spill damage", "Hinge breakages", "Broken keyboard / trackpad"]
  },
  {
    id: "tv-smart-tv",
    aliases: ["television", "tv"],
    name: "TV & Smart TV",
    fullName: "Smart TV, OLED & QLED Displays",
    icon: "Tv",
    description: "Backlight LED burnouts, T-Con timing boards, HDMI port replacement & power board capacitors.",
    avgCost: "$50 - $210",
    turnaround: "24 - 48 hours",
    commonIssues: ["Sound works but black screen", "Horizontal / vertical colored lines", "Flickering backlight", "TV won't power on from standby", "HDMI ports not detected"]
  },
  {
    id: "refrigerator",
    aliases: ["fridge"],
    name: "Refrigerator",
    fullName: "Refrigerator & Freezer Systems",
    icon: "Refrigerator",
    description: "Inverter compressor failures, defrost timer malfunction, thermostat & gasket leaks.",
    avgCost: "$70 - $230",
    turnaround: "Same-day on-site",
    commonIssues: ["Freezer cold but fridge warm", "Continuous ice buildup", "Clicking sound from compressor", "Water pooling underneath", "Food spoiling prematurely"]
  },
  {
    id: "washing-machine",
    aliases: ["washer"],
    name: "Washing Machine",
    fullName: "Washer & Dryer Systems",
    icon: "Disc",
    description: "Drum bearing wear, drainage pump blockages, drive belts & PCB board glitches.",
    avgCost: "$65 - $190",
    turnaround: "Same-day on-site",
    commonIssues: ["Drum won't spin", "Violent shaking / banging", "Water will not drain", "Door lock won't release", "Error codes during cycle"]
  },
  {
    id: "ac",
    aliases: ["air-conditioner", "hvac"],
    name: "Air Conditioner (AC)",
    fullName: "Air Conditioner & HVAC Services",
    icon: "Wind",
    description: "Refrigerant gas leaks, compressor triage, coil cleaning & thermostat failure.",
    avgCost: "$75 - $250",
    turnaround: "Same-day on-site",
    commonIssues: ["AC blowing warm air", "Water dripping inside room", "Unusual buzzing / rattling", "Frequent power tripping", "Sensor error codes"]
  },
  {
    id: "microwave-oven",
    aliases: ["microwave", "oven"],
    name: "Microwave Oven",
    fullName: "Microwave & Convection Ovens",
    icon: "Microwave",
    description: "Magnetron heating failures, high-voltage diode burnout, sparking waveguide & turntable motor.",
    avgCost: "$40 - $130",
    turnaround: "2 - 6 hours",
    commonIssues: ["Runs but does not heat food", "Sparks inside cooking cavity", "Turntable plate won't rotate", "Door latch sensor error", "Touchpad keypad unresponsive"]
  },
  {
    id: "water-purifier",
    aliases: ["ro", "water-filter"],
    name: "Water Purifier",
    fullName: "RO, UV & Alkaline Water Purifiers",
    icon: "Droplets",
    description: "RO membrane descaling, sediment/carbon filter changes, booster pump & auto-cutoff solenoid.",
    avgCost: "$35 - $110",
    turnaround: "Same-day on-site",
    commonIssues: ["Continuous water leakage from base", "Water flow too slow / trickling", "Foul taste or odor in water", "Booster pump vibrating loudly", "Auto-cutoff not stopping wastewater"]
  },
  {
    id: "geyser",
    aliases: ["water-heater"],
    name: "Geyser",
    fullName: "Electric & Gas Geyser (Water Heater)",
    icon: "Flame",
    description: "Heating element burnout, thermostat scale, pressure relief safety valve & tank leaks.",
    avgCost: "$45 - $140",
    turnaround: "Same-day on-site",
    commonIssues: ["Water not heating at all", "Geyser trips MCB / earth leakage", "Low hot water pressure", "Water leaking from safety valve", "Overheating / scalding water steam"]
  },
  {
    id: "mixer-grinder",
    aliases: ["blender", "juicer"],
    name: "Mixer & Grinder",
    fullName: "Mixer Grinder, Juicer & Blender",
    icon: "Blender",
    description: "Motor coupler replacement, carbon brush wear, overload switch reset & jar blade bearing freeze.",
    avgCost: "$25 - $75",
    turnaround: "1 - 3 hours",
    commonIssues: ["Motor humming but blade not spinning", "Burning smell during operation", "Overload trip button keeps popping", "Jar leaking from coupler base", "Excessive sparks from motor brushes"]
  },
  {
    id: "other-appliances",
    aliases: ["appliances", "small-appliances"],
    name: "Other Home Appliances",
    fullName: "Small & Major Home Appliances",
    icon: "Home",
    description: "Air purifiers, vacuum cleaners, induction cooktops, dishwashers, iron boxes & home electronics.",
    avgCost: "$35 - $150",
    turnaround: "Same-day to 48 hours",
    commonIssues: ["Induction stove shows error code E0/E1", "Air purifier filter indicator stuck", "Vacuum suction loss / motor whine", "Appliance will not power on", "Intermittent electrical cord connection"]
  }
];

export const technicians = [
  {
    id: "tech-1",
    name: "Marcus Vance",
    specialization: "Apple Certified & Micro-soldering Master",
    categories: ["mobile-tablet", "laptop-computer", "mobile", "laptop"],
    experience: "9+ Years",
    rating: 4.96,
    reviewCount: 238,
    serviceLocation: "Downtown Metro & Tech District",
    indicativeFee: "$45 diagnostic · ~$85 typical fix",
    availability: "Available Today (Slots at 2:30 PM & 4:00 PM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    badge: "Top Rated Expert",
    bio: "Former lead technician at certified Apple & Dell service centers with 9+ years of micro-soldering, SMD board rework, and precision repair experience.",
    certifications: ["Apple Certified Mac Technician (ACMT)", "IPC-A-610 Soldering Specialist", "CompTIA A+"],
    completedJobs: 1420,
    phone: "+1 (555) 382-9102",
    email: "marcus.vance@fixmate.pro",
    workingHours: "Mon - Sat: 8:00 AM - 7:00 PM",
    warrantyPeriod: "90 Days Warranty on Parts & Labor"
  },
  {
    id: "tech-2",
    name: "Elena Rostova",
    specialization: "HVAC & Inverter Climate Systems Engineer",
    categories: ["ac", "geyser", "refrigerator"],
    experience: "11+ Years",
    rating: 4.92,
    reviewCount: 312,
    serviceLocation: "Northside, West Suburbs & Greater Valley",
    indicativeFee: "$60 on-site visit · ~$120 typical fix",
    availability: "Available Tomorrow (Morning slot 9:30 AM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    badge: "HVAC Master Pro",
    bio: "Licensed mechanical engineer specializing in residential split ACs, multi-inverter HVACs, eco-friendly R32/R410A refrigerant recovery, and high-pressure heating systems.",
    certifications: ["EPA Section 608 Universal Certification", "NATE Certified Technician", "Daikin Inverter Specialist"],
    completedJobs: 1890,
    phone: "+1 (555) 749-3211",
    email: "elena.r@fixmate.pro",
    workingHours: "Mon - Sun: 7:00 AM - 6:00 PM",
    warrantyPeriod: "180 Days Extended Warranty on Compressors"
  },
  {
    id: "tech-3",
    name: "David Chen",
    specialization: "Laptop Motherboard & Data Recovery Architect",
    categories: ["laptop-computer", "tv-smart-tv", "laptop", "television"],
    experience: "8+ Years",
    rating: 4.98,
    reviewCount: 195,
    serviceLocation: "Central Business District & East Bay",
    indicativeFee: "$50 inspection · ~$110 typical fix",
    availability: "Available Today (1 slot remaining at 5:00 PM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    badge: "Board Level Wizard",
    bio: "Specialist in thermal paste restoration, liquid spill ultrasonic cleaning, GPU reballing, and NAND flash data recovery across ThinkPad, MacBook, and ASUS ROG series.",
    certifications: ["CompTIA Network+ & Security+", "Microchip Certified Hardware Engineer"],
    completedJobs: 980,
    phone: "+1 (555) 492-1084",
    email: "david.chen@fixmate.pro",
    workingHours: "Mon - Fri: 9:00 AM - 8:00 PM",
    warrantyPeriod: "90 Days Warranty"
  },
  {
    id: "tech-4",
    name: "Tariq Mansour",
    specialization: "Smart Refrigeration & Cooling Systems Lead",
    categories: ["refrigerator", "microwave-oven", "water-purifier"],
    experience: "12+ Years",
    rating: 4.89,
    reviewCount: 264,
    serviceLocation: "South Metro, Midtown & Harbor Area",
    indicativeFee: "$55 diagnostic · ~$115 typical fix",
    availability: "Available Today (Express Dispatch in 90 mins)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    badge: "Fast Dispatch",
    bio: "Decade of high-end French door and side-by-side smart refrigerator repair. Expert in Samsung Twin Cooling, LG Linear Compressors, and sealed system calibration.",
    certifications: ["AHAM Certified Appliance Technician", "Sub-Zero Factory Certified Tech"],
    completedJobs: 2150,
    phone: "+1 (555) 831-4099",
    email: "tariq.m@fixmate.pro",
    workingHours: "Mon - Sat: 7:30 AM - 8:30 PM",
    warrantyPeriod: "120 Days Compressor Warranty"
  },
  {
    id: "tech-5",
    name: "Sarah Jenkins",
    specialization: "Washer & Dryer Electromechanical Specialist",
    categories: ["washing-machine", "mixer-grinder", "other-appliances"],
    experience: "7+ Years",
    rating: 4.94,
    reviewCount: 178,
    serviceLocation: "City Center, North Hill & Riverside",
    indicativeFee: "$50 on-site · ~$95 typical fix",
    availability: "Available Tomorrow (Slots starting 10:00 AM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    badge: "Eco-Repair Certified",
    bio: "Passionate about zero-waste appliance life extension. Expert in direct-drive motor alignments, drain pump rebuilds, and silent drum dampener retrofitting.",
    certifications: ["Bosch & Siemens Authorized Service Partner", "Appliance Mechanics Diploma"],
    completedJobs: 870,
    phone: "+1 (555) 629-8471",
    email: "sarah.j@fixmate.pro",
    workingHours: "Tue - Sun: 8:00 AM - 6:00 PM",
    warrantyPeriod: "90 Days Warranty"
  },
  {
    id: "tech-6",
    name: "Arjun Patel",
    specialization: "OLED/QLED Display & TV Mainboard Specialist",
    categories: ["tv-smart-tv", "television", "microwave-oven"],
    experience: "10+ Years",
    rating: 4.91,
    reviewCount: 220,
    serviceLocation: "Westside, Valley & Central Hills",
    indicativeFee: "$50 diagnostic · ~$100 typical fix",
    availability: "Available Today (Slots at 3:15 PM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    badge: "Display Panel Specialist",
    bio: "Trained in Sony Bravia, LG OLED evo, and Samsung Neo QLED micro-LED array repair. Capable of pinpoint board-level capacitor, MOSFET, and ribbon cable rebuilds.",
    certifications: ["Sony Certified Display Tech", "CEDIA Electronic Systems Tech"],
    completedJobs: 1340,
    phone: "+1 (555) 912-3841",
    email: "arjun.patel@fixmate.pro",
    workingHours: "Mon - Sat: 9:00 AM - 7:00 PM",
    warrantyPeriod: "90 Days on Backlight & Board Parts"
  },
  {
    id: "tech-7",
    name: "Suresh Raman",
    specialization: "Water Purifier & Thermal Heating Specialist",
    categories: ["water-purifier", "geyser", "other-appliances"],
    experience: "8+ Years",
    rating: 4.95,
    reviewCount: 204,
    serviceLocation: "Greater Metro, East Suburbs & High-Tech Corridor",
    indicativeFee: "$40 on-site · ~$80 typical fix",
    availability: "Available Today (Express Slot 1:00 PM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    badge: "PureWater & Heating Lead",
    bio: "Certified water quality & heating systems technician with deep expertise in multi-stage RO/UV filtration, booster pump calibrators, thermostat safety triggers, and anode rod preservation.",
    certifications: ["WQA Certified Water Specialist", "National Electrical Safety Code (NESC)"],
    completedJobs: 1120,
    phone: "+1 (555) 782-9901",
    email: "suresh.raman@fixmate.pro",
    workingHours: "Mon - Sun: 8:00 AM - 8:00 PM",
    warrantyPeriod: "100 Days Warranty on Filters & Heating Coils"
  },
  {
    id: "tech-8",
    name: "Anita Desai",
    specialization: "Kitchen Electromechanical & Small Appliance Master",
    categories: ["mixer-grinder", "microwave-oven", "other-appliances"],
    experience: "7+ Years",
    rating: 4.93,
    reviewCount: 165,
    serviceLocation: "City Central, Uptown & West End",
    indicativeFee: "$35 diagnostic · ~$65 typical fix",
    availability: "Available Today (Slots at 4:30 PM)",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    badge: "Precision Kitchen Pro",
    bio: "Specializes in high-torque motor servicing, coupler realignment, microwave magnetron circuit triage, induction cooktop IGBT replacement, and food prep appliances.",
    certifications: ["Certified Electrical Appliance Technician", "Safety First High-Voltage Certified"],
    completedJobs: 940,
    phone: "+1 (555) 431-8890",
    email: "anita.desai@fixmate.pro",
    workingHours: "Mon - Sat: 9:00 AM - 6:30 PM",
    warrantyPeriod: "90 Days Warranty on Motor & Replaced Parts"
  }
];

export const initialBookings = [
  {
    id: "FXM-8921",
    customerId: "cust-1",
    customerName: "Alex Rivera",
    customerEmail: "alex.rivera@example.com",
    customerPhone: "+1 (555) 234-8971",
    deviceCategory: "Mobile & Tablet",
    deviceModel: "iPhone 14 Pro Max",
    technicianId: "tech-1",
    technicianName: "Marcus Vance",
    technicianAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    issueSummary: "Cracked Ceramic Shield front glass after drop on pavement; touch digitizer intermittently unresponsive in top quadrant.",
    status: "Repair In Progress",
    statusHistory: [
      { step: "Booked", time: "Today, 09:15 AM", note: "Booking confirmed via AI triage recommendations" },
      { step: "Diagnostic Scheduled", time: "Today, 10:30 AM", note: "Device handed over at downtown workbench" },
      { step: "Parts Sourced", time: "Today, 11:45 AM", note: "OEM-grade OLED assembly & adhesive gasket prepared" },
      { step: "Repair In Progress", time: "Today, 01:20 PM", note: "Screen replacement & FaceID transfer in cleanroom enclosure" }
    ],
    estimatedCost: "$120 - $145",
    finalCost: "$135.00",
    scheduledDate: "Nov 23, 2026",
    scheduledSlot: "11:00 AM - 1:00 PM",
    serviceType: "Workbench Express Drop-off",
    address: "742 Evergreen Terrace, Suite 4B",
    paymentStatus: "Payment Authorized (Escrow)",
    aiPassportId: "PASSPORT-IP14P-992"
  },
  {
    id: "FXM-8840",
    customerId: "cust-1",
    customerName: "Alex Rivera",
    customerEmail: "alex.rivera@example.com",
    customerPhone: "+1 (555) 234-8971",
    deviceCategory: "Air Conditioner (AC)",
    deviceModel: "Daikin Inverter Split AC 1.5 Ton",
    technicianId: "tech-2",
    technicianName: "Elena Rostova",
    technicianAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    issueSummary: "Blowing ambient room air, outdoor compressor clicking without spinning fan. Error code U0 reported.",
    status: "Completed",
    statusHistory: [
      { step: "Booked", time: "Nov 14, 08:30 AM", note: "On-site visit scheduled" },
      { step: "Diagnostic Scheduled", time: "Nov 14, 11:00 AM", note: "Technician arrived with pressure gauges" },
      { step: "Parts Sourced", time: "Nov 14, 01:00 PM", note: "Dual run capacitor & R32 refrigerant top-up verified" },
      { step: "Repair In Progress", time: "Nov 14, 02:15 PM", note: "Capacitor replaced and leak pressure-tested" },
      { step: "Quality Check", time: "Nov 14, 03:00 PM", note: "Vent blowing at 16°C cold output" },
      { step: "Completed", time: "Nov 14, 03:30 PM", note: "Digital warranty signed & Passport updated" }
    ],
    estimatedCost: "$130 - $180",
    finalCost: "$155.00",
    scheduledDate: "Nov 14, 2026",
    scheduledSlot: "11:00 AM - 3:30 PM",
    serviceType: "At-Home Doorstep Service",
    address: "742 Evergreen Terrace, Suite 4B",
    paymentStatus: "Paid",
    ratingGiven: 5,
    customerReview: "Elena was phenomenal! Identified the faulty capacitor within 15 minutes, replaced it cleanly, and charged exactly what was estimated.",
    aiPassportId: "PASSPORT-DKN-541"
  },
  {
    id: "FXM-8799",
    customerId: "cust-2",
    customerName: "Samantha Reed",
    customerEmail: "samantha.r@example.com",
    customerPhone: "+1 (555) 891-3420",
    deviceCategory: "Laptop & Computer",
    deviceModel: "MacBook Pro 16-inch M1 Max",
    technicianId: "tech-3",
    technicianName: "David Chen",
    technicianAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    issueSummary: "Spilled water over trackpad. Keyboard backlight flickers and battery won't accept charge beyond 1%.",
    status: "Diagnostic Scheduled",
    statusHistory: [
      { step: "Booked", time: "Nov 17, 04:10 PM", note: "Urgent enterprise triage" },
      { step: "Diagnostic Scheduled", time: "Nov 18, 02:00 PM", note: "Ultrasonic cleaning & inspection on schedule" }
    ],
    estimatedCost: "$140 - $280",
    finalCost: "Pending Diagnostic",
    scheduledDate: "Nov 23, 2026",
    scheduledSlot: "02:00 PM - 04:00 PM",
    serviceType: "Workbench Inspection",
    address: "320 Market Street, Tech Hub",
    paymentStatus: "Deposit Paid ($50)",
    aiPassportId: "PASSPORT-MBP16-102"
  }
];

export const initialPassports = [
  {
    id: "PASSPORT-IP14P-992",
    deviceName: "iPhone 14 Pro Max 256GB (Space Black)",
    category: "Mobile & Tablet",
    serialNumber: "F2LX90KLMD6R",
    purchaseDate: "Oct 2022",
    healthScore: 88,
    status: "Service In Progress",
    totalRepairs: 2,
    totalSpent: "$225",
    records: [
      {
        date: "Nov 23, 2026",
        type: "Display Glass Assembly Replacement",
        technician: "Marcus Vance (FIXMATE Certified)",
        cost: "$135.00",
        notes: "OEM OLED panel installed, TrueTone restored, waterproof adhesive reapplied.",
        warrantyUntil: "Feb 23, 2027"
      },
      {
        date: "Jan 12, 2025",
        type: "Battery Pack Refresh",
        technician: "Marcus Vance (FIXMATE Certified)",
        cost: "$90.00",
        notes: "Battery health restored to 100% capacity using authorized cell.",
        warrantyUntil: "Jan 12, 2026 (Expired)"
      }
    ]
  },
  {
    id: "PASSPORT-DKN-541",
    deviceName: "Daikin Inverter Split AC 1.5T",
    category: "Air Conditioner (AC)",
    serialNumber: "DKN-INV-99042-X",
    purchaseDate: "May 2021",
    healthScore: 94,
    status: "Optimal Condition",
    totalRepairs: 1,
    totalSpent: "$155",
    records: [
      {
        date: "Nov 14, 2026",
        type: "Dual Run Capacitor Replacement & High Pressure Coil Decontamination",
        technician: "Elena Rostova (HVAC Master)",
        cost: "$155.00",
        notes: "Fixed compressor tripping issue; calibrated refrigerant flow. Running at 16°C efficiency.",
        warrantyUntil: "May 14, 2027"
      }
    ]
  },
  {
    id: "PASSPORT-LG-WASH-331",
    deviceName: "LG AI DD Front Load Washer 8kg",
    category: "Washing Machine",
    serialNumber: "LG-WM-8820-K1",
    purchaseDate: "Mar 2023",
    healthScore: 92,
    status: "Optimal Condition",
    totalRepairs: 0,
    totalSpent: "$0",
    records: [
      {
        date: "Jul 10, 2024",
        type: "Preventative Descaling & Firmware Recalibration",
        technician: "Sarah Jenkins",
        cost: "$45.00",
        notes: "Passed vibration harmonic tests and drain valve flow rate inspection.",
        warrantyUntil: "Jul 10, 2025"
      }
    ]
  }
];

export const mockDiagnosisHistory = [
  {
    id: "DIAG-109",
    timestamp: "2026-11-23 09:05 AM",
    category: "Mobile & Tablet",
    deviceModel: "iPhone 14 Pro Max",
    problemText: "Screen cracked and touch unresponsive in upper corner after dropping on concrete.",
    confidence: "94%",
    urgency: "Medium",
    safetyLevel: "Safe to handle with care; keep away from moisture",
    estimatedCost: "$120 - $145",
    recommendedAction: "Professional Screen & Digitizer Replacement",
    matchedTechnician: "Marcus Vance"
  },
  {
    id: "DIAG-108",
    timestamp: "2026-11-14 08:20 AM",
    category: "Air Conditioner (AC)",
    deviceModel: "Daikin Inverter Split AC 1.5 Ton",
    problemText: "Outdoor compressor clicks every 45 seconds and turns off. Indoor unit only blows room temperature air.",
    confidence: "91%",
    urgency: "High",
    safetyLevel: "High Voltage Warning: Do NOT open outdoor compressor unit yourself",
    estimatedCost: "$130 - $180",
    recommendedAction: "Professional Dual Run Capacitor or Inverter PCB Service",
    matchedTechnician: "Elena Rostova"
  }
];

export const customerReviews = [
  {
    id: "rev-1",
    name: "Dr. Rachel Sterling",
    role: "Chief of Neurology",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    title: "Saved $1,200 on an unnecessary MacBook replacement!",
    comment: "The Apple store told me my logic board was fried and quoted $1,400. FIXMATE's AI diagnosis immediately pointed to a damaged backlight fuse, and David fixed it in 24 hours for $160. Stunning transparency.",
    device: "MacBook Pro 14-inch",
    technician: "David Chen"
  },
  {
    id: "rev-2",
    name: "Carlos Mendez",
    role: "Restaurant Owner",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    title: "Emergency refrigerator repair on a Saturday night",
    comment: "Our commercial prep fridge stopped cooling right before the evening dinner rush. Tariq was booked through FIXMATE and arrived in 40 minutes. Diagnosed a faulty starter relay and got it cooling immediately.",
    device: "Commercial Inverter Fridge",
    technician: "Tariq Mansour"
  },
  {
    id: "rev-3",
    name: "Priya Nair",
    role: "Architectural Designer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    title: "The Digital Repair Passport is pure genius",
    comment: "I love having an immutable, clear record of all maintenance on my electronics. When I recently upgraded my phone, I sold it for 25% higher resale value because I showed the buyer its full FIXMATE repair passport.",
    device: "iPhone 13 & Samsung Smart TV",
    technician: "Arjun Patel"
  }
];

export const platformFaqs = [
  {
    q: "How does FIXMATE's AI Repair Diagnosis work?",
    a: "Our AI engine combines neural computer vision and extensive electromechanical repair datasets across all 11 consumer electronic and home appliance categories. When you describe the symptom or snap a photo of the damaged component, FIXMATE analyzes failure patterns, isolates the top probable root causes, flags safety hazards, and provides realistic indicative cost bands before you spend a dime."
  },
  {
    q: "Are the repair cost estimates guaranteed?",
    a: "No. FIXMATE's AI generates indicative market cost ranges based on thousands of real verified repairs. Because physical teardowns occasionally uncover concealed secondary issues, the exact quote is confirmed transparently by your technician prior to authorizing any repair."
  },
  {
    q: "How are technicians verified on FIXMATE?",
    a: "Every technician undergoes rigorous credential verification, criminal background screening, skill certification audits (Apple ACMT, EPA 608, WQA, CompTIA, NATE), and workbench inspection checks. Only top-decile technicians who maintain an average rating of 4.7+ and offer written warranties are admitted."
  },
  {
    q: "What is the Digital Repair Passport?",
    a: "The Digital Repair Passport is a verifiable digital service history for your devices. It stores health scores, diagnostic reports, parts replacement logs, serial numbers, and technician signatures. It drastically improves resale value and proves authentic maintenance when honoring manufacturer or third-party warranties."
  },
  {
    q: "What if a technician is unable to fix my device?",
    a: "FIXMATE operates under a transparent 'Diagnostic Guarantee'. If a technician determines your device is beyond economical repair or unfixable, you only pay the modest base diagnostic fee. If the technician fails to deliver an agreed-upon fix, you are protected by the FIXMATE Escrow Shield."
  },
  {
    q: "Is it safe to attempt repairs myself based on AI recommendations?",
    a: "FIXMATE strictly flags safety risks. We clearly distinguish between safe user checks (e.g. cleaning lint from a lightning port with a non-conductive pick, resetting thermal overload switch) versus hazardous tasks (opening microwave magnetrons with 4000V capacitors, soldering batteries, high-voltage AC caps) that MUST be handled by verified professionals."
  }
];

export const adminStats = {
  totalCustomers: 14850,
  customerGrowth: "+18.4% this month",
  registeredTechnicians: 142,
  pendingVerifications: 7,
  totalBookings: 6890,
  completedRepairs: 6412,
  activeRepairs: 318,
  pendingRequests: 42,
  avgRating: 4.93,
  platformRevenue: "$214,800",
  disputeRate: "0.28%"
};
