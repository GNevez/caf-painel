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
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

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
      toast.success(data.message || "Login realizado com sucesso!");

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      router.push("/admin/dashboard"); 
    } catch (error: any) {
      console.error("Erro na requisição de login:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Credenciais inválidas ou erro no servidor.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiRequest.post("/api/Auth/logout");
    } catch (e) {
      console.error(
        "API de logout falhou, limpando dados locais mesmo assim.",
        e
      );
    } finally {
      localStorage.removeItem("user");
      toast.success("Logout realizado com sucesso!");
      // Redireciona para a página de login
      router.push("/admin/login");
    }
  };

  const isAuthenticated = (): boolean => {
    if (typeof window === "undefined") {
      return false;
    }
    return !!localStorage.getItem("user");
  };

  const getCurrentUser = () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  };

  return {
    login,
    logout,
    isLoading,
    isAuthenticated,
    getCurrentUser,
  };
};