import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "@/lib/api";
import type {
  PrePostagem,
  PrePostagemPaginado,
  PrePostagemFiltro,
  CriarPrePostagemDto,
  Rastreamento,
  SuspenderEntregaDto,
  SuspenderEntregaResponse,
  ServicoCorreios,
  PrePostagemCorreiosFiltro,
  PrePostagemCorreiosPaginado,
  PrePostagemPostadaDetalhes,
  GerarRotuloRangeRequest,
  GerarRotuloLoteAsyncRequest,
  GerarRotuloRegistradoAsyncRequest,
  GerarRotuloResponse,
  RotuloSalvo,
  RotulosPaginado,
  RotulosFiltro,
} from "@/interfaces/correios";

export function usePrePostagens(filtro: PrePostagemFiltro = {}) {
  const [data, setData] = useState<PrePostagemPaginado | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrePostagens = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filtro.pageNumber) params.append("pageNumber", filtro.pageNumber.toString());
      if (filtro.pageSize) params.append("pageSize", filtro.pageSize.toString());
      if (filtro.status !== undefined) params.append("status", filtro.status.toString());
      if (filtro.dataInicio) params.append("dataInicio", filtro.dataInicio);
      if (filtro.dataFim) params.append("dataFim", filtro.dataFim);

      const response = await apiRequest.get<PrePostagemPaginado>(
        `/api/Correios/prepostagens?${params.toString()}`
      );
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Erro ao carregar pré-postagens");
    } finally {
      setIsLoading(false);
    }
  }, [filtro.pageNumber, filtro.pageSize, filtro.status, filtro.dataInicio, filtro.dataFim]);

  useEffect(() => {
    fetchPrePostagens();
  }, [fetchPrePostagens]);

  return { data, isLoading, error, refetch: fetchPrePostagens };
}

// Hook para criar pré-postagem
export function useCriarPrePostagem() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const criarPrePostagem = async (dto: CriarPrePostagemDto): Promise<PrePostagem | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<PrePostagem>("/api/Correios/prepostagens", dto);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao criar pré-postagem";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const criarPrePostagensLote = async (dtos: CriarPrePostagemDto[]): Promise<{
    sucesso: PrePostagem[];
    erros: { pedidoId: number; erro: string }[];
  } | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<{
        sucesso: PrePostagem[];
        erros: { pedidoId: number; erro: string }[];
        totalSucesso: number;
        totalErros: number;
      }>("/api/Correios/prepostagens/lote", dtos);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao criar pré-postagens";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { criarPrePostagem, criarPrePostagensLote, isLoading, error };
}

// Hook para cancelar pré-postagem
export function useCancelarPrePostagem() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelarPrePostagem = async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      await apiRequest.delete(`/api/Correios/prepostagens/${id}`);
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao cancelar pré-postagem";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { cancelarPrePostagem, isLoading, error };
}

// Hook para rastreamento
export function useRastreamento() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Rastreamento | null>(null);

  const rastrear = async (codigo: string): Promise<Rastreamento | null> => {
    setIsLoading(true);
    setError(null);
    setResultado(null);

    try {
      const response = await apiRequest.get<Rastreamento>(
        `/api/Correios/rastreamento/${codigo.toUpperCase()}`
      );
      setResultado(response.data);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao rastrear objeto";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const rastrearMultiplos = async (codigos: string[]): Promise<Rastreamento[]> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<Rastreamento[]>(
        "/api/Correios/rastreamento/lote",
        codigos.map((c) => c.toUpperCase())
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao rastrear objetos";
      setError(errorMsg);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return { rastrear, rastrearMultiplos, resultado, isLoading, error };
}

// Hook para suspensão de entrega
export function useSuspenderEntrega() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suspender = async (dto: SuspenderEntregaDto): Promise<SuspenderEntregaResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<SuspenderEntregaResponse>(
        "/api/Correios/suspender",
        dto
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.mensagem || err.response?.data?.error || err.message || "Erro ao suspender entrega";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const reativar = async (codigo: string): Promise<SuspenderEntregaResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<SuspenderEntregaResponse>(
        `/api/Correios/reativar/${codigo.toUpperCase()}`
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.mensagem || err.response?.data?.error || err.message || "Erro ao reativar entrega";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { suspender, reativar, isLoading, error };
}

// Hook para serviços disponíveis
export function useServicosCorreios() {
  const [servicos, setServicos] = useState<ServicoCorreios[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServicos = async () => {
      try {
        const response = await apiRequest.get<ServicoCorreios[]>("/api/Correios/servicos");
        setServicos(response.data);
      } catch (err: any) {
        setError(err.response?.data?.error || err.message || "Erro ao carregar serviços");
      } finally {
        setIsLoading(false);
      }
    };

    fetchServicos();
  }, []);

  return { servicos, isLoading, error };
}

// Hook para atualizar status das pré-postagens
export function useAtualizarStatusPrePostagens() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const atualizarStatus = async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      await apiRequest.post("/api/Correios/atualizar-status");
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao atualizar status";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { atualizarStatus, isLoading, error };
}

