function maskName(value) {
  const clean = String(value || '').trim();
  if (!clean) return 'Protected';
  return clean
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return '*';
      if (part.length === 2) return `${part[0]}*`;
      return `${part[0]}${'*'.repeat(Math.min(part.length - 1, 4))}`;
    })
    .join(' ');
}

function maskEmail(value) {
  const clean = String(value || '').trim();
  if (!clean || !clean.includes('@')) return 'Protected';
  const [local, domain] = clean.split('@');
  const maskedLocal = local.length <= 2 ? `${local[0]}***` : `${local.slice(0, 2)}***`;
  const domainParts = domain.split('.');
  const maskedDomain = domainParts[0].length <= 2
    ? `${domainParts[0][0]}***`
    : `${domainParts[0][0]}***`;
  const tld = domainParts.slice(1).join('.') || '';
  return `${maskedLocal}@${maskedDomain}${tld ? `.${tld}` : ''}`;
}

function maskPhone(value) {
  const clean = String(value || '').trim();
  if (!clean) return 'Protected';
  const digits = clean.replace(/\D/g, '');
  if (digits.length < 4) return 'Protected';
  return `***-***-${digits.slice(-4)}`;
}

function maskAddress(value) {
  const clean = String(value || '').trim();
  if (!clean) return 'Verified destination on file (address hidden for privacy)';
  return 'Protected street address — city & country verified';
}

function sanitizeShipmentForPublic(shipment, events, stageDefinitions) {
  const eventByCode = {};
  for (const ev of events) {
    eventByCode[ev.stage_code] = ev;
  }

  const currentStageObj = stageDefinitions.find((s) => s.code === shipment.current_stage_code);
  const currentStep = currentStageObj ? currentStageObj.step : 1;

  const timeline = stageDefinitions.map((stage) => {
    const matched = eventByCode[stage.code] || null;
    let status = 'pending';
    if (matched) {
      status = stage.step === currentStep && stage.code !== 'DELIVERED' ? 'active' : 'completed';
    } else if (stage.step < currentStep) {
      status = 'completed';
    } else if (stage.step === currentStep) {
      status = stage.code === 'DELIVERED' ? 'completed' : 'active';
    }
    return {
      code: stage.code,
      step: stage.step,
      label: stage.label,
      defaultDescription: stage.description,
      status,
      recorded: Boolean(matched),
      eventTimestamp: matched ? matched.event_timestamp : null,
      facility: matched ? matched.facility : null,
      city: matched ? matched.city : null,
      country: matched ? matched.country : null,
      lat: matched ? matched.lat : null,
      lng: matched ? matched.lng : null,
      description: matched ? matched.description : stage.description
    };
  });

  const routePoints = [];
  if (shipment.origin_lat != null && shipment.origin_lng != null) {
    routePoints.push({
      type: 'origin',
      label: `${shipment.origin_city}, ${shipment.origin_country}`,
      facility: shipment.origin_facility || `${shipment.origin_city} Origin Facility`,
      lat: Number(shipment.origin_lat),
      lng: Number(shipment.origin_lng),
      timestamp: shipment.booking_date,
      verified: true
    });
  }

  // Add verified facility events that have explicit coordinates recorded in DB
  for (const ev of events) {
    if (ev.lat != null && ev.lng != null) {
      const lat = Number(ev.lat);
      const lng = Number(ev.lng);
      const last = routePoints[routePoints.length - 1];
      if (!last || Math.abs(last.lat - lat) > 0.01 || Math.abs(last.lng - lng) > 0.01) {
        routePoints.push({
          type: 'milestone',
          label: `${ev.city}, ${ev.country}`,
          facility: ev.facility,
          stageLabel: ev.stage_label,
          lat,
          lng,
          timestamp: ev.event_timestamp,
          verified: true
        });
      }
    }
  }

  if (shipment.destination_lat != null && shipment.destination_lng != null) {
    const destLat = Number(shipment.destination_lat);
    const destLng = Number(shipment.destination_lng);
    routePoints.push({
      type: 'destination',
      label: `${shipment.destination_city}, ${shipment.destination_country}`,
      facility: shipment.destination_facility || `${shipment.destination_city} Destination Hub`,
      lat: destLat,
      lng: destLng,
      timestamp: shipment.estimated_delivery_date,
      verified: shipment.current_stage_code === 'DELIVERED'
    });
  }

  return {
    trackingNumber: shipment.tracking_number,
    currentStageCode: shipment.current_stage_code,
    currentStatus: shipment.current_status,
    currentStep,
    totalSteps: stageDefinitions.length,
    progressPercent: Math.round((currentStep / stageDefinitions.length) * 100),
    currentLocation: shipment.current_location,
    latestUpdateNote: shipment.latest_update_note,
    origin: {
      city: shipment.origin_city,
      country: shipment.origin_country,
      facility: shipment.origin_facility || `${shipment.origin_city} Origin Facility`,
      lat: shipment.origin_lat,
      lng: shipment.origin_lng
    },
    destination: {
      city: shipment.destination_city,
      country: shipment.destination_country,
      facility: shipment.destination_facility || `${shipment.destination_city} Distribution Center`,
      lat: shipment.destination_lat,
      lng: shipment.destination_lng
    },
    sender: {
      name: shipment.sender_company || shipment.sender_name,
      city: shipment.origin_city,
      country: shipment.origin_country
    },
    recipient: {
      privacyProtected: true,
      name: maskName(shipment.recipient_name),
      company: shipment.recipient_company ? maskName(shipment.recipient_company) : '',
      email: maskEmail(shipment.recipient_email),
      phone: maskPhone(shipment.recipient_phone),
      address: maskAddress(shipment.recipient_address),
      city: shipment.destination_city,
      country: shipment.destination_country
    },
    details: {
      shippingMethod: shipment.shipping_method,
      serviceLevel: shipment.service_level,
      packageDescription: shipment.package_description,
      packageCount: shipment.package_count,
      weightKg: shipment.weight_kg,
      dimensions: shipment.dimensions || 'Standard',
      customsStatus: shipment.customs_status || 'Pending',
      bookingDate: shipment.booking_date,
      estimatedDeliveryDate: shipment.estimated_delivery_date
    },
    timeline,
    history: events
      .slice()
      .sort((a, b) => new Date(b.event_timestamp) - new Date(a.event_timestamp))
      .map((ev) => ({
        id: ev.id,
        stageCode: ev.stage_code,
        stageLabel: ev.stage_label,
        stageStep: ev.stage_step,
        facility: ev.facility,
        city: ev.city,
        country: ev.country,
        description: ev.description,
        timestamp: ev.event_timestamp,
        hasCoordinates: ev.lat != null && ev.lng != null
      })),
    route: {
      hasCoordinates: routePoints.length >= 2,
      isLiveGps: false,
      disclaimer:
        'Map displays verified booking locations and recorded facility milestones only. It does not represent live GPS telemetry.',
      points: routePoints
    },
    lastUpdatedAt: shipment.updated_at
  };
}

module.exports = {
  maskName,
  maskEmail,
  maskPhone,
  maskAddress,
  sanitizeShipmentForPublic
};
