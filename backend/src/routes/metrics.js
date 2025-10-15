const express = require('express');
const router = express.Router();
const { analyzeDetachedInstances } = require('../utils/analyzeComponents');

// POST /api/figma/analyze
router.post('/analyze', async (req, res) => {
  try {
    const { token, fileKey, teamId, projectId } = req.body || {};
    if (!token) return res.status(400).json({ error: 'token required in body' });
    if (!fileKey && !teamId) return res.status(400).json({ error: 'provide fileKey or teamId' });
    const result = await analyzeDetachedInstances({ token, fileKey, teamId, projectId });
    return res.json(result);
  } catch (err) {
    console.error('analyze error', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;
