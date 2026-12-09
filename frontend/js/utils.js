const PREFIX = (location.pathname.includes('/pages/') || location.pathname.includes('/admin/')) ? '../' : '';

const CATEGORY_INFO = {
  concert:    { label: 'Concert',    icon: '🎵' },
  seminar:    { label: 'Seminar',    icon: '📚' },
  university: { label: 'University', icon: '🎓' }
};

function formatPrice(price) {
  return Number(price) > 0 ? 'Rs. ' + Number(price).toLocaleString('en-PK') : 'Free';
}

function formatDate(date, withYear = true) {
  const opts = { month: 'short', day: 'numeric' };
  if (withYear) opts.year = 'numeric';
  return new Date(date).toLocaleDateString('en-US', opts);
}

// "14:30" -> "2:30 PM"
function formatTime(time) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
}

// "/uploads/abc.jpg" -> "http://localhost:5000/uploads/abc.jpg"
function imageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return API_URL.replace('/api', '') + path;
}

// Inline style that puts the picture behind the banner (dark overlay keeps text readable)
function bannerStyle(path) {
  if (!path) return '';
  return `style="background-image: linear-gradient(to top, rgba(0,0,0,.6), rgba(0,0,0,.05) 60%), url('${imageUrl(path)}'); background-size: cover; background-position: center;"`;
}

function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function eventCardHTML(e) {
  const cat = CATEGORY_INFO[e.category] || { label: e.category, icon: '' };
  const when = formatDate(e.date) + (e.time ? ' · ' + formatTime(e.time) : '');
  return `
    <a class="event-card" href="${PREFIX}pages/event-details.html?id=${e._id}">
      <div class="card-banner cat-${e.category}" ${bannerStyle(e.image)}>${cat.icon} ${cat.label}</div>
      <div class="card-body">
        <h3>${escapeHtml(e.title)}</h3>
        <p class="card-meta">${when} · ${escapeHtml(e.venue)}</p>
        <div class="card-foot">
          <span class="price">${formatPrice(e.price)}</span>
          <span class="seats">${e.seatsLeft} seats left</span>
        </div>
      </div>
    </a>`;
}

function renderEvents(events, container) {
  container.innerHTML = events.length
    ? events.map(eventCardHTML).join('')
    : '<p class="empty">No events found.</p>';
}