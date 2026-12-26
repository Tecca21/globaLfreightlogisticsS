const express = require('express');
const rateLimit = require('express-rate-limit');
const { execute } = require('../db');
const { asyncHandler } = require('../middleware/auth');

const router = express.Router();

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from your address. Please try again later.' }
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

router.post(
  '/',
  inquiryLimiter,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const allowedTypes = ['contact', 'support', 'shipment_enquiry', 'quote'];
    const type = allowedTypes.includes(body.type) ? body.type : 'contact';
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const company = String(body.company || '').trim();
    const trackingNumber = String(body.tracking_number || '').trim().toUpperCase();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please provide your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (subject.length < 3) {
      return res.status(400).json({ error: 'Please include a short subject line.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Please provide at least 10 characters in your message.' });
    }

    const nowIso = new Date().toISOString();
    const result = await execute(
      `INSERT INTO inquiries (type, name, email, phone, company, tracking_number, subject, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
      [type, name, email, phone, company, trackingNumber, subject, message, nowIso, nowIso]
    );

    res.status(201).json({
      ok: true,
      reference: `GFL-INQ-${String(result.lastInsertRowid).padStart(5, '0')}`,
      message: 'Thank you for contacting Global Freight Logistics. Our team has received your inquiry and will respond promptly.'
    });
  })
);

module.exports = router;
