import { esc } from './ui.js';

/**
 * Generates an intermediate curved arc between two lat/lng points for realistic visual routes.
 * Clearly labeled as a verified origin-to-destination route visualization (never live GPS telemetry).
 */
function buildArcPoints(p1, p2, segments = 36) {
  const pts = [];
  const lat1 = p1[0];
  const lng1 = p1[1];
  const lat2 = p2[0];
  const lng2 = p2[1];
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;
  const distance = Math.hypot(lat2 - lat1, lng2 - lng1);
  const lift = Math.min(distance * 0.18, 16);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const lat = inv * inv * lat1 + 2 * inv * t * (midLat + lift) + t * t * lat2;
    const lng = inv * inv * lng1 + 2 * inv * t * midLng + t * t * lng2;
    pts.push([lat, lng]);
  }
  return pts;
}

export function mountTrackingMap(container, route) {
  if (!container) return () => {};
  const points = route?.points || [];

  if (!points.length) {
    container.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;color:#CBD5E1;background:linear-gradient(155deg,#07182E,#102E56);">
        <div style="width:58px;height:58px;border-radius:16px;background:rgba(249,115,22,0.16);border:1px solid rgba(249,115,22,0.35);display:flex;align-items:center;justify-content:center;margin-bottom:1rem;color:#FB923C;">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <h4 style="color:#fff;margin-bottom:0.4rem;">Route coordinates not yet recorded</h4>
        <p style="font-size:0.88rem;max-width:420px;color:#CBD5E1;">
          Origin and destination cities are verified in the shipment summary. Map pins will appear once verified hub coordinates are assigned by operations.
        </p>
      </div>
    `;
    return () => {};
  }

  const L = window.L;
  if (!L) {
    container.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;color:#CBD5E1;background:#07182E;">
        <h4 style="color:#fff;margin-bottom:0.5rem;">Interactive map unavailable offline</h4>
        <p style="font-size:0.86rem;">Verified route points:</p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;margin-top:0.85rem;">
          ${points
            .map(
              (pt) =>
                `<span style="padding:5px 12px;border-radius:999px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.18);font-size:0.8rem;">${esc(pt.label)}</span>`
            )
            .join(' → ')}
        </div>
      </div>
    `;
    return () => {};
  }

  const map = L.map(container, {
    scrollWheelZoom: false,
    zoomControl: true,
    worldCopyJump: true
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 18
  }).addTo(map);

  const bounds = [];

  // Draw dashed curved arcs between consecutive recorded locations
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const arc = buildArcPoints([a.lat, a.lng], [b.lat, b.lng], 34);
    const isCompletedLeg = a.verified && b.verified;
    L.polyline(arc, {
      color: isCompletedLeg ? '#0B2240' : '#F97316',
      weight: isCompletedLeg ? 3.5 : 3,
      opacity: isCompletedLeg ? 0.9 : 0.85,
      dashArray: isCompletedLeg ? null : '8, 8'
    }).addTo(map);
  }

  // Place origin, milestone, and destination markers
  points.forEach((pt, idx) => {
    const latlng = [pt.lat, pt.lng];
    bounds.push(latlng);
    const isOrigin = pt.type === 'origin';
    const isDest = pt.type === 'destination';
    const bg = isOrigin ? '#0B2240' : isDest ? '#F97316' : '#184273';
    const badgeLabel = isOrigin ? 'O' : isDest ? 'D' : String(idx);

    const markerIcon = L.divIcon({
      className: 'gfl-map-pin',
      html: `<div style="width:30px;height:30px;border-radius:50%;background:${bg};color:#fff;border:3px solid #fff;box-shadow:0 6px 18px rgba(7,24,46,0.35);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;font-family:'Plus Jakarta Sans',sans-serif;">${badgeLabel}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    const roleTitle = isOrigin
      ? 'Verified Origin'
      : isDest
      ? pt.verified
        ? 'Verified Delivery Destination'
        : 'Destination Hub (Planned)'
      : 'Recorded Facility Milestone';

    L.marker(latlng, { icon: markerIcon })
      .addTo(map)
      .bindPopup(
        `<div style="min-width:180px;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#F97316;font-weight:700;margin-bottom:3px;">${esc(roleTitle)}</div>
          <div style="font-weight:700;color:#07182E;margin-bottom:2px;">${esc(pt.label)}</div>
          <div style="color:#475569;font-size:12px;">${esc(pt.facility || '')}</div>
          ${pt.stageLabel ? `<div style="margin-top:5px;font-size:11px;font-weight:600;color:#0B2240;">${esc(pt.stageLabel)}</div>` : ''}
        </div>`
      );
  });

  if (bounds.length >= 2) {
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 6 });
  } else {
    map.setView(bounds[0], 5);
  }

  // Ensure crisp rendering after layout transitions
  setTimeout(() => map.invalidateSize(), 180);

  return () => {
    map.remove();
  };
}
