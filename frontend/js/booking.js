// Creates the booking: event-details.js calls this
async function bookEvent(eventId, tickets, attendee) {
  if (!requireAuth()) return;

  const booking = await BookingsAPI.create(eventId, tickets, attendee);

  // Save for the confirmation page
  sessionStorage.setItem('lastBooking', JSON.stringify(booking));
  location.href = 'booking-confirmed.html?id=' + (booking._id || booking.bookingId);
}