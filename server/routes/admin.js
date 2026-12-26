const express = require('express');
const fs = require('fs');
const path = require('path');
const { UPLOAD_DIR, USE_POSTGRES } = require('../config');
const { queryAll, queryOne, execute, logAudit } = require('../db');
const { requireAuth, requireRole, asyncHandler } = require('../middleware/auth');
const { uploadDocument, generateStoredName } = require('../middleware/upload');
const { TRACKING_STAGES, STAGE_BY_CODE } = require('../constants');
const { generateUniqueTrackingNumber, normalizeTrackingNumber } = require('../utils/tracking');

const router = express.Router();

// Protect all admin routes
router.use(requireAuth);

function cleanNumOrNull(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function resolveStage(code) {
  return STAGE_BY_CODE[code] || STAGE_BY_CODE.ORDER_CONFIRMED;
}

async function hydrateShipment(shipment) {
  if (!shipment) return null;
  const events = await queryAll(
    `SELECT * FROM tracking_events WHERE shipment_id = ? ORDER BY event_timestamp DESC, id DESC`,
    [shipment.id]
  );
  const documents = await queryAll(
    `SELECT id, shipment_id, original_name, mime_type, size_bytes, doc_category, created_at
     FROM shipment_documents WHERE shipment_id = ? ORDER BY created_at DESC`,
    [shipment.id]
  );
  return { ...shipment, events, documents };
}

// Dashboard KPI overview
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const totalActive = Number(
      (await queryOne('SELECT COUNT(*) AS count FROM shipments WHERE is_archived = 0'))?.count || 0
    );
    const delivered = Number(
      (
        await queryOne(
          `SELECT COUNT(*) AS count FROM shipments WHERE is_archived = 0 AND current_stage_code = 'DELIVERED'`
        )
      )?.count || 0
    );
    const inCustoms = Number(
      (
        await queryOne(
          `SELECT COUNT(*) AS count FROM shipments WHERE is_archived = 0 AND current_stage_code = 'CUSTOMS_CLEARANCE'`
        )
      )?.count || 0
    );
    const inTransit = Number(
      (
        await queryOne(
          `SELECT COUNT(*) AS count FROM shipments WHERE is_archived = 0 AND current_stage_code IN ('DEPARTED_ORIGIN', 'IN_TRANSIT', 'ARRIVED_INTERNATIONAL_HUB', 'CUSTOMS_CLEARED', 'ARRIVED_DESTINATION_COUNTRY', 'ARRIVED_LOCAL_FACILITY', 'OUT_FOR_DELIVERY')`
        )
      )?.count || 0
    );
    const archived = Number(
      (await queryOne('SELECT COUNT(*) AS count FROM shipments WHERE is_archived = 1'))?.count || 0
    );
    const customers = Number((await queryOne('SELECT COUNT(*) AS count FROM customers'))?.count || 0);
    const openInquiries = Number(
      (await queryOne(`SELECT COUNT(*) AS count FROM inquiries WHERE status != 'resolved'`))?.count || 0
    );
    const stageBreakdownRaw = await queryAll(
      `SELECT current_stage_code AS stage_code, COUNT(*) AS count
       FROM shipments WHERE is_archived = 0
       GROUP BY current_stage_code`
    );
    const stageBreakdown = stageBreakdownRaw.map((r) => ({
      stage_code: r.stage_code,
      count: Number(r.count)
    }));
    const recentAudit = await queryAll(
      `SELECT id, user_email, action, entity_type, entity_id, summary, created_at
       FROM audit_logs ORDER BY id DESC LIMIT 12`
    );

    res.json({
      stats: {
        totalActive,
        inTransit,
        inCustoms,
        delivered,
        archived,
        customers,
        openInquiries
      },
      stageBreakdown,
      recentAudit,
      stages: TRACKING_STAGES
    });
  })
);

// Generate a fresh unique tracking number preview
router.post(
  '/generate-tracking-number',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const trackingNumber = await generateUniqueTrackingNumber();
    res.json({ trackingNumber });
  })
);