// Hook para pedidos pendentes de postagem (pedidos em separação sem pré-postagem)
export function usePedidosPendentesPostagem() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedidos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Buscar pedidos em separação (status = 1)
      const response = await apiRequest.get<{
        items: any[];
        totalCount: number;
      }>("/api/Pedido/status/1?pageSize=100");
      
      // Filtrar apenas pedidos que não tem código de rastreamento ainda
      const pedidosSemRastreamento = response.data.items.filter(
        (p: any) => !p.codigoRastreamento
      );
      
      setPedidos(pedidosSemRastreamento);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Erro ao carregar pedidos");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPedidos();
  }, [fetchPedidos]);

  return { pedidos, isLoading, error, refetch: fetchPedidos };
}

// ============== Hooks para API Correios v2 ==============

// Hook para listar pré-postagens diretamente da API Correios (v2)
export function usePrePostagensCorreios(filtro: PrePostagemCorreiosFiltro = {}) {
  const [data, setData] = useState<PrePostagemCorreiosPaginado | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrePostagens = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filtro.id) params.append("id", filtro.id);
      if (filtro.codigoObjeto) params.append("codigoObjeto", filtro.codigoObjeto);
      if (filtro.idCorreios) params.append("idCorreios", filtro.idCorreios);
      if (filtro.status) params.append("status", filtro.status);
      if (filtro.tipoObjeto) params.append("tipoObjeto", filtro.tipoObjeto);
      if (filtro.dataInicialCriacaoPrePostagem) params.append("dataInicialCriacaoPrePostagem", filtro.dataInicialCriacaoPrePostagem);
      if (filtro.dataFinalCriacaoPrePostagem) params.append("dataFinalCriacaoPrePostagem", filtro.dataFinalCriacaoPrePostagem);
      if (filtro.page !== undefined) params.append("page", filtro.page.toString());
      if (filtro.size !== undefined) params.append("size", filtro.size.toString());

      const response = await apiRequest.get<PrePostagemCorreiosPaginado>(
        `/api/Correios/prepostagens-correios?${params.toString()}`
      );
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Erro ao carregar pré-postagens da API Correios");
    } finally {
      setIsLoading(false);
    }
  }, [
    filtro.id,
    filtro.codigoObjeto,
    filtro.idCorreios,
    filtro.status,
    filtro.tipoObjeto,
    filtro.dataInicialCriacaoPrePostagem,
    filtro.dataFinalCriacaoPrePostagem,
    filtro.page,
    filtro.size,
  ]);

  return { data, isLoading, error, refetch: fetchPrePostagens };
}

