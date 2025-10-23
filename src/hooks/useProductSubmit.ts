import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { ProductSchema } from "@/components/products/validation";

export function useProductSubmit() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submitProduct = async (data: ProductSchema) => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      console.log("📋 Dados do formulário antes do envio:", {
        dadosOriginais: data,
        timestamp: new Date().toISOString(),
        modoAdicaoCor: data.modoAdicaoCor,
        produtoExistenteId: data.produtoExistenteId,
        detalhes: {
          nome: data.nome,
          sku: data.sku,
          categoriaId: data.categoriaId,
          preco: data.preco,
          cores: data.cores?.length || 0,
          imagensPrincipais: {
            imagem1: !!data.imagemPrincipal?.file,
            imagem2: !!data.imagemHover?.file,
          },
          camposAdicionais: {
            codigoExterno: data.codigoExterno,
            fabricante: data.fabricante,
            precoOriginal: data.precoOriginal,
            isSale: data.isSale,
            isNew: data.isNew,
            descricao: data.descricao,
            maxParcelas: data.maxParcelas,
            taxaJuros: data.taxaJuros,
          },
        },
      });

      // Preparar dados para envio
      const formData = new FormData();

      // Se for modo de adição de cor, adicionar ID do produto existente
      if (data.modoAdicaoCor && data.produtoExistenteId) {
        formData.append("produtoExistenteId", data.produtoExistenteId);
        formData.append("modoAdicaoCor", "true");
      } else if (data.isEditMode && data.editingProductId) {
        // Modo de edição de produto
        formData.append("editingProductId", data.editingProductId);
        formData.append("isEditMode", "true");

        // Dados básicos do produto (modo de edição)
        if (data.nome) formData.append("nome", data.nome);
        if (data.sku) formData.append("sku", data.sku);
        if (data.categoriaId) formData.append("categoriaId", data.categoriaId);
        if (data.preco) formData.append("preco", data.preco);

        // Campos opcionais
        if (data.codigoExterno)
          formData.append("codigoExterno", data.codigoExterno);
        if (data.fabricante) formData.append("fabricante", data.fabricante);
        if (data.precoOriginal)
          formData.append("precoOriginal", data.precoOriginal);
        if (data.isSale !== undefined)
          formData.append("isSale", data.isSale.toString());
        if (data.isNew !== undefined)
          formData.append("isNew", data.isNew.toString());

        // Novos campos
        if (data.descricao) formData.append("descricao", data.descricao);
        if (data.maxParcelas) formData.append("maxParcelas", data.maxParcelas);
        if (data.taxaJuros) formData.append("taxaJuros", data.taxaJuros);

        // Imagens principais (modo de edição)
        if (data.imagemPrincipal?.file) {
          formData.append("imagemPrincipal", data.imagemPrincipal.file);
        }

        if (data.imagemHover?.file) {
          formData.append("imagemHover", data.imagemHover.file);
        }
      } else {
        // Dados básicos do produto (apenas no modo de novo produto)
        if (data.nome) formData.append("nome", data.nome);
        if (data.sku) formData.append("sku", data.sku);
        if (data.categoriaId) formData.append("categoriaId", data.categoriaId);
        if (data.preco) formData.append("preco", data.preco);

        // Campos opcionais
        if (data.codigoExterno)
          formData.append("codigoExterno", data.codigoExterno);
        if (data.fabricante) formData.append("fabricante", data.fabricante);
        if (data.precoOriginal)
          formData.append("precoOriginal", data.precoOriginal);
        if (data.isSale !== undefined)
          formData.append("isSale", data.isSale.toString());
        if (data.isNew !== undefined)
          formData.append("isNew", data.isNew.toString());

        // Novos campos
        if (data.descricao) formData.append("descricao", data.descricao);
        if (data.maxParcelas) formData.append("maxParcelas", data.maxParcelas);
        if (data.taxaJuros) formData.append("taxaJuros", data.taxaJuros);

        // Imagens principais (apenas no modo de novo produto)
        if (data.imagemPrincipal?.file) {
          formData.append("imagemPrincipal", data.imagemPrincipal.file);
        }

        if (data.imagemHover?.file) {
          formData.append("imagemHover", data.imagemHover.file);
        }
      }

      // Combinações de cores e suas imagens
      if (data.cores && Array.isArray(data.cores)) {
        data.cores.forEach((cor, corIndex) => {
          formData.append(`cores[${corIndex}][nome]`, cor.nome || "");
          if (cor.hex1) formData.append(`cores[${corIndex}][hex1]`, cor.hex1);
          if (cor.hex2) formData.append(`cores[${corIndex}][hex2]`, cor.hex2);
          if (cor.estoque)
            formData.append(`cores[${corIndex}][estoque]`, cor.estoque);

          if (cor.imagens && Array.isArray(cor.imagens)) {
            cor.imagens.forEach((img: any, imgIndex: number) => {
              if (img?.file) {
                formData.append(
                  `cores[${corIndex}][imagens][${imgIndex}]`,
                  img.file
                );
              }
            });
          }
        });
      }

      console.log("🚀 Enviando dados para API:", {
        endpoint: "/api/Produto/upload",
        method: "POST",
        formDataKeys: Array.from(formData.keys()),
        timestamp: new Date().toISOString()
      });

      // Fazer a requisição para a API
      const response = await apiRequest.post("/api/Produto/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("✅ Resposta da API:", {
        status: response.status,
        data: response.data,
        timestamp: new Date().toISOString()
      });

      setSuccess(data.modoAdicaoCor 
        ? "Cor adicionada ao produto com sucesso!" 
        : "Produto criado com sucesso!"
      );
      
      // Limpar formulário após sucesso
      setTimeout(() => {
        setSuccess(null);
        // Reset do formulário
        window.location.reload(); // Ou implementar reset manual
      }, 2000);

      return response.data;

    } catch (err: any) {
      console.error("❌ Erro ao criar produto:", {
        error: err,
        response: err.response?.data,
        status: err.response?.status,
        timestamp: new Date().toISOString()
      });

      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Erro ao criar produto. Tente novamente.";
      
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return {
    submitProduct,
    isLoading,
    error,
    success,
    clearMessages,
  };
}
