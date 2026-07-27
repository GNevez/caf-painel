"use client";
import { useState } from "react";
import { getBaseURL } from "@/lib/api";

interface ExistingColorCardProps {
  cor: {
    id: number;
    nome: string;
    quantidadeEstoque: number;
    hex1?: string;
    hex2?: string;
    imagens: Array<{
      id: number;
      url: string;
      ordem: number;
    }>;
  };
  onUpdateEstoque: (corId: number, novoEstoque: number) => void;
  // 🔹 Temporariamente removido - funcionalidade de exclusão de cores
  // onDelete: (corId: number) => void;
}

export function ExistingColorCard({
  cor,
  onUpdateEstoque,
}: ExistingColorCardProps) {
  const [novoEstoque, setNovoEstoque] = useState(
    cor.quantidadeEstoque.toString()
  );
  const [isEditing, setIsEditing] = useState(false);
  // 🔹 Temporariamente removido - estado de confirmação de exclusão
  // const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveEstoque = () => {
    const estoque = parseInt(novoEstoque);
    if (!isNaN(estoque) && estoque >= 0) {
      onUpdateEstoque(cor.id, estoque);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setNovoEstoque(cor.quantidadeEstoque.toString());
    setIsEditing(false);
  };

  // 🔹 Temporariamente removido - funcionalidade de exclusão
  /*
  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDelete(cor.id);
    setShowDeleteConfirm(false);
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };
  */

  return (
    <div className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex gap-2">
          {cor.hex1 && (
            <div
              className="w-6 h-6 rounded-full border-2 border-gray-300"
              style={{
                backgroundColor: cor.hex2
                  ? `linear-gradient(90deg, #${cor.hex1} 50%, #${cor.hex2} 50%)`
                  : `#${cor.hex1}`,
                background: cor.hex2
                  ? `linear-gradient(90deg, #${cor.hex1} 50%, #${cor.hex2} 50%)`
                  : `#${cor.hex1}`,
              }}
              title={
                cor.hex2
                  ? `${cor.nome} - ${cor.hex1} / ${cor.hex2}`
                  : `${cor.nome} - ${cor.hex1}`
              }
            />
          )}
          {!cor.hex1 && !cor.hex2 && (
            <div
              className="w-6 h-6 rounded-full border-2 border-gray-300 bg-gray-200"
              title={cor.nome}
            />
          )}
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm text-primary dark:text-white">
            {cor.nome}
          </div>
          {isEditing ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="number"
                value={novoEstoque}
                onChange={(e) => setNovoEstoque(e.target.value)}
                className="w-20 px-2 py-1 text-xs border border-primary/20 rounded"
                min="0"
              />
              <button
                onClick={handleSaveEstoque}
                className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
              >
                ✓
              </button>
              <button
                onClick={handleCancel}
                className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="text-xs text-primary/60 dark:text-white/60">
              {cor.quantidadeEstoque} unidades
              <button
                onClick={() => setIsEditing(true)}
                className="ml-2 text-accent hover:text-accent/80"
                title="Editar estoque"
              >
                ✏️
              </button>
            </div>
          )}
        </div>
        {/* 🔹 Temporariamente removido - botão de exclusão de cor */}
        {/*
        <button
          onClick={handleDeleteClick}
          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
          title="Deletar cor"
        >
          <span className="material-symbols-outlined text-sm">delete</span>
        </button>
        */}
      </div>

      {/* Imagens da cor */}
      {cor.imagens.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-3">
          {cor.imagens.map((imagem) => (
            <div key={imagem.id} className="relative">
              <img
                src={`${getBaseURL()}${imagem.url}`}
                alt={cor.nome}
                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling?.classList.remove(
                    "hidden"
                  );
                }}
              />
              <div className="hidden w-16 h-16 rounded-lg bg-gray-200 dark:bg-primary/20 items-center justify-center">
                <span className="material-symbols-outlined text-gray-400 text-sm">
                  image
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🔹 Temporariamente removido - Dialog de confirmação para exclusão de cor */}
      {/*
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Excluir Cor"
        message={`Tem certeza que deseja excluir a cor "${cor.nome}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
      */}
    </div>
  );
}
