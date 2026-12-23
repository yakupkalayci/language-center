import axios from "axios";
import useAuthStore from "../store/auth/authStore";

const baseApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Attach common headers
baseApi.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  config.headers.Culture = "Tr";
  return config;
});

// Access token 15 dakikada bir doluyor. 401 alınca refresh token ile bir kez yenileyip
// isteği tekrarla. Aynı anda gelen 401'ler tek bir yenileme isteğini bekler: paralel
// yenileme, sunucuda token yeniden kullanımı (çalınma) gibi görünür.
const AUTH_PATHS = ["/users/login", "/users/google", "/users/register", "/users/refresh", "/users/logout"];
let refreshPromise = null;

export const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = baseApi
      .post("/users/refresh")
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

baseApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthPath = AUTH_PATHS.some((path) => original?.url?.startsWith(path));
    if (error.response?.status !== 401 || !original || original._retried || isAuthPath) {
      throw error;
    }
    original._retried = true;
    try {
      await refreshSession();
    } catch {
      // Oturum gerçekten bitti: yerel kullanıcıyı temizle, PrivateRoute girişe yönlendirir.
      useAuthStore.getState().clearUser();
      throw error;
    }
    return baseApi(original);
  }
);

export const api = async (method, url, params, contentType) => {
  try {
    const response = await baseApi({
      method,
      url,
      data: method === "GET" ? undefined : params,
      params: method === "GET" ? params : undefined,
      headers: contentType ? { "Content-Type": contentType } : undefined,
    });
    return response;
  } catch (err) {
    console.log("Axios error:", err);
    throw err;
  }
};
