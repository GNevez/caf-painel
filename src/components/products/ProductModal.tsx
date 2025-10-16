"use client";
import { ProductForm } from "./ProductForm";
import { Button } from "@/components/ui/button";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: any) => void;
  editingProduct?: any;
  isEditMode?: boolean;
}

export function ProductModal({ isOpen, onClose, onSubmit, editingProduct, isEditMode = false }: ProductModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div 
        className="w-full max-w-4xl rounded-xl bg-white p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar dark:bg-primary/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-primary dark:text-white">
            {isEditMode ? "Editar Produto" : "Adicionar Novo Produto"}
          </h3>
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-primary/70 hover:text-primary dark:text-white/70 dark:hover:text-white"
          >
            ✕
          </Button>
        </div>
        <ProductForm editingProduct={editingProduct} isEditMode={isEditMode} onClose={onClose} />
      </div>
    </div>
  );
}
