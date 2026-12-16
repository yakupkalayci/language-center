import { Box } from "@chakra-ui/react";

// Icomoon setinde olmayan ikonlar için küçük SVG'ler.
const SVG_ICONS = {
  trophy: (
    <path
      d="M7 4h10v2h3v3a4 4 0 0 1-4 4h-.35A5 5 0 0 1 13 15.9V18h3v2H8v-2h3v-2.1A5 5 0 0 1 8.35 13H8a4 4 0 0 1-4-4V6h3V4Zm0 4H6v1a2 2 0 0 0 1 1.73V8Zm10 2.73A2 2 0 0 0 18 9V8h-1v2.73ZM9 6v5a3 3 0 0 0 6 0V6H9Z"
      fill="currentColor"
    />
  ),
};

// Uygulama genelinde tek ikon bileşeni: önce SVG, yoksa icomoon sınıfı.
function AppIcon({ name, size = 18 }) {
  if (SVG_ICONS[name]) {
    return (
      <Box as="svg" viewBox="0 0 24 24" w={`${size}px`} h={`${size}px`} display="inline-block" aria-hidden="true">
        {SVG_ICONS[name]}
      </Box>
    );
  }
  return <Box as="i" className={`icon-${name}`} fontSize={`${size}px`} lineHeight={1} aria-hidden="true" />;
}

export default AppIcon;
