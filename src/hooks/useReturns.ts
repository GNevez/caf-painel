import { useState, useEffect, useCallback } from "react";
import apiClient from "@/lib/api";

export enum ReturnStatus {
  Solicitado = 0,
  SolicitacaoEnviada = 1,
  Enviado = 2,
  EmAnalise = 3,
  ReembolsoEmitido = 4,
  Rejeitado = 5,
  Reembolsado = 6,
}

export interface ReturnItem {
  id: number;
  devolucaoId: number;
  itemCarrinhoId: number;
  produtoId: number;
  produtoNome: string;
  corId: number;
  corNome: string;
  quantidade: number;
}

export interface Return {
  id: number;
  pedidoId: number;
  codigoPedido?: string;
  pagarmeOrderId?: string;
  cpf: string;
  nomeCliente: string;
  email: string;
  status: ReturnStatus;
  dataCriacao: string;
  dataAtualizacao?: string;
  // Dados do Correios - Logística Reversa
  codigoPostagem?: string;
  codigoRastreamento?: string;
  dataLimitePostagem?: string;
  urlEtiqueta?: string;
  // Dados do Reembolso
  valorReembolsado?: number;
  dataReembolso?: string;
  pagarmeChargeId?: string;
  pagarmeRefundStatus?: string;
  itens: ReturnItem[];
}

interface PaginationInfo {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

interface UseReturnsResult {
  returns: Return[] | null;
  pagination: PaginationInfo;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  updateStatus: (
    id: number,
    newStatus: ReturnStatus,
    observacoes?: string,
    enviarEmail?: boolean
  ) => Promise<void>;
}

export const useReturns = (
  status?: ReturnStatus,
  page: number = 1,
  pageSize: number = 10,
  busca?: string
): UseReturnsResult => {
  const [returns, setReturns] = useState<Return[] | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: page,
    pageSize,
    totalPages: 0,
    totalCount: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReturns = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      if (status !== undefined) {
        params.append("status", status.toString());
      }

      if (busca && busca.trim()) {
        params.append("busca", busca.trim());
      }

      const response = await apiClient.get(`/api/Devolucao?${params}`);

      setReturns(response.data.items || []);
      setPagination({
        pageNumber: response.data.pageNumber || page,
        pageSize: response.data.pageSize || pageSize,
        totalPages: response.data.totalPages || 0,
        totalCount: response.data.totalCount || 0,
        hasPreviousPage: response.data.hasPreviousPage || false,
        hasNextPage: response.data.hasNextPage || false,
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erro ao buscar devoluções"
      );
      setReturns([]);
    } finally {
      setIsLoading(false);
    }
  }, [status, page, pageSize, busca]);

  const updateStatus = async (
    id: number,
    newStatus: ReturnStatus,
    observacoes?: string,
    enviarEmail: boolean = true
  ) => {
    try {
      await apiClient.put(`/api/Devolucao/${id}/status`, {
        Status: newStatus,
        Observacoes: observacoes || null,
        EnviarEmail: enviarEmail,
      });
      await fetchReturns();
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message || err.message || "Erro ao atualizar status"
      );
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [fetchReturns]);

  return {
    returns,
    pagination,
    isLoading,
    error,
    refetch: fetchReturns,
    updateStatus,
  };
};
