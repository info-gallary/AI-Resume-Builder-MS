const API_BASE = 'http://localhost:8081';
const AI_BASE = 'http://localhost:8082';

async function handleResponse(response) {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `HTTP ${response.status}`);
  }
  return response;
}

// ── Resume CRUD ──
export async function getResumes() {
  const res = await fetch(`${API_BASE}/api/resumes`);
  await handleResponse(res);
  return res.json();
}

export async function getResume(id) {
  const res = await fetch(`${API_BASE}/api/resumes/${id}`);
  await handleResponse(res);
  return res.json();
}

export async function createResume(resume) {
  const res = await fetch(`${API_BASE}/api/resumes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resume),
  });
  await handleResponse(res);
  return res.json();
}

export async function updateResume(id, resume) {
  const res = await fetch(`${API_BASE}/api/resumes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resume),
  });
  await handleResponse(res);
  return res.json();
}

export async function deleteResume(id) {
  const res = await fetch(`${API_BASE}/api/resumes/${id}`, {
    method: 'DELETE',
  });
  await handleResponse(res);
}

export async function downloadPdf(id, filename) {
  const res = await fetch(`${API_BASE}/api/resumes/${id}/pdf`);
  await handleResponse(res);
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'resume.pdf';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

// ── AI Features ──
export async function generateSummary(data) {
  const res = await fetch(`${AI_BASE}/api/ai/generate-summary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await handleResponse(res);
  const json = await res.json();
  return json.result;
}

export async function enhanceBullets(data) {
  const res = await fetch(`${AI_BASE}/api/ai/enhance-bullets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await handleResponse(res);
  const json = await res.json();
  return json.result;
}

export async function suggestSkills(data) {
  const res = await fetch(`${AI_BASE}/api/ai/suggest-skills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await handleResponse(res);
  const json = await res.json();
  return json.result;
}

export async function improveSection(data) {
  const res = await fetch(`${AI_BASE}/api/ai/improve-section`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await handleResponse(res);
  const json = await res.json();
  return json.result;
}

export async function generateProjectDescription(data) {
  const res = await fetch(`${AI_BASE}/api/ai/generate-project-description`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await handleResponse(res);
  const json = await res.json();
  return json.result;
}
