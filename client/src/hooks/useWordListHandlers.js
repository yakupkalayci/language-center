import { useState, useEffect, useRef } from "react";
import { useDisclosure, useToast } from "@chakra-ui/react";
import { getWordByDateType, addWord, updateWord, deleteWord, getLearnedWords, markWordAsUnlearned } from "../services/word";
import useDebouncedValue from "./useDebouncedValue";

const SEARCH_DEBOUNCE_MS = 350;

function useWordListHandler(dateType, isLearnedWordsPage) {
  const headings = [
    "Kelime",
    "Türü",
    "Açıklama",
    "Örnekler",
    "Benzer Kelimeler",
    "Ekstra Notlar",
    "Sesli Dinle",
    "Aksiyonlar",
  ];
  const toast = useToast();
  const [tableData, setTableData] = useState([]);
  const [editData, setEditData] = useState(null);
  const [modalType, setModalType] = useState("add");
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState(false);
  const [dailyLearnedWordsData, setDailyLearnedWordsData] = useState([]);
  const [selectedDate, setSelectedDate] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 7)),
    to: new Date()
  });
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isOpenGameModal,
    onOpen: onOpenGameModal,
    onClose: onCloseGameModal,
  } = useDisclosure();

  // pagination states
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // arama: istek her tuşta değil, yazma durunca atılır
  const [search, setSearchValue] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  // Yalnızca en son isteğin yanıtı ekrana yazılır (eski aramanın geç gelen yanıtı yok sayılır).
  const latestRequestId = useRef(0);

  const setSearch = (value) => {
    setSearchValue(value);
    setPageIndex(1);
  };

  const openAddModal = () => {
    setModalType("add");
    onOpen();
  };

  const openEditModal = (item) => {
    setModalType("edit");
    setEditData(item);
    onOpen();
  };

  const openDeleteModal = (id) => {
    setModalType("delete");
    setEditData(id);
    onOpen();
  };

  const openUnlearnModal = (id) => {
    setModalType("unlearn");
    setEditData(id);
    onOpen();
  };

  const handleGetWords = async () => {
    const requestId = ++latestRequestId.current;
    try {
      setIsLoading(true);
      setError(false);
      const res = await getWordByDateType(dateType, pageIndex, pageSize, debouncedSearch);
      if (requestId !== latestRequestId.current) return;
      const words = res.data.data;
      const pagination = res.data.data.pagination;
      setTableData(words);
      setTotalPages(pagination.totalPages);
    } catch(err) {
      if (requestId !== latestRequestId.current) return;
      console.log("handleGetWords fetch error:", err);
      setError(true);
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false);
    }
  }

  const handleGetLearnedWords = async () => {
    const requestId = ++latestRequestId.current;
    try {
      setIsLoading(true);
      setError(false);
      const res = await getLearnedWords(pageIndex, pageSize, selectedDate.from.toISOString(), selectedDate.to.toISOString(), debouncedSearch);
      if (requestId !== latestRequestId.current) return;
      const data = res.data.data;
      const pagination = res.data.data.pagination;
      setTableData({
        words: data.words.map(word => word.word),
        pagination
      });
      setDailyLearnedWordsData(data.dailyCounts)
      setTotalPages(pagination.totalPages);
    } catch (err) {
      if (requestId !== latestRequestId.current) return;
      console.log("handleGetLearnedWords fetch error:", err);
      setError(true);
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false);
    }
  }

  const handleUnlearnWord = async () => {
    try {
      setIsLoading(true);
      setError(false);
      const res = await markWordAsUnlearned(editData.id);
      if(res.data.status === 'success') {
        onClose();
        handleGetLearnedWords();
      }
    } catch (err) {
      console.log("handleUnlearnWord fetch error:", err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }

  const handleEditWord = async (updatedWord, id) => {
    try {
      setIsActionLoading(true);
      const res = await updateWord(updatedWord, id);
      if(res.data.status === 'success') {
        onClose();
        handleGetWords();
      }
    } catch(err) {
      console.log("handleGetWords fetch error:", err);
      toast({
        title: 'Hata',
        description: 'Bilinmeyen bir hata oluştu.',
        status: 'error'
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setIsActionLoading(true);
      const res = await deleteWord(id);
      if(res.data.status === 'success') {
        onClose();
        handleGetWords();
      }
    } catch(err) {
      console.log("handleGetWords fetch error:", err);
      toast({
        title: 'Hata',
        description: 'Bilinmeyen bir hata oluştu.',
        status: 'error'
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSaveWord = async (newWordData) => {
    try {
      setIsActionLoading(true);
      const res = await addWord(newWordData);
      if (res.data.status === 'success') {
        onClose();
        handleGetWords();
      }
      return res;
    } catch(err) {
      console.log("handleSaveWord fetch error:", err);
      toast({
        title: 'Hata',
        description: 'Bilinmeyen bir hata oluştu.',
        status: 'error'
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const onPageChange = (page) => {
    setPageIndex(page);
  }

  const retry = () => {
    if (isLearnedWordsPage) {
      handleGetLearnedWords();
    } else {
      handleGetWords();
    }
  }

  useEffect(() => {
    retry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, pageSize, debouncedSearch, selectedDate.from, selectedDate.to]);

  return {
    headings,
    tableData,
    openAddModal,
    openEditModal,
    openDeleteModal,
    openUnlearnModal,
    handleEditWord,
    handleDelete,
    handleSaveWord,
    editData,
    modalType,
    isOpen,
    onClose,
    isOpenGameModal,
    onOpenGameModal,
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
    isSearching: debouncedSearch.length > 0,
    dailyLearnedWordsData,
    selectedDate,
    setSelectedDate,
    handleUnlearnWord
  };
}

export default useWordListHandler;
