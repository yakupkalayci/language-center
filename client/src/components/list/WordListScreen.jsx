import { Container } from "@chakra-ui/react";
import useWordListHandler from "../../hooks/useWordListHandlers";
import PageHeader from "../header/PageHeader";
import WordList from "./WordList";
import WordSearchInput from "./WordSearchInput";
import WordModal from "../modal/word-modal/WordModal";
import WordMatchingGameModal from "../modal/game-modals/word-matching-game/WordMatchingGameModal";

// Tüm / günün / haftanın / ayın kelimeleri sayfalarının ortak gövdesi.
function WordListScreen({ title, dateType, pageType }) {
  const {
    headings,
    tableData,
    openAddModal,
    openEditModal,
    openDeleteModal,
    handleSaveWord,
    handleEditWord,
    handleDelete,
    modalType,
    editData,
    onClose,
    isOpen,
    onOpenGameModal,
    isOpenGameModal,
    onCloseGameModal,
    isLoading,
    error,
    isActionLoading,
    pageIndex,
    totalPages,
    onPageChange,
    retry,
    search,
    setSearch,
    isSearching,
  } = useWordListHandler(dateType);

  const showGameModal = tableData?.words?.length > 0;

  return (
    <Container>
      <PageHeader
        title={title}
        openModal={openAddModal}
        openGameModal={onOpenGameModal}
        pageType={pageType}
        showGameModal={showGameModal}
      />
      <WordSearchInput value={search} onChange={setSearch} />
      <WordList
        type="page"
        headings={headings}
        data={tableData}
        openModal={openEditModal}
        openDeleteModal={openDeleteModal}
        loading={isLoading}
        error={error}
        pageIndex={pageIndex}
        totalPages={totalPages}
        onPageChange={onPageChange}
        retry={retry}
        searchQuery={isSearching ? search.trim() : ""}
        onClearSearch={() => setSearch("")}
      />
      <WordModal
        onClose={onClose}
        isOpen={isOpen}
        handleSaveWord={handleSaveWord}
        handleEditWord={handleEditWord}
        handleDelete={handleDelete}
        modalType={modalType}
        editData={editData}
        isActionLoading={isActionLoading}
      />
      {showGameModal && (
        <WordMatchingGameModal isOpen={isOpenGameModal} onClose={onCloseGameModal} words={tableData.words} />
      )}
    </Container>
  );
}

export default WordListScreen;
