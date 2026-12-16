import { Box, Flex, Text } from "@chakra-ui/react";
import { NavLink } from "react-router";
import WordList from "../list/WordList";
import useDashboardCard from "../../hooks/useDashboardCards";
import useWordListHandler from "../../hooks/useWordListHandlers";
import Icon from "../common/Icon";
import WordModal from "../../components/modal/word-modal/WordModal";

function DashboardCard(props) {
  // destruct props
  const { cardInfo } = props;
  const { title, type, link } = cardInfo;

  // variables
  const headings = ["Kelime", "Açıklama", "Telaffuz"];

  // hooks
  const {isLoading, error, data, retry} = useDashboardCard(type);
  const {
    openAddModal,
    handleSaveWord,
    modalType,
    editData,
    onClose,
    isOpen,
    isActionLoading,
  } = useWordListHandler();

  // methods
  const getIconName = () => {
    switch (type) {
      case "day":
        return "calendar-day";
      case "week":
        return "calendar-week";
      case "month":
        return "calendar-month";
      case "video":
        return "video-library";
      default:
        return "menu-book";
    }
  };

  const handleSaveNewWord = async (wordData) => {
    const res = await handleSaveWord(wordData);
    if (res.data.status === 'success') {
      onClose();
      retry();
    }
  }

  return (
    <Box layerStyle="card" p={{ base: 4, md: 5 }} h="100%">
      <Flex mb={3} align="center" justify="space-between" gap={3}>
        <Flex align="center" gap={3}>
          <Box layerStyle="iconChip" w="36px" h="36px" borderRadius="10px">
            <Box as="i" className={`icon-${getIconName()}`} fontSize="16px" />
          </Box>
          <Text fontWeight={800} fontSize="16px">
            {title}
          </Text>
        </Flex>
        <NavLink to={link}>
          <Flex
            align="center"
            gap={1.5}
            px={3}
            h="32px"
            borderRadius="full"
            fontSize="13px"
            fontWeight={700}
            color="brand.600"
            _hover={{ bg: "brand.50" }}
          >
            Tümü
            <Icon icon="arrow-right" size="14px" color="currentColor" />
          </Flex>
        </NavLink>
      </Flex>
      <WordList type={type} data={data} headings={headings} loading={isLoading} error={error} retry={retry} openModal={openAddModal} />
      <WordModal
        onClose={onClose}
        isOpen={isOpen}
        handleSaveWord={handleSaveNewWord}
        modalType={modalType}
        editData={editData}
        isActionLoading={isActionLoading}
      />
    </Box>
  );
}

export default DashboardCard;
