// --- DADOS DE EXEMPLO (Isso viria da sua API) ---
const orders = [
  {
    id: "#12345",
    customer: "João Silva",
    date: "11/10/2025",
    status: "Em andamento",
    total: 350.0,
  },
  {
    id: "#12346",
    customer: "Maria Oliveira",
    date: "10/10/2025",
    status: "Finalizado",
    total: 280.0,
  },
  {
    id: "#12347",
    customer: "Carlos Pereira",
    date: "09/10/2025",
    status: "Para entrega",
    total: 420.0,
  },
  {
    id: "#12348",
    customer: "Ana Costa",
    date: "08/10/2025",
    status: "Finalizado",
    total: 310.0,
  },
  {
    id: "#12349",
    customer: "Pedro Martins",
    date: "07/10/2025",
    status: "Cancelado",
    total: 295.0,
  },
];
// --- FIM DOS DADOS DE EXEMPLO ---

// Objeto para mapear cada status a um estilo de cor específico
const statusStyles: { [key: string]: string } = {
  "Em andamento":
    "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  Finalizado:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Para entrega":
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  Cancelado: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

// Função para formatar valores como moeda brasileira
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

const OrdersPage = () => {
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Pedidos</h2>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[250px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar por ID ou cliente..."
            type="text"
          />
        </div>
        <div className="flex gap-4 flex-wrap">
          <select className="rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent">
            <option>Filtrar por status</option>
            <option>Em andamento</option>
            <option>Finalizado</option>
            <option>Para entrega</option>
            <option>Cancelado</option>
          </select>
          <input
            className="rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            type="date"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          <thead className="bg-white dark:bg-primary/80">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                ID Pedido
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Cliente
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Data
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Status
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Valor Total
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                  {order.id}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {order.customer}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {order.date}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[order.status] || ""
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {formatCurrency(order.total)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm space-x-1">
                  <button
                    className="p-2 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent"
                    title="Visualizar Detalhes"
                  >
                    <span className="material-symbols-outlined">
                      visibility
                    </span>
                  </button>

                  {order.status === "Em andamento" && (
                    <>
                      <button
                        className="p-2 text-green-500 hover:text-green-700"
                        title="Aprovar Pedido"
                      >
                        <span className="material-symbols-outlined">
                          check_circle
                        </span>
                      </button>
                      <button
                        className="p-2 text-red-500 hover:text-red-700"
                        title="Cancelar Pedido"
                      >
                        <span className="material-symbols-outlined">
                          cancel
                        </span>
                      </button>
                    </>
                  )}

                  {order.status === "Para entrega" && (
                    <button
                      className="p-2 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent"
                      title="Marcar como Entregue"
                    >
                      <span className="material-symbols-outlined">
                        local_shipping
                      </span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default OrdersPage;
