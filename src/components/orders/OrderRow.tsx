"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Order, OrderStatus } from "@/hooks/useOrders";
import { OrderActionsMenu } from "./OrderActionsMenu";
import { getBaseURL } from "@/lib/api";

interface OrderRowProps {
  order: Order;
  onUpdateStatus: (order: Order) => void;
  onCancelOrder: (order: Order) => void;
}

const statusLabels = {
  0: "Aguardando Confirmação",
  1: "Em Separação",
  2: "A caminho",
  3: "Finalizado",
  4: "Cancelado",
};

const statusColors = {
  0: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  1: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  2: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  3: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  4: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

export function OrderRow({
  order,
  onUpdateStatus,
  onCancelOrder,
}: OrderRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatCurrency = (value: number | null | undefined) => {
    const safe = typeof value === "number" && isFinite(value) ? value : 0;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(safe);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateOrderTotal = () => {
    const total =
      (order.totalPedido ?? 0) -
      ((order.descontoPorUnidade as number) ?? 0) -
      ((order.descontoCupom as number) ?? 0) +
      (order.precoFrete ?? 0);
    return isFinite(total) ? total : 0;
  };

  const formatPaymentMethod = (method: string) => {
    const methods: { [key: string]: string } = {
      cartao_de_credito: "Cartão de Crédito",
      cartao_de_debito: "Cartão de Débito",
      pix: "PIX",
      boleto: "Boleto",
    };
    return methods[method.toLowerCase()] || method;
  };

  return (
    <>
      {/* Linha principal do pedido */}
      <tr className="hover:bg-gray-50 dark:hover:bg-primary/50">
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-primary/20 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-primary/70" />
              ) : (
                <ChevronRight className="h-4 w-4 text-primary/70" />
              )}
            </button>
            <div>
              <div className="font-medium text-primary dark:text-white">
                #{order.id}
              </div>
              {order.codigoRastreamento && (
                <div className="text-xs text-primary/60 dark:text-white/60 font-mono">
                  {order.codigoRastreamento}
                </div>
              )}
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <div className="font-medium text-primary dark:text-white">
            {order.clienteNome}
          </div>
          <div className="text-xs text-primary/60 dark:text-white/60">
            {order.clienteEmail}
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-white">
          {formatDate(order.dataPedido)}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              statusColors[order.status as keyof typeof statusColors]
            }`}
          >
            {statusLabels[order.status as keyof typeof statusLabels]}
          </span>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-primary dark:text-white">
          {formatCurrency(calculateOrderTotal())}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <OrderActionsMenu
            order={order}
            onUpdateStatus={onUpdateStatus}
            onCancelOrder={onCancelOrder}
          />
        </td>
      </tr>

      {/* Linha expandida com detalhes completos */}
      {isExpanded && (
        <tr className="bg-gray-50 dark:bg-primary/20">
          <td colSpan={6} className="px-6 py-4">
            <div className="space-y-6">
              {/* Informações do Cliente */}
              <div>
                <h4 className="text-sm font-semibold text-primary dark:text-white mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">
                    person
                  </span>
                  Informações do Cliente
                </h4>
                <div className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-primary/60 dark:text-white/60">
                        Nome:
                      </span>
                      <span className="ml-2 text-primary dark:text-white font-medium">
                        {order.clienteNome}
                      </span>
                    </div>
                    <div>
                      <span className="text-primary/60 dark:text-white/60">
                        E-mail:
                      </span>
                      <span className="ml-2 text-primary dark:text-white font-medium">
                        {order.clienteEmail}
                      </span>
                    </div>
                    {order.clienteTelefone && (
                      <div>
                        <span className="text-primary/60 dark:text-white/60">
                          Telefone:
                        </span>
                        <span className="ml-2 text-primary dark:text-white font-medium">
                          {order.clienteTelefone}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Endereço de Entrega */}
              <div>
                <h4 className="text-sm font-semibold text-primary dark:text-white mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">
                    location_on
                  </span>
                  Endereço de Entrega
                </h4>
                <div className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10">
                  <div className="text-sm text-primary dark:text-white space-y-1">
                    <p>
                      {order.enderecoEntrega.logradouro},{" "}
                      {order.enderecoEntrega.numero}
                      {order.enderecoEntrega.complemento &&
                        ` - ${order.enderecoEntrega.complemento}`}
                    </p>
                    <p>
                      {order.enderecoEntrega.bairro} -{" "}
                      {order.enderecoEntrega.cidade}/
                      {order.enderecoEntrega.estado}
                    </p>
                    <p className="text-primary/60 dark:text-white/60">
                      CEP: {order.enderecoEntrega.cep}
                    </p>
                  </div>
                </div>
              </div>

              {/* Itens do Pedido */}
              <div>
                <h4 className="text-sm font-semibold text-primary dark:text-white mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">
                    shopping_bag
                  </span>
                  Itens do Pedido ({order.itens?.length ?? 0})
                </h4>
                <div className="bg-white dark:bg-primary rounded-lg border border-primary/10 dark:border-white/10 overflow-hidden">
                  <div className="divide-y divide-primary/10 dark:divide-white/10">
                    {(order.itens || []).map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex items-center gap-4"
                      >
                        <img
                          src={`${getBaseURL()}${item.produtoImagem}`}
                          alt={item.produtoNome}
                          className="w-16 h-16 rounded object-cover flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-primary dark:text-white">
                            {item.produtoNome}
                          </div>
                          <div className="text-sm text-primary/60 dark:text-white/60 flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <span>Cor: {item.corNome}</span>
                              {item.corHex1 && (
                                <div
                                  className="w-4 h-4 rounded-full border border-gray-300"
                                  style={{
                                    background: item.corHex2
                                      ? `linear-gradient(90deg, #${item.corHex1} 50%, #${item.corHex2} 50%)`
                                      : `#${item.corHex1}`,
                                  }}
                                />
                              )}
                            </span>
                            <span>Quantidade: {item.quantidade}</span>
                            <span>
                              Unitário: {formatCurrency(item.produtoPreco)}
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-semibold text-primary dark:text-white">
                            {formatCurrency(item.precoTotalItem)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Resumo Financeiro */}
              <div>
                <h4 className="text-sm font-semibold text-primary dark:text-white mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">
                    receipt
                  </span>
                  Resumo Financeiro
                </h4>
                <div className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-primary/60 dark:text-white/60">
                        Subtotal:
                      </span>
                      <span className="text-primary dark:text-white font-medium">
                        {formatCurrency(order.totalPedido)}
                      </span>
                    </div>
                    {order.descontoPorUnidade > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Desconto por Quantidade:</span>
                        <span>
                          - {formatCurrency(order.descontoPorUnidade)}
                        </span>
                      </div>
                    )}
                    {order.descontoCupom > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Desconto Cupom:</span>
                        <span>- {formatCurrency(order.descontoCupom)}</span>
                      </div>
                    )}
                    {order.precoFrete !== null &&
                      order.precoFrete !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-primary/60 dark:text-white/60">
                            Frete:
                          </span>
                          <span className="text-primary dark:text-white font-medium">
                            {order.precoFrete === 0
                              ? "Grátis"
                              : formatCurrency(order.precoFrete)}
                          </span>
                        </div>
                      )}
                    <div className="border-t border-primary/10 dark:border-white/10 pt-2 mt-2">
                      <div className="flex justify-between text-base">
                        <span className="font-semibold text-primary dark:text-white">
                          Total:
                        </span>
                        <span className="font-bold text-primary dark:text-white">
                          {formatCurrency(calculateOrderTotal())}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informações Adicionais */}
              <div>
                <h4 className="text-sm font-semibold text-primary dark:text-white mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">
                    info
                  </span>
                  Informações Adicionais
                </h4>
                <div className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-primary/60 dark:text-white/60 block mb-1">
                        Método de Pagamento:
                      </span>
                      <span className="text-primary dark:text-white font-medium">
                        {formatPaymentMethod(order.metodoPagamento)}
                      </span>
                    </div>
                    <div>
                      <span className="text-primary/60 dark:text-white/60 block mb-1">
                        Data do Pedido:
                      </span>
                      <span className="text-primary dark:text-white font-medium">
                        {formatDate(order.dataPedido)}
                      </span>
                    </div>
                    {order.dataAtualizacao && (
                      <div>
                        <span className="text-primary/60 dark:text-white/60 block mb-1">
                          Última Atualização:
                        </span>
                        <span className="text-primary dark:text-white font-medium">
                          {formatDate(order.dataAtualizacao)}
                        </span>
                      </div>
                    )}
                    {order.codigoRastreamento && (
                      <div>
                        <span className="text-primary/60 dark:text-white/60 block mb-1">
                          Código de Rastreamento:
                        </span>
                        <span className="text-primary dark:text-white font-medium font-mono">
                          {order.codigoRastreamento}
                        </span>
                      </div>
                    )}
                    {order.observacoes && (
                      <div className="md:col-span-2">
                        <span className="text-primary/60 dark:text-white/60 block mb-1">
                          Observações:
                        </span>
                        <span className="text-primary dark:text-white">
                          {order.observacoes}
                        </span>
                      </div>
                    )}
                    {order.status === OrderStatus.Cancelado &&
                      order.motivoCancelamento && (
                        <div className="md:col-span-2">
                          <span className="text-red-600 dark:text-red-400 block mb-1 font-semibold">
                            Motivo do Cancelamento:
                          </span>
                          <span className="text-primary dark:text-white bg-red-50 dark:bg-red-900/20 p-2 rounded block">
                            {order.motivoCancelamento}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
