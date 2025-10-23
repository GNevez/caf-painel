import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface User {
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

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Usuario");
      setUsers(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar usuários:", err);
      setError(err.response?.data?.message || "Erro ao carregar usuários");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    isLoading,
    error,
    refetch: fetchUsers
  };
}
