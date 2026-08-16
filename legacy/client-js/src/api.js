// Tiny API client. All calls go through /api (proxied to the backend).

const json = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
};

export const api = {
  getSite: () => fetch('/api/site').then(json),

  getMemories: () => fetch('/api/memories').then(json),
  getPhotos: () => fetch('/api/photos').then(json),
  getReasons: () => fetch('/api/reasons').then(json),
  getMessages: () => fetch('/api/messages').then(json),
  aiStatus: () => fetch('/api/ai/status').then(json),

  generateReason: () =>
    fetch('/api/ai/reason', { method: 'POST', headers: { 'Content-Type': 'application/json' } }).then(json),

  rewriteMemory: (memory) =>
    fetch('/api/ai/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memory })
    }).then(json),

  chat: (history) =>
    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ history })
    }).then(json),

  uploadPhoto: (file, caption) => {
    const form = new FormData();
    form.append('image', file);
    if (caption) form.append('caption', caption);
    return fetch('/api/photos/upload', { method: 'POST', body: form }).then(json);
  }
};
