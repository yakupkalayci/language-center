// Kelimeyi tarayıcının kendi sesiyle okur (uygulamadakiyle aynı yöntem, ücretsiz).
// Ayrı dosyada: CSP satır içi script çalıştırmaya izin vermiyor (client/nginx.conf).
document.addEventListener("click",function(e){var b=e.target.closest(".speak");if(!b||!window.speechSynthesis)return;
var u=new SpeechSynthesisUtterance(b.getAttribute("data-word"));u.lang="en-US";u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u);});
