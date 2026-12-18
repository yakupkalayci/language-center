import { create } from "zustand";
import { getDailyLearningWords } from "../../services/word";
import useAuthStore from "../auth/authStore";

const useDailywordModalStore = create((set) => ({
    isOpen: useAuthStore.getState().userData?.settings?.showDailyLearningWordModal ?? false,
    isLoading: false,
    error: null,
    words: [],
    stats: null,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    fetchWords: async () => {
        try {
            set({ isLoading: true, error: null });
            const response = await getDailyLearningWords();
            const res = await response.data;
            const { words, stats } = res.data;
            set({ words, stats: stats ?? null });
        } catch(err) {
            console.log("fetchWords error", err);
            set({ error: err.message });
        } finally {
            set({ isLoading: false });
        }
    }
}));

export default useDailywordModalStore;