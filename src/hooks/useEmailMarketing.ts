import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "@/lib/api";
import {
  SegmentoCounts,
  EmailMarketingDto,
  EmailMarketingResult,
  PreviewEmailResult,
} from "@/interfaces/emailMarketing";

export function useEmailMarketing() {
  const [segmentoCounts, setSegmentoCounts] = useState<SegmentoCounts>({
    todos: 0,
    compradores: 0,
    naoCompradores: 0,
  });
  const [isLoadingCounts, setIsLoadingCounts] = useState(true);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [result, setResult] = useState<EmailMarketingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchSegmentoCounts = useCallback(async () => {
    setIsLoadingCounts(true);
    try {
      const response = await apiRequest.get("/api/emailmarketing/destinatarios");
      setSegmentoCounts(response.data);
    } catch (err) {
      console.error("Erro ao carregar contagem de segmentos:", err);
    } finally {
      setIsLoadingCounts(false);
    }
  }, []);

  useEffect(() => {
    fetchSegmentoCounts();
  }, [fetchSegmentoCounts]);

  const getSegmentoCount = useCallback(
    (segmento: number): number => {
      switch (segmento) {
        case 0:
          return segmentoCounts.todos;
        case 1:
          return segmentoCounts.compradores;
        case 2:
          return segmentoCounts.naoCompradores;
        default:
          return 0;
      }
    },
    [segmentoCounts]
  );

  const generatePreview = useCallback(async (dto: EmailMarketingDto): Promise<boolean> => {
    setIsLoadingPreview(true);
    setError(null);

    try {
      const response = await apiRequest.post<PreviewEmailResult>(
        "/api/emailmarketing/preview",
        dto
      );
      setPreviewHtml(response.data.html);
      return true;
    } catch (err: any) {
      setError(err.response?.data || "Erro ao gerar preview");
      return false;
    } finally {
      setIsLoadingPreview(false);
    }
  }, []);

  const sendCampaign = useCallback(async (dto: EmailMarketingDto): Promise<boolean> => {
    setIsSending(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiRequest.post<EmailMarketingResult>(
        "/api/emailmarketing/enviar",
        dto
      );
      setResult(response.data);
      return true;
    } catch (err: any) {
      setError(err.response?.data || "Erro ao enviar emails");
      return false;
    } finally {
      setIsSending(false);
    }
  }, []);

  const clearState = useCallback(() => {
    setResult(null);
    setError(null);
    setPreviewHtml("");
  }, []);

  return {
    segmentoCounts,
    isLoadingCounts,
    isLoadingPreview,
    isSending,
    previewHtml,
    result,
    error,
    getSegmentoCount,
    generatePreview,
    sendCampaign,
    clearState,
    refetchCounts: fetchSegmentoCounts,
  };
}
