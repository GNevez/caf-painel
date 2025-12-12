"use client";

import { useState } from "react";
import { Send, Package, AlertCircle } from "lucide-react";
import { usePedidosPendentesPostagem, useCriarPrePostagem, useServicosCorreios } from "@/hooks/useCorreios";

interface PrePostagemTabProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

export function PrePostagemTab({ showToast }: PrePostagemTabProps) {
  const { pedidos, isLoading: isLoadingPedidos, refetch } = usePedidosPendentesPostagem();
  const { servicos } = useServicosCorreios();
  const { criarPrePostagem, criarPrePostagensLote, isLoading: isProcessing } = useCriarPrePostagem();
  
  const [selectedPedidos, setSelectedPedidos] = useState<number[]>([]);
  const [showManualForm, setShowManualForm] = useState(false);
  
  // Form manual
  const [formData, setFormData] = useState({
    pedidoId: "",
    servicoCorreios: "03220",
    peso: "",
    altura: "",
    largura: "",
    comprimento: "",
    valorDeclarado: "",
  });

  const handleSelectAll = () => {
    if (selectedPedidos.length === pedidos.length) {
      setSelectedPedidos([]);
    } else {
      setSelectedPedidos(pedidos.map(p => p.id));
    }
  };

  const handleSelectPedido = (id: number) => {
    setSelectedPedidos(prev => 
      prev.includes(id) 
        ? prev.filter(p => p !== id) 
        : [...prev, id]
    );
  };

  const handleGerarPrePostagem = async () => {
    if (selectedPedidos.length === 0) {
      showToast("Selecione pelo menos um pedido", "error");
      return;
    }

    const dtos = selectedPedidos.map(pedidoId => ({ pedidoId }));
    const resultado = await criarPrePostagensLote(dtos);

    if (resultado) {
      const { totalSucesso, totalErros } = resultado as any;
      if (totalErros > 0) {
        showToast(`${totalSucesso} pré-postagem(ns) criada(s) com sucesso. ${totalErros} erro(s).`, "info");
      } else {
        showToast(`${totalSucesso} pré-postagem(ns) criada(s) com sucesso!`, "success");
      }
      setSelectedPedidos([]);
      refetch();
    } else {
      showToast("Erro ao criar pré-postagens", "error");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.pedidoId) {
      showToast("Informe o ID do pedido", "error");
      return;
    }

    const dto = {
      pedidoId: parseInt(formData.pedidoId),
      codigoServico: formData.servicoCorreios || undefined,
      peso: formData.peso ? parseFloat(formData.peso) : undefined,
      altura: formData.altura ? parseInt(formData.altura) : undefined,
      largura: formData.largura ? parseInt(formData.largura) : undefined,
      comprimento: formData.comprimento ? parseInt(formData.comprimento) : undefined,
      valorDeclarado: formData.valorDeclarado ? parseFloat(formData.valorDeclarado) : undefined,
    };

    const resultado = await criarPrePostagem(dto);

    if (resultado) {
      showToast("Pré-postagem manual criada com sucesso!", "success");
      setFormData({
        pedidoId: "",
        servicoCorreios: "03220",
        peso: "",
        altura: "",
        largura: "",
        comprimento: "",
        valorDeclarado: "",
      });
      setShowManualForm(false);
      refetch();
    } else {
      showToast("Erro ao criar pré-postagem", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showManualForm 
                ? "border-accent bg-accent/10 text-accent" 
                : "border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50"
            }`}
          >
            <Package className="h-4 w-4" />
            Pré-Postagem Manual
          </button>
        </div>

        {selectedPedidos.length > 0 && (
          <button
            onClick={handleGerarPrePostagem}
            disabled={isProcessing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            <Send className={`h-4 w-4 ${isProcessing ? "animate-pulse" : ""}`} />
            {isProcessing ? "Processando..." : `Gerar Pré-Postagem (${selectedPedidos.length})`}
          </button>
        )}
      </div>

      {/* Formulário Manual */}
      {showManualForm && (
        <div className="p-6 rounded-xl border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/50">
          <h3 className="text-lg font-semibold text-primary dark:text-white mb-4">
            Pré-Postagem Manual
          </h3>
          
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  ID do Pedido *
                </label>
                <input
                  type="text"
                  value={formData.pedidoId}
                  onChange={(e) => setFormData(prev => ({ ...prev, pedidoId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 1001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Serviço
                </label>
                <select
                  value={formData.servicoCorreios}
                  onChange={(e) => setFormData(prev => ({ ...prev, servicoCorreios: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {servicos.map((servico) => (
                    <option key={servico.codigo} value={servico.codigo}>
                      {servico.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.peso}
                  onChange={(e) => setFormData(prev => ({ ...prev, peso: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 0.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Altura (cm)
                </label>
                <input
                  type="number"
                  value={formData.altura}
                  onChange={(e) => setFormData(prev => ({ ...prev, altura: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Largura (cm)
                </label>
                <input
                  type="number"
                  value={formData.largura}
                  onChange={(e) => setFormData(prev => ({ ...prev, largura: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 15"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Comprimento (cm)
                </label>
                <input
                  type="number"
                  value={formData.comprimento}
                  onChange={(e) => setFormData(prev => ({ ...prev, comprimento: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                  Valor Declarado (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.valorDeclarado}
                  onChange={(e) => setFormData(prev => ({ ...prev, valorDeclarado: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Ex: 150.00"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="px-4 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {isProcessing ? "Processando..." : "Criar Pré-Postagem"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Pedidos Pendentes */}
      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <div className="p-4 border-b border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/80">
          <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            Pedidos Aguardando Pré-Postagem
          </h3>
        </div>

        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          <thead className="bg-white dark:bg-primary/80">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedPedidos.length === pedidos.length && pedidos.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-primary/30 text-accent focus:ring-accent"
                />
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
                CEP
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-secondary/70">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
            {isLoadingPedidos ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="flex items-center justify-center gap-2 text-primary/60 dark:text-secondary/60">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                    <span>Carregando pedidos...</span>
                  </div>
                </td>
              </tr>
            ) : pedidos.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  Nenhum pedido pendente de postagem
                </td>
              </tr>
            ) : (
              pedidos.map((pedido: any) => {
                return (
                  <tr 
                    key={pedido.id} 
                    className={`hover:bg-gray-50 dark:hover:bg-primary/50 ${
                      selectedPedidos.includes(pedido.id) ? "bg-accent/5" : ""
                    }`}
                  >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedPedidos.includes(pedido.id)}
                      onChange={() => handleSelectPedido(pedido.id)}
                      className="rounded border-primary/30 text-accent focus:ring-accent"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary dark:text-white">
                    #{pedido.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-primary dark:text-white">
                    {pedido.cliente?.nome || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-primary/70 dark:text-secondary/70">
                    {pedido.enderecoEntrega ? (
                      <>
                        <div>{pedido.enderecoEntrega.logradouro}, {pedido.enderecoEntrega.numero}</div>
                        <div className="text-xs">{pedido.enderecoEntrega.cidade}/{pedido.enderecoEntrega.uf}</div>
                      </>
                    ) : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-primary dark:text-white">
                    {pedido.enderecoEntrega?.cep || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-primary dark:text-white">
                    R$ {pedido.totalPedido?.toFixed(2) || "0.00"}
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
