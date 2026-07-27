"use client";

import { useState } from "react";
import {
  useNfePedidos,
  useNfeEstatisticas,
  useNfeStatus,
  emitirNfe,
  cancelarNfe,
  enviarNfePorEmail,
  PedidoNfe,
} from "@/hooks/useNfe";
import { Toast } from "@/components/ui/Toast";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  Search,
  X,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Receipt,
  Download,
  Eye,
  Ban,
  RefreshCw,
  FileCheck,
  AlertTriangle,
  DollarSign,
  Mail,
} from "lucide-react";

type TabType = "all" | "com-nota" | "sem-nota";

const NotaFiscalPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [pagesByTab, setPagesByTab] = useState<Record<TabType, number>>({
    all: 1,
    "com-nota": 1,
    "sem-nota": 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Estados para modais
  const [selectedPedido, setSelectedPedido] = useState<PedidoNfe | null>(null);
  const [isEmitirModalOpen, setIsEmitirModalOpen] = useState(false);
  const [isCancelarModalOpen, setIsCancelarModalOpen] = useState(false);
  const [motivoCancelamento, setMotivoCancelamento] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Toast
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

  const currentPage = pagesByTab[activeTab] ?? 1;

  const { pedidos, pagination, isLoading, error, refetch } = useNfePedidos(
    activeTab,
    currentPage,
    10,
    searchQuery
  );

  const { estatisticas, refetch: refetchEstatisticas } = useNfeEstatisticas();
  const { status: nfeStatus, isLoading: statusLoading } = useNfeStatus();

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
    setPagesByTab((prev) => ({ ...prev, [activeTab]: 1 }));
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    setPagesByTab((prev) => ({ ...prev, [activeTab]: 1 }));
  };

  const handleEmitir = (pedido: PedidoNfe) => {
    setSelectedPedido(pedido);
    setIsEmitirModalOpen(true);
  };

  const handleCancelar = (pedido: PedidoNfe) => {
    setSelectedPedido(pedido);
    setMotivoCancelamento("");
    setIsCancelarModalOpen(true);
  };

  const confirmEmitir = async () => {
    if (!selectedPedido) return;

    setIsProcessing(true);
    try {
      const response = await emitirNfe(selectedPedido.id);
      if (response.sucesso) {
        showToast(
          `NF-e emitida com sucesso! Chave: ${response.chaveAcesso?.substring(0, 20)}...`,
          "success"
        );
        refetch();
        refetchEstatisticas();
      } else {
        showToast(
          response.mensagem || "Erro ao emitir NF-e",
          "error"
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao emitir NF-e";
      showToast(message, "error");
    } finally {
      setIsProcessing(false);
      setIsEmitirModalOpen(false);
      setSelectedPedido(null);
    }
  };

  const confirmCancelar = async () => {
    if (!selectedPedido || !selectedPedido.notaFiscalId) return;

    if (motivoCancelamento.length < 15) {
      showToast("O motivo deve ter pelo menos 15 caracteres", "error");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await cancelarNfe(
        selectedPedido.notaFiscalId,
        motivoCancelamento
      );
      if (response.sucesso) {
        showToast("NF-e cancelada com sucesso!", "success");
        refetch();
        refetchEstatisticas();
      } else {
        showToast(
          response.mensagem || "Erro ao cancelar NF-e",
          "error"
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao cancelar NF-e";
      showToast(message, "error");
    } finally {
      setIsProcessing(false);
      setIsCancelarModalOpen(false);
      setSelectedPedido(null);
      setMotivoCancelamento("");
    }
  };

  const handleEnviarEmail = async (pedido: PedidoNfe) => {
    if (!pedido.notaFiscalId) return;

    setIsProcessing(true);
    try {
      const response = await enviarNfePorEmail(pedido.notaFiscalId);
      if (response.sucesso) {
        showToast(`NF-e enviada por email para ${pedido.emailCliente}!`, "success");
      } else {
        showToast(response.mensagem || "Erro ao enviar email", "error");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao enviar email";
      showToast(message, "error");
    } finally {
      setIsProcessing(false);
    }
  };
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusNfeIcon = (statusNfe: string | null) => {
    switch (statusNfe) {
      case "Autorizada":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "Cancelada":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "Rejeitada":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "Pendente":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusNfeBadge = (statusNfe: string | null) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1";
    switch (statusNfe) {
      case "Autorizada":
        return (
          <span className={`${baseClasses} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`}>
            {getStatusNfeIcon(statusNfe)} Autorizada
          </span>
        );
      case "Cancelada":
        return (
          <span className={`${baseClasses} bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`}>
            {getStatusNfeIcon(statusNfe)} Cancelada
          </span>
        );
      case "Rejeitada":
        return (
          <span className={`${baseClasses} bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`}>
            {getStatusNfeIcon(statusNfe)} Rejeitada
          </span>
        );
      case "Pendente":
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400`}>
            {getStatusNfeIcon(statusNfe)} Pendente
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400`}>
            Sem NF-e
          </span>
        );
    }
  };

  const getStatusPedidoBadge = (status: number, descricao: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    const colors: Record<number, string> = {
      0: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      1: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      2: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      3: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      4: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };
    return (
      <span className={`${baseClasses} ${colors[status] ?? "bg-gray-100 text-gray-700"}`}>
        {descricao}
      </span>
    );
  };

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Notas Fiscais</h2>
          <p className="text-sm text-primary/60 dark:text-secondary/60 mt-1">
            Gerencie a emissão de NF-e para os pedidos
          </p>
        </div>
        <button
          onClick={() => {
            refetch();
            refetchEstatisticas();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </header>

      {/* Status do Serviço */}
      {!statusLoading && nfeStatus && (
        <div
          className={`mb-6 p-4 rounded-lg border ${
            nfeStatus.configurado
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {nfeStatus.configurado ? (
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            )}
            <span
              className={`font-medium ${
                nfeStatus.configurado
                  ? "text-green-700 dark:text-green-400"
                  : "text-red-700 dark:text-red-400"
              }`}
            >
              {nfeStatus.mensagem}
            </span>
          </div>
        </div>
      )}

      {/* Cards de Estatísticas */}
      {estatisticas && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-primary/80 rounded-xl p-4 border border-primary/10 dark:border-secondary/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-primary/60 dark:text-secondary/60">Total Pedidos</p>
                <p className="text-xl font-bold">{estatisticas.totalPedidos}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-primary/80 rounded-xl p-4 border border-primary/10 dark:border-secondary/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <FileCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-primary/60 dark:text-secondary/60">Com NF-e</p>
                <p className="text-xl font-bold">{estatisticas.pedidosComNota}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-primary/80 rounded-xl p-4 border border-primary/10 dark:border-secondary/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-primary/60 dark:text-secondary/60">Sem NF-e</p>
                <p className="text-xl font-bold">{estatisticas.pedidosSemNota}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-primary/80 rounded-xl p-4 border border-primary/10 dark:border-secondary/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-primary/60 dark:text-secondary/60">Valor Emitido</p>
                <p className="text-xl font-bold">{formatCurrency(estatisticas.valorTotalNotas)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status das Notas */}
      {estatisticas && (
        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium">{estatisticas.notasAutorizadas} Autorizadas</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <Clock className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">{estatisticas.notasPendentes} Pendentes</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <XCircle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">{estatisticas.notasCanceladas} Canceladas</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">{estatisticas.notasRejeitadas} Rejeitadas</span>
          </div>
        </div>
      )}

      {/* Campo de Busca */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-secondary/40" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por código, cliente ou email..."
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

      {/* Abas de Filtro */}
      <div className="mb-6 border-b border-primary/10 dark:border-secondary/10">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => handleTabChange("all")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "all"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Todos os Pedidos
          </button>
          <button
            onClick={() => handleTabChange("com-nota")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "com-nota"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Com NF-e Emitida
          </button>
          <button
            onClick={() => handleTabChange("sem-nota")}
            className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === "sem-nota"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
            }`}
          >
            Sem NF-e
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

      {/* Tabela de Pedidos */}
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
                  Status Pedido
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  NF-e
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
              {pedidos.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                  >
                    Nenhum pedido encontrado
                  </td>
                </tr>
              ) : (
                pedidos.map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-primary/5 dark:hover:bg-secondary/5">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium">{pedido.codigoPedido}</div>
                      <div className="text-xs text-primary/50 dark:text-secondary/50">ID: {pedido.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">{pedido.nomeCliente}</div>
                      <div className="text-xs text-primary/50 dark:text-secondary/50">{pedido.emailCliente}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {formatDate(pedido.dataPedido)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusPedidoBadge(pedido.status, pedido.statusDescricao)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {formatCurrency(pedido.totalPedido)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        {getStatusNfeBadge(pedido.statusNfe)}
                        {pedido.numeroNfe && (
                          <span className="text-xs text-primary/50 dark:text-secondary/50">
                            Nº {pedido.numeroNfe}/{pedido.serieNfe}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {!pedido.temNotaFiscal && (
                          <button
                            onClick={() => handleEmitir(pedido)}
                            disabled={!nfeStatus?.configurado}
                            className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Emitir NF-e"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                        {pedido.temNotaFiscal && pedido.statusNfe === "Autorizada" && (
                          <>
                            <a
                              href={`${process.env.NEXT_PUBLIC_API_URL}/api/nfe/${pedido.notaFiscalId}/xml`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                              title="Baixar XML"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                            <a
                              href={`${process.env.NEXT_PUBLIC_API_URL}/api/nfe/${pedido.notaFiscalId}/danfe`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                              title="Ver DANFE"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => handleEnviarEmail(pedido)}
                              disabled={isProcessing}
                              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50"
                              title="Enviar por Email"
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleCancelar(pedido)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Cancelar NF-e"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {pedido.temNotaFiscal && pedido.statusNfe !== "Autorizada" && (
                          <span className="text-xs text-primary/40 dark:text-secondary/40 px-2">
                            {pedido.statusNfe === "Cancelada" ? "Cancelada" : "—"}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            currentPage={pagination.pageNumber}
            totalPages={pagination.totalPages}
            totalCount={pagination.totalCount}
            pageSize={pagination.pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Modal de Confirmação - Emitir NF-e */}
      <ConfirmDialog
        isOpen={isEmitirModalOpen}
        onClose={() => {
          setIsEmitirModalOpen(false);
          setSelectedPedido(null);
        }}
        onConfirm={confirmEmitir}
        title="Emitir Nota Fiscal"
        message={
          <>
            Deseja emitir a NF-e para o pedido{" "}
            <strong>{selectedPedido?.codigoPedido}</strong>?
            <br />
            <span className="text-sm text-primary/60 dark:text-secondary/60">
              Cliente: {selectedPedido?.nomeCliente}
            </span>
            <br />
            <span className="text-sm text-primary/60 dark:text-secondary/60">
              Valor: {selectedPedido && formatCurrency(selectedPedido.totalPedido)}
            </span>
          </>
        }
        confirmText={isProcessing ? "Emitindo..." : "Emitir NF-e"}
        cancelText="Cancelar"
        variant="success"
        disabled={isProcessing}
      />

      {/* Modal de Cancelamento de NF-e */}
      {isCancelarModalOpen && selectedPedido && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-primary rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-bold">Cancelar NF-e</h3>
            </div>

            <p className="text-sm text-primary/70 dark:text-secondary/70 mb-4">
              Você está prestes a cancelar a NF-e do pedido{" "}
              <strong>{selectedPedido.codigoPedido}</strong>.
              <br />
              NF-e Nº {selectedPedido.numeroNfe}/{selectedPedido.serieNfe}
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Motivo do Cancelamento *
              </label>
              <textarea
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Informe o motivo do cancelamento (mínimo 15 caracteres)"
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-primary/20 dark:border-secondary/20 bg-white dark:bg-primary/50 text-primary dark:text-secondary placeholder:text-primary/40 dark:placeholder:text-secondary/40 focus:outline-none focus:ring-2 focus:ring-accent/50"
              />
              <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1">
                {motivoCancelamento.length}/15 caracteres (mínimo)
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsCancelarModalOpen(false);
                  setSelectedPedido(null);
                  setMotivoCancelamento("");
                }}
                className="px-4 py-2 text-primary/70 dark:text-secondary/70 hover:bg-primary/5 dark:hover:bg-secondary/5 rounded-lg transition-colors"
              >
                Voltar
              </button>
              <button
                onClick={confirmCancelar}
                disabled={isProcessing || motivoCancelamento.length < 15}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? "Cancelando..." : "Confirmar Cancelamento"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </>
  );
};

export default NotaFiscalPage;
