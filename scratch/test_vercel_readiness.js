// ==============================================================================
// VERCEL DEPLOYMENT READINESS VERIFICATION SUITE
// Tests:
// 1. Vercel Serverless Function entry (api/index.js) export & execution
// 2. Route prefix normalizer (/api/health and /health)
// 3. Vercel deployment domain CORS & CSP whitelisting (*.vercel.app)
// 4. Demo Mode ON & Live Payments OFF verification
// 5. vercel.json structure & outputDirectory verification
// 6. Zero localhost URLs in production client bundle
// ==============================================================================

import fs from 'fs';
import path from 'path';
import handler from '../api/index.js';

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

// Mock HTTP Request/Response for Serverless Handler Testing
function simulateServerlessRequest({ url, method = 'GET', headers = {}, body = null }) {
  return new Promise((resolve) => {
    let responseData = '';
    let responseHeaders = {};
    let statusCode = 200;

    const req = {
      url,
      method,
      headers: {
        'host': 'fixmate.vercel.app',
        'accept': 'application/json',
        ...headers
      },
      body: body || {},
      query: {},
      ip: '127.0.0.1',
      connection: { remoteAddress: '127.0.0.1' },
      on: () => {},
      pipe: () => {}
    };

    const res = {
      statusCode: 200,
      status: function (code) {
        this.statusCode = code;
        statusCode = code;
        return this;
      },
      setHeader: function (name, val) {
        responseHeaders[name.toLowerCase()] = val;
        return this;
      },
      getHeader: function (name) {
        return responseHeaders[name.toLowerCase()];
      },
      json: function (data) {
        responseData = data;
        resolve({ status: statusCode, headers: responseHeaders, data });
      },
      send: function (data) {
        responseData = data;
        resolve({ status: statusCode, headers: responseHeaders, data });
      },
      end: function (data) {
        if (data) responseData = data;
        resolve({ status: statusCode, headers: responseHeaders, data: responseData });
      }
    };

    try {
      handler(req, res);
    } catch (err) {
      resolve({ status: 500, error: err.message });
    }
  });
}

