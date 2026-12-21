import { api } from "./api";
import { ENDPOINTS } from "./constant";
import { trackEvent, trackActivation } from "../utils/analytics";

export async function getWordPacks() {
    const res = await api('GET', ENDPOINTS.PACKS.LIST);
    return res.data.data.packs;
}

export async function getWordPack(packId) {
    const res = await api('GET', ENDPOINTS.PACKS.DETAIL.replace(':id', packId));
    return res.data.data.pack;
}

// words verilmezse paketin tamamı eklenir.
export async function addWordPack(packId, words) {
    const res = await api('POST', ENDPOINTS.PACKS.ADD.replace(':id', packId), words ? { words } : undefined);
    const data = res.data.data;
    trackActivation(data.activation);
    trackEvent('pack_added', { pack: packId, added: data.added, mode: words ? 'selected' : 'all' });
    return data;
}
