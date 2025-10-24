"use client";

import { useState } from "react";
import { Order } from "@/hooks/useOrders";
import { useOrderOperations } from "@/hooks/useOrderOperations";

interface CancelOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  onSuccess: () => void;
}

const cancelReasons = [
  "Cliente solicitou cancelamento",
  "Produto em falta no estoque",
  "Endereço de entrega inválido",
  "Pagamento não aprovado",
  "Pedido duplicado",
  "Erro no pedido",
  "Outro motivo",
];

export function CancelOrderModal({
  isOpen,
  onClose,
  order,
  onSuccess,
}: CancelOrderModalProps) {
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const { cancelOrder, isUpdating, error } = useOrderOperations();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!order) return;

    const motivo =
      selectedReason === "Outro motivo"
        ? customReason.trim()
        : selectedReason;

    if (!motivo) return;

    const result = await cancelOrder(order.id, motivo);

    if (result.success) {
      onSuccess();
      onClose();
      setSelectedReason("");
      setCustomReason("");
    }
  };

  const handleClose = () => {
    if (!isUpdating) {
      setSelectedReason("");
      setCustomReason("");
      onClose();
    }
  };

  if (!isOpen || !order) return null;

  const finalReason =
    selectedReason === "Outro motivo" ? customReason.trim() : selectedReason;
  const canSubmit = finalReason.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-primary rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <span className="material-symbols-outlined text-red-600 dark:text-red-400">
                  cancel
                </span>
              </div>
              <h3 className="text-xl font-semibold text-primary dark:text-white">
                Cancelar Pedido
              </h3>
            </div>
            <button
              onClick={handleClose}
              disabled={isUpdating}
              className="p-1 hover:bg-gray-100 dark:hover:bg-primary/20 rounded-lg transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-primary/70 dark:text-secondary/70">
                close
              </span>
            </button>
          </div>

          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-xl">
                warning
              </span>
              <div>
                <p className="text-sm font-medium text-red-900 dark:text-red-300">
                  Atenção: Esta ação não pode ser desfeita
                </p>
                <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                  O pedido será permanentemente cancelado e o cliente será notificado.
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6 p-3 bg-gray-50 dark:bg-primary/50 rounded-lg">
            <div className="text-sm text-primary/60 dark:text-secondary/60">Pedido</div>
            <div className="font-semibold text-primary dark:text-white">#{order.id}</div>
            <div className="text-sm text-primary/60 dark:text-secondary/60 mt-1">
              {order.clienteNome}
            </div>
            <div className="text-sm font-medium text-primary dark:text-white mt-2">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(order.totalPedido)}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary dark:text-white mb-2">
                Motivo do Cancelamento <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                required
              >
                <option value="">Selecione um motivo</option>
                {cancelReasons.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            {selectedReason === "Outro motivo" && (
              <div>
                <label className="block text-sm font-medium text-primary dark:text-white mb-2">
                  Descreva o motivo <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Digite o motivo do cancelamento..."
                  rows={4}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                  required
                  minLength={10}
                />
                <p className="text-xs text-primary/60 dark:text-secondary/60 mt-1">
                  Mínimo de 10 caracteres
                </p>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={isUpdating}
                className="flex-1 px-4 py-2 rounded-lg border border-primary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors disabled:opacity-50"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={isUpdating || !canSubmit}
                className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Cancelando...
                  </>
                ) : (
                  "Confirmar Cancelamento"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
