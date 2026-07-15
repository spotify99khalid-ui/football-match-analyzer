import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export interface TeamSuggestion {
  id: number;
  name: string;
  country: string | null;
  logo: string;
  national: boolean;
}

async function fetchSuggestions(q: string): Promise<TeamSuggestion[]> {
  if (!q || q.length < 2) return [];
  const { data } = await axios.get<{ results: TeamSuggestion[] }>("/api/teams/search", {
    params: { q },
  });
  return data.results;
}

/** اقتراحات تلقائية لأسماء الفرق أثناء الكتابة */
export function useTeamSearch(query: string) {
  return useQuery({
    queryKey: ["team-search", query],
    queryFn: () => fetchSuggestions(query),
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 10,
  });
}
