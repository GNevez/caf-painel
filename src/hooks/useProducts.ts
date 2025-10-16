import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

interface Product {
  id: number;
  nome: string;
  sku: string;
  codigoExterno?: string;
  fabricante?: string;
  slug?: string;
  preco?: number;
  precoOriginal?: number;
  isSale?: boolean;
  isNew?: boolean;
  imagemPrincipal?: string;
  imagemHover?: string;
  categoriaId?: number;
  coresDisponiveis?: Array<{
    id: number;
    nome: string;
    quantidadeEstoque: number;
  }>;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar todos os produtos
  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Produto");
      setProducts(response.data);
    } catch (err: any) {
      console.error("Erro ao carregar produtos:", err);
      setError(err.response?.data?.message || "Erro ao carregar produtos");
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Buscar produtos com filtro
  const searchProducts = async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      setProducts([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Produto");
      const allProducts = response.data;
      
      // Filtrar produtos baseado no termo de busca
      const filteredProducts = allProducts.filter((product: Product) =>
        product.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.codigoExterno && product.codigoExterno.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (product.fabricante && product.fabricante.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      
      setProducts(filteredProducts);
    } catch (err: any) {
      console.error("Erro ao buscar produtos:", err);
      setError(err.response?.data?.message || "Erro ao buscar produtos");
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar produtos na inicialização
  useEffect(() => {
    loadProducts();
  }, []);

  return {
    products,
    isLoading,
    error,
    loadProducts,
    searchProducts,
  };
}
