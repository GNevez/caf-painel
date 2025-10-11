import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Configuração de URLs baseada no ambiente usando variáveis de ambiente
const getBaseURL = (): string => {
  // Verifica se está em desenvolvimento
  if (process.env.NODE_ENV === 'development') {
    return process.env.NEXT_PUBLIC_API_URL_DEV || 'http://localhost:5006';
  }
  
  // Para produção
  return process.env.NEXT_PUBLIC_API_URL_PROD || 'https://chaseaflare.com.br';
};

console.log(getBaseURL());

// Instância customizada do axios
const apiClient: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || "10000"),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

// Interceptor para requisições
apiClient.interceptors.request.use(
  (config) => {
    // Adiciona token de autenticação se disponível
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log das requisições em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Interceptor para respostas
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log das respostas em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    
    return response;
  },
  (error) => {
    // Log de erros em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ API Error:', error.response?.status, error.response?.data);
    }
    
    // Tratamento de erros específicos
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Opcional: redirecionar para login
      // window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export const apiRequest = {
  get: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.get(url, config),

  post: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.post(url, data, config),

  put: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.put(url, data, config),

  delete: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.delete(url, config),

  patch: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.patch(url, data, config),
};

// Exporta também a instância para casos específicos
export default apiClient;
