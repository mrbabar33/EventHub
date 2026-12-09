const box = document.getElementById('eventDetails');
const eventId = new URLSearchParams(location.search).get('id');

async function loadEvent() {
  if (!eventId) { box.innerHTML = '<p class="muted">Event not found.</p>'; return; }

  try {
    const e = await EventsAPI.getOne(eventId);
    const cat = CATEGORY_INFO[e.category] || { label: e.category, icon: '' };
    const soldOut = e.seatsLeft <= 0;

    box.innerHTML = `
      <div class="detail-main">
        <div class="detail-banner cat-${e.category}" ${bannerStyle(e.image)}>
          <small>${cat.icon} ${cat.label}</small>
          <h1>${escapeHtml(e.title)}</h1>
        </div>
        <div class="detail-content">
          <ul class="detail-info">
            <li>📅 ${formatDate(e.date)}</li>
            ${e.time ? `<li>🕒 ${formatTime(e.time)}</li>` : ''}
            <li>📍 ${escapeHtml(e.venue)}</li>
            <li>💺 ${e.seatsLeft} seats left</li>
          </ul>
          <h3>About this event</h3>
          <p>${escapeHtml(e.description || 'Details coming soon.')}</p>
        </div>
      </div>

      <aside class="booking-box">
        <h3>Book tickets</h3>
        <p class="booking-price">${formatPrice(e.price)}</p>
        <p id="bookError" class="error" hidden></p>

        <label for="qty">Tickets</label>
        <select id="qty" ${soldOut ? 'disabled' : ''}>
          ${Array.from({ length: Math.min(10, Math.max(e.seatsLeft, 1)) }, (_, i) =>
            `<option value="${i + 1}">${i + 1}</option>`).join('')}
        </select>

        <div class="total-row"><span>Total</span><span id="total">${formatPrice(e.price)}</span></div>
        <button id="bookBtn" class="btn btn-primary btn-block" ${soldOut ? 'disabled' : ''}>
          ${soldOut ? 'Sold Out' : 'Book Now'}
        </button>
      </aside>`;

    const qty = document.getElementById('qty');
    const total = document.getElementById('total');
    const bookBtn = document.getElementById('bookBtn');
    const errBox = document.getElementById('bookError');

    // Popup elements
    const modal = document.getElementById('attendeeModal');
    const attName = document.getElementById('attName');
    const attClass = document.getElementById('attClass');
    const attDept = document.getElementById('attDept');
    const attError = document.getElementById('attError');
    const attCancel = document.getElementById('attCancel');
    const attConfirm = document.getElementById('attConfirm');

    qty.addEventListener('change', () => {
      total.textContent = formatPrice(e.price * Number(qty.value));
    });

    bookBtn.addEventListener('click', () => {
      errBox.hidden = true;
      attError.textContent = '';
      modal.style.display = 'flex';
    });

    attCancel.addEventListener('click', () => {
      modal.style.display = 'none';
    });

    attConfirm.addEventListener('click', async () => {
      const name = attName.value.trim();
      const className = attClass.value.trim();
      const department = attDept.value.trim();

      if (!name || !className || !department) {
        attError.textContent = 'Please fill in all fields';
        return;
      }

      attConfirm.disabled = true;
      attConfirm.textContent = 'Booking...';
      attError.textContent = '';

      try {
        await bookEvent(e._id, Number(qty.value), { name, className, department });
      } catch (err) {
        attError.textContent = err.message;
        attConfirm.disabled = false;
        attConfirm.textContent = 'Confirm Booking';
      }
    });
  } catch (err) {
    box.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

loadEvent();