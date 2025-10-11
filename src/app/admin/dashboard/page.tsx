import StatCard from "./components/statCard"; // Importe o novo componente

// --- DADOS DE EXEMPLO (Isso viria da sua API) ---
const summaryData = {
  totalSales: 12500.0,
  pendingOrders: 15,
  activeClients: 230,
};

const recentOrders = [
  {
    id: "#12345",
    customer: "Sofia Almeida",
    date: "15/10/2025",
    status: "Entregue",
    total: 250.0,
  },
  {
    id: "#12346",
    customer: "Lucas Pereira",
    date: "16/10/2025",
    status: "Em Trânsito",
    total: 180.0,
  },
  {
    id: "#12347",
    customer: "Isabela Costa",
    date: "17/10/2025",
    status: "Processando",
    total: 320.0,
  },
  {
    id: "#12348",
    customer: "Mateus Oliveira",
    date: "18/10/2025",
    status: "Entregue",
    total: 450.0,
  },
  {
    id: "#12349",
    customer: "Giovana Santos",
    date: "19/10/2025",
    status: "Cancelado",
    total: 200.0,
  },
];
// --- FIM DOS DADOS DE EXEMPLO ---

// Função para formatar valores como moeda brasileira
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

const DashboardPage = () => {
  return (
    <>
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Visão Geral</h2>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card Vendas Totais */}
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h3 className="text-base font-medium">Vendas Totais</h3>
          <p className="mt-2 text-3xl font-bold">
            {formatCurrency(summaryData.totalSales)}
          </p>
        </div>

        {/* Card Pedidos Pendentes */}
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h3 className="text-base font-medium">Pedidos Pendentes</h3>
          <p className="mt-2 text-3xl font-bold">{summaryData.pendingOrders}</p>
        </div>

        {/* Card Clientes Ativos */}
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h3 className="text-base font-medium">Clientes Ativos</h3>
          <p className="mt-2 text-3xl font-bold">{summaryData.activeClients}</p>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="text-2xl font-bold">Vendas Recentes</h3>
        <div className="mt-4 overflow-x-auto rounded-xl border border-primary/10">
          <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
            <thead className="bg-white">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                >
                  Pedido ID
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                >
                  Cliente
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                >
                  Data
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white">
              {recentOrders.map((order) => (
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
                    <span className="inline-flex items-center rounded-full bg-accent/20 px-3 py-1 text-xs font-medium">
                      {order.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {formatCurrency(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default DashboardPage;