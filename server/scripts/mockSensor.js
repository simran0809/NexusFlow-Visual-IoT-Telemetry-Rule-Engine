/**
 * Mock sensor generator: simulates wind-turbine telemetry and POSTs it to the
 * ingestion API in batches.
 *
 * Usage:  node scripts/mockSensor.js [--url http://localhost:4000] [--hz 2] [--sensors 3] [--seconds 0]
 *   --hz       readings per second per sensor (default 2)
 *   --sensors  number of simulated turbines (default 3)
 *   --seconds  stop after N seconds (default 0 = run until Ctrl+C)
 */
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1]]);
    return acc;
  }, [])
);

const URL_BASE = args.url || process.env.API_URL || 'http://localhost:4000';
const HZ = Number(args.hz || 2);
const N = Number(args.sensors || 3);
const DURATION = Number(args.seconds || 0);
const FLUSH_MS = 1000;

// Each simulated turbine has several metrics: rpm, temperature, vibration.
const METRICS = [
  { key: 'rpm', unit: 'rpm', base: 15, amp: 4, noise: 0.6 },
  { key: 'temp', unit: 'C', base: 55, amp: 8, noise: 0.8 },
  { key: 'vibration', unit: 'mm/s', base: 2.5, amp: 1.2, noise: 0.3 },
];

const randn = () => {
  // Box-Muller
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

let buffer = [];
let t = 0;
let sent = 0;

function tick() {
  t += 1 / HZ;
  const now = new Date().toISOString();
  for (let s = 1; s <= N; s++) {
    for (const m of METRICS) {
      const phase = s * 1.3;
      let value = m.base + m.amp * Math.sin(t / 20 + phase) + m.noise * randn();
      // occasional spike so threshold rules have something to catch
      if (Math.random() < 0.01) value += m.amp * 3;
      buffer.push({
        sensorId: `turbine-${s}.${m.key}`,
        deviceType: 'turbine',
        unit: m.unit,
        value: Math.round(value * 100) / 100,
        timestamp: now,
      });
    }
  }
}

async function flush() {
  if (!buffer.length) return;
  const batch = buffer;
  buffer = [];
  try {
    const res = await fetch(`${URL_BASE}/api/telemetry/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ readings: batch }),
    });
    const body = await res.json();
    if (!res.ok) console.error('[mock] server rejected batch:', body);
    else {
      sent += body.inserted;
      process.stdout.write(`\r[mock] sent ${sent} readings`);
    }
  } catch (e) {
    console.error(`\n[mock] cannot reach ${URL_BASE}: ${e.message}`);
  }
}

console.log(`[mock] ${N} turbines x ${METRICS.length} metrics @ ${HZ}Hz -> ${URL_BASE}`);
const tickTimer = setInterval(tick, 1000 / HZ);
const flushTimer = setInterval(flush, FLUSH_MS);

const stop = async () => {
  clearInterval(tickTimer);
  clearInterval(flushTimer);
  await flush();
  console.log(`\n[mock] done, ${sent} readings sent`);
  process.exit(0);
};
process.on('SIGINT', stop);
if (DURATION > 0) setTimeout(stop, DURATION * 1000);
