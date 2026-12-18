import { useState, useEffect } from 'react'
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter, Flex, Box, Text, Button, IconButton, Progress, useToast } from '@chakra-ui/react';
import Loader from '../../common/Loader';
import { WORD_TYPE_LABELS } from '../../../common/constants/wordTypes';
import { useLocation } from 'react-router';
import useDailywordModalStore from '../../../store/modal/dailyWordModalStore';
import useAuthStore from '../../../store/auth/authStore';
import { speakText } from '../../../utils/speech';
import { markWordAsLearned } from '../../../services/word';
import { accentMap } from "../../../common/constants/accents";

function EmptyState({ emoji, title, text }) {
    return (
        <Flex direction="column" align="center" textAlign="center" gap={3} py={10}>
            <Text fontSize="40px">{emoji}</Text>
            <Text fontWeight={800} fontSize="20px">{title}</Text>
            <Text color="ink.500">{text}</Text>
        </Flex>
    );
}

function DailyWordsModal() {

    // variables
    const { isOpen, close, words, stats, fetchWords, isLoading, error } = useDailywordModalStore();
    const { userData } = useAuthStore();
    const accentChoice = accentMap[userData?.settings?.accentChoice] || 'en-US';
    const location = useLocation();
    const toast = useToast();
    // Oturum yokken (ör. süresi dolup giriş ekranına dönüldüğünde) tekrar penceresi açılmaz.
    const isModalOpen = isOpen && Boolean(userData?.email) && location.pathname !== '/';
    const [activeWordIndex, setActiveWordIndex] = useState(0);
    const [isRevealed, setIsRevealed] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState({ remembered: 0, forgotten: 0 });

    const total = words?.length || 0;
    const isFinished = total > 0 && activeWordIndex >= total;
    const activeWord = isFinished ? null : words?.[activeWordIndex];
    const progress = total ? (Math.min(activeWordIndex, total) / total) * 100 : 0;

    // methods
    const resetSession = () => {
        setActiveWordIndex(0);
        setIsRevealed(false);
        setResult({ remembered: 0, forgotten: 0 });
    };

    const handleClose = () => {
        resetSession();
        close();
    };

    // Cevap kaydedilmeden sonraki kelimeye geçilmez: hiçbir cevap kaybolmaz.
    const handleAnswer = async (remembered) => {
        if (!activeWord || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await markWordAsLearned(activeWord.id, remembered);
            setResult((prev) => ({
                remembered: prev.remembered + (remembered ? 1 : 0),
                forgotten: prev.forgotten + (remembered ? 0 : 1),
            }));
            setActiveWordIndex((prev) => prev + 1);
            setIsRevealed(false);
        } catch {
            toast({ status: "error", title: "Cevabın kaydedilemedi", description: "Lütfen tekrar dene." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const speak = () => speakText(activeWord?.word, accentChoice).catch(() => { });

    // effects
    useEffect(() => {
        if (isOpen && isModalOpen) {
            resetSession();
            fetchWords();
        }
    }, [isOpen, isModalOpen]);

    const renderEmpty = () => {
        if (!stats?.totalWords) {
            return <EmptyState emoji="📝" title="Henüz kelimen yok" text="İlk kelimeni ekle ya da Kelime paketleri sayfasından hazır bir paket seç." />;
        }
        if (stats?.reviewedToday > 0) {
            return <EmptyState emoji="🎉" title="Bugünkü tekrarını tamamladın" text="Yarın yeni kelimeler ve tekrar zamanı gelenler seni bekliyor olacak." />;
        }
        return <EmptyState emoji="✅" title="Bugün tekrar edecek kelimen yok" text="Kelimelerin bir sonraki tekrar günü gelince burada olacak. Bu arada yeni kelimeler ekleyebilirsin." />;
    };

    return (
        <Modal onClose={handleClose} isOpen={isOpen && isModalOpen} isCentered size={{ base: "full", sm: "md" }}>
            <ModalOverlay />
            <ModalContent bg="ink.50" borderRadius={{ base: 0, sm: "28px" }}>
                <ModalHeader pb={2}>
                    <Text fontSize="13px" color="ink.500" fontWeight={600}>Bugünün tekrarı</Text>
                    {total > 0 && !isFinished && (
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
                        renderEmpty()
                    ) : isFinished ? (
                        <EmptyState
                            emoji="🎉"
                            title="Bugünkü tekrarını tamamladın"
                            text={`${result.remembered} kelimeyi biliyordun${result.forgotten ? `, ${result.forgotten} kelime yarın yeniden gelecek` : ""}. Bildiklerin giderek daha seyrek tekrar edilecek.`}
                        />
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
                            <IconButton
                                mt={5}
                                w="56px"
                                h="56px"
                                variant="primary"
                                aria-label={`Sesli dinle: ${activeWord?.word}`}
                                icon={<Box as="i" className="icon-volume-up" fontSize="22px" />}
                                onClick={speak}
                            />
                            {isRevealed ? (
                                <>
                                    {activeWord?.description && (
                                        <Text mt={5} fontSize="17px" color="ink.700" fontWeight={700}>{activeWord.description}</Text>
                                    )}
                                    {(activeWord?.examples || activeWord?.example) && (
                                        <Text mt={3} fontSize="15px" color="ink.600" fontStyle="italic">
                                            “{activeWord.examples || activeWord.example}”
                                        </Text>
                                    )}
                                </>
                            ) : (
                                <Text mt={5} fontSize="14px" color="ink.500">
                                    Anlamını hatırlamaya çalış, sonra kontrol et.
                                </Text>
                            )}
                        </Box>
                    )}
                </ModalBody>
                {total > 0 && (
                    <ModalFooter gap={3} pb="max(24px, env(safe-area-inset-bottom))">
                        {isFinished ? (
                            <Button flex={1} size="lg" variant="primary" onClick={handleClose}>
                                Kapat
                            </Button>
                        ) : isRevealed ? (
                            <>
                                <Button flex={1} size="lg" variant="outline" onClick={() => handleAnswer(false)} isDisabled={isSubmitting}>
                                    Tekrar göster
                                </Button>
                                <Button flex={1} size="lg" variant="primary" onClick={() => handleAnswer(true)} isLoading={isSubmitting}>
                                    Biliyorum
                                </Button>
                            </>
                        ) : (
                            <Button flex={1} size="lg" variant="primary" onClick={() => setIsRevealed(true)}>
                                Anlamını göster
                            </Button>
                        )}
                    </ModalFooter>
                )}
            </ModalContent>
        </Modal>
    )
}

export default DailyWordsModal;
