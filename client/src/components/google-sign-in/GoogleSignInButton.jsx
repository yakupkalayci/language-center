import { useEffect, useRef, useState } from "react";
import { Box, Divider, Flex, Text } from "@chakra-ui/react";
import { GOOGLE_CLIENT_ID, loadGoogleIdentity } from "../../utils/googleIdentity";

const MAX_BUTTON_WIDTH = 400; // GIS üst sınırı

// Google'ın kendi düğmesini çizer (GIS özel düğmeyle ID token vermez).
// Kullanıcı hesabını seçince onCredential(idToken) çağrılır.
function GoogleSignInButton({ onCredential }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;

    loadGoogleIdentity()
      .then((googleId) => {
        const container = containerRef.current;
        if (cancelled || !container) return;
        googleId.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => onCredentialRef.current(response.credential),
        });
        container.replaceChildren();
        googleId.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          locale: "tr",
          width: Math.min(container.offsetWidth, MAX_BUTTON_WIDTH),
        });
      })
      .catch(() => {
        // Betik engellenmiş olabilir (reklam engelleyici); e-posta ile giriş çalışmaya devam eder.
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!GOOGLE_CLIENT_ID || failed) return null;

  return (
    <Box mt={5}>
      <Flex align="center" gap={3} mb={5}>
        <Divider />
        <Text fontSize="13px" color="ink.500" flexShrink={0}>veya</Text>
        <Divider />
      </Flex>
      <Flex ref={containerRef} justify="center" minH="44px" />
    </Box>
  );
}

export default GoogleSignInButton;
