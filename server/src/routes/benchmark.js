// server/src/routes/benchmark.js
const express = require('express');
const router = express.Router();

/**
 * Ingestion benchmark – simulates high‑throughput telemetry writes.
 * POST /api/audit/benchmark?duration=10&rate=5000
 */
router.post('/audit/benchmark', async (req, res) => {
  const durationSec = parseInt(req.query.duration) || 10;
  const targetRate = parseInt(req.query.rate) || 5000; // writes per second
  const totalWrites = durationSec * targetRate;
  const { TelemetryIngestor } = req.app.locals;
  const start = Date.now();
  for (let i = 0; i < totalWrites; i++) {
    TelemetryIngestor.push({
      sensorId: `sensor-${i % 100}`,
      value: Math.random() * 100,
    });
  }
  // give some time for final flushes
  setTimeout(async () => {
    const elapsedSec = (Date.now() - start) / 1000;
    const writesPerSec = totalWrites / elapsedSec;
    const coll = req.app.locals.db.collection('telemetry');
    const stats = await coll.stats();
    res.json({
      durationSec,
      targetRate,
      totalWrites,
      writesPerSec: Math.round(writesPerSec),
      storageSize: stats.storageSize,
      avgObjSize: stats.avgObjSize,
    });
  }, 2000);
});

module.exports = router;
