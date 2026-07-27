"use client";
import { useState, useEffect } from "react";
import { SelectCombobox } from "./SelectCombobox";
import { useProducts } from "@/hooks/useProducts";
import { getBaseURL } from "@/lib/api";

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

interface ProductSelectorProps {
  value: string;
  onChange: (value: string) => void;
  onProductSelect: (product: Product | null) => void;
  placeholder?: string;
  className?: string;
}

export function ProductSelector({
  value,
  onChange,
  onProductSelect,
  placeholder = "Buscar produto existente...",
  className,
}: ProductSelectorProps) {
  const { products, isLoading, error, searchProducts } = useProducts();

  // Função para calcular estoque total
  const calculateTotalStock = (product: Product): number => {
    if (!product.coresDisponiveis || product.coresDisponiveis.length === 0) {
      return 0;
    }
    return product.coresDisponiveis.reduce(
      (total, cor) => total + cor.quantidadeEstoque,
      0
    );
  };

  const handleProductSelect = (selectedValue: string) => {
    onChange(selectedValue);

    if (selectedValue) {
      const selectedProduct = products.find(
        (p) => p.id.toString() === selectedValue
      );
      onProductSelect(selectedProduct || null);
    } else {
      onProductSelect(null);
    }
  };

  // Converter produtos para formato do SelectCombobox com informações extras
  const productOptions = products.map((product) => {
    const totalStock = calculateTotalStock(product);
    const additionalInfo = [];
    if (product.codigoExterno)
      additionalInfo.push(`Ext: ${product.codigoExterno}`);
    if (product.fabricante) additionalInfo.push(`Fab: ${product.fabricante}`);

    return {
      value: product.id.toString(),
      label: `${product.nome} (${product.sku})${
        additionalInfo.length > 0 ? ` - ${additionalInfo.join(", ")}` : ""
      }`,
      image: product.imagemPrincipal
        ? `${getBaseURL()}${product.imagemPrincipal}`
        : undefined,
      stock: totalStock,
      product: product,
    };
  });

  return (
    <div className="space-y-2">
      <label className="block text-sm font-light mb-1 text-primary dark:text-white">
        Produto Existente
      </label>
      <SelectCombobox
        value={value}
        onChange={handleProductSelect}
        options={productOptions}
        placeholder={isLoading ? "Carregando produtos..." : placeholder}
        className={className + " pt-6 pb-6 items-center"}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      {products.length === 0 && !isLoading && !error && (
        <p className="text-sm text-primary/60 dark:text-white/60">
          Nenhum produto encontrado
        </p>
      )}
    </div>
  );
}
