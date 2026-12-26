import { COMPANY, IMAGES, SERVICES, DESTINATIONS } from '../data.js';
import { icon, esc, imgTag } from '../components/ui.js';
import { mountThreeShowcase } from '../components/threeScene.js';

export function renderHomePage() {
  return `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-bg-media">
        ${imgTag(IMAGES.hero, 'Global Freight Logistics cargo freighter aircraft at twilight')}
      </div>
      <div class="hero-grid-overlay"></div>

      <div class="container hero-inner">
        <div class="page-enter">
          <div class="eyebrow eyebrow-dark">
            <span class="eyebrow-dot"></span>
            Global Air · Sea · Road · Express
          </div>
          <h1 class="hero-title">
            Delivering Beyond <span class="accent">Boundaries.</span>
          </h1>
          <p class="hero-lead">
            Enterprise international shipping and freight forwarding built for businesses that demand security, schedule integrity, and verified 12-stage shipment visibility across every trade corridor.
          </p>

          <!-- Prominent Shipment Tracking Search Box -->
          <div class="hero-track-card">
            <form id="hero-track-form" class="hero-track-form" novalidate>
              <div class="hero-track-input-wrap">
                ${icon('search', 19)}
                <input
                  type="text"
                  id="hero-track-input"
                  class="hero-track-input"
                  placeholder="Enter tracking number (e.g., GFL-YYMMDD-XXXXXX)"
                  autocomplete="off"
                  spellcheck="false"
                  aria-label="Shipment tracking number"
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary btn-lg">
                ${icon('navigation', 17)}
                Track Shipment
              </button>
            </form>
            <div class="hero-track-hint">
              <span>${icon('shield', 14)} <strong>Verified database records only</strong> — recipient details stay privacy-protected.</span>
              <a href="/contact" data-link style="color:var(--orange-300);font-weight:600;">Request a Quote →</a>
            </div>
          </div>

          <div class="hero-metrics">
            <div class="hero-metric">
              <strong>Global</strong>
              <span>Air, Sea &amp; Road Shipping</span>
            </div>
            <div class="hero-metric">
              <strong>12-Stage</strong>
              <span>Verified Milestone Tracking</span>
            </div>
            <div class="hero-metric">
              <strong>${SERVICES.length}</strong>
              <span>Freight &amp; Logistics Services</span>
            </div>
          </div>
        </div>

        <!-- Interactive 3D Cargo Aircraft / Vessel / Truck Showcase -->
        <div class="scene-stage page-enter" aria-label="Interactive 3D fleet preview">
          <div class="scene-overlay-badge">
            <span class="scene-overlay-dot"></span>
            Interactive 3D Fleet
          </div>
          <div class="scene-canvas-wrap" id="hero-three-container"></div>
          <div class="scene-toolbar">
            <div class="scene-mode-tabs" role="tablist" aria-label="Select 3D transport mode">
              <button type="button" class="scene-tab active" data-3d-mode="aircraft" role="tab" aria-selected="true">Cargo Aircraft</button>
              <button type="button" class="scene-tab" data-3d-mode="vessel" role="tab" aria-selected="false">Container Vessel</button>
              <button type="button" class="scene-tab" data-3d-mode="truck" role="tab" aria-selected="false">Freight Truck</button>
            </div>
            <span class="scene-caption">${icon('globe', 13)} Drag to rotate</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Highlight Strip -->
    <section class="highlight-strip">
      <div class="container">
        <div class="highlight-strip-inner reveal">
          <div class="highlight-item">
            <div class="highlight-icon">${icon('shield', 22)}</div>
            <div>
              <h4>Customs Documentation Support</h4>
              <p>Help preparing the paperwork for import and export clearance.</p>
            </div>
          </div>
          <div class="highlight-item">
            <div class="highlight-icon">${icon('globe', 22)}</div>
            <div>
              <h4>Multi-Modal Network</h4>
              <p>Unified air freight, ocean containers, overland trucking, and warehousing.</p>
            </div>
          </div>
          <div class="highlight-item">
            <div class="highlight-icon">${icon('lock', 22)}</div>
            <div>
              <h4>Privacy-First Tracking</h4>
              <p>Verified milestones with automatic masking of recipient contact details.</p>
            </div>
          </div>
          <div class="highlight-item">
            <div class="highlight-icon">${icon('headphones', 22)}</div>
            <div>
              <h4>Customer Support Desk</h4>
              <p>Dedicated coordinators reachable by phone, email, and WhatsApp.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Services Section -->
    <section class="section section-silver">
      <div class="container">
        <div class="section-header center reveal">
          <div class="eyebrow">Our Services</div>
          <h2>Integrated Freight &amp; Supply Chain Solutions</h2>
          <p>Purpose-built logistics divisions connecting manufacturers, retailers, and global importers with speed, accountability, and transparent documentation.</p>
        </div>

        <div class="grid-3">
          ${SERVICES.map(
            (service, idx) => `
            <article class="service-card reveal" style="transition-delay:${idx * 50}ms;">
              <div class="service-card-media">
                ${imgTag(service.image, service.title)}
                <span class="service-card-tag">${esc(service.shortTag)}</span>
              </div>
              <div class="service-card-body">
                <h3>${esc(service.title)}</h3>
                <p>${esc(service.summary)}</p>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding-top:0.85rem;border-top:1px solid var(--silver-100);">
                  <span style="font-size:0.76rem;color:var(--silver-500);font-weight:600;">${esc(service.transitWindow)}</span>
                  <a href="/services/${esc(service.slug)}" data-link class="service-card-link">
                    Explore ${icon('arrowRight', 16)}
                  </a>
                </div>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Why Choose Us Section -->
    <section class="section section-white">
      <div class="container">
        <div class="grid-2" style="align-items:center;gap:clamp(2rem,4vw,4rem);">
          <div class="reveal">
            <div class="eyebrow">Why Choose Global Freight Logistics</div>
            <h2 style="margin-bottom:1rem;">Engineered for Precision, Security &amp; Operational Integrity</h2>
            <p style="margin-bottom:2rem;">
              Every consignment moving through our network is governed by documented custody handoffs, verified facility scans, and proactive exception management. We pair physical freight expertise with a clean digital platform your teams can trust.
            </p>
            <div class="grid-2" style="gap:1.1rem;">
              <div class="card" style="padding:1.3rem;">
                <div class="feature-icon" style="width:44px;height:44px;margin-bottom:0.8rem;">${icon('checkCircle', 20)}</div>
                <h4 style="margin-bottom:0.35rem;">Verified Tracking Only</h4>
                <p style="font-size:0.86rem;">Zero simulated GPS dots. Every displayed event corresponds to a recorded facility update.</p>
              </div>
              <div class="card" style="padding:1.3rem;">
                <div class="feature-icon" style="width:44px;height:44px;margin-bottom:0.8rem;">${icon('fileCheck', 20)}</div>
                <h4 style="margin-bottom:0.35rem;">Trade Compliance Ready</h4>
                <p style="font-size:0.86rem;">Commercial invoices, packing lists, airway bills, and bills of lading securely indexed per shipment.</p>
              </div>
              <div class="card" style="padding:1.3rem;">
                <div class="feature-icon" style="width:44px;height:44px;margin-bottom:0.8rem;">${icon('award', 20)}</div>
                <h4 style="margin-bottom:0.35rem;">Flexible Capacity</h4>
                <p style="font-size:0.86rem;">Dedicated allocations across air charter, FCL/LCL ocean sailings, and regional trucking lanes.</p>
              </div>
              <div class="card" style="padding:1.3rem;">
                <div class="feature-icon" style="width:44px;height:44px;margin-bottom:0.8rem;">${icon('clock', 20)}</div>
                <h4 style="margin-bottom:0.35rem;">Proactive Exception Care</h4>
                <p style="font-size:0.86rem;">Early customs and weather routing alerts managed directly by experienced operations specialists.</p>
              </div>
            </div>
          </div>

          <div class="reveal" style="position:relative;">
            <div style="border-radius:var(--radius-xl);overflow:hidden;box-shadow:var(--shadow-xl);aspect-ratio:4/3;background:var(--navy-900);">
              ${imgTag(IMAGES.hub, 'Intermodal international port and logistics distribution center')}
            </div>
            <div class="card" style="position:relative;margin:-3.2rem 1.25rem 0 auto;max-width:340px;background:rgba(7,24,46,0.92);border-color:rgba(255,255,255,0.16);color:#fff;backdrop-filter:blur(16px);">
              <div style="display:flex;align-items:center;gap:12px;">
                <div style="width:42px;height:42px;border-radius:11px;background:var(--orange-500);display:flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0;">
                  ${icon('shield', 20)}
                </div>
                <div>
                  <div style="font-family:var(--font-display);font-weight:700;font-size:1rem;">Chain-of-Custody Control</div>
                  <div style="font-size:0.8rem;color:var(--silver-300);">12 structured milestones from booking to final handover</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Global Shipping Destinations -->
    <section class="section section-dark">
      <div class="container">
        <div class="section-header center reveal">
          <div class="eyebrow eyebrow-dark">Global Network</div>
          <h2>Connecting Major Trade Hubs Across Six Continents</h2>
          <p>Strategic gateway coverage across primary air cargo airports, deep-water container ports, and inland terminals.</p>
        </div>

        <div class="grid-3">
          ${DESTINATIONS.map(
            (d) => `
            <div class="dest-card reveal">
              <div class="dest-card-head">
                <h3 style="font-size:1.15rem;">${esc(d.region)}</h3>
                <span class="dest-code">${esc(d.code)}</span>
              </div>
              <p class="dest-cities">${esc(d.hubs)}</p>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Customer Support Banner -->
    <section class="section section-white">
      <div class="container">
        <div class="reveal" style="background:linear-gradient(135deg,var(--navy-900) 0%,var(--navy-800) 65%,#1D4ED8 180%);border-radius:var(--radius-xl);padding:clamp(2rem,4.5vw,3.75rem);color:#fff;display:grid;grid-template-columns:minmax(0,1.4fr) auto;gap:2rem;align-items:center;box-shadow:var(--shadow-lg);">
          <div>
            <div class="eyebrow eyebrow-dark" style="margin-bottom:0.9rem;">Dedicated Support</div>
            <h2 style="color:#fff;margin-bottom:0.75rem;">Need Freight Pricing or Shipment Assistance?</h2>
            <p style="color:var(--silver-300);max-width:600px;">
              Speak directly with our operations specialists for route planning, customs documentation guidance, urgent air cargo quotes, or assistance with an active tracking number.
            </p>
          </div>
          <div style="display:flex;gap:0.85rem;flex-wrap:wrap;">
            <a href="/support" data-link class="btn btn-primary btn-lg">${icon('headphones', 18)} Customer Support</a>
            <a href="https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent('Hello Global Freight Logistics, I would like assistance with a shipment.')}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-lg">
              ${icon('whatsapp', 18)} WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountHomePage(navigate) {
  let showcase = null;
  const container = document.getElementById('hero-three-container');

  // Wait briefly if Three.js script is still finishing deferred load
  const init3D = () => {
    if (!container || !document.body.contains(container)) return;
    showcase = mountThreeShowcase(container, 'aircraft');
  };

  let loadHandler = null;
  let initTimer = null;

  if (window.THREE) {
    init3D();
  } else {
    initTimer = setTimeout(init3D, 350);
    loadHandler = () => {
      clearTimeout(initTimer);
      if (showcase && typeof showcase.destroy === 'function') showcase.destroy();
      init3D();
    };
    window.addEventListener('load', loadHandler, { once: true });
  }

  document.querySelectorAll('[data-3d-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-3d-mode]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      showcase?.setMode(btn.dataset['3dMode']);
    });
  });

  const form = document.getElementById('hero-track-form');
  const input = document.getElementById('hero-track-input');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = (input?.value || '').trim().toUpperCase();
    if (!code) {
      input?.focus();
      return;
    }
    navigate(`/track?number=${encodeURIComponent(code)}`);
  });

  return () => {
    if (initTimer) clearTimeout(initTimer);
    if (loadHandler) window.removeEventListener('load', loadHandler);
    if (showcase && typeof showcase.destroy === 'function') {
      showcase.destroy();
    }
  };
}
