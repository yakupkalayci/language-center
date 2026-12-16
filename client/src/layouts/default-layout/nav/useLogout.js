import { useNavigate } from "react-router-dom";
import useAuthStore from "../../../store/auth/authStore";
import useModalStore from "../../../store/modal/modalStore";
import { logout as serverLogout } from "../../../services/auth";

function useLogout() {
  const navigate = useNavigate();
  const { clearUser } = useAuthStore();
  const { open, setStatus, setActions, close } = useModalStore();

  return () => {
    setStatus("info");
    setActions([
      {
        label: "Çıkış yap",
        variant: "danger",
        onClick: async () => {
          try {
            await serverLogout();
          } catch {
            // sunucu hatası olsa da yerel oturumu kapat
          }
          clearUser();
          navigate("/");
          close();
        },
      },
      { label: "Vazgeç", variant: "outline", onClick: () => close() },
    ]);
    open({ title: "Çıkış yap", message: "Hesabından çıkış yapmak istediğine emin misin?" });
  };
}

export default useLogout;
