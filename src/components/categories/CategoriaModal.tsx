"use client";
import { NewCategoriaForm } from "./NewCategoriaForm";

interface CategoriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CategoriaModal({ isOpen, onClose, onSuccess }: CategoriaModalProps) {
  if (!isOpen) return null;

  return (
    <NewCategoriaForm
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}
