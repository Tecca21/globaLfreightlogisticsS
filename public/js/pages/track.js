import { api } from '../api.js';
import { COMPANY, IMAGES, TRACKING_STAGES } from '../data.js';
import { icon, esc, imgTag, formatDateOnly, formatDateTime, toast } from '../components/ui.js';
import { mountTrackingMap } from '../components/trackingMap.js';

const STAGE_ICON_MAP = TRACKING_STAGES.reduce((acc, s) => {
  acc[s.code] = s.icon;
  return acc;
}, {});

function renderStatusBadge(stageCode, label) {
  if (stageCode === 'DELIVERED') {
    return `<span class="badge badge-success">${icon('checkCircle', 13)} ${esc(label)}</span>`;
  }
  if (stageCode === 'CUSTOMS_CLEARANCE') {
    return `<span class="badge badge-warning">${icon('shield', 13)} ${esc(label)}</span>`;
  }
  return `<span class="badge badge-orange">${icon('navigation', 13)} ${esc(label)}</span>`;
}

function renderTrackingResult(shipment) {
  const isDelivered = shipment.currentStageCode === 'DELIVERED';
  const waUrl = `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(
    `Hello Global Freight Logistics, I have a question regarding tracking number ${shipment.trackingNumber}.`
  )}`;

  return `
    <div class="page-enter" id="tracking-dashboard">
      <!-- Primary Banner -->
      <div class="tracking-banner">
        <div class="tracking-banner-top">
          <div>
            <div style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--silver-400);margin-bottom:6px;font-weight:700;">
              Verified Tracking Number
            </div>
            <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
              <div class="tracking-number-display">${esc(shipment.trackingNumber)}</div>
              <button type="button" class="btn btn-glass btn-sm no-print" id="copy-tracking-btn" data-copy="${esc(shipment.trackingNumber)}">
                ${icon('copy', 14)} Copy
              </button>
              <button type="button" class="btn btn-glass btn-sm no-print" id="print-tracking-btn">
                ${icon('printer', 14)} Print
              </button>
            </div>
            <div style="margin-top:0.85rem;display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
              ${renderStatusBadge(shipment.currentStageCode, shipment.currentStatus)}
              <span style="font-size:0.84rem;color:var(--silver-300);">
                Last Updated: <strong style="color:#fff;">${esc(formatDateTime(shipment.lastUpdatedAt))}</strong>
              </span>
            </div>
          </div>

          <div style="text-align:right;min-width:190px;">
            <div class="tracking-meta-label">${isDelivered ? 'Delivery Completed' : 'Estimated Delivery Date'}</div>
            <div style="font-family:var(--font-display);font-size:1.45rem;font-weight:800;color:var(--orange-400);">
              ${esc(formatDateOnly(shipment.details.estimatedDeliveryDate))}
            </div>
            <div style="font-size:0.82rem;color:var(--silver-300);margin-top:2px;">
              ${esc(shipment.details.shippingMethod)}
            </div>
          </div>
        </div>

        <div class="tracking-route-summary">
          <div>
            <div class="tracking-meta-label">Origin</div>
            <div class="tracking-meta-value">${esc(shipment.origin.city)}, ${esc(shipment.origin.country)}</div>
          </div>
          <div>
            <div class="tracking-meta-label">Destination</div>
            <div class="tracking-meta-value">${esc(shipment.destination.city)}, ${esc(shipment.destination.country)}</div>
          </div>
          <div>
            <div class="tracking-meta-label">Current Recorded Location</div>
            <div class="tracking-meta-value">${esc(shipment.currentLocation)}</div>
          </div>
          <div>
            <div class="tracking-meta-label">Customs Status</div>
            <div class="tracking-meta-value">${esc(shipment.details.customsStatus)}</div>
          </div>
        </div>

        <div class="progress-track-wrap">
          <div class="progress-track-head">
            <span>Journey Progress — Stage ${shipment.currentStep} of ${shipment.totalSteps}</span>
            <strong style="color:#fff;">${shipment.progressPercent}%</strong>
          </div>
          <div class="progress-track">
            <div class="progress-track-fill" style="width:${shipment.progressPercent}%;"></div>
          </div>
        </div>
      </div>

      <!-- Interactive Verified Route Map + Latest Update -->
      <div class="grid-2" style="grid-template-columns:minmax(0,1.45fr) minmax(0,0.85fr);gap:1.5rem;margin-bottom:1.75rem;">
        <div class="map-card">
          <div class="map-card-head">
            <div>
              <h3 style="margin:0;font-size:1.12rem;">Verified Shipment Route Map</h3>
              <p style="font-size:0.82rem;margin:2px 0 0;">Origin, destination &amp; recorded facility milestones</p>
            </div>
            <span class="badge badge-navy">${icon('shield', 12)} Verified Milestones</span>
          </div>
          <div class="tracking-map-viewport" id="tracking-map-canvas"></div>
          <div class="map-disclaimer">
            ${icon('info', 16)}
            <span>${esc(shipment.route.disclaimer)}</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:1.25rem;">
          <!-- Latest Status Note -->
          <div class="card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:0.85rem;">
              <div class="highlight-icon" style="width:40px;height:40px;">${icon(STAGE_ICON_MAP[shipment.currentStageCode] || 'package', 19)}</div>
              <div>
                <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--orange-600);font-weight:700;">Latest Tracking Update</div>
                <h4 style="margin:0;">${esc(shipment.currentStatus)}</h4>
              </div>
            </div>
            <p style="font-size:0.93rem;color:var(--silver-700);margin-bottom:0.85rem;">
              ${esc(shipment.latestUpdateNote || 'No additional remarks recorded for the current milestone.')}
            </p>
            <div style="font-size:0.8rem;color:var(--silver-500);display:flex;align-items:center;gap:6px;">
              ${icon('mapPin', 14)} ${esc(shipment.currentLocation)}
            </div>
          </div>

          <!-- Shipment Details -->
          <div class="card">
            <h3 style="font-size:1.08rem;margin-bottom:1rem;">Shipment Specifications</h3>
            <dl class="detail-list">
              <div class="detail-item">
                <dt>Shipping Method</dt>
                <dd>${esc(shipment.details.shippingMethod)}</dd>
              </div>
              <div class="detail-item">
                <dt>Service Level</dt>
                <dd>${esc(shipment.details.serviceLevel || 'Standard International')}</dd>
              </div>
              <div class="detail-item">
                <dt>Package Description</dt>
                <dd>${esc(shipment.details.packageDescription)}</dd>
              </div>
              <div class="detail-item">
                <dt>Weight / Pieces</dt>
                <dd>${esc(shipment.details.weightKg)} kg · ${esc(shipment.details.packageCount)} pc(s)</dd>
              </div>
              <div class="detail-item">
                <dt>Booking Date</dt>
                <dd>${esc(formatDateOnly(shipment.details.bookingDate))}</dd>
              </div>
              <div class="detail-item">
                <dt>Dimensions</dt>
                <dd>${esc(shipment.details.dimensions || 'Standard')}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <!-- Sender & Privacy-Protected Recipient -->
      <div class="grid-2" style="margin-bottom:1.75rem;">
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.9rem;">
            <h3 style="font-size:1.08rem;margin:0;">Sender Information</h3>
            <span class="badge badge-silver">Origin</span>
          </div>
          <dl class="detail-list">
            <div class="detail-item"><dt>Sender / Shipper</dt><dd>${esc(shipment.sender.name)}</dd></div>
            <div class="detail-item"><dt>Origin Location</dt><dd>${esc(shipment.origin.city)}, ${esc(shipment.origin.country)}</dd></div>
            <div class="detail-item" style="grid-column:1 / -1;"><dt>Origin Facility</dt><dd>${esc(shipment.origin.facility)}</dd></div>
          </dl>
        </div>

        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.9rem;gap:0.5rem;flex-wrap:wrap;">
            <h3 style="font-size:1.08rem;margin:0;">Recipient Information</h3>
            <span class="badge badge-navy">${icon('lock', 12)} Privacy Protected</span>
          </div>
          <dl class="detail-list">
            <div class="detail-item"><dt>Recipient Name</dt><dd>${esc(shipment.recipient.name)}</dd></div>
            <div class="detail-item"><dt>Destination</dt><dd>${esc(shipment.destination.city)}, ${esc(shipment.destination.country)}</dd></div>
            <div class="detail-item"><dt>Phone</dt><dd class="mono">${esc(shipment.recipient.phone)}</dd></div>
            <div class="detail-item"><dt>Email</dt><dd class="mono">${esc(shipment.recipient.email)}</dd></div>
            <div class="detail-item" style="grid-column:1 / -1;"><dt>Delivery Address</dt><dd style="font-weight:500;color:var(--silver-600);">${esc(shipment.recipient.address)}</dd></div>
          </dl>
        </div>
      </div>

      <!-- Complete 12-Stage Visual Shipment Journey Timeline -->
      <div class="card" style="margin-bottom:1.75rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
          <div>
            <h3 style="margin:0;font-size:1.25rem;">Complete Shipment Journey (12 Stages)</h3>
            <p style="font-size:0.86rem;margin:3px 0 0;">Authoritative milestones updated exclusively by authorized Global Freight Logistics administrators.</p>
          </div>
          <span class="badge badge-orange">Stage ${shipment.currentStep} / ${shipment.totalSteps}</span>
        </div>

        <div class="timeline">
          ${shipment.timeline
            .map((step) => {
              const statusLabel =
                step.status === 'completed'
                  ? '<span class="badge badge-success">Completed</span>'
                  : step.status === 'active'
                  ? '<span class="badge badge-orange">Active</span>'
                  : '<span class="badge badge-silver">Pending</span>';

              return `
                <div class="timeline-item ${step.status}">
                  <div class="timeline-rail">
                    <div class="timeline-node">
                      ${icon(step.status === 'completed' ? 'check' : STAGE_ICON_MAP[step.code] || 'package', 18)}
                    </div>
                  </div>
                  <div class="timeline-content">
                    <div class="timeline-head">
                      <span class="timeline-step-label">${step.step}. ${esc(step.label)}</span>
                      ${statusLabel}
                    </div>
                    <p style="font-size:0.88rem;color:var(--silver-600);margin:0;">${esc(step.description)}</p>
                    ${
                      step.recorded
                        ? `<div class="timeline-meta">
                            <span>${icon('clock', 13)} ${esc(formatDateTime(step.eventTimestamp))}</span>
                            <span>${icon('mapPin', 13)} ${esc(step.facility)} — ${esc(step.city)}, ${esc(step.country)}</span>
                          </div>`
                        : `<div class="timeline-meta"><span style="color:var(--silver-400);">Awaiting facility scan confirmation</span></div>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Full Chronological Event History Table -->
      <div class="card" style="margin-bottom:1.75rem;">
        <h3 style="font-size:1.15rem;margin-bottom:1rem;">Recorded Event History</h3>
        ${
          shipment.history.length
            ? `<div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Date &amp; Time</th>
                      <th>Milestone Stage</th>
                      <th>Facility &amp; Location</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${shipment.history
                      .map(
                        (ev) => `
                      <tr>
                        <td class="mono" style="white-space:nowrap;font-size:0.82rem;">${esc(formatDateTime(ev.timestamp))}</td>
                        <td><strong style="color:var(--navy-900);">${esc(ev.stageLabel)}</strong></td>
                        <td>${esc(ev.facility)}<br/><span style="font-size:0.8rem;color:var(--silver-500);">${esc(ev.city)}, ${esc(ev.country)}</span></td>
                        <td>${esc(ev.description)}</td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<p style="font-size:0.9rem;">No event logs recorded yet.</p>`
        }
      </div>

      <!-- Shipment Support Strip -->
      <div class="card no-print" style="background:var(--navy-900);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;">
        <div>
          <h3 style="color:#fff;margin-bottom:0.3rem;">Questions about shipment ${esc(shipment.trackingNumber)}?</h3>
          <p style="color:var(--silver-300);font-size:0.9rem;">Our support specialists can assist with customs paperwork, delivery instructions, or schedule inquiries.</p>
        </div>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <a href="/support?tracking=${encodeURIComponent(shipment.trackingNumber)}" data-link class="btn btn-primary">${icon('mail', 16)} Open Enquiry</a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">${icon('whatsapp', 16)} WhatsApp</a>
        </div>
      </div>
    </div>
  `;
}

export function renderTrackPage(initialNumber = '') {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.hub, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a> <span>/</span> <span>Track Shipment</span>
        </nav>
        <h1>Track Your Shipment</h1>
        <p>Retrieve verified, database-backed shipping milestones, route maps, and complete 12-stage journey history using your unique Global Freight Logistics tracking number.</p>
      </div>
    </section>

    <section class="section section-silver" style="padding-top:2.25rem;">
      <div class="container">
        <div class="tracking-hero-search no-print">
          <form id="track-page-form" novalidate>
            <input
              type="text"
              id="track-page-input"
              value="${esc(initialNumber)}"
              placeholder="Enter tracking number (e.g., GFL-YYMMDD-XXXXXX)"
              autocomplete="off"
              spellcheck="false"
              aria-label="Enter tracking number"
            />
            <button type="submit" class="btn btn-primary btn-lg" id="track-page-submit">
              ${icon('search', 18)} Track Shipment
            </button>
          </form>
        </div>

        <div id="track-result-root" style="margin-top:2rem;">
          ${
            initialNumber
              ? `<div style="text-align:center;padding:3rem 1rem;">
                  <div class="spinner spinner-dark" style="margin:0 auto 1rem;width:30px;height:30px;"></div>
                  <p style="font-weight:600;color:var(--navy-900);">Searching secure shipment database…</p>
                </div>`
              : `<div class="card" style="max-width:780px;margin:0 auto;text-align:center;padding:2.5rem 1.75rem;">
                  <div class="feature-icon" style="margin:0 auto 1rem;">${icon('package', 24)}</div>
                  <h3 style="margin-bottom:0.5rem;">Real Database Lookup — Zero Fabricated Records</h3>
                  <p style="max-width:560px;margin:0 auto 1.25rem;">
                    Enter the tracking number provided in your booking confirmation email to view verified status updates, customs milestones, and route progress.
                  </p>
                  <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;">
                    <a href="/support" data-link class="btn btn-outline btn-sm">${icon('headphones', 15)} Can’t find your number?</a>
                    <a href="/admin" data-link class="btn btn-navy btn-sm">${icon('lock', 15)} Staff: Create / Update Shipment</a>
                  </div>
                </div>`
          }
        </div>
      </div>
    </section>
  `;
}

export function mountTrackPage(initialNumber = '', navigate) {
  let destroyMap = null;
  const form = document.getElementById('track-page-form');
  const input = document.getElementById('track-page-input');
  const submitBtn = document.getElementById('track-page-submit');
  const resultRoot = document.getElementById('track-result-root');

  async function performLookup(rawNumber, updateUrl = true) {
    const code = String(rawNumber || '').trim().toUpperCase();
    if (!code) {
      input?.focus();
      return;
    }

    if (destroyMap) {
      destroyMap();
      destroyMap = null;
    }

    if (updateUrl) {
      const targetUrl = `/track?number=${encodeURIComponent(code)}`;
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.replaceState({}, '', targetUrl);
      }
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner"></span> Searching…`;
    }
    if (resultRoot) {
      resultRoot.innerHTML = `
        <div style="text-align:center;padding:3rem 1rem;">
          <div class="spinner spinner-dark" style="margin:0 auto 1rem;width:32px;height:32px;"></div>
          <p style="font-weight:600;color:var(--navy-900);">Checking tracking number <span class="mono">${esc(code)}</span>…</p>
        </div>
      `;
    }

    try {
      const data = await api.trackShipment(code);
      if (data.found && data.shipment) {
        resultRoot.innerHTML = renderTrackingResult(data.shipment);

        const mapEl = document.getElementById('tracking-map-canvas');
        const mountMapWhenReady = () => {
          if (!mapEl || !document.body.contains(mapEl)) return;
          destroyMap = mountTrackingMap(mapEl, data.shipment.route);
        };
        if (window.L) {
          mountMapWhenReady();
        } else {
          setTimeout(mountMapWhenReady, 400);
        }

        document.getElementById('copy-tracking-btn')?.addEventListener('click', (e) => {
          const val = e.currentTarget.dataset.copy;
          navigator.clipboard?.writeText(val).then(
            () => toast(`Tracking number ${val} copied`, 'success'),
            () => toast('Unable to copy automatically', 'error')
          );
        });
        document.getElementById('print-tracking-btn')?.addEventListener('click', () => window.print());
      }
    } catch (err) {
      const msg =
        err.payload?.message ||
        'We couldn’t find a shipment associated with this tracking number. Please verify your tracking number and try again.';

      resultRoot.innerHTML = `
        <div class="tracking-not-found page-enter" role="alert">
          <div class="tracking-not-found-icon">${icon('alert', 24)}</div>
          <div>
            <h3 style="margin-bottom:0.4rem;">Shipment Not Found</h3>
            <p style="margin-bottom:1rem;color:var(--silver-700);">${esc(msg)}</p>
            <div style="font-size:0.84rem;color:var(--silver-500);margin-bottom:1.15rem;">
              Searched reference: <strong class="mono" style="color:var(--navy-900);">${esc(code)}</strong>
            </div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="retry-focus-btn">Try Another Number</button>
              <a href="/support?tracking=${encodeURIComponent(code)}" data-link class="btn btn-primary btn-sm">${icon('headphones', 15)} Contact Support</a>
            </div>
          </div>
        </div>
      `;
      document.getElementById('retry-focus-btn')?.addEventListener('click', () => {
        input?.focus();
        input?.select();
      });
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `${icon('search', 18)} Track Shipment`;
      }
    }
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    performLookup(input?.value || '', true);
  });

  if (initialNumber) {
    performLookup(initialNumber, false);
  }

  return () => {
    if (destroyMap) destroyMap();
  };
}
