import { SERVICES, IMAGES } from '../data.js';
import { icon, esc, imgTag } from '../components/ui.js';

export function renderServicesIndexPage() {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.hub, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>Our Services</span></nav>
        <h1>Global Logistics Services</h1>
        <p>From next-flight-out air freight to full-container ocean sailings and automated warehousing, Global Freight Logistics delivers coordinated end-to-end cargo movement.</p>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container">
        <div class="grid-3">
          ${SERVICES.map(
            (s) => `
            <article class="service-card reveal">
              <div class="service-card-media">
                ${imgTag(s.image, s.title)}
                <span class="service-card-tag">${esc(s.shortTag)}</span>
              </div>
              <div class="service-card-body">
                <h3>${esc(s.title)}</h3>
                <p>${esc(s.summary)}</p>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding-top:0.85rem;border-top:1px solid var(--silver-100);">
                  <span style="font-size:0.76rem;color:var(--silver-500);font-weight:600;">${esc(s.transitWindow)}</span>
                  <a href="/services/${esc(s.slug)}" data-link class="service-card-link">Details ${icon('arrowRight', 16)}</a>
                </div>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

export function renderServiceDetailPage(slug) {
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return renderServicesIndexPage();

  const others = SERVICES.filter((s) => s.slug !== slug).slice(0, 3);

  return `
    <section class="page-hero">
      ${imgTag(service.image, service.title, 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb">
          <a href="/" data-link>Home</a> <span>/</span>
          <a href="/services" data-link>Our Services</a> <span>/</span>
          <span>${esc(service.title)}</span>
        </nav>
        <div class="eyebrow eyebrow-dark" style="margin-bottom:0.85rem;">${esc(service.shortTag)}</div>
        <h1>${esc(service.title)}</h1>
        <p>${esc(service.summary)}</p>
      </div>
    </section>

    <section class="section section-white">
      <div class="container">
        <div class="grid-2" style="gap:clamp(2rem,4vw,3.5rem);align-items:start;">
          <div>
            <div style="border-radius:var(--radius-xl);overflow:hidden;box-shadow:var(--shadow-lg);margin-bottom:1.75rem;aspect-ratio:16/10;background:var(--navy-900);">
              ${imgTag(service.image, service.title)}
            </div>
            <h2 style="margin-bottom:0.85rem;">Operational Overview</h2>
            <p style="font-size:1.02rem;line-height:1.75;margin-bottom:1.5rem;">${esc(service.description)}</p>

            <h3 style="margin-bottom:0.9rem;">Key Capabilities</h3>
            <div style="display:flex;flex-direction:column;gap:0.75rem;">
              ${service.capabilities
                .map(
                  (c) => `
                <div style="display:flex;align-items:flex-start;gap:12px;padding:0.85rem 1rem;border-radius:12px;background:var(--silver-50);border:1px solid var(--silver-200);">
                  <span style="color:var(--orange-500);margin-top:2px;flex-shrink:0;">${icon('checkCircle', 18)}</span>
                  <span style="font-size:0.94rem;color:var(--navy-900);font-weight:500;">${esc(c)}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:1.5rem;position:sticky;top:100px;">
            <div class="card" style="background:linear-gradient(155deg,var(--navy-900),var(--navy-800));color:#fff;border:none;">
              <div style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--orange-400);font-weight:700;margin-bottom:0.5rem;">Typical Transit Window</div>
              <div style="font-family:var(--font-display);font-size:1.65rem;font-weight:800;margin-bottom:1rem;">${esc(service.transitWindow)}</div>
              <p style="color:var(--silver-300);font-size:0.92rem;margin-bottom:1.4rem;">
                Request a tailored freight quote including pickup, customs handling, insurance options, and verified door-to-door tracking.
              </p>
              <div style="display:flex;flex-direction:column;gap:0.65rem;">
                <a href="/contact?service=${encodeURIComponent(service.title)}" data-link class="btn btn-primary" style="width:100%;">Request Freight Quote</a>
                <a href="/track" data-link class="btn btn-glass" style="width:100%;">${icon('search', 16)} Track Existing Shipment</a>
              </div>
            </div>

            <div class="card">
              <h3 style="font-size:1.05rem;margin-bottom:0.85rem;">Ideal For</h3>
              <ul style="list-style:none;display:flex;flex-direction:column;gap:0.55rem;">
                ${service.idealFor
                  .map(
                    (i) =>
                      `<li style="display:flex;align-items:center;gap:9px;font-size:0.92rem;color:var(--silver-700);">${icon('arrowRight', 15, '')} ${esc(i)}</li>`
                  )
                  .join('')}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container">
        <h2 style="margin-bottom:1.5rem;">Explore Related Services</h2>
        <div class="grid-3">
          ${others
            .map(
              (o) => `
            <article class="service-card">
              <div class="service-card-media">
                ${imgTag(o.image, o.title)}
                <span class="service-card-tag">${esc(o.shortTag)}</span>
              </div>
              <div class="service-card-body">
                <h3>${esc(o.title)}</h3>
                <p>${esc(o.summary)}</p>
                <a href="/services/${esc(o.slug)}" data-link class="service-card-link">Explore ${icon('arrowRight', 16)}</a>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}
