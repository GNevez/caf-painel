import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export enum OrderStatus {
  AguardandoConfirmacao = 0,
  EmSeparacao = 1,
  ACaminho = 2,
  Finalizado = 3,
  Cancelado = 4,
}

export interface OrderItem {
  id: number;
  produtoId: number;
  produtoNome: string;
  produtoSlug: string;
  produtoPreco: number;
  produtoImagem: string;
  corId: number;
  corNome: string;
  corHex1: string | null;
  corHex2: string | null;
  quantidade: number;
  precoTotalItem: number;
}

export interface OrderAddress {
  id: number;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  cidade: string;
  estado: string;
}

export interface Order {
  id: number;
  clienteId: number;
  clienteNome: string;
  clienteEmail: string;
  clienteTelefone: string | null;
  status: OrderStatus;
  precoFrete: number | null;
  totalPedido: number;
  descontoPorUnidade: number;
  descontoCupom: number;
  dataPedido: string;
  dataAtualizacao: string | null;
  codigoRastreamento: string | null;
  metodoPagamento: string;
  observacoes: string | null;
  motivoCancelamento: string | null;
  enderecoEntrega: OrderAddress;
  itens: OrderItem[];
}

export interface PaginatedResponse {
  items: Order[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export function useOrders(
  status?: OrderStatus,
  pageNumber: number = 1,
  pageSize: number = 7,
  busca?: string
) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState({
    totalCount: 0,
    pageNumber: 1,
    pageSize: 7,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const endpoint =
        status !== undefined ? `/api/Pedido/status/${status}` : "/api/Pedido";

      const params = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });

      if (busca && busca.trim()) {
        params.append("busca", busca.trim());
      }

      const response = await apiRequest.get(`${endpoint}?${params}`);

      // Suportar resposta paginada (objeto) e resposta simples (array)
      if (Array.isArray(response.data)) {
        const arr = response.data as Order[];
        setOrders(arr);
        setPagination({
          totalCount: arr.length,
          pageNumber,
          pageSize,
          totalPages: Math.max(1, Math.ceil(arr.length / pageSize)),
        });
      } else if (response.data && Array.isArray((response.data as any).items)) {
        const data = response.data as PaginatedResponse;
        setOrders(data.items);
        setPagination({
          totalCount: data.totalCount,
          pageNumber: data.pageNumber,
          pageSize: data.pageSize,
          totalPages: data.totalPages,
        });
      } else {
        // Fallback defensivo
        setOrders([]);
        setPagination({ totalCount: 0, pageNumber, pageSize, totalPages: 0 });
      }
    } catch (err: any) {
      console.error("Erro ao buscar pedidos:", err);
      setError(err.response?.data?.message || "Erro ao carregar pedidos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [status, pageNumber, pageSize, busca]);

  return {
    orders,
    pagination,
    isLoading,
    error,
    refetch: fetchOrders,
  };
}
