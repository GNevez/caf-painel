"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Toaster, toast } from "sonner";
import bgLogin from "@/assets/bannerLogin.png";
import { useAuth } from "@/hooks/useAuth";


// 1. Definindo o schema de validação com Zod
const loginSchema = z.object({
  email: z
    .string()
    .nonempty("O email é obrigatório")
    .email({ message: "Por favor, insira um email válido" }),
  senha: z
    .string()
    .nonempty("A senha é obrigatória")
    .min(6, { message: "A senha deve ter no mínimo 6 caracteres" }),
});

// Extraindo o tipo dos dados do formulário a partir do schema
type LoginFormData = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const { login, isLoading } = useAuth();
  const [showSenha, setShowSenha] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema), 
  });

  const onSubmit = async (data: LoginFormData) => {
    await login(data);
  };

  return (
    <>
      {/* 4. Adicionando o componente Toaster para renderizar as notificações */}
      <Toaster richColors position="top-right" />
      <div className="flex h-screen w-full font-display">
        <div
          className="hidden md:block md:w-1/2 bg-cover bg-center h-full"
          style={{
            backgroundImage: `url(${bgLogin.src})`,
          }}
        ></div>

        <div className="w-full md:w-1/2 flex items-center justify-center bg-background-light dark:bg-background-dark p-8 sm:p-12">
          <div className="w-full max-w-md">
            <h1 className="text-3xl font-light text-background-dark dark:text-background-light mb-2">
              Admin Login
            </h1>
            <p className="text-text-light dark:text-text-dark mb-2">
              Acesse o painel de controle
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-6">
                <label
                  htmlFor="email"
                  className="block text-sm font-light text-text-light dark:text-text-dark mb-2"
                >
                  Email ou Usuário
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="seuemail@exemplo.com"
                  className={`w-full px-4 py-3 bg-background-light dark:bg-background-dark border ${
                    errors.email
                      ? "border-red-500"
                      : "border-input-border-light dark:border-input-border-dark"
                  } rounded-lg focus:ring-primary focus:border-primary text-background-dark dark:text-background-light placeholder-text-light dark:placeholder-text-dark`}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="mb-6">
                <label
                  htmlFor="senha"
                  className="block text-sm font-light text-text-light dark:text-text-dark mb-2"
                >
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="senha"
                    type={showSenha ? "text" : "password"}
                    {...register("senha")}
                    placeholder="********"
                    className={`w-full px-4 py-3 pr-12 bg-background-light dark:bg-background-dark border ${
                      errors.senha
                        ? "border-red-500"
                        : "border-input-border-light dark:border-input-border-dark"
                    } rounded-lg focus:ring-primary focus:border-primary text-background-dark dark:text-background-light placeholder-text-light dark:placeholder-text-dark`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSenha(!showSenha)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-light dark:text-text-dark hover:text-background-dark dark:hover:text-background-light transition-colors duration-200"
                  >
                    {showSenha ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.senha && (
                  <p className="mt-1 text-sm text-red-500">{errors.senha.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full cursor-pointer bg-accent font-medium py-3 px-4 rounded-lg hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-offset-background-dark transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Entrando..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
