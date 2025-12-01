"use client";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";
import { TipoTransacao } from "./useTransacoes";

export function useTotaisTransacoes() {
  const [totalEntradas, setTotalEntradas] = useState<number>(0);
  const [totalSaidas, setTotalSaidas] = useState<number>(0);
  const [saldo, setSaldo] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTotais = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [entradasRes, saidasRes, saldoRes] = await Promise.all([
        apiRequest.get<{ tipo: number; total: number }>(`/api/Transacao/total/${TipoTransacao.Entrada}`),
        apiRequest.get<{ tipo: number; total: number }>(`/api/Transacao/total/${TipoTransacao.Saida}`),
        apiRequest.get<{ saldo: number }>("/api/Transacao/saldo"),
      ]);

      const entradasTotal = typeof entradasRes.data?.total === "number" ? entradasRes.data.total : 0;
      const saidasTotal = typeof saidasRes.data?.total === "number" ? saidasRes.data.total : 0;
      const saldoValor = typeof saldoRes.data?.saldo === "number" ? saldoRes.data.saldo : entradasTotal - saidasTotal;

      setTotalEntradas(entradasTotal);
      setTotalSaidas(saidasTotal);
      setSaldo(saldoValor);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar totais");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTotais();
  }, []);

  return {
    totalEntradas,
    totalSaidas,
    saldo,
    isLoading,
    error,
    refetch: fetchTotais,
  };
}
