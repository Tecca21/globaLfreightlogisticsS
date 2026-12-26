import { COMPANY } from '../data.js';

const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  ship: '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/>',
  truck: '<rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  warehouse: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12M6 14h12"/><rect x="6" y="10" width="12" height="12"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowRightCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8l4 4-4 4"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  package: '<path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  fileCheck: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  homeCheck: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m9 14 2 2 4-4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  archive: '<rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M10 13h4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
};

export function icon(name, size = 20, className = '') {
  const path = ICONS[name] || ICONS.globe;
  return `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function brandLogo(size = 40) {
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#0B2240" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
    <path d="M12 23.5L32 12L52 23.5V40.5L32 52L12 40.5V23.5Z" stroke="#E6ECF3" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M12 23.5L32 35L52 23.5" stroke="#93C5FD" stroke-width="2" stroke-linejoin="round" opacity="0.55"/>
    <path d="M32 35V52" stroke="#E6ECF3" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M20 29.5L32 17.5L44 29.5" stroke="#F97316" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="35" r="4.2" fill="#F97316"/>
  </svg>`;
}

export function imgTag(imgObj, alt, className = '') {
  return `<img src="${esc(imgObj.local)}" data-fallback="${esc(imgObj.fallback)}" alt="${esc(alt)}" class="${esc(className)}" loading="lazy" decoding="async" />`;
}

export function bindImageFallbacks(root = document) {
  root.querySelectorAll('img[data-fallback]').forEach((img) => {
    if (img.dataset.boundFallback) return;
    img.dataset.boundFallback = '1';
    img.addEventListener('error', () => {
      if (img.dataset.fallback && img.src !== img.dataset.fallback) {
        img.src = img.dataset.fallback;
      }
    });
  });
}

export function renderHeader(currentPath) {
  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/track', label: 'Track Shipment' },
    { path: '/services', label: 'Our Services' },
    { path: '/about', label: 'About Us' },
    { path: '/contact', label: 'Contact Us' },
    { path: '/support', label: 'Support' }
  ];

  const isActive = (p) => {
    if (p === '/') return currentPath === '/';
    return currentPath === p || currentPath.startsWith(`${p}/`);
  };

  return `
    <header class="site-header" id="site-header-inner">
      <div class="topbar">
        <div class="container topbar-inner">
          <div class="topbar-left">
            <a href="tel:${esc(COMPANY.phone.replace(/[^\d+]/g, ''))}">${icon('phone', 13)} ${esc(COMPANY.phone)}</a>
            <a href="mailto:${esc(COMPANY.email)}">${icon('mail', 13)} ${esc(COMPANY.email)}</a>
            <span>${icon('clock', 13)} ${esc(COMPANY.hours)}</span>
          </div>
          <div class="topbar-right">
            <a href="/faq" data-link>${icon('info', 13)} FAQs</a>
            <a href="/admin" data-link>${icon('lock', 13)} Admin Portal</a>
          </div>
        </div>
      </div>

      <nav class="navbar" aria-label="Primary Navigation">
        <div class="container navbar-inner">
          <a href="/" data-link class="brand" aria-label="Global Freight Logistics Home">
            ${brandLogo(40)}
            <div class="brand-text">
              <span class="brand-name">GLOBAL FREIGHT</span>
              <span class="brand-sub">LOGISTICS</span>
            </div>
          </a>

          <ul class="nav-links">
            ${navItems
              .map(
                (item) =>
                  `<li><a href="${item.path}" data-link class="nav-link ${isActive(item.path) ? 'active' : ''}">${item.label}</a></li>`
              )
              .join('')}
          </ul>

          <div class="nav-actions">
            <a href="/admin" data-link class="btn btn-glass btn-sm hide-tablet">${icon('lock', 15)} Staff Login</a>
            <a href="/track" data-link class="btn btn-primary btn-sm hide-tablet">${icon('search', 15)} Track Now</a>
            <button type="button" class="mobile-toggle" id="mobile-menu-open" aria-label="Open navigation menu">
              ${icon('menu', 22)}
            </button>
          </div>
        </div>
      </nav>
    </header>

    <div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
      <div class="mobile-drawer-backdrop" id="mobile-menu-backdrop"></div>
      <div class="mobile-drawer-panel" role="dialog" aria-label="Mobile Navigation">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <a href="/" data-link class="brand" data-close-drawer>
            ${brandLogo(36)}
            <div class="brand-text">
              <span class="brand-name">GLOBAL FREIGHT</span>
              <span class="brand-sub">LOGISTICS</span>
            </div>
          </a>
          <button type="button" class="btn-icon" id="mobile-menu-close" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#fff;cursor:pointer;" aria-label="Close navigation menu">
            ${icon('x', 20)}
          </button>
        </div>

        <ul class="mobile-nav-list">
          ${navItems
            .map(
              (item) =>
                `<li><a href="${item.path}" data-link data-close-drawer class="${isActive(item.path) ? 'active' : ''}">${item.label} ${icon('arrowRight', 16)}</a></li>`
            )
            .join('')}
          <li><a href="/faq" data-link data-close-drawer class="${isActive('/faq') ? 'active' : ''}">FAQs ${icon('arrowRight', 16)}</a></li>
          <li><a href="/admin" data-link data-close-drawer class="${isActive('/admin') ? 'active' : ''}">Admin Portal ${icon('lock', 16)}</a></li>
        </ul>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:0.65rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,0.1);">
          <a href="/track" data-link data-close-drawer class="btn btn-primary" style="width:100%;">${icon('search', 16)} Track Shipment</a>
          <a href="https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent('Hello Global Freight Logistics, I need shipment assistance.')}" target="_blank" rel="noopener noreferrer" class="btn btn-glass" style="width:100%;">
            ${icon('whatsapp', 16)} ${COMPANY.whatsappLabel}
          </a>
        </div>
      </div>
    </div>
  `;
}

