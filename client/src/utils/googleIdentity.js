// Google Identity Services (GIS). İstemci kimliği tanımlı değilse Google ile giriş kapalıdır.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise = null;

// Betik yalnızca giriş sayfası açılınca, bir kez yüklenir. Hata olursa sonraki denemede yeniden yüklenir.
export function loadGoogleIdentity() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve(window.google.accounts.id);
      script.onerror = () => {
        script.remove();
        scriptPromise = null;
        reject(new Error("Google Identity Services yüklenemedi."));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}
