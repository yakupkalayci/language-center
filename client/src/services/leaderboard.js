import { api } from "./api";
import { ENDPOINTS } from "./constant";

export async function getLeaderboard(period = "week") {
    return api("GET", ENDPOINTS.LEADERBOARD.GET, { period });
}
