"use client";
import { useCategories } from "@/hooks/useCategories";
import { SelectCombobox } from "./SelectCombobox";
import { useState, useEffect } from "react";

interface CategoriaSelectorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}

export function CategoriaSelector({ 
  value, 
  onChange, 
  error, 
  placeholder = "Selecione uma categoria..." 
}: CategoriaSelectorProps) {
  const { categories: categorias, isLoading, error: fetchError } = useCategories();
  const [options, setOptions] = useState<Array<{ value: string; label: string }>>([]);

  useEffect(() => {
    if (categorias.length > 0) {
      const categoriaOptions = categorias.map(categoria => ({
        value: categoria.id.toString(),
        label: categoria.nome
      }));
      setOptions(categoriaOptions);
    }
  }, [categorias]);

  const selectedOption = options.find(option => option.value === value);

  if (fetchError) {
    return (
      <div className="space-y-1">
        <label className="block text-sm font-light mb-1 text-primary dark:text-white">
          Categoria
        </label>
        <div className="w-full rounded-lg border border-red-500 bg-white py-2 px-4 text-sm font-light dark:bg-primary/10 dark:border-red-500">
          <span className="text-red-500">Erro ao carregar categorias</span>
        </div>
        {error && (
          <span className="text-red-500 text-xs">{error}</span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <label className="block text-sm font-light mb-1 text-primary dark:text-white">
        Categoria
      </label>
      <SelectCombobox
        options={options}
        value={value}
        onChange={onChange}
        placeholder={isLoading ? "Carregando categorias..." : placeholder}
        className={error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}
      />
      {error && (
        <span className="text-red-500 text-xs">{error}</span>
      )}
    </div>
  );
}
