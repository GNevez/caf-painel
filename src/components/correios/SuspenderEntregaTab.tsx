"use client";

import { useState, useEffect } from "react";
import { Ban, CheckCircle2 } from "lucide-react";
import { useSuspenderEntrega, usePrePostagens } from "@/hooks/useCorreios";
import { StatusPrePostagem } from "@/interfaces/correios";

interface SuspenderEntregaTabProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

export function SuspenderEntregaTab({ showToast }: SuspenderEntregaTabProps) {
  const { suspender, reativar, isLoading: isProcessing } = useSuspenderEntrega();
  
  // Buscar pré-postagens ativas para listar as suspensões
  const { data: suspensoes, refetch } = usePrePostagens({
    pageNumber: 1,
    pageSize: 50,
  });
  
  const [formData, setFormData] = useState({
    codigoRastreamento: "",
    motivo: "",
  });

  const handleSuspender = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.codigoRastreamento.trim()) {
      showToast("Informe o código de rastreamento", "error");
      return;
    }

    if (!formData.motivo.trim()) {
      showToast("Informe o motivo da suspensão", "error");
      return;
    }

    const resultado = await suspender({
      codigoRastreamento: formData.codigoRastreamento.toUpperCase(),
      motivo: formData.motivo,
    });

    if (resultado?.sucesso) {
      showToast(resultado.mensagem || "Entrega suspensa com sucesso!", "success");
      setFormData({ codigoRastreamento: "", motivo: "" });
      refetch();
    } else {
      showToast(resultado?.mensagem || "Erro ao suspender entrega", "error");
    }
  };

  const handleReverter = async (codigo: string) => {
    if (!confirm("Tem certeza que deseja reativar esta entrega?")) return;

    const resultado = await reativar(codigo);

    if (resultado?.sucesso) {
      showToast(resultado.mensagem || "Suspensão revertida com sucesso!", "success");
      refetch();
    } else {
      showToast(resultado?.mensagem || "Erro ao reativar entrega", "error");
    }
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

  const postagens = suspensoes?.items || [];

  return (
    <div className="space-y-6">
      {/* Formulário de suspensão */}
      <div className="p-6 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10">
        <div className="flex items-start gap-3 mb-4">
          <Ban className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-primary dark:text-white">
              Suspender Entrega
            </h3>
            <p className="text-sm text-primary/60 dark:text-secondary/60 mt-1">
              Use esta função para suspender temporariamente uma entrega. A suspensão será enviada aos Correios via SRO - Interatividade.
            </p>
          </div>
        </div>

        <form onSubmit={handleSuspender} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Código de Rastreamento *
              </label>
              <input
                type="text"
                value={formData.codigoRastreamento}
                onChange={(e) => setFormData(prev => ({ ...prev, codigoRastreamento: e.target.value.toUpperCase() }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-mono"
                placeholder="Ex: BR123456789BR"
                maxLength={20}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                Motivo da Suspensão *
              </label>
              <select
                value={formData.motivo}
                onChange={(e) => setFormData(prev => ({ ...prev, motivo: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Selecione o motivo</option>
                <option value="Cliente solicitou alteração de endereço">Alteração de endereço</option>
                <option value="Cliente ausente - reagendar">Cliente ausente - reagendar</option>
                <option value="Verificação de fraude">Verificação de fraude</option>
                <option value="Solicitação de cancelamento do pedido">Cancelamento do pedido</option>
                <option value="Problema com o produto">Problema com o produto</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isProcessing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              <Ban className="h-4 w-4" />
              {isProcessing ? "Processando..." : "Suspender Entrega"}
            </button>
          </div>
        </form>
      </div>

      {/* Lista de suspensões */}
      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <div className="p-4 border-b border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/80">
          <h3 className="font-semibold text-primary dark:text-white">
            Pré-Postagens Recentes
          </h3>
          <p className="text-sm text-primary/60 dark:text-secondary/60 mt-1">
            Lista de pré-postagens que podem ser suspensas
          </p>
        </div>

        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          <thead className="bg-white dark:bg-primary/80">
            <tr>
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
                Data
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
            {postagens.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60">
                  <Ban className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  Nenhuma pré-postagem encontrada
                </td>
              </tr>
            ) : (
              postagens.map((postagem: any) => (
                <tr key={postagem.id} className="hover:bg-gray-50 dark:hover:bg-primary/50">
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-primary dark:text-white">
                    {postagem.codigoRastreamento || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary dark:text-white">
                    #{postagem.pedidoId}
                  </td>
                  <td className="px-6 py-4 text-sm text-primary/70 dark:text-secondary/70">
                    {postagem.clienteNome || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70 dark:text-secondary/70">
                    {formatDate(postagem.dataCriacao)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-primary dark:text-white">
                      {postagem.statusNome}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {postagem.codigoRastreamento && (
                      postagem.status === StatusPrePostagem.Postada || postagem.status === StatusPrePostagem.EmTransito ? (
                        <button
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              codigoRastreamento: postagem.codigoRastreamento
                            }));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 transition-colors"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Suspender
                        </button>
                      ) : (
                        <span className="text-sm text-primary/40 dark:text-secondary/40">
                          Não disponível
                        </span>
                      )
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
