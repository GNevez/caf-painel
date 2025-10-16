"use client";
import { useRef, useState } from "react";
import React from "react";

interface ImageInputProps {
  label?: string;
  onChangeFile: (file: File | null) => void;
  showRemoveButton?: boolean;
  existingImageUrl?: string;
}

export function ImageInput({
  label,
  onChangeFile,
  showRemoveButton = false,
  existingImageUrl,
}: ImageInputProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setPreview(fileUrl);
      setCurrentFile(file);
      onChangeFile(file);
    }
  };

  const handleRemoveImage = () => {
    setPreview("");
    setCurrentFile(null);
    onChangeFile(null);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
    // Limpar a imagem existente também
    if (existingImageUrl) {
      onChangeFile(null);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-bold w-fit text-primary bg-accent px-2 py-1 rounded-lg">
          {label}
        </label>
      )}

      <div className="relative">
        <div
          className="h-24 w-full rounded-lg bg-white dark:bg-primary/10 flex items-center justify-center border border-dashed border-primary/20 dark:border-white/20 cursor-pointer hover:bg-accent/5"
          onClick={() => fileRef.current?.click()}
        >
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="h-full w-full object-cover rounded-lg"
              onError={() => setPreview("")}
            />
          ) : existingImageUrl ? (
            <img
              src={existingImageUrl}
              alt="Imagem existente"
              className="h-full w-full object-cover rounded-lg"
              onError={() => {
                // Se a imagem existente falhar ao carregar, mostrar ícone
              }}
            />
          ) : (
            <span className="material-symbols-outlined text-white/80 drop-shadow-lg">
              photo_camera
            </span>
          )}
        </div>
        {showRemoveButton && (preview || existingImageUrl) && (
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute -top-2 -right-2 bg-red-500 cursor-pointer text-white rounded-full h-6 w-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}