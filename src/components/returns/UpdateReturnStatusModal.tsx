import { useState } from "react";
import { Return, ReturnStatus } from "@/hooks/useReturns";
import { useReturns } from "@/hooks/useReturns";

interface UpdateReturnStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnItem: Return | null;
  onSuccess: () => void;
}

const getStatusLabel = (status: ReturnStatus): string => {
  switch (status) {
    case ReturnStatus.Solicitado:
      return "Solicitado";
    case ReturnStatus.SolicitacaoEnviada:
      return "Solicitação Enviada";
    case ReturnStatus.Enviado:
      return "Enviado";
    case ReturnStatus.EmAnalise:
      return "Em Análise";
    case ReturnStatus.ReembolsoEmitido:
      return "Reembolso Emitido";
    case ReturnStatus.Rejeitado:
      return "Rejeitado";
    case ReturnStatus.Reembolsado:
      return "Reembolsado";
    default:
      return "Desconhecido";
  }
};

export const UpdateReturnStatusModal: React.FC<
  UpdateReturnStatusModalProps
> = ({ isOpen, onClose, returnItem, onSuccess }) => {
  const [newStatus, setNewStatus] = useState<ReturnStatus>(
    returnItem?.status ?? ReturnStatus.Solicitado
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updateStatus } = useReturns();

  if (!isOpen || !returnItem) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await updateStatus(returnItem.id, newStatus);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusOptions = [
    ReturnStatus.Solicitado,
    ReturnStatus.SolicitacaoEnviada,
    ReturnStatus.Enviado,
    ReturnStatus.EmAnalise,
    ReturnStatus.ReembolsoEmitido,
    ReturnStatus.Reembolsado,
    ReturnStatus.Rejeitado,
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-primary rounded-lg p-6 w-full max-w-md relative">
        {/* Botão X para fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary transition-colors"
          aria-label="Fechar"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <h3 className="text-xl font-bold mb-4">Atualizar Status da Devolução</h3>

        <div className="mb-4 p-4 bg-primary/5 dark:bg-secondary/5 rounded-lg">
          <p className="text-sm text-primary/70 dark:text-secondary/70">
            <strong>Devolução:</strong> #{returnItem.id}
          </p>
          <p className="text-sm text-primary/70 dark:text-secondary/70">
            <strong>Pedido:</strong> #{returnItem.pedidoId}
          </p>
          <p className="text-sm text-primary/70 dark:text-secondary/70">
            <strong>Cliente:</strong> {returnItem.nomeCliente}
          </p>
          <p className="text-sm text-primary/70 dark:text-secondary/70">
            <strong>Status Atual:</strong> {getStatusLabel(returnItem.status)}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Novo Status
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(Number(e.target.value) as ReturnStatus)}
              className="w-full px-3 py-2 border border-primary/20 dark:border-secondary/20 rounded-lg bg-white dark:bg-primary/50 focus:outline-none focus:ring-2 focus:ring-accent"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-primary/20 dark:border-secondary/20 hover:bg-primary/5 dark:hover:bg-secondary/5 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Atualizando..." : "Atualizar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
