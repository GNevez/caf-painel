import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface InactiveUser {
  id: number;
  nome: string;
  email: string;
  dataCriacao: string;
  ativo: boolean;
  role: {
    id: number;
    nome: string;
    descricao: string;
  };
}

export function useInactiveUsers() {
  const [inactiveUsers, setInactiveUsers] = useState<InactiveUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInactiveUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Usuario/inactive");
      setInactiveUsers(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar usuários inativos:", err);
      setError(err.response?.data?.message || "Erro ao carregar usuários inativos");
    } finally {
      setIsLoading(false);
    }
  };

  const unbanUser = async (id: number) => {
    try {
      await apiRequest.post(`/api/Usuario/unban/${id}`);
      // Remover da lista de inativos
      setInactiveUsers(prev => prev.filter(user => user.id !== id));
      return { success: true };
    } catch (err: any) {
      console.error("Erro ao desbanir usuário:", err);
      return { 
        success: false, 
        error: err.response?.data?.message || "Erro ao desbanir usuário" 
      };
    }
  };

  useEffect(() => {
    fetchInactiveUsers();
  }, []);

  return {
    inactiveUsers,
    isLoading,
    error,
    refetch: fetchInactiveUsers,
    unbanUser
  };
}
