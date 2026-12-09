const form = document.getElementById('eventForm');
const formError = document.getElementById('formError');
const saveBtn = document.getElementById('saveBtn');
const imageInput = document.getElementById('image');
const preview = document.getElementById('preview');
const editId = new URLSearchParams(location.search).get('id');

const TEXT_FIELDS = ['title', 'category', 'venue', 'date', 'time', 'price', 'seatsLeft', 'description'];

function showError(text) {
  formError.textContent = text;
  formError.hidden = false;
}

// Edit mode: load the event and fill the form
async function loadForEdit() {
  document.getElementById('formTitle').textContent = 'Edit Event';
  try {
    const e = await EventsAPI.getOne(editId);
    TEXT_FIELDS.forEach(id => {
      if (id === 'date') document.getElementById(id).value = new Date(e.date).toISOString().slice(0, 10);
      else document.getElementById(id).value = e[id] ?? '';
    });
    if (e.image) {
      preview.src = imageUrl(e.image);
      preview.hidden = false;
    }
  } catch (err) {
    showError(err.message);
  }
}

// Show a preview of the chosen picture
imageInput.addEventListener('change', () => {
  const file = imageInput.files[0];
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) {
    showError('Picture must be smaller than 3 MB');
    imageInput.value = '';
    return;
  }
  formError.hidden = true;
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
});

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  formError.hidden = true;

  const fd = new FormData();
  TEXT_FIELDS.forEach(id => fd.append(id, document.getElementById(id).value.trim()));
  if (imageInput.files[0]) fd.append('image', imageInput.files[0]);

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    if (editId) await AdminAPI.update(editId, fd);
    else await AdminAPI.create(fd);
    location.href = 'dashboard.html';
  } catch (err) {
    showError(err.message);
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Event';
  }
});

if (editId) loadForEdit();