// List & search shipments
router.get(
  '/shipments',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const stage = String(req.query.stage || '').trim();
    const method = String(req.query.method || '').trim();
    const archived = req.query.archived === '1' ? 1 : 0;

    const where = ['is_archived = ?'];
    const params = [archived];

    if (q) {
      const like = `%${q}%`;
      where.push(
        `(LOWER(tracking_number) LIKE ? OR LOWER(sender_name) LIKE ? OR LOWER(recipient_name) LIKE ? OR LOWER(origin_city) LIKE ? OR LOWER(origin_country) LIKE ? OR LOWER(destination_city) LIKE ? OR LOWER(destination_country) LIKE ? OR LOWER(package_description) LIKE ?)`
      );
      params.push(like, like, like, like, like, like, like, like);
    }
    if (stage) {
      where.push('current_stage_code = ?');
      params.push(stage);
    }
    if (method) {
      where.push('shipping_method = ?');
      params.push(method);
    }

    const shipments = await queryAll(
      `SELECT * FROM shipments WHERE ${where.join(' AND ')} ORDER BY updated_at DESC, id DESC LIMIT 250`,
      params
    );

    res.json({ shipments });
  })
);

// Single shipment details + events + docs
router.get(
  '/shipments/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const shipment = await queryOne('SELECT * FROM shipments WHERE id = ?', [id]);
    if (!shipment) return res.status(404).json({ error: 'Shipment not found.' });
    res.json({ shipment: await hydrateShipment(shipment) });
  })
);

// Create new shipment (+ automatic initial tracking event)
router.post(
  '/shipments',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const trackingNumber = body.tracking_number
      ? normalizeTrackingNumber(body.tracking_number)
      : await generateUniqueTrackingNumber();

    if (!trackingNumber || trackingNumber.length < 5 || trackingNumber.length > 40) {
      return res.status(400).json({ error: 'Tracking number must be between 5 and 40 characters.' });
    }

    const dup = await queryOne('SELECT id FROM shipments WHERE UPPER(tracking_number) = ?', [trackingNumber]);
    if (dup) {
      return res.status(409).json({ error: `Tracking number ${trackingNumber} is already in use.` });
    }

    const requiredFields = [
      ['sender_name', 'Sender name'],
      ['recipient_name', 'Recipient name'],
      ['origin_country', 'Origin country'],
      ['origin_city', 'Origin city'],
      ['destination_country', 'Destination country'],
      ['destination_city', 'Destination city'],
      ['shipping_method', 'Shipping method'],
      ['package_description', 'Package description'],
      ['booking_date', 'Booking date'],
      ['estimated_delivery_date', 'Estimated delivery date']
    ];

    for (const [key, label] of requiredFields) {
      if (!String(body[key] || '').trim()) {
        return res.status(400).json({ error: `${label} is required.` });
      }
    }

    const initialStage = resolveStage(body.current_stage_code || 'ORDER_CONFIRMED');
    const originFacility = String(body.origin_facility || `${body.origin_city} Origin Facility`).trim();
    const initialLocation = `${body.origin_city.trim()}, ${body.origin_country.trim()}`;
    const eventNote = String(body.latest_update_note || initialStage.description).trim();
    const weightKg = Number(body.weight_kg) >= 0 ? Number(body.weight_kg) : 0;
    const packageCount = Math.max(1, parseInt(body.package_count, 10) || 1);

    const nowIso = new Date().toISOString();
    const result = await execute(
      `INSERT INTO shipments (
        tracking_number, sender_customer_id, recipient_customer_id,
        sender_name, sender_company, sender_email, sender_phone, sender_address,
        recipient_name, recipient_company, recipient_email, recipient_phone, recipient_address,
        origin_country, origin_city, origin_facility, origin_lat, origin_lng,
        destination_country, destination_city, destination_facility, destination_lat, destination_lng,
        shipping_method, package_description, package_count, weight_kg, dimensions, declared_value,
        booking_date, estimated_delivery_date,
        current_stage_code, current_status, current_location, latest_update_note,
        service_level, customs_status, is_archived, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [
        trackingNumber,
        cleanNumOrNull(body.sender_customer_id),
        cleanNumOrNull(body.recipient_customer_id),
        String(body.sender_name).trim(),
        String(body.sender_company || '').trim(),
        String(body.sender_email || '').trim(),
        String(body.sender_phone || '').trim(),
        String(body.sender_address || '').trim(),
        String(body.recipient_name).trim(),
        String(body.recipient_company || '').trim(),
        String(body.recipient_email || '').trim(),
        String(body.recipient_phone || '').trim(),
        String(body.recipient_address || '').trim(),
        String(body.origin_country).trim(),
        String(body.origin_city).trim(),
        originFacility,
        cleanNumOrNull(body.origin_lat),
        cleanNumOrNull(body.origin_lng),
        String(body.destination_country).trim(),
        String(body.destination_city).trim(),
        String(body.destination_facility || `${body.destination_city} Distribution Center`).trim(),
        cleanNumOrNull(body.destination_lat),
        cleanNumOrNull(body.destination_lng),
        String(body.shipping_method).trim(),
        String(body.package_description).trim(),
        packageCount,
        weightKg,
        String(body.dimensions || '').trim(),
        String(body.declared_value || '').trim(),
        String(body.booking_date).trim(),
        String(body.estimated_delivery_date).trim(),
        initialStage.code,
        initialStage.label,
        initialLocation,
        eventNote,
        String(body.service_level || 'Standard International').trim(),
        String(body.customs_status || 'Pending').trim(),
        req.user.id,
        nowIso,
        nowIso
      ]
    );

    const shipmentId = result.lastInsertRowid;

    const eventTimestamp = String(body.booking_date).includes('T')
      ? String(body.booking_date)
      : `${String(body.booking_date).trim()}T09:00:00Z`;

    await execute(
      `INSERT INTO tracking_events (
        shipment_id, stage_code, stage_label, stage_step, facility, city, country, lat, lng, description, event_timestamp, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shipmentId,
        initialStage.code,
        initialStage.label,
        initialStage.step,
        originFacility,
        String(body.origin_city).trim(),
        String(body.origin_country).trim(),
        cleanNumOrNull(body.origin_lat),
        cleanNumOrNull(body.origin_lng),
        eventNote,
        eventTimestamp,
        req.user.id
      ]
    );

    await logAudit({
      user: req.user,
      action: 'CREATE_SHIPMENT',
      entityType: 'shipment',
      entityId: trackingNumber,
      summary: `Created shipment ${trackingNumber} (${body.origin_city} → ${body.destination_city})`
    });

    const created = await queryOne('SELECT * FROM shipments WHERE id = ?', [shipmentId]);
    res.status(201).json({ shipment: await hydrateShipment(created) });
  })
);

