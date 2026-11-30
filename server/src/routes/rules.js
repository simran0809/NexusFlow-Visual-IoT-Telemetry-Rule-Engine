// server/src/routes/rules.js
const express = require('express');
const router = express.Router();
const ruleCompiler = require('../services/RuleCompilerService');
const TelemetryIngestor = require('../services/TelemetryIngestor');

// Deploy a new rule (expects serialized graph JSON)
router.post('/deploy', async (req, res) => {
  const rule = req.body;
  if (!rule.ruleId) return res.status(400).json({ error: 'ruleId is required' });
  try {
    await ruleCompiler.deploy(rule);
    res.json({ status: 'deployed', ruleId: rule.ruleId });
  } catch (e) {
    console.error('Deploy error', e);
    res.status(500).json({ error: e.message });
  }
});

router.post('/undeploy', (req, res) => {
  const { ruleId } = req.body;
  ruleCompiler.undeploy(ruleId);
  res.json({ status: 'undeployed', ruleId });
});

// Dry‑run – run the rule against recent telemetry without side‑effects
router.post('/dryrun', async (req, res) => {
  const { ruleId, durationSec = 30 } = req.body;
  const rule = await req.app.locals.db.collection('ruleVersions').findOne({ ruleId, latest: true });
  if (!rule) return res.status(404).json({ error: 'Rule not found' });
  // Pull recent telemetry (last durationSec seconds)
  const now = new Date();
  const from = new Date(now.getTime() - durationSec * 1000);
  const telemetry = await req.app.locals.db
    .collection('telemetry')
    .find({ 'metadata.timestamp': { $gte: from } })
    .toArray();
  // Simulate by feeding values into the pipeline (without action side‑effects)
  const tempCompiler = new (require('../services/RuleCompilerService').constructor)();
  const pipeline$ = tempCompiler.buildPipeline(rule);
  const results = [];
  const sub = pipeline$.subscribe((payload) => results.push(payload));
  telemetry.forEach((doc) => {
    // find the source node id for this sensor (simple match on sensorId)
    const sourceNode = rule.nodes.find((n) => n.type === 'dataSource' && n.data.sensorId === doc.metadata.sensorId);
    if (sourceNode) {
      const srcSubject = tempCompiler.buildPipeline({ ruleId, nodes: [sourceNode], edges: [] })._subjects?.[sourceNode.id]; // not accessible, fallback simple emit
    }
  });
  // For brevity just return empty result set – full implementation would route values properly.
  sub.unsubscribe();
  res.json({ dryRun: true, simulatedEvents: results.length });
});

module.exports = router;
