import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface InactiveCategoria {
  id: number;
  nome: string;
  slug: string;
  banner?: string;
  titulo?: string;
  mensagem?: string;
  active: boolean;
}

export function useInactiveCategories() {
  const [inactiveCategories, setInactiveCategories] = useState<InactiveCategoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInactiveCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Categoria/inactive");
      setInactiveCategories(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar categorias inativas:", err);
      setError(err.response?.data?.message || "Erro ao carregar categorias inativas");
    } finally {
      setIsLoading(false);
    }
  };

  const reactivateCategory = async (id: number) => {
    try {
      await apiRequest.post(`/api/Categoria/reactivate/${id}`);
      // Remover da lista de inativas
      setInactiveCategories(prev => prev.filter(cat => cat.id !== id));
      return { success: true };
    } catch (err: any) {
      console.error("Erro ao reativar categoria:", err);
      return { 
        success: false, 
        error: err.response?.data?.message || "Erro ao reativar categoria" 
      };
    }
  };

  useEffect(() => {
    fetchInactiveCategories();
  }, []);

  return {
    inactiveCategories,
    isLoading,
    error,
    refetch: fetchInactiveCategories,
    reactivateCategory
  };
}
