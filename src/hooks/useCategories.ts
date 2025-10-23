import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  banner?: string;
  titulo?: string;
  mensagem?: string;
  qtdProdutos?: number;
  totalEstoque?: number;
}

export function useCategories() {
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiRequest.get("/api/Categoria");
      const categoriasData = response.data;

      const categoriasComProdutos = await Promise.all(
        categoriasData.map(async (categoria: any) => {
          try {
            const produtosResponse = await apiRequest.get(
              `/api/produto/categoria/${categoria.id}`
            );
            const produtos = produtosResponse.data || [];

            const totalEstoque = produtos.reduce(
              (total: number, produto: any) => {
                if (
                  produto.coresDisponiveis &&
                  Array.isArray(produto.coresDisponiveis)
                ) {
                  const estoqueProduto = produto.coresDisponiveis.reduce(
                    (produtoTotal: number, cor: any) => {
                      return produtoTotal + (cor.quantidadeEstoque || 0);
                    },
                    0
                  );
                  return total + estoqueProduto;
                }
                return total;
              },
              0
            );

            return {
              ...categoria,
              qtdProdutos: produtos.length,
              totalEstoque: totalEstoque,
            };
          } catch (err) {
            console.warn(
              `Erro ao buscar produtos da categoria ${categoria.nome}:`,
              err
            );
            return {
              ...categoria,
              qtdProdutos: 0,
              totalEstoque: 0,
            };
          }
        })
      );

      setCategories(categoriasComProdutos);
    } catch (err: any) {
      console.error("Erro ao buscar categorias:", err);
      setError(err.response?.data?.message || "Erro ao carregar categorias");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const refetch = () => {
    fetchCategories();
  };

  return {
    categories,
    isLoading,
    error,
    refetch,
  };
}
