"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface InactiveUserRowProps {
  user: {
    id: number;
    nome: string;
    email: string;
    dataCriacao: string;
    ativo: boolean;
    role: {
      id: number;
      nome: string;
      descricao: string;
    };
  };
  onUnban: (id: number) => void;
}

export function InactiveUserRow({ user, onUnban }: InactiveUserRowProps) {
  const [showUnbanConfirm, setShowUnbanConfirm] = useState(false);

  const handleUnban = () => {
    onUnban(user.id);
    setShowUnbanConfirm(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case 'administrador':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'usuario':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <>
      <tr className="hover:bg-primary/5 dark:hover:bg-secondary/5">
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 dark:bg-secondary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary/50 dark:text-secondary/50">
                person
              </span>
            </div>
            <div>
              <div className="font-medium text-primary dark:text-secondary">
                {user.nome}
              </div>
              <div className="text-xs text-primary/60 dark:text-secondary/60">
                {user.email}
              </div>
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          {formatDate(user.dataCriacao)}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role.nome)}`}>
            {user.role.nome}
          </span>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm text-primary dark:text-secondary">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
            Banido
          </span>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <button
            onClick={() => setShowUnbanConfirm(true)}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 flex items-center gap-1"
            title="Desbanir usuário"
          >
            <span className="material-symbols-outlined text-sm">restore</span>
            Desbanir
          </button>
        </td>
      </tr>

      {/* Modal de confirmação de desbanimento */}
      <ConfirmDialog
        isOpen={showUnbanConfirm}
        onClose={() => setShowUnbanConfirm(false)}
        onConfirm={handleUnban}
        title="Desbanir Usuário"
        message={`Tem certeza que deseja desbanir o usuário "${user.nome}"?`}
        confirmText="Desbanir"
        cancelText="Cancelar"
        variant="info"
      />
    </>
  );
}
