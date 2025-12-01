"use client";
import { useState } from "react";
import { TransacaoModal } from "@/components/expenses/TransacaoModal";
import { DeleteTransacaoModal } from "@/components/expenses/DeleteTransacaoModal";
import { useTransacoes, TipoTransacao, Transacao } from "@/hooks/useTransacoes";
import { useTransacaoOperations } from "@/hooks/useTransacaoOperations";
import { useTotaisTransacoes } from "@/hooks/useTotaisTransacoes";
import { Pagination } from "@/components/ui/Pagination";

type TabType = "entradas" | "saidas";

const ExpensesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTransacao, setSelectedTransacao] = useState<Transacao | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("entradas");
  const [pagesByTab, setPagesByTab] = useState<Record<TabType, number>>({
    entradas: 1,
    saidas: 1,
  });

  const currentPageEntradas = pagesByTab.entradas ?? 1;
  const currentPageSaidas = pagesByTab.saidas ?? 1;

  // Buscar ambas as listas para que os totais sejam estáveis independente da aba
  const PAGE_SIZE = 7;
  const entradasHook = useTransacoes(TipoTransacao.Entrada, currentPageEntradas, PAGE_SIZE);
  const saidasHook = useTransacoes(TipoTransacao.Saida, currentPageSaidas, PAGE_SIZE);
  const totaisHook = useTotaisTransacoes();
  const { createTransacao, updateTransacao, deleteTransacao, isLoading: isOperationLoading } = useTransacaoOperations();

  // Quando mudar de aba, não resetar página
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const handlePageChange = (page: number) => {
    setPagesByTab((prev) => ({ ...prev, [activeTab]: page }));
  };

  // Lista ativa baseada na aba
  const listaAtiva = activeTab === "entradas" ? entradasHook.transacoes : saidasHook.transacoes;

  const handleOpenModal = () => {
    setSelectedTransacao(null);
    setIsModalOpen(true);
  };

  const handleEditTransacao = (transacao: Transacao) => {
    setSelectedTransacao(transacao);
    setIsModalOpen(true);
  };

  const handleDeleteTransacao = (transacao: Transacao) => {
    setSelectedTransacao(transacao);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTransacao(null);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedTransacao(null);
  };

  const handleSubmit = async (data: any) => {
    if (data.id) {
      // Edição
      const { id, ...updateData } = data;
      const result = await updateTransacao(id, updateData);
      if (result.success) {
        entradasHook.refetch();
        saidasHook.refetch();
      }
    } else {
      // Criação
      const result = await createTransacao(data);
      if (result.success) {
        // Resetar para página 1 quando criar nova transação
        setPagesByTab({ entradas: 1, saidas: 1 });
        entradasHook.refetch();
        saidasHook.refetch();
        totaisHook.refetch();
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (selectedTransacao) {
      const result = await deleteTransacao(selectedTransacao.id);
      if (result.success) {
        entradasHook.refetch();
        saidasHook.refetch();
        totaisHook.refetch();
        handleCloseDeleteModal();
      }
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPaymentMethod = (method: string) => {
    const methods: { [key: string]: string } = {
      venda: "Venda",
      compra: "Compra",
      pix: "PIX",
      dinheiro: "Dinheiro",
      cartao_de_credito: "Cartão de Crédito",
      cartao_de_debito: "Cartão de Débito",
      boleto: "Boleto",
      transferencia: "Transferência",
      outro: "Outro",
    };
    return methods[method.toLowerCase()] || method;
  };

  // Usar totais do hook dedicado
  const { totalEntradas, totalSaidas, saldo } = totaisHook;
  
  // Paginação ativa
  const paginacaoAtiva = activeTab === "entradas" ? entradasHook.pagination : saidasHook.pagination;

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Controle de Gastos</h2>
        <button
          onClick={handleOpenModal}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-accent px-4 py-2 font-medium text-primary hover:bg-accent/90"
        >
          <span className="material-symbols-outlined">add</span>
          Nova Transação
        </button>
      </header>

      {/* Cards de resumo */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary p-4">
          <div className="flex items-center gap-2 text-sm text-primary/60 dark:text-secondary/60 mb-2">
            <span className="material-symbols-outlined text-lg">trending_up</span>
            Total de Entradas
          </div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(totalEntradas)}
          </div>
        </div>
        <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary p-4">
          <div className="flex items-center gap-2 text-sm text-primary/60 dark:text-secondary/60 mb-2">
            <span className="material-symbols-outlined text-lg">trending_down</span>
            Total de Saídas
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {formatCurrency(totalSaidas)}
          </div>
        </div>
        <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary p-4">
          <div className="flex items-center gap-2 text-sm text-primary/60 dark:text-secondary/60 mb-2">
            <span className="material-symbols-outlined text-lg">account_balance</span>
            Saldo
          </div>
          <div className={`text-2xl font-bold ${saldo >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {formatCurrency(saldo)}
          </div>
        </div>
      </div>

      {/* Abas */}
      <div className="mb-6">
        <div className="border-b border-primary/10 dark:border-secondary/10">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => handleTabChange("entradas")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "entradas"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              💰 Entradas ({entradasHook.pagination.totalCount})
            </button>
            <button
              onClick={() => handleTabChange("saidas")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "saidas"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              💸 Saídas ({saidasHook.pagination.totalCount})
            </button>
          </nav>
        </div>
      </div>

      {/* Estados de Loading e Erro */}
      {(entradasHook.isLoading || saidasHook.isLoading) && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
            <span>Carregando transações...</span>
          </div>
        </div>
      )}

      {(entradasHook.error || saidasHook.error) && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">Erro ao carregar transações.</p>
        </div>
      )}

      {/* Tabela */}
      {!(entradasHook.isLoading || saidasHook.isLoading) && !(entradasHook.error || saidasHook.error) && (
        <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
          <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
            <thead className="bg-white dark:bg-primary/80">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Data
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Descrição
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Método
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Valor
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
              {listaAtiva.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                  >
                    Nenhuma ${activeTab === "entradas" ? "entrada" : "saída"} cadastrada
                  </td>
                </tr>
              ) : (
                listaAtiva.map((transacao) => (
                  <tr key={transacao.id} className="hover:bg-gray-50 dark:hover:bg-primary/50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                      {formatDate(transacao.dataTransacao)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium text-primary dark:text-secondary">
                        {transacao.descricao}
                      </div>
                      {transacao.pedidoId && (
                        <div className="text-xs text-primary/60 dark:text-secondary/60">
                          Pedido #{transacao.pedidoId}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                      {formatPaymentMethod(transacao.metodoPagamento)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                      <span
                        className={
                          transacao.tipo === TipoTransacao.Entrada
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }
                      >
                        {transacao.tipo === TipoTransacao.Entrada ? "+" : "-"}
                        {formatCurrency(transacao.valor)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditTransacao(transacao)}
                          className="rounded-lg p-2 text-primary/60 hover:bg-primary/10 hover:text-primary dark:text-secondary/60 dark:hover:bg-secondary/10 dark:hover:text-secondary"
                          title="Editar transação"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteTransacao(transacao)}
                          className="rounded-lg p-2 text-red-600/60 hover:bg-red-50 hover:text-red-600 dark:text-red-400/60 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                          title="Excluir transação"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Paginação */}
          <Pagination
            currentPage={paginacaoAtiva.pageNumber}
            totalPages={paginacaoAtiva.totalPages}
            totalCount={paginacaoAtiva.totalCount}
            pageSize={paginacaoAtiva.pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Modal de Transação */}
      <TransacaoModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        transacao={selectedTransacao}
      />

      {/* Modal de Exclusão */}
      <DeleteTransacaoModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        transacao={selectedTransacao}
        isDeleting={isOperationLoading}
      />
    </>
  );
};

export default ExpensesPage;
