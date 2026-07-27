import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "@/lib/api";

export enum StatusNotaFiscal {
  Pendente = "Pendente",
  Autorizada = "Autorizada",
  Cancelada = "Cancelada",
  Rejeitada = "Rejeitada",
  Inutilizada = "Inutilizada",
}

export interface PedidoNfe {
  id: number;
  codigoPedido: string;
  nomeCliente: string;
  emailCliente: string;
  totalPedido: number;
  dataPedido: string;
  status: number;
  statusDescricao: string;
  temNotaFiscal: boolean;
  notaFiscalId: number | null;
  numeroNfe: number | null;
  serieNfe: number | null;
  chaveAcesso: string | null;
  statusNfe: string | null;
  dataEmissaoNfe: string | null;
}

export interface PaginatedPedidoNfe {
  items: PedidoNfe[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface NfeEstatisticas {
  totalPedidos: number;
  pedidosComNota: number;
  pedidosSemNota: number;
  notasAutorizadas: number;
  notasCanceladas: number;
  notasPendentes: number;
  notasRejeitadas: number;
  valorTotalNotas: number;
}

export interface NfeStatus {
  configurado: boolean;
  mensagem: string;
}

export interface NfeResponse {
  sucesso: boolean;
  mensagem: string | null;
  notaFiscalId: number | null;
  chaveAcesso: string | null;
  protocoloAutorizacao: string | null;
  codigoStatus: number | null;
  mensagemStatus: string | null;
  xmlNfe: string | null;
  linkDanfe: string | null;
}

export interface ConsultaNfe {
  id: number;
  pedidoId: number;
  codigoPedido: string;
  numero: number;
  serie: number;
  chaveAcesso: string;
  status: string;
  codigoStatus: number | null;
  mensagemStatus: string | null;
  ambiente: string;
  valorTotal: number;
  dataEmissao: string;
  dataAutorizacao: string | null;
  protocoloAutorizacao: string | null;
}

type TabFilter = "all" | "com-nota" | "sem-nota";

export function useNfePedidos(
  tabFilter: TabFilter = "all",
  pageNumber: number = 1,
  pageSize: number = 10,
  busca?: string
) {
  const [data, setData] = useState<PaginatedPedidoNfe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedidos = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      let endpoint = "/api/nfe/pedidos";
      if (tabFilter === "com-nota") {
        endpoint = "/api/nfe/pedidos/com-nota";
      } else if (tabFilter === "sem-nota") {
        endpoint = "/api/nfe/pedidos/sem-nota";
      }

      const params = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });

      if (busca && busca.trim()) {
        params.append("busca", busca.trim());
      }

      const response = await apiRequest.get(`${endpoint}?${params}`);
      setData(response.data);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao carregar pedidos";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [tabFilter, pageNumber, pageSize, busca]);

  useEffect(() => {
    fetchPedidos();
  }, [fetchPedidos]);

  return {
    pedidos: data?.items ?? [],
    pagination: {
      totalCount: data?.totalCount ?? 0,
      pageNumber: data?.pageNumber ?? 1,
      pageSize: data?.pageSize ?? 10,
      totalPages: data?.totalPages ?? 0,
    },
    isLoading,
    error,
    refetch: fetchPedidos,
  };
}

export function useNfeEstatisticas() {
  const [estatisticas, setEstatisticas] = useState<NfeEstatisticas | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEstatisticas = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiRequest.get("/api/nfe/estatisticas");
      setEstatisticas(response.data);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao carregar estatísticas";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEstatisticas();
  }, [fetchEstatisticas]);

  return { estatisticas, isLoading, error, refetch: fetchEstatisticas };
}

export function useNfeStatus() {
  const [status, setStatus] = useState<NfeStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiRequest.get("/api/nfe/status");
      setStatus(response.data);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao verificar status";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return { status, isLoading, error, refetch: fetchStatus };
}

// Funções de ação para NF-e
export async function emitirNfe(
  pedidoId: number,
  naturezaOperacao?: string
): Promise<NfeResponse> {
  const response = await apiRequest.post("/api/nfe/emitir", {
    pedidoId,
    naturezaOperacao: naturezaOperacao ?? "VENDA DE MERCADORIA",
  });
  return response.data;
}

export async function cancelarNfe(
  notaFiscalId: number,
  motivo: string
): Promise<NfeResponse> {
  const response = await apiRequest.post("/api/nfe/cancelar", {
    notaFiscalId,
    motivo,
  });
  return response.data;
}

export async function consultarNfe(chaveAcesso: string): Promise<NfeResponse> {
  const response = await apiRequest.get(`/api/nfe/consultar/${chaveAcesso}`);
  return response.data;
}

export async function obterNotasPorPedido(
  pedidoId: number
): Promise<ConsultaNfe[]> {
  const response = await apiRequest.get(`/api/nfe/pedido/${pedidoId}`);
  return response.data;
}

export function getXmlUrl(notaFiscalId: number): string {
  return `${process.env.NEXT_PUBLIC_API_URL}/api/nfe/${notaFiscalId}/xml`;
}

export function getDanfeUrl(notaFiscalId: number): string {
  return `${process.env.NEXT_PUBLIC_API_URL}/api/nfe/${notaFiscalId}/danfe`;
}

export async function enviarNfePorEmail(
  notaFiscalId: number,
  email?: string
): Promise<NfeResponse> {
  const response = await apiRequest.post(`/api/nfe/${notaFiscalId}/enviar-email`, {
    email,
  });
  return response.data;
}
