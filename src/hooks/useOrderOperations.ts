import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { OrderStatus } from "./useOrders";

interface UpdateStatusData {
  status: OrderStatus;
  codigoRastreamento?: string | null;
  observacoes?: string | null;
  motivoCancelamento?: string | null;
  enviarEmail?: boolean;
}

export function useOrderOperations() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateOrderStatus = async (orderId: number, data: UpdateStatusData) => {
    try {
      setIsUpdating(true);
      setError(null);

      await apiRequest.put(`/api/Pedido/${orderId}/status`, data);

      return { success: true };
    } catch (err: any) {
      console.error("Erro ao atualizar status do pedido:", err);
      const errorMessage =
        err.response?.data?.message || "Erro ao atualizar pedido";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsUpdating(false);
    }
  };

  const cancelOrder = async (orderId: number, motivoCancelamento: string) => {
    return updateOrderStatus(orderId, {
      status: OrderStatus.Cancelado,
      motivoCancelamento,
    });
  };

  return {
    isUpdating,
    error,
    updateOrderStatus,
    cancelOrder,
  };
}
