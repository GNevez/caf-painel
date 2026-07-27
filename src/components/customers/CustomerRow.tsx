"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useCustomerOrders, type Order } from "@/hooks/useCustomerOrders";
import { getBaseURL } from "@/lib/api";

interface Customer {
  id: number;
  nome: string;
  email: string;
  cpf: string | null;
  telefone: string | null;
  dataCriacao: string;
  dataAtualizacao: string | null;
  totalPedidos: number;
}

interface CustomerRowProps {
  customer: Customer;
  onToggleAtivo?: (id: number) => Promise<void>;
  // indica quando a linha representa um cliente banido (para mostrar o ícone de desbanir)
  isBanned?: boolean;
}

const statusMap: { [key: number]: { label: string; color: string } } = {
  0: {
    label: "Pendente",
    color:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  },
  1: {
    label: "Processando",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  },
  2: {
    label: "Enviado",
    color:
      "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  },
  3: {
    label: "Entregue",
    color:
      "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  },
  4: {
    label: "Cancelado",
    color: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  },
};

export function CustomerRow({
  customer,
  onToggleAtivo,
  isBanned = false,
}: CustomerRowProps) {
  const [isToggling, setIsToggling] = useState(false);
  const handleToggle = async () => {
    if (!onToggleAtivo) return;
    try {
      setIsToggling(true);
      await onToggleAtivo(customer.id);
    } finally {
      setIsToggling(false);
    }
  };
  const [isExpanded, setIsExpanded] = useState(false);
  const { orders, isLoading, fetchOrdersByCustomer } = useCustomerOrders();

  const handleToggleExpand = async () => {
    if (!isExpanded && orders.length === 0) {
      await fetchOrdersByCustomer(customer.id);
    }
    setIsExpanded(!isExpanded);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const formatCPF = (cpf: string | null) => {
    if (!cpf) return "Não informado";
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatPhone = (phone: string | null) => {
    if (!phone) return "Não informado";
    if (phone.length === 11) {
      return phone.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    }
    return phone.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  };

  const calculateOrderTotal = (order: Order) => {
    return (
      order.totalPedido -
      order.descontoPorUnidade -
      order.descontoCupom +
      (order.precoFrete || 0)
    );
  };

  return (
    <>
      {/* Linha principal do cliente */}
      <tr className="hover:bg-gray-50 dark:hover:bg-primary/50">
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleExpand}
              className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-primary/20 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-primary/70" />
              ) : (
                <ChevronRight className="h-4 w-4 text-primary/70" />
              )}
            </button>
            <div className="h-10 w-10 rounded-full bg-primary/10 dark:bg-secondary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary/50 dark:text-secondary/50">
                person
              </span>
            </div>
            <div>
              <div className="font-medium text-primary dark:text-secondary">
                {customer.nome}
              </div>
              <div className="text-xs text-primary/60 dark:text-secondary/60">
                {customer.email}
              </div>
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          {formatCPF(customer.cpf)}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          {formatPhone(customer.telefone)}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          {formatDate(customer.dataCriacao)}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
            {customer.totalPedidos}{" "}
            {customer.totalPedidos === 1 ? "pedido" : "pedidos"}
          </span>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          <button
            onClick={handleToggle}
            disabled={isToggling}
            title={
              isToggling
                ? "Processando..."
                : isBanned
                ? "Desbanir usuário"
                : "Banir usuário"
            }
            className={`p-2 rounded-full inline-flex items-center justify-center ${
              isToggling
                ? "opacity-60 cursor-wait"
                : isBanned
                ? "hover:bg-green-50 dark:hover:bg-green-900/20"
                : "hover:bg-red-50 dark:hover:bg-red-900/20"
            }`}
          >
            {isToggling ? (
              <div className="h-4 w-4 border-b-2 border-primary animate-spin" />
            ) : isBanned ? (
              <span
                className="material-symbols-outlined text-green-600"
                aria-hidden="true"
              >
                lock_open
              </span>
            ) : (
              <span
                className="material-symbols-outlined text-red-600"
                aria-hidden="true"
              >
                block
              </span>
            )}
          </button>
        </td>
      </tr>

      {/* Linha expandida com pedidos */}
      {isExpanded && (
        <tr className="bg-gray-50 dark:bg-primary/20">
          <td colSpan={5} className="px-6 py-4">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-primary dark:text-white mb-3">
                Pedidos do Cliente
              </h4>

              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                    <span>Carregando pedidos...</span>
                  </div>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-8 text-primary/60 dark:text-white/60">
                  <span className="material-symbols-outlined text-4xl mb-2 block">
                    shopping_bag
                  </span>
                  <p>Nenhum pedido encontrado</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-medium text-sm text-primary dark:text-white">
                            Pedido #{order.id}
                          </div>
                          <div className="text-xs text-primary/60 dark:text-white/60">
                            {formatDate(order.dataPedido)}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            statusMap[order.status]?.color ||
                            "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {statusMap[order.status]?.label || "Desconhecido"}
                        </span>
                      </div>

                      {/* Itens do pedido */}
                      <div className="space-y-2 mb-3">
                        {order.itens.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 text-xs"
                          >
                            <img
                              src={`${getBaseURL()}${item.produtoImagem}`}
                              alt={item.produtoNome}
                              className="w-10 h-10 rounded object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                            <div className="flex-1">
                              <div className="font-medium text-primary dark:text-white">
                                {item.produtoNome}
                              </div>
                              <div className="text-primary/60 dark:text-white/60">
                                {item.corNome} • Qtd: {item.quantidade}
                              </div>
                            </div>
                            <div className="font-medium text-primary dark:text-white">
                              {formatCurrency(item.precoTotalItem)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Total e informações */}
                      <div className="border-t border-primary/10 dark:border-white/10 pt-3 space-y-1">
                        <div className="flex justify-between text-xs text-primary/60 dark:text-white/60">
                          <span>Subtotal:</span>
                          <span>{formatCurrency(order.totalPedido)}</span>
                        </div>
                        {order.descontoPorUnidade > 0 && (
                          <div className="flex justify-between text-xs text-green-600 dark:text-green-400">
                            <span>Desconto por quantidade:</span>
                            <span>
                              - {formatCurrency(order.descontoPorUnidade)}
                            </span>
                          </div>
                        )}
                        {order.descontoCupom > 0 && (
                          <div className="flex justify-between text-xs text-green-600 dark:text-green-400">
                            <span>Desconto cupom:</span>
                            <span>- {formatCurrency(order.descontoCupom)}</span>
                          </div>
                        )}
                        {order.precoFrete !== null && (
                          <div className="flex justify-between text-xs text-primary/60 dark:text-white/60">
                            <span>Frete:</span>
                            <span>{formatCurrency(order.precoFrete)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm font-medium text-primary dark:text-white pt-2 border-t border-primary/10 dark:border-white/10">
                          <span>Total:</span>
                          <span>
                            {formatCurrency(calculateOrderTotal(order))}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs text-primary/60 dark:text-white/60">
                          <span>Pagamento:</span>
                          <span className="capitalize">
                            {order.metodoPagamento.replace("_", " ")}
                          </span>
                        </div>
                        {order.codigoRastreamento && (
                          <div className="flex justify-between text-xs text-primary/60 dark:text-white/60">
                            <span>Rastreamento:</span>
                            <span className="font-mono">
                              {order.codigoRastreamento}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
