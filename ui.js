/**
 * ui.js — UI utility library
 * Toast notifications, modal management, and component renderers.
 */

// ── Toast Notifications ───────────────────────────────────────
const Toast = {
  container: null,

  init() {
    if (!document.getElementById('toast-container')) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('toast-container');
    }
  },

  show(message, type = 'info', duration = 3500) {
    if (!this.container) this.init();

    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${message}`;

    this.container.appendChild(toast);

    // Auto-remove
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(msg) { this.show(msg, 'success'); },
  error(msg)   { this.show(msg, 'error'); },
  info(msg)    { this.show(msg, 'info'); }
};


// ── Modal Manager ─────────────────────────────────────────────
const Modal = {
  open(contentHTML, onClose) {
    // Remove existing modals
    this.close();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'active-modal';

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = contentHTML;
    overlay.appendChild(modal);

    // Close on backdrop click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        this.close();
        if (onClose) onClose();
      }
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Wire close button
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.close();
        if (onClose) onClose();
      });
    }

    return modal;
  },

  close() {
    const existing = document.getElementById('active-modal');
    if (existing) existing.remove();
    document.body.style.overflow = '';
  }
};


// ── Car Card Renderer ─────────────────────────────────────────
function renderCarCard(car, onBook) {
  const available = car.available;
  //const price = Booking.formatCurrency(car.pricePerDay);
  const price = (typeof Booking !== 'undefined')
  ? Booking.formatCurrency(car.pricePerDay)
  : '₹' + car.pricePerDay.toLocaleString('en-IN');

  const card = document.createElement('div');
  card.className = 'card car-card';
  card.innerHTML = `
    <div class="car-card-img">
      ${car.imageUrl
        ? `<img src="${car.imageUrl}" alt="${car.make} ${car.model}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
        : ''}
      <div class="car-card-emoji-fallback" style="display:${car.imageUrl ? 'none' : 'flex'}">
        ${car.emoji || '🚗'}
      </div>
    </div>
    <div class="car-card-body">
      <div class="car-card-header">
        <div>
          <div class="label">${car.make}</div>
          <div class="car-card-title">${car.model} <span style="opacity:0.4;font-size:0.85rem">${car.year}</span></div>
        </div>
        <span class="badge ${available ? 'badge-available' : 'badge-booked'}">
          ${available ? 'Available' : 'Unavailable'}
        </span>
      </div>
      <div class="car-card-meta">
        <span>🪑 ${car.seats} Seats</span>
        <span>⚙️ ${car.transmission}</span>
        <span>⛽ ${car.fuel}</span>
        <span>📍 ${car.mileage}</span>
      </div>
      <div class="car-card-footer">
        <div>
          <div class="car-price">${price} <span>/ day</span></div>
          <div class="label mt-4">${car.category}</div>
        </div>
        <button class="btn btn-primary btn-sm" ${available ? '' : 'disabled'}>
          ${available ? 'Book Now' : 'Unavailable'}
        </button>
      </div>
    </div>
  `;

  // Click anywhere to open detail
  card.addEventListener('click', () => onBook && onBook(car));
  return card;
}


// ── Booking Row Renderer (for history tables) ─────────────────
function renderBookingRow(booking, actions = []) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td><span class="font-mono" style="color:var(--accent)">${booking.id}</span></td>
    <td>${booking.imageUrl || '🚗'} ${booking.carName}</td>
    <td>${Booking.formatDate(booking.pickupDate)}</td>
    <td>${Booking.formatDate(booking.returnDate)}</td>
    <td>${booking.days} day${booking.days > 1 ? 's' : ''}</td>
    <td class="font-mono">${Booking.formatCurrency(booking.totalAmount)}</td>
    <td><span class="badge ${Booking.statusColor(booking.status)}">${booking.status}</span></td>
    <td>
      <div class="td-actions">
        ${actions.map(a => `<button class="btn btn-sm ${a.cls}" data-action="${a.action}" data-id="${booking.id}">${a.label}</button>`).join('')}
      </div>
    </td>
  `;
  return tr;
}


// ── Car Form Builder (Admin) ───────────────────────────────────
function buildCarFormHTML(car = {}) {
  const isEdit = !!car.id;
  return `
    <div class="modal-header">
      <h2>${isEdit ? 'Edit Car' : 'Add New Car'}</h2>
      <button class="modal-close">✕</button>
    </div>
    <div class="modal-body">
      <div class="form-row">
        <div class="form-group">
          <label>Make / Brand</label>
          <input id="fm-make" type="text" value="${car.make||''}" placeholder="e.g. BMW">
        </div>
        <div class="form-group">
          <label>Model</label>
          <input id="fm-model" type="text" value="${car.model||''}" placeholder="e.g. 5 Series">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Year</label>
          <input id="fm-year" type="number" value="${car.year||2023}" min="2000" max="2025">
        </div>
        <div class="form-group">
          <label>Price Per Day (₹)</label>
          <input id="fm-price" type="number" value="${car.pricePerDay||1000}" min="100">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Category</label>
          <select id="fm-category">
            ${['Sedan','SUV','Luxury','Hatchback','MUV','Coupe'].map(c =>
              `<option value="${c}" ${car.category===c?'selected':''}>${c}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Transmission</label>
          <select id="fm-transmission">
            ${['Automatic','Manual','CVT','DCT','AMT'].map(t =>
              `<option value="${t}" ${car.transmission===t?'selected':''}>${t}</option>`
            ).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Fuel Type</label>
          <select id="fm-fuel">
            ${['Petrol','Diesel','Electric','Hybrid','CNG'].map(f =>
              `<option value="${f}" ${car.fuel===f?'selected':''}>${f}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Seats</label>
          <input id="fm-seats" type="number" value="${car.seats||5}" min="2" max="9">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mileage</label>
          <input id="fm-mileage" type="text" value="${car.mileage||''}" placeholder="e.g. 15 kmpl">
        </div>
        <div class="form-group">
          <label>Color</label>
          <input id="fm-color" type="text" value="${car.color||''}" placeholder="e.g. Pearl White">
        </div>
      </div>
      <div class="form-group">
        <label>Emoji / Icon</label>
        <input id="fm-emoji" type="text" value="${car.emoji||'🚗'}" maxlength="2">
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea id="fm-desc" rows="3" style="resize:vertical">${car.description||''}</textarea>
      </div>
      <div class="form-group">
        <label>Features (comma-separated)</label>
        <input id="fm-features" type="text" value="${(car.features||[]).join(', ')}" placeholder="GPS, AC, Sunroof...">
      </div>
      <div class="form-group">
        <label>Availability</label>
        <select id="fm-available">
          <option value="true"  ${car.available!==false?'selected':''}>Available</option>
          <option value="false" ${car.available===false?'selected':''}>Unavailable</option>
        </select>
      </div>
      <div class="flex gap-8" style="justify-content:flex-end;margin-top:8px">
        <button class="btn btn-outline modal-close">Cancel</button>
        <button class="btn btn-primary" id="fm-submit">${isEdit ? 'Save Changes' : 'Add Car'}</button>
      </div>
    </div>
  `;
}


// ── Nav Updater ───────────────────────────────────────────────
function updateNav() {
  const session = DB.getSession();
  const navActions = document.getElementById('nav-actions');
  if (!navActions) return;

  if (session) {
    const initials = session.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    navActions.innerHTML = `
      <div class="user-chip">
        <div class="avatar">${initials}</div>
        <span>${session.name.split(' ')[0]}</span>
      </div>
      ${session.role === 'admin' ? '<a href="admin.html" class="btn btn-outline btn-sm">Admin</a>' : ''}
      <button class="btn btn-ghost btn-sm" onclick="Auth.logout()">Sign Out</button>
    `;
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="btn btn-ghost btn-sm">Sign In</a>
      <a href="register.html" class="btn btn-primary btn-sm">Get Started</a>
    `;
  }
}


// ── Format helpers exposed globally ───────────────────────────
function fmtDate(d) { return Booking.formatDate(d); }
function fmtCur(n)  { return Booking.formatCurrency(n); }


// ── Auto-init toast container on load ─────────────────────────
document.addEventListener('DOMContentLoaded', () => Toast.init());