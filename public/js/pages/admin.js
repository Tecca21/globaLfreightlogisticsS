import { api } from '../api.js';
import { TRACKING_STAGES, SHIPPING_METHODS, HUB_PRESETS } from '../data.js';
import {
  icon,
  esc,
  brandLogo,
  toast,
  openModal,
  formatDateOnly,
  formatDateTime
} from '../components/ui.js';

function stageBadge(stageCode, status) {
  if (stageCode === 'DELIVERED') return `<span class="badge badge-success">${esc(status)}</span>`;
  if (stageCode === 'CUSTOMS_CLEARANCE') return `<span class="badge badge-warning">${esc(status)}</span>`;
  if (stageCode === 'ORDER_CONFIRMED') return `<span class="badge badge-navy">${esc(status)}</span>`;
  return `<span class="badge badge-orange">${esc(status)}</span>`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function nowDatetimeLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function renderAdminPage() {
  return `<div id="admin-root" style="min-height:calc(100vh - 100px);display:flex;align-items:center;justify-content:center;padding:3rem;">
    <div style="text-align:center;">
      <div class="spinner spinner-dark" style="width:32px;height:32px;margin:0 auto 1rem;"></div>
      <p style="font-weight:600;color:var(--navy-900);">Initializing secure operations console…</p>
    </div>
  </div>`;
}

export function mountAdminPage(navigate) {
  const root = document.getElementById('admin-root');
  if (!root) return () => {};

  const state = {
    user: null,
    tab: 'overview',
    archivedView: false,
    search: '',
    stageFilter: '',
    methodFilter: '',
    statsData: null,
    shipments: [],
    customers: [],
    inquiries: [],
    users: [],
    auditLogs: []
  };

  const canWrite = () => state.user && ['super_admin', 'operations'].includes(state.user.role);
  const isSuper = () => state.user && state.user.role === 'super_admin';

  function renderAuthScreen(needsSetup) {
    root.className = 'admin-auth-page';
    root.removeAttribute('style');
    root.innerHTML = `
      <div class="admin-auth-card page-enter">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem;">
          ${brandLogo(44)}
          <div>
            <div style="font-family:var(--font-display);font-weight:800;font-size:1.05rem;color:var(--navy-900);">GLOBAL FREIGHT LOGISTICS</div>
            <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.12em;color:var(--orange-600);text-transform:uppercase;">Operations Portal</div>
          </div>
        </div>

        <h1>${needsSetup ? 'Initial Administrator Setup' : 'Administrator Sign In'}</h1>
        <p style="font-size:0.9rem;margin-bottom:1.5rem;">
          ${
            needsSetup
              ? 'No administrator account exists yet. Create your primary super_admin account to unlock shipment creation, tracking updates, and document management.'
              : 'Sign in with your authorized Global Freight Logistics staff credentials.'
          }
        </p>

        <div id="admin-auth-error" style="margin-bottom:1rem;"></div>

        <form id="admin-auth-form">
          ${
            needsSetup
              ? `<div class="form-field" style="margin-bottom:1rem;">
                  <label class="form-label" for="auth-name">Full Name <span class="req">*</span></label>
                  <input id="auth-name" type="text" class="form-input" required placeholder="e.g., Alex Morgan" />
                </div>`
              : ''
          }
          <div class="form-field" style="margin-bottom:1rem;">
            <label class="form-label" for="auth-email">Work Email <span class="req">*</span></label>
            <input id="auth-email" type="email" class="form-input" required autocomplete="username" placeholder="admin@company.com" />
          </div>
          <div class="form-field" style="margin-bottom:1.35rem;">
            <label class="form-label" for="auth-password">Password <span class="req">*</span></label>
            <input id="auth-password" type="password" class="form-input" required autocomplete="${needsSetup ? 'new-password' : 'current-password'}" placeholder="${needsSetup ? 'Minimum 10 characters' : 'Enter password'}" />
            ${needsSetup ? `<span class="form-hint">Use at least 10 characters combining letters, numbers, and symbols.</span>` : ''}
          </div>
          <button type="submit" class="btn btn-primary btn-lg" id="auth-submit-btn" style="width:100%;">
            ${icon('lock', 17)} ${needsSetup ? 'Create Administrator Account' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid var(--silver-200);display:flex;align-items:center;justify-content:space-between;font-size:0.82rem;">
          <a href="/" data-link style="color:var(--silver-600);font-weight:500;">← Back to Website</a>
          <span style="color:var(--silver-500);">JWT · RBAC Protected</span>
        </div>
      </div>
    `;

    document.getElementById('admin-auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('admin-auth-error');
      const btn = document.getElementById('auth-submit-btn');
      errBox.innerHTML = '';

      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password').value;
      const name = document.getElementById('auth-name')?.value.trim();

      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span> Authenticating…`;

      try {
        const res = needsSetup
          ? await api.setupAdmin({ name, email, password })
          : await api.login({ email, password });
        state.user = res.user;
        toast(needsSetup ? 'Administrator account created' : 'Signed in successfully', 'success');
        await loadTab('overview');
      } catch (err) {
        errBox.innerHTML = `<div class="alert alert-error">${icon('alert', 17)} <span>${esc(err.message)}</span></div>`;
        btn.disabled = false;
        btn.innerHTML = `${icon('lock', 17)} ${needsSetup ? 'Create Administrator Account' : 'Sign In to Dashboard'}`;
      }
    });
  }

  function renderShell(contentHtml) {
    root.className = '';
    root.removeAttribute('style');
    const tabs = [
      { id: 'overview', label: 'Overview', icon: 'chart' },
      { id: 'shipments', label: 'Shipments', icon: 'package' },
      { id: 'customers', label: 'Customers', icon: 'users' },
      { id: 'inquiries', label: 'Enquiries', icon: 'inbox' },
      ...(isSuper() ? [{ id: 'users', label: 'Staff & Roles', icon: 'shield' }] : []),
      ...(canWrite() ? [{ id: 'audit', label: 'Audit Log', icon: 'history' }] : [])
    ];

    root.innerHTML = `
      <div class="admin-shell">
        <aside class="admin-sidebar">
          <div class="admin-sidebar-heading">Operations Console</div>
          <nav class="admin-nav" aria-label="Admin sections">
            ${tabs
              .map(
                (t) => `
              <button type="button" class="admin-nav-btn ${state.tab === t.id ? 'active' : ''}" data-admin-tab="${t.id}">
                ${icon(t.icon, 18)} <span>${t.label}</span>
              </button>`
              )
              .join('')}
          </nav>

          <div class="admin-sidebar-profile">
            <strong>${esc(state.user.name)}</strong>
            <span>${esc(state.user.email)} · ${esc(state.user.role.replace('_', ' ').toUpperCase())}</span>
            <button type="button" class="btn btn-glass btn-sm" id="admin-logout-btn" style="width:100%;">
              ${icon('logout', 15)} Sign Out
            </button>
          </div>
        </aside>

        <section class="admin-main" id="admin-main-content">
          ${contentHtml}
        </section>
      </div>
    `;

    root.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => loadTab(btn.dataset.adminTab));
    });

    root.querySelector('#admin-logout-btn')?.addEventListener('click', async () => {
      await api.logout();
      state.user = null;
      toast('Signed out safely', 'info');
      renderAuthScreen(false);
    });
  }

  async function loadTab(tab) {
    state.tab = tab;
    renderShell(
      `<div style="padding:3rem;text-align:center;"><div class="spinner spinner-dark" style="width:28px;height:28px;margin:0 auto 0.75rem;"></div><p>Loading ${esc(tab)}…</p></div>`
    );

    try {
      if (tab === 'overview') {
        state.statsData = await api.getStats();
        renderOverview();
      } else if (tab === 'shipments') {
        const res = await api.getShipments({
          q: state.search,
          stage: state.stageFilter,
          method: state.methodFilter,
          archived: state.archivedView ? '1' : '0'
        });
        state.shipments = res.shipments || [];
        renderShipments();
      } else if (tab === 'customers') {
        const res = await api.getCustomers(state.search);
        state.customers = res.customers || [];
        renderCustomers();
      } else if (tab === 'inquiries') {
        const res = await api.getInquiries();
        state.inquiries = res.inquiries || [];
        renderInquiries();
      } else if (tab === 'users') {
        const res = await api.getUsers();
        state.users = res.users || [];
        renderUsers();
      } else if (tab === 'audit') {
        const res = await api.getAuditLogs();
        state.auditLogs = res.logs || [];
        renderAuditLogs();
      }
    } catch (err) {
      if (err.status === 401) {
        renderAuthScreen(false);
        return;
      }
      toast(err.message, 'error');
      renderShell(`<div class="alert alert-error">${icon('alert', 18)} <span>${esc(err.message)}</span></div>`);
    }
  }

  function renderOverview() {
    const s = state.statsData?.stats || {};
    const breakdown = state.statsData?.stageBreakdown || [];
    const logs = state.statsData?.recentAudit || [];

    const html = `
      <div class="admin-topbar">
        <div>
          <h1>Operations Overview</h1>
          <p style="font-size:0.9rem;">Live counts directly from the Global Freight Logistics SQLite database.</p>
        </div>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
          <a href="/track" data-link class="btn btn-outline btn-sm">${icon('search', 15)} Open Public Tracker</a>
          ${canWrite() ? `<button type="button" class="btn btn-primary btn-sm" id="ov-new-shipment">${icon('plus', 16)} New Shipment</button>` : ''}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div><span>Active Shipments</span><strong>${s.totalActive ?? 0}</strong></div>
          <div class="kpi-icon orange">${icon('package', 22)}</div>
        </div>
        <div class="kpi-card">
          <div><span>In Transit</span><strong>${s.inTransit ?? 0}</strong></div>
          <div class="kpi-icon blue">${icon('plane', 22)}</div>
        </div>
        <div class="kpi-card">
          <div><span>Customs Clearance</span><strong>${s.inCustoms ?? 0}</strong></div>
          <div class="kpi-icon">${icon('shield', 22)}</div>
        </div>
        <div class="kpi-card">
          <div><span>Delivered</span><strong>${s.delivered ?? 0}</strong></div>
          <div class="kpi-icon green">${icon('checkCircle', 22)}</div>
        </div>
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="admin-panel">
          <h3 style="margin-bottom:1rem;font-size:1.08rem;">Stage Distribution</h3>
          ${
            breakdown.length
              ? `<div style="display:flex;flex-direction:column;gap:0.65rem;">
                  ${breakdown
                    .map((b) => {
                      const def = TRACKING_STAGES.find((t) => t.code === b.stage_code);
                      const pct = s.totalActive ? Math.round((b.count / s.totalActive) * 100) : 0;
                      return `<div>
                        <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:4px;">
                          <span style="font-weight:600;color:var(--navy-900);">${esc(def?.label || b.stage_code)}</span>
                          <strong>${b.count} (${pct}%)</strong>
                        </div>
                        <div style="height:8px;background:var(--silver-100);border-radius:999px;overflow:hidden;">
                          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--navy-900),var(--orange-500));border-radius:999px;"></div>
                        </div>
                      </div>`;
                    })
                    .join('')}
                </div>`
              : `<div class="empty-state" style="padding:2rem 1rem;">
                  <p>No active shipments in the database yet. Create your first shipment to begin tracking live metrics.</p>
                </div>`
          }
        </div>

        <div class="admin-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
            <h3 style="font-size:1.08rem;margin:0;">Recent Admin Activity</h3>
            <span class="badge badge-silver">${s.openInquiries ?? 0} Open Enquiries</span>
          </div>
          ${
            logs.length
              ? `<div style="display:flex;flex-direction:column;gap:0.65rem;">
                  ${logs
                    .slice(0, 8)
                    .map(
                      (l) => `
                    <div style="padding-bottom:0.65rem;border-bottom:1px solid var(--silver-100);font-size:0.84rem;">
                      <div style="font-weight:600;color:var(--navy-900);">${esc(l.summary)}</div>
                      <div style="font-size:0.76rem;color:var(--silver-500);">${esc(l.user_email)} · ${esc(formatDateTime(l.created_at))}</div>
                    </div>`
                    )
                    .join('')}
                </div>`
              : `<p style="font-size:0.88rem;">No activity logged yet.</p>`
          }
        </div>
      </div>
    `;

    renderShell(html);
    document.getElementById('ov-new-shipment')?.addEventListener('click', () => openShipmentFormModal());
  }

  function renderShipments() {
    const html = `
      <div class="admin-topbar">
        <div>
          <h1>${state.archivedView ? 'Archived Shipments' : 'Active Shipments'}</h1>
          <p style="font-size:0.9rem;">Create, search, update stages, upload shipping documents, and manage records.</p>
        </div>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="toggle-archive-btn">
            ${icon('archive', 15)} ${state.archivedView ? 'View Active' : 'View Archived'}
          </button>
          ${canWrite() ? `<button type="button" class="btn btn-primary btn-sm" id="new-shipment-btn">${icon('plus', 16)} Create Shipment</button>` : ''}
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-toolbar">
          <input type="search" id="ship-search" class="form-input search-grow" value="${esc(state.search)}" placeholder="Search tracking #, sender, recipient, city, country…" />
          <select id="ship-stage-filter" class="form-select">
            <option value="">All 12 Stages</option>
            ${TRACKING_STAGES.map(
              (s) => `<option value="${s.code}" ${state.stageFilter === s.code ? 'selected' : ''}>${s.step}. ${esc(s.label)}</option>`
            ).join('')}
          </select>
          <select id="ship-method-filter" class="form-select">
            <option value="">All Methods</option>
            ${SHIPPING_METHODS.map(
              (m) => `<option value="${esc(m)}" ${state.methodFilter === m ? 'selected' : ''}>${esc(m)}</option>`
            ).join('')}
          </select>
          <button type="button" class="btn btn-navy btn-sm" id="ship-apply-filter">${icon('search', 15)} Filter</button>
        </div>

        ${
          state.shipments.length
            ? `<div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Tracking #</th>
                      <th>Route</th>
                      <th>Parties</th>
                      <th>Method &amp; EDD</th>
                      <th>Current Stage</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.shipments
                      .map(
                        (sh) => `
                      <tr>
                        <td>
                          <strong class="mono" style="color:var(--navy-900);">${esc(sh.tracking_number)}</strong>
                          <div style="font-size:0.75rem;color:var(--silver-500);">${esc(sh.weight_kg)} kg · ${esc(sh.package_count)} pc</div>
                        </td>
                        <td>
                          <strong>${esc(sh.origin_city)}</strong> → <strong>${esc(sh.destination_city)}</strong>
                          <div style="font-size:0.76rem;color:var(--silver-500);">${esc(sh.origin_country)} → ${esc(sh.destination_country)}</div>
                        </td>
                        <td>
                          <div style="font-size:0.84rem;"><strong>From:</strong> ${esc(sh.sender_name)}</div>
                          <div style="font-size:0.84rem;"><strong>To:</strong> ${esc(sh.recipient_name)}</div>
                        </td>
                        <td>
                          <div style="font-size:0.84rem;font-weight:600;">${esc(sh.shipping_method)}</div>
                          <div style="font-size:0.76rem;color:var(--silver-500);">EDD: ${esc(formatDateOnly(sh.estimated_delivery_date))}</div>
                        </td>
                        <td>
                          ${stageBadge(sh.current_stage_code, sh.current_status)}
                          <div style="font-size:0.74rem;color:var(--silver-500);margin-top:4px;">${esc(sh.current_location)}</div>
                        </td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-navy btn-sm" data-manage-id="${sh.id}" title="Manage stages, docs & details">${icon('edit', 14)} Manage</button>
                            <a href="/track?number=${encodeURIComponent(sh.tracking_number)}" data-link class="btn btn-outline btn-sm" title="View public tracking page">${icon('eye', 14)}</a>
                          </div>
                        </td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<div class="empty-state">
                ${icon('package', 42)}
                <h3>${state.archivedView ? 'No archived shipments' : 'No shipments found'}</h3>
                <p>${
                  state.archivedView
                    ? 'Archived shipment records will appear here.'
                    : 'Only real shipments created by administrators are stored. Click “Create Shipment” to register your first booking.'
                }</p>
                ${!state.archivedView && canWrite() ? `<button type="button" class="btn btn-primary" id="empty-new-shipment">${icon('plus', 16)} Create Shipment</button>` : ''}
              </div>`
        }
      </div>
    `;

    renderShell(html);

    document.getElementById('new-shipment-btn')?.addEventListener('click', () => openShipmentFormModal());
    document.getElementById('empty-new-shipment')?.addEventListener('click', () => openShipmentFormModal());
    document.getElementById('toggle-archive-btn')?.addEventListener('click', () => {
      state.archivedView = !state.archivedView;
      loadTab('shipments');
    });

    const applyFilters = () => {
      state.search = document.getElementById('ship-search')?.value.trim() || '';
      state.stageFilter = document.getElementById('ship-stage-filter')?.value || '';
      state.methodFilter = document.getElementById('ship-method-filter')?.value || '';
      loadTab('shipments');
    };
    document.getElementById('ship-apply-filter')?.addEventListener('click', applyFilters);
    document.getElementById('ship-search')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyFilters();
    });

    root.querySelectorAll('[data-manage-id]').forEach((btn) => {
      btn.addEventListener('click', () => openShipmentDetailModal(Number(btn.dataset.manageId)));
    });
  }

  function hubPresetOptionsHtml() {
    return `<option value="">— Optional: Autofill hub city, country & map coords —</option>
      ${HUB_PRESETS.map(
        (h, i) => `<option value="${i}">${esc(h.label)}</option>`
      ).join('')}`;
  }

  async function openShipmentFormModal(existing = null) {
    let defaultTracking = existing?.tracking_number || '';
    if (!existing) {
      try {
        const res = await api.generateTrackingNumber();
        defaultTracking = res.trackingNumber;
      } catch {
        defaultTracking = '';
      }
    }

    const v = (k, fallback = '') => esc(existing?.[k] ?? fallback);

    openModal({
      title: existing ? `Edit Shipment ${existing.tracking_number}` : 'Create New Shipment',
      wide: true,
      bodyHtml: `
        <form id="shipment-form">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Tracking Number <span class="req">*</span></label>
              <div style="display:flex;gap:0.5rem;">
                <input name="tracking_number" id="sf-tracking" class="form-input mono" value="${esc(defaultTracking)}" ${existing ? 'readonly style="background:var(--silver-100);"' : 'required'} />
                ${!existing ? `<button type="button" class="btn btn-outline btn-sm" id="sf-regen-btn" title="Generate unique tracking number">${icon('refresh', 16)}</button>` : ''}
              </div>
            </div>
            <div class="form-field">
              <label class="form-label">Shipping Method <span class="req">*</span></label>
              <select name="shipping_method" class="form-select" required>
                ${SHIPPING_METHODS.map(
                  (m) => `<option value="${esc(m)}" ${existing?.shipping_method === m ? 'selected' : ''}>${esc(m)}</option>`
                ).join('')}
              </select>
            </div>

            <div class="form-field span-2" style="padding-top:0.5rem;border-top:1px solid var(--silver-200);">
              <strong style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--orange-600);">Sender Information</strong>
            </div>
            <div class="form-field"><label class="form-label">Sender Full Name <span class="req">*</span></label><input name="sender_name" class="form-input" required value="${v('sender_name')}" /></div>
            <div class="form-field"><label class="form-label">Sender Company</label><input name="sender_company" class="form-input" value="${v('sender_company')}" /></div>
            <div class="form-field"><label class="form-label">Sender Email</label><input name="sender_email" type="email" class="form-input" value="${v('sender_email')}" /></div>
            <div class="form-field"><label class="form-label">Sender Phone</label><input name="sender_phone" class="form-input" value="${v('sender_phone')}" /></div>
            <div class="form-field span-2"><label class="form-label">Sender Address</label><input name="sender_address" class="form-input" value="${v('sender_address')}" /></div>

            <div class="form-field span-2" style="padding-top:0.5rem;border-top:1px solid var(--silver-200);">
              <strong style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--orange-600);">Recipient Information (Masked on Public Tracking)</strong>
            </div>
            <div class="form-field"><label class="form-label">Recipient Full Name <span class="req">*</span></label><input name="recipient_name" class="form-input" required value="${v('recipient_name')}" /></div>
            <div class="form-field"><label class="form-label">Recipient Company</label><input name="recipient_company" class="form-input" value="${v('recipient_company')}" /></div>
            <div class="form-field"><label class="form-label">Recipient Email</label><input name="recipient_email" type="email" class="form-input" value="${v('recipient_email')}" /></div>
            <div class="form-field"><label class="form-label">Recipient Phone</label><input name="recipient_phone" class="form-input" value="${v('recipient_phone')}" /></div>
            <div class="form-field span-2"><label class="form-label">Recipient Delivery Address</label><input name="recipient_address" class="form-input" value="${v('recipient_address')}" /></div>

            <div class="form-field span-2" style="padding-top:0.5rem;border-top:1px solid var(--silver-200);">
              <strong style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--orange-600);">Origin &amp; Destination Route</strong>
            </div>
            <div class="form-field span-2">
              <label class="form-label">Origin Hub Preset (optional helper for map coordinates)</label>
              <select id="sf-origin-preset" class="form-select">${hubPresetOptionsHtml()}</select>
            </div>
            <div class="form-field"><label class="form-label">Origin City <span class="req">*</span></label><input name="origin_city" id="sf-origin-city" class="form-input" required value="${v('origin_city')}" /></div>
            <div class="form-field"><label class="form-label">Origin Country <span class="req">*</span></label><input name="origin_country" id="sf-origin-country" class="form-input" required value="${v('origin_country')}" /></div>
            <div class="form-field"><label class="form-label">Origin Facility</label><input name="origin_facility" class="form-input" value="${v('origin_facility')}" placeholder="e.g., Newark Air Cargo Gateway" /></div>
            <div class="form-field" style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
              <div><label class="form-label">Origin Lat</label><input name="origin_lat" id="sf-origin-lat" type="number" step="any" class="form-input" value="${v('origin_lat')}" /></div>
              <div><label class="form-label">Origin Lng</label><input name="origin_lng" id="sf-origin-lng" type="number" step="any" class="form-input" value="${v('origin_lng')}" /></div>
            </div>

            <div class="form-field span-2">
              <label class="form-label">Destination Hub Preset (optional helper for map coordinates)</label>
              <select id="sf-dest-preset" class="form-select">${hubPresetOptionsHtml()}</select>
            </div>
            <div class="form-field"><label class="form-label">Destination City <span class="req">*</span></label><input name="destination_city" id="sf-dest-city" class="form-input" required value="${v('destination_city')}" /></div>
            <div class="form-field"><label class="form-label">Destination Country <span class="req">*</span></label><input name="destination_country" id="sf-dest-country" class="form-input" required value="${v('destination_country')}" /></div>
            <div class="form-field"><label class="form-label">Destination Facility</label><input name="destination_facility" class="form-input" value="${v('destination_facility')}" placeholder="e.g., London Heathrow Distribution Hub" /></div>
            <div class="form-field" style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
              <div><label class="form-label">Dest Lat</label><input name="destination_lat" id="sf-dest-lat" type="number" step="any" class="form-input" value="${v('destination_lat')}" /></div>
              <div><label class="form-label">Dest Lng</label><input name="destination_lng" id="sf-dest-lng" type="number" step="any" class="form-input" value="${v('destination_lng')}" /></div>
            </div>

            <div class="form-field span-2" style="padding-top:0.5rem;border-top:1px solid var(--silver-200);">
              <strong style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--orange-600);">Package &amp; Schedule</strong>
            </div>
            <div class="form-field span-2"><label class="form-label">Package Description <span class="req">*</span></label><input name="package_description" class="form-input" required value="${v('package_description')}" placeholder="e.g., Industrial electronic assemblies (palletized)" /></div>
            <div class="form-field"><label class="form-label">Weight (kg) <span class="req">*</span></label><input name="weight_kg" type="number" step="0.01" min="0" required class="form-input" value="${v('weight_kg', '1')}" /></div>
            <div class="form-field"><label class="form-label">Package Count</label><input name="package_count" type="number" min="1" class="form-input" value="${v('package_count', '1')}" /></div>
            <div class="form-field"><label class="form-label">Dimensions (L×W×H)</label><input name="dimensions" class="form-input" value="${v('dimensions')}" placeholder="e.g., 120 × 80 × 90 cm" /></div>
            <div class="form-field"><label class="form-label">Service Level</label><input name="service_level" class="form-input" value="${v('service_level', 'Standard International')}" /></div>
            <div class="form-field"><label class="form-label">Booking Date <span class="req">*</span></label><input name="booking_date" type="date" required class="form-input" value="${v('booking_date', todayIso())}" /></div>
            <div class="form-field"><label class="form-label">Estimated Delivery Date <span class="req">*</span></label><input name="estimated_delivery_date" type="date" required class="form-input" value="${v('estimated_delivery_date', todayIso())}" /></div>
            <div class="form-field"><label class="form-label">Declared Value (optional)</label><input name="declared_value" class="form-input" value="${v('declared_value')}" placeholder="e.g., USD 12,500" /></div>
            <div class="form-field"><label class="form-label">Customs Status</label><input name="customs_status" class="form-input" value="${v('customs_status', 'Pending')}" /></div>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="sf-cancel">Cancel</button>
        <button type="submit" form="shipment-form" class="btn btn-primary" id="sf-save">${icon('check', 16)} ${existing ? 'Save Changes' : 'Create Shipment'}</button>
      `,
      onMount(modalRoot, close) {
        modalRoot.querySelector('#sf-cancel')?.addEventListener('click', close);
        modalRoot.querySelector('#sf-regen-btn')?.addEventListener('click', async () => {
          try {
            const res = await api.generateTrackingNumber();
            modalRoot.querySelector('#sf-tracking').value = res.trackingNumber;
          } catch (err) {
            toast(err.message, 'error');
          }
        });

        modalRoot.querySelector('#sf-origin-preset')?.addEventListener('change', (e) => {
          const preset = HUB_PRESETS[e.target.value];
          if (!preset) return;
          modalRoot.querySelector('#sf-origin-city').value = preset.city;
          modalRoot.querySelector('#sf-origin-country').value = preset.country;
          modalRoot.querySelector('#sf-origin-lat').value = preset.lat;
          modalRoot.querySelector('#sf-origin-lng').value = preset.lng;
        });

        modalRoot.querySelector('#sf-dest-preset')?.addEventListener('change', (e) => {
          const preset = HUB_PRESETS[e.target.value];
          if (!preset) return;
          modalRoot.querySelector('#sf-dest-city').value = preset.city;
          modalRoot.querySelector('#sf-dest-country').value = preset.country;
          modalRoot.querySelector('#sf-dest-lat').value = preset.lat;
          modalRoot.querySelector('#sf-dest-lng').value = preset.lng;
        });

        modalRoot.querySelector('#shipment-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const btn = modalRoot.querySelector('#sf-save');
          btn.disabled = true;
          btn.innerHTML = `<span class="spinner"></span> Saving…`;
          const fd = new FormData(e.target);
          const payload = Object.fromEntries(fd.entries());
          try {
            if (existing) {
              await api.updateShipment(existing.id, payload);
              toast(`Updated ${existing.tracking_number}`, 'success');
            } else {
              const res = await api.createShipment(payload);
              toast(`Created shipment ${res.shipment.tracking_number}`, 'success');
            }
            close();
            await loadTab('shipments');
          } catch (err) {
            toast(err.message, 'error');
            btn.disabled = false;
            btn.innerHTML = `${icon('check', 16)} ${existing ? 'Save Changes' : 'Create Shipment'}`;
          }
        });
      }
    });
  }

  async function openShipmentDetailModal(shipmentId) {
    let data;
    try {
      data = await api.getShipment(shipmentId);
    } catch (err) {
      toast(err.message, 'error');
      return;
    }
    const sh = data.shipment;

    openModal({
      title: `Manage Shipment — ${sh.tracking_number}`,
      wide: true,
      bodyHtml: `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding-bottom:1.1rem;border-bottom:1px solid var(--silver-200);margin-bottom:1.25rem;">
          <div>
            ${stageBadge(sh.current_stage_code, sh.current_status)}
            <div style="margin-top:6px;font-size:0.9rem;color:var(--silver-600);">
              <strong>${esc(sh.origin_city)}, ${esc(sh.origin_country)}</strong> → <strong>${esc(sh.destination_city)}, ${esc(sh.destination_country)}</strong> · EDD: ${esc(formatDateOnly(sh.estimated_delivery_date))}
            </div>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a href="/track?number=${encodeURIComponent(sh.tracking_number)}" data-link class="btn btn-outline btn-sm" id="sd-view-public">${icon('eye', 14)} View Public Page</a>
            ${canWrite() ? `<button type="button" class="btn btn-navy btn-sm" id="sd-edit-btn">${icon('edit', 14)} Edit Info</button>` : ''}
            ${canWrite() ? `<button type="button" class="btn btn-outline btn-sm" id="sd-archive-btn">${icon('archive', 14)} ${sh.is_archived ? 'Restore' : 'Archive'}</button>` : ''}
            ${isSuper() ? `<button type="button" class="btn btn-danger btn-sm" id="sd-delete-btn">${icon('trash', 14)} Delete</button>` : ''}
          </div>
        </div>

        ${
          canWrite()
            ? `<div style="background:var(--orange-50);border:1px solid rgba(249,115,22,0.28);border-radius:14px;padding:1.25rem;margin-bottom:1.5rem;">
                <h4 style="margin-bottom:0.85rem;color:var(--navy-900);">Add New Tracking Stage / Milestone Update</h4>
                <form id="add-event-form">
                  <div class="form-grid">
                    <div class="form-field span-2">
                      <label class="form-label">Select Tracking Stage <span class="req">*</span></label>
                      <select name="stage_code" id="ev-stage" class="form-select" required>
                        ${TRACKING_STAGES.map(
                          (st) => `<option value="${st.code}" ${st.code === sh.current_stage_code ? 'selected' : ''}>${st.step}. ${esc(st.label)} — ${esc(st.description)}</option>`
                        ).join('')}
                      </select>
                    </div>
                    <div class="form-field span-2">
                      <label class="form-label">Quick Hub Preset (optional map coordinates)</label>
                      <select id="ev-preset" class="form-select">${hubPresetOptionsHtml()}</select>
                    </div>
                    <div class="form-field"><label class="form-label">Facility / Terminal <span class="req">*</span></label><input name="facility" class="form-input" required placeholder="e.g., Frankfurt Cargo City South" /></div>
                    <div class="form-field"><label class="form-label">Date &amp; Time <span class="req">*</span></label><input name="event_timestamp" type="datetime-local" class="form-input" required value="${nowDatetimeLocal()}" /></div>
                    <div class="form-field"><label class="form-label">City <span class="req">*</span></label><input name="city" id="ev-city" class="form-input" required value="${esc(sh.destination_city)}" /></div>
                    <div class="form-field"><label class="form-label">Country <span class="req">*</span></label><input name="country" id="ev-country" class="form-input" required value="${esc(sh.destination_country)}" /></div>
                    <div class="form-field" style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
                      <div><label class="form-label">Lat (optional)</label><input name="lat" id="ev-lat" type="number" step="any" class="form-input" /></div>
                      <div><label class="form-label">Lng (optional)</label><input name="lng" id="ev-lng" type="number" step="any" class="form-input" /></div>
                    </div>
                    <div class="form-field"><label class="form-label">Update EDD (optional)</label><input name="estimated_delivery_date" type="date" class="form-input" value="${esc(sh.estimated_delivery_date)}" /></div>
                    <div class="form-field span-2"><label class="form-label">Description <span class="req">*</span></label><input name="description" id="ev-desc" class="form-input" required placeholder="Clear shipment status note displayed to customer" /></div>
                  </div>
                  <div style="margin-top:1rem;display:flex;justify-content:flex-end;">
                    <button type="submit" class="btn btn-primary btn-sm" id="ev-submit-btn">${icon('plus', 15)} Publish Milestone Update</button>
                  </div>
                </form>
              </div>`
            : ''
        }

        <!-- Event History -->
        <h4 style="margin-bottom:0.75rem;">Recorded Tracking History (${sh.events.length})</h4>
        <div class="table-wrap" style="margin-bottom:1.5rem;">
          <table class="data-table" style="min-width:560px;">
            <thead><tr><th>Timestamp</th><th>Stage</th><th>Location</th><th>Description</th><th></th></tr></thead>
            <tbody>
              ${sh.events
                .map(
                  (ev) => `
                <tr>
                  <td class="mono" style="font-size:0.78rem;white-space:nowrap;">${esc(formatDateTime(ev.event_timestamp))}</td>
                  <td><strong>${ev.stage_step}. ${esc(ev.stage_label)}</strong></td>
                  <td>${esc(ev.facility)}<div style="font-size:0.75rem;color:var(--silver-500);">${esc(ev.city)}, ${esc(ev.country)}</div></td>
                  <td style="font-size:0.84rem;">${esc(ev.description)}</td>
                  <td>${canWrite() ? `<button type="button" class="btn-ghost btn-sm" data-del-ev="${ev.id}" title="Remove event">${icon('trash', 14)}</button>` : ''}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <!-- Shipment Documents -->
        <h4 style="margin-bottom:0.75rem;">Shipment Documents (${sh.documents.length})</h4>
        ${
          canWrite()
            ? `<form id="upload-doc-form" style="display:flex;gap:0.65rem;flex-wrap:wrap;align-items:center;margin-bottom:1rem;padding:0.9rem;background:var(--silver-50);border:1px solid var(--silver-200);border-radius:12px;">
                <select name="doc_category" class="form-select" style="width:auto;min-width:170px;">
                  <option>Commercial Invoice</option>
                  <option>Bill of Lading</option>
                  <option>Air Waybill</option>
                  <option>Packing List</option>
                  <option>Customs Certificate</option>
                  <option>Proof of Delivery</option>
                </select>
                <input type="file" name="file" required style="flex:1;min-width:200px;font-size:0.85rem;" />
                <button type="submit" class="btn btn-navy btn-sm">${icon('upload', 15)} Upload</button>
              </form>`
            : ''
        }
        <div id="sd-docs-list">
          ${
            sh.documents.length
              ? sh.documents
                  .map(
                    (d) => `
                  <div class="doc-item">
                    <div>
                      <strong style="font-size:0.88rem;color:var(--navy-900);">${esc(d.original_name)}</strong>
                      <div style="font-size:0.76rem;color:var(--silver-500);">${esc(d.doc_category)} · ${(d.size_bytes / 1024).toFixed(1)} KB</div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <a href="/api/admin/documents/${d.id}/download" class="btn btn-outline btn-sm">${icon('download', 14)} Download</a>
                      ${canWrite() ? `<button type="button" class="btn btn-ghost btn-sm" data-del-doc="${d.id}">${icon('trash', 14)}</button>` : ''}
                    </div>
                  </div>`
                  )
                  .join('')
              : `<p style="font-size:0.86rem;color:var(--silver-500);">No documents uploaded for this shipment yet.</p>`
          }
        </div>
      `,
      onMount(modalRoot, close) {
        const stageSelect = modalRoot.querySelector('#ev-stage');
        const descInput = modalRoot.querySelector('#ev-desc');
        if (stageSelect && descInput) {
          const syncDesc = () => {
            const st = TRACKING_STAGES.find((t) => t.code === stageSelect.value);
            if (st) descInput.value = st.description;
          };
          syncDesc();
          stageSelect.addEventListener('change', syncDesc);
        }

        modalRoot.querySelector('#ev-preset')?.addEventListener('change', (e) => {
          const p = HUB_PRESETS[e.target.value];
          if (!p) return;
          modalRoot.querySelector('#ev-city').value = p.city;
          modalRoot.querySelector('#ev-country').value = p.country;
          modalRoot.querySelector('#ev-lat').value = p.lat;
          modalRoot.querySelector('#ev-lng').value = p.lng;
        });

        modalRoot.querySelector('#sd-view-public')?.addEventListener('click', () => close());

        modalRoot.querySelector('#sd-edit-btn')?.addEventListener('click', () => {
          close();
          openShipmentFormModal(sh);
        });

        modalRoot.querySelector('#sd-archive-btn')?.addEventListener('click', async () => {
          try {
            await api.updateShipment(sh.id, { is_archived: !sh.is_archived });
            toast(sh.is_archived ? 'Shipment restored' : 'Shipment archived', 'success');
            close();
            await loadTab('shipments');
          } catch (err) {
            toast(err.message, 'error');
          }
        });

        modalRoot.querySelector('#sd-delete-btn')?.addEventListener('click', async () => {
          if (!confirm(`Permanently delete ${sh.tracking_number} and all its history and documents? This cannot be undone.`)) return;
          try {
            await api.deleteShipment(sh.id);
            toast(`Deleted ${sh.tracking_number}`, 'success');
            close();
            await loadTab('shipments');
          } catch (err) {
            toast(err.message, 'error');
          }
        });

        modalRoot.querySelector('#add-event-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const btn = modalRoot.querySelector('#ev-submit-btn');
          btn.disabled = true;
          const payload = Object.fromEntries(new FormData(e.target).entries());
          if (payload.event_timestamp && payload.event_timestamp.length === 16) {
            payload.event_timestamp = new Date(payload.event_timestamp).toISOString();
          }
          try {
            await api.addTrackingEvent(sh.id, payload);
            toast('Tracking milestone published and live!', 'success');
            await loadTab('shipments');
            openShipmentDetailModal(sh.id);
          } catch (err) {
            toast(err.message, 'error');
            btn.disabled = false;
          }
        });

        modalRoot.querySelectorAll('[data-del-ev]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Remove this tracking event from history?')) return;
            try {
              await api.deleteTrackingEvent(sh.id, Number(btn.dataset.delEv));
              toast('Event removed', 'info');
              await loadTab('shipments');
              openShipmentDetailModal(sh.id);
            } catch (err) {
              toast(err.message, 'error');
            }
          });
        });

        modalRoot.querySelector('#upload-doc-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          try {
            await api.uploadDocument(sh.id, fd);
            toast('Document uploaded securely', 'success');
            openShipmentDetailModal(sh.id);
          } catch (err) {
            toast(err.message, 'error');
          }
        });

        modalRoot.querySelectorAll('[data-del-doc]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Delete this document permanently?')) return;
            try {
              await api.deleteDocument(Number(btn.dataset.delDoc));
              toast('Document deleted', 'info');
              openShipmentDetailModal(sh.id);
            } catch (err) {
              toast(err.message, 'error');
            }
          });
        });
      }
    });
  }

  function renderCustomers() {
    renderShell(`
      <div class="admin-topbar">
        <div>
          <h1>Customer Directory</h1>
          <p style="font-size:0.9rem;">Manage shipper and consignee profiles stored in the database.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="add-customer-btn">${icon('plus', 16)} Add Customer</button>
      </div>

      <div class="admin-panel">
        <div class="admin-toolbar">
          <input type="search" id="cust-search" class="form-input search-grow" value="${esc(state.search)}" placeholder="Search name, company, email, country…" />
          <button type="button" class="btn btn-navy btn-sm" id="cust-search-btn">${icon('search', 15)} Search</button>
        </div>
        ${
          state.customers.length
            ? `<div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Name</th><th>Company</th><th>Contact</th><th>Location</th><th>Actions</th></tr></thead>
                  <tbody>
                    ${state.customers
                      .map(
                        (c) => `
                      <tr>
                        <td><strong>${esc(c.full_name)}</strong></td>
                        <td>${esc(c.company || '—')}</td>
                        <td>${esc(c.email || '—')}<div style="font-size:0.78rem;color:var(--silver-500);">${esc(c.phone || '')}</div></td>
                        <td>${esc([c.city, c.country].filter(Boolean).join(', ') || '—')}</td>
                        <td>
                          <button type="button" class="btn btn-outline btn-sm" data-edit-cust="${c.id}">${icon('edit', 14)}</button>
                          ${isSuper() ? `<button type="button" class="btn btn-ghost btn-sm" data-del-cust="${c.id}">${icon('trash', 14)}</button>` : ''}
                        </td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<div class="empty-state">${icon('users', 40)}<h3>No customers recorded</h3><p>Add frequent shippers or recipients for easy reference.</p></div>`
        }
      </div>
    `);

    document.getElementById('cust-search-btn')?.addEventListener('click', () => {
      state.search = document.getElementById('cust-search')?.value.trim() || '';
      loadTab('customers');
    });
    document.getElementById('add-customer-btn')?.addEventListener('click', () => openCustomerModal());
    root.querySelectorAll('[data-edit-cust]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = state.customers.find((x) => x.id === Number(b.dataset.editCust));
        if (c) openCustomerModal(c);
      });
    });
    root.querySelectorAll('[data-del-cust]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!confirm('Delete this customer record?')) return;
        try {
          await api.deleteCustomer(Number(b.dataset.delCust));
          toast('Customer deleted', 'info');
          loadTab('customers');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    });
  }

  function openCustomerModal(existing = null) {
    const v = (k) => esc(existing?.[k] || '');
    openModal({
      title: existing ? 'Edit Customer' : 'Add Customer',
      bodyHtml: `
        <form id="cust-form">
          <div class="form-grid">
            <div class="form-field"><label class="form-label">Full Name <span class="req">*</span></label><input name="full_name" class="form-input" required value="${v('full_name')}" /></div>
            <div class="form-field"><label class="form-label">Company</label><input name="company" class="form-input" value="${v('company')}" /></div>
            <div class="form-field"><label class="form-label">Email</label><input name="email" type="email" class="form-input" value="${v('email')}" /></div>
            <div class="form-field"><label class="form-label">Phone</label><input name="phone" class="form-input" value="${v('phone')}" /></div>
            <div class="form-field"><label class="form-label">City</label><input name="city" class="form-input" value="${v('city')}" /></div>
            <div class="form-field"><label class="form-label">Country</label><input name="country" class="form-input" value="${v('country')}" /></div>
            <div class="form-field span-2"><label class="form-label">Address</label><input name="address" class="form-input" value="${v('address')}" /></div>
            <div class="form-field span-2"><label class="form-label">Notes</label><textarea name="notes" class="form-textarea">${v('notes')}</textarea></div>
          </div>
        </form>
      `,
      footerHtml: `<button type="button" class="btn btn-outline" id="cm-cancel">Cancel</button><button type="submit" form="cust-form" class="btn btn-primary">${icon('check', 15)} Save</button>`,
      onMount(mRoot, close) {
        mRoot.querySelector('#cm-cancel')?.addEventListener('click', close);
        mRoot.querySelector('#cust-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          try {
            if (existing) await api.updateCustomer(existing.id, payload);
            else await api.createCustomer(payload);
            toast('Customer saved', 'success');
            close();
            loadTab('customers');
          } catch (err) {
            toast(err.message, 'error');
          }
        });
      }
    });
  }

  function renderInquiries() {
    renderShell(`
      <div class="admin-topbar">
        <div>
          <h1>Customer Enquiries &amp; Quote Requests</h1>
          <p style="font-size:0.9rem;">All public Contact Us, Support, and Shipment Enquiry form submissions.</p>
        </div>
      </div>
      <div class="admin-panel">
        ${
          state.inquiries.length
            ? `<div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Ref / Date</th><th>From</th><th>Type / Tracking</th><th>Subject &amp; Message</th><th>Status</th></tr></thead>
                  <tbody>
                    ${state.inquiries
                      .map(
                        (q) => `
                      <tr>
                        <td style="white-space:nowrap;">
                          <strong class="mono">GFL-INQ-${String(q.id).padStart(5, '0')}</strong>
                          <div style="font-size:0.74rem;color:var(--silver-500);">${esc(formatDateTime(q.created_at))}</div>
                        </td>
                        <td><strong>${esc(q.name)}</strong><div style="font-size:0.78rem;color:var(--silver-500);">${esc(q.email)}</div></td>
                        <td>
                          <span class="badge badge-navy">${esc(q.type.replace('_', ' '))}</span>
                          ${q.tracking_number ? `<div class="mono" style="font-size:0.76rem;margin-top:4px;">${esc(q.tracking_number)}</div>` : ''}
                        </td>
                        <td style="max-width:340px;">
                          <strong>${esc(q.subject)}</strong>
                          <div style="font-size:0.82rem;color:var(--silver-600);margin-top:3px;">${esc(q.message)}</div>
                        </td>
                        <td>
                          <select class="form-select" data-inq-status="${q.id}" style="min-width:135px;padding:0.45rem 0.65rem;font-size:0.82rem;">
                            <option value="new" ${q.status === 'new' ? 'selected' : ''}>New</option>
                            <option value="in_progress" ${q.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                            <option value="resolved" ${q.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                          </select>
                        </td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<div class="empty-state">${icon('inbox', 40)}<h3>No enquiries yet</h3><p>Customer submissions from the Contact and Support pages will appear here automatically.</p></div>`
        }
      </div>
    `);

    root.querySelectorAll('[data-inq-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api.updateInquiry(Number(sel.dataset.inqStatus), sel.value);
          toast('Enquiry status updated', 'success');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    });
  }

  function renderUsers() {
    renderShell(`
      <div class="admin-topbar">
        <div>
          <h1>Staff Accounts &amp; Role-Based Access</h1>
          <p style="font-size:0.9rem;">super_admin (full access) · operations (shipments &amp; events) · support (view + enquiries).</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="add-user-btn">${icon('plus', 16)} Add Staff Account</button>
      </div>
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.users
                .map(
                  (u) => `
                <tr>
                  <td><strong>${esc(u.name)}</strong></td>
                  <td>${esc(u.email)}</td>
                  <td><span class="badge badge-navy">${esc(u.role)}</span></td>
                  <td>${u.is_active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-danger">Disabled</span>'}</td>
                  <td style="font-size:0.8rem;color:var(--silver-500);">${u.last_login_at ? esc(formatDateTime(u.last_login_at)) : 'Never'}</td>
                  <td>
                    ${u.id !== state.user.id ? `<button type="button" class="btn btn-outline btn-sm" data-toggle-user="${u.id}" data-active="${u.is_active}">${u.is_active ? 'Disable' : 'Enable'}</button>` : '<span style="font-size:0.78rem;color:var(--silver-400);">Current User</span>'}
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    document.getElementById('add-user-btn')?.addEventListener('click', () => {
      openModal({
        title: 'Create Staff Account',
        bodyHtml: `
          <form id="user-form">
            <div class="form-grid">
              <div class="form-field"><label class="form-label">Full Name <span class="req">*</span></label><input name="name" class="form-input" required /></div>
              <div class="form-field"><label class="form-label">Role <span class="req">*</span></label>
                <select name="role" class="form-select">
                  <option value="operations">operations</option>
                  <option value="support">support</option>
                  <option value="super_admin">super_admin</option>
                </select>
              </div>
              <div class="form-field span-2"><label class="form-label">Email <span class="req">*</span></label><input name="email" type="email" class="form-input" required /></div>
              <div class="form-field span-2"><label class="form-label">Temporary Password <span class="req">*</span></label><input name="password" type="password" minlength="10" class="form-input" required placeholder="At least 10 characters" /></div>
            </div>
          </form>
        `,
        footerHtml: `<button type="button" class="btn btn-outline" id="uf-cancel">Cancel</button><button type="submit" form="user-form" class="btn btn-primary">Create Account</button>`,
        onMount(mRoot, close) {
          mRoot.querySelector('#uf-cancel')?.addEventListener('click', close);
          mRoot.querySelector('#user-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.createUser(Object.fromEntries(new FormData(e.target).entries()));
              toast('Staff account created', 'success');
              close();
              loadTab('users');
            } catch (err) {
              toast(err.message, 'error');
            }
          });
        }
      });
    });

    root.querySelectorAll('[data-toggle-user]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const active = btn.dataset.active === '1';
        try {
          await api.updateUser(Number(btn.dataset.toggleUser), { is_active: !active });
          toast('Account status updated', 'success');
          loadTab('users');
        } catch (err) {
          toast(err.message, 'error');
        }
      });
    });
  }

  function renderAuditLogs() {
    renderShell(`
      <div class="admin-topbar">
        <div>
          <h1>Security &amp; Operations Audit Log</h1>
          <p style="font-size:0.9rem;">Immutable record of authentication, shipment creation, milestone updates, and document handling.</p>
        </div>
      </div>
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Summary</th></tr></thead>
            <tbody>
              ${state.auditLogs
                .map(
                  (l) => `
                <tr>
                  <td class="mono" style="font-size:0.78rem;white-space:nowrap;">${esc(formatDateTime(l.created_at))}</td>
                  <td>${esc(l.user_email)}</td>
                  <td><span class="badge badge-silver">${esc(l.action)}</span></td>
                  <td class="mono" style="font-size:0.8rem;">${esc(l.entity_id || '—')}</td>
                  <td>${esc(l.summary)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);
  }

  // Bootstrap admin session
  (async () => {
    try {
      const me = await api.me();
      state.user = me.user;
      await loadTab('overview');
    } catch {
      try {
        const status = await api.authStatus();
        renderAuthScreen(Boolean(status.needsSetup));
      } catch (err) {
        root.className = 'admin-auth-page';
        root.innerHTML = `<div class="admin-auth-card"><div class="alert alert-error">${icon('alert', 19)} <span>Unable to reach backend API. Ensure the Node.js server is running via <code>npm start</code>.</span></div></div>`;
      }
    }
  })();

  return () => {};
}
