"use client";

import { useState } from "react";
import { InactiveUserRow } from "@/components/employees/InactiveUserRow";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useUsers } from "@/hooks/useUsers";
import { useInactiveUsers } from "@/hooks/useInactiveUsers";
import { useUserOperations } from "@/hooks/useUserOperations";

const UsersPage = () => {
  const [activeTab, setActiveTab] = useState<"active" | "inactive">("active");
  const [searchTerm, setSearchTerm] = useState("");
  const [showBanConfirm, setShowBanConfirm] = useState(false);
  const [userToBan, setUserToBan] = useState<any>(null);

  const { users, isLoading, error, refetch } = useUsers();
  const {
    inactiveUsers,
    isLoading: isLoadingInactive,
    error: errorInactive,
    refetch: refetchInactive,
    unbanUser,
  } = useInactiveUsers();
  const { banUser } = useUserOperations();

  // Filtrar usuários por nome ou email
  const filteredUsers = users.filter(
    (user) =>
      user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInactiveUsers = inactiveUsers.filter(
    (user) =>
      user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBanUser = (user: any) => {
    setUserToBan(user);
    setShowBanConfirm(true);
  };

  const confirmBanUser = async () => {
    if (userToBan) {
      const result = await banUser(userToBan.id);
      if (result.success) {
        refetch();
        refetchInactive();
      }
    }
    setShowBanConfirm(false);
    setUserToBan(null);
  };

  const handleUnbanUser = async (id: number) => {
    const result = await unbanUser(id);
    if (result.success) {
      refetch();
      refetchInactive();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case "administrador":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "usuario":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gerenciamento de Usuários</h2>
      </header>

      {/* Abas */}
      <div className="mb-6">
        <div className="border-b border-primary/10 dark:border-secondary/10">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("active")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "active"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              Usuários Ativos ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("inactive")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "inactive"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              Usuários Banidos ({inactiveUsers.length})
            </button>
          </nav>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[250px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar por nome ou e-mail..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Estados de Loading e Erro */}
      {((activeTab === "active" && isLoading) ||
        (activeTab === "inactive" && isLoadingInactive)) && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-primary/60 dark:text-secondary/60">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
            <span>Carregando usuários...</span>
          </div>
        </div>
      )}

      {((activeTab === "active" && error) ||
        (activeTab === "inactive" && errorInactive)) && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">
            {activeTab === "active" ? error : errorInactive}
          </p>
        </div>
      )}

      {!(
        (activeTab === "active" && isLoading) ||
        (activeTab === "inactive" && isLoadingInactive)
      ) &&
        !(
          (activeTab === "active" && error) ||
          (activeTab === "inactive" && errorInactive)
        ) && (
          <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
            <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
              <thead className="bg-white dark:bg-primary/80">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Usuário
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Data de Registro
                  </th>
                  {activeTab === "active" && (
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Role
                    </th>
                  )}
                  {activeTab === "inactive" && (
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Status
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
                {activeTab === "active" && (
                  <>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                        >
                          {searchTerm
                            ? "Nenhum usuário encontrado para o termo pesquisado"
                            : "Nenhum usuário encontrado"}
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 dark:bg-secondary/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary/50 dark:text-secondary/50">
                                  person
                                </span>
                              </div>
                              <div>
                                <div className="font-medium text-primary dark:text-secondary">
                                  {user.nome}
                                </div>
                                <div className="text-xs text-primary/60 dark:text-secondary/60">
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                            {formatDate(user.dataCriacao)}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(
                                user.role.nome
                              )}`}
                            >
                              {user.role.nome}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm">
                            <button
                              onClick={() => handleBanUser(user)}
                              className="p-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              title="Banir usuário"
                            >
                              <span className="material-symbols-outlined">
                                block
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </>
                )}

                {activeTab === "inactive" && (
                  <>
                    {filteredInactiveUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                        >
                          {searchTerm
                            ? "Nenhum usuário banido encontrado para o termo pesquisado"
                            : "Nenhum usuário banido encontrado"}
                        </td>
                      </tr>
                    ) : (
                      filteredInactiveUsers.map((user) => (
                        <InactiveUserRow
                          key={user.id}
                          user={user}
                          onUnban={handleUnbanUser}
                        />
                      ))
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        )}

      {/* Modal de confirmação de banimento */}
      <ConfirmDialog
        isOpen={showBanConfirm}
        onClose={() => setShowBanConfirm(false)}
        onConfirm={confirmBanUser}
        title="Banir Usuário"
        message={`Tem certeza que deseja banir o usuário "${userToBan?.nome}"?`}
        confirmText="Banir"
        cancelText="Cancelar"
        variant="danger"
      />
    </>
  );
};

export default UsersPage;
