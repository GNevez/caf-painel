"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { getBaseURL } from "@/lib/api";

interface InactiveCategoriaRowProps {
  categoria: {
    id: number;
    nome: string;
    slug: string;
    banner?: string;
    titulo?: string;
    mensagem?: string;
    active: boolean;
  };
  onReactivate: (id: number) => void;
}

export function InactiveCategoriaRow({
  categoria,
  onReactivate,
}: InactiveCategoriaRowProps) {
  const [showReactivateConfirm, setShowReactivateConfirm] = useState(false);

  const handleReactivate = () => {
    onReactivate(categoria.id);
    setShowReactivateConfirm(false);
  };

  return (
    <>
      <tr className="hover:bg-primary/5 dark:hover:bg-secondary/5">
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
          <div className="flex items-center gap-3">
            {categoria.banner ? (
              <img
                alt={categoria.nome}
                className="h-10 w-10 rounded-lg object-cover"
                src={`${getBaseURL()}${categoria.banner}`}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling?.classList.remove(
                    "hidden"
                  );
                }}
              />
            ) : null}
            <div
              className={`h-10 w-10 rounded-lg bg-primary/10 dark:bg-secondary/10 flex items-center justify-center ${
                categoria.banner ? "hidden" : ""
              }`}
            >
              <span className="material-symbols-outlined text-primary/50 dark:text-secondary/50">
                category
              </span>
            </div>
            <div>
              <div className="font-medium text-primary dark:text-secondary">
                {categoria.nome}
              </div>
              {categoria.titulo && (
                <div className="text-xs text-primary/60 dark:text-secondary/60">
                  {categoria.titulo}
                </div>
              )}
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          {categoria.slug}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
            Inativa
          </span>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <button
            onClick={() => setShowReactivateConfirm(true)}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 flex items-center gap-1"
            title="Reativar categoria"
          >
            <span className="material-symbols-outlined text-sm">restore</span>
            Reativar
          </button>
        </td>
      </tr>

      {/* Modal de confirmação de reativação */}
      <ConfirmDialog
        isOpen={showReactivateConfirm}
        onClose={() => setShowReactivateConfirm(false)}
        onConfirm={handleReactivate}
        title="Reativar Categoria"
        message={`Tem certeza que deseja reativar a categoria "${categoria.nome}"?`}
        confirmText="Reativar"
        cancelText="Cancelar"
        variant="info"
      />
    </>
  );
}
