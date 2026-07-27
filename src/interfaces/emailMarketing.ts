export interface SegmentoCounts {
  todos: number;
  compradores: number;
  naoCompradores: number;
}

export interface EmailMarketingDto {
  titulo: string;
  corpo: string;
  bannerUrl: string;
  bannerLink: string;
  segmento: number;
}

export interface EmailMarketingResult {
  totalEnviados: number;
  totalFalhas: number;
  erros: string[];
}

export interface PreviewEmailResult {
  html: string;
  totalDestinatarios: number;
}

export enum SegmentoCliente {
  Todos = 0,
  Compradores = 1,
  NaoCompradores = 2,
}

export const SegmentoLabels: Record<SegmentoCliente, string> = {
  [SegmentoCliente.Todos]: "Todos os clientes",
  [SegmentoCliente.Compradores]: "Clientes que já compraram",
  [SegmentoCliente.NaoCompradores]: "Clientes que nunca compraram",
};

export const SegmentoIcons: Record<SegmentoCliente, string> = {
  [SegmentoCliente.Todos]: "group",
  [SegmentoCliente.Compradores]: "shopping_bag",
  [SegmentoCliente.NaoCompradores]: "person_add",
};
