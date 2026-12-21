// Gizlilik dostu, çerezsiz analitik (Umami). VITE_UMAMI_SRC ve
// VITE_UMAMI_WEBSITE_ID tanımlı değilse hiçbir şey yüklenmez ve
// trackEvent sessizce hiçbir şey yapmaz (yerel geliştirme için).

const SCRIPT_SRC = import.meta.env.VITE_UMAMI_SRC;
const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID;
// Virgülle ayrılmış alan adları: yalnızca bu adreslerdeki ziyaretler sayılır,
// localhost'taki geliştirme trafiği istatistikleri kirletmez.
const DOMAINS = import.meta.env.VITE_UMAMI_DOMAINS;

export const isAnalyticsEnabled = Boolean(SCRIPT_SRC && WEBSITE_ID);

export function initAnalytics() {
  if (!isAnalyticsEnabled || typeof document === "undefined") return;
  if (document.querySelector("script[data-website-id]")) return;

  const script = document.createElement("script");
  script.defer = true;
  script.src = SCRIPT_SRC;
  script.dataset.websiteId = WEBSITE_ID;
  if (DOMAINS) script.dataset.domains = DOMAINS;
  document.head.appendChild(script);
}

// Aktivasyon hunisinin olayları:
// sign_up -> word_added / pack_added -> word_learned -> activated.
export function trackEvent(name, data) {
  if (import.meta.env.DEV) console.debug("[analytics]", name, data ?? "");
  if (!isAnalyticsEnabled) return;
  try {
    window.umami?.track(name, data);
  } catch {
    // Analitik hiçbir zaman uygulamayı bozmamalı.
  }
}

// Sunucu, kullanıcı aktive olduğu isteğin yanıtında "activation" döner
// (kayıttan sonraki 24 saatte 5 kelime + 1 tekrar; server/api/lib/activation.js).
// Her kullanıcı için yalnızca bir kez gelir.
export function trackActivation(activation) {
  if (!activation) return;
  trackEvent("activated", { hours: activation.hoursSinceSignup });
}
