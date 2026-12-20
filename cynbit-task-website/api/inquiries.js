// Vercel Serverless Function: POST /api/inquiries
// Validates discovery brief submissions server-side and returns a structured reference ID.
export default function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim();
    const selectedCapabilities = Array.isArray(body.selectedCapabilities)
      ? body.selectedCapabilities
      : [];

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid work email address is required.' });
    }
    if (selectedCapabilities.length === 0) {
      return res.status(400).json({ error: 'Select at least one service capability.' });
    }

    const referenceId = `CYN-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    return res.status(201).json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      message: 'Discovery brief captured successfully.',
      summary: {
        fullName,
        email,
        company: String(body.company || '').trim() || null,
        preferredSlot: String(body.preferredSlot || '').trim() || null,
        scaleTier: String(body.scaleTier || 'mvp'),
        selectedCapabilities,
      },
    });
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }
}
