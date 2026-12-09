const ticket = document.getElementById('ticket');
const bookingId = new URLSearchParams(location.search).get('id');

function renderTicket(b) {
  const ev = b.event || {};
  const att = b.attendee || {};

  // Show attendee rows only if the booking has attendee details (old bookings don't)
  const attendeeRows = att.name
    ? `
      <div class="ticket-row"><span>Name</span><strong>${escapeHtml(att.name)}</strong></div>
      <div class="ticket-row"><span>Class</span><strong>${escapeHtml(att.className)}</strong></div>
      <div class="ticket-row"><span>Department</span><strong>${escapeHtml(att.department)}</strong></div>`
    : '';

  ticket.innerHTML = `
    <div class="qr-box">
      <img id="qrImg" src="${b.qrCode}" alt="QR Code">
      <small>Scan this QR code at entry</small>
    </div>
    <div class="ticket-rows">
      <div class="ticket-row"><span>Booking ID</span><strong>${escapeHtml(b.bookingId)}</strong></div>
      ${attendeeRows}
      <div class="ticket-row"><span>Event</span><strong>${escapeHtml(ev.title)}</strong></div>
      <div class="ticket-row"><span>Date</span><strong>${formatDate(ev.date)}</strong></div>
      <div class="ticket-row"><span>Tickets</span><strong>${b.tickets} × Standard</strong></div>
      <div class="ticket-row"><span>Total Paid</span><strong>${formatPrice(b.totalPaid)}</strong></div>
    </div>
    <div class="ticket-actions">
      <button class="btn btn-outline" id="downloadBtn">Download</button>
      <button class="btn btn-primary" id="printBtn">Print</button>
    </div>`;

  document.getElementById('printBtn').addEventListener('click', () => window.print());

  document.getElementById('downloadBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = b.qrCode;
    a.download = `ticket-${b.bookingId}.png`;
    a.click();
  });
}

async function init() {
  if (!requireAuth()) return;

  // Try sessionStorage first, otherwise fetch from the server
  const saved = JSON.parse(sessionStorage.getItem('lastBooking') || 'null');
  if (saved && (saved._id === bookingId || saved.bookingId === bookingId)) {
    return renderTicket(saved);
  }

  try {
    renderTicket(await BookingsAPI.getOne(bookingId));
  } catch (err) {
    ticket.innerHTML = `<p class="muted center">${escapeHtml(err.message)}</p>`;
  }
}

init();
