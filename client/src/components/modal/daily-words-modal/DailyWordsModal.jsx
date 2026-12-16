import { useState, useEffect } from 'react'
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter, Flex, Box, Text, Button, IconButton, Progress } from '@chakra-ui/react';
import Loader from '../../common/Loader';
import { WORD_TYPE_LABELS } from '../../../common/constants/wordTypes';
import { useLocation } from 'react-router';
import useDailywordModalStore from '../../../store/modal/dailyWordModalStore';
import useAuthStore from '../../../store/auth/authStore';
import { speakText } from '../../../utils/speech';
import { markWordAsLearned } from '../../../services/word';
import { accentMap } from "../../../common/constants/accents";

function DailyWordsModal() {

    // variables
    const { isOpen, close, words, fetchWords, isLoading, error } = useDailywordModalStore();
    const { userData } = useAuthStore();
    const accentChoice = accentMap[userData?.settings?.accentChoice] || 'en-US';
    const location = useLocation();
    const isModalOpen = isOpen && location.pathname !== '/';
    const [activeWordIndex, setActiveWordIndex] = useState(0);

    // methods
    const handleNavigateWords = (type) => {
        if (type === "prev") {
            const prevIndex = activeWordIndex - 1 < 0 ? words.length - 1 : activeWordIndex - 1;
            setActiveWordIndex(prevIndex);
            handleMarkWordAsLearned();
        } else if (type === "next") {
            const nextIndex = activeWordIndex + 1 > words?.length - 1 ? 0 : activeWordIndex + 1;
            setActiveWordIndex(nextIndex);
            handleMarkWordAsLearned();
        }
    }

    const handleClose = () => {
        setActiveWordIndex(0);
        close();
    }

    const handleMarkWordAsLearned = async () => {
        const wordId = words?.[activeWordIndex]?.id;
        if (!wordId) return;
        await markWordAsLearned(wordId);
    }

    // effects
    useEffect(() => {
        if (isOpen && isModalOpen) {
            fetchWords();
        }
    }, [isOpen, isModalOpen]);

    const activeWord = words?.[activeWordIndex];
    const total = words?.length || 0;
    const progress = total ? ((activeWordIndex + 1) / total) * 100 : 0;
    const speak = () => speakText(activeWord?.word, accentChoice).catch(() => { });

    return (
        <Modal onClose={handleClose} isOpen={isOpen && isModalOpen} isCentered size={{ base: "full", sm: "md" }}>
            <ModalOverlay />
            <ModalContent bg="ink.50" borderRadius={{ base: 0, sm: "28px" }}>
                <ModalHeader pb={2}>
                    <Text fontSize="13px" color="ink.500" fontWeight={600}>Bugünün tekrarı</Text>
                    {total > 0 && (
                        <Text fontSize="20px" fontWeight={800}>{activeWordIndex + 1} / {total} kelime</Text>
                    )}
                    {total > 0 && (
                        <Progress value={progress} size="sm" borderRadius="full" mt={3} bg="ink.200" sx={{ "& > div": { bg: "brand.500" } }} />
                    )}
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex" flexDirection="column" justifyContent={{ base: "center", sm: "flex-start" }}>
                    {isLoading ? (
                        <Box py={12}><Loader /></Box>
                    ) : error ? (
                        <Text color="danger.500" textAlign="center" py={10}>{error}</Text>
                    ) : total === 0 ? (
                        <Flex direction="column" align="center" textAlign="center" gap={3} py={10}>
                            <Text fontSize="40px">🎉</Text>
                            <Text fontWeight={800} fontSize="20px">Harika iş!</Text>
                            <Text color="ink.500">Listendeki tüm kelimeleri öğrendin. Yeni kelimeler ekleyerek devam et.</Text>
                        </Flex>
                    ) : (
                        <Box bg="white" borderRadius="24px" p={{ base: 6, md: 8 }} boxShadow="raised" textAlign="center">
                            {activeWord?.type && (
                                <Text display="inline-block" fontSize="11px" fontWeight={800} letterSpacing="0.08em" color="brand.700" bg="brand.50" px={2.5} py={1} borderRadius="full">
                                    {(WORD_TYPE_LABELS[activeWord.type] || activeWord.type).toLocaleUpperCase("tr-TR")}
                                </Text>
                            )}
                            <Text mt={3} fontSize={{ base: "34px", md: "40px" }} fontWeight={800} letterSpacing="-0.03em" lineHeight={1.1} wordBreak="break-word">
                                {activeWord?.word}
                            </Text>
                            {activeWord?.description && (
                                <Text mt={1} fontSize="17px" color="ink.500" fontWeight={600}>{activeWord.description}</Text>
                            )}
                            <IconButton
                                mt={5}
                                w="56px"
                                h="56px"
                                variant="primary"
                                aria-label={`Sesli dinle: ${activeWord?.word}`}
                                icon={<Box as="i" className="icon-volume-up" fontSize="22px" />}
                                onClick={speak}
                            />
                            {(activeWord?.examples || activeWord?.example) && (
                                <Text mt={5} fontSize="15px" color="ink.600" fontStyle="italic">
                                    “{activeWord.examples || activeWord.example}”
                                </Text>
                            )}
                        </Box>
                    )}
                </ModalBody>
                {total > 0 && (
                    <ModalFooter gap={3} pb="max(24px, env(safe-area-inset-bottom))">
                        <Button flex={1} size="lg" variant="outline" onClick={() => handleNavigateWords("prev")}>
                            Önceki
                        </Button>
                        <Button flex={1} size="lg" variant="primary" onClick={() => handleNavigateWords("next")}>
                            Sonraki
                        </Button>
                    </ModalFooter>
                )}
            </ModalContent>
        </Modal>
    )
}

export default DailyWordsModal;
