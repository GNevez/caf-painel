"use client";

import { useEffect } from "react";
import { X, Package, MapPin, User, Calendar, Weight, Ruler, DollarSign, Truck, AlertCircle } from "lucide-react";
import { useConsultarPrePostagemPostada } from "@/hooks/useCorreios";

interface DetalhesPostadaModalProps {
  isOpen: boolean;
  onClose: () => void;
  codigoObjeto: string;
}

export function DetalhesPostadaModal({ isOpen, onClose, codigoObjeto }: DetalhesPostadaModalProps) {
  const { consultar, detalhes, isLoading, error } = useConsultarPrePostagemPostada();

  useEffect(() => {
    if (isOpen && codigoObjeto) {
      consultar(codigoObjeto);
    }
  }, [isOpen, codigoObjeto]);

  if (!isOpen) return null;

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

  const formatCurrency = (value?: number) => {
    if (!value) return "-";
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="relative w-full max-w-3xl bg-white dark:bg-primary rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary z-10">
          <div className="flex items-center gap-3">
            <Package className="h-6 w-6 text-accent" />
            <div>
              <h2 className="text-xl font-bold text-primary dark:text-white">
                Detalhes da Postagem
              </h2>
              <p className="text-sm font-mono text-primary/60 dark:text-secondary/60">
                {codigoObjeto}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-primary/50 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-primary/70 dark:text-secondary/70" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
              <span className="ml-3 text-primary/60 dark:text-secondary/60">
                Consultando detalhes...
              </span>
            </div>
          ) : error ? (
            <div className="p-6 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </div>
            </div>
          ) : detalhes ? (
            <div className="space-y-6">
              {/* Informações Gerais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Informações do Envio
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">ID Pré-Postagem</span>
                      <span className="font-mono text-sm text-primary dark:text-white">{detalhes.idPrePostagem || "-"}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Serviço</span>
                      <span className="text-sm text-primary dark:text-white">{detalhes.nomeServico || detalhes.codigoServico || "-"}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Status</span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                        {detalhes.status || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Datas
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Data Criação</span>
                      <span className="text-sm text-primary dark:text-white">{formatDate(detalhes.dataCriacao)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Data Postagem</span>
                      <span className="text-sm text-primary dark:text-white">{formatDate(detalhes.dataPostagem)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dimensões e Valores */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                    <Ruler className="h-5 w-5" />
                    Dimensões e Peso
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-primary/50">
                      <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60 text-xs mb-1">
                        <Weight className="h-3 w-3" />
                        Peso
                      </div>
                      <span className="font-semibold text-primary dark:text-white">
                        {detalhes.peso ? `${detalhes.peso} kg` : "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-primary/50">
                      <div className="text-primary/60 dark:text-secondary/60 text-xs mb-1">Altura</div>
                      <span className="font-semibold text-primary dark:text-white">
                        {detalhes.altura ? `${detalhes.altura} cm` : "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-primary/50">
                      <div className="text-primary/60 dark:text-secondary/60 text-xs mb-1">Largura</div>
                      <span className="font-semibold text-primary dark:text-white">
                        {detalhes.largura ? `${detalhes.largura} cm` : "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-primary/50">
                      <div className="text-primary/60 dark:text-secondary/60 text-xs mb-1">Comprimento</div>
                      <span className="font-semibold text-primary dark:text-white">
                        {detalhes.comprimento ? `${detalhes.comprimento} cm` : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Valores
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Preço do Serviço</span>
                      <span className="font-semibold text-primary dark:text-white">{formatCurrency(detalhes.precoServico)}</span>
                    </div>
                    {detalhes.precoPrePostagem && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Preço Pré-Postagem</span>
                        <span className="font-semibold text-primary dark:text-white">{formatCurrency(detalhes.precoPrePostagem)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                      <span className="text-sm text-primary/60 dark:text-secondary/60">Valor Declarado</span>
                      <span className="font-semibold text-primary dark:text-white">{formatCurrency(detalhes.valorDeclarado)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informações Adicionais */}
              {(detalhes.numeroNotaFiscal || detalhes.numeroCartaoPostagem || detalhes.idAtendimento || 
                detalhes.eticket || detalhes.modalidadePagamento !== undefined) && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white">
                    Informações Complementares
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {detalhes.numeroNotaFiscal && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Nota Fiscal</span>
                        <span className="font-mono text-sm text-primary dark:text-white">{detalhes.numeroNotaFiscal}</span>
                      </div>
                    )}
                    {detalhes.numeroCartaoPostagem && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Cartão Postagem</span>
                        <span className="font-mono text-sm text-primary dark:text-white">{detalhes.numeroCartaoPostagem}</span>
                      </div>
                    )}
                    {detalhes.idAtendimento && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">ID Atendimento</span>
                        <span className="font-mono text-sm text-primary dark:text-white">{detalhes.idAtendimento}</span>
                      </div>
                    )}
                    {detalhes.eticket && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">E-Ticket</span>
                        <span className="font-mono text-sm text-primary dark:text-white">{detalhes.eticket}</span>
                      </div>
                    )}
                    {detalhes.dataEticket && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Data E-Ticket</span>
                        <span className="text-sm text-primary dark:text-white">{formatDate(detalhes.dataEticket)}</span>
                      </div>
                    )}
                    {detalhes.prazoPostagem && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Prazo Postagem</span>
                        <span className="text-sm text-primary dark:text-white">{formatDate(detalhes.prazoPostagem)}</span>
                      </div>
                    )}
                    {detalhes.modalidadePagamento !== undefined && (
                      <div className="flex items-center justify-between py-2 border-b border-primary/5 dark:border-secondary/5">
                        <span className="text-sm text-primary/60 dark:text-secondary/60">Modalidade Pagamento</span>
                        <span className="text-sm text-primary dark:text-white">
                          {detalhes.modalidadePagamento === 0 ? "Pré-Pago" : `Código ${detalhes.modalidadePagamento}`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Itens da Declaração de Conteúdo */}
              {detalhes.itensDeclaracao && detalhes.itensDeclaracao.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white">
                    Itens Declarados
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-primary/10 dark:border-secondary/10">
                          <th className="text-left py-2 px-3 text-primary/60 dark:text-secondary/60">Conteúdo</th>
                          <th className="text-center py-2 px-3 text-primary/60 dark:text-secondary/60">Quantidade</th>
                          <th className="text-right py-2 px-3 text-primary/60 dark:text-secondary/60">Valor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detalhes.itensDeclaracao.map((item, index) => (
                          <tr key={index} className="border-b border-primary/5 dark:border-secondary/5">
                            <td className="py-2 px-3 text-primary dark:text-white">{item.conteudo || "-"}</td>
                            <td className="text-center py-2 px-3 text-primary dark:text-white">{item.quantidade || "-"}</td>
                            <td className="text-right py-2 px-3 text-primary dark:text-white">
                              {item.valor ? `R$ ${item.valor}` : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Remetente e Destinatário */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {detalhes.remetente && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Remetente
                    </h3>
                    <div className="p-4 rounded-lg bg-gray-50 dark:bg-primary/50 space-y-2">
                      <p className="font-medium text-primary dark:text-white">{detalhes.remetente.nome || "-"}</p>
                      {detalhes.remetente.cpfCnpj && (
                        <p className="text-sm text-primary/60 dark:text-secondary/60">
                          {detalhes.remetente.cpfCnpj}
                        </p>
                      )}
                      {detalhes.remetente.endereco && (
                        <div className="pt-2 border-t border-primary/10 dark:border-secondary/10">
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 mt-0.5 text-primary/40 dark:text-secondary/40" />
                            <div className="text-sm text-primary/70 dark:text-secondary/70">
                              <p>{detalhes.remetente.endereco.logradouro}, {detalhes.remetente.endereco.numero}</p>
                              {detalhes.remetente.endereco.complemento && (
                                <p>{detalhes.remetente.endereco.complemento}</p>
                              )}
                              <p>{detalhes.remetente.endereco.bairro}</p>
                              <p>{detalhes.remetente.endereco.cidade}/{detalhes.remetente.endereco.uf}</p>
                              <p className="font-mono">{detalhes.remetente.endereco.cep}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {detalhes.destinatario && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-primary dark:text-white flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Destinatário
                    </h3>
                    <div className="p-4 rounded-lg bg-gray-50 dark:bg-primary/50 space-y-2">
                      <p className="font-medium text-primary dark:text-white">{detalhes.destinatario.nome || "-"}</p>
                      {detalhes.destinatario.cpfCnpj && (
                        <p className="text-sm text-primary/60 dark:text-secondary/60">
                          {detalhes.destinatario.cpfCnpj}
                        </p>
                      )}
                      {detalhes.destinatario.endereco && (
                        <div className="pt-2 border-t border-primary/10 dark:border-secondary/10">
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 mt-0.5 text-primary/40 dark:text-secondary/40" />
                            <div className="text-sm text-primary/70 dark:text-secondary/70">
                              <p>{detalhes.destinatario.endereco.logradouro}, {detalhes.destinatario.endereco.numero}</p>
                              {detalhes.destinatario.endereco.complemento && (
                                <p>{detalhes.destinatario.endereco.complemento}</p>
                              )}
                              <p>{detalhes.destinatario.endereco.bairro}</p>
                              <p>{detalhes.destinatario.endereco.cidade}/{detalhes.destinatario.endereco.uf}</p>
                              <p className="font-mono">{detalhes.destinatario.endereco.cep}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Serviços Adicionais */}
              {detalhes.servicosAdicionais && detalhes.servicosAdicionais.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-primary dark:text-white">
                    Serviços Adicionais
                  </h3>
                  <div className="space-y-2">
                    {detalhes.servicosAdicionais.map((servico, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-accent/10"
                      >
                        <div>
                          <span className="text-sm font-medium text-accent">
                            {servico.nome || servico.codigo}
                          </span>
                          {servico.codigo && servico.nome && (
                            <span className="ml-2 text-xs text-primary/60 dark:text-secondary/60 font-mono">
                              ({servico.codigo})
                            </span>
                          )}
                        </div>
                        <div className="text-right text-sm">
                          {servico.valor && (
                            <div className="text-primary dark:text-white font-medium">
                              {formatCurrency(servico.valor)}
                            </div>
                          )}
                          {servico.valorDeclarado && (
                            <div className="text-xs text-primary/60 dark:text-secondary/60">
                              Val. Declarado: {formatCurrency(servico.valorDeclarado)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Observação */}
              {detalhes.observacao && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-primary dark:text-white">Observação</h3>
                  <p className="text-sm text-primary/70 dark:text-secondary/70 p-4 rounded-lg bg-gray-50 dark:bg-primary/50">
                    {detalhes.observacao}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-primary/60 dark:text-secondary/60">
              <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum detalhe encontrado</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 p-6 border-t border-primary/10 dark:border-secondary/10 bg-white dark:bg-primary">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
