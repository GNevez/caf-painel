"use client";

import { useState } from "react";
import { useReturns, ReturnStatus, Return } from "@/hooks/useReturns";
import { ReturnRow } from "@/components/returns/ReturnRow";
import { UpdateReturnStatusModal } from "@/components/returns/UpdateReturnStatusModal";
import { Toast } from "@/components/ui/Toast";
import { Pagination } from "@/components/ui/Pagination";
import { Search, X } from "lucide-react";

type TabType =
  | "all"
  | "solicitado"
  | "solicitacao_enviada"
  | "enviado"
  | "em_analise"
  | "reembolso_emitido"
  | "reembolsado"
  | "rejeitado";

const ReturnsPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [pagesByTab, setPagesByTab] = useState<Record<TabType, number>>({
    all: 1,
    solicitado: 1,
    solicitacao_enviada: 1,
    enviado: 1,
    em_analise: 1,
    reembolso_emitido: 1,
    reembolsado: 1,
    rejeitado: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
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

  const getStatusForTab = (tab: TabType): ReturnStatus | undefined => {
    switch (tab) {
      case "solicitado":
        return ReturnStatus.Solicitado;
      case "solicitacao_enviada":
        return ReturnStatus.SolicitacaoEnviada;
      case "enviado":
        return ReturnStatus.Enviado;
      case "em_analise":
        return ReturnStatus.EmAnalise;
      case "reembolso_emitido":
        return ReturnStatus.ReembolsoEmitido;
      case "reembolsado":
        return ReturnStatus.Reembolsado;
      case "rejeitado":
        return ReturnStatus.Rejeitado;
      default:
        return undefined;
    }
  };

  const currentPage = pagesByTab[activeTab] ?? 1;

  const { returns, pagination, isLoading, error, refetch } = useReturns(
    getStatusForTab(activeTab),
    currentPage,
    10,
    searchQuery
  );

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

  const handleUpdateStatus = (returnItem: Return) => {
    setSelectedReturn(returnItem);
    setIsUpdateModalOpen(true);
  };

  const handleModalSuccess = () => {
    refetch();
    showToast("Status atualizado com sucesso!", "success");
  };

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gerenciamento de Devoluções</h2>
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
            onClick={() => handleTabChange("solicitado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "solicitado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Solicitado
          </button>
          <button
            onClick={() => handleTabChange("solicitacao_enviada")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "solicitacao_enviada"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Solicitação Enviada
          </button>
          <button
            onClick={() => handleTabChange("enviado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "enviado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Enviado
          </button>
          <button
            onClick={() => handleTabChange("em_analise")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "em_analise"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Em Análise
          </button>
          <button
            onClick={() => handleTabChange("reembolso_emitido")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "reembolso_emitido"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Reembolso Emitido
          </button>
          <button
            onClick={() => handleTabChange("reembolsado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "reembolsado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Reembolsado
          </button>
          <button
            onClick={() => handleTabChange("rejeitado")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "rejeitado"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Rejeitado
          </button>
        </nav>
      </div>

      {/* Estados de Loading e Erro */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
            <span>Carregando devoluções...</span>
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
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Pedido
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  CPF
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Itens
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
              {(returns?.length ?? 0) === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                  >
                    Nenhuma devolução encontrada
                  </td>
                </tr>
              ) : (
                (returns || []).map((returnItem) => (
                  <ReturnRow
                    key={returnItem.id}
                    returnItem={returnItem}
                    onUpdateStatus={handleUpdateStatus}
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

      {/* Modal */}
      <UpdateReturnStatusModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        returnItem={selectedReturn}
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

export default ReturnsPage;
