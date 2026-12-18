const API = "http://localhost:8000/api";

function getCookie(name) {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (method !== "GET") {
    const token = getCookie("csrftoken");
    if (token) headers["X-CSRFToken"] = token;
  }

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    credentials: "include",
    // For FormData, don't set Content-Type: the browser adds the multipart boundary itself
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw { status: res.status, data };
  return data;
}

// Turn Django's error JSON into a list of readable messages
export function formatErrors(err) {
  const data = err?.data;
  if (!data) return ["Could not reach the server."];
  if (data.detail) return [data.detail];
  return Object.entries(data).flatMap(([field, msgs]) =>
    [].concat(msgs).map((m) => `${field}: ${m}`)
  );
}