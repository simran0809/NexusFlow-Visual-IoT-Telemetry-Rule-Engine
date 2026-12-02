// routes/rules.js
const express = require('express');
const router = express.Router();
const { deployRule, rollbackRule } = require('../services/RuleRegistry');

// Deploy a new rule version. Body: { ruleId, graph }
router.post('/deploy', async (req, res) => {
  const { ruleId, graph } = req.body;
  if (!ruleId || !graph) return res.status(400).json({ error: 'ruleId and graph required' });
  try {
    const result = await deployRule(ruleId, graph);
    res.json({ success: true, version: result.version });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Rollback to a previous version
router.post('/:ruleId/rollback', async (req, res) => {
  const { ruleId } = req.params;
  const { targetVersion } = req.body;
  if (!targetVersion) return res.status(400).json({ error: 'targetVersion required' });
  try {
    const result = await rollbackRule(ruleId, targetVersion);
    res.json({ success: true, version: result.version });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// List versions for a rule
router.get('/:ruleId/versions', async (req, res) => {
  const { ruleId } = req.params;
  const { getDb } = require('../db');
  try {
    const db = await getDb();
    const versions = await db.collection('rules')
      .find({ ruleId })
      .project({ version: 1, createdAt: 1, _id: 0 })
      .sort({ version: -1 })
      .toArray();
    res.json({ ruleId, versions });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
