"use client";

import { useState, useRef, useEffect } from "react";
import { Order, OrderStatus } from "@/hooks/useOrders";

interface OrderActionsMenuProps {
  order: Order;
  onUpdateStatus: (order: Order) => void;
  onCancelOrder: (order: Order) => void;
}

export function OrderActionsMenu({
  order,
  onUpdateStatus,
  onCancelOrder,
}: OrderActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const canUpdateStatus = order.status !== OrderStatus.Cancelado && order.status !== OrderStatus.Finalizado;
  const canCancel = order.status !== OrderStatus.Cancelado && order.status !== OrderStatus.Finalizado;

  if (!canUpdateStatus && !canCancel) {
    return (
      <div className="text-xs text-primary/40 dark:text-secondary/40 italic">
        Sem ações disponíveis
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent rounded hover:bg-gray-100 dark:hover:bg-primary/20 transition-colors"
        title="Ações do pedido"
      >
        <span className="material-symbols-outlined text-lg">more_vert</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-56 bg-white dark:bg-primary rounded-lg shadow-xl border border-primary/10 dark:border-white/10 py-1 z-10">
          {canUpdateStatus && (
            <button
              onClick={() => {
                onUpdateStatus(order);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 flex items-center gap-3 transition-colors"
            >
              <span className="material-symbols-outlined text-lg text-blue-600 dark:text-blue-400">
                sync
              </span>
              <div>
                <div className="font-medium">Atualizar Status</div>
                <div className="text-xs text-primary/60 dark:text-secondary/60">
                  Alterar status e rastreamento
                </div>
              </div>
            </button>
          )}

          {canCancel && (
            <button
              onClick={() => {
                onCancelOrder(order);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">
                cancel
              </span>
              <div>
                <div className="font-medium">Cancelar Pedido</div>
                <div className="text-xs text-red-500/80 dark:text-red-400/80">
                  Ação irreversível
                </div>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
