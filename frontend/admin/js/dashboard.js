const body = document.getElementById('eventsBody');
const msg = document.getElementById('adminMsg');

function showMsg(text) {
  msg.textContent = text;
  msg.hidden = false;
}

async function loadEvents() {
  try {
    const events = await AdminAPI.list();

    if (!events.length) {
      body.innerHTML = '<tr><td colspan="7" class="muted">No events yet. Click "+ Add Event".</td></tr>';
      return;
    }

    body.innerHTML = events.map(e => {
      const cat = CATEGORY_INFO[e.category] || { label: e.category, icon: '' };
      return `
        <tr>
          <td>${e.image
            ? `<img class="thumb" src="${imageUrl(e.image)}" alt="">`
            : '<div class="thumb thumb-empty">No image</div>'}</td>
          <td><strong>${escapeHtml(e.title)}</strong><br><span class="muted">${escapeHtml(e.venue)}</span></td>
          <td>${cat.icon} ${cat.label}</td>
          <td>${formatDate(e.date)}${e.time ? '<br>' + formatTime(e.time) : ''}</td>
          <td>${formatPrice(e.price)}</td>
          <td>${e.seatsLeft}</td>
          <td class="actions">
            <a class="btn btn-outline btn-sm" href="event-form.html?id=${e._id}">Edit</a>
            <button class="btn btn-danger btn-sm" data-delete="${e._id}">Delete</button>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    body.innerHTML = '';
    showMsg(err.message);
  }
}

// Delete (event delegation)
body.addEventListener('click', async (ev) => {
  const btn = ev.target.closest('[data-delete]');
  if (!btn) return;

  if (!confirm('Delete this event? This cannot be undone.')) return;

  btn.disabled = true;
  try {
    await AdminAPI.remove(btn.dataset.delete);
    loadEvents();
  } catch (err) {
    showMsg(err.message);
    btn.disabled = false;
  }
});

loadEvents();