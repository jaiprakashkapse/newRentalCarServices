/**
 * storage.js — localStorage abstraction layer
 * Acts as the "database" for the entire application.
 * Keys: drive_users, drive_cars, drive_bookings, drive_session
 */

const DB = {
  // ── Keys ──────────────────────────────────────────────
  USERS:    'drive_users',
  CARS:     'drive_cars',
  BOOKINGS: 'drive_bookings',
  SESSION:  'drive_session',

  // ── Generic helpers ───────────────────────────────────
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  },
  getObj(key) {
    try { return JSON.parse(localStorage.getItem(key)) || null; }
    catch { return null; }
  },
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  },

  // ── Users ─────────────────────────────────────────────
  getUsers()         { return this.get(this.USERS); },
  saveUsers(users)   { this.set(this.USERS, users); },
  getUserById(id)    { return this.getUsers().find(u => u.id === id) || null; },
  getUserByEmail(e)  { return this.getUsers().find(u => u.email === e.toLowerCase()) || null; },
  addUser(user)      { const users = this.getUsers(); users.push(user); this.saveUsers(users); },
  updateUser(updated) {
    const users = this.getUsers().map(u => u.id === updated.id ? updated : u);
    this.saveUsers(users);
  },

  // ── Cars ──────────────────────────────────────────────
  getCars()           { return this.get(this.CARS); },
  saveCars(cars)      { this.set(this.CARS, cars); },
  getCarById(id)      { return this.getCars().find(c => c.id === id) || null; },
  addCar(car)         { const cars = this.getCars(); cars.push(car); this.saveCars(cars); },
  updateCar(updated)  {
    const cars = this.getCars().map(c => c.id === updated.id ? updated : c);
    this.saveCars(cars);
  },
  deleteCar(id)       { this.saveCars(this.getCars().filter(c => c.id !== id)); },

  // ── Bookings ──────────────────────────────────────────
  getBookings()           { return this.get(this.BOOKINGS); },
  saveBookings(b)         { this.set(this.BOOKINGS, b); },
  getBookingById(id)      { return this.getBookings().find(b => b.id === id) || null; },
  getBookingsByUser(uid)  { return this.getBookings().filter(b => b.userId === uid); },
  getBookingsByCar(cid)   { return this.getBookings().filter(b => b.carId === cid); },
  addBooking(booking)     { const b = this.getBookings(); b.push(booking); this.saveBookings(b); },
  updateBooking(updated)  {
    const b = this.getBookings().map(bk => bk.id === updated.id ? updated : bk);
    this.saveBookings(b);
  },
  cancelBooking(id)       {
    const b = this.getBookings().map(bk => bk.id === id ? { ...bk, status: 'cancelled' } : bk);
    this.saveBookings(b);
  },

  // ── Session ───────────────────────────────────────────
  getSession()            { return this.getObj(this.SESSION); },
  setSession(user)        { this.set(this.SESSION, user); },
  clearSession()          { localStorage.removeItem(this.SESSION); },
  isLoggedIn()            { return !!this.getSession(); },
  isAdmin()               { return this.getSession()?.role === 'admin'; },
};


/**
 * initSampleData — seeds localStorage with demo cars & users
 * Only runs once (checks if already seeded)
 */
