import { FAQS, IMAGES } from '../data.js';
import { icon, esc, imgTag } from '../components/ui.js';

export function renderFaqPage() {
  return `
    <section class="page-hero">
      ${imgTag(IMAGES.warehousing, '', 'page-hero-bg')}
      <div class="container page-hero-content">
        <nav class="breadcrumb"><a href="/" data-link>Home</a> <span>/</span> <span>FAQs</span></nav>
        <h1>Frequently Asked Questions</h1>
        <p>Clear guidance on shipment tracking, customs clearance, privacy protection, documentation, and international freight booking.</p>
      </div>
    </section>

    <section class="section section-silver">
      <div class="container" style="max-width:860px;">
        <div class="form-field" style="margin-bottom:1.75rem;">
          <input type="search" id="faq-search" class="form-input" placeholder="Search questions (e.g., customs, GPS, privacy, tracking)…" style="height:52px;font-size:0.98rem;" />
        </div>

        <div class="faq-list" id="faq-list">
          ${FAQS.map(
            (f, i) => `
            <div class="faq-item ${i === 0 ? 'open' : ''}" data-faq-text="${esc(`${f.q} ${f.a}`.toLowerCase())}">
              <button type="button" class="faq-question" aria-expanded="${i === 0 ? 'true' : 'false'}">
                <span>${esc(f.q)}</span>
                ${icon('chevronDown', 20)}
              </button>
              <div class="faq-answer" style="${i === 0 ? 'max-height:420px;' : ''}">
                <div class="faq-answer-inner">${esc(f.a)}</div>
              </div>
            </div>
          `
          ).join('')}
        </div>

        <div class="card" style="margin-top:2.25rem;text-align:center;">
          <h3 style="margin-bottom:0.4rem;">Still need help?</h3>
          <p style="margin-bottom:1.15rem;">Our customer support desk is ready to answer shipment-specific questions.</p>
          <a href="/support" data-link class="btn btn-primary">${icon('headphones', 16)} Contact Customer Support</a>
        </div>
      </div>
    </section>
  `;
}

export function mountFaqPage() {
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      answer.style.maxHeight = isOpen ? `${answer.scrollHeight + 24}px` : '0px';
    });
  });

  document.getElementById('faq-search')?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.faq-item').forEach((item) => {
      const match = !q || item.dataset.faqText.includes(q);
      item.style.display = match ? '' : 'none';
    });
  });
}
