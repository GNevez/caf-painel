"use client";
import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { TipoTransacao } from "./useTransacoes";

interface CriarTransacaoDto {
  tipo: TipoTransacao;
  valor: number;
  descricao: string;
  metodoPagamento: string;
  dataTransacao?: string;
}

interface AtualizarTransacaoDto {
  valor?: number;
  descricao?: string;
  metodoPagamento?: string;
  dataTransacao?: string;
}

export function useTransacaoOperations() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTransacao = async (data: CriarTransacaoDto) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiRequest.post("/api/Transacao", data);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Erro ao criar transação";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const updateTransacao = async (id: number, data: AtualizarTransacaoDto) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiRequest.put(`/api/Transacao/${id}`, data);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Erro ao atualizar transação";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTransacao = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiRequest.delete(`/api/Transacao/${id}`);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Erro ao deletar transação";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createTransacao,
    updateTransacao,
    deleteTransacao,
    isLoading,
    error,
  };
}
