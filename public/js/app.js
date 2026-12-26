import { renderHeader, renderFooter, bindImageFallbacks, initRevealObserver } from './components/ui.js';
import { renderHomePage, mountHomePage } from './pages/home.js';
import { renderTrackPage, mountTrackPage } from './pages/track.js';
import { renderServicesIndexPage, renderServiceDetailPage } from './pages/services.js';
import { renderAboutPage } from './pages/about.js';
import { renderContactPage, mountContactPage } from './pages/contact.js';
import { renderFaqPage, mountFaqPage } from './pages/faq.js';
import { renderPrivacyPage, renderTermsPage } from './pages/legal.js';
import { renderAdminPage, mountAdminPage } from './pages/admin.js';
import { SERVICES } from './data.js';

let activeCleanup = null;

function setMeta(title, description) {
  document.title = title;
  let meta = document.querySelector('meta[name="description"]');
  if (meta && description) {
    meta.setAttribute('content', description);
  }
}

function resolveRoute(pathname, search) {
  const params = new URLSearchParams(search);
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (path === '/') {
    setMeta(
      'Global Freight Logistics — Delivering Beyond Boundaries.',
      'International shipping, air freight, sea freight, road transportation, express delivery, warehousing, and verified 12-stage shipment tracking.'
    );
    return {
      html: renderHomePage(),
      mount: () => mountHomePage(navigate)
    };
  }

  if (path === '/track') {
    const number = (params.get('number') || params.get('tracking') || '').trim().toUpperCase();
    setMeta(
      'Track Shipment — Global Freight Logistics',
      'Enter your unique Global Freight Logistics tracking number to inspect verified shipment status, 12-stage timeline, and route map.'
    );
    return {
      html: renderTrackPage(number),
      mount: () => mountTrackPage(number, navigate)
    };
  }

  if (path === '/services') {
    setMeta(
      'Our Services — Global Freight Logistics',
      'Explore International Shipping, Air Freight, Sea Freight, Road Transportation, Express Delivery, and Warehousing solutions.'
    );
    return { html: renderServicesIndexPage() };
  }

  if (path.startsWith('/services/')) {
    const slug = path.replace('/services/', '');
    const service = SERVICES.find((s) => s.slug === slug);
    setMeta(
      service ? `${service.title} — Global Freight Logistics` : 'Services — Global Freight Logistics',
      service?.summary || 'Enterprise international freight and logistics services.'
    );
    return { html: renderServiceDetailPage(slug) };
  }

  if (path === '/about') {
    setMeta(
      'About Us — Global Freight Logistics',
      'Learn about Global Freight Logistics, our integrity-first tracking standards, and global multi-modal network.'
    );
    return { html: renderAboutPage() };
  }

  if (path === '/contact') {
    setMeta(
      'Contact Us — Global Freight Logistics',
      'Contact our global freight specialists for quotes, commercial accounts, and international shipping support.'
    );
    return {
      html: renderContactPage({
        mode: 'contact',
        tracking: params.get('tracking') || '',
        service: params.get('service') || ''
      }),
      mount: () => mountContactPage()
    };
  }

  if (path === '/support') {
    setMeta(
      'Customer Support — Global Freight Logistics',
      'Customer support, WhatsApp chat, phone, email, FAQs, and shipment enquiry form.'
    );
    return {
      html: renderContactPage({
        mode: 'support',
        tracking: params.get('tracking') || ''
      }),
      mount: () => mountContactPage()
    };
  }

  if (path === '/faq') {
    setMeta(
      'Frequently Asked Questions — Global Freight Logistics',
      'Answers regarding shipment tracking, customs clearance, privacy protection, and shipping documentation.'
    );
    return { html: renderFaqPage(), mount: () => mountFaqPage() };
  }

  if (path === '/privacy-policy') {
    setMeta('Privacy Policy — Global Freight Logistics', 'How Global Freight Logistics safeguards customer and shipment data.');
    return { html: renderPrivacyPage() };
  }

  if (path === '/terms') {
    setMeta('Terms & Conditions — Global Freight Logistics', 'Standard terms governing freight forwarding and platform usage.');
    return { html: renderTermsPage() };
  }

  if (path === '/admin') {
    setMeta('Administrator Portal — Global Freight Logistics', 'Secure internal operations dashboard.');
    return { html: renderAdminPage(), mount: () => mountAdminPage(navigate), isAdmin: true };
  }

  setMeta('Page Not Found — Global Freight Logistics', 'Return to Global Freight Logistics homepage.');
  return {
    html: `<section class="section section-silver" style="min-height:60vh;display:flex;align-items:center;">
      <div class="container" style="text-align:center;max-width:600px;">
        <div class="eyebrow">404</div>
        <h1 style="margin-bottom:0.75rem;">Page Not Found</h1>
        <p style="margin-bottom:1.5rem;">The page you requested could not be found. Return home or track your shipment directly.</p>
        <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;">
          <a href="/" data-link class="btn btn-primary">Return Home</a>
          <a href="/track" data-link class="btn btn-outline">Track Shipment</a>
        </div>
      </div>
    </section>`
  };
}

function wireMobileDrawer() {
  const drawer = document.getElementById('mobile-drawer');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const backdrop = document.getElementById('mobile-menu-backdrop');

  const setOpen = (isOpen) => {
    if (!drawer) return;
    drawer.classList.toggle('open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  openBtn?.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  backdrop?.addEventListener('click', () => setOpen(false));
  drawer?.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', () => setOpen(false));
  });
}

function render(pathname = window.location.pathname, search = window.location.search, scrollTop = true) {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const headerRoot = document.getElementById('site-header');
  const mainRoot = document.getElementById('main-content');
  const footerRoot = document.getElementById('site-footer');

  const route = resolveRoute(pathname, search);

  headerRoot.innerHTML = renderHeader(pathname);
  mainRoot.innerHTML = route.html;
  footerRoot.innerHTML = route.isAdmin ? '' : renderFooter();

  wireMobileDrawer();
  bindImageFallbacks(document);
  initRevealObserver(mainRoot);

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (typeof route.mount === 'function') {
    activeCleanup = route.mount() || null;
  }
}

export function navigate(url, { replace = false } = {}) {
  const target = new URL(url, window.location.origin);
  const current = window.location.pathname + window.location.search;
  const next = target.pathname + target.search;

  if (next !== current) {
    if (replace) window.history.replaceState({}, '', next);
    else window.history.pushState({}, '', next);
  }
  render(target.pathname, target.search, true);
}

// Intercept internal SPA navigation links
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-link]');
  if (!link) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
  e.preventDefault();
  navigate(href);
});

window.addEventListener('popstate', () => {
  render(window.location.pathname, window.location.search, false);
});

window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// Initial render
render(window.location.pathname, window.location.search, false);
