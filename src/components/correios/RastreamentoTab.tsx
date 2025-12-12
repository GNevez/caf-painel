"use client";

import { useState } from "react";
import { Search, MapPin, Clock, CheckCircle2, Truck, Package, AlertTriangle } from "lucide-react";
import { useRastreamento } from "@/hooks/useCorreios";

interface RastreamentoTabProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

const statusIcons: { [key: string]: React.ReactNode } = {
  "Entregue": <CheckCircle2 className="h-5 w-5 text-green-500" />,
  "Em trânsito": <Truck className="h-5 w-5 text-blue-500" />,
  "Postado": <Package className="h-5 w-5 text-purple-500" />,
  "Coletado": <Package className="h-5 w-5 text-yellow-500" />,
  "Saiu para entrega": <Truck className="h-5 w-5 text-accent" />,
  "Tentativa de entrega": <AlertTriangle className="h-5 w-5 text-orange-500" />,
};

export function RastreamentoTab({ showToast }: RastreamentoTabProps) {
  const [codigoRastreamento, setCodigoRastreamento] = useState("");
  const [historicoBuscas, setHistoricoBuscas] = useState<string[]>([]);
  
  const { rastrear, resultado, isLoading, error } = useRastreamento();

  const handleRastrear = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!codigoRastreamento.trim()) {
      showToast("Informe o código de rastreamento", "error");
      return;
    }

    const result = await rastrear(codigoRastreamento);

    if (result) {
      // Adicionar ao histórico
      if (!historicoBuscas.includes(codigoRastreamento.toUpperCase())) {
        setHistoricoBuscas(prev => [codigoRastreamento.toUpperCase(), ...prev.slice(0, 4)]);
      }
      showToast("Rastreamento encontrado!", "success");
    } else {
      showToast(error || "Código de rastreamento não encontrado", "error");
    }
  };

  const handleBuscaRapida = (codigo: string) => {
    setCodigoRastreamento(codigo);
  };

  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return {
      data: date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      hora: date.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  return (
    <div className="space-y-6">
      {/* Formulário de busca */}
      <div className="p-6 rounded-xl border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary/50">
        <h3 className="text-lg font-semibold text-primary dark:text-white mb-4 flex items-center gap-2">
          <Search className="h-5 w-5" />
          Rastrear Objeto
        </h3>

        <form onSubmit={handleRastrear} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={codigoRastreamento}
                onChange={(e) => setCodigoRastreamento(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent font-mono text-lg"
                placeholder="Digite o código de rastreamento (ex: BR123456789BR)"
                maxLength={20}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50 min-w-[140px]"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Rastrear
                </>
              )}
            </button>
          </div>

          {/* Histórico de buscas */}
          {historicoBuscas.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-sm text-primary/60 dark:text-secondary/60">Recentes:</span>
              {historicoBuscas.map((codigo) => (
                <button
                  key={codigo}
                  type="button"
                  onClick={() => handleBuscaRapida(codigo)}
                  className="px-3 py-1 text-xs font-mono rounded-full bg-primary/5 dark:bg-secondary/10 text-primary dark:text-white hover:bg-primary/10 dark:hover:bg-secondary/20 transition-colors"
                >
                  {codigo}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Resultado do rastreamento */}
      {resultado && (
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 overflow-hidden">
          {/* Header */}
          <div className="p-4 bg-white dark:bg-primary/80 border-b border-primary/10 dark:border-secondary/10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm text-primary/60 dark:text-secondary/60">Código de Rastreamento</p>
                <p className="text-lg font-mono font-semibold text-primary dark:text-white">{resultado.codigoObjeto}</p>
              </div>
              {resultado.tipoPostal && (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium">
                    {resultado.tipoPostal}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Timeline de eventos */}
          <div className="p-6 bg-white dark:bg-primary">
            <h4 className="font-semibold text-primary dark:text-white mb-4">Histórico de Movimentação</h4>
            
            {resultado.eventos.length === 0 ? (
              <div className="text-center py-8 text-primary/60 dark:text-secondary/60">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhum evento de rastreamento encontrado</p>
              </div>
            ) : (
              <div className="relative">
                {/* Linha vertical */}
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-primary/10 dark:bg-secondary/20"></div>

                <div className="space-y-6">
                  {resultado.eventos.map((evento, index) => {
                    const { data, hora } = formatDateTime(evento.dataHora);
                    return (
                      <div key={index} className="relative flex gap-4">
                        {/* Ícone */}
                        <div className="relative z-10 flex-shrink-0 w-6 h-6 rounded-full bg-white dark:bg-primary flex items-center justify-center">
                          {statusIcons[evento.tipo || ""] || <MapPin className="h-5 w-5 text-primary/50" />}
                        </div>

                        {/* Conteúdo */}
                        <div className="flex-1 pb-2">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <p className="font-medium text-primary dark:text-white">{evento.tipo || "Atualização"}</p>
                            <div className="flex items-center gap-2 text-sm text-primary/60 dark:text-secondary/60">
                              <Clock className="h-3.5 w-3.5" />
                              {data} às {hora}
                            </div>
                          </div>
                          <p className="text-sm text-primary/70 dark:text-secondary/70 mt-1">{evento.descricao}</p>
                          {(evento.unidade || evento.cidade || evento.uf) && (
                            <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {[evento.unidade, evento.cidade, evento.uf].filter(Boolean).join(" - ")}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Estado vazio */}
      {!resultado && !isLoading && (
        <div className="text-center py-12 text-primary/60 dark:text-secondary/60">
          <Search className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">Digite um código de rastreamento para ver o status da entrega</p>
          <p className="text-sm mt-2">O código geralmente começa com BR ou PP</p>
        </div>
      )}
    </div>
  );
}
