import http from 'http';

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null });
        } catch (e) {
          resolve({ status: res.statusCode, data });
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

async function runDemoWorkflowTests() {
  console.log('=== FIXMATE FUNCTIONAL DEMO WORKFLOW TEST SUITE ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. Health check & Demo Mode Announcement
    console.log('--- Test 1: Health & Demo Mode Flag ---');
    const health = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/health',
      method: 'GET'
    });
    assert(health.status === 200, 'Health endpoint returns 200 OK');
    assert(health.data.demoMode === true, 'API flags demoMode === true');
    assert(health.data.livePaymentsDisabled === true, 'Live payments marked as disabled');
    assert(typeof health.data.aiEngine === 'string', `AI Engine operational: ${health.data.aiEngine}`);

    // 2. All 11 device categories preserved
    console.log('\n--- Test 2: All 11 Device Categories Preserved ---');
    const catRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/categories',
      method: 'GET'
    });
    assert(catRes.status === 200, 'Categories endpoint returns 200 OK');
    assert(Array.isArray(catRes.data) && catRes.data.length === 11, `All 11 categories present (Count: ${catRes.data?.length})`);
    const expectedCats = [
      'mobile-tablet', 'laptop-computer', 'tv-smart-tv', 'refrigerator',
      'washing-machine', 'ac', 'microwave-oven', 'water-purifier',
      'geyser', 'mixer-grinder', 'other-appliances'
    ];
    const allFound = expectedCats.every(c => catRes.data.some(cat => cat.id === c));
    assert(allFound, 'All 11 categories match canonical IDs');

    // 3. Demo Booking without Real Payments
    console.log('\n--- Test 3: Demo Booking Creation (No Real Payments, Sample Data) ---');
    const bookingRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerId: 'cust-demo',
      customerName: 'Alex Rivera (Demo Customer)',
      customerEmail: 'demo.customer@fixmate.test',
      customerPhone: '555-0199', // sample phone
      deviceCategory: 'Air Conditioner (AC)',
      deviceModel: 'Daikin Inverter Split AC 1.5 Ton',
      technicianId: 'tech-2',
      issueSummary: 'AC blowing warm air, compressor clicking every minute.',
      scheduledDate: '2026-11-28',
      scheduledSlot: '02:00 PM - 04:00 PM',
      address: '742 Evergreen Terrace (Sample Address)',
      estimatedCost: '$130 - $180'
    });

    assert(bookingRes.status === 201, 'Demo booking created with status 201');
    assert(bookingRes.data.id && bookingRes.data.id.startsWith('FXM-'), `Unique Demo Booking ID generated: ${bookingRes.data.id}`);
    assert(bookingRes.data.isDemo === true, 'Booking tagged as isDemo === true');
    assert(bookingRes.data.isSimulatedTransaction === true, 'Booking tagged as simulated transaction');
    assert(bookingRes.data.paymentStatus.includes('Simulated Escrow'), 'Payment status confirms Simulated Escrow');

    const demoBookingId = bookingRes.data.id;

    // 4. Simulated Booking Status Updates (Lifecycle progression)
    console.log('\n--- Test 4: Simulated Booking Status Progression ---');
    const stages = [
      'Diagnostic Scheduled',
      'Parts Sourced',
      'Repair In Progress',
      'Quality Check',
      'Completed'
    ];

    for (const expectedStage of stages) {
      const stepRes = await makeRequest({
        hostname: 'localhost',
        port: 5050,
        path: `/api/bookings/${demoBookingId}/simulate-stage`,
        method: 'POST'
      });
      assert(stepRes.status === 200, `Advancement to "${expectedStage}" returns 200 OK`);
      assert(stepRes.data.status === expectedStage, `Booking status updated to "${expectedStage}"`);
      assert(stepRes.data.statusHistory.some(h => h.step === expectedStage), `Audit log records transition to "${expectedStage}"`);
    }

    // 5. Simulated Booking Status Reset (Repeatable demo workflow)
    console.log('\n--- Test 5: Simulated Booking Status Reset ---');
    const resetRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${demoBookingId}/reset-stage`,
      method: 'POST'
    });
    assert(resetRes.status === 200, 'Reset stage returns 200 OK');
    assert(resetRes.data.status === 'Booked', 'Booking status reset back to "Booked" for demonstration replay');

    // 6. AI Diagnosis History & Knowledge Retrieval
    console.log('\n--- Test 6: AI Diagnosis Reports (Sample Data Intact) ---');
    const diagRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis/history',
      method: 'GET'
    });
    assert(diagRes.status === 200, 'Diagnosis history returns 200 OK');
    assert(Array.isArray(diagRes.data) && diagRes.data.length >= 2, 'Sample AI diagnosis reports present');
    assert(diagRes.data[0].id && diagRes.data[0].problemText, 'Diagnosis reports contain triage details');

    // 7. Technician Specialist Matching for all 11 categories
    console.log('\n--- Test 7: Strict Category Technician Matching ---');
    const matchRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/technicians/match',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      category: 'refrigerator',
      urgency: 'High'
    });
    assert(matchRes.status === 200, 'Technician match returns 200 OK');
    assert(Array.isArray(matchRes.data) && matchRes.data.length > 0, 'Matching returns specialists');
    const allFridges = matchRes.data.every(t => (t.categories || []).includes('refrigerator'));
    assert(allFridges, 'Matched technicians strictly belong to refrigerator category');

    console.log('\n======================================================');
    console.log(`DEMO TEST SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runDemoWorkflowTests();
