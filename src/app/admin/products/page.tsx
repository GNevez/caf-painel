"use client";

import { useState } from "react";
import { ProductModal } from "@/components/products/ProductModal";
import { ProductRow } from "@/components/products/ProductRow";
import { InactiveProductRow } from "@/components/products/InactiveProductRow";
import { useProductsList } from "@/hooks/useProductsList";
import { useInactiveProductsList } from "@/hooks/useInactiveProductsList";
import { useCategories } from "@/hooks/useCategories";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiRequest } from "@/lib/api";

const ProductsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"active" | "inactive">("active");

  const { produtos, isLoading, error, refetch } = useProductsList();
  const {
    produtos: inactiveProdutos,
    isLoading: isLoadingInactive,
    error: errorInactive,
    refetch: refetchInactive,
  } = useInactiveProductsList();
  const { categories: categorias, isLoading: isLoadingCategories } =
    useCategories();

  const handleAddProduct = (productData: any) => {
    console.log("Novo produto:", productData);
    // Aqui você pode adicionar a lógica para salvar o produto
    // Por exemplo, fazer uma chamada para a API
    refetch(); // Recarregar a lista após adicionar
  };

  const handleReactivateProduct = () => {
    refetch(); // Recarregar lista de produtos ativos
    refetchInactive(); // Recarregar lista de produtos desativados
  };

  const handleEditProduct = (produto: any) => {
    setEditingProduct(produto);
    setIsEditModalOpen(true);
  };

  const handleDeleteProduct = (produto: any) => {
    setProductToDelete(produto);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await apiRequest.delete(`/api/produto/${productToDelete.id}`);

      // Recarregar ambas as listas após exclusão (desativação)
      refetch(); // Recarregar lista de produtos ativos
      refetchInactive(); // Recarregar lista de produtos desativados

      // Fechar diálogo
      setShowDeleteConfirm(false);
      setProductToDelete(null);

      console.log("Produto desativado com sucesso!");
    } catch (error) {
      console.error("Erro ao desativar produto:", error);
      alert("Erro ao desativar produto. Tente novamente.");
    }
  };

  const cancelDeleteProduct = () => {
    setShowDeleteConfirm(false);
    setProductToDelete(null);
  };

  // Filtrar produtos baseado na busca e categoria
  const filteredProdutos = produtos.filter((produto) => {
    const matchesSearch =
      produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      produto.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      !selectedCategory || produto.categoriaId.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filtrar produtos desativados baseado na busca e categoria
  const filteredInactiveProdutos = inactiveProdutos.filter((produto) => {
    const matchesSearch =
      produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      produto.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      !selectedCategory || produto.categoriaId.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gestão de Produtos</h2>
        {/* Botão de ação principal usando a cor de destaque 'accent' */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 cursor-pointer rounded-lg bg-accent px-4 py-2 font-medium text-primary hover:bg-accent/90"
        >
          <span className="material-symbols-outlined">add</span>
          Adicionar Novo Produto
        </button>
      </header>

      {/* Abas para alternar entre produtos ativos e desativados */}
      <div className="mb-6 border-b border-primary/10 dark:border-secondary/10">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("active")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "active"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/20 dark:hover:border-secondary/20"
            }`}
          >
            Produtos Ativos ({filteredProdutos.length})
          </button>
          <button
            onClick={() => setActiveTab("inactive")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "inactive"
                ? "border-accent text-accent"
                : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/20 dark:hover:border-secondary/20"
            }`}
          >
            Produtos Desativados ({filteredInactiveProdutos.length})
          </button>
        </nav>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar por nome ou SKU..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">Filtrar por categoria</option>
          {!isLoadingCategories &&
            categorias &&
            categorias.length > 0 &&
            categorias.map((categoria: any) => (
              <option key={categoria.id} value={categoria.id.toString()}>
                {categoria.nome}
              </option>
            ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          {/* Fundo do cabeçalho definido como branco, conforme solicitado */}
          <thead className="bg-white dark:bg-primary/80">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Produto
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                SKU
              </th>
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
                Preço
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Estoque
              </th>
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
            {activeTab === "active" ? (
              // Produtos Ativos
              isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                      <span className="text-primary/60 dark:text-white/60">
                        Carregando produtos...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="text-red-500">
                      <span className="material-symbols-outlined text-4xl mb-2 block">
                        error
                      </span>
                      <p>{error}</p>
                      <button
                        onClick={refetch}
                        className="mt-2 px-4 py-2 bg-accent text-primary rounded-lg hover:bg-accent/90"
                      >
                        Tentar novamente
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredProdutos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="text-primary/60 dark:text-white/60">
                      <span className="material-symbols-outlined text-4xl mb-2 block">
                        inventory_2
                      </span>
                      <p>Nenhum produto ativo encontrado</p>
                      {searchTerm || selectedCategory ? (
                        <button
                          onClick={() => {
                            setSearchTerm("");
                            setSelectedCategory("");
                          }}
                          className="mt-2 text-accent hover:text-accent/80"
                        >
                          Limpar filtros
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProdutos.map((produto) => (
                  <ProductRow
                    key={produto.id}
                    produto={produto}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                  />
                ))
              )
            ) : // Produtos Desativados
            isLoadingInactive ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                    <span className="text-primary/60 dark:text-white/60">
                      Carregando produtos desativados...
                    </span>
                  </div>
                </td>
              </tr>
            ) : errorInactive ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center">
                  <div className="text-red-500">
                    <span className="material-symbols-outlined text-4xl mb-2 block">
                      error
                    </span>
                    <p>{errorInactive}</p>
                    <button
                      onClick={refetchInactive}
                      className="mt-2 px-4 py-2 bg-accent text-primary rounded-lg hover:bg-accent/90"
                    >
                      Tentar novamente
                    </button>
                  </div>
                </td>
              </tr>
            ) : filteredInactiveProdutos.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center">
                  <div className="text-primary/60 dark:text-white/60">
                    <span className="material-symbols-outlined text-4xl mb-2 block">
                      archive
                    </span>
                    <p>Nenhum produto desativado encontrado</p>
                    {searchTerm || selectedCategory ? (
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setSelectedCategory("");
                        }}
                        className="mt-2 text-accent hover:text-accent/80"
                      >
                        Limpar filtros
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : (
              filteredInactiveProdutos.map((produto) => (
                <InactiveProductRow
                  key={produto.id}
                  produto={produto}
                  onReactivate={handleReactivateProduct}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal para adicionar produto */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddProduct}
      />

      {/* Modal para editar produto */}
      <ProductModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleAddProduct}
        editingProduct={editingProduct}
        isEditMode={true}
      />

      {/* Dialog de confirmação para desativação de produto */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={cancelDeleteProduct}
        onConfirm={confirmDeleteProduct}
        title="Desativar Produto"
        message={`Tem certeza que deseja desativar o produto "${productToDelete?.nome}"? O produto será movido para a lista de produtos desativados e poderá ser reativado posteriormente.`}
        confirmText="Desativar"
        cancelText="Cancelar"
        variant="danger"
      />
    </>
  );
};

export default ProductsPage;
