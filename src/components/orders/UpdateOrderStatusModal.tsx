"use client";

import { useState, useEffect } from "react";
import { Order, OrderStatus } from "@/hooks/useOrders";
import { useOrderOperations } from "@/hooks/useOrderOperations";

interface UpdateOrderStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  onSuccess: () => void;
}

const statusOptions = [
  { value: OrderStatus.AguardandoConfirmacao, label: "Aguardando Confirmação" },
  { value: OrderStatus.EmSeparacao, label: "Em Separação" },
  { value: OrderStatus.ACaminho, label: "A caminho" },
  { value: OrderStatus.Finalizado, label: "Finalizado" },
];

export function UpdateOrderStatusModal({
  isOpen,
  onClose,
  order,
  onSuccess,
}: UpdateOrderStatusModalProps) {
  const [status, setStatus] = useState<OrderStatus>(OrderStatus.AguardandoConfirmacao);
  const [codigoRastreamento, setCodigoRastreamento] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [enviarEmail, setEnviarEmail] = useState(true);
  const { updateOrderStatus, isUpdating, error } = useOrderOperations();

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setCodigoRastreamento(order.codigoRastreamento || "");
      setObservacoes(order.observacoes || "");
      setEnviarEmail(true); // Sempre começa marcado
    }
  }, [order]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!order) return;

    const result = await updateOrderStatus(order.id, {
      status,
      codigoRastreamento: codigoRastreamento.trim() || null,
      observacoes: observacoes.trim() || null,
      enviarEmail,
    });

    if (result.success) {
      onSuccess();
      onClose();
    }
  };

  const handleClose = () => {
    if (!isUpdating) {
      onClose();
    }
  };

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-primary rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-primary dark:text-white">
              Atualizar Status do Pedido
            </h3>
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

          <div className="mb-4 p-3 bg-gray-50 dark:bg-primary/50 rounded-lg">
            <div className="text-sm text-primary/60 dark:text-secondary/60">
              Pedido
            </div>
            <div className="font-semibold text-primary dark:text-white">
              #{order.id}
            </div>
            <div className="text-sm text-primary/60 dark:text-secondary/60 mt-1">
              {order.clienteNome}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary dark:text-white mb-2">
                Status do Pedido <span className="text-red-500">*</span>
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(Number(e.target.value) as OrderStatus)
                }
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                required
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {(status === OrderStatus.ACaminho ||
              status === OrderStatus.Finalizado) && (
              <div>
                <label className="block text-sm font-medium text-primary dark:text-white mb-2">
                  Código de Rastreamento
                  {status === OrderStatus.ACaminho && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <input
                  type="text"
                  value={codigoRastreamento}
                  onChange={(e) => setCodigoRastreamento(e.target.value)}
                  placeholder="Ex: BR123456789BR"
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 font-mono"
                  required={status === OrderStatus.ACaminho}
                />
                <p className="text-xs text-primary/60 dark:text-secondary/60 mt-1">
                  Necessário para rastreamento da entrega
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-primary dark:text-white mb-2">
                Observações
              </label>
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Adicione observações sobre este pedido (opcional)"
                rows={3}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
              />
            </div>

            {/* Checkbox para notificação por email */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enviarEmail}
                  onChange={(e) => setEnviarEmail(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-2"
                />
                <div className="flex-1">
                  <span className="block text-sm font-medium text-primary dark:text-white">
                    Notificar cliente por email
                  </span>
                  <span className="block text-xs text-primary/60 dark:text-secondary/60 mt-1">
                    Envia automaticamente um email ao cliente informando sobre a
                    atualização do pedido
                  </span>
                </div>
              </label>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={isUpdating}
                className="flex-1 px-4 py-2 rounded-lg border border-primary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="flex-1 px-4 py-2 rounded-lg bg-accent text-primary font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    Atualizando...
                  </>
                ) : (
                  "Atualizar Status"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
