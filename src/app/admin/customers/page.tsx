"use client";

import { useState } from "react";
import { CustomerRow } from "@/components/customers/CustomerRow";
import { useCustomers } from "@/hooks/useCustomers";
import { apiRequest } from "@/lib/api";

const CustomersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const [activeTab, setActiveTab] = useState<"ativos" | "banidos">("ativos");

  // Carrega separadamente ativos e banidos para podermos mostrar contadores nas abas
  const {
    customers: activeCustomers,
    isLoading: isLoadingActive,
    error: errorActive,
    refetch: refetchActive,
  } = useCustomers(true);

  const {
    customers: bannedCustomers,
    isLoading: isLoadingBanned,
    error: errorBanned,
    refetch: refetchBanned,
  } = useCustomers(false);

  const customersToShow =
    activeTab === "ativos" ? activeCustomers : bannedCustomers;

  const filteredCustomers = customersToShow.filter((customer) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      customer.nome.toLowerCase().includes(searchLower) ||
      customer.email.toLowerCase().includes(searchLower) ||
      customer.cpf?.toLowerCase().includes(searchLower) ||
      customer.telefone?.toLowerCase().includes(searchLower)
    );
  });

  const isLoading = activeTab === "ativos" ? isLoadingActive : isLoadingBanned;
  const error = activeTab === "ativos" ? errorActive : errorBanned;

  const handleToggleAtivo = async (id: number) => {
    try {
      // se estamos na aba 'ativos', queremos banir => ativo = false
      const makeAtivo = activeTab !== "ativos"; // if not ativos, make ativo true (unban)
      await apiRequest.put(`/api/Cliente/${id}/ativo`, { ativo: makeAtivo });
      // refetch ambos os conjuntos para manter contadores/estado atualizados
      refetchActive();
      refetchBanned();
    } catch (err: any) {
      console.error("Erro ao atualizar ativo do cliente:", err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Erro ao atualizar cliente"
      );
    }
  };

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gerenciamento de Clientes</h2>
      </header>

      <div className="mb-6">
        <div className="border-b border-primary/10 dark:border-secondary/10">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("ativos")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "ativos"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              Ativos ({activeCustomers.length})
            </button>
            <button
              onClick={() => setActiveTab("banidos")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "banidos"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              Banidos ({bannedCustomers.length})
            </button>
          </nav>
        </div>

        <div className="mt-4 mb-2 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[250px]">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
              search
            </span>
            <input
              className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Pesquisar por nome, e-mail, CPF ou telefone..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Estados de Loading e Erro */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
            <span>Carregando clientes...</span>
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
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  CPF
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Telefone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Data de Cadastro
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Pedidos
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                  >
                    {searchTerm
                      ? "Nenhum cliente encontrado para o termo pesquisado"
                      : "Nenhum cliente encontrado"}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <CustomerRow
                    key={customer.id}
                    customer={customer}
                    onToggleAtivo={handleToggleAtivo}
                    isBanned={activeTab === "banidos"}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default CustomersPage;
