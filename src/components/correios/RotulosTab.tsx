"use client";

import { useState, useEffect } from "react";
import { FileText, Download, Search, RefreshCw, Filter, Trash2, Calendar } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useRotulosSalvos, useBaixarRotuloSalvo, useDeletarRotuloSalvo } from "@/hooks/useCorreios";
import type { RotulosFiltro } from "@/interfaces/correios";

interface RotulosTabProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

export function RotulosTab({ showToast }: RotulosTabProps) {
  const [filtro, setFiltro] = useState<RotulosFiltro>({
    pageNumber: 1,
    pageSize: 10,
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error, refetch } = useRotulosSalvos(filtro);
  const { baixar, isLoading: isBaixando } = useBaixarRotuloSalvo();
  const { deletar, isLoading: isDeletando } = useDeletarRotuloSalvo();

  // Buscar automaticamente ao montar e quando filtros mudarem
  useEffect(() => {
    refetch();
  }, [filtro.pageNumber, filtro.pageSize, refetch]);

  const handleSearch = () => {
    setFiltro(prev => ({ ...prev, pageNumber: 1 }));
    refetch();
  };

  const handlePageChange = (page: number) => {
    setFiltro(prev => ({ ...prev, pageNumber: page }));
  };

  const handleBaixar = async (id: number, nomeArquivo: string) => {
    const sucesso = await baixar(id, nomeArquivo);
    if (sucesso) {
      showToast("Rótulo baixado com sucesso!", "success");
    } else {
      showToast("Erro ao baixar rótulo", "error");
    }
  };

  const handleDeletar = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar este rótulo?")) return;

    const sucesso = await deletar(id);
    if (sucesso) {
      showToast("Rótulo deletado com sucesso!", "success");
      refetch();
    } else {
      showToast("Erro ao deletar rótulo", "error");
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const parseCodigos = (codigosJson?: string): string[] => {
    if (!codigosJson) return [];
    try {
      return JSON.parse(codigosJson);
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showFilters
                ? "border-accent bg-accent/10 text-accent"
                : "border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50"
            }`}
          >
            <Filter className="h-4 w-4" />
            Filtros
          </button>
          
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            <Search className={`h-4 w-4 ${isLoading ? "animate-pulse" : ""}`} />
            Buscar
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Atualizar
          </button>
        </div>
      </div>

      {/* Filtros */}
      {showFilters && (
        <div className="p-6 rounded-xl border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/50">
          <h3 className="font-semibold text-primary dark:text-white mb-4">Filtros de Rótulos Salvos</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                ID do Pedido
              </label>
              <input
                type="number"
                value={filtro.idPedido || ""}
                onChange={(e) => setFiltro(prev => ({ ...prev, idPedido: e.target.value ? parseInt(e.target.value) : undefined }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Ex: 123"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Buscar (ID Recibo ou Código)
              </label>
              <input
                type="text"
                value={filtro.busca || ""}
                onChange={(e) => setFiltro(prev => ({ ...prev, busca: e.target.value || undefined }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Digite para buscar..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Data Inicial
              </label>
              <input
                type="date"
                value={filtro.dataInicio || ""}
                onChange={(e) => setFiltro(prev => ({ ...prev, dataInicio: e.target.value || undefined }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Data Final
              </label>
              <input
                type="date"
                value={filtro.dataFim || ""}
                onChange={(e) => setFiltro(prev => ({ ...prev, dataFim: e.target.value || undefined }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Itens por página
              </label>
              <select
                value={filtro.pageSize || 10}
                onChange={(e) => setFiltro(prev => ({ ...prev, pageSize: parseInt(e.target.value), pageNumber: 1 }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Erro */}
      {error && (
        <div className="p-6 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10">
          <p className="text-red-600 dark:text-red-400">Erro ao buscar rótulos: {error}</p>
          <button
            onClick={handleSearch}
            className="mt-4 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90"
          >
            Tentar Novamente
          </button>
        </div>
      )}

      {/* Resultados */}
      {data && (
        <div className="space-y-4">
          {/* Info */}
          <div className="flex items-center justify-between text-sm text-primary/60 dark:text-secondary/60">
            <span>
              {data.totalCount} rótulo(s) salvo(s) • Página {data.pageNumber} de {data.totalPages}
            </span>
          </div>

          {/* Lista de Rótulos */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                  <span>Carregando rótulos...</span>
                </div>
              </div>
            ) : data.items.length === 0 ? (
              <div className="text-center py-12 text-primary/60 dark:text-secondary/60">
                <FileText className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg">Nenhum rótulo salvo ainda</p>
                <p className="text-sm mt-2">Os rótulos gerados serão salvos automaticamente aqui</p>
              </div>
            ) : (
              data.items.map((rotulo) => {
                const codigos = parseCodigos(rotulo.codigosObjeto);
                
                return (
                  <div
                    key={rotulo.id}
                    className="p-6 rounded-xl border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/50 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      {/* Informações */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-accent" />
                          <div>
                            <h3 className="font-semibold text-primary dark:text-white">
                              {rotulo.nomeArquivo}
                            </h3>
                            {rotulo.idPedido && (
                              <p className="text-sm text-accent font-semibold">
                                Pedido #{rotulo.idPedido}
                              </p>
                            )}
                            <p className="text-sm text-primary/60 dark:text-secondary/60 font-mono">
                              ID Recibo: {rotulo.idRecibo}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-primary/60 dark:text-secondary/60">Data Geração:</span>
                            <div className="flex items-center gap-1 text-primary dark:text-white mt-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(rotulo.dataGeracao)}
                            </div>
                          </div>

                          <div>
                            <span className="text-primary/60 dark:text-secondary/60">Quantidade:</span>
                            <p className="text-primary dark:text-white font-medium mt-1">
                              {rotulo.quantidadeRotulos || codigos.length || 1} rótulo(s)
                            </p>
                          </div>

                          <div>
                            <span className="text-primary/60 dark:text-secondary/60">Tamanho:</span>
                            <p className="text-primary dark:text-white font-medium mt-1">
                              {rotulo.tamanhoFormatado}
                            </p>
                          </div>
                        </div>

                        {codigos.length > 0 && (
                          <div>
                            <span className="text-sm text-primary/60 dark:text-secondary/60">Códigos de Rastreamento:</span>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {codigos.slice(0, 5).map((codigo, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 rounded-md bg-accent/10 text-accent font-mono text-xs"
                                >
                                  {codigo}
                                </span>
                              ))}
                              {codigos.length > 5 && (
                                <span className="px-2 py-1 rounded-md bg-primary/10 dark:bg-secondary/10 text-primary/60 dark:text-secondary/60 text-xs">
                                  +{codigos.length - 5} mais
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {rotulo.observacao && (
                          <div>
                            <span className="text-sm text-primary/60 dark:text-secondary/60">Observação:</span>
                            <p className="text-sm text-primary dark:text-white mt-1">
                              {rotulo.observacao}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Ações */}
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => handleBaixar(rotulo.id, rotulo.nomeArquivo)}
                          disabled={isBaixando}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          <Download className="h-4 w-4" />
                          Baixar
                        </button>

                        <button
                          onClick={() => handleDeletar(rotulo.id)}
                          disabled={isDeletando}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          <Trash2 className="h-4 w-4" />
                          Deletar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Paginação */}
          {data.totalPages > 1 && (
            <Pagination
              currentPage={data.pageNumber}
              totalPages={data.totalPages}
              totalCount={data.totalCount}
              pageSize={data.pageSize}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}
    </div>
  );
}
