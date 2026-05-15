import axios from "axios";
 
// Set VITE_API_BASE_URL in Railway environment variables for production.
// For local dev, it falls back to your local Django server.
export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api/";
 
const api = axios.create({ baseURL: BASE_URL, timeout: 60000 });
 
// Attach access token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);
 
// Auto-refresh on 401
let isRefreshing = false;
let failedQueue  = [];
const processQueue = (err, token = null) =>
  failedQueue.forEach((p) => (err ? p.reject(err) : p.resolve(token))) || (failedQueue = []);
 
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const orig = error.config;
    if (error.response?.status === 401 && !orig._retry) {
      if (isRefreshing)
        return new Promise((res, rej) => failedQueue.push({ resolve: res, reject: rej }))
          .then((t) => { orig.headers.Authorization = `Bearer ${t}`; return api(orig); });
      orig._retry = true;
      isRefreshing = true;
      const refresh = localStorage.getItem("refresh_token");
      if (!refresh) { localStorage.clear(); window.location.href = "/login"; return Promise.reject(error); }
      try {
        const { data } = await axios.post(`${BASE_URL}token/refresh/`, { refresh });
        localStorage.setItem("access_token", data.access);
        if (data.refresh) localStorage.setItem("refresh_token", data.refresh);
        api.defaults.headers.common.Authorization = `Bearer ${data.access}`;
        processQueue(null, data.access);
        orig.headers.Authorization = `Bearer ${data.access}`;
        return api(orig);
      } catch (e) {
        processQueue(e, null);
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(e);
      } finally { isRefreshing = false; }
    }
    return Promise.reject(error);
  }
);
 
export default api;
 