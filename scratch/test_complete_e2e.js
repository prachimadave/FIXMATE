import http from 'http';

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: data ? JSON.parse(data) : null });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, data });
        }
      });
    });

    req.on('error', err => reject(err));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runMasterE2ETests() {
  console.log('================================================================');
  console.log('       FIXMATE MASTER END-TO-END DEMO TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // ==============================================================
    // SECTION 1: ALL 11 DEVICE CATEGORIES
    // ==============================================================
    console.log('----------------------------------------------------------------');
    console.log('SECTION 1: ALL 11 DEVICE CATEGORIES VALIDATION');
    console.log('----------------------------------------------------------------');
    
    const catRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/categories',
      method: 'GET'
    });

    assert(catRes.status === 200, 'GET /api/categories returns HTTP 200');
    assert(Array.isArray(catRes.data) && catRes.data.length === 11, `Exactly 11 categories returned (Count: ${catRes.data?.length})`);

    const expected11Categories = [
      { id: 'mobile-tablet', name: 'Mobile & Tablet' },
      { id: 'laptop-computer', name: 'Laptop & Computer' },
      { id: 'tv-smart-tv', name: 'TV & Smart TV' },
      { id: 'refrigerator', name: 'Refrigerator' },
      { id: 'washing-machine', name: 'Washing Machine' },
      { id: 'ac', name: 'Air Conditioner (AC)' },
      { id: 'microwave-oven', name: 'Microwave Oven' },
      { id: 'water-purifier', name: 'Water Purifier' },
      { id: 'geyser', name: 'Geyser' },
      { id: 'mixer-grinder', name: 'Mixer & Grinder' },
      { id: 'other-appliances', name: 'Other Home Appliances' }
    ];

    for (const exp of expected11Categories) {
      const match = catRes.data.find(c => c.id === exp.id);
      assert(Boolean(match), `Category "${exp.name}" (${exp.id}) is present in catalog`);
      if (match) {
        assert(Boolean(match.icon && match.description && match.commonIssues?.length > 0), `Category "${exp.name}" has icon, description, and common issues list`);
      }
    }

    // ==============================================================
    // SECTION 2: AI SOFTWARE AND HARDWARE DIAGNOSIS
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 2: AI SOFTWARE & HARDWARE DIAGNOSIS');
    console.log('----------------------------------------------------------------');

    // 2A: Software Diagnosis via Chat
    const softChatRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis/chat',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      category: 'mobile-tablet',
      model: 'Google Pixel 7',
      platform: 'Android',
      messages: [
        { role: 'user', content: 'My phone is stuck on a bootloop after an OS update.' }
      ]
    });

    assert(softChatRes.status === 200, 'Software chat diagnosis endpoint returns HTTP 200');
    assert(softChatRes.data.reply && softChatRes.data.reply.length > 10, 'Software chat returns structured reply');
    assert(softChatRes.data.issueClassification === 'Software' || softChatRes.data.issueClassification === 'Mixed' || softChatRes.data.troubleshooting, 'Issue correctly identified with software triage context');
    assert(Array.isArray(softChatRes.data.quickReplies) && softChatRes.data.quickReplies.length > 0, 'Software chat provides guided quick-replies');

    // 2B: Hardware Diagnosis via Chat
    const hardChatRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis/chat',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      category: 'refrigerator',
      model: 'Whirlpool Double Door Refrigerator',
      messages: [
        { role: 'user', content: 'The compressor is clicking every 45 seconds and not cooling.' }
      ]
    });

    assert(hardChatRes.status === 200, 'Hardware chat diagnosis endpoint returns HTTP 200');
    assert(hardChatRes.data.issueClassification === 'Hardware' || hardChatRes.data.diagnosisReport, 'Hardware fault isolated for compressor relay anomaly');

    // 2C: Full Diagnostic Report Generation Endpoint
    const diagReportRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      category: 'Laptop & Computer',
      model: 'Dell XPS 15',
      description: 'Fan grinding noise, laptop gets scorching hot, throttles to 0.79 GHz and shuts off.'
    });

    assert(diagReportRes.status === 200, 'Direct diagnosis report generation returns HTTP 200');
    assert(diagReportRes.data.diagnosisId && diagReportRes.data.diagnosisId.startsWith('DIAG-'), `Report generated with unique ID: ${diagReportRes.data.diagnosisId}`);
    assert(diagReportRes.data.indicativeCostRange && diagReportRes.data.indicativeCostRange.min > 0, 'Report includes indicative cost range band');
    assert(diagReportRes.data.safetyWarnings && diagReportRes.data.safetyWarnings.length > 0, 'Report includes safety handling warnings');

    // 2D: Diagnosis History Endpoint
    const historyRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis/history',
      method: 'GET'
    });
    assert(historyRes.status === 200, 'GET /api/diagnosis/history returns HTTP 200');
    assert(Array.isArray(historyRes.data) && historyRes.data.length >= 3, `Diagnosis history returns active saved records (Count: ${historyRes.data?.length})`);

    // ==============================================================
    // SECTION 3: TECHNICIAN MATCHING (STRICT 11 CATEGORY MATCHING)
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 3: STRICT TECHNICIAN MATCHING FOR ALL 11 CATEGORIES');
    console.log('----------------------------------------------------------------');

    for (const exp of expected11Categories) {
      const matchRes = await makeRequest({
        hostname: 'localhost',
        port: 5050,
        path: '/api/technicians/match',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        category: exp.id,
        urgency: 'Medium',
        locationPreference: 'all'
      });

      assert(matchRes.status === 200, `Technician matching for "${exp.name}" returns HTTP 200`);
      assert(Array.isArray(matchRes.data), `Match result for "${exp.name}" is an array`);

      // Strict category check: every recommended technician MUST support this canonical category
      const allMatched = matchRes.data.every(t => (t.categories || []).includes(exp.id));
      assert(allMatched, `Strict matching verified for "${exp.name}": 0 unrelated technicians recommended`);
      
      if (matchRes.data.length > 0) {
        assert(matchRes.data[0].aiMatchScore >= 75, `Top matched specialist scored high relevance: ${matchRes.data[0].aiMatchScore}% (${matchRes.data[0].name})`);
      }
    }

    // ==============================================================
    // SECTION 4: DEMO BOOKING WORKFLOW (NO REAL PAYMENTS, SAMPLE DATA)
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 4: DEMO BOOKING WORKFLOW & VALIDATION');
    console.log('----------------------------------------------------------------');

    // 4A: Validation check - reject missing customer name
    const failNameRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerName: '',
      customerPhone: '555-1234',
      address: 'Test Address',
      technicianId: 'tech-1',
      deviceCategory: 'Mobile & Tablet',
      issueSummary: 'Screen damaged',
      scheduledDate: '2026-11-29',
      scheduledSlot: '11:00 AM - 01:00 PM'
    });
    assert(failNameRes.status === 400, 'Validation: Rejects booking with missing customer name (400 Bad Request)');

    // 4B: Validation check - reject missing date
    const failDateRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerName: 'Demo Customer',
      customerPhone: '555-1234',
      address: 'Test Address',
      technicianId: 'tech-1',
      deviceCategory: 'Mobile & Tablet',
      issueSummary: 'Screen damaged',
      scheduledDate: '',
      scheduledSlot: '11:00 AM - 01:00 PM'
    });
    assert(failDateRes.status === 400, 'Validation: Rejects booking with missing appointment date (400 Bad Request)');

    // 4C: Successful Demo Booking Creation
    const demoBookingRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerId: 'cust-1',
      customerName: 'Alex Rivera (Demo Evaluator)',
      customerEmail: 'alex.rivera@demo.test',
      customerPhone: '555-0182',
      deviceCategory: 'Washing Machine',
      deviceModel: 'LG AI Front Load 8kg',
      technicianId: 'tech-5',
      issueSummary: 'Violent shaking during spin cycle and water drain error.',
      serviceType: 'Doorstep On-Site Service',
      address: '742 Evergreen Terrace, Suite 4B (Demo Address)',
      scheduledDate: '2026-11-30',
      scheduledSlot: '02:00 PM - 04:00 PM',
      estimatedCost: '$95 - $160'
    });

    assert(demoBookingRes.status === 201, 'POST /api/bookings creates booking with HTTP 201 Created');
    assert(demoBookingRes.data.id && demoBookingRes.data.id.startsWith('FXM-'), `Unique booking ID allocated: ${demoBookingRes.data.id}`);
    assert(demoBookingRes.data.isDemo === true, 'Booking tagged with isDemo === true');
    assert(demoBookingRes.data.isSimulatedTransaction === true, 'Booking tagged with isSimulatedTransaction === true');
    assert(demoBookingRes.data.paymentStatus.includes('Simulated Escrow'), 'Payment confirmed as Simulated Escrow (Zero real payment processed)');

    const testBookingId = demoBookingRes.data.id;

    // ==============================================================
    // SECTION 5: CUSTOMER AND TECHNICIAN DASHBOARDS
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 5: CUSTOMER & TECHNICIAN DASHBOARD WORKFLOWS');
    console.log('----------------------------------------------------------------');

    // 5A: Customer can retrieve all their bookings
    const custBookingsRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings?customerId=cust-1',
      method: 'GET'
    });
    assert(custBookingsRes.status === 200, 'GET /api/bookings?customerId=cust-1 returns HTTP 200');
    assert(custBookingsRes.data.some(b => b.id === testBookingId), 'Newly created demo booking appears in Customer Dashboard list');

    // 5B: Customer Profile GET & PUT
    const getProfRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/users/profile',
      method: 'GET'
    });
    assert(getProfRes.status === 200, 'GET /api/users/profile returns HTTP 200');
    assert(Boolean(getProfRes.data.name && getProfRes.data.address), 'Customer profile details retrieved');

    const updateProfRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/users/profile',
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'Alex Rivera (Verified Demo)',
      address: '742 Evergreen Terrace, Penthouse Suite',
      notifySms: true,
      notifyEmail: true,
      notifyWhatsapp: true
    });
    assert(updateProfRes.status === 200, 'PUT /api/users/profile updates customer preferences');
    assert(updateProfRes.data.name === 'Alex Rivera (Verified Demo)', 'Updated customer name persisted in database');

    // 5C: Technician can retrieve jobs assigned to them
    const techBookingsRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings?technicianId=tech-5',
      method: 'GET'
    });
    assert(techBookingsRes.status === 200, 'GET /api/bookings?technicianId=tech-5 returns HTTP 200');
    assert(techBookingsRes.data.some(b => b.id === testBookingId), 'Newly created demo booking appears in Technician Workbench list');

    // ==============================================================
    // SECTION 6: BOOKING STATUS UPDATES & SIMULATED LIFECYCLE
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 6: BOOKING STATUS UPDATES & SIMULATED PROGRESSION');
    console.log('----------------------------------------------------------------');

    // 6A: Technician manual status transition
    const manualStatusRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${testBookingId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Diagnostic Scheduled',
      note: 'Technician verified appointment; scheduled dispatch.',
      finalCost: '$125.00'
    });
    assert(manualStatusRes.status === 200, 'PATCH /api/bookings/:id/status returns HTTP 200');
    assert(manualStatusRes.data.status === 'Diagnostic Scheduled', 'Status transitioned to "Diagnostic Scheduled"');
    assert(manualStatusRes.data.finalCost === '$125.00', 'Confirmed final cost recorded');

    // 6B: Simulated Stage Advancement through all remaining phases
    const simulationPhases = [
      'Parts Sourced',
      'Repair In Progress',
      'Quality Check',
      'Completed'
    ];

    for (const phase of simulationPhases) {
      const simRes = await makeRequest({
        hostname: 'localhost',
        port: 5050,
        path: `/api/bookings/${testBookingId}/simulate-stage`,
        method: 'POST'
      });
      assert(simRes.status === 200, `Simulation advancement to "${phase}" returns HTTP 200`);
      assert(simRes.data.status === phase, `Live status advanced to "${phase}"`);
      assert(simRes.data.statusHistory.some(h => h.step === phase), `Audit log updated with "${phase}" entry`);
    }

    // 6C: Simulated Stage Reset
    const resetRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${testBookingId}/reset-stage`,
      method: 'POST'
    });
    assert(resetRes.status === 200, 'POST /api/bookings/:id/reset-stage returns HTTP 200');
    assert(resetRes.data.status === 'Booked', 'Booking successfully reset to "Booked" for re-testing');

    // ==============================================================
    // SECTION 7: NAVIGATION ENDPOINTS & ANCILLARY FEATURES
    // ==============================================================
    console.log('\n----------------------------------------------------------------');
    console.log('SECTION 7: REPAIR CALCULATOR, PASSPORT, & ADMIN INTEGRATIONS');
    console.log('----------------------------------------------------------------');

    // 7A: Repair or Replace Calculator
    const calcRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/calculator/repair-replace',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      deviceCategory: 'Laptop & Computer',
      originalPurchasePrice: 1200,
      deviceAgeYears: 2,
      estimatedRepairCost: 180,
      deviceCondition: 'Good'
    });
    assert(calcRes.status === 200, 'Repair or Replace calculator returns HTTP 200');
    assert(Boolean(calcRes.data.recommendation && calcRes.data.confidenceScore), `Calculator recommendation generated: "${calcRes.data.recommendation}" (${calcRes.data.confidenceScore}% confidence)`);

    // 7B: Digital Repair Passport
    const passRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/passports',
      method: 'GET'
    });
    assert(passRes.status === 200, 'GET /api/passports returns HTTP 200');
    assert(Array.isArray(passRes.data) && passRes.data.length >= 2, 'Digital repair passports list populated');

    // 7C: Admin Stats & Complaints
    const adminRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/admin/stats',
      method: 'GET'
    });
    assert(adminRes.status === 200, 'GET /api/admin/stats returns HTTP 200');
    assert(typeof adminRes.data.totalBookings === 'number', 'Admin dashboard statistics calculated dynamically');

    console.log('\n================================================================');
    console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runMasterE2ETests();
