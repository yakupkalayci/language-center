import { useEffect, useState } from "react";
import {
  Flex,
  Box,
  Heading,
  Text,
  Button,
  SimpleGrid,
  useToast,
} from "@chakra-ui/react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import useAuthStore from "../../store/auth/authStore";
import useDailywordModalStore from "../../store/modal/dailyWordModalStore";
import FormItem from "../../components/form-elements/FormItem";
import Input from "../../components/form-elements/Input";
import { login, signup } from "../../services/auth";
import { FORM_RULES } from "../../common/constants/form/formRules";

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData, setUserData } = useAuthStore();
  const { open } = useDailywordModalStore();
  const [formType, setFormType] = useState();

  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const handleLogin = async (data) => {
    try {
      const response = await login(data);
      const res = await response.data;

      if (res.status === 'success') {
        // server sets access_token cookie and refresh_token cookie; store only user data
        setUserData(res.userData);
        // navigate immediately (also handled by userData effect)
        const from = location.state?.from || "/panel";
        navigate(from, { replace: true });        
        if (res.userData?.settings?.showDailyLearningWordModal) {
          open();
        }
      } else if (res.status === 'error') {
        const error = new Error(res.data.error.description);
        error.title = res.data.error.title;
        error.message = res.data.error.description;
        throw error;
      }
    } catch (err) {
      console.log("Handle login error:", err);
      toast({
        title: err.response?.data?.error?.title || "Hata",
        description: err.response?.data?.error?.description || "Bir hata oluştu.",
        status: "error",
      }); 
    }
  };

  const handleRegister = async (data) => {
    try {
      const response = await signup(data);
      const res = await response.data;
      if(res.status === 'success') {
        // Kayıt oturum açmıyor; aynı bilgilerle giriş yapıp doğrudan panele geç.
        await handleLogin({ email: data.email, password: data.password });
      } else if(res.status === 'error') {
        const error = new Error(res.error.description);
        error.title = res.error.title;
        error.message = res.error.description;
        throw error;
      }
    } catch(err) {
        console.log("Handle register error:", err);
        toast({
        title: err.response?.data?.error?.title || "Hata",
        description: err.response?.data?.error?.description || "Bir hata oluştu.",
        status: "error",
      }); 
    }
  };

  const onSubmit = async (data) => {
    if (formType === "login") {
      await handleLogin(data);
    } else if (formType === "register") {
      await handleRegister(data);
    }
  };

  useEffect(() => {
    reset();
    setFormType(location.state?.formType || "login");
  }, [location.state?.formType, reset]);

  useEffect(() => {
    // navigate when we have user data (cookie-based auth)
    if (userData && userData.email) {
      const from = location.state?.from || "/panel";
      navigate(from, { replace: true });
    }
  }, [userData]);

  const switchForm = (type) => {
    if (type === formType) return;
    reset();
    setFormType(type);
  };

  const isLogin = formType === "login";

  return (
    <Flex
      minH={{ base: "calc(100vh - 64px)", md: "calc(100vh - 72px)" }}
      align={{ base: "flex-start", md: "center" }}
      justify="center"
      px={4}
      py={{ base: 6, md: 12 }}
      bg="white"
    >
      <Box w="100%" maxW="440px">
        <Box textAlign="center" mb={6}>
          <Heading as="h1" fontSize={{ base: "28px", md: "32px" }}>
            {isLogin ? "Tekrar hoş geldin" : "Hesabını oluştur"}
          </Heading>
          <Text mt={2} color="ink.500">
            {isLogin
              ? "Kaldığın yerden devam et."
              : "Ücretsiz. Tüm özellikler açık."}
          </Text>
        </Box>

        <Box layerStyle="card" p={{ base: 5, md: 8 }} boxShadow="raised">
          <Flex bg="ink.100" p={1} borderRadius="full" mb={6} role="tablist">
            {[
              { key: "login", label: "Giriş yap" },
              { key: "register", label: "Kayıt ol" },
            ].map((tab) => (
              <Button
                key={tab.key}
                role="tab"
                aria-selected={formType === tab.key}
                flex={1}
                size="sm"
                h="40px"
                variant="ghost"
                bg={formType === tab.key ? "white" : "transparent"}
                color={formType === tab.key ? "ink.900" : "ink.500"}
                boxShadow={formType === tab.key ? "card" : "none"}
                _hover={{ bg: formType === tab.key ? "white" : "ink.200" }}
                onClick={() => switchForm(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </Flex>

          <Box as="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {formType === "register" && (
              <SimpleGrid columns={2} spacingX={3}>
                <FormItem errors={errors} itemName="firstName">
                  <Input name="firstName" type="text" placeholder="Adın" register={register} validationSchema={FORM_RULES.TEXT} errors={errors} />
                </FormItem>
                <FormItem errors={errors} itemName="lastName">
                  <Input name="lastName" type="text" placeholder="Soyadın" register={register} validationSchema={FORM_RULES.TEXT} errors={errors} />
                </FormItem>
              </SimpleGrid>
            )}
            <FormItem errors={errors} itemName="email">
              <Input name="email" type="email" placeholder="E-posta adresin" register={register} validationSchema={FORM_RULES.EMAIL} errors={errors} />
            </FormItem>
            <FormItem errors={errors} itemName="password">
              <Input
                name="password"
                type="password"
                placeholder="Şifren"
                register={register}
                validationSchema={isLogin ? FORM_RULES.PASSWORD_LOGIN : FORM_RULES.PASSWORD_REGISTER}
                errors={errors}
              />
            </FormItem>
            {!isLogin && (
              <Text fontSize="12px" color="ink.500" mt={-2} mb={4}>
                En az 8 karakter; büyük harf, küçük harf, rakam ve özel karakter (@$!%*?&) içermeli.
              </Text>
            )}
            <Button type="submit" variant="primary" size="lg" w="100%" mt={2} isLoading={isSubmitting}>
              {isLogin ? "Giriş yap" : "Hesap oluştur"}
            </Button>
          </Box>
        </Box>

        <Text textAlign="center" mt={6} fontSize="14px" color="ink.500">
          {isLogin ? "Hesabın yok mu? " : "Zaten hesabın var mı? "}
          <Text
            as="button"
            type="button"
            fontWeight={700}
            color="brand.600"
            onClick={() => switchForm(isLogin ? "register" : "login")}
          >
            {isLogin ? "Ücretsiz kayıt ol" : "Giriş yap"}
          </Text>
        </Text>
      </Box>
    </Flex>
  );
}

export default AuthPage;