// Edit shipment metadata
router.patch(
  '/shipments/:id',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM shipments WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Shipment not found.' });

    const body = req.body || {};
    const allowedText = [
      'sender_name', 'sender_company', 'sender_email', 'sender_phone', 'sender_address',
      'recipient_name', 'recipient_company', 'recipient_email', 'recipient_phone', 'recipient_address',
      'origin_country', 'origin_city', 'origin_facility',
      'destination_country', 'destination_city', 'destination_facility',
      'shipping_method', 'package_description', 'dimensions', 'declared_value',
      'booking_date', 'estimated_delivery_date', 'current_location', 'latest_update_note',
      'service_level', 'customs_status'
    ];

    const sets = [];
    const params = [];

    for (const field of allowedText) {
      if (body[field] !== undefined) {
        sets.push(`${field} = ?`);
        params.push(String(body[field]).trim());
      }
    }

    for (const numField of ['origin_lat', 'origin_lng', 'destination_lat', 'destination_lng', 'weight_kg']) {
      if (body[numField] !== undefined) {
        sets.push(`${numField} = ?`);
        params.push(numField === 'weight_kg' ? Math.max(0, Number(body[numField]) || 0) : cleanNumOrNull(body[numField]));
      }
    }

    if (body.package_count !== undefined) {
      sets.push('package_count = ?');
      params.push(Math.max(1, parseInt(body.package_count, 10) || 1));
    }

    if (body.current_stage_code !== undefined) {
      const stage = STAGE_BY_CODE[body.current_stage_code];
      if (!stage) return res.status(400).json({ error: 'Invalid tracking stage code.' });
      sets.push('current_stage_code = ?', 'current_status = ?');
      params.push(stage.code, stage.label);
    }

    if (body.is_archived !== undefined) {
      sets.push('is_archived = ?');
      params.push(body.is_archived ? 1 : 0);
    }

    if (!sets.length) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    sets.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);
    await execute(`UPDATE shipments SET ${sets.join(', ')} WHERE id = ?`, params);

    await logAudit({
      user: req.user,
      action: 'UPDATE_SHIPMENT',
      entityType: 'shipment',
      entityId: existing.tracking_number,
      summary: `Updated shipment record ${existing.tracking_number}`
    });

    const updated = await queryOne('SELECT * FROM shipments WHERE id = ?', [id]);
    res.json({ shipment: await hydrateShipment(updated) });
  })
);

