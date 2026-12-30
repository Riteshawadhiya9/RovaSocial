const BASE = import.meta.env.VITE_API_URL || '';
export const notifyWorkspaceChanged = () => window.dispatchEvent(new Event('rovasocial:workspace-changed'));
export async function apiRequest(path, { token, method = 'GET', body, file, importId } = {}) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (importId) headers['X-Local-Import-Id'] = importId;
  let payload;
  if (file) { const form = new FormData(); form.append('file', file); payload = form; }
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  let response;
  try { response = await fetch(`${BASE}/api${path}`, { method, headers, body: payload }); }
  catch { throw new Error('The RovaSocial API is unavailable. Start the backend and try again.'); }
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  if (method !== 'GET' && /^\/(posts|media|profile|import\/posts)(\/|$)/.test(path)) notifyWorkspaceChanged();
  return data;
}

export function uploadProfilePhoto(file, token, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', `${BASE}/api/profile/photo`);
    request.setRequestHeader('Authorization', `Bearer ${token}`);
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded * 100 / event.total)); };
    request.onerror = () => reject(new Error('The upload could not reach the RovaSocial API.'));
    request.onload = () => {
      let result = {};
      try { result = JSON.parse(request.responseText); } catch { /* A safe fallback is shown below. */ }
      if (request.status < 200 || request.status >= 300) return reject(new Error(result.error || `Upload failed (${request.status}).`));
      notifyWorkspaceChanged();
      resolve(result);
    };
    const form = new FormData();
    form.append('file', file);
    request.send(form);
  });
}
