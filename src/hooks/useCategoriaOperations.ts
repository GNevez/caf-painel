import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "react-hot-toast";

export function useCategoriaOperations() {
  const [isLoading, setIsLoading] = useState(false);

  const deleteCategoria = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest.delete(`/api/Categoria/${id}`);
      toast.success("Categoria excluída com sucesso!");
      return { success: true };
    } catch (error: any) {
      console.error("Erro ao excluir categoria:", error);
      const errorMessage = error.response?.data?.message || "Erro ao excluir categoria";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const updateCategoria = async (id: number, data: any) => {
    try {
      setIsLoading(true);
      
      const formData = new FormData();
      formData.append("nome", data.nome);
      if (data.titulo) formData.append("titulo", data.titulo);
      if (data.mensagem) formData.append("mensagem", data.mensagem);
      if (data.banner) formData.append("banner", data.banner);
      
      await apiRequest.put(`/api/Categoria/${id}`, formData, {
        headers: {
          'Content-Type': undefined, 
        },
        transformRequest: [(data, headers) => {
          if (data instanceof FormData) {
            return data;
          }
          return data;
        }],
      });
      toast.success("Categoria atualizada com sucesso!");
      return true;
    } catch (error: any) {
      console.error("Erro ao atualizar categoria:", error);
      toast.error(error.response?.data?.message || "Erro ao atualizar categoria");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    deleteCategoria,
    updateCategoria,
    isLoading
  };
}
