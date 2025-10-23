import { useState } from "react";
import { apiRequest } from "@/lib/api";

export interface VideoData {
  titulo: string;
  descricao?: string;
  file?: File;
  thumbnail?: File;
  duracao: number;
  ordem: number;
}

export interface CategoriaData {
  nome: string;
  titulo?: string;
  mensagem?: string;
  banner?: File;
  videos?: VideoData[];
}

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  banner?: string;
  titulo?: string;
  mensagem?: string;
  qtdProdutos?: number;
}

export function useCategoriaSubmit() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submitCategoria = async (data: CategoriaData) => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const formData = new FormData();
      formData.append('nome', data.nome);
      
      if (data.titulo) {
        formData.append('titulo', data.titulo);
      }
      
      if (data.mensagem) {
        formData.append('mensagem', data.mensagem);
      }
      
      if (data.banner) {
        formData.append('banner', data.banner);
      }

      // Processar vídeos
      if (data.videos && data.videos.length > 0) {
        data.videos.forEach((video, index) => {
          formData.append(`videos[${index}][titulo]`, video.titulo);
          formData.append(`videos[${index}][descricao]`, video.descricao || '');
          if (video.file) {
            formData.append(`videos[${index}][file]`, video.file);
          }
          if (video.thumbnail) {
            formData.append(`videos[${index}][thumbnail]`, video.thumbnail);
          }
          formData.append(`videos[${index}][duracao]`, video.duracao.toString());
          formData.append(`videos[${index}][ordem]`, video.ordem.toString());
        });
      }

      console.log("📋 Enviando dados da categoria:", {
        nome: data.nome,
        titulo: data.titulo,
        mensagem: data.mensagem,
        hasBanner: !!data.banner,
        videosCount: data.videos?.length || 0
      });

      const response = await apiRequest.post('/api/Categoria', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log("✅ Categoria criada com sucesso:", response.data);
      setSuccess("Categoria criada com sucesso!");
      
      return response.data;
    } catch (err: any) {
      console.error("❌ Erro ao criar categoria:", err);
      const errorMessage = err.response?.data?.message || err.message || "Erro ao criar categoria";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return {
    submitCategoria,
    isLoading,
    error,
    success,
    clearMessages
  };
}
