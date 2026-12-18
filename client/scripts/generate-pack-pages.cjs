#!/usr/bin/env node
/**
 * Herkese açık paket sayfalarını üretir: public/paketler/** , public/sitemap.xml, public/robots.txt
 *
 * Sayfalar düz HTML'dir (React yok): arama motorları ve WhatsApp / X önizlemeleri JavaScript
 * çalıştırmadan okuyabilsin diye. Kaynak sunucudaki paket verisidir:
 *   server/api/data/wordPacks.js, server/api/data/mediaPacks.js
 * Paket verisini değiştirdikten sonra çalıştır ve çıktıyı commit'le:
 *   npm run pages:packs   (client klasöründe)
 *
 * Sayfalar nginx'te dosya olarak sunulur; "Listene ekle" butonu uygulamadaki
 * /paket-ekle/:packId yoluna gider (giriş yoksa önce kayıt formu açılır).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const OUT = path.join(PUBLIC, "paketler");
const SITE = "https://mylanguagecenter.tech";

const { WORD_PACKS } = require(path.join(ROOT, "../server/api/data/wordPacks.js"));
const { MEDIA_PACKS } = require(path.join(ROOT, "../server/api/data/mediaPacks.js"));

// Sayfa adresi ve arama sonucu metinleri. Adresler yayınlandıktan sonra değiştirilmemeli.
const SEO = {
  "gunluk-temel": {
    slug: "gunluk-hayatta-en-cok-kullanilan-ingilizce-kelimeler",
    h1: "Günlük hayatta en çok kullanılan 50 İngilizce kelime",
  },
  "yds-akademik": {
    slug: "yds-yokdil-akademik-ingilizce-kelimeler",
    h1: "YDS ve YÖKDİL için 50 akademik İngilizce kelime",
  },
  "dizi-film": {
    slug: "dizi-ve-filmlerde-sik-gecen-ingilizce-ifadeler",
    h1: "Dizi ve filmlerde en sık duyulan 50 İngilizce ifade",
  },
  "media-friends": { slug: "friends-ingilizce-kelimeler", h1: "Friends'te geçen konuşma dilinden 30 İngilizce kelime" },
  "media-breaking-bad": { slug: "breaking-bad-ingilizce-kelimeler", h1: "Breaking Bad izlerken işine yarayacak 30 İngilizce kelime" },
  "media-the-office": { slug: "the-office-ingilizce-kelimeler", h1: "The Office'teki iş hayatı dilinden 30 İngilizce kelime" },
  "media-game-of-thrones": { slug: "game-of-thrones-ingilizce-kelimeler", h1: "Game of Thrones izlerken işine yarayacak 30 İngilizce kelime" },
  "media-stranger-things": { slug: "stranger-things-ingilizce-kelimeler", h1: "Stranger Things izlerken işine yarayacak 30 İngilizce kelime" },
  "media-harry-potter": { slug: "harry-potter-ingilizce-kelimeler", h1: "Harry Potter'ın büyülü dünyasından 30 İngilizce kelime" },
};

const TYPE_LABELS = { NOUN: "İsim", VERB: "Fiil", ADJECTIVE: "Sıfat", ADVERB: "Zarf" };

// İsteğe bağlı Umami: client/.env veya ortam değişkenlerinden okunur (sayfada zaten herkese açık).
function readEnv() {
  const env = { ...process.env };
  const file = path.join(ROOT, ".env");
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}
const env = readEnv();

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const packs = [
  ...WORD_PACKS.map((p) => ({
    id: p.id,
    kind: "word",
    title: p.title,
    level: p.level,
    description: p.description,
    words: p.words,
    ...SEO[p.id],
  })),
  ...MEDIA_PACKS.map((p) => ({
    id: p.id,
    kind: "media",
    title: p.title,
    mediaKind: p.kind,
    year: p.year,
    poster: p.poster,
    description: p.description,
    words: p.words,
    ...SEO[p.id],
  })),
];

for (const p of packs) {
  if (!p.slug || !p.h1) throw new Error(`SEO bilgisi eksik: ${p.id}`);
  if (p.kind === "media" && !p.h1.includes(String(p.words.length))) throw new Error(`Başlıktaki kelime sayısı yanlış: ${p.id}`);
  p.url = `/paketler/${p.slug}/`;
  p.metaTitle = `${p.h1} (Türkçe anlamlı) | My Language Center`;
  p.metaDescription =
    `${p.words.slice(0, 5).map((w) => w.word).join(", ")} ve daha fazlası: ${p.words.length} kelime, ` +
    `Türkçe anlamı, örnek cümlesi ve telaffuzuyla. Ücretsiz listene ekle, her gün kısa tekrarlarla öğren.`;
}

const CSS = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#15142B;background:#F6F6FB;line-height:1.55}
a{color:#5845DE}
.wrap{max-width:960px;margin:0 auto;padding:0 20px}
header.top{background:#fff;border-bottom:1px solid #EEEEF5;position:sticky;top:0;z-index:5}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
.logo{display:flex;align-items:center;gap:8px;font-weight:800;color:#15142B;text-decoration:none;white-space:nowrap}
.logo img{width:32px;height:32px}.logo .lt span{color:#5845DE}
.btn{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;font-weight:700;text-decoration:none;padding:12px 22px;font-size:15px;border:1px solid transparent;cursor:pointer;font-family:inherit}
.btn-primary{background:#5845DE;color:#fff}.btn-primary:hover{background:#4636B8}
.btn-ghost{color:#3D3C57;padding:10px 14px}.btn-ghost:hover{background:#F6F6FB}
.btn-white{background:#fff;color:#5845DE}
nav.crumbs{font-size:13px;color:#75748C;margin:24px 0 8px}nav.crumbs a{color:#75748C}
.hero{display:flex;gap:28px;align-items:flex-start;margin-bottom:28px}
.hero img{width:180px;aspect-ratio:2/3;object-fit:cover;border-radius:16px;flex-shrink:0;box-shadow:0 12px 30px rgba(21,20,43,.18)}
.badge{display:inline-block;background:#F3F2FF;color:#5845DE;font-weight:800;font-size:12px;border-radius:999px;padding:4px 10px;margin-bottom:10px}
h1{font-size:34px;line-height:1.15;margin:0 0 12px;letter-spacing:-.02em}
.lead{font-size:17px;color:#575670;margin:0 0 20px}
.note{font-size:13px;color:#75748C;margin-top:12px}
.words{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin:0 0 32px;padding:0;list-style:none}
.word{background:#fff;border:1px solid #EEEEF5;border-radius:16px;padding:16px}
.whead{display:flex;align-items:center;gap:8px}.word h2{font-size:18px;margin:0}
.type{font-size:11px;font-weight:800;color:#75748C;letter-spacing:.04em}
.speak{margin-left:auto;border:0;background:#F3F2FF;color:#5845DE;border-radius:999px;width:32px;height:32px;cursor:pointer;font-size:15px}
.meaning{font-weight:700;margin:6px 0 4px;color:#26253D}
.example{font-style:italic;color:#575670;margin:0 0 4px}
.syn{font-size:13px;color:#75748C;margin:0}
.cta{background:linear-gradient(135deg,#5845DE,#8B7FF7);color:#fff;border-radius:24px;padding:28px;margin:8px 0 40px;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
.cta h2{margin:0 0 6px;font-size:22px}.cta p{margin:0;opacity:.9}
.others h2{font-size:20px;margin:0 0 12px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:0 0 40px;padding:0;list-style:none}
.card{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #EEEEF5;border-radius:16px;padding:12px;text-decoration:none;color:#15142B;height:100%}
.card:hover{border-color:#D0CCFF}
.card img{width:48px;height:72px;object-fit:cover;border-radius:8px;flex-shrink:0}
.card .ico{width:48px;height:48px;border-radius:12px;background:#F3F2FF;color:#5845DE;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0}
.card b{display:block;font-size:15px}.card small{color:#75748C}
.hub h1{margin-top:8px}.hub .cards{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
footer{border-top:1px solid #EEEEF5;background:#fff;padding:24px 0;font-size:13px;color:#75748C}
footer .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media (max-width:640px){h1{font-size:26px}.hero{flex-direction:column}.hero img{width:140px}.btn-ghost{display:none}header.top .btn-primary{padding:10px 16px;font-size:14px}.cta{padding:22px}}
`;

function umamiTag() {
  if (!env.VITE_UMAMI_SRC || !env.VITE_UMAMI_WEBSITE_ID) return "";
  const domains = env.VITE_UMAMI_DOMAINS ? ` data-domains="${esc(env.VITE_UMAMI_DOMAINS)}"` : "";
  return `<script defer src="${esc(env.VITE_UMAMI_SRC)}" data-website-id="${esc(env.VITE_UMAMI_WEBSITE_ID)}"${domains}></script>`;
}

// Kelimeyi tarayıcının kendi sesiyle okur (uygulamadakiyle aynı yöntem, ücretsiz).
const SPEAK_JS = `<script>
document.addEventListener("click",function(e){var b=e.target.closest(".speak");if(!b||!window.speechSynthesis)return;
var u=new SpeechSynthesisUtterance(b.getAttribute("data-word"));u.lang="en-US";u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u);});
</script>`;

function layout({ title, description, canonical, image, body, jsonLd }) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${SITE}${canonical}" />
<meta name="theme-color" content="#5845DE" />
<link rel="icon" type="image/svg+xml" href="/logo-mark.svg" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="My Language Center" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${SITE}${canonical}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:locale" content="tr_TR" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>${CSS.replace(/\n/g, "")}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
${umamiTag()}
</head>
<body>
<header class="top"><div class="wrap">
<a class="logo" href="/" aria-label="My Language Center ana sayfa"><img src="/logo-mark.svg" alt="" width="32" height="32" /><span class="lt">My Language <span>Center</span></span></a>
<div><a class="btn btn-ghost" href="/uyelik-islemleri">Giriş yap</a><a class="btn btn-primary" href="/paket-ekle" data-umami-event="pack_page_header_cta">Ücretsiz başla</a></div>
</div></header>
<main class="wrap">
${body}
</main>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} My Language Center</span><span><a href="/">Ana sayfa</a> · <a href="/paketler/">Kelime paketleri</a></span></div></footer>
${SPEAK_JS}
</body>
</html>
`;
}

const ctaHref = (p) => `/paket-ekle/${p.id}`;

function packCard(p) {
  const visual = p.poster
    ? `<img src="${esc(p.poster)}" alt="${esc(p.title)} afişi" loading="lazy" width="48" height="72" />`
    : `<span class="ico">${p.words.length}</span>`;
  const sub = p.kind === "media" ? `${p.mediaKind} · ${p.year} · ${p.words.length} kelime` : `${p.level} · ${p.words.length} kelime`;
  return `<li><a class="card" href="${p.url}">${visual}<span><b>${esc(p.title)}</b><small>${esc(sub)}</small></span></a></li>`;
}

function packPage(p) {
  const words = p.words
    .map(
      (w) => `<li class="word"><div class="whead"><h2>${esc(w.word)}</h2><span class="type">${esc((TYPE_LABELS[w.type] || w.type).toLocaleUpperCase("tr-TR"))}</span><button class="speak" type="button" data-word="${esc(w.word)}" aria-label="${esc(w.word)} kelimesini dinle">🔊</button></div>
<p class="meaning">${esc(w.description)}</p>
<p class="example">“${esc(w.examples)}”</p>
<p class="syn">Eş anlamlıları: ${esc(w.synonyms)}</p></li>`
    )
    .join("\n");

  const others = packs.filter((o) => o.id !== p.id);
  const sameKindFirst = [...others.filter((o) => o.kind === p.kind), ...others.filter((o) => o.kind !== p.kind)];

  const intro =
    p.kind === "media"
      ? `${esc(p.description)} ${esc(p.title)} izlerken karşına çıkabilecek kelimeleri Türkçe anlamları ve örnek cümleleriyle öğren.`
      : `${esc(p.description)} Her kelime Türkçe anlamı, örnek cümlesi ve eş anlamlılarıyla.`;

  const body = `
<nav class="crumbs" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a> › <a href="/paketler/">Kelime paketleri</a> › ${esc(p.title)}</nav>
<section class="hero">
${p.poster ? `<img src="${esc(p.poster)}" alt="${esc(p.title)} afişi" width="180" height="270" />` : ""}
<div>
<span class="badge">${p.kind === "media" ? `${esc(p.mediaKind)} · ${p.year}` : esc(p.level)} · ${p.words.length} kelime</span>
<h1>${esc(p.h1)}</h1>
<p class="lead">${intro}</p>
<a class="btn btn-primary" href="${ctaHref(p)}" data-umami-event="pack_page_cta" data-umami-event-pack="${p.id}">Bu ${p.words.length} kelimeyi ücretsiz listene ekle</a>
${p.kind === "media" ? `<p class="note">Kelimeler yapımın konusuna göre seçildi; örnek cümleler yapımdan alıntı değildir. Afiş: TMDB.</p>` : ""}
</div>
</section>
<ul class="words">
${words}
</ul>
<section class="cta">
<div><h2>Okumak yetmez, tekrar etmen gerek.</h2><p>Kelimeleri listene ekle; uygulama her gün birkaç tanesini doğru zamanda karşına çıkarsın. Ücretsiz.</p></div>
<a class="btn btn-white" href="${ctaHref(p)}" data-umami-event="pack_page_cta_bottom" data-umami-event-pack="${p.id}">Listeme ekle</a>
</section>
<section class="others">
<h2>Diğer kelime paketleri</h2>
<ul class="cards">${sameKindFirst.map(packCard).join("")}</ul>
</section>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana sayfa", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Kelime paketleri", item: `${SITE}/paketler/` },
          { "@type": "ListItem", position: 3, name: p.title, item: `${SITE}${p.url}` },
        ],
      },
      {
        "@type": "DefinedTermSet",
        name: p.h1,
        url: `${SITE}${p.url}`,
        inLanguage: "en",
        hasDefinedTerm: p.words.map((w) => ({ "@type": "DefinedTerm", name: w.word, description: w.description })),
      },
    ],
  };

  return layout({
    title: p.metaTitle,
    description: p.metaDescription,
    canonical: p.url,
    image: p.poster || `${SITE}/app.png`,
    body,
    jsonLd,
  });
}

function hubPage() {
  const wordPacks = packs.filter((p) => p.kind === "word");
  const mediaPacks = packs.filter((p) => p.kind === "media");
  const total = packs.reduce((n, p) => n + p.words.length, 0);
  const body = `
<div class="hub">
<nav class="crumbs" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a> › Kelime paketleri</nav>
<h1>Türkçe anlamlı İngilizce kelime listeleri</h1>
<p class="lead">Günlük konuşmadan YDS'ye, Friends'ten Breaking Bad'e ${packs.length} hazır paket, ${total} kelime. Her kelime Türkçe anlamı, örnek cümlesi ve telaffuzuyla. Beğendiğin paketi tek tıkla ücretsiz listene ekle.</p>
<section class="others"><h2>Seviyeye göre paketler</h2><ul class="cards">${wordPacks.map(packCard).join("")}</ul></section>
<section class="others"><h2>Dizi ve film paketleri</h2><ul class="cards">${mediaPacks.map(packCard).join("")}</ul></section>
<section class="cta"><div><h2>Kelimeleri unutmadan öğren.</h2><p>Kaydettiğin kelimeleri uygulama her gün birkaç dakikalık tekrarla kalıcı hale getirir.</p></div>
<a class="btn btn-white" href="/paket-ekle" data-umami-event="pack_hub_cta">Ücretsiz başla</a></section>
</div>`;
  return layout({
    title: "İngilizce kelime listeleri: Türkçe anlamlı hazır paketler | My Language Center",
    description: `Günlük İngilizce, YDS/YÖKDİL ve popüler dizilerden ${total} kelime: Türkçe anlamları, örnek cümleleri ve telaffuzlarıyla. Ücretsiz listene ekle.`,
    canonical: "/paketler/",
    image: `${SITE}/app.png`,
    body,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "İngilizce kelime paketleri",
      url: `${SITE}/paketler/`,
      hasPart: packs.map((p) => ({ "@type": "WebPage", name: p.h1, url: `${SITE}${p.url}` })),
    },
  });
}

// Önceki çıktıyı temizleyip yeniden yaz (adı değişen sayfa eski hâliyle kalmasın).
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), hubPage());
for (const p of packs) {
  fs.mkdirSync(path.join(OUT, p.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, p.slug, "index.html"), packPage(p));
}

const today = new Date().toISOString().slice(0, 10);
const urls = ["/", "/paketler/", ...packs.map((p) => p.url)];
fs.writeFileSync(
  path.join(PUBLIC, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`
);
fs.writeFileSync(path.join(PUBLIC, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`${packs.length} paket sayfası, 1 liste sayfası, sitemap.xml ve robots.txt üretildi.`);
