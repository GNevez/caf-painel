"use client";

import { useState, useCallback } from "react";
import { X, FileText, Download, Printer, AlertCircle, CheckCircle2, Loader2, Clock } from "lucide-react";
import { useRotulos } from "@/hooks/useCorreios";
import type { PrePostagem, GerarRotuloResponse } from "@/interfaces/correios";

interface RotulosModalProps {
  isOpen: boolean;
  onClose: () => void;
  postagens: PrePostagem[];
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

type TipoRotulo = "registrado" | "lote" | "range";

export function RotulosModal({ isOpen, onClose, postagens, showToast }: RotulosModalProps) {
  const [tipoRotulo, setTipoRotulo] = useState<TipoRotulo>("registrado");
  const [tipoImpressao, setTipoImpressao] = useState("P"); // P = Padrão
  const [formatoRotulo, setFormatoRotulo] = useState("ET"); // ET = Etiqueta
  const [imprimeRemetente, setImprimeRemetente] = useState("S"); // S = Sim
  const [layoutImpressao, setLayoutImpressao] = useState("PADRAO");
  
  // Para geração por range
  const [codigoServico, setCodigoServico] = useState("03220"); // SEDEX
  const [quantidade, setQuantidade] = useState(1);
  
  // Estado para aguardar processamento assíncrono
  const [aguardandoProcessamento, setAguardandoProcessamento] = useState(false);
  const [idReciboAtual, setIdReciboAtual] = useState<string | null>(null);
  const [tentativas, setTentativas] = useState(0);
  const [contextoAtual, setContextoAtual] = useState<any>(null); // Armazenar contexto para o polling

  const { 
    gerarRotuloRegistrado, 
    gerarRotuloLoteAsync, 
    gerarRotuloRange,
    consultarRotulo,
    baixarPdf, 
    isLoading, 
    error 
  } = useRotulos();

  const postagensComCodigo = postagens.filter(p => p.codigoRastreamento && p.idPrePostagem);

  // Função para tentar baixar o rótulo com polling
  const tentarBaixarRotulo = useCallback(async (idRecibo: string, contexto: any, tentativaAtual: number = 0): Promise<void> => {
    const MAX_TENTATIVAS = 10;
    const INTERVALO_MS = 2000; // 2 segundos entre tentativas

    if (tentativaAtual >= MAX_TENTATIVAS) {
      setAguardandoProcessamento(false);
      setIdReciboAtual(null);
      setContextoAtual(null);
      showToast(`Tempo esgotado. Use o ID do recibo para baixar depois: ${idRecibo}`, "error");
      return;
    }

    setTentativas(tentativaAtual + 1);
    
    const resultado = await consultarRotulo(idRecibo, contexto);
    
    if (resultado?.sucesso && (resultado.pdfBytes || resultado.pdfBlob || resultado.urlRotulo)) {
      // PDF disponível!
      baixarPdf(resultado, `rotulo-${idRecibo}.pdf`);
      setAguardandoProcessamento(false);
      setIdReciboAtual(null);
      setContextoAtual(null);
      showToast("Rótulo baixado com sucesso!", "success");
      onClose();
    } else if (resultado && !resultado.sucesso) {
      // Ainda processando, aguardar e tentar novamente
      setTimeout(() => {
        tentarBaixarRotulo(idRecibo, contexto, tentativaAtual + 1);
      }, INTERVALO_MS);
    } else {
      // Erro
      setAguardandoProcessamento(false);
      setIdReciboAtual(null);
      setContextoAtual(null);
      showToast(resultado?.mensagem || "Erro ao consultar rótulo", "error");
    }
  }, [consultarRotulo, baixarPdf, showToast, onClose]);

  const processarResultadoAssincrono = useCallback(async (resultado: GerarRotuloResponse | null) => {
    if (!resultado) return;

    if (resultado.sucesso) {
      // Se já veio com PDF, baixar direto
      if (resultado.pdfBytes || resultado.pdfBlob || resultado.urlRotulo) {
        baixarPdf(resultado, `rotulos-${Date.now()}.pdf`);
        showToast("Rótulos gerados com sucesso!", "success");
        onClose();
      } else if (resultado.idRecibo) {
        // Se veio apenas com ID do recibo, iniciar polling
        setAguardandoProcessamento(true);
        setIdReciboAtual(resultado.idRecibo);
        setTentativas(0);
        
        // Armazenar o contexto para repassar nas consultas
        const contexto = {
          idPedido: resultado.idPedido,
          idAtendimento: resultado.idAtendimento,
          codigosObjeto: resultado.codigosObjeto,
          idsPrePostagem: resultado.idsPrePostagem,
          observacao: resultado.observacao,
          tipoRotulo: resultado.tipoRotulo,
          formatoRotulo: resultado.formatoRotulo
        };
        setContextoAtual(contexto);
        
        showToast("Solicitação enviada. Aguardando processamento...", "info");
        
        // Aguardar 1.5s antes de começar a verificar
        setTimeout(() => {
          tentarBaixarRotulo(resultado.idRecibo!, contexto, 0);
        }, 1500);
      }
    } else {
      showToast(resultado.mensagem || "Erro ao gerar rótulos", "error");
    }
  }, [baixarPdf, showToast, onClose, tentarBaixarRotulo]);

  // Early return DEPOIS de todos os hooks
  if (!isOpen) return null;

  const handleGerarRotulos = async () => {
    if (aguardandoProcessamento) return;

    if (tipoRotulo === "range") {
      // Geração por range (etiquetas virgens)
      const resultado = await gerarRotuloRange({
        codigoServico,
        quantidade,
      });
      await processarResultadoAssincrono(resultado);

    } else if (tipoRotulo === "registrado") {
      // Geração para objetos registrados
      if (postagensComCodigo.length === 0) {
        showToast("Nenhuma postagem selecionada possui código de rastreamento", "error");
        return;
      }

      const resultado = await gerarRotuloRegistrado({
        idPedido: postagens[0]?.pedidoId, // Usar o pedidoId da primeira postagem selecionada
        codigosObjeto: postagensComCodigo.map(p => p.codigoRastreamento!),
        tipoRotulo: tipoImpressao,
        formatoRotulo,
        imprimeRemetente,
        idsPrePostagem: postagensComCodigo.map(p => p.idPrePostagem!),
        layoutImpressao,
      });
      await processarResultadoAssincrono(resultado);

    } else {
      // Geração em lote para objetos simples
      if (postagensComCodigo.length === 0) {
        showToast("Nenhuma postagem selecionada possui código de rastreamento", "error");
        return;
      }

      const resultado = await gerarRotuloLoteAsync({
        tipoRotulo: tipoImpressao,
        formatoRotulo,
        imprimeRemetente,
        idsLotePrePostagem: postagensComCodigo.map((p, idx) => ({
          idPrePostagem: p.idPrePostagem!,
          codigoObjeto: p.codigoRastreamento!,
          sequencial: idx + 1,
        })),
        layoutImpressao,
      });
      await processarResultadoAssincrono(resultado);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="relative w-full max-w-2xl bg-white dark:bg-primary rounded-xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-primary/10 dark:border-secondary/10">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-accent" />
            <h2 className="text-xl font-bold text-primary dark:text-white">
              Gerar Rótulos
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-primary/50 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-primary/70 dark:text-secondary/70" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Tipo de Rótulo */}
          <div>
            <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-2">
              Tipo de Geração
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setTipoRotulo("registrado")}
                className={`p-3 rounded-lg border text-center transition-colors ${
                  tipoRotulo === "registrado"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50"
                }`}
              >
                <Printer className="h-5 w-5 mx-auto mb-1" />
                <span className="text-sm font-medium">Registrado</span>
                <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1">
                  Para objetos registrados
                </p>
              </button>
              <button
                onClick={() => setTipoRotulo("lote")}
                className={`p-3 rounded-lg border text-center transition-colors ${
                  tipoRotulo === "lote"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50"
                }`}
              >
                <FileText className="h-5 w-5 mx-auto mb-1" />
                <span className="text-sm font-medium">Lote Simples</span>
                <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1">
                  Para objetos simples
                </p>
              </button>
              <button
                onClick={() => setTipoRotulo("range")}
                className={`p-3 rounded-lg border text-center transition-colors ${
                  tipoRotulo === "range"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50"
                }`}
              >
                <Download className="h-5 w-5 mx-auto mb-1" />
                <span className="text-sm font-medium">Range</span>
                <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1">
                  Etiquetas virgens
                </p>
              </button>
            </div>
          </div>

          {/* Configurações para Range */}
          {tipoRotulo === "range" && (
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/30">
              <h4 className="font-medium text-primary dark:text-white mb-3">
                Configurações de Range
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Código do Serviço
                  </label>
                  <select
                    value={codigoServico}
                    onChange={(e) => setCodigoServico(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="03220">SEDEX</option>
                    <option value="03298">PAC</option>
                    <option value="04162">SEDEX 12</option>
                    <option value="04669">PAC Mini</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={quantidade}
                    onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Configurações para Registrado/Lote */}
          {tipoRotulo !== "range" && (
            <>
              {/* Postagens selecionadas */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-primary/70 dark:text-secondary/70">
                    Postagens Selecionadas
                  </label>
                  <span className="text-xs text-primary/50 dark:text-secondary/50">
                    {postagensComCodigo.length} de {postagens.length} com código
                  </span>
                </div>
                
                {postagens.length === 0 ? (
                  <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900/30">
                    <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                      <AlertCircle className="h-5 w-5" />
                      <span>Nenhuma postagem selecionada</span>
                    </div>
                  </div>
                ) : (
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-primary/10 dark:border-secondary/10">
                    {postagens.map((postagem) => (
                      <div
                        key={postagem.id}
                        className={`flex items-center justify-between px-4 py-2 border-b border-primary/5 dark:border-secondary/5 last:border-b-0 ${
                          postagem.codigoRastreamento ? "bg-green-50 dark:bg-green-900/10" : "bg-red-50 dark:bg-red-900/10"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {postagem.codigoRastreamento ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="font-mono text-sm text-primary dark:text-white">
                            {postagem.codigoRastreamento || "Sem código"}
                          </span>
                        </div>
                        <span className="text-xs text-primary/50 dark:text-secondary/50">
                          Pedido #{postagem.pedidoId}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Opções de impressão */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Tipo de Impressão
                  </label>
                  <select
                    value={tipoImpressao}
                    onChange={(e) => setTipoImpressao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="P">Padrão</option>
                    <option value="C">Comprovante</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Formato
                  </label>
                  <select
                    value={formatoRotulo}
                    onChange={(e) => setFormatoRotulo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="ET">Etiqueta</option>
                    <option value="RM">Remetente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Imprimir Remetente
                  </label>
                  <select
                    value={imprimeRemetente}
                    onChange={(e) => setImprimeRemetente(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="S">Sim</option>
                    <option value="N">Não</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 dark:text-secondary/70 mb-1">
                    Layout
                  </label>
                  <select
                    value={layoutImpressao}
                    onChange={(e) => setLayoutImpressao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="PADRAO">Padrão</option>
                    <option value="COMPACTO">Compacto</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Indicador de processamento assíncrono */}
          {aguardandoProcessamento && idReciboAtual && (
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/30">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />
                <div>
                  <p className="font-medium text-blue-700 dark:text-blue-300">
                    Aguardando processamento...
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Tentativa {tentativas}/10 - ID do Recibo: {idReciboAtual}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-primary/10 dark:border-secondary/10">
          <button
            onClick={onClose}
            disabled={aguardandoProcessamento}
            className="px-4 py-2 rounded-lg border border-primary/10 dark:border-secondary/10 text-primary dark:text-white hover:bg-gray-50 dark:hover:bg-primary/50 transition-colors disabled:opacity-50"
          >
            {aguardandoProcessamento ? "Aguarde..." : "Cancelar"}
          </button>
          <button
            onClick={handleGerarRotulos}
            disabled={isLoading || aguardandoProcessamento || (tipoRotulo !== "range" && postagensComCodigo.length === 0)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {isLoading || aguardandoProcessamento ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {aguardandoProcessamento ? "Processando..." : "Gerando..."}
              </>
            ) : (
              <>
                <Printer className="h-4 w-4" />
                Gerar Rótulos
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
