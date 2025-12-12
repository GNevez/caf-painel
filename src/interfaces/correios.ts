// Status da pré-postagem
export enum StatusPrePostagem {
  Pendente = 0,
  Gerada = 1,
  Postada = 2,
  EmTransito = 3,
  Entregue = 4,
  Devolvido = 5,
  Cancelada = 6,
  Erro = 7,
}

export const StatusPrePostagemLabels: Record<StatusPrePostagem, string> = {
  [StatusPrePostagem.Pendente]: "Pendente",
  [StatusPrePostagem.Gerada]: "Gerada",
  [StatusPrePostagem.Postada]: "Postada",
  [StatusPrePostagem.EmTransito]: "Em Trânsito",
  [StatusPrePostagem.Entregue]: "Entregue",
  [StatusPrePostagem.Devolvido]: "Devolvido",
  [StatusPrePostagem.Cancelada]: "Cancelada",
  [StatusPrePostagem.Erro]: "Erro",
};

export const StatusPrePostagemColors: Record<StatusPrePostagem, string> = {
  [StatusPrePostagem.Pendente]: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  [StatusPrePostagem.Gerada]: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  [StatusPrePostagem.Postada]: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400",
  [StatusPrePostagem.EmTransito]: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  [StatusPrePostagem.Entregue]: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  [StatusPrePostagem.Devolvido]: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  [StatusPrePostagem.Cancelada]: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
  [StatusPrePostagem.Erro]: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

// Destinatário
export interface Destinatario {
  nome?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
}

// Pré-postagem
export interface PrePostagem {
  id: number;
  pedidoId: number;
  codigoPedido?: string;
  clienteNome?: string;
  codigoRastreamento?: string;
  idPrePostagem?: string;
  numeroEtiqueta?: string;
  codigoServico: string;
  nomeServico: string;
  peso: number;
  altura: number;
  largura: number;
  comprimento: number;
  valorDeclarado?: number;
  status: StatusPrePostagem;
  statusNome: string;
  dataCriacao: string;
  dataPostagem?: string;
  dataEntrega?: string;
  observacoes?: string;
  mensagemErro?: string;
  destinatario?: Destinatario;
}

export interface PrePostagemPaginado {
  items: PrePostagem[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface CriarPrePostagemDto {
  pedidoId: number;
  codigoServico?: string;
  peso?: number;
  altura?: number;
  largura?: number;
  comprimento?: number;
  valorDeclarado?: number;
}

// Rastreamento
export interface EventoRastreamento {
  dataHora: string;
  descricao?: string;
  tipo?: string;
  unidade?: string;
  cidade?: string;
  uf?: string;
}

export interface Rastreamento {
  codigoObjeto: string;
  tipoPostal?: string;
  eventos: EventoRastreamento[];
  mensagem?: string;
}

// Suspensão de entrega
export interface SuspenderEntregaDto {
  codigoRastreamento: string;
  motivo: string;
}

export interface SuspenderEntregaResponse {
  sucesso: boolean;
  mensagem?: string;
  codigoRastreamento?: string;
  dataSuspensao?: string;
}

// Serviços dos Correios
export interface ServicoCorreios {
  codigo: string;
  nome: string;
  descricao: string;
}

// Token
export interface CorreiosToken {
  token?: string;
  expira?: string;
  cartaoPostagem?: string;
  contrato?: string;
}

// Filtros
export interface PrePostagemFiltro {
  pageNumber?: number;
  pageSize?: number;
  status?: StatusPrePostagem;
  dataInicio?: string;
  dataFim?: string;
}

// Pedidos pendentes (para pré-postagem)
export interface PedidoPendente {
  id: number;
  codigoPedido: string;
  clienteNome: string;
  endereco: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
  };
  totalPedido: number;
  dataPedido: string;
}

// ============== DTOs para API Correios v2 ==============

// Filtro para listagem de pré-postagens da API Correios (v2/prepostagens)
export interface PrePostagemCorreiosFiltro {
  id?: string;
  codigoObjeto?: string;
  eTicket?: string;
  codigoEstampa2D?: string;
  idCorreios?: string;
  status?: string;
  logisticaReversa?: string;
  tipoObjeto?: string;
  modalidadePagamento?: string;
  objetoCargo?: string;
  dataInicialCriacaoPrePostagem?: string;
  dataFinalCriacaoPrePostagem?: string;
  page?: number;
  size?: number;
}

// Endereço retornado pela API Correios
export interface EnderecoCorreios {
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
}

// Remetente/Destinatário da API Correios
export interface RemetenteDestinatario {
  nome?: string;
  cpfCnpj?: string;
  email?: string;
  telefone?: string;
  endereco?: EnderecoCorreios;
}

// Item de pré-postagem retornado pela API Correios
export interface PrePostagemCorreiosItem {
  id?: string;
  idCorreios?: string;
  codigoObjeto?: string;
  codigoServico?: string;
  status?: string;
  statusDescricao?: string;
  dataCriacao?: string;
  dataPostagem?: string;
  peso?: number;
  precoServico?: number;
  remetente?: RemetenteDestinatario;
  destinatario?: RemetenteDestinatario;
}

// Resposta paginada da API Correios (v2/prepostagens)
export interface PrePostagemCorreiosPaginado {
  itens: PrePostagemCorreiosItem[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  first: boolean;
  last: boolean;
}

// Serviço adicional
export interface ServicoAdicional {
  codigo?: string;
  nome?: string;
  valor?: number;
  valorDeclarado?: number;
}

// Item de declaração de conteúdo
export interface ItemDeclaracaoConteudo {
  conteudo?: string;
  quantidade?: string;
  valor?: string;
}

// Detalhes de uma pré-postagem postada
export interface PrePostagemPostadaDetalhes {
  codigoObjeto?: string;
  idPrePostagem?: string;
  codigoServico?: string;
  nomeServico?: string;
  status?: string;
  dataCriacao?: string;
  dataPostagem?: string;
  peso?: number;
  altura?: number;
  largura?: number;
  comprimento?: number;
  valorDeclarado?: number;
  precoServico?: number;
  precoPrePostagem?: number;
  numeroNotaFiscal?: string;
  numeroCartaoPostagem?: string;
  idAtendimento?: string;
  eticket?: string;
  dataEticket?: string;
  prazoPostagem?: string;
  modalidadePagamento?: number;
  remetente?: RemetenteDestinatario;
  destinatario?: RemetenteDestinatario;
  servicosAdicionais?: ServicoAdicional[];
  itensDeclaracao?: ItemDeclaracaoConteudo[];
  observacao?: string;
  respostaJson?: string;
}

// ============== DTOs para Rótulos ==============

// Request para geração de rótulos por range
export interface GerarRotuloRangeRequest {
  codigoServico: string;
  quantidade: number;
}

// Item para lote de pré-postagem
export interface ItemLotePrePostagem {
  idPrePostagem: string;
  codigoObjeto: string;
  sequencial: number;
}

// Request para geração de rótulos assíncronos em lote (objetos simples)
export interface GerarRotuloLoteAsyncRequest {
  idCorreios?: string;
  numeroCartaoPostagem?: string;
  tipoRotulo?: string; // P = Padrão
  formatoRotulo?: string; // ET = Etiqueta
  idAtendimento?: string;
  imprimeRemetente?: string; // S = Sim
  idsLotePrePostagem: ItemLotePrePostagem[];
  layoutImpressao?: string; // PADRAO
}

// Request para geração de rótulos assíncronos (objetos registrados)
export interface GerarRotuloRegistradoAsyncRequest {
  idPedido?: number;
  codigosObjeto: string[];
  idCorreios?: string;
  numeroCartaoPostagem?: string;
  tipoRotulo?: string; // P = Padrão
  formatoRotulo?: string; // ET = Etiqueta
  idAtendimento?: string;
  imprimeRemetente?: string; // S = Sim
  idsPrePostagem: string[];
  layoutImpressao?: string; // PADRAO
  observacao?: string;
}

// Resposta da geração de rótulos
export interface GerarRotuloResponse {
  sucesso: boolean;
  idRecibo?: string;
  urlRotulo?: string;
  pdfBytes?: string; // Base64
  pdfBlob?: Blob; // Blob direto do download
  mensagem?: string;
  
  // Contexto para repassar na consulta
  idPedido?: number;
  idAtendimento?: string;
  codigosObjeto?: string[];
  idsPrePostagem?: string[];
  observacao?: string;
  tipoRotulo?: string;
  formatoRotulo?: string;
}

// ============== Rótulos Salvos ==============

export interface RotuloSalvo {
  id: number;
  idPedido?: number;
  idRecibo: string;
  idAtendimento?: string;
  nomeArquivo: string;
  caminhoArquivo: string;
  dataGeracao: string;
  quantidadeRotulos: number;
  codigosObjeto?: string;
  idsPrePostagem?: string;
  tipoRotulo: string;
  formatoRotulo: string;
  tamanhoBytes: number;
  tamanhoFormatado: string;
  observacao?: string;
}

export interface RotulosPaginado {
  items: RotuloSalvo[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface RotulosFiltro {
  pageNumber?: number;
  pageSize?: number;
  busca?: string;
  idPedido?: number;
  dataInicio?: string;
  dataFim?: string;
}
