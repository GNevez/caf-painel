"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newProductSchema, NewProductSchema, imageFieldSchema } from "./validation";
import { ColorSection } from "./ColorSection";
import { ImageInput } from "./ImageInput";
import { SelectCombobox } from "./SelectCombobox";
import { useState, useEffect, useCallback } from "react";
import React from "react";
import { apiRequest, getBaseURL } from "@/lib/api";
import { Controller } from "react-hook-form";
import { InputPreco } from "./InputPreco";
import { ValidationField } from "./ValidationField";
import { CategoriaSelector } from "./CategoriaSelector";
import { ExistingColorCard } from "./ExistingColorCard";
import { useProductSubmit } from "@/hooks/useProductSubmit";

interface NewProductFormProps {
  onSuccess?: () => void;
  editingProduct?: any;
  onClose: () => void;
}

export function NewProductForm({
  onSuccess,
  editingProduct,
  onClose,
}: NewProductFormProps) {
  // Helper function para extrair mensagem de erro
  const getErrorMessage = (error: any): string | undefined => {
    if (typeof error === "string") return error;
    if (error && typeof error === "object" && "message" in error) {
      return error.message;
    }
    return undefined;
  };

  // Criar schema dinâmico baseado no modo de edição
  const dynamicSchema = editingProduct
    ? newProductSchema.extend({
        imagemPrincipal: imageFieldSchema,
        imagemHover: imageFieldSchema,
      })
    : newProductSchema;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(dynamicSchema),
    mode: "onChange",
  });

  const [cores, setCores] = useState<any[]>([]);

  const [coresExistentes, setCoresExistentes] = useState<any[]>([]);

  const { submitProduct, isLoading, error, success, clearMessages } =
    useProductSubmit();

  // Preencher formulário com dados do produto quando estiver editando
  useEffect(() => {
    if (editingProduct) {
      setValue("nome", editingProduct.nome);
      setValue("sku", editingProduct.sku);
      setValue("codigoExterno", editingProduct.codigoExterno || "");
      setValue("fabricante", editingProduct.fabricante || "");
      setValue("categoriaId", editingProduct.categoriaId.toString());
      setValue("preco", editingProduct.preco.toString());
      setValue("precoOriginal", editingProduct.precoOriginal?.toString() || "");
      setValue("isSale", editingProduct.isSale);
      setValue("isNew", editingProduct.isNew);
      setValue("descricao", editingProduct.descricao || "");
      setValue("maxParcelas", editingProduct.maxParcelas?.toString() || "12");
      setValue("taxaJuros", editingProduct.taxaJuros?.toString() || "0");

      // Separar cores existentes das novas
      if (
        editingProduct.coresDisponiveis &&
        editingProduct.coresDisponiveis.length > 0
      ) {
        setCoresExistentes(editingProduct.coresDisponiveis);
        // Limpar cores novas para edição - não criar cor vazia
        setCores([]);
      } else {
        // Se não há cores existentes, criar uma cor vazia para adicionar
        setCores([
          {
            nome: "",
            hex1: "",
            hex2: "",
            estoque: "",
            imagens: Array(5).fill(null),
          },
        ]);
      }
    } else {
      // Se não estiver editando, garantir que há pelo menos uma cor vazia
      if (cores.length === 0) {
        setCores([
          {
            nome: "",
            hex1: "",
            hex2: "",
            estoque: "",
            imagens: Array(5).fill(null),
          },
        ]);
      }
    }
  }, [editingProduct, setValue]);

  const addCor = () => {
    setCores([
      ...cores,
      {
        nome: "",
        hex1: "",
        hex2: "",
        estoque: "",
        imagens: Array(5).fill(null),
      },
    ]);
  };

  const removeCor = (index: number) => {
    setCores(cores.filter((_, i) => i !== index));
  };

  const handleColorChange = useCallback(
    (index: number, field: string, value: any) => {
      setCores((prevCores) => {
        const newCores = prevCores.map((cor, i) =>
          i === index ? { ...cor, [field]: value } : cor
        );
        return newCores;
      });
    },
    []
  );

  const handleUpdateEstoque = (corId: number, novoEstoque: number) => {
    setCoresExistentes((prevCores) =>
      prevCores.map((cor) =>
        cor.id === corId ? { ...cor, quantidadeEstoque: novoEstoque } : cor
      )
    );
  };

  // 🔹 Temporariamente removido - funcionalidade de exclusão de cores
  /*
  const handleDeleteCor = async (corId: number) => {
    try {
      await apiRequest.delete(`/api/produto/cor/${corId}`);
      
      // Remover a cor da lista local
      setCoresExistentes(prevCores => 
        prevCores.filter(cor => cor.id !== corId)
      );
      
      console.log("Cor excluída com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir cor:", error);
      alert("Erro ao excluir cor. Tente novamente.");
    }
  };
  */

  const onSubmit = async (data: any) => {
    // Validação manual completa
    if (!editingProduct && (!cores || cores.length === 0)) {
      alert("Adicione pelo menos uma combinação de cores");
      return;
    }

    // No modo de edição, não validar imagens principais se não foram alteradas
    let dataToSubmit: any = { ...data };
    if (editingProduct) {
      // Se não há arquivo de imagem principal, remover do objeto
      if (!data.imagemPrincipal?.file) {
        const { imagemPrincipal, ...rest } = dataToSubmit;
        dataToSubmit = rest;
      }
      if (!data.imagemHover?.file) {
        const { imagemHover, ...rest } = dataToSubmit;
        dataToSubmit = rest;
      }
    }

    // Validar apenas cores novas (não existentes) - apenas se houver cores para validar
    if (cores && cores.length > 0) {
      for (let i = 0; i < cores.length; i++) {
        const cor = cores[i];

        // Pular validação se a cor estiver vazia (modo de edição)
        if (editingProduct && !cor.hex1 && !cor.hex2 && !cor.estoque) {
          continue;
        }

        // Validar cor principal
        if (!cor.hex1 || cor.hex1.trim() === "") {
          alert(`Selecione uma cor principal para a combinação ${i + 1}`);
          return;
        }

        // Validar estoque
        if (
          !cor.estoque ||
          cor.estoque.trim() === "" ||
          isNaN(Number(cor.estoque)) ||
          Number(cor.estoque) < 0
        ) {
          alert(`Informe um estoque válido para a combinação ${i + 1}`);
          return;
        }

        // Validar imagens apenas se houver dados de cor (não pular se tem hex1/hex2/estoque)
        if (cor.hex1 || cor.hex2 || cor.estoque) {
          const hasImage =
            cor.imagens && cor.imagens.some((img: any) => img?.file);
          if (!hasImage) {
            alert(`Adicione pelo menos uma imagem para a combinação ${i + 1}`);
            return;
          }
        }
      }
    }

    const dataWithMode = {
      ...dataToSubmit,
      cores: cores, // Usar o estado local das cores
      coresExistentes: editingProduct ? coresExistentes : [], // Incluir cores existentes no modo de edição
      modoAdicaoCor: false,
      isEditMode: !!editingProduct,
      editingProductId: editingProduct?.id,
    };
    await submitProduct(dataWithMode);
    if (onSuccess) onSuccess();
  };

  return (
    <div className="space-y-4">
      {/* Mensagens de feedback */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 text-sm">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Product Information */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Informações Básicas do Produto
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="nome"
              >
                Nome do Produto
              </label>
              <input
                {...register("nome")}
                className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                id="nome"
                type="text"
              />
              {errors.nome && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.nome)}
                </span>
              )}
            </div>
            <div>
              <ValidationField
                value={watch("sku") || ""}
                fieldType="sku"
                label="SKU"
                placeholder="Código único do produto"
                onChange={(value) => setValue("sku", value)}
                error={getErrorMessage(errors.sku)}
                className={
                  editingProduct
                    ? "bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                    : ""
                }
                readOnly={!!editingProduct}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <ValidationField
                value={watch("codigoExterno") || ""}
                fieldType="codigoExterno"
                label="Código Externo"
                placeholder="Código do fabricante"
                onChange={(value) => setValue("codigoExterno", value)}
                error={getErrorMessage(errors.codigoExterno)}
                className={
                  editingProduct
                    ? "bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                    : ""
                }
                readOnly={!!editingProduct}
              />
            </div>
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="fabricante"
              >
                Fabricante
              </label>
              <input
                {...register("fabricante")}
                className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                id="fabricante"
                type="text"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <CategoriaSelector
                value={watch("categoriaId") || ""}
                onChange={(value) => setValue("categoriaId", value)}
                error={getErrorMessage(errors.categoriaId)}
              />
            </div>
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="preco"
              >
                Preço (R$)
              </label>
              <Controller
                name="preco"
                control={control}
                render={({ field }) => (
                  <InputPreco
                    value={field.value || ""}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.preco && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.preco)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="precoOriginal"
              >
                Preço Original (R$)
              </label>
              <Controller
                name="precoOriginal"
                control={control}
                render={({ field }) => (
                  <InputPreco
                    value={field.value || ""}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="flex items-end gap-6">
              <div className="flex items-center gap-2">
                <input
                  {...register("isSale")}
                  type="checkbox"
                  id="isSale"
                  className="rounded border-primary/20 text-accent focus:ring-accent focus:ring-2"
                />
                <label
                  htmlFor="isSale"
                  className="text-sm font-light text-primary dark:text-white"
                >
                  Produto em Promoção
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  {...register("isNew")}
                  type="checkbox"
                  id="isNew"
                  className="rounded border-primary/20 text-accent focus:ring-accent focus:ring-2"
                />
                <label
                  htmlFor="isNew"
                  className="text-sm font-light text-primary dark:text-white"
                >
                  Produto Novo
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Detalhes do Produto
          </h4>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="descricao"
              >
                Descrição do Produto
              </label>
              <textarea
                {...register("descricao")}
                className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                id="descricao"
                rows={4}
                placeholder="Descreva as características, benefícios e detalhes do produto..."
              />
              {errors.descricao && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.descricao)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="maxParcelas"
              >
                Quantidade Máxima de Parcelas
              </label>
              <select
                {...register("maxParcelas")}
                className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                id="maxParcelas"
              >
                {Array.from({ length: 24 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num}x
                  </option>
                ))}
              </select>
              {errors.maxParcelas && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.maxParcelas)}
                </span>
              )}
            </div>
            <div>
              <label
                className="block text-sm font-light mb-1 text-primary dark:text-white"
                htmlFor="taxaJuros"
              >
                Taxa de Juros (%)
              </label>
              <Controller
                name="taxaJuros"
                control={control}
                render={({ field }) => (
                  <InputPreco
                    value={field.value || ""}
                    onChange={field.onChange}
                    placeholder="0,00"
                    prefix=""
                    suffix="%"
                  />
                )}
              />
              {errors.taxaJuros && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.taxaJuros)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Main Images Section */}
        <div className="space-y-4 rounded-lg border border-accent/50 bg-accent/5 p-4 dark:border-accent/70 dark:bg-accent/10">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Imagens Principais
          </h4>
          <p className="text-sm font-light text-primary/70 dark:text-white/70">
            Estas são as duas imagens que aparecerão primeiro na página do
            produto.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <ImageInput
                label="Imagem Principal 1"
                onChangeFile={(file) => {
                  setValue("imagemPrincipal", { file: file || undefined });
                }}
                showRemoveButton={true}
                existingImageUrl={
                  editingProduct?.imagemPrincipal
                    ? `${getBaseURL()}${editingProduct.imagemPrincipal}`
                    : undefined
                }
              />
              {errors.imagemPrincipal && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.imagemPrincipal)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <ImageInput
                label="Imagem Principal 2"
                onChangeFile={(file) => {
                  setValue("imagemHover", { file: file || undefined });
                }}
                showRemoveButton={true}
                existingImageUrl={
                  editingProduct?.imagemHover
                    ? `${getBaseURL()}${editingProduct.imagemHover}`
                    : undefined
                }
              />
              {errors.imagemHover && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.imagemHover)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Color Combinations Section */}
        <div className="space-y-4 rounded-lg border border-primary/20 p-4 dark:border-white/20">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Cores Disponíveis e Imagens
          </h4>

          {/* Cores Existentes - apenas no modo de edição */}
          {editingProduct && coresExistentes.length > 0 && (
            <div className="space-y-4">
              <h5 className="text-md font-medium text-primary dark:text-white">
                Cores Existentes
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coresExistentes.map((cor) => (
                  <ExistingColorCard
                    key={cor.id}
                    cor={cor}
                    onUpdateEstoque={handleUpdateEstoque}
                    // 🔹 Temporariamente removido - funcionalidade de exclusão de cores
                    // onDelete={handleDeleteCor}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Cores Novas - apenas se houver cores para adicionar */}
          {cores.length > 0 && (
            <div className="space-y-4">
              <h5 className="text-md font-medium text-primary dark:text-white">
                {editingProduct ? "Adicionar Novas Cores" : "Cores do Produto"}
              </h5>
              {cores.map((cor, i) => (
                <ColorSection
                  key={i}
                  index={i}
                  data={cor}
                  onChange={(field, value) =>
                    handleColorChange(i, field, value)
                  }
                  onRemove={() => removeCor(i)}
                  showRemove={cores.length > 1}
                  errors={
                    Array.isArray(errors.cores) ? errors.cores[i] : undefined
                  }
                />
              ))}

              {errors.cores && (
                <span className="text-red-500 text-xs">
                  {getErrorMessage(errors.cores)}
                </span>
              )}
            </div>
          )}

          {/* Botão para adicionar cores - sempre visível */}
          <button
            type="button"
            onClick={addCor}
            className="flex items-center gap-2 text-sm font-medium text-accent cursor-pointer"
          >
            <span className="material-symbols-outlined ">add_circle</span>
            Adicionar outra combinação de cor
          </button>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            className="rounded-lg border border-primary/20 px-6 cursor-pointer py-2 font-medium text-sm bg-white hover:bg-primary/5 text-primary"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={`rounded-lg px-6 py-2 font-medium text-sm text-primary cursor-pointer transition-all duration-200 ${
              isLoading
                ? "bg-accent/50 cursor-not-allowed"
                : "bg-accent hover:bg-accent/90"
            }`}
          >
            {isLoading
              ? "Salvando..."
              : editingProduct
              ? "Atualizar Produto"
              : "Salvar Produto"}
          </button>
        </div>
      </form>
    </div>
  );
}
