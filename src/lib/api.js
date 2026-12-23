const API_BASE = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const isAdminRoute =
    path.startsWith('/api/admin') || path.startsWith('/api/auth/admin');
  const isCornerRoute =
    path.startsWith('/api/corner') || path.startsWith('/api/auth/corner');
  const tokenKey = isAdminRoute
    ? 'lc_admin_token'
    : isCornerRoute
      ? 'lc_corner_token'
      : 'lc_token';
  const token = options.token !== undefined ? options.token : localStorage.getItem(tokenKey);
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body: isFormData
        ? options.body
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    });
  } catch {
    const error = new Error(
      'Unable to reach the Lucky Chicken server. Please check that the backend is running and try again.'
    );
    error.status = 0;
    error.isNetworkError = true;
    throw error;
  }

  let data = {};
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const fallbackMessage =
      res.status >= 500
        ? 'Server error occurred. Please try again in a moment.'
        : 'Request failed. Please check your details and try again.';
    const error = new Error(data.message || fallbackMessage);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
