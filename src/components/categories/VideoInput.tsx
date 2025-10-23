"use client";
import { useState } from "react";

interface VideoInputProps {
  index: number;
  video: {
    titulo: string;
    descricao?: string;
    file?: File;
    thumbnail?: File;
    duracao: number;
    ordem: number;
  };
  onChange: (index: number, field: string, value: any) => void;
  onRemove: (index: number) => void;
  showRemove: boolean;
}

export function VideoInput({ index, video, onChange, onRemove, showRemove }: VideoInputProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-primary/20 dark:border-secondary/20 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-primary dark:text-white">
          Vídeo {index + 1}
        </h4>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent"
            title={isExpanded ? "Recolher" : "Expandir"}
          >
            <span className="material-symbols-outlined">
              {isExpanded ? "expand_less" : "expand_more"}
            </span>
          </button>
          {showRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="p-1 text-red-500 hover:text-red-700"
              title="Remover vídeo"
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Título */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary dark:text-white">
                Título do Vídeo *
              </label>
              <input
                type="text"
                value={video.titulo}
                onChange={(e) => onChange(index, "titulo", e.target.value)}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="Ex: Como usar nossos óculos"
              />
            </div>

            {/* Arquivo de Vídeo */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary dark:text-white">
                Arquivo de Vídeo *
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  onChange(index, "file", file);
                }}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {video.file && (
                <div className="text-xs text-green-600 dark:text-green-400">
                  ✓ {video.file.name} ({(video.file.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-primary dark:text-white">
              Descrição do Vídeo
            </label>
            <textarea
              value={video.descricao}
              onChange={(e) => onChange(index, "descricao", e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Breve descrição do vídeo..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Thumbnail */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary dark:text-white">
                Thumbnail (Imagem)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  onChange(index, "thumbnail", file);
                }}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {video.thumbnail && (
                <div className="text-xs text-green-600 dark:text-green-400">
                  ✓ {video.thumbnail.name} ({(video.thumbnail.size / 1024).toFixed(2)} KB)
                </div>
              )}
            </div>

            {/* Duração */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary dark:text-white">
                Duração (segundos)
              </label>
              <input
                type="number"
                value={video.duracao}
                onChange={(e) => onChange(index, "duracao", parseInt(e.target.value) || 0)}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="120"
                min="0"
              />
            </div>

            {/* Ordem */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary dark:text-white">
                Ordem de Exibição
              </label>
              <input
                type="number"
                value={video.ordem}
                onChange={(e) => onChange(index, "ordem", parseInt(e.target.value) || 1)}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="1"
                min="1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
