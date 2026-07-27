"use client";
import { useState } from "react";
import { CategoriaModal } from "@/components/categories/CategoriaModal";
import { EditCategoriaModal } from "@/components/categories/EditCategoriaModal";
import { InactiveCategoriaRow } from "@/components/categories/InactiveCategoriaRow";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCategories } from "@/hooks/useCategories";
import { useInactiveCategories } from "@/hooks/useInactiveCategories";
import { useCategoriaOperations } from "@/hooks/useCategoriaOperations";
import { getBaseURL } from "@/lib/api";

const CategoriesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [categoriaToDelete, setCategoriaToDelete] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "inactive">("active");

  const { categories, isLoading, error, refetch } = useCategories();
  const {
    inactiveCategories,
    isLoading: isLoadingInactive,
    error: errorInactive,
    refetch: refetchInactive,
    reactivateCategory,
  } = useInactiveCategories();
  const { deleteCategoria } = useCategoriaOperations();

  // Filtrar categorias por nome
  const filteredCategories = categories.filter((category) =>
    category.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInactiveCategories = inactiveCategories.filter((category) =>
    category.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSuccess = () => {
    // Atualizar a lista de categorias após criar uma nova
    refetch();
  };

  const handleEditCategoria = (categoria: any) => {
    setEditingCategoria(categoria);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingCategoria(null);
  };

  const handleEditSuccess = () => {
    refetch();
  };

  const handleDeleteCategoria = (categoria: any) => {
    setCategoriaToDelete(categoria);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteCategoria = async () => {
    if (categoriaToDelete) {
      const result = await deleteCategoria(categoriaToDelete.id);
      if (result.success) {
        refetch();
        refetchInactive();
      }
      // Se não foi sucesso, o toast de erro já foi mostrado no hook
    }
    setShowDeleteConfirm(false);
    setCategoriaToDelete(null);
  };

  const handleReactivateCategoria = async (id: number) => {
    const result = await reactivateCategory(id);
    if (result.success) {
      refetch();
      refetchInactive();
    }
  };

  const cancelDeleteCategoria = () => {
    setShowDeleteConfirm(false);
    setCategoriaToDelete(null);
  };
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gestão de Categorias</h2>
        {/* Botão de ação principal usando a cor de destaque 'accent' */}
        <button
          onClick={handleOpenModal}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-accent px-4 py-2 font-medium text-primary hover:bg-accent/90"
        >
          <span className="material-symbols-outlined">add</span>
          Adicionar Nova Categoria
        </button>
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
              Categorias Ativas ({categories.length})
            </button>
            <button
              onClick={() => setActiveTab("inactive")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "inactive"
                  ? "border-accent text-accent"
                  : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
              }`}
            >
              Categorias Inativas ({inactiveCategories.length})
            </button>
          </nav>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar categoria"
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
            <span>Carregando categorias...</span>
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
              {/* Fundo do cabeçalho definido como branco, conforme solicitado */}
              <thead className="bg-white dark:bg-primary/80">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                  >
                    Categoria
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                  >
                    Slug
                  </th>
                  {activeTab === "active" && (
                    <>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                      >
                        Qtd Produtos
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                      >
                        Total Estoque
                      </th>
                    </>
                  )}
                  {activeTab === "inactive" && (
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    >
                      Status
                    </th>
                  )}
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                  >
                    Ações
                  </th>
                </tr>
              </thead>
              {/* Fundo do corpo da tabela definido como branco, conforme solicitado */}
              <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
                {activeTab === "active" && (
                  <>
                    {filteredCategories.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                        >
                          {searchTerm
                            ? "Nenhuma categoria encontrada para o termo pesquisado"
                            : "Nenhuma categoria encontrada"}
                        </td>
                      </tr>
                    ) : (
                      filteredCategories.map((category) => (
                        <tr key={category.id}>
                          <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                            <div className="flex items-center gap-3">
                              {category.banner ? (
                                <img
                                  alt={category.nome}
                                  className="h-10 w-10 rounded-lg object-cover"
                                  src={`${getBaseURL()}${category.banner}`}
                                  onError={(e) => {
                                    // Fallback para ícone se a imagem não carregar
                                    e.currentTarget.style.display = "none";
                                    e.currentTarget.nextElementSibling?.classList.remove(
                                      "hidden"
                                    );
                                  }}
                                />
                              ) : null}
                              <div
                                className={`h-10 w-10 rounded-lg bg-primary/10 dark:bg-secondary/10 flex items-center justify-center ${
                                  category.banner ? "hidden" : ""
                                }`}
                              >
                                <span className="material-symbols-outlined text-primary/50 dark:text-secondary/50">
                                  category
                                </span>
                              </div>
                              <div>
                                <div className="font-medium">
                                  {category.nome}
                                </div>
                                {category.titulo && (
                                  <div className="text-xs text-primary/60 dark:text-secondary/60">
                                    {category.titulo}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                            {category.slug}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                            {category.qtdProdutos || 0} produtos
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
                            {category.totalEstoque || 0} unidades
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm">
                            <button
                              onClick={() => handleEditCategoria(category)}
                              className="mr-2 p-1 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent"
                              title="Editar categoria"
                            >
                              <span className="material-symbols-outlined">
                                edit
                              </span>
                            </button>
                            <button
                              onClick={() => handleDeleteCategoria(category)}
                              className="p-1 text-primary/70 hover:text-red-500 dark:text-secondary/70 dark:hover:text-red-500"
                              title="Excluir categoria"
                            >
                              <span className="material-symbols-outlined">
                                delete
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
                    {filteredInactiveCategories.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-primary/60 dark:text-secondary/60"
                        >
                          {searchTerm
                            ? "Nenhuma categoria inativa encontrada para o termo pesquisado"
                            : "Nenhuma categoria inativa encontrada"}
                        </td>
                      </tr>
                    ) : (
                      filteredInactiveCategories.map((category) => (
                        <InactiveCategoriaRow
                          key={category.id}
                          categoria={category}
                          onReactivate={handleReactivateCategoria}
                        />
                      ))
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        )}

      {/* Modal de Criação de Categoria */}
      <CategoriaModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
      />

      {/* Modal de Edição de Categoria */}
      <EditCategoriaModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onSuccess={handleEditSuccess}
        categoria={editingCategoria}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={cancelDeleteCategoria}
        onConfirm={confirmDeleteCategoria}
        title="Excluir Categoria"
        message={`Tem certeza que deseja excluir a categoria "${categoriaToDelete?.nome}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </>
  );
};

export default CategoriesPage;
