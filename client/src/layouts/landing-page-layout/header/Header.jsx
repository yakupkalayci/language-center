import { useEffect, useState } from "react";
import { Box, Flex, Button, Text, IconButton } from "@chakra-ui/react";
import { NavLink, useLocation } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import Logo from "../../../components/brand/Logo";
import useStartCta from "../../../hooks/useStartCta";


// Statik sayfalara (ör. /paketler/) uygulama yönlendiricisi değil, normal bağlantı gider.
function NavItemLink({ link, children, ...rest }) {
  if (link.plain) return <a href={link.href} {...rest}>{children}</a>;
  return <HashLink smooth to={link.href} {...rest}>{children}</HashLink>;
}

const navLinks = [
  { href: "/#ozellikler", label: "Özellikler" },
  { href: "/#nasil-calisir", label: "Nasıl çalışır?" },
  { href: "/paketler/", label: "Kelime listeleri", plain: true },
  { href: "/#iletisim", label: "İletişim" },
];

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isLoggedIn, goToStart, goToLogin } = useStartCta();
  const location = useLocation();
  const isAuthPage = location.pathname === "/uyelik-islemleri";

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setIsMenuOpen(false), [location.pathname, location.hash]);

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg={isScrolled || isMenuOpen ? "rgba(255,255,255,0.85)" : "transparent"}
      backdropFilter={isScrolled || isMenuOpen ? "saturate(180%) blur(16px)" : "none"}
      borderBottom="1px solid"
      borderColor={isScrolled ? "ink.100" : "transparent"}
      transition="all 0.2s ease"
    >
      <Flex
        maxW="1200px"
        mx="auto"
        px={{ base: 4, md: 6, lg: 8 }}
        h={{ base: "64px", md: "72px" }}
        align="center"
        justify="space-between"
        gap={4}
      >
        <NavLink to="/" aria-label="My Language Center ana sayfa">
          <Logo size={34} />
        </NavLink>

        {!isAuthPage && (
          <Flex as="nav" gap={1} display={{ base: "none", md: "flex" }}>
            {navLinks.map((link) => (
              <NavItemLink key={link.href} link={link}>
                <Text
                  px={4}
                  py={2}
                  borderRadius="full"
                  fontWeight={600}
                  fontSize="15px"
                  color="ink.600"
                  _hover={{ color: "ink.900", bg: "ink.100" }}
                  transition="all 0.15s"
                >
                  {link.label}
                </Text>
              </NavItemLink>
            ))}
          </Flex>
        )}

        <Flex gap={2} align="center" display={{ base: "none", md: "flex" }}>
          {isLoggedIn ? (
            <Button variant="primary" onClick={goToStart}>
              Panele git
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={goToLogin}>
                Giriş yap
              </Button>
              <Button variant="primary" onClick={goToStart}>
                Ücretsiz başla
              </Button>
            </>
          )}
        </Flex>

        <IconButton
          display={{ base: "inline-flex", md: "none" }}
          variant="ghost"
          aria-label={isMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setIsMenuOpen((prev) => !prev)}
          icon={<Box as="i" className="icon-menu-toggle" fontSize="18px" />}
        />
      </Flex>

      {/* Mobil menü */}
      <Box
        display={{ base: "block", md: "none" }}
        overflow="hidden"
        maxH={isMenuOpen ? "360px" : "0"}
        opacity={isMenuOpen ? 1 : 0}
        transition="max-height 0.3s ease, opacity 0.2s ease"
      >
        <Flex direction="column" px={4} pb={5} gap={1}>
          {!isAuthPage &&
            navLinks.map((link) => (
              <NavItemLink key={link.href} link={link}>
                <Text py={3} px={2} fontWeight={600} borderBottom="1px solid" borderColor="ink.100">
                  {link.label}
                </Text>
              </NavItemLink>
            ))}
          <Flex gap={2} mt={3}>
            {isLoggedIn ? (
              <Button variant="primary" flex={1} onClick={goToStart}>
                Panele git
              </Button>
            ) : (
              <>
                <Button variant="outline" flex={1} onClick={goToLogin}>
                  Giriş yap
                </Button>
                <Button variant="primary" flex={1} onClick={goToStart}>
                  Ücretsiz başla
                </Button>
              </>
            )}
          </Flex>
        </Flex>
      </Box>
    </Box>
  );
}

export default Header;
