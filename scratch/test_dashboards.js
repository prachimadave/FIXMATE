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

async function runDashboardTests() {
  console.log('=== STARTING FIXMATE CUSTOMER & TECHNICIAN DASHBOARD TESTS ===\n');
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
    // Test 1: Fetch Diagnosis History for Customer Dashboard
    console.log('--- Test 1: Diagnosis History Endpoint ---');
    const diagRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/diagnosis/history',
      method: 'GET'
    });

    assert(diagRes.status === 200, 'GET /api/diagnosis/history returns status 200');
    assert(Array.isArray(diagRes.data) && diagRes.data.length >= 2, 'Diagnosis history returns saved records', `Got ${diagRes.data?.length} records`);
    assert(diagRes.data[0].id && diagRes.data[0].category, 'Diagnosis records contain id, category, and fault triage details');

    // Test 2: Fetch and Update Customer Profile & Settings
    console.log('\n--- Test 2: Customer Profile & Settings Endpoints ---');
    const profGetRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/users/profile',
      method: 'GET'
    });
    assert(profGetRes.status === 200, 'GET /api/users/profile returns 200');
    assert(profGetRes.data.name && profGetRes.data.name.includes('Alex Rivera'), 'Profile contains Alex Rivera');

    const updatePayload = {
      name: 'Alex Rivera Updated',
      email: 'alex.rivera@example.com',
      phone: '+1 (555) 234-9999',
      address: '742 Evergreen Terrace, Suite 8A',
      city: 'San Francisco, CA 94107',
      preferredServiceMode: 'Doorstep On-Site Service',
      notifySms: true,
      notifyEmail: true,
      notifyWhatsapp: true
    };

    const profPutRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/users/profile',
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, updatePayload);

    assert(profPutRes.status === 200, 'PUT /api/users/profile returns 200');
    assert(profPutRes.data.name === 'Alex Rivera Updated', 'Profile name updated successfully');
    assert(profPutRes.data.address === '742 Evergreen Terrace, Suite 8A', 'Service address updated');
    assert(profPutRes.data.notifyWhatsapp === true, 'WhatsApp notification preference updated');

    // Reset profile back to standard demo state
    await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/users/profile',
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'Alex Rivera',
      email: 'alex.rivera@example.com',
      phone: '+1 (555) 234-8971',
      address: '742 Evergreen Terrace, Suite 4B',
      city: 'San Francisco, CA 94107',
      preferredServiceMode: 'Doorstep On-Site Service',
      notifySms: true,
      notifyEmail: true,
      notifyWhatsapp: false
    });

    // Test 3: Technician Repair Requests - Create new booking, then Accept & Reject
    console.log('\n--- Test 3: Technician Requests & Accept/Reject Workflow ---');
    const createRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerId: 'cust-1',
      customerName: 'Alex Rivera',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '+1 (555) 234-8971',
      deviceCategory: 'Refrigerator',
      deviceModel: 'Samsung French Door Refrigerator RF28R7351SG',
      technicianId: 'tech-4',
      issueSummary: 'Compressor clicking and freezer temp rising to 45F.',
      scheduledDate: '2026-11-28',
      scheduledSlot: '09:00 AM - 11:00 AM',
      serviceType: 'Doorstep On-Site Service',
      address: '742 Evergreen Terrace, Suite 4B',
      estimatedCost: '$140 - $210'
    });

    assert(createRes.status === 201, 'POST /api/bookings creates new pending request', `Status ${createRes.status}`);
    const newBookingId = createRes.data.id;
    assert(createRes.data.status === 'Booked', 'Initial booking status is "Booked"');

    // Accept Booking
    const acceptRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${newBookingId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Diagnostic Scheduled',
      note: 'Technician accepted booking and confirmed diagnostic schedule'
    });

    assert(acceptRes.status === 200, 'Technician accept status update returns 200');
    assert(acceptRes.data.status === 'Diagnostic Scheduled', 'Booking transitioned to "Diagnostic Scheduled"');
    assert(acceptRes.data.statusHistory.some(h => h.step === 'Diagnostic Scheduled'), 'Audit log includes "Diagnostic Scheduled"');

    // Test 4: Update Repair Status Lifecycle (Diagnostic Scheduled -> Parts Sourced -> Repair In Progress -> Completed)
    console.log('\n--- Test 4: Repair Lifecycle Phase Transitions ---');
    const partsRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${newBookingId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Parts Sourced',
      note: 'OEM Inverter start relay and overload protector sourced from warehouse'
    });
    assert(partsRes.data.status === 'Parts Sourced', 'Technician transitioned status to "Parts Sourced"');

    const inProgRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${newBookingId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Repair In Progress',
      note: 'Fitted relay on compressor terminal block and running power surge tests'
    });
    assert(inProgRes.data.status === 'Repair In Progress', 'Technician transitioned status to "Repair In Progress"');

    const completedRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${newBookingId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Completed',
      note: 'Compressor humming smoothly; freezer cooled down to 0F. Escrow released.',
      finalCost: '$165.00'
    });
    assert(completedRes.data.status === 'Completed', 'Technician completed repair');
    assert(completedRes.data.finalCost === '$165.00', 'Confirmed final quote saved on completed job');

    // Test 5: Rejection workflow for another booking
    console.log('\n--- Test 5: Technician Reject Booking Workflow ---');
    const testRejectBooking = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      customerId: 'cust-1',
      customerName: 'Alex Rivera',
      customerPhone: '+1 (555) 234-8971',
      deviceCategory: 'Microwave Oven',
      technicianId: 'tech-6',
      issueSummary: 'Turntable motor grinding.',
      scheduledDate: '2026-11-29',
      scheduledSlot: '02:00 PM - 04:00 PM',
      address: '742 Evergreen Terrace, Suite 4B'
    });

    const rejectId = testRejectBooking.data.id;
    const rejectRes = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: `/api/bookings/${rejectId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, {
      status: 'Declined by Technician',
      note: 'Technician declined request due to schedule conflict'
    });

    assert(rejectRes.status === 200, 'Technician decline returns 200');
    assert(rejectRes.data.status === 'Declined by Technician', 'Status is "Declined by Technician"');

    // Test 6: Verify Customer and Technician Bookings Queries
    console.log('\n--- Test 6: Role-Based Bookings Queries ---');
    const custBookings = await makeRequest({
      hostname: 'localhost',
      port: 5050,
      path: '/api/bookings?customerId=cust-1',
      method: 'GET'
    });
    assert(custBookings.status === 200 && custBookings.data.length >= 2, 'Customer Alex Rivera can retrieve their active & historical bookings');

    console.log(`\n========================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runDashboardTests();
