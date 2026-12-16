import { useCallback, useEffect, useState } from "react";
import { getLeaderboard } from "../services/leaderboard";

function useLeaderboard(period = "week") {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(false);
      const res = await getLeaderboard(period);
      setData(res.data.data);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return { data, isLoading, error, retry: fetchLeaderboard };
}

export default useLeaderboard;
