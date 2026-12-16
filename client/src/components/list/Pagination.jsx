import { HStack, Button, IconButton, Box, Text } from "@chakra-ui/react";

function getPages(totalPages, pageIndex) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, pageIndex - 1, pageIndex, pageIndex + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…");
    result.push(p);
  });
  return result;
}

function Pagination({ totalPages, pageIndex, onPageChange }) {
  return (
    <HStack justify="center" mt={6} spacing={1}>
      <IconButton
        size="sm"
        variant="ghost"
        aria-label="Önceki sayfa"
        icon={<Box as="i" className="icon-arrow-right" transform="rotate(180deg)" fontSize="14px" />}
        onClick={() => onPageChange(pageIndex - 1)}
        isDisabled={pageIndex === 1}
      />
      {getPages(totalPages, pageIndex).map((page, i) =>
        page === "…" ? (
          <Text key={`gap-${i}`} px={1} color="ink.400">
            …
          </Text>
        ) : (
          <Button
            key={page}
            size="sm"
            minW="36px"
            px={0}
            variant={pageIndex === page ? "primary" : "ghost"}
            onClick={() => onPageChange(page)}
            aria-current={pageIndex === page ? "page" : undefined}
          >
            {page}
          </Button>
        )
      )}
      <IconButton
        size="sm"
        variant="ghost"
        aria-label="Sonraki sayfa"
        icon={<Box as="i" className="icon-arrow-right" fontSize="14px" />}
        onClick={() => onPageChange(pageIndex + 1)}
        isDisabled={pageIndex === totalPages}
      />
    </HStack>
  );
}

export default Pagination;
