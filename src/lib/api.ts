import axios from "axios";

const rawBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost/hkrefurbished/backend/public";
let baseURL = rawBase;
// If base URL is relative (e.g., "/api" or "api"), make it absolute using current origin in browser
if (typeof window !== 'undefined' && !/^https?:\/\//i.test(rawBase)) {
  if (rawBase.startsWith('/')) {
    baseURL = window.location.origin + rawBase;
  } else {
    baseURL = window.location.origin + '/' + rawBase.replace(/^\/+/, '');
  }
}

export const api = axios.create({ baseURL, withCredentials: false });
if (typeof window !== 'undefined') {
  // One-time debug to verify where requests go
  // eslint-disable-next-line no-console
  console.debug('HK API baseURL:', baseURL);
}

api.interceptors.request.use((config) => {
  // Skip Authorization for public submission endpoints
  const url = (config.url || '').toString();
  const method = (config.method || 'get').toLowerCase();
  const isPublicSubmission = method === 'post' && (
    url.endsWith('/repair-requests') ||
    url.endsWith('/sell-requests') ||
    url.endsWith('/bulk-order-requests') ||
    url.endsWith('/coupons/validate') ||
    url.endsWith('/orders/check-stock') ||
    url.endsWith('/newsletter/subscribe')
  );

  if (!isPublicSubmission && typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } else if (isPublicSubmission && config.headers) {
    // Ensure no stale auth header bleeds into public requests
    delete (config.headers as any).Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 && typeof window !== "undefined") {
      // optionally redirect to login
    }
    return Promise.reject(err);
  }
);
