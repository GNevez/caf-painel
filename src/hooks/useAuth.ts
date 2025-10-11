import { useState } from "react";
import { toast } from "sonner"; 
import { apiRequest } from "@/lib/api";
import { useRouter } from "next/navigation";

interface LoginCredentials {
  email: string;
  senha: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  id: string;
  email: string;
  nome: string;
  role: string;
  token?: string;
}

const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof window !== "undefined") {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  }
};

const deleteCookie = (name: string) => {
  if (typeof window !== "undefined") {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
};

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await apiRequest.post<AuthResponse>(
        "/api/Auth/login",
        credentials
      );

      const data = response.data;
      console.log("Resposta do login:", data);

      // Verifica se o usuário tem permissão de administrador
      if (data.role !== "Administrador") {
        toast.error(
          "Acesso negado. Apenas administradores podem acessar este painel."
        );
        return;
      }

      // Se o backend retornar o token na resposta, salva no cookie
      if (data.token) {
        setCookie("auth_token", data.token, 7); // 7 dias
        console.log("Token salvo no cookie");
      }

      toast.success("Login realizado com sucesso!");
      router.push("/admin/dashboard");
    } catch (error: any) {
      console.error("Erro na requisição de login:", error);

      // Tratamento específico de erros
      if (error.response?.status === 401) {
        toast.error("Credenciais inválidas. Verifique seu email e senha.");
      } else if (error.response?.status === 403) {
        toast.error("Acesso negado. Verifique suas permissões.");
      } else if (error.response?.status >= 500) {
        toast.error("Erro interno do servidor. Tente novamente mais tarde.");
      } else if (error.code === "NETWORK_ERROR" || !error.response) {
        toast.error(
          "Erro de conexão. Verifique sua internet e tente novamente."
        );
      } else {
        // Usa a mensagem do backend se disponível, senão usa uma genérica
        const errorMessage =
          error.response?.data?.message || "Erro inesperado. Tente novamente.";
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Tenta fazer logout no backend
      await apiRequest.post("/api/Auth/logout");
    } catch (e) {
      console.error(
        "API de logout falhou, limpando dados locais mesmo assim.",
        e
      );
    } finally {
      // Remove o token do cookie
      deleteCookie("auth_token");
      toast.success("Logout realizado com sucesso!");
      router.push("/");
    }
  };

  return {
    login,
    logout,
    isLoading,
  };
};