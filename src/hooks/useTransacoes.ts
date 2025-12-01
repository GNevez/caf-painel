"use client";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export enum TipoTransacao {
  Entrada = 0,
  Saida = 1,
}

export interface Transacao {
  id: number;
  tipo: TipoTransacao;
  valor: number;
  descricao: string;
  metodoPagamento: string;
  pedidoId: number | null;
  dataTransacao: string;
  dataCriacao: string;
}

export interface PaginationInfo {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

export interface TransacoesPaginatedResponse {
  items: Transacao[];
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

export function useTransacoes(tipo?: TipoTransacao, pageNumber: number = 1, pageSize: number = 10) {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: 1,
    pageSize: 10,
    totalPages: 0,
    totalCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransacoes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });
      
      if (tipo !== undefined) {
        params.append("tipo", tipo.toString());
      }
      
      const endpoint = `/api/Transacao?${params.toString()}`;
      const response = await apiRequest.get<TransacoesPaginatedResponse>(endpoint);
      
      setTransacoes(response.data.items);
      setPagination({
        pageNumber: response.data.pageNumber,
        pageSize: response.data.pageSize,
        totalPages: response.data.totalPages,
        totalCount: response.data.totalCount,
      });
    } catch (err: any) {
      setError(err.message || "Erro ao carregar transações");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransacoes();
  }, [tipo, pageNumber, pageSize]);

  return {
    transacoes,
    pagination,
    isLoading,
    error,
    refetch: fetchTransacoes,
  };
}
