// routes/audit.js
const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

/**
 * Run a synthetic telemetry ingestion benchmark.
 * Simulates ~5k docs/sec for 10 seconds using the bulk buffer logic.
 */
router.post('/benchmark', async (req, res) => {
  const DURATION_MS = 10_000; // 10 seconds
  const TARGET_RATE = 5000; // writes per second
  const BATCH_SIZE = 1000;
  const db = await getDb();
  const coll = db.collection('telemetry');

  const start = Date.now();
  let inserted = 0;
  const latencies = [];

  async function sendBatch() {
    const docs = [];
    const now = new Date();
    for (let i = 0; i < BATCH_SIZE; i++) {
      docs.push({
        timestamp: now,
        metadata: { sensorId: `benchmark-${i % 10}`, deviceType: 'benchmark', unit: null },
        value: Math.random() * 100,
      });
    }
    const t0 = process.hrtime.bigint();
    await coll.insertMany(docs, { ordered: false });
    const t1 = process.hrtime.bigint();
    latencies.push(Number(t1 - t0) / 1e6); // ms
    inserted += docs.length;
  }

  // Fire batches at the target rate
  const interval = Math.floor((BATCH_SIZE / TARGET_RATE) * 1000);
  const timer = setInterval(() => {
    if (Date.now() - start >= DURATION_MS) {
      clearInterval(timer);
      const durationSec = (Date.now() - start) / 1000;
      const throughput = inserted / durationSec;
      const sorted = latencies.sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      coll.stats().then((stats) => {
        res.json({
          durationSec,
          inserted,
          throughput,
          p95LatencyMs: p95,
          storageSize: stats.storageSize,
          avgObjSize: stats.averageObjectSize,
        });
      }).catch((e) => {
        console.error(e);
        res.status(500).json({ error: e.message });
      });
    } else {
      sendBatch().catch((e) => console.error('benchmark batch error', e));
    }
  }, interval);
});

module.exports = router;
