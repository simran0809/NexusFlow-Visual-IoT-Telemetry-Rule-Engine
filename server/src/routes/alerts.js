// routes/alerts.js
const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// Persist an alert (called by RuleRegistry via webhook mock)
router.post('/', async (req, res) => {
  const { ruleId, nodeId, payload, status = 'pending', error } = req.body;
  if (!ruleId || !nodeId) return res.status(400).json({ error: 'ruleId and nodeId required' });
  try {
    const db = await getDb();
    await db.collection('alerts').insertOne({ ruleId, nodeId, payload, status, error, timestamp: new Date() });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// List alerts, optional filters
router.get('/', async (req, res) => {
  const { ruleId, status } = req.query;
  const filter = {};
  if (ruleId) filter.ruleId = ruleId;
  if (status) filter.status = status;
  try {
    const db = await getDb();
    const alerts = await db.collection('alerts').find(filter).sort({ timestamp: -1 }).toArray();
    res.json({ alerts });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Retry a failed alert (re‑invoke webhook mock – for now just update status)
router.post('/:id/retry', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDb();
    const result = await db.collection('alerts').findOneAndUpdate(
      { _id: new require('mongodb').ObjectId(id) },
      { $set: { status: 'retrying', timestamp: new Date() } },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Alert not found' });
    // Here you could actually retry the webhook – omitted for prototype.
    res.json({ success: true, alert: result.value });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
