require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connect, getTelemetry, close } = require('./db');

const PORT = parseInt(process.env.PORT || '4000', 10);
const MAX_BATCH = 5000;

const app = express();
const http = require('http');
const server = http.createServer(app);
const { initWebSocket, deployRule, rollbackRule } = require('./services/RuleRegistry');

// Initialize middleware
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// ---------- routes ----------
app.use('/api/rules', require('./routes/rules'));
app.use('/api/audit', require('./routes/audit'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/dryrun', require('./routes/dryrun'));

/** Validate + normalise one reading into a time-series document. */
function toDoc(r) {
  if (!r || typeof r !== 'object') return { error: 'reading must be an object' };
  const { sensorId, value } = r;
  if (typeof sensorId !== 'string' || !sensorId) return { error: 'sensorId (string) is required' };
  if (typeof value !== 'number' || !Number.isFinite(value)) return { error: 'value (finite number) is required' };

  let ts = new Date();
  if (r.timestamp !== undefined) {
    ts = new Date(r.timestamp);
    if (Number.isNaN(ts.getTime())) return { error: 'timestamp is not a valid date' };
  }
  return {
    doc: {
      timestamp: ts,
      metadata: {
        sensorId,
        deviceType: r.deviceType || 'generic',
        unit: r.unit || null,
      },
      value,
    },
  };
}

// ---------- health ----------
app.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ---------- telemetry endpoints ----------
app.post('/api/telemetry', async (req, res) => {
  const { doc, error } = toDoc(req.body);
  if (error) return res.status(400).json({ error });
  try {
    await getTelemetry().insertOne(doc);
    res.status(201).json({ inserted: 1 });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'insert failed' });
  }
});

app.post('/api/telemetry/batch', async (req, res) => {
  const readings = Array.isArray(req.body) ? req.body : req.body && req.body.readings;
  if (!Array.isArray(readings) || readings.length === 0) return res.status(400).json({ error: 'send a non-empty array of readings' });
  if (readings.length > MAX_BATCH) return res.status(413).json({ error: `max ${MAX_BATCH} readings per batch` });

  const docs = [];
  const rejected = [];
  readings.forEach((r, i) => {
    const out = toDoc(r);
    if (out.error) rejected.push({ index: i, error: out.error });
    else docs.push(out.doc);
  });

  try {
    if (docs.length) await getTelemetry().insertMany(docs, { ordered: false });
    res.status(rejected.length && !docs.length ? 400 : 201).json({ inserted: docs.length, rejected });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'batch insert failed' });
  }
});

app.get('/api/telemetry', async (req, res) => {
  const { sensorId, from, to } = req.query;
  const limit = Math.min(parseInt(req.query.limit || '100', 10) || 100, 5000);
  const q = {};
  if (sensorId) q['metadata.sensorId'] = String(sensorId);
  if (from || to) {
    q.timestamp = {};
    if (from) q.timestamp.$gte = new Date(from);
    if (to) q.timestamp.$lte = new Date(to);
  }
  try {
    const rows = await getTelemetry().find(q).sort({ timestamp: -1 }).limit(limit).toArray();
    res.json({ count: rows.length, readings: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'query failed' });
  }
});

app.get('/api/sensors', async (_req, res) => {
  try {
    const sensors = await getTelemetry()
      .aggregate([
        { $sort: { timestamp: -1 } },
        { $group: { _id: '$metadata.sensorId', deviceType: { $first: '$metadata.deviceType' }, unit: { $first: '$metadata.unit' }, lastValue: { $first: '$value' }, lastSeen: { $first: '$timestamp' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray();
    res.json({ sensors: sensors.map(s => ({ sensorId: s._id, ...s, _id: undefined })) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'aggregation failed' });
  }
});

// ---------- boot ----------
(async () => {
  try {
    await connect();
  } catch (e) {
    console.error('[db] connection failed:', e.message);
    console.error('Is MongoDB 5.0+ running? Check MONGO_URI in server/.env');
    process.exit(1);
  }
  const httpServer = server.listen(PORT, () => console.log(`[api] listening on http://localhost:${PORT}`));
  initWebSocket(httpServer);

  const shutdown = async () => {
    httpServer.close();
    await close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})();
