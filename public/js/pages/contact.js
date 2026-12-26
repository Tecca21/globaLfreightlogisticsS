import { api } from '../api.js';
import { COMPANY, IMAGES, FAQS } from '../data.js';
import { icon, esc, imgTag, toast } from '../components/ui.js';

export function renderContactPage({ mode = 'contact', tracking = '', service = '' } = {}) {
  const isSupport = mode === 'support';
  const waUrl = `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(
    tracking
      ? `Hello Global Freight Logistics, I need support regarding tracking number ${tracking}.`
      : 'Hello Global Freight Logistics, I have an enquiry.'
  )}`;

  return `
    <section class="page-hero">
      ${imgTag(IMAGES.road, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>${isSupport ? 'Customer Support' : 'Contact Us'}</span></nav>
        <h1>${isSupport ? 'Customer Support Center' : 'Contact Global Freight Logistics'}</h1>
        <p>${
          isSupport
            ? 'Direct access to our shipment support desk, WhatsApp coordinators, customs enquiry form, and quick answers.'
            : 'Reach our global logistics specialists for freight quotes, trade lane planning, account onboarding, or shipment enquiries.'
        }</p>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container">
        <div class="grid-3" style="margin-bottom:2rem;">
          <div class="card">
            <div class="feature-icon">${icon('phone', 22)}</div>
            <h3 style="margin-bottom:0.35rem;">Telephone Support</h3>
            <p style="font-size:0.9rem;margin-bottom:0.85rem;">Operations and urgent cargo desk.</p>
            <a href="tel:${esc(COMPANY.phone.replace(/[^\d+]/g, ''))}" style="font-weight:700;color:var(--navy-900);font-size:1.02rem;">${esc(COMPANY.phone)}</a>
          </div>
          <div class="card">
            <div class="feature-icon">${icon('mail', 22)}</div>
            <h3 style="margin-bottom:0.35rem;">Email Support</h3>
            <p style="font-size:0.9rem;margin-bottom:0.85rem;">Documentation, customs &amp; billing inquiries.</p>
            <a href="mailto:${esc(COMPANY.email)}" style="font-weight:700;color:var(--navy-900);word-break:break-all;">${esc(COMPANY.email)}</a>
          </div>
          <div class="card" style="background:linear-gradient(155deg,#0B2240,#07182E);color:#fff;border:none;">
            <div class="feature-icon" style="background:rgba(37,211,102,0.18);border-color:rgba(37,211,102,0.35);color:#4ADE80;">${icon('whatsapp', 22)}</div>
            <h3 style="color:#fff;margin-bottom:0.35rem;">WhatsApp Support</h3>
            <p style="color:var(--silver-300);font-size:0.9rem;margin-bottom:0.9rem;">Connect quickly with a live shipment coordinator.</p>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${icon('whatsapp', 15)} Open WhatsApp Chat</a>
          </div>
        </div>

        <div class="grid-2" style="grid-template-columns:minmax(0,1.35fr) minmax(0,0.85fr);gap:1.75rem;align-items:start;">
          <div class="card">
            <h2 style="font-size:1.45rem;margin-bottom:0.4rem;">${isSupport ? 'Shipment Enquiry Form' : 'Send Us a Message'}</h2>
            <p style="font-size:0.92rem;margin-bottom:1.5rem;">Submissions are saved directly to our support desk queue and assigned to a coordinator.</p>

            <div id="inquiry-feedback" style="margin-bottom:1rem;"></div>

            <form id="inquiry-form">
              <div class="form-grid">
                <div class="form-field">
                  <label class="form-label" for="inq-type">Enquiry Type <span class="req">*</span></label>
                  <select id="inq-type" class="form-select">
                    <option value="shipment_enquiry" ${isSupport || tracking ? 'selected' : ''}>Shipment Enquiry</option>
                    <option value="quote" ${service ? 'selected' : ''}>Freight Quote Request</option>
                    <option value="support">Customs / Delivery Support</option>
                    <option value="contact" ${!isSupport && !tracking && !service ? 'selected' : ''}>General Contact</option>
                  </select>
                </div>
                <div class="form-field">
                  <label class="form-label" for="inq-tracking">Tracking Number (optional)</label>
                  <input id="inq-tracking" type="text" class="form-input mono" value="${esc(tracking)}" placeholder="GFL-YYMMDD-XXXXXX" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="inq-name">Full Name <span class="req">*</span></label>
                  <input id="inq-name" type="text" class="form-input" required placeholder="Your full name" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="inq-company">Company (optional)</label>
                  <input id="inq-company" type="text" class="form-input" placeholder="Company name" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="inq-email">Email Address <span class="req">*</span></label>
                  <input id="inq-email" type="email" class="form-input" required placeholder="name@company.com" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="inq-phone">Telephone (optional)</label>
                  <input id="inq-phone" type="tel" class="form-input" placeholder="+1 ..." />
                </div>
                <div class="form-field span-2">
                  <label class="form-label" for="inq-subject">Subject <span class="req">*</span></label>
                  <input id="inq-subject" type="text" class="form-input" required value="${service ? esc(`Quote Request: ${service}`) : tracking ? esc(`Enquiry for ${tracking}`) : ''}" placeholder="How can our logistics team help?" />
                </div>
                <div class="form-field span-2">
                  <label class="form-label" for="inq-message">Message <span class="req">*</span></label>
                  <textarea id="inq-message" class="form-textarea" required placeholder="Include origin/destination, cargo weight/dimensions, or specific shipment questions..."></textarea>
                </div>
              </div>
              <div style="margin-top:1.35rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
                <span class="form-hint">${icon('lock', 13)} Your details are stored securely and used only to respond to your enquiry.</span>
                <button type="submit" class="btn btn-primary btn-lg" id="inq-submit-btn">${icon('mail', 17)} Submit Enquiry</button>
              </div>
            </form>
          </div>

          <div style="display:flex;flex-direction:column;gap:1.5rem;">
            <div class="card">
              <h3 style="margin-bottom:0.85rem;">Global Headquarters</h3>
              <p style="font-size:0.92rem;display:flex;gap:10px;align-items:flex-start;margin-bottom:1rem;">
                <span style="color:var(--orange-500);flex-shrink:0;margin-top:2px;">${icon('mapPin', 18)}</span>
                <span>${esc(COMPANY.address)}</span>
              </p>
              <p style="font-size:0.9rem;display:flex;gap:10px;align-items:center;margin-bottom:0.6rem;">
                <span style="color:var(--orange-500);">${icon('clock', 17)}</span>
                <span>${esc(COMPANY.hours)}</span>
              </p>
              <p style="font-size:0.9rem;display:flex;gap:10px;align-items:center;">
                <span style="color:var(--orange-500);">${icon('mail', 17)}</span>
                <span>Commercial Sales: ${esc(COMPANY.salesEmail)}</span>
              </p>
            </div>

            <div class="card">
              <h3 style="margin-bottom:0.85rem;">Quick Answers</h3>
              <div style="display:flex;flex-direction:column;gap:0.85rem;">
                ${FAQS.slice(0, 3)
                  .map(
                    (f) => `
                  <div style="padding-bottom:0.85rem;border-bottom:1px solid var(--silver-100);">
                    <div style="font-weight:700;font-size:0.9rem;color:var(--navy-900);margin-bottom:4px;">${esc(f.q)}</div>
                    <div style="font-size:0.84rem;color:var(--silver-600);">${esc(f.a)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>
              <a href="/faq" data-link class="service-card-link" style="margin-top:1rem;">View all FAQs ${icon('arrowRight', 15)}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountContactPage() {
  const form = document.getElementById('inquiry-form');
  const feedback = document.getElementById('inquiry-feedback');
  const btn = document.getElementById('inq-submit-btn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.innerHTML = '';

    const payload = {
      type: document.getElementById('inq-type')?.value,
      tracking_number: document.getElementById('inq-tracking')?.value.trim(),
      name: document.getElementById('inq-name')?.value.trim(),
      company: document.getElementById('inq-company')?.value.trim(),
      email: document.getElementById('inq-email')?.value.trim(),
      phone: document.getElementById('inq-phone')?.value.trim(),
      subject: document.getElementById('inq-subject')?.value.trim(),
      message: document.getElementById('inq-message')?.value.trim()
    };

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Sending…`;

    try {
      const res = await api.submitInquiry(payload);
      feedback.innerHTML = `
        <div class="alert alert-success">
          ${icon('checkCircle', 19)}
          <div>
            <strong>Enquiry Received (${esc(res.reference)})</strong><br/>
            ${esc(res.message)}
          </div>
        </div>
      `;
      form.reset();
      toast('Enquiry submitted successfully', 'success');
    } catch (err) {
      feedback.innerHTML = `<div class="alert alert-error">${icon('alert', 19)} <span>${esc(err.message)}</span></div>`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = `${icon('mail', 17)} Submit Enquiry`;
    }
  });
}
