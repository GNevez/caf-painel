"use client";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

export type DashboardSummary = {
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
  vendasTotais: number;
  pedidosPendentes: number;
  totalPedidos: number;
  ticketMedio: number;
  clientesAtivos: number;
  visitantes?: number | null;
  sessoes?: number | null;
};

export function useDashboardSummary() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiRequest.get<DashboardSummary>(
        "/api/Dashboard/summary"
      );
      const d = res.data as any;
      setData({
        totalEntradas:
          typeof d?.totalEntradas === "number" ? d.totalEntradas : 0,
        totalSaidas: typeof d?.totalSaidas === "number" ? d.totalSaidas : 0,
        saldo: typeof d?.saldo === "number" ? d.saldo : 0,
        vendasTotais: typeof d?.vendasTotais === "number" ? d.vendasTotais : 0,
        pedidosPendentes:
          typeof d?.pedidosPendentes === "number" ? d.pedidosPendentes : 0,
        totalPedidos: typeof d?.totalPedidos === "number" ? d.totalPedidos : 0,
        ticketMedio: typeof d?.ticketMedio === "number" ? d.ticketMedio : 0,
        clientesAtivos:
          typeof d?.clientesAtivos === "number" ? d.clientesAtivos : 0,
      });
    } catch (err: any) {
      setError(err.message || "Erro ao carregar resumo");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const id = setInterval(fetchSummary, 15000); // atualiza a cada 15s
    return () => clearInterval(id);
  }, []);

  return { data, isLoading, error, refetch: fetchSummary };
}

export type SeriesRange = "today" | "7d" | "30d" | "1y" | "5y";
export type SeriesMetric = "lucro" | "entrada" | "saida";

export function useDashboardSeries(metric: SeriesMetric, range: SeriesRange) {
  const [labels, setLabels] = useState<string[]>([]);
  const [values, setValues] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSeries = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiRequest.get<{ labels: string[]; data: number[] }>(
        `/api/Dashboard/series?metric=${metric}&range=${range}`
      );
      console.log("📊 Dashboard Series Response:", {
        metric,
        range,
        labels: res.data?.labels,
        data: res.data?.data,
      });
      setLabels(Array.isArray(res.data?.labels) ? res.data.labels : []);
      setValues(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err: any) {
      console.error("❌ Error fetching series:", err);
      setError(err.message || "Erro ao carregar série");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSeries();
    // revalidates when metric/range changes
  }, [metric, range]);

  return { labels, values, isLoading, error, refetch: fetchSeries };
}

// Função para buscar o valor de um ponto específico do gráfico
export async function fetchSeriesPointValue(
  metric: SeriesMetric,
  date: string,
  granularity: "day" | "month" | "year"
): Promise<number> {
  try {
    const res = await apiRequest.get<{ date: string; value: number }>(
      `/api/Dashboard/series/point?metric=${metric}&date=${encodeURIComponent(
        date
      )}&granularity=${granularity}`
    );
    return typeof res.data?.value === "number" ? res.data.value : 0;
  } catch (err) {
    console.error("Erro ao buscar valor do ponto:", err);
    return 0;
  }
}

export type RecentOrder = {
  id: number;
  clienteId: number;
  clienteNome: string;
  clienteEmail: string;
  clienteTelefone?: string | null;
  status: number | string;
  totalPedido: number;
  dataPedido: string;
};

export function useRecentOrders(limit = 7) {
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiRequest.get<RecentOrder[]>(
        `/api/Dashboard/recent-orders?limit=${limit}`
      );
      const items = Array.isArray(res.data) ? res.data : [];
      setOrders(items);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar pedidos recentes");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [limit]);

  return { orders, isLoading, error, refetch: fetchOrders };
}

export type BehaviorAnalytics = {
  cartAbandonmentRate: number;
  customerLTV: number;
  bounceRate: number;
  mostViewedProductsHistorical:
    | Array<{ productName: string; views: number }>
    | string;
  mostAccessedPagesHistorical:
    | Array<{ pagePath: string; pageTitle?: string; views: number }>
    | string;
  mostViewedProductsRealtime:
    | Array<{ productName: string; views: number }>
    | string;
  mostAccessedPagesRealtime:
    | Array<{ pagePath: string; pageTitle?: string; views: number }>
    | string;
};

export function useBehaviorAnalytics() {
  const [data, setData] = useState<BehaviorAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiRequest.get<BehaviorAnalytics>("/api/Dashboard/behavior-analytics");
      setData(res.data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar analytics de comportamento");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, isLoading, error, refetch: fetchData };
}

export type ProductPerformance = {
  topProducts: Array<{ name: string; quantity: number; revenue: number }>;
  lowPerformingProducts: Array<{ name: string; quantity: number }>;
  salesByCategory: Array<{ category: string; revenue: number }>;
  returnRate: number;
  couponUsage: { totalUsed: number; totalDiscount: number };
};

export function useProductPerformance() {
  const [data, setData] = useState<ProductPerformance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiRequest.get<ProductPerformance>("/api/Dashboard/product-performance");
      setData(res.data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar performance de produtos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, isLoading, error, refetch: fetchData };
}
