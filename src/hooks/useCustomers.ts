import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface Customer {
  id: number;
  nome: string;
  email: string;
  cpf: string | null;
  telefone: string | null;
  dataCriacao: string;
  dataAtualizacao: string | null;
  totalPedidos: number;
}

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Cliente");
      setCustomers(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar clientes:", err);
      setError(err.response?.data?.message || "Erro ao carregar clientes");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return {
    customers,
    isLoading,
    error,
    refetch: fetchCustomers,
  };
}
