"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImageInput } from "@/components/products/ImageInput";
import { useCategoriaOperations } from "@/hooks/useCategoriaOperations";
import { getBaseURL } from "@/lib/api";

const editCategoriaSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  titulo: z.string().optional(),
  mensagem: z.string().optional(),
  banner: z.any().optional(),
});

type EditCategoriaSchema = z.infer<typeof editCategoriaSchema>;

interface EditCategoriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categoria: any;
}

export const EditCategoriaModal = ({
  isOpen,
  onClose,
  onSuccess,
  categoria,
}: EditCategoriaModalProps) => {
  const { updateCategoria, isLoading } = useCategoriaOperations();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<EditCategoriaSchema>({
    resolver: zodResolver(editCategoriaSchema),
    mode: "onChange",
  });

  const bannerFile = watch("banner");

  // Preencher o formulário quando a categoria mudar
  useEffect(() => {
    if (categoria && isOpen) {
      setValue("nome", categoria.nome || "");
      setValue("titulo", categoria.titulo || "");
      setValue("mensagem", categoria.mensagem || "");
    }
  }, [categoria, isOpen, setValue]);

  const onSubmit = async (data: EditCategoriaSchema) => {
    try {
      const success = await updateCategoria(categoria.id, {
        nome: data.nome,
        titulo: data.titulo,
        mensagem: data.mensagem,
        banner: data.banner,
      });

      if (success) {
        onSuccess();
        onClose();
        reset();
      }
    } catch (err) {
      // Erro já é tratado no hook
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-primary rounded-xl shadow-xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-primary dark:text-secondary">
              Editar Categoria
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-primary/10 dark:hover:bg-secondary/10 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-primary dark:text-secondary">
                close
              </span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Informações Básicas */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary dark:text-white">
                Informações Básicas
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nome */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-primary dark:text-white">
                    Nome da Categoria *
                  </label>
                  <input
                    {...register("nome")}
                    type="text"
                    className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    placeholder="Ex: Óculos de Sol"
                  />
                  {errors.nome && (
                    <span className="text-red-500 text-xs">
                      {errors.nome.message}
                    </span>
                  )}
                </div>

                {/* Título */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-primary dark:text-white">
                    Título
                  </label>
                  <input
                    {...register("titulo")}
                    type="text"
                    className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    placeholder="Ex: Coleção Verão 2024"
                  />
                  {errors.titulo && (
                    <span className="text-red-500 text-xs">
                      {errors.titulo.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Mensagem */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-primary dark:text-white">
                  Mensagem
                </label>
                <textarea
                  {...register("mensagem")}
                  rows={3}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-3 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  placeholder="Ex: Descubra nossa nova coleção de óculos de sol"
                />
                {errors.mensagem && (
                  <span className="text-red-500 text-xs">
                    {errors.mensagem.message}
                  </span>
                )}
              </div>
            </div>

            {/* Banner */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary dark:text-white">
                Banner da Categoria
              </h3>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-primary dark:text-white">
                  Imagem do Banner
                </label>
                <ImageInput
                  onChangeFile={(file) => setValue("banner", file)}
                  existingImageUrl={
                    categoria?.banner
                      ? `${getBaseURL()}${categoria.banner}`
                      : undefined
                  }
                  showRemoveButton={true}
                />
                {errors.banner?.message && (
                  <span className="text-red-500 text-xs">
                    {String(errors.banner.message)}
                  </span>
                )}
              </div>
            </div>

            {/* Botões */}
            <div className="flex justify-end gap-3 pt-4 border-t border-primary/10 dark:border-secondary/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-primary dark:text-secondary border border-primary/20 dark:border-secondary/20 rounded-lg hover:bg-primary/5 dark:hover:bg-secondary/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Atualizando..." : "Atualizar Categoria"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
