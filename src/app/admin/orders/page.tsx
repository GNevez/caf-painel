"use client";

import { useState } from "react";
import { useOrders, OrderStatus, Order } from "@/hooks/useOrders";
import { OrderRow } from "@/components/orders/OrderRow";
import { UpdateOrderStatusModal } from "@/components/orders/UpdateOrderStatusModal";
import { CancelOrderModal } from "@/components/orders/CancelOrderModal";
import { Toast } from "@/components/ui/Toast";
import { Pagination } from "@/components/ui/Pagination";
import { Search, X } from "lucide-react";

type TabType =
  | "all"
  | "aguardando"
  | "separacao"
  | "caminho"
  | "finalizado"
  | "cancelado";

const OrdersPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [pagesByTab, setPagesByTab] = useState<Record<TabType, number>>({
    all: 1,
    aguardando: 1,
    separacao: 1,
    caminho: 1,
    finalizado: 1,
    cancelado: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    isVisible: boolean;
  }>({
    message: "",
    type: "success",
    isVisible: false,
  });

  const showToast = (message: string, type: "success" | "error" | "info") => {
    setToast({ message, type, isVisible: true });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, isVisible: false }));
  };

  const getStatusForTab = (tab: TabType): OrderStatus | undefined => {
    switch (tab) {
      case "aguardando":
        return OrderStatus.AguardandoConfirmacao;
      case "separacao":
        return OrderStatus.EmSeparacao;
      case "caminho":
        return OrderStatus.ACaminho;
      case "finalizado":
        return OrderStatus.Finalizado;
      case "cancelado":
        return OrderStatus.Cancelado;
      default:
        return undefined;
    }
  };

  const currentPage = pagesByTab[activeTab] ?? 1;

  const { orders, pagination, isLoading, error, refetch } = useOrders(
    getStatusForTab(activeTab),
    currentPage,
    7,
    searchQuery
  );

  // Quando mudar de aba, resetar para página 1
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setPagesByTab((prev) => ({ ...prev, [tab]: 1 }));
  };

  const handlePageChange = (page: number) => {
    setPagesByTab((prev) => ({ ...prev, [activeTab]: page }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    // Reset para primeira página ao buscar
    setPagesByTab((prev) => ({ ...prev, [activeTab]: 1 }));
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    setPagesByTab((prev) => ({ ...prev, [activeTab]: 1 }));
  };

  const handleUpdateStatus = (order: Order) => {
    setSelectedOrder(order);
    setIsUpdateModalOpen(true);
  };

  const handleCancelOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsCancelModalOpen(true);
  };

  const handleModalSuccess = () => {
    refetch();
    showToast("Pedido atualizado com sucesso!", "success");
  };

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gerenciamento de Pedidos</h2>
      </header>

      {/* Campo de Busca */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-secondary/40" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por ID, código do pedido ou Pagar.me ID..."
              className="w-full pl-10 pr-10 py-2 rounded-lg border border-primary/20 dark:border-secondary/20 bg-white dark:bg-primary/50 text-primary dark:text-secondary placeholder:text-primary/40 dark:placeholder:text-secondary/40 focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-primary/40 dark:text-secondary/40 hover:text-primary dark:hover:text-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            Buscar
          </button>
        </form>
        {searchQuery && (
          <p className="mt-2 text-sm text-primary/60 dark:text-secondary/60">
            Buscando por: <span className="font-medium">{searchQuery}</span>
          </p>
        )}
      </div>

      {/* Abas de status */}
      <div className="mb-6 border-b border-primary/10 dark:border-secondary/10">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          <button
            onClick={() => handleTabChange("all")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "all"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => handleTabChange("aguardando")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "aguardando"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Aguardando Confirmação
          </button>
          <button
            onClick={() => handleTabChange("separacao")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "separacao"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Em Separação
          </button>
          <button
            onClick={() => handleTabChange("caminho")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "caminho"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            A caminho
          </button>
          <button
            onClick={() => handleTabChange("finalizado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "finalizado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Finalizado
          </button>
          <button
            onClick={() => handleTabChange("cancelado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "cancelado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Cancelado
          </button>
        </nav>
      </div>

      {/* Estados de Loading e Erro */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
            <span>Carregando pedidos...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      {!isLoading && !error && (
        <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
          <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
            <thead className="bg-white dark:bg-primary/80">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Pedido
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
              {(orders?.length ?? 0) === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                  >
                    Nenhum pedido encontrado
                  </td>
                </tr>
              ) : (
                (orders || []).map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onUpdateStatus={handleUpdateStatus}
                    onCancelOrder={handleCancelOrder}
                  />
                ))
              )}
            </tbody>
          </table>

          {/* Paginação */}
          <Pagination
            currentPage={pagination.pageNumber}
            totalPages={pagination.totalPages}
            totalCount={pagination.totalCount}
            pageSize={pagination.pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Modais */}
      <UpdateOrderStatusModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        order={selectedOrder}
        onSuccess={handleModalSuccess}
      />

      <CancelOrderModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        order={selectedOrder}
        onSuccess={handleModalSuccess}
      />

      {/* Toast de notificação */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </>
  );
};

export default OrdersPage;
