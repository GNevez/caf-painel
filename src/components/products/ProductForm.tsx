"use client";
import { useState } from "react";
import { NewProductForm } from "./NewProductForm";
import { AddColorForm } from "./AddColorForm";

interface ProductFormProps {
  editingProduct?: any;
  isEditMode?: boolean;
  onClose: () => void;
}

export function ProductForm({ editingProduct, isEditMode = false, onClose }: ProductFormProps) {
  const [modoAdicaoCor, setModoAdicaoCor] = useState(false);

  const handleModoChange = (isAdicaoCor: boolean) => {
    setModoAdicaoCor(isAdicaoCor);
  };

  return (
    <div className="space-y-4">
      {/* Modo de Operação - apenas para criação */}
      {!isEditMode && (
        <div className="space-y-4 rounded-lg border border-primary/20 bg-primary/5 p-4 dark:border-white/20 dark:bg-primary/10">
          <h4 className="text-lg font-medium text-primary dark:text-white">
            Modo de Operação
          </h4>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="modo"
                checked={!modoAdicaoCor}
                onChange={() => handleModoChange(false)}
                className="text-accent focus:ring-accent"
              />
              <span className="text-sm font-light text-primary dark:text-white">
                Criar Novo Produto
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="modo"
                checked={modoAdicaoCor}
                onChange={() => handleModoChange(true)}
                className="text-accent focus:ring-accent"
              />
              <span className="text-sm font-light text-primary dark:text-white">
                Adicionar Cor a Produto Existente
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Renderizar formulário apropriado */}
      {isEditMode ? (
        <NewProductForm editingProduct={editingProduct} onClose={onClose} />
      ) : modoAdicaoCor ? (
        <AddColorForm onClose={onClose} />
      ) : (
        <NewProductForm onClose={onClose} />
      )}
    </div>
  );
}