// Hook para consultar detalhes de pré-postagem postada
export function useConsultarPrePostagemPostada() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detalhes, setDetalhes] = useState<PrePostagemPostadaDetalhes | null>(null);

  const consultar = async (codigoObjeto: string): Promise<PrePostagemPostadaDetalhes | null> => {
    setIsLoading(true);
    setError(null);
    setDetalhes(null);

    try {
      const response = await apiRequest.get<PrePostagemPostadaDetalhes>(
        `/api/Correios/prepostagens-correios/postada/${codigoObjeto.toUpperCase()}`
      );
      setDetalhes(response.data);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao consultar pré-postagem";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { consultar, detalhes, isLoading, error };
}

// Hook para cancelar pré-postagem via API Correios
export function useCancelarPrePostagemCorreios() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelar = async (idPrePostagem: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      await apiRequest.delete(`/api/Correios/prepostagens-correios/${idPrePostagem}`);
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao cancelar pré-postagem";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { cancelar, isLoading, error };
}

// ============== Hooks para Rótulos ==============

// Hook para geração de rótulos
export function useRotulos() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar rótulos por range (etiquetas virgens)
  const gerarRotuloRange = async (request: GerarRotuloRangeRequest): Promise<GerarRotuloResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<GerarRotuloResponse>(
        "/api/Correios/rotulos/range",
        request
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao gerar rótulos";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar rótulos em lote assíncrono (objetos simples)
  const gerarRotuloLoteAsync = async (request: GerarRotuloLoteAsyncRequest): Promise<GerarRotuloResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<GerarRotuloResponse>(
        "/api/Correios/rotulos/lote-assincrono",
        request
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao gerar rótulos em lote";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar rótulos assíncrono (objetos registrados)
  const gerarRotuloRegistrado = async (request: GerarRotuloRegistradoAsyncRequest): Promise<GerarRotuloResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.post<GerarRotuloResponse>(
        "/api/Correios/rotulos/registrado-assincrono",
        request
      );
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao gerar rótulos registrados";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Consultar rótulo assíncrono pelo ID do recibo
  const consultarRotulo = async (
    idRecibo: string,
    contexto?: {
      idPedido?: number;
      idAtendimento?: string;
      codigosObjeto?: string[];
      idsPrePostagem?: string[];
      observacao?: string;
      tipoRotulo?: string;
      formatoRotulo?: string;
    }
  ): Promise<GerarRotuloResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Montar query params com o contexto
      const params = new URLSearchParams();
      if (contexto?.idPedido) params.append("idPedido", contexto.idPedido.toString());
      if (contexto?.idAtendimento) params.append("idAtendimento", contexto.idAtendimento);
      if (contexto?.codigosObjeto) params.append("codigosObjeto", JSON.stringify(contexto.codigosObjeto));
      if (contexto?.idsPrePostagem) params.append("idsPrePostagem", JSON.stringify(contexto.idsPrePostagem));
      if (contexto?.observacao) params.append("observacao", contexto.observacao);
      if (contexto?.tipoRotulo) params.append("tipoRotulo", contexto.tipoRotulo);
      if (contexto?.formatoRotulo) params.append("formatoRotulo", contexto.formatoRotulo);

      const queryString = params.toString();
      const url = `/api/Correios/rotulos/recibo/${idRecibo}${queryString ? `?${queryString}` : ""}`;

      const response = await apiRequest.get<GerarRotuloResponse | Blob>(
        url,
        { responseType: "blob" }
      );
      
      // Verificar se a resposta é um PDF (Blob)
      if (response.data instanceof Blob && response.data.type === "application/pdf") {
        return {
          sucesso: true,
          idRecibo,
          pdfBlob: response.data,
          mensagem: "Rótulo pronto para download"
        };
      }
      
      // Se não é blob, é JSON
      return response.data as GerarRotuloResponse;
    } catch (err: any) {
      // Se retornou 202, ainda está processando
      if (err.response?.status === 202) {
        return {
          sucesso: false,
          idRecibo,
          mensagem: err.response?.data?.mensagem || "Rótulo ainda em processamento. Aguarde alguns segundos."
        };
      }
      const errorMsg = err.response?.data?.mensagem || err.message || "Erro ao consultar rótulo";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Helper para baixar PDF do resultado
  const baixarPdf = (response: GerarRotuloResponse, nomeArquivo: string = "rotulo.pdf") => {
    // Se temos Blob direto
    if (response.pdfBlob) {
      const url = window.URL.createObjectURL(response.pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return;
    }

    if (response.pdfBytes) {
      // Se temos bytes do PDF (base64)
      const byteCharacters = atob(response.pdfBytes);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } else if (response.urlRotulo) {
      // Se temos URL do rótulo, abrir em nova aba
      window.open(response.urlRotulo, "_blank");
    }
  };

  return {
    gerarRotuloRange,
    gerarRotuloLoteAsync,
    gerarRotuloRegistrado,
    consultarRotulo,
    baixarPdf,
    isLoading,
    error,
  };
}

// ============== Hooks para Rótulos Salvos ==============

// Hook para listar rótulos salvos
export function useRotulosSalvos(filtro: RotulosFiltro = {}) {
  const [data, setData] = useState<RotulosPaginado | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRotulos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filtro.pageNumber !== undefined) params.append("pageNumber", filtro.pageNumber.toString());
      if (filtro.pageSize !== undefined) params.append("pageSize", filtro.pageSize.toString());
      if (filtro.busca) params.append("busca", filtro.busca);
      if (filtro.dataInicio) params.append("dataInicio", filtro.dataInicio);
      if (filtro.dataFim) params.append("dataFim", filtro.dataFim);

      const response = await apiRequest.get<RotulosPaginado>(
        `/api/Rotulos?${params.toString()}`
      );
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Erro ao carregar rótulos");
    } finally {
      setIsLoading(false);
    }
  }, [filtro.pageNumber, filtro.pageSize, filtro.busca, filtro.dataInicio, filtro.dataFim]);

  return { data, isLoading, error, refetch: fetchRotulos };
}

// Hook para baixar rótulo salvo
export function useBaixarRotuloSalvo() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baixar = async (id: number, nomeArquivo: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest.get(`/api/Rotulos/${id}/download`, {
        responseType: "blob",
      });

      // Criar link para download
      const url = window.URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao baixar rótulo";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { baixar, isLoading, error };
}

// Hook para deletar rótulo salvo
export function useDeletarRotuloSalvo() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deletar = async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      await apiRequest.delete(`/api/Rotulos/${id}`);
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Erro ao deletar rótulo";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { deletar, isLoading, error };
}
