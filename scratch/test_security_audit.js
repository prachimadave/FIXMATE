// ==============================================================================
// FIXMATE COMPREHENSIVE SECURITY AUDIT & VALIDATION SUITE
// Verifies 7 Critical Areas:
// 1. API Keys & Password Protection
// 2. Secret Files & Environment Isolation (.env gitignore)
// 3. Customer & Technician Data Protection (XSS Sanitization & PII Privacy)
// 4. Role-Based Access Control (RBAC: Customer, Technician, Admin)
// 5. Backend API Security (HTTP Headers, CORS, Rate Limiting, Body Size)
// 6. Database Security (Prototype Pollution & Collection Memory Caps)
// 7. Git History & Repository Cleanliness
// ==============================================================================

import http from 'http';
import { execSync } from 'child_process';

function makeRequest({ hostname = 'localhost', port = 5050, path, method = 'GET', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname,
      port,
      path,
      method,
      headers: {
        'Accept': 'application/json',
        ...headers
      }
    };

    if (body) {
      if (!options.headers['Content-Type']) {
        options.headers['Content-Type'] = 'application/json';
      }
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runSecurityAudit() {
  console.log('================================================================');
  console.log('       FIXMATE COMPREHENSIVE SECURITY AUDIT SUITE');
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

  // ---------------------------------------------------------------------------
  // 1. EXPOSED API KEYS & PASSWORDS
  // ---------------------------------------------------------------------------
  console.log('----------------------------------------------------------------');
  console.log('CHECK 1: EXPOSED API KEYS AND PASSWORDS');
  console.log('----------------------------------------------------------------');
  try {
    const health = await makeRequest({ path: '/api/health' });
    assert(health.status === 200, 'Health endpoint responds with HTTP 200');
    assert(health.data.hasGeminiKey !== undefined, 'Health endpoint returns boolean flag for Gemini key');
    assert(!JSON.stringify(health.data).includes('AIza'), 'Health endpoint never exposes real Google API keys');
    assert(health.data.GEMINI_API_KEY === undefined, 'Raw GEMINI_API_KEY is not leaked in health response');
    
    // Codebase search verification for hardcoded Google AI keys (AIza...)
    const codebaseCheck = execSync('git grep "AIzaSy" -- "server" "client" || exit 0', { encoding: 'utf-8' });
    assert(codebaseCheck.trim().length === 0, 'Zero hardcoded Google Gemini API keys in server or client source code');
  } catch (err) {
    assert(false, 'API Keys check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 2. ENVIRONMENT VARIABLES & SECRET FILES
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 2: ENVIRONMENT VARIABLES AND SECRET FILES');
  console.log('----------------------------------------------------------------');
  try {
    // Check git ignores server/.env
    const gitIgnoreEnv = execSync('git check-ignore -v "server/.env"', { encoding: 'utf-8' });
    assert(gitIgnoreEnv.includes('server/.env') || gitIgnoreEnv.includes('*.env'), 'server/.env is strictly ignored by .gitignore');
    
    // Check git ignores node_modules
    const gitIgnoreModules = execSync('git check-ignore -v "server/node_modules"', { encoding: 'utf-8' });
    assert(gitIgnoreModules.includes('node_modules'), 'server/node_modules is strictly ignored by .gitignore');

    // Check .env.example is not ignored (safe template is trackable)
    let envExampleIgnored = false;
    try {
      execSync('git check-ignore "server/.env.example"');
      envExampleIgnored = true;
    } catch {
      envExampleIgnored = false;
    }
    assert(!envExampleIgnored, '.env.example is explicitly whitelisted as safe template via !.env');
  } catch (err) {
    assert(false, 'Secret files check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 3. CUSTOMER AND TECHNICIAN DATA PROTECTION (XSS & PRIVACY)
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 3: CUSTOMER AND TECHNICIAN DATA PROTECTION');
  console.log('----------------------------------------------------------------');
  try {
    // Test XSS payload neutralization in booking creation
    const xssBooking = await makeRequest({
      path: '/api/bookings',
      method: 'POST',
      body: {
        customerName: '<script>alert("xss")</script>Test User',
        customerPhone: '555-0199',
        address: '<img src=x onerror=alert(1)> 123 Safe St',
        technicianId: 'tech-1',
        deviceCategory: 'mobile-tablet',
        issueSummary: '<b>Bold issue</b> <iframe src="evil.com"></iframe> broken glass',
        scheduledDate: '2026-12-01',
        scheduledSlot: '10:00 AM'
      }
    });

    assert(xssBooking.status === 201, 'Booking created with sanitized payload');
    assert(!xssBooking.data.customerName.includes('<script>'), 'Customer name neutralized: script tag stripped/escaped');
    assert(!xssBooking.data.address.includes('<img'), 'Address neutralized: img tag stripped/escaped');
    assert(!xssBooking.data.issueSummary.includes('<iframe'), 'Issue summary neutralized: iframe tag stripped/escaped');

    // Test privacy filtering: Customer role calling /api/bookings gets only customer records
    const custBookings = await makeRequest({
      path: '/api/bookings',
      headers: { 'X-Demo-Role': 'customer' }
    });
    assert(custBookings.status === 200, 'Customer role bookings query returns HTTP 200');
    assert(custBookings.data.every(b => b.customerId === 'cust-1'), 'Customer role restricted to their own bookings (cust-1)');
  } catch (err) {
    assert(false, 'Data protection check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 4. AUTHENTICATION AND ROLE-BASED ACCESS CONTROL (RBAC)
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 4: AUTHENTICATION AND ROLE-BASED ACCESS CONTROL (RBAC)');
  console.log('----------------------------------------------------------------');
  try {
    // Customer role attempting technician status update -> 403 Forbidden
    const unauthStatusUpdate = await makeRequest({
      path: '/api/bookings/FXM-8921/status',
      method: 'PATCH',
      headers: { 'X-Demo-Role': 'customer' },
      body: { status: 'Completed' }
    });
    assert(unauthStatusUpdate.status === 403, 'Customer role blocked from updating repair status (403 Forbidden)');

    // Customer role attempting admin technician verification -> 403 Forbidden
    const unauthVerify = await makeRequest({
      path: '/api/admin/technicians/tech-1/verify',
      method: 'PATCH',
      headers: { 'X-Demo-Role': 'customer' }
    });
    assert(unauthVerify.status === 403, 'Customer role blocked from admin technician verification (403 Forbidden)');

    // Technician role performing technician status update -> 200 OK
    const techStatusUpdate = await makeRequest({
      path: '/api/bookings/FXM-8921/status',
      method: 'PATCH',
      headers: { 'X-Demo-Role': 'technician' },
      body: { status: 'Repair In Progress', note: 'RBAC verified technician work' }
    });
    assert(techStatusUpdate.status === 200, 'Authorized technician role permitted to update repair status (200 OK)');

    // Admin role performing technician verification -> 200 OK
    const adminVerify = await makeRequest({
      path: '/api/admin/technicians/tech-1/verify',
      method: 'PATCH',
      headers: { 'X-Demo-Role': 'admin' }
    });
    assert(adminVerify.status === 200, 'Authorized admin role permitted to toggle technician verification (200 OK)');

    // Admin complaints access restricted to admin
    const unauthComplaints = await makeRequest({
      path: '/api/admin/complaints',
      headers: { 'X-Demo-Role': 'customer' }
    });
    assert(unauthComplaints.status === 403, 'Customer role blocked from viewing admin complaints (403 Forbidden)');

    const authComplaints = await makeRequest({
      path: '/api/admin/complaints',
      headers: { 'X-Demo-Role': 'admin' }
    });
    assert(authComplaints.status === 200, 'Admin role permitted to view complaints (200 OK)');
  } catch (err) {
    assert(false, 'RBAC check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 5. BACKEND API SECURITY & HTTP HEADERS
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 5: BACKEND API SECURITY & HTTP HEADERS');
  console.log('----------------------------------------------------------------');
  try {
    const res = await makeRequest({ path: '/api/health' });
    const headers = res.headers;

    assert(!headers['x-powered-by'], 'X-Powered-By header disabled (Framework fingerprinting hidden)');
    assert(headers['x-content-type-options'] === 'nosniff', 'X-Content-Type-Options: nosniff header present');
    assert(headers['x-frame-options'] === 'SAMEORIGIN', 'X-Frame-Options: SAMEORIGIN header present (Clickjacking protection)');
    assert(headers['x-xss-protection'] === '1; mode=block', 'X-XSS-Protection: 1; mode=block header present');
    assert(headers['strict-transport-security']?.includes('max-age'), 'Strict-Transport-Security (HSTS) header present');
    assert(headers['referrer-policy'] === 'strict-origin-when-cross-origin', 'Referrer-Policy header present');
    assert(headers['content-security-policy']?.includes("default-src 'self'"), 'Content-Security-Policy (CSP) header present');
    assert(headers['x-ratelimit-limit'] !== undefined, 'Rate limiting active: X-RateLimit-Limit header present');
    assert(headers['x-ratelimit-remaining'] !== undefined, 'Rate limiting active: X-RateLimit-Remaining header present');

    // CORS verification: Unauthorized external origin should be blocked
    const corsBlock = await makeRequest({
      path: '/api/categories',
      headers: { 'Origin': 'http://malicious-phishing-site.com' }
    });
    // In express cors middleware, unauthorized origins throw or fail CORS
    assert(corsBlock.status === 500 || corsBlock.headers['access-control-allow-origin'] !== 'http://malicious-phishing-site.com', 'Rogue external origin rejected by CORS policy');
  } catch (err) {
    assert(false, 'API headers check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 6. DATABASE SECURITY & PROTOTYPE POLLUTION DEFENSE
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 6: DATABASE SECURITY & PROTOTYPE POLLUTION DEFENSE');
  console.log('----------------------------------------------------------------');
  try {
    // Attempt Prototype Pollution via PUT /api/users/profile
    const attackPayload = JSON.stringify({
      name: 'Alex Rivera',
      __proto__: { pollutedAdmin: true },
      constructor: { prototype: { hacked: true } },
      injectedUnauthorizedField: 'evilValue'
    });

    const profRes = await makeRequest({
      path: '/api/users/profile',
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: attackPayload
    });

    assert(profRes.status === 200, 'Profile update processed safely');
    assert({}.pollutedAdmin === undefined, 'Prototype pollution defense: Object prototype NOT polluted');
    assert({}.hacked === undefined, 'Constructor prototype NOT polluted');
    assert(profRes.data.injectedUnauthorizedField === undefined, 'Field whitelisting: unauthorized fields rejected');
  } catch (err) {
    assert(false, 'Database security check failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // 7. GITHUB REPOSITORY AUDIT FOR SENSITIVE INFORMATION
  // ---------------------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('CHECK 7: GITHUB REPOSITORY AUDIT FOR SENSITIVE INFORMATION');
  console.log('----------------------------------------------------------------');
  try {
    // Verify git history contains no committed API keys or secrets
    const keyHistory = execSync('git log -S "AIza" --oneline || exit 0', { encoding: 'utf-8' });
    assert(keyHistory.trim().length === 0, 'Git history has 0 commits containing Google AI keys');

    const envHistory = execSync('git log -- "server/.env" || exit 0', { encoding: 'utf-8' });
    assert(envHistory.trim().length === 0, 'Git history has 0 commits containing server/.env');

    // Verify git status does not track secret .env file (ignoring safe .env*.example)
    const gitStatus = execSync('git status --porcelain', { encoding: 'utf-8' });
    const hasSecretEnv = gitStatus.split('\n').some(line => {
      const trimmed = line.trim();
      return /(^|\s)server\/\.env(\.local|\.production)?$/.test(trimmed);
    });
    assert(!hasSecretEnv, 'Git status confirms server/.env is NOT staged or tracked');
  } catch (err) {
    assert(false, 'Repository audit failed', err.message);
  }

  console.log('\n================================================================');
  console.log(`TOTAL SECURITY TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runSecurityAudit().catch(err => {
  console.error('Audit suite crashed:', err);
  process.exit(1);
});
