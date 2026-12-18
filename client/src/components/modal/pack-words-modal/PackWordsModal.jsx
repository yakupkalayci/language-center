import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
} from "@chakra-ui/react";
import Loader from "../../common/Loader";
import { getWordPack } from "../../../services/packs";
import { WORD_TYPE_LABELS } from "../../../common/constants/wordTypes";

// Bir paketin kelimelerini listeler; kullanıcı istediklerini seçip ekler.
// loadPack ve addedLabel dizi/film paketlerinde de aynı pencere kullanılsın diye değiştirilebilir.
function PackWordsModal({
  packId,
  isOpen,
  onClose,
  onAdd,
  isAdding,
  loadPack = getWordPack,
  addedLabel = "Listende",
  addedSummary = "listende",
}) {
  const [pack, setPack] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  useEffect(() => {
    if (!isOpen || !packId) return;
    let active = true;
    setPack(null);
    setError(null);
    setSelected(new Set());
    loadPack(packId)
      .then((data) => active && setPack(data))
      .catch(() => active && setError("Paket yüklenemedi."));
    return () => {
      active = false;
    };
  }, [isOpen, packId, loadPack]);

  const available = useMemo(() => (pack?.words || []).filter((w) => !w.isAdded), [pack]);
  const allSelected = available.length > 0 && selected.size === available.length;

  const toggle = (word) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(available.map((w) => w.word)));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={{ base: "full", sm: "lg" }} scrollBehavior="inside" isCentered>
      <ModalOverlay />
      <ModalContent borderRadius={{ base: 0, sm: "24px" }}>
        <ModalHeader pb={2}>
          <Text fontSize="18px" fontWeight={800} pr={8}>{pack?.title || "Kelime paketi"}</Text>
          {pack && (
            <Flex justify="space-between" align="center" mt={3} gap={3}>
              <Text fontSize="13px" color="ink.500" fontWeight={600}>
                {available.length
                  ? `${pack.words.length - available.length} / ${pack.words.length} kelime ${addedSummary}`
                  : `Bu paketin tüm kelimeleri ${addedSummary}`}
              </Text>
              {available.length > 0 && (
                <Button size="sm" variant="ghost" onClick={toggleAll}>
                  {allSelected ? "Seçimi kaldır" : "Tümünü seç"}
                </Button>
              )}
            </Flex>
          )}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {error ? (
            <Text color="danger.500" textAlign="center" py={10}>{error}</Text>
          ) : !pack ? (
            <Box py={12}><Loader /></Box>
          ) : (
            <Flex direction="column" gap={2}>
              {pack.words.map((w) => (
                <Flex
                  key={w.word}
                  as="label"
                  align="flex-start"
                  gap={3}
                  p={3}
                  borderRadius="14px"
                  borderWidth="1px"
                  borderColor={selected.has(w.word) ? "brand.300" : "ink.100"}
                  bg={selected.has(w.word) ? "brand.50" : "white"}
                  cursor={w.isAdded ? "default" : "pointer"}
                  opacity={w.isAdded ? 0.6 : 1}
                >
                  <Checkbox
                    mt="3px"
                    isChecked={w.isAdded || selected.has(w.word)}
                    isDisabled={w.isAdded}
                    onChange={() => toggle(w.word)}
                    aria-label={`${w.word} kelimesini seç`}
                  />
                  <Box flex="1" minW={0}>
                    <Flex align="baseline" gap={2} wrap="wrap">
                      <Text fontWeight={800}>{w.word}</Text>
                      <Text fontSize="11px" fontWeight={700} color="ink.500">
                        {(WORD_TYPE_LABELS[w.type] || w.type).toLocaleUpperCase("tr-TR")}
                      </Text>
                      {w.isAdded && (
                        <Text fontSize="11px" fontWeight={700} color="success.600">{addedLabel}</Text>
                      )}
                    </Flex>
                    <Text fontSize="14px" color="ink.600">{w.description}</Text>
                  </Box>
                </Flex>
              ))}
            </Flex>
          )}
        </ModalBody>
        <ModalFooter gap={3} pb="max(16px, env(safe-area-inset-bottom))">
          <Button variant="ghost" onClick={onClose}>Vazgeç</Button>
          <Button
            variant="primary"
            isDisabled={selected.size === 0}
            isLoading={isAdding}
            loadingText="Ekleniyor"
            onClick={() => onAdd([...selected])}
          >
            {selected.size ? `Seçilenleri ekle (${selected.size})` : "Kelime seç"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default PackWordsModal;