export function renderFooter() {
  const waUrl = `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(
    'Hello Global Freight Logistics, I have a shipping enquiry.'
  )}`;
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <a href="/" data-link class="brand">
              ${brandLogo(42)}
              <div class="brand-text">
                <span class="brand-name">GLOBAL FREIGHT</span>
                <span class="brand-sub">LOGISTICS</span>
              </div>
            </a>
            <p style="margin-top:1rem;font-size:0.9rem;color:var(--silver-400);max-width:340px;">
              Delivering Beyond Boundaries. Precision air, sea, and overland logistics backed by customs expertise and verified 12-stage shipment tracking.
            </p>
            <div class="footer-contact-list">
              <div class="footer-contact-item">${icon('mapPin', 16)} <span>${esc(COMPANY.address)}</span></div>
              <div class="footer-contact-item">${icon('phone', 16)} <a href="tel:${esc(COMPANY.phone.replace(/[^\d+]/g, ''))}">${esc(COMPANY.phone)}</a></div>
              <div class="footer-contact-item">${icon('mail', 16)} <a href="mailto:${esc(COMPANY.email)}">${esc(COMPANY.email)}</a></div>
            </div>
          </div>

          <div class="footer-col">
            <h4>Services</h4>
            <ul class="footer-links">
              <li><a href="/services/international-shipping" data-link>International Shipping</a></li>
              <li><a href="/services/air-freight" data-link>Air Freight</a></li>
              <li><a href="/services/sea-freight" data-link>Sea Freight</a></li>
              <li><a href="/services/road-transportation" data-link>Road Transportation</a></li>
              <li><a href="/services/express-delivery" data-link>Express Delivery</a></li>
              <li><a href="/services/warehousing" data-link>Warehousing &amp; Distribution</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Company</h4>
            <ul class="footer-links">
              <li><a href="/about" data-link>About Global Freight Logistics</a></li>
              <li><a href="/track" data-link>Track Shipment</a></li>
              <li><a href="/services" data-link>All Logistics Services</a></li>
              <li><a href="/contact" data-link>Contact Us</a></li>
              <li><a href="/admin" data-link>Administrator Portal</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Customer Support</h4>
            <ul class="footer-links">
              <li><a href="/support" data-link>Support Center</a></li>
              <li><a href="/faq" data-link>Frequently Asked Questions</a></li>
              <li><a href="${waUrl}" target="_blank" rel="noopener noreferrer">WhatsApp Support</a></li>
              <li><a href="/privacy-policy" data-link>Privacy Policy</a></li>
              <li><a href="/terms" data-link>Terms &amp; Conditions</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; ${new Date().getFullYear()} Global Freight Logistics. All rights reserved.</span>
          <div class="footer-legal">
            <a href="/privacy-policy" data-link>Privacy Policy</a>
            <a href="/terms" data-link>Terms &amp; Conditions</a>
            <a href="/support" data-link>Help &amp; Support</a>
          </div>
        </div>
      </div>
    </footer>

    <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="whatsapp-fab" aria-label="Chat with Global Freight Logistics on WhatsApp">
      ${icon('whatsapp', 22)}
      <span>WhatsApp Support</span>
    </a>
  `;
}

export function toast(message, type = 'info', duration = 4200) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const iconName = type === 'success' ? 'checkCircle' : type === 'error' ? 'alert' : 'info';
  el.innerHTML = `${icon(iconName, 18)} <span>${esc(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-8px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

export function openModal({ title, bodyHtml, footerHtml = '', wide = false, onMount }) {
  const root = document.getElementById('modal-root');
  if (!root) return () => {};

  root.innerHTML = `
    <div class="modal-backdrop" id="active-modal-backdrop">
      <div class="modal-dialog ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-header">
          <h3 style="margin:0;">${esc(title)}</h3>
          <button type="button" class="btn-icon btn-ghost" id="active-modal-close" aria-label="Close modal">${icon('x', 20)}</button>
        </div>
        <div class="modal-body" id="active-modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer" id="active-modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;

  const close = () => {
    root.innerHTML = '';
    document.body.style.overflow = '';
    window.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  document.body.style.overflow = 'hidden';
  window.addEventListener('keydown', onKey);
  root.querySelector('#active-modal-close')?.addEventListener('click', close);
  root.querySelector('#active-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'active-modal-backdrop') close();
  });

  if (typeof onMount === 'function') onMount(root, close);
  return close;
}

export function initRevealObserver(root = document) {
  const elements = root.querySelectorAll('.reveal');
  if (!elements.length) return;
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );
  elements.forEach((el) => io.observe(el));
}

export function formatDateTime(value) {
  if (!value) return 'Pending';
  let normalized = String(value).trim();
  if (!normalized.includes('T')) {
    normalized = normalized.replace(' ', 'T');
  }
  const hasOffset = /[zZ]|[+-]\d{2}(:?\d{2})?$/.test(normalized);
  if (!hasOffset) {
    normalized += 'Z';
  } else if (/[+-]\d{2}$/.test(normalized)) {
    normalized += ':00';
  }
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateOnly(value) {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
