"use client";

import { useState, Fragment } from "react";
import { Package, ChevronDown, ChevronRight, RefreshCw, Eye, Trash2, Printer, ExternalLink, CheckSquare, Square } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePrePostagens, useCancelarPrePostagem, useCancelarPrePostagemCorreios } from "@/hooks/useCorreios";
import { StatusPrePostagem, StatusPrePostagemLabels, StatusPrePostagemColors } from "@/interfaces/correios";
import { RotulosModal } from "./RotulosModal";
import { DetalhesPostadaModal } from "./DetalhesPostadaModal";

interface PostagensTabProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

export function PostagensTab({ showToast }: PostagensTabProps) {
  const [filterStatus, setFilterStatus] = useState<StatusPrePostagem | undefined>(undefined);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPostagens, setSelectedPostagens] = useState<number[]>([]);
  const pageSize = 10;

  // Modais
  const [isRotulosModalOpen, setIsRotulosModalOpen] = useState(false);
  const [isDetalhesModalOpen, setIsDetalhesModalOpen] = useState(false);
  const [codigoParaDetalhes, setCodigoParaDetalhes] = useState<string>("");

  const { data, isLoading, error, refetch } = usePrePostagens({
    pageNumber: currentPage,
    pageSize,
    status: filterStatus,
  });

  const { cancelarPrePostagem, isLoading: isCancelingLocal } = useCancelarPrePostagem();
  const { cancelar: cancelarCorreios, isLoading: isCancelingCorreios } = useCancelarPrePostagemCorreios();

  const isCanceling = isCancelingLocal || isCancelingCorreios;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleRefresh = async () => {
    await refetch();
    showToast("Lista atualizada com sucesso!", "success");
  };

  const handleCancelarLocal = async (id: number) => {
    if (!confirm("Tem certeza que deseja cancelar esta pré-postagem localmente?")) return;

    const success = await cancelarPrePostagem(id);
    if (success) {
      showToast("Pré-postagem cancelada com sucesso!", "success");
      refetch();
    } else {
      showToast("Erro ao cancelar pré-postagem", "error");
    }
  };

  const handleCancelarCorreios = async (idPrePostagem: string) => {
    if (!confirm("Tem certeza que deseja cancelar esta pré-postagem na API dos Correios? Esta ação não pode ser desfeita.")) return;

    const success = await cancelarCorreios(idPrePostagem);
    if (success) {
      showToast("Pré-postagem cancelada nos Correios com sucesso!", "success");
      refetch();
    } else {
      showToast("Erro ao cancelar pré-postagem nos Correios", "error");
    }
  };

  const handleVerDetalhes = (codigoRastreamento: string) => {
    setCodigoParaDetalhes(codigoRastreamento);
    setIsDetalhesModalOpen(true);
  };

  const handleSelectAll = () => {
    if (selectedPostagens.length === postagens.length) {
      setSelectedPostagens([]);
    } else {
      setSelectedPostagens(postagens.map(p => p.id));
    }
  };

  const handleSelectPostagem = (id: number) => {
    setSelectedPostagens(prev =>
      prev.includes(id)
        ? prev.filter(p => p !== id)
        : [...prev, id]
    );
  };

  const handleGerarRotulos = () => {
    if (selectedPostagens.length === 0) {
      showToast("Selecione pelo menos uma postagem", "error");
      return;
    }
    setIsRotulosModalOpen(true);
  };

  if (error) {
    return (
      <div className="p-6 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10">
        <p className="text-red-600 dark:text-red-400">Erro ao carregar postagens: {error}</p>
        <button
          onClick={handleRefresh}
          className="mt-4 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  const postagens = data?.items || [];
  const postagensParaRotulo = postagens.filter(p => selectedPostagens.includes(p.id));

  return (
    <div className="space-y-4">
      {/* Header com filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Select
            value={filterStatus?.toString() || "all"}
            onValueChange={(value) => {
              setFilterStatus(value === "all" ? undefined : parseInt(value) as StatusPrePostagem);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[200px] bg-white dark:bg-primary text-primary dark:text-white border-primary/10 dark:border-secondary/10">
              <SelectValue placeholder="Todos os Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              {Object.entries(StatusPrePostagemLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          {selectedPostagens.length > 0 && (
            <button
              onClick={handleGerarRotulos}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors"
            >
              <Printer className="h-4 w-4" />
              Gerar Rótulos ({selectedPostagens.length})
            </button>
          )}
          
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Atualizar
          </button>
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          <thead className="bg-white dark:bg-primary/80">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={handleSelectAll}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-primary/50 rounded transition-colors"
                >
                  {selectedPostagens.length === postagens.length && postagens.length > 0 ? (
                    <CheckSquare className="h-5 w-5 text-accent" />
                  ) : (
                    <Square className="h-5 w-5 text-primary/50 dark:text-secondary/50" />
                  )}
                </button>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Código
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Pedido
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Cliente
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Destino
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Serviço
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Data
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center">
                  <div className="flex items-center justify-center gap-2 text-primary/60 dark:text-secondary/60">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                    <span>Carregando postagens...</span>
                  </div>
                </td>
              </tr>
            ) : postagens.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  Nenhuma postagem encontrada
                </td>
              </tr>
            ) : (
              postagens.map((postagem) => (
                <Fragment key={postagem.id}>
                  <tr 
                    className={`hover:bg-gray-50 dark:hover:bg-primary/50 cursor-pointer ${
                      selectedPostagens.includes(postagem.id) ? "bg-accent/5" : ""
                    }`}
                    onClick={() => setExpandedId(expandedId === postagem.id ? null : postagem.id)}
                  >
                    <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleSelectPostagem(postagem.id)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-primary/50 rounded transition-colors"
                      >
                        {selectedPostagens.includes(postagem.id) ? (
                          <CheckSquare className="h-5 w-5 text-accent" />
                        ) : (
                          <Square className="h-5 w-5 text-primary/50 dark:text-secondary/50" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {expandedId === postagem.id ? (
                          <ChevronDown className="h-4 w-4 text-primary/50" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-primary/50" />
                        )}
                        <span className="font-mono text-sm text-primary dark:text-white">
                          {postagem.codigoRastreamento || "Pendente"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary dark:text-white">
                      #{postagem.pedidoId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary dark:text-white">
                      {postagem.clienteNome || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70 dark:text-secondary/70">
                      {postagem.destinatario ? `${postagem.destinatario.cidade}/${postagem.destinatario.uf}` : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary dark:text-white">
                      {postagem.nomeServico}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${StatusPrePostagemColors[postagem.status]}`}>
                        {postagem.statusNome}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70 dark:text-secondary/70">
                      {formatDate(postagem.dataPostagem || postagem.dataCriacao)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        {postagem.codigoRastreamento && (
                          <button
                            onClick={() => handleVerDetalhes(postagem.codigoRastreamento!)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-primary/20 rounded-lg transition-colors"
                            title="Ver detalhes da API Correios"
                          >
                            <ExternalLink className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </button>
                        )}
                        <button
                          onClick={() => showToast("Visualizando detalhes...", "info")}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-primary/20 rounded-lg transition-colors"
                          title="Ver detalhes locais"
                        >
                          <Eye className="h-4 w-4 text-primary/70 dark:text-secondary/70" />
                        </button>
                        {postagem.status === StatusPrePostagem.Pendente && (
                          <button
                            onClick={() => handleCancelarLocal(postagem.id)}
                            disabled={isCanceling}
                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Cancelar localmente"
                          >
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </button>
                        )}
                        {postagem.idPrePostagem && postagem.status !== StatusPrePostagem.Postada && postagem.status !== StatusPrePostagem.Entregue && (
                          <button
                            onClick={() => handleCancelarCorreios(postagem.idPrePostagem!)}
                            disabled={isCanceling}
                            className="p-2 hover:bg-orange-100 dark:hover:bg-orange-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Cancelar na API Correios"
                          >
                            <Trash2 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedId === postagem.id && (
                    <tr key={`${postagem.id}-expanded`} className="bg-gray-50 dark:bg-primary/30">
                      <td colSpan={9} className="px-6 py-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">ID Pré-Postagem</p>
                            <p className="font-mono text-xs text-primary dark:text-white">{postagem.idPrePostagem || "-"}</p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Número Etiqueta</p>
                            <p className="font-mono text-xs text-primary dark:text-white">{postagem.numeroEtiqueta || "-"}</p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Data de Criação</p>
                            <p className="font-medium text-primary dark:text-white">{formatDate(postagem.dataCriacao)}</p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Data de Postagem</p>
                            <p className="font-medium text-primary dark:text-white">{formatDate(postagem.dataPostagem)}</p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Peso</p>
                            <p className="font-medium text-primary dark:text-white">{postagem.peso?.toFixed(2) || "0.00"} kg</p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Dimensões (A x L x C)</p>
                            <p className="font-medium text-primary dark:text-white">
                              {postagem.altura} x {postagem.largura} x {postagem.comprimento} cm
                            </p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Valor Declarado</p>
                            <p className="font-medium text-primary dark:text-white">
                              {postagem.valorDeclarado ? `R$ ${postagem.valorDeclarado.toFixed(2)}` : "-"}
                            </p>
                          </div>
                          <div>
                            <p className="text-primary/60 dark:text-secondary/60">Código Serviço</p>
                            <p className="font-medium text-primary dark:text-white">{postagem.codigoServico}</p>
                          </div>
                          {postagem.destinatario && (
                            <div className="md:col-span-2">
                              <p className="text-primary/60 dark:text-secondary/60">Endereço Completo</p>
                              <p className="font-medium text-primary dark:text-white">
                                {postagem.destinatario.logradouro}, {postagem.destinatario.numero}
                                {postagem.destinatario.complemento && ` - ${postagem.destinatario.complemento}`}
                                , {postagem.destinatario.bairro}, {postagem.destinatario.cidade}/{postagem.destinatario.uf} - {postagem.destinatario.cep}
                              </p>
                            </div>
                          )}
                          {postagem.observacoes && (
                            <div className="md:col-span-2">
                              <p className="text-primary/60 dark:text-secondary/60">Observações</p>
                              <p className="font-medium text-primary dark:text-white">{postagem.observacoes}</p>
                            </div>
                          )}
                          {postagem.mensagemErro && (
                            <div className="md:col-span-4">
                              <p className="text-red-600 dark:text-red-400">Erro</p>
                              <p className="font-medium text-red-600 dark:text-red-400">{postagem.mensagemErro}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>

        {/* Paginação */}
        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={data.totalPages}
            totalCount={data.totalCount}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Modal de Rótulos */}
      <RotulosModal
        isOpen={isRotulosModalOpen}
        onClose={() => setIsRotulosModalOpen(false)}
        postagens={postagensParaRotulo}
        showToast={showToast}
      />

      {/* Modal de Detalhes */}
      <DetalhesPostadaModal
        isOpen={isDetalhesModalOpen}
        onClose={() => setIsDetalhesModalOpen(false)}
        codigoObjeto={codigoParaDetalhes}
      />
    </div>
  );
}
