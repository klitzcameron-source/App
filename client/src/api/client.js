const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Self Photos
export function getSelfPhotos() {
  return request('/self-photos');
}

export function uploadSelfPhoto(file) {
  const form = new FormData();
  form.append('photo', file);
  return request('/self-photos', { method: 'POST', body: form });
}

export function deleteSelfPhoto(id) {
  return request(`/self-photos/${id}`, { method: 'DELETE' });
}

// Closet Items
export function getClosetItems() {
  return request('/closet');
}

export function uploadClosetItem(file, metadata) {
  const form = new FormData();
  form.append('photo', file);
  Object.entries(metadata).forEach(([key, value]) => {
    form.append(key, value);
  });
  return request('/closet', { method: 'POST', body: form });
}

export function updateClosetItem(id, data) {
  return request(`/closet/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function deleteClosetItem(id) {
  return request(`/closet/${id}`, { method: 'DELETE' });
}

// Outfits
export function generateOutfit(occasion) {
  return request('/outfits/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ occasion }),
  });
}

export function getOutfits() {
  return request('/outfits');
}

export function toggleFavorite(id) {
  return request(`/outfits/${id}/favorite`, { method: 'PATCH' });
}

export function deleteOutfit(id) {
  return request(`/outfits/${id}`, { method: 'DELETE' });
}
