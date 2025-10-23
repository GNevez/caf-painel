"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

export type Cupom = {
  id: number;
  codigo: string;
  descricao?: string | null;
  tipoDesconto: "percentual" | "fixo";
  valorDesconto: number;
  valorMinimoCompra?: number | null;
  valorMaximoDesconto?: number | null;
  quantidadeMaximaUsos?: number | null;
  quantidadeUsosAtual: number;
  usosPorUsuario: number;
  dataInicio: string;
  dataExpiracao?: string | null;
  ativo: boolean;
};

export type DescontoQuantidade = {
  id: number;
  quantidadeMinima: number;
  quantidadeMaxima: number;
  valorPromocional: number;
  descricao?: string | null;
  ativo: boolean;
};

export function usePromotions() {
  const [cupons, setCupons] = useState<Cupom[]>([]);
  const [descontos, setDescontos] = useState<DescontoQuantidade[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cupomRes, descRes] = await Promise.all([
        apiRequest.get<Cupom[]>("/api/cupom"),
        apiRequest.get<DescontoQuantidade[]>("/api/descontoquantidade/all"),
      ]);
      setCupons(cupomRes.data as unknown as Cupom[]);
      setDescontos(descRes.data as unknown as DescontoQuantidade[]);
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || "Erro ao carregar promoções");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // CRUD Cupons
  const createCupom = useCallback(async (payload: Omit<Cupom, "id" | "quantidadeUsosAtual" | "ativo"> & { ativo?: boolean }) => {
    const res = await apiRequest.post<Cupom>("/api/cupom", payload);
    await fetchAll();
    return res.data as unknown as Cupom;
  }, [fetchAll]);

  const updateCupom = useCallback(async (id: number, payload: Partial<Cupom>) => {
    await apiRequest.put(`/api/cupom/${id}`, { id, ...payload });
    await fetchAll();
  }, [fetchAll]);

  const deleteCupom = useCallback(async (id: number) => {
    await apiRequest.delete(`/api/cupom/${id}`);
    await fetchAll();
  }, [fetchAll]);

  const toggleCupom = useCallback(async (id: number) => {
    await apiRequest.patch(`/api/cupom/${id}/toggle`);
    await fetchAll();
  }, [fetchAll]);

  // CRUD Descontos por quantidade
  const createDesconto = useCallback(async (payload: Omit<DescontoQuantidade, "id">) => {
    const res = await apiRequest.post<DescontoQuantidade>("/api/descontoquantidade", payload);
    await fetchAll();
    return res.data as unknown as DescontoQuantidade;
  }, [fetchAll]);

  const updateDesconto = useCallback(async (id: number, payload: Partial<DescontoQuantidade>) => {
    await apiRequest.put(`/api/descontoquantidade/${id}`, { id, ...payload });
    await fetchAll();
  }, [fetchAll]);

  const deleteDesconto = useCallback(async (id: number) => {
    await apiRequest.delete(`/api/descontoquantidade/${id}`);
    await fetchAll();
  }, [fetchAll]);

  const toggleDesconto = useCallback(async (id: number) => {
    await apiRequest.patch(`/api/descontoquantidade/${id}/toggle`);
    await fetchAll();
  }, [fetchAll]);

  // Helpers para mapear faixas 2,3,4+
  const faixa2 = useMemo(() => descontos.find(d => d.quantidadeMinima === 2 && d.quantidadeMaxima === 2) || null, [descontos]);
  const faixa3 = useMemo(() => descontos.find(d => d.quantidadeMinima === 3 && d.quantidadeMaxima === 3) || null, [descontos]);
  const faixa4 = useMemo(() => descontos.find(d => d.quantidadeMinima === 4 && d.quantidadeMaxima >= 4) || null, [descontos]);

  const upsertFaixa = useCallback(async (min: number, max: number, valor: number, descricao?: string) => {
    const existing = descontos.find(d => d.quantidadeMinima === min && d.quantidadeMaxima === max);
    if (existing) {
      await updateDesconto(existing.id, { 
        quantidadeMinima: min,
        quantidadeMaxima: max,
        valorPromocional: valor, 
        descricao,
        ativo: existing.ativo 
      });
      return existing.id;
    }
    const novo = await createDesconto({ quantidadeMinima: min, quantidadeMaxima: max, valorPromocional: valor, descricao, ativo: true });
    return novo.id;
  }, [descontos, updateDesconto, createDesconto]);

  return {
    loading,
    error,
    cupons,
    descontos,
    faixa2,
    faixa3,
    faixa4,
    fetchAll,
    createCupom,
    updateCupom,
    deleteCupom,
    toggleCupom,
    createDesconto,
    updateDesconto,
    deleteDesconto,
    toggleDesconto,
    upsertFaixa,
  };
}
