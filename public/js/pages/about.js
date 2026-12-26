import { IMAGES } from '../data.js';
import { icon, imgTag } from '../components/ui.js';

export function renderAboutPage() {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.sea, 'Global Freight Logistics container ship', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>About Us</span></nav>
        <h1>About Global Freight Logistics</h1>
        <p>Delivering Beyond Boundaries — uniting modern cargo capacity, customs documentation support, and verified digital tracking into one dependable global logistics partner.</p>
      </div>
    </section>

    <section class="section section-white">
      <div class="container">
        <div class="grid-2" style="gap:clamp(2rem,4vw,3.5rem);align-items:center;">
          <div class="reveal">
            <div class="eyebrow">Who We Are</div>
            <h2 style="margin-bottom:1rem;">Built for Reliable Cross-Border Commerce</h2>
            <p style="margin-bottom:1rem;font-size:1rem;line-height:1.75;">
              Global Freight Logistics is an international shipping and freight forwarding company supporting commercial enterprises, manufacturers, e-commerce merchants, and individual shippers across North America, Europe, Asia-Pacific, the Middle East, Africa, and Latin America.
            </p>
            <p style="margin-bottom:1.5rem;font-size:1rem;line-height:1.75;">
              Our philosophy is straightforward: move freight safely, communicate accurately, and never fabricate shipment data. Every booking recorded inside our operations platform carries a unique tracking reference, structured documentation, and verified custody scans from pickup through final delivery.
            </p>
            <div style="display:flex;gap:0.85rem;flex-wrap:wrap;">
              <a href="/services" data-link class="btn btn-primary">Explore Our Services</a>
              <a href="/contact" data-link class="btn btn-outline">Speak With Our Team</a>
            </div>
          </div>

          <div class="reveal" style="border-radius:var(--radius-xl);overflow:hidden;box-shadow:var(--shadow-xl);aspect-ratio:4/3;background:var(--navy-900);">
            ${imgTag(IMAGES.warehousing, 'Automated logistics warehouse interior')}
          </div>
        </div>
      </div>
    </section>

    <section class="section section-dark">
      <div class="container">
        <div class="section-header center reveal">
          <div class="eyebrow eyebrow-dark">Our Core Pillars</div>
          <h2>What Drives Every Shipment We Move</h2>
        </div>
        <div class="grid-4">
          <div class="card-glass-dark reveal">
            <div class="feature-icon">${icon('shield', 22)}</div>
            <h3 style="font-size:1.1rem;margin-bottom:0.5rem;">Integrity First</h3>
            <p style="font-size:0.88rem;">We display only verified database milestones — never simulated GPS positions or invented transit scans.</p>
          </div>
          <div class="card-glass-dark reveal">
            <div class="feature-icon">${icon('globe', 22)}</div>
            <h3 style="font-size:1.1rem;margin-bottom:0.5rem;">Global Reach</h3>
            <p style="font-size:0.88rem;">Coordinated air, sea, and road lanes connecting major international trade hubs.</p>
          </div>
          <div class="card-glass-dark reveal">
            <div class="feature-icon">${icon('lock', 22)}</div>
            <h3 style="font-size:1.1rem;margin-bottom:0.5rem;">Security &amp; Privacy</h3>
            <p style="font-size:0.88rem;">Role-based internal access, encrypted authentication, and automatic recipient PII masking on public lookups.</p>
          </div>
          <div class="card-glass-dark reveal">
            <div class="feature-icon">${icon('clock', 22)}</div>
            <h3 style="font-size:1.1rem;margin-bottom:0.5rem;">Accountability</h3>
            <p style="font-size:0.88rem;">Clear ownership at every stage — from customs preparation through final-mile courier confirmation.</p>
          </div>
        </div>
      </div>
    </section>
  `;
}
