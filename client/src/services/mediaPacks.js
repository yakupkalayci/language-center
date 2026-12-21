import { api } from "./api";
import { ENDPOINTS } from "./constant";
import { trackEvent, trackActivation } from "../utils/analytics";

export async function getMediaPacks() {
    const res = await api('GET', ENDPOINTS.MEDIA_PACKS.LIST);
    return res.data.data.packs;
}

export async function getMediaPack(packId) {
    const res = await api('GET', ENDPOINTS.MEDIA_PACKS.DETAIL.replace(':id', packId));
    return res.data.data.pack;
}

// words verilmezse paketin tamamı eklenir.
export async function addMediaPack(packId, words) {
    const res = await api('POST', ENDPOINTS.MEDIA_PACKS.ADD.replace(':id', packId), words ? { words } : undefined);
    const data = res.data.data;
    trackActivation(data.activation);
    trackEvent('media_pack_added', { pack: packId, added: data.added, mode: words ? 'selected' : 'all' });
    return data;
}
