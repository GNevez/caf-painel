import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';

export interface InactiveProduct {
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
  active: boolean;
}

export const useInactiveProductsList = () => {
  const [produtos, setProdutos] = useState<InactiveProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProdutos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get('/api/produto/inactive');
      setProdutos(response.data);
    } catch (err: any) {
      console.error('Erro ao carregar produtos desativados:', err);
      setError(err.response?.data?.message || 'Erro ao carregar produtos desativados');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProdutos();
  }, []);

  const refetch = () => {
    fetchProdutos();
  };

  return {
    produtos,
    isLoading,
    error,
    refetch
  };
};
