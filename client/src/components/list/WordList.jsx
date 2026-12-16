import {
  TableContainer,
  Table,
  Thead,
  Tr,
  Th,
  Tbody,
  Td,
  Box,
  Flex,
  Text,
  Button,
  IconButton,
  Tooltip,
} from "@chakra-ui/react";
import Loader from "../common/Loader";
import { speakText } from "../../utils/speech";
import Pagination from "./Pagination";
import useAuthStore from "../../store/auth/authStore";
import { accentMap } from "../../common/constants/accents";
import { WORD_TYPE_LABELS } from "../../common/constants/wordTypes";
import AppIcon from "../common/AppIcon";

function SpeakButton({ word, accent, size = "sm" }) {
  return (
    <IconButton
      size={size}
      variant="secondary"
      aria-label={`Sesli dinle: ${word}`}
      icon={<Box as="i" className="icon-volume-up" fontSize="16px" />}
      onClick={() => speakText(word, accent).catch(() => {})}
    />
  );
}

function ActionButton({ label, icon, color, onClick }) {
  return (
    <Tooltip label={label} openDelay={400} hasArrow>
      <IconButton
        size="sm"
        variant="ghost"
        color={color}
        aria-label={label}
        icon={<Box as="i" className={`icon-${icon}`} fontSize="16px" />}
        onClick={onClick}
      />
    </Tooltip>
  );
}

function TypeBadge({ type }) {
  if (!type) return null;
  return (
    <Text
      as="span"
      display="inline-block"
      fontSize="11px"
      fontWeight={700}
      letterSpacing="0.04em"
      color="brand.700"
      bg="brand.50"
      px={2}
      py={0.5}
      borderRadius="full"
      whiteSpace="nowrap"
    >
      {WORD_TYPE_LABELS?.[type] || type}
    </Text>
  );
}

function getEmptyDataMessage(type) {
  if (type === "week") return "Bugün eklediğin kelimeler gün bitiminde buraya aktarılır.";
  if (type === "month") return "Bu hafta eklediğin kelimeler hafta bitiminde buraya aktarılır.";
  return "Listende henüz kelime yok. İlk kelimeni ekleyerek başla.";
}

