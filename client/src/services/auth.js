import { api, refreshSession } from "./api";
import { ENDPOINTS } from "./constant";
import { trackEvent } from "../utils/analytics";

export async function login(data) {
    const url = ENDPOINTS.AUTH.LOGIN;
    const res = await api('POST', url, data);
    trackEvent('login');
    return res;
}

// credential: Google ID token'ı. password yalnızca aynı e-postalı mevcut hesabı bağlarken gönderilir.
export async function googleLogin({ credential, password }) {
    const res = await api('POST', ENDPOINTS.AUTH.GOOGLE, { credential, password });
    trackEvent(res.data.isNewUser ? 'sign_up' : 'login', { method: 'google' });
    return res;
}

export async function signup(data) {
    const url = ENDPOINTS.AUTH.REGISTER;
    const res = await api('POST', url, data);
    trackEvent('sign_up');
    return res;
}

export async function deleteAccount(userId) {
    const url = `${ENDPOINTS.AUTH.DELETE_ACCOUNT}/${userId}`;
    return api('DELETE', url);
}

export async function updateAccountInfos(data) {
    const url = ENDPOINTS.AUTH.UPDATE_PROFILE;
    return api('PATCH', url, data)
}

export async function changePassword(data) {
    const url = ENDPOINTS.AUTH.CHANGE_PASSWORD;
    return api('PATCH', url, data)
}

export async function refreshToken() {
    // Süren bir yenileme varsa onu bekler: aynı token'la iki istek yarışırsa biri reddedilip
    // oturumu kapatırdı (ör. StrictMode'da iki kez çalışan AuthInitializer).
    return refreshSession();
}

export async function logout() {
    const url = ENDPOINTS.AUTH.LOGOUT;
    return api('POST', url);
}

export async function updateUserSettings(data) {
    const url = ENDPOINTS.AUTH.UPDATE_SETTINGS;
    return api('PUT', url, data)
}