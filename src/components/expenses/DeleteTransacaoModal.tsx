"use client";

import { Transacao } from "@/hooks/useTransacoes";

interface DeleteTransacaoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  transacao: Transacao | null;
  isDeleting: boolean;
}

export function DeleteTransacaoModal({
  isOpen,
  onClose,
  onConfirm,
  transacao,
  isDeleting,
}: DeleteTransacaoModalProps) {
  if (!isOpen || !transacao) return null;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-primary/10 bg-white dark:bg-primary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-primary/10 px-6 py-4">
          <h3 className="text-xl font-semibold text-primary dark:text-secondary">
            Confirmar Exclusão
          </h3>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-primary dark:text-secondary">
            Tem certeza que deseja excluir esta transação?
          </p>
          
          <div className="rounded-lg border border-primary/10 bg-primary/5 dark:bg-primary/20 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-primary/60 dark:text-secondary/60">Descrição:</span>
              <span className="font-medium text-primary dark:text-secondary">{transacao.descricao}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-primary/60 dark:text-secondary/60">Valor:</span>
              <span className="font-medium text-primary dark:text-secondary">
                {formatCurrency(transacao.valor)}
              </span>
            </div>
          </div>

          <p className="text-sm text-red-600 dark:text-red-400">
            Esta ação não pode ser desfeita.
          </p>
        </div>

        <div className="border-t border-primary/10 px-6 py-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 dark:text-secondary dark:hover:bg-secondary/5 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting ? "Excluindo..." : "Excluir Transação"}
          </button>
        </div>
      </div>
    </div>
  );
}
