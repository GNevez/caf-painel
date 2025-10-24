import { useState } from "react";
import { apiRequest } from "@/lib/api";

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
  status: number;
  precoFrete: number | null;
  totalPedido: number;
  descontoPorUnidade: number;
  descontoCupom: number;
  dataPedido: string;
  dataAtualizacao: string | null;
  codigoRastreamento: string | null;
  metodoPagamento: string;
  observacoes: string | null;
  enderecoEntrega: OrderAddress;
  itens: OrderItem[];
}

export function useCustomerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrdersByCustomer = async (customerId: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get(`/api/Pedido/cliente/${customerId}`);
      setOrders(response.data);
      return response.data;
    } catch (err: any) {
      console.error("Erro ao buscar pedidos do cliente:", err);
      setError(err.response?.data?.message || "Erro ao carregar pedidos");
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    orders,
    isLoading,
    error,
    fetchOrdersByCustomer,
  };
}
