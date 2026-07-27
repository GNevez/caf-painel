import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const { pathname } = request.nextUrl;

  // Se não tem token e está tentando acessar área admin, redireciona para home
  if (!token && pathname.startsWith('/admin')) {
    console.log("Token não encontrado, redirecionando para home");
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Se tem token, valida com o backend
  if (token && pathname.startsWith('/admin')) {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL;

      if (!baseURL) {
        console.error("NEXT_PUBLIC_API_URL não está definida");
        return NextResponse.redirect(new URL("/", request.url));
      }
      
      const validationEndpoint = `${baseURL}/api/Auth/validate`;
      
      console.log(`Validando token em: ${validationEndpoint}`);
      
      const response = await fetch(validationEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        console.log("Token inválido, redirecionando para home");
        const response = NextResponse.redirect(new URL("/", request.url));
        response.cookies.delete("auth_token");
        return response;
      }

      const userData = await response.json();
      console.log("Usuário validado:", userData);

      if (userData.role !== "Administrador") {
        console.log("Usuário não é administrador, redirecionando");
        const response = NextResponse.redirect(new URL("/", request.url));
        response.cookies.delete("auth_token");
        return response;
      }

      // Token válido e usuário é admin, permite acesso
      return NextResponse.next();
      
    } catch (error) {
      console.log("Falha na validação do token:", error);
      const response = NextResponse.redirect(new URL("/", request.url));
      response.cookies.delete("auth_token");
      return response;
    }
  }

  // Para outras rotas, permite acesso
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};