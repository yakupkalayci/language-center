import { Container, Box, Text, Flex } from "@chakra-ui/react";
import useWordListHandler from "../../hooks/useWordListHandlers";
import PageHeader from "../../components/header/PageHeader";
import WordList from "../../components/list/WordList";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Icon from "../../components/common/Icon";
import WordModal from "../../components/modal/word-modal/WordModal";
import WordSearchInput from "../../components/list/WordSearchInput";

function LearnedWordsPage() {
    const {
        headings,
        tableData,
        modalType,
        openUnlearnModal,
        isOpen,
        onClose,
        editData,
        isLoading,
        error,
        pageIndex,
        totalPages,
        onPageChange,
        retry,
        dailyLearnedWordsData,
        selectedDate,
        setSelectedDate,
        handleUnlearnWord,
        search,
        setSearch,
        isSearching,
    } = useWordListHandler(undefined, true);

    const formattedDailyLearnedWordsData = dailyLearnedWordsData.map(data => {
        return {
            date: new Date(data.date).toLocaleDateString('tr-TR'),
            count: data.count
        };
    });

    return (
        <Container>
            <PageHeader
                title="Öğrendiğim Kelimeler"
                pageType="learnedWords"
                hasDateFilter={true}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
            />
            <WordSearchInput value={search} onChange={setSearch} />
            {
                tableData?.words?.length === 0 && !isSearching ? (
                    <Flex layerStyle="card" direction="column" justify="center" align="center" textAlign="center" gap={3} py={12} px={4}>
                        <Box layerStyle="iconChip">
                            <Icon icon="leaderboard" size={20} color="currentColor" />
                        </Box>
                        <Text fontSize="17px" fontWeight={700}>Bu tarihler arasında öğrenilen kelime yok</Text>
                        <Text color="ink.500" maxW="360px">Günlük tekrarı tamamladıkça öğrendiğin kelimeler burada görünecek.</Text>
                    </Flex>
                ) : (
                    <>
                        <Box layerStyle="card" p={{ base: 3, md: 5 }} mb={{ base: 4, md: 6 }} h={{ base: "280px", md: "360px" }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={formattedDailyLearnedWordsData} margin={{ bottom: 20 }}>
                                    <CartesianGrid stroke="#EEEEF5" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12, fill: "#75748C" }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis allowDecimals={false} width={32} tick={{ fontSize: 12, fill: "#75748C" }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: "#F3F2FF" }} contentStyle={{ borderRadius: 12, border: "1px solid #E1E0EC" }} formatter={(value) => [value, "Kelime"]} />
                                    <Bar dataKey="count" fill="#6D5DEF" radius={[6, 6, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </Box>
                        <WordList
                            type="page"
                            headings={headings}
                            data={tableData}
                            openModal={openUnlearnModal}
                            loading={isLoading}
                            error={error}
                            pageIndex={pageIndex}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                            retry={retry}
                            isLearnedWordsPage={true}
                            searchQuery={isSearching ? search.trim() : ""}
                            onClearSearch={() => setSearch("")}
                        />
                        <WordModal
                            onClose={onClose}
                            isOpen={isOpen}
                            handleUnlearnWord={handleUnlearnWord}
                            modalType={modalType}
                            editData={editData}
                        />
                    </>
                )
            }
        </Container>
    )
}

export default LearnedWordsPage;