function initSampleData() {
  // Guard: don't re-seed
  if (localStorage.getItem('drive_seeded')) return;

  // ── Sample Cars ──────────────────────────────────────
  const cars = [
    {
      id: 'car_001',
      make: 'BMW', model: '5 Series', year: 2023,
      category: 'Luxury', transmission: 'Automatic',
      seats: 5, fuel: 'Petrol',
      pricePerDay: 4500,
      available: true,
      mileage: '12 kmpl',
      color: 'Alpine White',
      description: 'The BMW 5 Series redefines executive travel with its powerful inline-six engine, luxurious cabin, and cutting-edge driver assistance systems.',
      features: ['Leather Seats', 'Sunroof', 'GPS Navigation', 'Heated Seats', 'Parking Sensors', 'Apple CarPlay'],
      emoji: '🚗',
      imageUrl: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80'
    },
    {
      id: 'car_002',
      make: 'Mercedes-Benz', model: 'C-Class', year: 2023,
      category: 'Luxury', transmission: 'Automatic',
      seats: 5, fuel: 'Diesel',
      pricePerDay: 4200,
      available: true,
      mileage: '15 kmpl',
      color: 'Obsidian Black',
      description: 'The C-Class delivers an exceptional blend of performance and luxury, featuring AMG styling elements and a plush interior.',
      features: ['MBUX Infotainment', 'LED Headlights', 'Ambient Lighting', 'Blind Spot Assist', 'Wireless Charging', 'Burmester Sound'],
      emoji: '🚘',
      imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&q=80'
    },
    {
      id: 'car_003',
      make: 'Audi', model: 'A6', year: 2022,
      category: 'Luxury', transmission: 'Automatic',
      seats: 5, fuel: 'Petrol',
      pricePerDay: 3800,
      available: true,
      mileage: '13 kmpl',
      color: 'Mythos Black',
      description: 'The Audi A6 combines progressive design with quattro all-wheel-drive performance, offering a supremely refined driving experience.',
      features: ['Virtual Cockpit', 'Quattro AWD', 'Matrix LED', 'Bang & Olufsen', 'Massage Seats', 'Heads-Up Display'],
      emoji: '🏎️',
      imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&q=80&fit=crop'
    },
    {
      id: 'car_004',
      make: 'Toyota', model: 'Fortuner', year: 2023,
      category: 'SUV', transmission: 'Automatic',
      seats: 7, fuel: 'Diesel',
      pricePerDay: 2800,
      available: true,
      mileage: '14 kmpl',
      color: 'Phantom Brown',
      description: 'The Toyota Fortuner is the quintessential family SUV, combining rugged off-road capability with comfortable on-road dynamics.',
      features: ['7-Seater', '4WD', 'Rear Camera', 'Auto Climate', 'Android Auto', 'Roof Rails'],
      emoji: '🛻',
      imageUrl: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=600&q=80'
    },
    {
      id: 'car_005',
      make: 'Honda', model: 'City', year: 2023,
      category: 'Sedan', transmission: 'CVT',
      seats: 5, fuel: 'Petrol',
      pricePerDay: 1500,
      available: true,
      mileage: '18 kmpl',
      color: 'Lunar Silver',
      description: 'The Honda City remains India\'s most beloved sedan with its refined 1.5L engine, spacious cabin, and excellent fuel efficiency.',
      features: ['Honda Sensing', 'LaneWatch', 'LED Lights', 'Sunroof', 'One-Touch Tumble', 'Fast Charging'],
      emoji: '🚙',
      imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&q=80'
    },
    {
      id: 'car_006',
      make: 'Mahindra', model: 'XUV700', year: 2023,
      category: 'SUV', transmission: 'Automatic',
      seats: 7, fuel: 'Diesel',
      pricePerDay: 2200,
      available: true,
      mileage: '16 kmpl',
      color: 'Red Rage',
      description: 'The XUV700 is a feature-rich SUV offering ADAS technology, a panoramic sunroof and powerful turbocharged engine at an incredible value.',
      features: ['ADAS Level 2', 'Panoramic Sunroof', 'Sony 3D Sound', 'AWD Option', 'Wireless Charging', 'Smart Door Handles'],
      emoji: '🚐',
      imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80'
    },
    {
      id: 'car_007',
      make: 'Hyundai', model: 'Creta', year: 2024,
      category: 'SUV', transmission: 'DCT',
      seats: 5, fuel: 'Petrol',
      pricePerDay: 1800,
      available: true,
      mileage: '17 kmpl',
      color: 'Titan Grey',
      description: 'The all-new Hyundai Creta features a bold new design language, panoramic display, and a host of convenience technologies.',
      features: ['Panoramic Display', 'Level 2 ADAS', 'Bose 8-Speaker', 'Ventilated Seats', 'OTA Updates', 'Multi-Drive Modes'],
      emoji: '🚗',
      imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&q=80'
    },
    {
      id: 'car_008',
      make: 'Maruti', model: 'Swift', year: 2024,
      category: 'Hatchback', transmission: 'AMT',
      seats: 5, fuel: 'Petrol',
      pricePerDay: 900,
      available: true,
      mileage: '22 kmpl',
      color: 'Opus Blue',
      description: 'The new-generation Swift offers sporty styling, a frugal Z-series engine and nimble dynamics perfect for city commuting.',
      features: ['9-Inch Infotainment', 'Suzuki Connect', 'Auto AC', 'Rear Wiper', 'Speed Alert', 'USB-C Charging'],
      emoji: '🚗',
      imageUrl: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80'
    }
  ];

  // ── Sample Admin User ────────────────────────────────
  const users = [
    {
      id: 'user_admin',
      name: 'Admin',
      email: 'admin@drive.com',
      password: 'admin123',     // In production: use hashed passwords
      role: 'admin',
      phone: '+91 99999 00000',
      joinedAt: new Date().toISOString()
    }
  ];

  DB.saveCars(cars);
  DB.saveUsers(users);
  localStorage.setItem('drive_seeded', '1');
  console.log('[Drive] Sample data seeded.');
}