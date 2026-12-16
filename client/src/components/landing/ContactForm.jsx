import { Box, Button, Flex, SimpleGrid, Textarea, FormControl, FormErrorMessage, useToast } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import FormItem from "../form-elements/FormItem";
import Input from "../form-elements/Input";
import SectionHeading from "./SectionHeading";
import { FORM_RULES } from "../../common/constants/form/formRules";
import { submitContactForm } from "../../services/contact";

function ContactForm() {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await submitContactForm(data);
      const res = response.data;
      if (res.status !== "success") {
        const error = new Error(res.error?.description || "Bir hata oluştu.");
        error.title = res.error?.title;
        throw error;
      }
      toast({
        title: "Mesajın bize ulaştı",
        description: "En kısa sürede sana geri dönüş yapacağız.",
        status: "success",
      });
      reset();
    } catch (err) {
      toast({
        title: err.title || err.response?.data?.error?.title || "Hata",
        description: err.response?.data?.error?.description || err.message || "Bir hata oluştu.",
        status: "error",
      });
    }
  };

  return (
    <Box id="iletisim" scrollMarginTop="80px" maxW="1200px" mx="auto" px={{ base: 4, md: 6, lg: 8 }} pb={{ base: 16, md: 24 }}>
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 8, lg: 16 }} alignItems="start">
        <Box pt={{ lg: 6 }}>
          <SectionHeading
            align="left"
            eyebrow="İletişim"
            title="Bir fikrin mi var?"
            desc="Öneri, hata bildirimi ya da sadece merhaba — her mesajı okuyoruz ve uygulamayı geri bildirimlerinle geliştiriyoruz."
          />
        </Box>
        <Box as="form" onSubmit={handleSubmit(onSubmit)} noValidate layerStyle="card" p={{ base: 5, md: 8 }}>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacingX={4}>
            <FormItem errors={errors} itemName="name">
              <Input name="name" type="text" placeholder="Adın" register={register} validationSchema={FORM_RULES.TEXT} errors={errors} />
            </FormItem>
            <FormItem errors={errors} itemName="email">
              <Input name="email" type="email" placeholder="E-posta adresin" register={register} validationSchema={FORM_RULES.EMAIL} errors={errors} />
            </FormItem>
          </SimpleGrid>
          <FormItem errors={errors} itemName="subject">
            <Input name="subject" type="text" placeholder="Konu (isteğe bağlı)" register={register} />
          </FormItem>
          <FormControl isInvalid={Boolean(errors.message)} mb={4}>
            <Textarea placeholder="Mesajın" rows={5} {...register("message", FORM_RULES.TEXT)} />
            <FormErrorMessage>{errors.message?.message}</FormErrorMessage>
          </FormControl>
          <Flex justify="flex-end">
            <Button type="submit" variant="primary" isLoading={isSubmitting} w={{ base: "100%", sm: "auto" }}>
              Mesajı gönder
            </Button>
          </Flex>
        </Box>
      </SimpleGrid>
    </Box>
  );
}

export default ContactForm;