// Delete shipment permanently (super_admin only)
router.delete(
  '/shipments/:id',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM shipments WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Shipment not found.' });

    if (!USE_POSTGRES) {
      const docs = await queryAll('SELECT stored_name FROM shipment_documents WHERE shipment_id = ?', [id]);
      for (const doc of docs) {
        const safePath = path.join(UPLOAD_DIR, path.basename(doc.stored_name));
        if (fs.existsSync(safePath)) {
          try { fs.unlinkSync(safePath); } catch (_) { /* ignore */ }
        }
      }
    }

    await execute('DELETE FROM tracking_events WHERE shipment_id = ?', [id]);
    await execute('DELETE FROM shipment_documents WHERE shipment_id = ?', [id]);
    await execute('DELETE FROM shipments WHERE id = ?', [id]);

    await logAudit({
      user: req.user,
      action: 'DELETE_SHIPMENT',
      entityType: 'shipment',
      entityId: existing.tracking_number,
      summary: `Permanently deleted shipment ${existing.tracking_number}`
    });

    res.json({ ok: true });
  })
);

// Add new tracking event (updates shipment current stage/status/location immediately)
router.post(
  '/shipments/:id/events',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const shipmentId = Number(req.params.id);
    const shipment = await queryOne('SELECT * FROM shipments WHERE id = ?', [shipmentId]);
    if (!shipment) return res.status(404).json({ error: 'Shipment not found.' });

    const body = req.body || {};
    const stage = STAGE_BY_CODE[body.stage_code];
    if (!stage) {
      return res.status(400).json({ error: 'Please select a valid shipment tracking stage.' });
    }

    const facility = String(body.facility || '').trim();
    const city = String(body.city || '').trim();
    const country = String(body.country || '').trim();
    const description = String(body.description || stage.description).trim();
    const eventTimestamp = String(body.event_timestamp || new Date().toISOString()).trim();

    if (!facility || !city || !country) {
      return res.status(400).json({ error: 'Facility, city, and country are required for every tracking event.' });
    }

    const result = await execute(
      `INSERT INTO tracking_events (
        shipment_id, stage_code, stage_label, stage_step, facility, city, country, lat, lng, description, event_timestamp, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shipmentId,
        stage.code,
        stage.label,
        stage.step,
        facility,
        city,
        country,
        cleanNumOrNull(body.lat),
        cleanNumOrNull(body.lng),
        description,
        eventTimestamp,
        req.user.id
      ]
    );

    const promote = body.update_shipment_status !== false;
    if (promote) {
      let customsStatus = shipment.customs_status;
      if (stage.code === 'CUSTOMS_CLEARANCE') customsStatus = 'In Clearance';
      else if (stage.code === 'CUSTOMS_CLEARED') customsStatus = 'Cleared';
      else if (stage.step >= 9) customsStatus = 'Cleared';

      await execute(
        `UPDATE shipments
         SET current_stage_code = ?,
             current_status = ?,
             current_location = ?,
             latest_update_note = ?,
             customs_status = ?,
             estimated_delivery_date = COALESCE(NULLIF(?, ''), estimated_delivery_date),
             updated_at = ?
         WHERE id = ?`,
        [
          stage.code,
          stage.label,
          `${city}, ${country}`,
          description,
          customsStatus,
          String(body.estimated_delivery_date || '').trim(),
          new Date().toISOString(),
          shipmentId
        ]
      );
    }

    await logAudit({
      user: req.user,
      action: 'ADD_TRACKING_EVENT',
      entityType: 'shipment',
      entityId: shipment.tracking_number,
      summary: `Added stage "${stage.label}" at ${facility}, ${city}, ${country}`
    });

    const updated = await queryOne('SELECT * FROM shipments WHERE id = ?', [shipmentId]);
    res.status(201).json({ eventId: result.lastInsertRowid, shipment: await hydrateShipment(updated) });
  })
);

// Delete a tracking event (recomputes latest shipment stage if needed)
router.delete(
  '/shipments/:id/events/:eventId',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const shipmentId = Number(req.params.id);
    const eventId = Number(req.params.eventId);
    const event = await queryOne('SELECT * FROM tracking_events WHERE id = ? AND shipment_id = ?', [
      eventId,
      shipmentId
    ]);
    if (!event) return res.status(404).json({ error: 'Tracking event not found.' });

    await execute('DELETE FROM tracking_events WHERE id = ?', [eventId]);

    const latest = await queryOne(
      `SELECT * FROM tracking_events WHERE shipment_id = ? ORDER BY stage_step DESC, event_timestamp DESC, id DESC LIMIT 1`,
      [shipmentId]
    );

    if (latest) {
      await execute(
        `UPDATE shipments
         SET current_stage_code = ?, current_status = ?, current_location = ?, latest_update_note = ?, updated_at = ?
         WHERE id = ?`,
        [
          latest.stage_code,
          latest.stage_label,
          `${latest.city}, ${latest.country}`,
          latest.description,
          new Date().toISOString(),
          shipmentId
        ]
      );
    }

    const shipment = await queryOne('SELECT * FROM shipments WHERE id = ?', [shipmentId]);
    await logAudit({
      user: req.user,
      action: 'DELETE_TRACKING_EVENT',
      entityType: 'shipment',
      entityId: shipment?.tracking_number || shipmentId,
      summary: `Removed tracking event "${event.stage_label}"`
    });

    res.json({ shipment: await hydrateShipment(shipment) });
  })
);

// Upload shipment document (Postgres BYTEA on Vercel, local disk in dev)
router.post(
  '/shipments/:id/documents',
  requireRole('super_admin', 'operations'),
  (req, res, next) => {
    uploadDocument.single('file')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  asyncHandler(async (req, res) => {
    const shipmentId = Number(req.params.id);
    const shipment = await queryOne('SELECT * FROM shipments WHERE id = ?', [shipmentId]);
    if (!shipment) {
      if (!USE_POSTGRES && req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'Shipment not found.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a file to upload.' });
    }

    const docCategory = String(req.body?.doc_category || 'Shipping Document').trim();
    const originalName = path.basename(req.file.originalname || 'document');
    const storedName = USE_POSTGRES
      ? generateStoredName(originalName)
      : path.basename(req.file.filename);
    const fileData = USE_POSTGRES ? req.file.buffer : null;

    const result = await execute(
      `INSERT INTO shipment_documents (shipment_id, original_name, stored_name, mime_type, size_bytes, doc_category, file_data, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shipmentId,
        originalName,
        storedName,
        req.file.mimetype,
        req.file.size,
        docCategory,
        fileData,
        req.user.id,
        new Date().toISOString()
      ]
    );

    await logAudit({
      user: req.user,
      action: 'UPLOAD_DOCUMENT',
      entityType: 'shipment',
      entityId: shipment.tracking_number,
      summary: `Uploaded ${docCategory}: ${originalName}`
    });

    const doc = await queryOne(
      'SELECT id, shipment_id, original_name, mime_type, size_bytes, doc_category, created_at FROM shipment_documents WHERE id = ?',
      [result.lastInsertRowid]
    );
    res.status(201).json({ document: doc });
  })
);