function WordList(props) {
  const { type, headings, data, openModal, openDeleteModal, loading, error, pageIndex, totalPages, onPageChange, retry, isLearnedWordsPage, searchQuery, onClearSearch } = props;

  const { userData } = useAuthStore();
  const accent = accentMap[userData?.settings?.accentChoice] || "en-US";
  const words = data?.words || [];
  const isPage = type === "page";

  const renderActions = (item) =>
    isLearnedWordsPage ? (
      <ActionButton label="Öğrenilmedi olarak işaretle" icon="delete-three" color="danger.500" onClick={() => openModal(item)} />
    ) : (
      <>
        <ActionButton label="Düzenle" icon="edit" color="ink.500" onClick={() => openModal(item)} />
        <ActionButton label="Sil" icon="delete" color="danger.500" onClick={() => openDeleteModal(item.id)} />
      </>
    );

  if (loading) {
    return (
      <Box py={10}>
        <Loader />
      </Box>
    );
  }

  if (error) {
    return (
      <Flex direction="column" align="center" gap={3} py={10} textAlign="center">
        <Text color="danger.500" fontWeight={600}>
          Kelimeler yüklenemedi.
        </Text>
        {retry && (
          <Button size="sm" variant="outline" onClick={retry}>
            Tekrar dene
          </Button>
        )}
      </Flex>
    );
  }

  if (data && words.length === 0 && searchQuery) {
    return (
      <Flex direction="column" align="center" gap={3} py={10} px={4} textAlign="center" layerStyle="card">
        <Box layerStyle="iconChip">
          <AppIcon name="search" size={20} />
        </Box>
        <Text fontWeight={700}>“{searchQuery}” ile eşleşen kelime yok</Text>
        <Text color="ink.500" maxW="340px">
          Farklı bir yazım dene ya da kelimenin Türkçe anlamıyla ara.
        </Text>
        {onClearSearch && (
          <Button size="sm" variant="outline" onClick={onClearSearch}>
            Aramayı temizle
          </Button>
        )}
      </Flex>
    );
  }

  if (data && words.length === 0) {
    return (
      <Flex
        direction="column"
        align="center"
        gap={3}
        py={10}
        px={4}
        textAlign="center"
        borderRadius="16px"
        bg={isPage ? "white" : "ink.25"}
        border={isPage ? "1px solid" : "1px dashed"}
        borderColor={isPage ? "ink.100" : "ink.200"}
      >
        <Box layerStyle="iconChip">
          <Box as="i" className="icon-menu-book" fontSize="20px" />
        </Box>
        <Text color="ink.600" fontWeight={500} maxW="320px">
          {getEmptyDataMessage(type)}
        </Text>
        {type === "day" && openModal && (
          <Button size="sm" variant="primary" onClick={openModal} leftIcon={<Box as="i" className="icon-plus" fontSize="12px" />}>
            Kelime ekle
          </Button>
        )}
      </Flex>
    );
  }

  // Panel kartları: sade liste
  if (!isPage) {
    return (
      <Flex direction="column">
        {words.map((item, index) => (
          <Flex
            key={item.id || index}
            align="center"
            justify="space-between"
            gap={3}
            py={3}
            borderTop={index === 0 ? "none" : "1px solid"}
            borderColor="ink.100"
          >
            <Box minW={0}>
              <Text fontWeight={700} noOfLines={1}>
                {item.word}
              </Text>
              <Text fontSize="14px" color="ink.500" noOfLines={1}>
                {item.description}
              </Text>
            </Box>
            <SpeakButton word={item.word} accent={accent} />
          </Flex>
        ))}
      </Flex>
    );
  }

  return (
    <Box>
      {/* Mobil: kartlar */}
      <Flex direction="column" gap={3} display={{ base: "flex", lg: "none" }}>
        {words.map((item, index) => (
          <Box key={item.id || index} layerStyle="card" p={4}>
            <Flex justify="space-between" align="flex-start" gap={3}>
              <Box minW={0}>
                <Flex align="center" gap={2} wrap="wrap">
                  <Text fontWeight={800} fontSize="17px">
                    {item.word}
                  </Text>
                  <TypeBadge type={item.type} />
                </Flex>
                <Text color="ink.600" mt={0.5}>
                  {item.description}
                </Text>
              </Box>
              <SpeakButton word={item.word} accent={accent} size="md" />
            </Flex>
            {(item.examples || item.synonyms || item.extraNotes) && (
              <Flex direction="column" gap={1.5} mt={3} pt={3} borderTop="1px solid" borderColor="ink.100" fontSize="14px">
                {item.examples && (
                  <Text color="ink.600" fontStyle="italic">
                    “{item.examples}”
                  </Text>
                )}
                {item.synonyms && (
                  <Text color="ink.500">
                    <Text as="span" fontWeight={700} color="ink.700">
                      Benzer:{" "}
                    </Text>
                    {item.synonyms}
                  </Text>
                )}
                {item.extraNotes && (
                  <Text color="ink.500">
                    <Text as="span" fontWeight={700} color="ink.700">
                      Not:{" "}
                    </Text>
                    {item.extraNotes}
                  </Text>
                )}
              </Flex>
            )}
            <Flex justify="flex-end" gap={1} mt={2}>
              {renderActions(item)}
            </Flex>
          </Box>
        ))}
      </Flex>

      {/* Masaüstü: tablo */}
      <TableContainer display={{ base: "none", lg: "block" }} layerStyle="card" overflowX="auto" whiteSpace="normal">
        <Table>
          <Thead>
            <Tr>
              {headings?.map((item, index) => (
                <Th key={item} textAlign={index >= headings.length - 2 ? "center" : "start"}>
                  {item}
                </Th>
              ))}
            </Tr>
          </Thead>
          <Tbody>
            {words.map((item, index) => (
              <Tr key={item.id || index} _hover={{ bg: "ink.25" }}>
                <Td fontWeight={700}>{item.word}</Td>
                <Td>
                  <TypeBadge type={item.type} />
                </Td>
                <Td>{item.description}</Td>
                <Td color="ink.600" maxW="260px">{item.examples}</Td>
                <Td color="ink.600">{item.synonyms}</Td>
                <Td color="ink.600">{item.extraNotes}</Td>
                <Td textAlign="center">
                  <SpeakButton word={item.word} accent={accent} />
                </Td>
                <Td textAlign="center" whiteSpace="nowrap">
                  {renderActions(item)}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>

      {totalPages > 1 && <Pagination totalPages={totalPages} pageIndex={pageIndex} onPageChange={onPageChange} />}
    </Box>
  );
}

export default WordList;
