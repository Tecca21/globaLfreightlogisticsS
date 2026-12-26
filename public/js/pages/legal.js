import { COMPANY, IMAGES } from '../data.js';
import { esc, imgTag } from '../components/ui.js';

export function renderPrivacyPage() {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.hub, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>Privacy Policy</span></nav>
        <h1>Privacy Policy</h1>
        <p>How Global Freight Logistics collects, safeguards, masks, and retains shipment and customer information.</p>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container">
        <div class="legal-prose">
          <p style="font-size:0.84rem;color:var(--silver-500);">Last Updated: December 2026</p>
          <h2>1. Information We Collect</h2>
          <p>When booking freight, submitting an enquiry, or managing a consignment with Global Freight Logistics, we may collect sender and recipient names, company affiliations, email addresses, telephone numbers, origin and destination addresses, cargo descriptions, weight and dimensional data, and required customs documentation.</p>

          <h2>2. Public Tracking Privacy Protection</h2>
          <p>Public shipment lookups display only operational milestone status, origin and destination cities/countries, package specifications, and verified event logs. Recipient full names, street addresses, email addresses, and phone numbers are automatically masked on public tracking pages to safeguard personal privacy.</p>

          <h2>3. How We Use Information</h2>
          <ul>
            <li>Registering, transporting, clearing through customs, and delivering international shipments.</li>
            <li>Maintaining verified 12-stage custody records and issuing authentic shipping documentation.</li>
            <li>Responding to customer enquiries, freight quotes, and operational support requests.</li>
            <li>Meeting legal, customs, aviation security, and maritime regulatory obligations.</li>
          </ul>

          <h2>4. Data Security &amp; Access Controls</h2>
          <p>Internal access to complete shipment records and uploaded shipping documents is restricted to authenticated administrators governed by role-based access control (RBAC), hashed password storage, HTTP security headers, rate limiting, and audit logging.</p>

          <h2>5. Contact Regarding Privacy</h2>
          <p>Questions or requests concerning personal data handled by Global Freight Logistics may be directed to <a href="mailto:${esc(COMPANY.email)}" style="color:var(--orange-600);font-weight:600;">${esc(COMPANY.email)}</a>.</p>
        </div>
      </div>
    </section>
  `;
}

export function renderTermsPage() {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.sea, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>Terms &amp; Conditions</span></nav>
        <h1>Terms &amp; Conditions</h1>
        <p>Standard trading terms governing international shipping, freight forwarding, and platform usage.</p>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container">
        <div class="legal-prose">
          <p style="font-size:0.84rem;color:var(--silver-500);">Last Updated: December 2026</p>
          <h2>1. Scope of Services</h2>
          <p>Global Freight Logistics provides international shipping, air freight, sea freight, road transportation, express delivery, customs coordination, and warehousing services subject to applicable international conventions and destination-country laws.</p>

          <h2>2. Tracking Data Integrity</h2>
          <p>Tracking numbers displayed on this platform retrieve live records exclusively from our operations database. Map visualizations represent verified booking cities and recorded facility milestones only and do not constitute continuous live GPS telemetry.</p>

          <h2>3. Shipper Responsibilities</h2>
          <ul>
            <li>Providing accurate cargo descriptions, declared weights, dimensions, and harmonized tariff classifications.</li>
            <li>Ensuring shipments are properly packed, labeled, and free from undeclared prohibited or hazardous goods.</li>
            <li>Supplying valid commercial invoices, packing lists, and required import/export permits.</li>
          </ul>

          <h2>4. Customs &amp; Estimated Delivery Dates</h2>
          <p>Estimated Delivery Dates are operational projections based on selected transit modes and scheduled connections. Customs inspections, regulatory holds, port congestion, or force majeure events may adjust final delivery timelines.</p>

          <h2>5. Authorized Administration</h2>
          <p>Only authorized Global Freight Logistics administrators are permitted to access the operations portal, create or modify shipment records, upload shipping documents, or publish tracking stage updates. Unauthorized access attempts are logged and prohibited.</p>

          <h2>6. Contact</h2>
          <p>For commercial terms, claims, or cargo insurance inquiries, contact <a href="mailto:${esc(COMPANY.email)}" style="color:var(--orange-600);font-weight:600;">${esc(COMPANY.email)}</a> or call ${esc(COMPANY.phone)}.</p>
        </div>
      </div>
    </section>
  `;
}
