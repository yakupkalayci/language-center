import { Container, Heading, Button, Text } from "@chakra-ui/react";
import { Link } from "react-router";

function ErrorPage({ resetErrorBoundary }) {
  return (
    <Container maxW="480px" minH="80vh" display="flex" flexDirection="column" justifyContent="center" alignItems="center" textAlign="center" gap={4}>
      <Heading as="h1" fontSize="28px">Bir şeyler ters gitti</Heading>
      <Text color="ink.500">Beklenmedik bir hata oluştu. Lütfen sayfayı yenile.</Text>
      <Link to="/">
        <Button variant="primary" onClick={resetErrorBoundary}>
          Ana sayfaya dön
        </Button>
      </Link>
    </Container>
  );
}

export default ErrorPage;
