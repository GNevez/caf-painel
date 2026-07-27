"use client";
import { Button } from "./button";
import { ReactNode } from "react";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info" | "success";
  disabled?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  disabled = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          confirmButton: "bg-red-500 hover:bg-red-600 text-white",
          icon: "⚠️",
        };
      case "warning":
        return {
          confirmButton: "bg-yellow-500 hover:bg-yellow-600 text-white",
          icon: "⚠️",
        };
      case "info":
        return {
          confirmButton: "bg-accent hover:bg-accent/80 text-white",
          icon: "ℹ️",
        };
      case "success":
        return {
          confirmButton: "bg-green-500 hover:bg-green-600 text-white",
          icon: "✅",
        };
      default:
        return {
          confirmButton: "bg-red-500 hover:bg-red-600 text-white",
          icon: "⚠️",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-primary/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">{styles.icon}</span>
          <h3 className="text-xl font-bold text-primary dark:text-white">
            {title}
          </h3>
        </div>

        <div className="text-gray-600 dark:text-gray-300 mb-6">{message}</div>

        <div className="flex gap-3 justify-end">
          <Button onClick={onClose} className="px-4 py-2" disabled={disabled}>
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            className={`px-4 py-2 ${styles.confirmButton} ${
              disabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={disabled}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
