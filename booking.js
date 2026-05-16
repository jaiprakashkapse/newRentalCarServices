/**
 * booking.js — Booking engine
 * Handles availability checks, pricing calculations, and booking creation.
 */

const Booking = {

  // ── Availability Check ────────────────────────────────────
  /**
   * Checks if a car is available for a given date range.
   * Looks at all non-cancelled bookings for that car.
   */
  isAvailable(carId, pickupDate, returnDate) {
    const car = DB.getCarById(carId);
    if (!car || !car.available) return false;

    const newStart = new Date(pickupDate);
    const newEnd   = new Date(returnDate);

    // Get active bookings for this car
    const activeBookings = DB.getBookingsByCar(carId)
      .filter(b => b.status !== 'cancelled');

    // Check for date overlap with each booking
    for (const booking of activeBookings) {
      const existStart = new Date(booking.pickupDate);
      const existEnd   = new Date(booking.returnDate);

      // Overlap condition: new start < existing end AND new end > existing start
      if (newStart < existEnd && newEnd > existStart) {
        return false;
      }
    }
    return true;
  },

  // ── Pricing ───────────────────────────────────────────────
  /**
   * Calculates total booking cost.
   * Breakdown: base fare + 18% GST + ₹200 service fee
   */
  calculatePrice(pricePerDay, pickupDate, returnDate) {
    const start    = new Date(pickupDate);
    const end      = new Date(returnDate);
    const msPerDay = 1000 * 60 * 60 * 24;
    const days     = Math.max(1, Math.ceil((end - start) / msPerDay));

    const baseFare    = pricePerDay * days;
    const serviceFee  = 200;
    const gst         = Math.round(baseFare * 0.18);
    const total       = baseFare + gst + serviceFee;

    return { days, baseFare, gst, serviceFee, total };
  },

  // ── Create Booking ────────────────────────────────────────
  /**
   * Creates a new booking and stores it.
   * Returns { ok, booking } or { ok, msg } on failure.
   */
  create({ carId, userId, pickupDate, returnDate, pickupTime, returnTime, paymentMethod, cardLast4 }) {
    // Validate dates
    if (!pickupDate || !returnDate)
      return { ok: false, msg: 'Please select pickup and return dates.' };
    if (new Date(pickupDate) >= new Date(returnDate))
      return { ok: false, msg: 'Return date must be after pickup date.' };
    if (new Date(pickupDate) < new Date(new Date().setHours(0,0,0,0)))
      return { ok: false, msg: 'Pickup date cannot be in the past.' };

    // Availability check
    if (!this.isAvailable(carId, pickupDate, returnDate))
      return { ok: false, msg: 'This car is not available for the selected dates.' };

    const car    = DB.getCarById(carId);
    const user   = DB.getUserById(userId);
    const price  = this.calculatePrice(car.pricePerDay, pickupDate, returnDate);

    const booking = {
      id:            'BK' + Date.now(),
      carId,
      userId,
      carName:       `${car.year} ${car.make} ${car.model}`,
      carEmoji:      car.emoji,
      userName:      user.name,
      userEmail:     user.email,
      pickupDate,
      returnDate,
      pickupTime:    pickupTime || '10:00',
      returnTime:    returnTime || '10:00',
      days:          price.days,
      pricePerDay:   car.pricePerDay,
      baseFare:      price.baseFare,
      gst:           price.gst,
      serviceFee:    price.serviceFee,
      totalAmount:   price.total,
      paymentMethod: paymentMethod || 'card',
      cardLast4:     cardLast4 || null,
      status:        'confirmed',
      paymentStatus: 'paid',
      createdAt:     new Date().toISOString()
    };

    DB.addBooking(booking);
    return { ok: true, booking };
  },

  // ── Cancel Booking ────────────────────────────────────────
  cancel(bookingId, userId) {
    const booking = DB.getBookingById(bookingId);
    if (!booking)              return { ok: false, msg: 'Booking not found.' };
    if (booking.userId !== userId && !DB.isAdmin())
      return { ok: false, msg: 'Unauthorized.' };
    if (booking.status === 'cancelled')
      return { ok: false, msg: 'Booking is already cancelled.' };

    DB.cancelBooking(bookingId);
    return { ok: true };
  },

  // ── Format Helpers ────────────────────────────────────────
  formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  },

  formatCurrency(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  },

  statusColor(status) {
    const map = {
      confirmed: 'badge-confirmed',
      cancelled: 'badge-cancelled',
      pending:   'badge-pending',
      completed: 'badge-available'
    };
    return map[status] || 'badge-pending';
  }
};