async function runVercelTests() {
  console.log('================================================================');
  console.log('       FIXMATE VERCEL SERVERLESS DEPLOYMENT TEST SUITE');
  console.log('================================================================\n');

  // 1. Test Serverless Handler Export
  console.log('--- TEST 1: VERCEL SERVERLESS HANDLER EXECUTION ---');
  assert(typeof handler === 'function', 'api/index.js exports a callable serverless request handler');

  // 2. Direct /api/health through serverless handler
  const healthRes = await simulateServerlessRequest({ url: '/api/health' });
  assert(healthRes.status === 200, 'Serverless handler responds with HTTP 200 for /api/health');
  assert(healthRes.data?.demoMode === true, 'Demo Mode is explicitly ON (demoMode === true)');
  assert(healthRes.data?.livePaymentsDisabled === true, 'Live Payments are explicitly OFF (livePaymentsDisabled === true)');

  // 3. Prefix Normalizer: /health (when Vercel strips /api/) & x-matched-path rewrite
  console.log('\n--- TEST 2: VERCEL ROUTE NORMALIZER ---');
  const strippedHealthRes = await simulateServerlessRequest({ url: '/health' });
  assert(strippedHealthRes.status === 200, 'Route prefix normalizer resolves stripped /health to /api/health');
  assert(strippedHealthRes.data?.status === 'online', 'Stripped path returns valid online status');

  const rewrittenRes = await simulateServerlessRequest({
    url: '/api/index.js',
    headers: { 'x-matched-path': '/api/health' }
  });
  assert(rewrittenRes.status === 200, 'Route normalizer restores original path from x-matched-path');
  assert(rewrittenRes.data?.status === 'online', 'Restored path returns valid online status');

  const strippedCatsRes = await simulateServerlessRequest({ url: '/categories' });
  assert(strippedCatsRes.status === 200, 'Route prefix normalizer resolves stripped /categories');
  assert(Array.isArray(strippedCatsRes.data) && strippedCatsRes.data.length === 11, 'All 11 categories returned through serverless handler');

  // 4. Vercel Domain CORS & CSP
  console.log('\n--- TEST 3: VERCEL PRODUCTION CORS & CSP ---');
  const vercelCorsRes = await simulateServerlessRequest({
    url: '/api/categories',
    headers: { 'origin': 'https://my-fixmate-app.vercel.app' }
  });
  assert(vercelCorsRes.status === 200, 'CORS permits https://*.vercel.app deployments');

  const cspHeader = healthRes.headers['content-security-policy'];
  assert(cspHeader?.includes('https://*.vercel.app'), 'CSP connect-src includes https://*.vercel.app');

  // 5. vercel.json Verification (Multi-Service Architecture: Root, Client & Server)
  console.log('\n--- TEST 4: MULTI-SERVICE VERCEL CONFIGURATION ---');
  const vercelJsonPath = path.join(process.cwd(), 'vercel.json');
  assert(fs.existsSync(vercelJsonPath), 'Root vercel.json exists in root directory');
  const vercelConfig = JSON.parse(fs.readFileSync(vercelJsonPath, 'utf-8'));
  assert(vercelConfig.buildCommand === 'npm run build', 'buildCommand is explicitly configured as npm run build');
  assert(vercelConfig.outputDirectory === 'client/dist', 'outputDirectory points to client/dist');
  assert(vercelConfig.rewrites?.some(r => r.source === '/api/(.*)' && r.destination === '/api/index.js'), 'Root rewrite rule routes /api/(.*) to /api/index.js');
  assert(vercelConfig.rewrites?.some(r => r.destination === '/index.html'), 'Root rewrite rule routes client single-page fallback to /index.html');

  // Client Standalone Service Config
  const clientVercelPath = path.join(process.cwd(), 'client', 'vercel.json');
  assert(fs.existsSync(clientVercelPath), 'client/vercel.json exists for standalone client service deployment');
  const clientVercelConfig = JSON.parse(fs.readFileSync(clientVercelPath, 'utf-8'));
  assert(clientVercelConfig.rewrites?.some(r => r.destination === '/index.html'), 'client/vercel.json routes single-page fallback to /index.html');

  // Server Standalone Service Config & Handler
  const serverVercelPath = path.join(process.cwd(), 'server', 'vercel.json');
  assert(fs.existsSync(serverVercelPath), 'server/vercel.json exists for standalone server service deployment');
  const serverHandlerPath = path.join(process.cwd(), 'server', 'api', 'index.js');
  assert(fs.existsSync(serverHandlerPath), 'server/api/index.js exists for standalone serverless entrypoint');

  const { default: serverStandaloneHandler } = await import('../server/api/index.js');
  assert(typeof serverStandaloneHandler === 'function', 'server/api/index.js exports a callable serverless request handler');

  // 6. Production Bundle Output Check
  console.log('\n--- TEST 5: CLIENT PRODUCTION BUNDLE HYGIENE ---');
  const clientDist = path.join(process.cwd(), 'client', 'dist');
  assert(fs.existsSync(clientDist), 'client/dist directory exists from production build');
  assert(fs.existsSync(path.join(clientDist, 'index.html')), 'client/dist/index.html is compiled and ready for static serving');

  // Check client JS bundle for hardcoded localhost in API requests
  const assetsDir = path.join(clientDist, 'assets');
  const jsFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.js'));
  let hasLocalhostApi = false;
  for (const js of jsFiles) {
    const code = fs.readFileSync(path.join(assetsDir, js), 'utf-8');
    if (code.includes('http://localhost:5050/api')) {
      hasLocalhostApi = true;
    }
  }
  assert(!hasLocalhostApi, 'Client production JS bundle has zero hardcoded http://localhost:5050/api URLs');

  console.log('\n================================================================');
  console.log(`TOTAL VERCEL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runVercelTests().catch(err => {
  console.error('Vercel test suite failed:', err);
  process.exit(1);
});