// Download shipment document securely (authenticated only)
router.get(
  '/documents/:docId/download',
  asyncHandler(async (req, res) => {
    const doc = await queryOne('SELECT * FROM shipment_documents WHERE id = ?', [Number(req.params.docId)]);
    if (!doc) return res.status(404).json({ error: 'Document not found.' });

    if (doc.file_data) {
      const safeFilename = path.basename(doc.original_name || 'document').replace(/[\r\n"]/g, '');
      res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      return res.send(Buffer.isBuffer(doc.file_data) ? doc.file_data : Buffer.from(doc.file_data));
    }

    const filePath = path.join(UPLOAD_DIR, path.basename(doc.stored_name));
    if (!filePath.startsWith(UPLOAD_DIR) || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Document file is missing from storage.' });
    }

    res.download(filePath, doc.original_name);
  })
);

router.delete(
  '/documents/:docId',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const doc = await queryOne('SELECT * FROM shipment_documents WHERE id = ?', [Number(req.params.docId)]);
    if (!doc) return res.status(404).json({ error: 'Document not found.' });

    if (!USE_POSTGRES) {
      const filePath = path.join(UPLOAD_DIR, path.basename(doc.stored_name));
      if (filePath.startsWith(UPLOAD_DIR) && fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (_) { /* ignore */ }
      }
    }
    await execute('DELETE FROM shipment_documents WHERE id = ?', [doc.id]);

    await logAudit({
      user: req.user,
      action: 'DELETE_DOCUMENT',
      entityType: 'document',
      entityId: doc.id,
      summary: `Deleted document ${doc.original_name}`
    });

    res.json({ ok: true });
  })
);

