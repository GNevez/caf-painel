"use client";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface ProdutoListagem {
  id: number;
  nome: string;
  sku: string;
  codigoExterno?: string;
  fabricante?: string;
  slug: string;
  preco: number;
  precoOriginal?: number;
  isSale: boolean;
  isNew: boolean;
  imagemPrincipal: string;
  imagemHover: string;
  categoriaId: number;
  categoriaNome: string;
  coresDisponiveis: Array<{
    id: number;
    nome: string;
    quantidadeEstoque: number;
    hex1?: string;
    hex2?: string;
    imagens: Array<{
      id: number;
      url: string;
      ordem: number;
    }>;
  }>;
}

export function useProductsList() {
  const [produtos, setProdutos] = useState<ProdutoListagem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProdutos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Produto");
      setProdutos(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar produtos:", err);
      setError("Erro ao carregar produtos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProdutos();
  }, []);

  return {
    produtos,
    isLoading,
    error,
    refetch: fetchProdutos,
  };
}
