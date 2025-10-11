// --- DADOS DE EXEMPLO (Isso viria da sua API) ---
const users = [
  {
    id: "user-1",
    name: "João Silva",
    email: "joao.silva@example.com",
    registrationDate: "10/05/2025",
    orderCount: 5,
  },
  {
    id: "user-2",
    name: "Maria Oliveira",
    email: "maria.oliveira@example.com",
    registrationDate: "22/06/2025",
    orderCount: 3,
  },
  {
    id: "user-3",
    name: "Carlos Pereira",
    email: "carlos.pereira@example.com",
    registrationDate: "01/07/2025",
    orderCount: 8,
  },
  {
    id: "user-4",
    name: "Ana Costa",
    email: "ana.costa@example.com",
    registrationDate: "15/07/2025",
    orderCount: 1,
  },
  {
    id: "user-5",
    name: "Pedro Martins",
    email: "pedro.martins@example.com",
    registrationDate: "30/04/2025",
    orderCount: 0,
  },
];
// --- FIM DOS DADOS DE EXEMPLO ---

const UsersPage = () => {
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gerenciamento de Usuários</h2>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[250px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar por nome ou e-mail..."
            type="text"
          />
        </div>
        <div className="flex gap-4 flex-wrap">
          <select className="rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent">
            <option>Filtrar por pedidos</option>
            <option>0 pedidos</option>
            <option>1-5 pedidos</option>
            <option>Mais de 5 pedidos</option>
          </select>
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
                Nome
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                E-mail
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Data de Registro
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                scope="col"
              >
                Pedidos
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
            {users.map((user) => (
              <tr key={user.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                  {user.name}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {user.email}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {user.registrationDate}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-center">
                  {user.orderCount}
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
                  <button
                    className="p-2 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent"
                    title="Editar Usuário"
                  >
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                  <button
                    className="p-2 text-red-500 hover:text-red-700"
                    title="Excluir Usuário"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default UsersPage;
