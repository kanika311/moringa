const base = process.env.AUDIT_URL || 'http://localhost:3000';

const routes = [
  ['GET', '/', 200],
  ['GET', '/shop', 200],
  ['GET', '/blog', 200],
  ['GET', '/contact', 200],
  ['GET', '/track-order', 200],
  ['GET', '/login', 200],
  ['GET', '/register', 200],
  ['GET', '/cart', 200],
  ['GET', '/account/mlm', 307],
  ['GET', '/admin/dashboard', 307],
  ['GET', '/api/health?mode=live', 200],
  ['GET', '/api/health', 200],
  ['GET', '/api/products', 200],
  ['GET', '/api/products?q=(a%2B)%2B%24', 200],
  ['GET', '/api/categories', 200],
  ['GET', '/api/cms', 200],
  ['GET', '/api/auth/me', 401],
  ['GET', '/api/admin/dashboard', 401],
  ['GET', '/api/cron/payout-cycle', 401],
];

async function run() {
  console.log(`=== SITE ROUTE, SECURITY & HEALTH AUDIT (${base}) ===`);
  let routeFailures = 0;

  for (const [method, path, expected] of routes) {
    const t0 = performance.now();
    const res = await fetch(base + path, { method, redirect: 'manual' });
    const ms = Math.round(performance.now() - t0);
    const ok = res.status === expected;
    if (!ok) routeFailures += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${method} ${path} -> ${res.status} (expected ${expected}) [${ms}ms]`);

    if (path === '/') {
      console.log('Security Headers:', {
        xPoweredBy: res.headers.get('x-powered-by'),
        xFrameOptions: res.headers.get('x-frame-options'),
        xContentTypeOptions: res.headers.get('x-content-type-options'),
        hsts: res.headers.get('strict-transport-security'),
        cspPresent: Boolean(res.headers.get('content-security-policy')),
        referrerPolicy: res.headers.get('referrer-policy'),
      });
    }
    if (path === '/api/health') {
      console.log('Health Readiness Body:', await res.text());
    }
    if (path === '/api/products') {
      console.log('Products Cache-Control:', res.headers.get('cache-control'));
    }
  }

  console.log('\n=== CONCURRENT LOAD & SPEED BENCHMARK (40 parallel requests) ===');
  const targets = ['/api/health?mode=live', '/api/products', '/api/categories', '/'];
  const latencies = [];
  let loadFailures = 0;
  const wallStart = performance.now();

  await Promise.all(
    Array.from({ length: 40 }, (_, i) =>
      (async () => {
        const url = base + targets[i % targets.length];
        const t0 = performance.now();
        try {
          const res = await fetch(url);
          if (!res.ok) loadFailures += 1;
          await res.arrayBuffer();
        } catch {
          loadFailures += 1;
        }
        latencies.push(performance.now() - t0);
      })()
    )
  );

  const wallMs = Math.round(performance.now() - wallStart);
  latencies.sort((a, b) => a - b);
  const avgMs = Math.round(latencies.reduce((s, v) => s + v, 0) / latencies.length);
  const p95Ms = Math.round(latencies[Math.floor(latencies.length * 0.95)]);
  const maxMs = Math.round(latencies[latencies.length - 1]);
  const rps = Math.round((40 / (wallMs / 1000)) * 10) / 10;

  console.log({
    totalRequests: 40,
    routeFailures,
    loadFailures,
    wallMs,
    rps,
    avgMs,
    p95Ms,
    maxMs,
  });

  if (routeFailures > 0 || loadFailures > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
