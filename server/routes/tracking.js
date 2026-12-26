const express = require('express');
const rateLimit = require('express-rate-limit');
const { queryOne, queryAll } = require('../db');
const { asyncHandler } = require('../middleware/auth');
const { TRACKING_STAGES, INVALID_TRACKING_MESSAGE } = require('../constants');
const { normalizeTrackingNumber } = require('../utils/tracking');
const { sanitizeShipmentForPublic } = require('../utils/privacy');

const router = express.Router();

const trackingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many tracking requests. Please wait a moment and try again.' }
});

// Public endpoint returning stage definitions (metadata only, no shipment records)
router.get('/stages', (req, res) => {
  res.json({ stages: TRACKING_STAGES });
});

// Public shipment lookup by exact tracking number from the database
router.get(
  '/:trackingNumber',
  trackingLimiter,
  asyncHandler(async (req, res) => {
    const trackingNumber = normalizeTrackingNumber(req.params.trackingNumber);

    if (!trackingNumber || trackingNumber.length < 4 || trackingNumber.length > 40) {
      return res.status(404).json({
        found: false,
        message: INVALID_TRACKING_MESSAGE
      });
    }

    const shipment = await queryOne(
      `SELECT * FROM shipments WHERE UPPER(tracking_number) = ? AND is_archived = 0`,
      [trackingNumber]
    );

    if (!shipment) {
      return res.status(404).json({
        found: false,
        message: INVALID_TRACKING_MESSAGE
      });
    }

    const events = await queryAll(
      `SELECT id, stage_code, stage_label, stage_step, facility, city, country, lat, lng, description, event_timestamp
       FROM tracking_events
       WHERE shipment_id = ?
       ORDER BY event_timestamp ASC, id ASC`,
      [shipment.id]
    );

    const publicShipment = sanitizeShipmentForPublic(shipment, events, TRACKING_STAGES);

    res.json({
      found: true,
      shipment: publicShipment
    });
  })
);

module.exports = router;
