import { useNavigate } from "react-router";
import useAuthStore from "../store/auth/authStore";

// Giriş yapmış kullanıcıyı panele, diğerlerini kayıt formuna götürür.
function useStartCta() {
  const navigate = useNavigate();
  const { userData } = useAuthStore();
  const isLoggedIn = Boolean(userData?.email);

  const goToStart = () => {
    if (isLoggedIn) navigate("/panel");
    else navigate("/uyelik-islemleri", { state: { formType: "register" } });
  };

  const goToLogin = () => {
    if (isLoggedIn) navigate("/panel");
    else navigate("/uyelik-islemleri", { state: { formType: "login" } });
  };

  return { isLoggedIn, goToStart, goToLogin };
}

export default useStartCta;
