import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "react-hot-toast";

export function useUserOperations() {
  const [isLoading, setIsLoading] = useState(false);

  const banUser = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest.post(`/api/Usuario/ban/${id}`);
      toast.success("Usuário banido com sucesso!");
      return { success: true };
    } catch (error: any) {
      console.error("Erro ao banir usuário:", error);
      const errorMessage = error.response?.data?.message || "Erro ao banir usuário";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const unbanUser = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest.post(`/api/Usuario/unban/${id}`);
      toast.success("Usuário desbanido com sucesso!");
      return { success: true };
    } catch (error: any) {
      console.error("Erro ao desbanir usuário:", error);
      const errorMessage = error.response?.data?.message || "Erro ao desbanir usuário";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserRole = async (id: number, roleId: number) => {
    try {
      setIsLoading(true);
      await apiRequest.put(`/api/Usuario/${id}/role`, { roleId });
      toast.success("Role do usuário atualizada com sucesso!");
      return { success: true };
    } catch (error: any) {
      console.error("Erro ao atualizar role do usuário:", error);
      const errorMessage = error.response?.data?.message || "Erro ao atualizar role do usuário";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    banUser,
    unbanUser,
    updateUserRole,
    isLoading
  };
}
