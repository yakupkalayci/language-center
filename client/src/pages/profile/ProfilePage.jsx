import { useState } from "react";
import { Container, Box, Heading, Flex, Button, Text, useToast } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import useAuthStore from "../../store/auth/authStore";
import FormItem from "../../components/form-elements/FormItem";
import Label from "../../components/form-elements/Label";
import Input from "../../components/form-elements/Input";
import ChangePasswordModal from "../../components/modal/change-password-modal/ChangePasswordModal";
import { FORM_RULES } from "../../common/constants/form/formRules";
import useModalStore from "../../store/modal/modalStore";
import { updateAccountInfos, deleteAccount, logout as serverLogout } from "../../services/auth";
import { useNavigate } from 'react-router';

function ProfilePage() {
  // states
  const [errorMessage, setErrorMessage] = useState();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // stores
  const { userData, clearToken, clearUser, setUserData } = useAuthStore();
  const { open, close, setActions } = useModalStore();

  // variables
  const navigate = useNavigate();
  // Yalnızca Google ile giriş yapan hesabın şifresi yoktur.
  const hasPassword = userData?.hasPassword !== false;
  const toast = useToast();

  // methods
  const {
    register,
    handleSubmit,
    formState: { errors, dirtyFields, isDirty },
    reset,
    getValues,
  } = useForm({ defaultValues: userData });

  const logout = () => {
    (async () => {
      try {
        await serverLogout();
      } catch (_) {
        // ignore
      }
      clearUser();
      navigate("/uyelik-islemleri");
      close();
    })();
  }

  const handleDeleteAccount = async () => {
    try {
      const response = await deleteAccount(userData.id);
      const res = await response.data;
      if (res.status === 'success') {
        logout();
      }
      return res;
    } catch (err) {
      console.log("Delete account error", err);
      throw err;
    }
  }

  const showDeleteAccountModal = () => {
    open({ title: "Hesabı Sil", message: "Hesabı silmek istediğine emin misin?" });

    setActions([
      {
        label: "Hayır",
        onClick: () => close()
      },
      {
        label: "Evet",
        onClick: () => {
          toast.promise(handleDeleteAccount(), {
            loading: {
              title: "Yükleniyor",
              description: "İşleminiz gerçekleştiriliyor"
            },
            success: (res) => ({
              title: res?.data?.title || "Başarılı",
              description: res?.data?.message || "Hesabınzı başarıyla silindi."
            }),
            error: (err) => ({
              title: err.title || "Hata",
              description: err.message || "Bilinmeyen bir hata meydana geldi."
            })
          });
        },
        variant: "danger"
      }
    ]);
  }

  const handleUpdateProfile = async (data) => {
    try {
      const response = await updateAccountInfos(data);
      const res = await response.data;
      return res;
    } catch (err) {
      console.log("Update account error", err);
      throw err;
    }
  }

  const onSubmit = async (data) => {
    if(!isDirty) {
      toast({
        title: 'Değişiklik yapılmadı',
        status: 'info'
      });
      return;
    }

    const allValues = getValues();
    const changedData = {};

    Object.keys(dirtyFields).forEach((field) => {
      changedData[field] = allValues[field];
    })

    toast.promise(handleUpdateProfile(changedData), {
      loading: {
        title: "Yükleniyor",
        description: "İşleminiz gerçekleştiriliyor"
      },
      success: (res) => {
        setUserData(res.data.user);
        return {
          title: res?.data?.title || "Başarılı",
          description: res?.data?.message || "Hesabınzı başarıyla güncellendi."
        }
      },
      error: (err) => ({
        title: err.title || "Hata",
        description: err.message || "Bilinmeyen bir hata meydana geldi."
      })
    });
  };

  return (
    <Container maxW="720px">
      <Box mb={{ base: 5, md: 6 }}>
        <Heading as="h1" variant="pageTitle">Profilim</Heading>
        <Text color="ink.500" mt={1}>Hesap bilgilerini güncelle.</Text>
      </Box>
      <Flex
        direction="column"
        layerStyle="card"
        padding={{ base: 5, md: 8 }}
        gap={6}
      >
        {errorMessage && <Text color="alert.danger">{errorMessage}</Text>}
        <Flex
          as="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          flexWrap="wrap"
          columnGap="16px"
          w="100%"
        >
          <Box w={{base: '100%', md: 'calc(50% - 8px)'}}>
            <FormItem errors={errors} itemName="firstName">
              <Label label="İsim" />
              <Input
                name="firstName"
                type="text"
                placeholder="İsim"
                register={register}
                validationSchema={FORM_RULES.TEXT}
                errors={errors}
              />
            </FormItem>
          </Box>
          <Box w={{base: '100%', md: 'calc(50% - 8px)'}}>
            <FormItem errors={errors} itemName="lastName" noMarginBottom>
              <Label label="Soyisim" />
              <Input
                name="lastName"
                type="text"
                placeholder="Soyisim"
                register={register}
                validationSchema={FORM_RULES.TEXT}
                errors={errors}
              />
            </FormItem>
          </Box>
          <Box width="100%">
            <FormItem errors={errors} itemName="email">
              <Label label="E-posta Adresi" />
              <Input
                name="email"
                type="email"
                placeholder="E-posta Adresi"
                register={register}
                validationSchema={FORM_RULES.EMAIL}
                errors={errors}
              />
            </FormItem>
          </Box>
          <Flex width="100%" justify="flex-end" mt={2}>
            <Button type="submit" variant="primary" w={{ base: "100%", sm: "auto" }} isDisabled={!isDirty}>
              Değişiklikleri kaydet
            </Button>
          </Flex>
        </Flex>
      </Flex>
      <Flex layerStyle="card" mt={4} p={{ base: 5, md: 6 }} direction={{ base: "column", sm: "row" }} justify="space-between" align={{ sm: "center" }} gap={3}>
        <Box>
          <Text fontWeight={700}>Şifre</Text>
          <Text fontSize="14px" color="ink.500">{hasPassword
              ? "Hesabının güvenliği için şifreni düzenli olarak değiştir."
              : "Google ile giriş yapıyorsun. E-postanla da girebilmek için şifre belirleyebilirsin."}
          </Text>
        </Box>
        <Button variant="outline" onClick={() => setIsPasswordModalOpen(true)} flexShrink={0}>
          {hasPassword ? "Şifreyi değiştir" : "Şifre belirle"}
        </Button>
      </Flex>
      <Flex mt={4} p={{ base: 5, md: 6 }} borderRadius="20px" border="1px solid" borderColor="danger.50" bg="white" direction={{ base: "column", sm: "row" }} justify="space-between" align={{ sm: "center" }} gap={3}>
        <Box>
          <Text fontWeight={700} color="danger.600">Hesabı sil</Text>
          <Text fontSize="14px" color="ink.500">Tüm kelimelerin ve ilerlemen kalıcı olarak silinir.</Text>
        </Box>
        <Button variant="danger" onClick={showDeleteAccountModal} flexShrink={0}>
          Hesabı sil
        </Button>
      </Flex>
      <ChangePasswordModal 
        isOpen={isPasswordModalOpen}
        hasPassword={hasPassword}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </Container>
  );
}

export default ProfilePage;
