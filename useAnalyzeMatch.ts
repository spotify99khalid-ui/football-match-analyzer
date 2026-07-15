import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import type { MatchAnalysisResponse } from "@/types/football";

interface AnalyzeParams {
  team1: string;
  team2: string;
}

async function analyzeMatch(params: AnalyzeParams): Promise<MatchAnalysisResponse> {
  const { data } = await axios.post<MatchAnalysisResponse>("/api/analyze", params);
  return data;
}

/**
 * Hook لتشغيل تحليل المباراة عبر React Query
 * يُستخدم كـ mutation لأن التحليل يتم عند الطلب (عند الضغط على الزر) وليس تلقائيًا
 */
export function useAnalyzeMatch() {
  return useMutation({
    mutationFn: analyzeMatch,
  });
}
