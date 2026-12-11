// Placeholder dry‑run route – future implementation for replaying telemetry against a rule graph
const express = require('express');
const router = express.Router();

// POST /api/dryrun – body: { ruleId, startTime, endTime }
router.post('/', async (req, res) => {
  // For now just acknowledge the request
  res.json({ success: true, message: 'Dry‑run endpoint placeholder – implement simulation logic here.' });
});

module.exports = router;
