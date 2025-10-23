"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addColorSchema, AddColorSchema } from "./validation";
import { ColorSection } from "./ColorSection";
import { ProductSelector } from "./ProductSelector";
import { useState, useEffect, useCallback } from "react";
import React from "react";
import { Controller } from "react-hook-form";
import { useProductSubmit } from "@/hooks/useProductSubmit";

interface AddColorFormProps {
  onSuccess?: () => void;
  onClose: () => void;
}

export function AddColorForm({ onSuccess, onClose }: AddColorFormProps) {
  const {
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<AddColorSchema>({ 
    resolver: zodResolver(addColorSchema),
    mode: "onChange"
  });

  const [cores, setCores] = useState([
    {
      nome: "",
      hex1: "",
      hex2: "",
      estoque: "",
      imagens: Array(5).fill(null),
    },
  ]);

  const [produtoSelecionado, setProdutoSelecionado] = useState<any>(null);

  const { submitProduct, isLoading, error, success, clearMessages } = useProductSubmit();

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

  const handleColorChange = useCallback((index: number, field: string, value: any) => {
    setCores(prevCores => {
      const newCores = prevCores.map((cor, i) => (i === index ? { ...cor, [field]: value } : cor));
      return newCores;
    });
  }, []);

  const handleProductSelect = (product: any) => {
    setProdutoSelecionado(product);
    if (product) {
      setValue("produtoExistenteId", product.id.toString());
    } else {
      setValue("produtoExistenteId", "");
    }
  };

  const onSubmit = async (data: AddColorSchema) => {
    // Validação manual completa
    if (!cores || cores.length === 0) {
      alert("Adicione pelo menos uma combinação de cores");
      return;
    }

    for (let i = 0; i < cores.length; i++) {
      const cor = cores[i];
      
      // Validar cor principal
      if (!cor.hex1 || cor.hex1.trim() === "") {
        alert(`Selecione uma cor principal para a combinação ${i + 1}`);
        return;
      }
      
      // Validar estoque
      if (!cor.estoque || cor.estoque.trim() === "" || isNaN(Number(cor.estoque)) || Number(cor.estoque) < 0) {
        alert(`Informe um estoque válido para a combinação ${i + 1}`);
        return;
      }
      
      // Validar imagens
      const hasImage = cor.imagens && cor.imagens.some(img => img?.file);
      if (!hasImage) {
        alert(`Adicione pelo menos uma imagem para a combinação ${i + 1}`);
        return;
      }
    }

    const dataWithMode = {
      ...data,
      cores: cores, // Usar o estado local das cores
      modoAdicaoCor: true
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
        {/* Seletor de Produto Existente */}
        <div className="space-y-4 rounded-lg border border-accent/50 bg-accent/5 p-4 dark:border-accent/70 dark:bg-accent/10">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Selecionar Produto Existente
          </h4>
          <Controller
            name="produtoExistenteId"
            control={control}
            render={({ field }) => (
              <ProductSelector
                value={field.value || ""}
                onChange={field.onChange}
                onProductSelect={handleProductSelect}
                placeholder="Digite para buscar um produto..."
              />
            )}
          />
          {errors.produtoExistenteId && (
            <span className="text-red-500 text-xs">
              {errors.produtoExistenteId.message}
            </span>
          )}
          {produtoSelecionado && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-700">
              <p className="text-sm text-green-800 dark:text-green-200">
                <strong>Produto selecionado:</strong> {produtoSelecionado.nome}{" "}
                ({produtoSelecionado.sku})
              </p>
            </div>
          )}
        </div>

        {/* Color Combinations Section */}
        <div className="space-y-4 rounded-lg border border-primary/20 p-4 dark:border-white/20">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Nova Cor para o Produto Selecionado
          </h4>
          <div className="space-y-4">
            {cores.map((cor, i) => (
              <ColorSection
                key={i}
                index={i}
                data={cor}
                onChange={(field, value) => handleColorChange(i, field, value)}
                onRemove={() => removeCor(i)}
                showRemove={cores.length > 1}
                errors={
                  Array.isArray(errors.cores) ? errors.cores[i] : undefined
                }
              />
            ))}
          </div>
          {errors.cores && (
            <span className="text-red-500 text-xs">Erro nas cores</span>
          )}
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
            {isLoading ? "Adicionando..." : "Adicionar Cor ao Produto"}
          </button>
        </div>
      </form>
    </div>
  );
}
