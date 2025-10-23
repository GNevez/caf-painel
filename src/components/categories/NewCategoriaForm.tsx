"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { ImageInput } from "../products/ImageInput";
import { VideoInput } from "./VideoInput";
import { useCategoriaSubmit, VideoData } from "@/hooks/useCategoriaSubmit";
import toast from "react-hot-toast";

// Schema de validação para vídeo
const videoSchema = z.object({
  titulo: z.string().min(1, "Título é obrigatório"),
  descricao: z.string().optional(),
  file: z.any().refine((file) => file instanceof File, "Arquivo de vídeo é obrigatório"),
  thumbnail: z.any().optional(),
  duracao: z.number().min(0, "Duração deve ser positiva"),
  ordem: z.number().min(1, "Ordem deve ser maior que 0"),
});

// Schema de validação para categoria
const categoriaSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  titulo: z.string().optional(),
  mensagem: z.string().optional(),
  banner: z.any().optional(),
  videos: z.array(videoSchema).max(3, "Máximo 3 vídeos por categoria").optional(),
});

type CategoriaSchema = z.infer<typeof categoriaSchema>;

interface NewCategoriaFormProps {
  onSuccess?: () => void;
  onClose: () => void;
}

export function NewCategoriaForm({ onSuccess, onClose }: NewCategoriaFormProps) {
  const [videos, setVideos] = useState<Array<{
    titulo: string;
    descricao?: string;
    file?: File;
    thumbnail?: File;
    duracao: number;
    ordem: number;
  }>>([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CategoriaSchema>({
    resolver: zodResolver(categoriaSchema),
    mode: "onChange"
  });

  const { submitCategoria, isLoading, error, success, clearMessages } = useCategoriaSubmit();

  const addVideo = () => {
    if (videos.length < 3) {
      const newVideo = {
        titulo: "",
        descricao: "",
        file: undefined,
        thumbnail: undefined,
        duracao: 0,
        ordem: videos.length + 1,
      };
      setVideos([...videos, newVideo]);
    }
  };

  const removeVideo = (index: number) => {
    setVideos(videos.filter((_, i) => i !== index));
  };

  const handleVideoChange = (index: number, field: string, value: any) => {
    setVideos(videos.map((video, i) => 
      i === index ? { ...video, [field]: value } : video
    ));
  };

  const onSubmit = async (data: CategoriaSchema) => {
    try {
      await submitCategoria({
        nome: data.nome,
        titulo: data.titulo,
        mensagem: data.mensagem,
        banner: data.banner?.file,
        videos: videos
      });

      // Mostrar toast de sucesso diretamente
      toast.success("Categoria criada com sucesso!");
      
      onSuccess?.();
      onClose();
    } catch (err) {
      // Erro já é tratado no hook
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-primary rounded-xl shadow-xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-primary dark:text-white">
              Nova Categoria
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-primary/70 hover:text-primary dark:text-secondary/70 dark:hover:text-secondary"
            >
              <span className="material-symbols-outlined">close</span>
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
                    <span className="text-red-500 text-xs">{errors.nome.message}</span>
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
                  onChangeFile={(file: File | null) => {
                    if (file) {
                      setValue("banner", { file });
                    } else {
                      setValue("banner", undefined);
                    }
                  }}
                />
              </div>
            </div>

            {/* Vídeos */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-primary dark:text-white">
                  Vídeos da Categoria
                </h3>
                <button
                  type="button"
                  onClick={addVideo}
                  disabled={videos.length >= 3}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-accent border border-accent rounded-lg hover:bg-accent/10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined">add</span>
                  Adicionar Vídeo ({videos.length}/3)
                </button>
              </div>
              
              {videos.length === 0 && (
                <div className="text-center py-8 text-primary/60 dark:text-secondary/60">
                  <span className="material-symbols-outlined text-4xl mb-2 block">video_library</span>
                  <p>Nenhum vídeo adicionado</p>
                  <p className="text-sm">Clique em "Adicionar Vídeo" para começar</p>
                </div>
              )}

              {videos.map((video, index) => (
                <VideoInput
                  key={index}
                  index={index}
                  video={video}
                  onChange={handleVideoChange}
                  onRemove={removeVideo}
                  showRemove={videos.length > 0}
                />
              ))}
            </div>

            {/* Mensagens de Erro */}
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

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
                {isLoading ? "Salvando..." : "Salvar Categoria"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
