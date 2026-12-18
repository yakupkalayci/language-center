import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import Loader from "../../components/common/Loader";
import useAuthStore from "../../store/auth/authStore";
import useDailywordModalStore from "../../store/modal/dailyWordModalStore";
import { addWordPack } from "../../services/packs";
import { addMediaPack } from "../../services/mediaPacks";

// Sayfa yeniden bağlansa da (StrictMode, giriş sonrası çift yönlendirme) paket bir kez eklensin.
let inFlight = null;

// Herkese açık paket sayfalarındaki "Listene ekle" butonunun indiği yer (/paket-ekle/:packId).
// Giriş yoksa kayıt formuna gönderir, kayıttan sonra buraya döner ve paketi ekler.
function AddPackPage() {
  const { packId } = useParams();
  const { userData } = useAuthStore();
  const { open } = useDailywordModalStore();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const isSignedIn = Boolean(userData?.email);

  useEffect(() => {
    if (!isSignedIn) {
      navigate("/uyelik-islemleri", {
        replace: true,
        state: { from: location.pathname, formType: "register" },
      });
      return;
    }
    if (!packId) {
      navigate("/panel", { replace: true });
      return;
    }
    if (inFlight === packId) return;
    inFlight = packId;

    const isMedia = packId.startsWith("media-");
    (async () => {
      try {
        const result = isMedia ? await addMediaPack(packId) : await addWordPack(packId);
        toast({
          title: result.title,
          description: result.added ? "Her gün birkaç tanesi tekrarına gelecek." : undefined,
          status: result.added ? "success" : "info",
        });
        if (isMedia) {
          navigate(`/media/${result.mediaId}`, { replace: true });
        } else {
          navigate("/panel", { replace: true });
          if (result.added) open();
        }
      } catch (err) {
        toast({
          title: "Paket eklenemedi",
          description: err?.response?.data?.error?.description || "Bir hata oluştu, paketler sayfasından tekrar dene.",
          status: "error",
        });
        navigate(isMedia ? "/film-dizi-video-kelimeleri" : "/kelime-paketleri", { replace: true });
      } finally {
        setTimeout(() => {
          inFlight = null;
        }, 3000);
      }
    })();
  }, [isSignedIn, packId, location.pathname, navigate, open, toast]);

  return <Loader fullPage />;
}

export default AddPackPage;
