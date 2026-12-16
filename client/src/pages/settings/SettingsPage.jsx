import { useEffect } from "react";
import { Container, Box, Flex, Heading, Text, Button, Switch, FormControl, FormLabel, useToast } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import useAuthStore from "../../store/auth/authStore";
import FormItem from "../../components/form-elements/FormItem";
import Label from "../../components/form-elements/Label";
import Input from "../../components/form-elements/Input";
import Select from "../../components/form-elements/Select";
import Icon from "../../components/common/Icon";
import { FORM_RULES } from "../../common/constants/form/formRules";
import { updateUserSettings } from "../../services/auth";

function SettingsPage() {
    // variables
    const toast = useToast();
    const accentOptions = [
        {
            value: "EN_US",
            label: 'American'
        },
        {
            value: "EN_GB",
            label: 'British'
        }
    ];

    // stores
    const { userData, setUserData } = useAuthStore();

    // methods
    const {
        register,
        handleSubmit,
        formState: { errors, isLoading },
        reset,
    } = useForm({ defaultValues: userData });

    const onSubmit = async (data) => {
        const { dailyWordCount, accentChoice, showOnLeaderboard } = data;
        const body = {
            dailyWordCount: Number(dailyWordCount),
            accentChoice,
            showOnLeaderboard: showOnLeaderboard !== false,
        };
        try {
            const response = await updateUserSettings(body);
            const res = await response.data;
            if (res.status) {
                toast({
                    title: "Başarılı",
                    description: "Ayarlar başarıyla güncellendi.",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
                setUserData(res.data.user)
            }
        } catch (err) {
            console.log("update user settings fetch error:", err);
            toast({
                title: "Hata",
                description: "Ayarlar güncellenirken bir hata oluştu.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };

    // effects  
    useEffect(() => {
        if (userData.settings) {
            reset({
                ...userData.settings,
                // Eski kayıtlarda alan yoksa varsayılan olarak görünür.
                showOnLeaderboard: userData.settings.showOnLeaderboard ?? true,
            });
        }
    }, [userData, reset]);

    return (
        <Container maxW="720px">
            {/* Genel Ayarlar */}
            <Box
                as="form"
                onSubmit={handleSubmit(onSubmit)}
                marginBottom={6}
            >
                <Flex flexDirection={"column"} gap={1} marginBottom={{ base: 5, md: 6 }}>
                    <Heading as="h1" variant="pageTitle">Ayarlar</Heading>
                    <Text color="ink.500">Günlük hedefini ve telaffuz aksanını belirle.</Text>
                    {/* <Text>Lorem ipsum dolor sit amet consectetur adipisicing elit. Magnam quisquam atque perspiciatis quibusdam, aperiam, fugiat dicta, repellendus quos in quas praesentium. Nisi fugiat ullam et ex, quasi autem repellat officia.</Text> */}
                </Flex>
                <Flex
                    flexDirection={"column"}
                    gap={4}
                    padding={{ base: 5, md: 6 }}
                    layerStyle="card"
                >
                    <FormItem errors={errors} itemName="dailyWordCount">
                        <Flex
                            alignItems={"center"}
                            justifyContent={"flex-start"}
                            gap={2}
                        >
                            <Label label="Günlük kaç yeni kelime öğrenmek istersin?" />
                            <Icon 
                                icon="info" 
                                size={16}
                                style={{marginBottom: '8px'}}
                                onMouseEnter={() => {
                                    toast({
                                        title: "Bilgi",
                                        description: "Bugün yaptığın kelime sayısı değişikliği yarından itibaren geçerli olur.",
                                        status: "info",
                                        duration: 3000,
                                        isClosable: true,
                                    });
                                }}
                                onMouseLeave={() => {
                                    toast.closeAll();
                                }}
                            />
                        </Flex>
                        <Input
                            name="dailyWordCount"
                            type="number"
                            min={0}
                            register={register}
                            errors={errors}
                            validationSchema={FORM_RULES.TEXT}
                            iconName="info"
                            onHoverIcon={() => {
                                toast({
                                    title: "Bilgi",
                                    description: "Günlük öğrenmek istediğin kelime sayısını belirt.",
                                    status: "info",
                                    duration: 3000,
                                    isClosable: true,
                                });
                            }}
                        />
                    </FormItem>
                    <Select
                        label="Kelimeleri hangi aksanda dinlemek istersin?"
                        name="accentChoice"
                        register={register}
                        options={accentOptions}
                        placeholder="Aksan seç"
                        errors={errors}
                        validationSchema={FORM_RULES.TEXT}
                    />
                    <FormControl display="flex" alignItems="flex-start" justifyContent="space-between" gap={4} pt={4} borderTop="1px solid" borderColor="ink.100">
                        <Box>
                            <FormLabel htmlFor="showOnLeaderboard" mb={1}>Sıralamada görün</FormLabel>
                            <Text fontSize="13px" color="ink.500">
                                Açıkken adın ve soyadının baş harfi Sıralama listesinde diğer kullanıcılara görünür.
                            </Text>
                        </Box>
                        <Switch id="showOnLeaderboard" colorScheme="brand" size="lg" mt={1} {...register("showOnLeaderboard")} />
                    </FormControl>
                </Flex>
                <Button
                    isLoading={isLoading}
                    display={"flex"}
                    variant="primary"
                    type="submit"
                    mt={5}
                    ms={"auto"}
                    w={{ base: "100%", sm: "auto" }}
                >
                    {
                        isLoading ? "Kaydediliyor..." : "Ayarları Kaydet"
                    }
                </Button>
            </Box>
        </Container>
    );
}

export default SettingsPage;
