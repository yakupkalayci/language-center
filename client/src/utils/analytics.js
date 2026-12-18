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
// sign_up -> word_added (ilk 5) -> word_learned -> ertesi gün geri dönüş.
export function trackEvent(name, data) {
  if (!isAnalyticsEnabled) return;
  try {
    window.umami?.track(name, data);
  } catch {
    // Analitik hiçbir zaman uygulamayı bozmamalı.
  }
}
