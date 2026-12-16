import { useCallback } from "react";
import { Flex, Heading, Button, Box } from "@chakra-ui/react";
import DateRangePicker from "../date-range-picler/DateRangePicker";

const plusIcon = <Box as="i" className="icon-plus" fontSize="12px" />;

function PageHeader(props) {
  const { title, openModal, openGameModal, openAddMediaModal, pageType, showGameModal, hasDateFilter, selectedDate, setSelectedDate } = props;

  const handleDateChange = useCallback((date) => {
    setSelectedDate(date);
  }, [setSelectedDate]);

  return (
    <Flex
      justify="space-between"
      align={{ base: "stretch", md: "center" }}
      direction={{ base: "column", md: "row" }}
      gap={4}
      mb={{ base: 5, md: 6 }}
    >
      <Heading as="h1" variant="pageTitle">
        {title}
      </Heading>
      <Flex align="center" gap={2} direction={{ base: "column", sm: "row" }}>
        {pageType !== "media" && showGameModal && (
          <Button
            variant="secondary"
            onClick={() => openGameModal()}
            w={{ base: "100%", sm: "auto" }}
            leftIcon={<Box as="i" className="icon-videogame" fontSize="14px" />}
          >
            Eşleştirme oyunu
          </Button>
        )}
        {(pageType === "day" || pageType === "allWords") && (
          <Button variant="primary" onClick={openModal} w={{ base: "100%", sm: "auto" }} leftIcon={plusIcon}>
            Kelime ekle
          </Button>
        )}
        {pageType === "media" && (
          <Button variant="primary" onClick={openAddMediaModal} w={{ base: "100%", sm: "auto" }} leftIcon={plusIcon}>
            Film / dizi ekle
          </Button>
        )}
        {hasDateFilter && <DateRangePicker date={selectedDate} onDateChange={handleDateChange} />}
      </Flex>
    </Flex>
  );
}

export default PageHeader;
