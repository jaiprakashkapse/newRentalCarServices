/**
 * auth.js — Authentication & session management
 * Handles user registration, login, logout, and route guards.
 */

const Auth = {

  // ── Registration ──────────────────────────────────────────
  register(name, email, password, phone) {
    // Validate inputs
    if (!name || !email || !password)
      return { ok: false, msg: 'All fields are required.' };
    if (!Validate.email(email))
      return { ok: false, msg: 'Please enter a valid email address.' };
    if (!Validate.password(password))
      return { ok: false, msg: 'Password must be at least 6 characters.' };
    if (DB.getUserByEmail(email))
      return { ok: false, msg: 'An account with this email already exists.' };

    // Create user object
    const user = {
      id:       'user_' + Date.now(),
      name:     name.trim(),
      email:    email.toLowerCase().trim(),
      password: password,          // NOTE: In production, hash this!
      phone:    phone || '',
      role:     'customer',
      joinedAt: new Date().toISOString()
    };

    DB.addUser(user);
    return { ok: true, user };
  },

  // ── Login ─────────────────────────────────────────────────
  login(email, password) {
    if (!email || !password)
      return { ok: false, msg: 'Email and password are required.' };

    const user = DB.getUserByEmail(email);
    if (!user)
      return { ok: false, msg: 'No account found with this email.' };
    if (user.password !== password)
      return { ok: false, msg: 'Incorrect password. Please try again.' };

    // Store session (without password)
    const session = { ...user };
    delete session.password;
    DB.setSession(session);

    return { ok: true, user: session };
  },

  // ── Admin Login ───────────────────────────────────────────
  adminLogin(email, password) {
    // Hardcoded admin credentials (as per spec)
    const ADMIN_EMAIL = 'admin@drive.com';
    const ADMIN_PASS  = 'admin123';

    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      const adminUser = DB.getUserByEmail(ADMIN_EMAIL);
      if (adminUser) {
        const session = { ...adminUser };
        delete session.password;
        DB.setSession(session);
        return { ok: true, user: session };
      }
    }

    // Also allow registered users with admin role
    const result = this.login(email, password);
    if (result.ok && result.user.role === 'admin') return result;

    return { ok: false, msg: 'Invalid admin credentials.' };
  },

  // ── Logout ────────────────────────────────────────────────
  logout() {
    DB.clearSession();
    window.location.href = 'index.html';
  },

  // ── Route Guards ─────────────────────────────────────────
  /** Redirect to login if not authenticated */
  requireLogin() {
    if (!DB.isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  /** Redirect to home if not admin */
  requireAdmin() {
    if (!DB.isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    if (!DB.isAdmin()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  /** Redirect to dashboard if already logged in */
  redirectIfLoggedIn() {
    if (DB.isLoggedIn()) {
      window.location.href = 'index.html';
    }
  }
};


// ── Input Validation Helpers ──────────────────────────────────
const Validate = {
  email(e)    { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); },
  password(p) { return p && p.length >= 6; },
  phone(p)    { return !p || /^[\d\s\+\-]{7,15}$/.test(p); },
  required(v) { return v !== undefined && v !== null && String(v).trim() !== ''; },
  dateRange(start, end) {
    const s = new Date(start), e = new Date(end);
    return s < e;
  }
};