// Customers CRUD
router.get(
  '/customers',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (q) {
      const like = `%${q}%`;
      const customers = await queryAll(
        `SELECT * FROM customers WHERE LOWER(full_name) LIKE ? OR LOWER(company) LIKE ? OR LOWER(email) LIKE ? OR LOWER(country) LIKE ? ORDER BY updated_at DESC`,
        [like, like, like, like]
      );
      return res.json({ customers });
    }
    const customers = await queryAll('SELECT * FROM customers ORDER BY updated_at DESC LIMIT 300');
    res.json({ customers });
  })
);

router.post(
  '/customers',
  requireRole('super_admin', 'operations', 'support'),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const fullName = String(body.full_name || '').trim();
    if (fullName.length < 2) return res.status(400).json({ error: 'Customer full name is required.' });

    const nowIso = new Date().toISOString();
    const result = await execute(
      `INSERT INTO customers (full_name, company, email, phone, address, city, country, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fullName,
        String(body.company || '').trim(),
        String(body.email || '').trim(),
        String(body.phone || '').trim(),
        String(body.address || '').trim(),
        String(body.city || '').trim(),
        String(body.country || '').trim(),
        String(body.notes || '').trim(),
        nowIso,
        nowIso
      ]
    );

    const customer = await queryOne('SELECT * FROM customers WHERE id = ?', [result.lastInsertRowid]);
    await logAudit({
      user: req.user,
      action: 'CREATE_CUSTOMER',
      entityType: 'customer',
      entityId: customer.id,
      summary: `Added customer ${fullName}`
    });
    res.status(201).json({ customer });
  })
);

router.patch(
  '/customers/:id',
  requireRole('super_admin', 'operations', 'support'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Customer not found.' });

    const body = req.body || {};
    const fields = ['full_name', 'company', 'email', 'phone', 'address', 'city', 'country', 'notes'];
    const sets = [];
    const params = [];
    for (const f of fields) {
      if (body[f] !== undefined) {
        sets.push(`${f} = ?`);
        params.push(String(body[f]).trim());
      }
    }
    if (!sets.length) return res.status(400).json({ error: 'No changes provided.' });
    sets.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);
    await execute(`UPDATE customers SET ${sets.join(', ')} WHERE id = ?`, params);

    const updated = await queryOne('SELECT * FROM customers WHERE id = ?', [id]);
    res.json({ customer: updated });
  })
);

router.delete(
  '/customers/:id',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Customer not found.' });
    await execute('DELETE FROM customers WHERE id = ?', [id]);
    await logAudit({
      user: req.user,
      action: 'DELETE_CUSTOMER',
      entityType: 'customer',
      entityId: id,
      summary: `Deleted customer ${existing.full_name}`
    });
    res.json({ ok: true });
  })
);

// Inquiries management
router.get(
  '/inquiries',
  asyncHandler(async (req, res) => {
    const inquiries = await queryAll('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 300');
    res.json({ inquiries });
  })
);

router.patch(
  '/inquiries/:id',
  requireRole('super_admin', 'operations', 'support'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').trim();
    if (!['new', 'in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    await execute(`UPDATE inquiries SET status = ?, assigned_to = ?, updated_at = ? WHERE id = ?`, [
      status,
      req.user.id,
      new Date().toISOString(),
      id
    ]);
    const updated = await queryOne('SELECT * FROM inquiries WHERE id = ?', [id]);
    res.json({ inquiry: updated });
  })
);

// Audit logs
router.get(
  '/audit-logs',
  requireRole('super_admin', 'operations'),
  asyncHandler(async (req, res) => {
    const logs = await queryAll('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 150');
    res.json({ logs });
  })
);

module.exports = router;
