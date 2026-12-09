// Admin API calls (uses API_URL from ../js/api.js). FormData is sent as-is for picture upload.
async function adminFetch(path, options = {}) {
  const res = await fetch(API_URL + '/admin/events' + path, {
    ...options,
    headers: { Authorization: 'Bearer ' + getToken(), ...(options.headers || {}) }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

const AdminAPI = {
  list: () => adminFetch(''),
  create: (formData) => adminFetch('', { method: 'POST', body: formData }),
  update: (id, formData) => adminFetch('/' + id, { method: 'PUT', body: formData }),
  remove: (id) => adminFetch('/' + id, { method: 'DELETE' })
};