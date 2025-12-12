"use client";
import { useState } from "react";
import { useFlashMessages } from "@/lib/useFlashMessage";
import StatCard from "./components/statCard";
import Link from "next/link";
import {
  useDashboardSummary,
  useDashboardSeries,
  useRecentOrders,
  useBehaviorAnalytics,
  useProductPerformance,
  fetchSeriesPointValue,
  type SeriesMetric,
  type SeriesRange,
} from "@/hooks/useDashboard";
import { getFrontendURL } from "@/lib/api";

const formatCurrency = (value: number) => {
  const safe = typeof value === "number" && isFinite(value) ? value : 0;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(safe);
};

const formatPercent = (value: number) => {
  const safe = typeof value === "number" && isFinite(value) ? value : 0;
  return `${safe.toFixed(1)}%`;
};

const statusLabels: Record<number, string> = {
  0: "Aguardando Confirmação",
  1: "Em Separação",
  2: "A caminho",
  3: "Finalizado",
  4: "Cancelado",
};

export default function DashboardPage() {
  useFlashMessages();
  // Summary & KPIs
  const { data: summary } = useDashboardSummary();

  // Series chart controls
  const [metric, setMetric] = useState<SeriesMetric>("lucro");
  const [range, setRange] = useState<SeriesRange>("30d");
  const {
    labels,
    values,
    isLoading: seriesLoading,
  } = useDashboardSeries(metric, range);

  // Tooltip state
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    value: number | null;
    loading: boolean;
  } | null>(null);

  // Recent orders
  const { orders } = useRecentOrders(7);

  // Behavior analytics
  const { data: behaviorData } = useBehaviorAnalytics();

  // Product performance
  const { data: productData } = useProductPerformance();

  // Estados para expandir rankings
  const [expandedProductsHistorical, setExpandedProductsHistorical] =
    useState(false);
  const [expandedPagesHistorical, setExpandedPagesHistorical] = useState(false);
  const [expandedProductsRealtime, setExpandedProductsRealtime] =
    useState(false);
  const [expandedPagesRealtime, setExpandedPagesRealtime] = useState(false);

  // Função para lidar com hover nas bolinhas
  const handlePointHover = async (
    x: number,
    y: number,
    date: string,
    index: number
  ) => {
    // Determinar granularidade baseado no range
    let granularity: "day" | "month" | "year" = "day";
    if (range === "5y") {
      granularity = "year";
    } else if (["1y"].includes(range)) {
      granularity = "month";
    }

    // Normalizar label para o formato esperado pelo backend
    let formattedDate = date;
    if (granularity === "day") {
      // Esperado: dd/MM
      const parts = date.split("/");
      if (parts.length === 2) {
        const d = parts[0].padStart(2, "0");
        const m = parts[1].padStart(2, "0");
        formattedDate = `${d}/${m}`;
      }
    } else if (granularity === "month") {
      // Esperado: MM/yy
      const parts = date.split("/");
      if (parts.length === 2) {
        const m = parts[0].padStart(2, "0");
        const y = parts[1].padStart(2, "0");
        formattedDate = `${m}/${y}`;
      }
    } else if (granularity === "year") {
      // Esperado: yyyy
      formattedDate = date.length === 4 ? date : String(date);
    }

    // Mostrar tooltip com loading
    setTooltip({ x, y, date, value: null, loading: true });

    // Buscar valor do backend
    const value = await fetchSeriesPointValue(
      metric,
      formattedDate,
      granularity as any
    );

    // Atualizar tooltip com valor
    setTooltip({ x, y, date, value, loading: false });
  };

  const handlePointLeave = () => {
    setTooltip(null);
  };

  // Simple bar chart renderer (no external lib)
  const maxValue = Math.max(1, ...values.map((v) => (isFinite(v) ? v : 0)));

  return (
    <>
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Visão Geral</h2>
      </header>

      {/* Session 1: Resumo Financeiro */}
      <h3 className="text-2xl font-bold mb-2">Resumo Financeiro</h3>
      <p className="text-sm text-gray-600 mb-4">
        Visão geral das finanças da loja.
      </p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard
          title="Entradas"
          value={formatCurrency(summary?.totalEntradas || 0)}
          icon="trending_up"
        />
        <StatCard
          title="Saídas"
          value={formatCurrency(summary?.totalSaidas || 0)}
          icon="trending_down"
        />
        <StatCard
          title="Saldo"
          value={formatCurrency(summary?.saldo || 0)}
          icon="account_balance"
        />
      </div>

      {/* Gráfico de Evolução */}
      <h3 className="text-2xl font-bold mb-2 mt-8">
        Gráfico de Vendas e Despesas
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Evolução de Vendas e Despesas ao longo do tempo.
      </p>
      <div className="rounded-xl border border-primary/10 bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-medium">Gráfico</h3>
          <div className="flex gap-1">
            <button
              onClick={() => setMetric("lucro")}
              className={`px-2 py-1 text-xs rounded ${
                metric === "lucro" ? "bg-accent text-white" : "bg-gray-100"
              }`}
            >
              Lucro
            </button>
            <button
              onClick={() => setMetric("entrada")}
              className={`px-2 py-1 text-xs rounded ${
                metric === "entrada" ? "bg-accent text-white" : "bg-gray-100"
              }`}
            >
              Entrada
            </button>
            <button
              onClick={() => setMetric("saida")}
              className={`px-2 py-1 text-xs rounded ${
                metric === "saida" ? "bg-accent text-white" : "bg-gray-100"
              }`}
            >
              Saída
            </button>
          </div>
        </div>
        <div className="flex gap-1 mb-2">
          {[
            { k: "today", label: "Hoje" },
            { k: "7d", label: "Última semana" },
            { k: "30d", label: "Último mês" },
            { k: "1y", label: "Último ano" },
            { k: "5y", label: "Últimos 5 anos" },
          ].map((r) => (
            <button
              key={r.k}
              onClick={() => setRange(r.k as any)}
              className={`px-2 py-1 text-xs rounded ${
                range === (r.k as any) ? "bg-primary text-white" : "bg-gray-100"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="h-40 w-full rounded border border-primary/10 p-2 overflow-hidden relative">
          {seriesLoading ? (
            <div className="h-full w-full flex items-center justify-center text-sm text-gray-500">
              Carregando...
            </div>
          ) : (
            <div className="relative w-full h-full overflow-x-auto">
              {/* Simple SVG line chart */}
              {(() => {
                if (labels.length === 0 || values.length === 0) {
                  return (
                    <div className="h-40 flex items-center justify-center text-sm text-gray-500">
                      Sem dados para exibir
                    </div>
                  );
                }

                // Calcular largura baseado no número de pontos
                // Para 5y: 5 pontos * 100px = 500px (cabe na tela)
                // Para 1y: 12 pontos * 60px = 720px
                // Para 30d: 30 pontos * 25px = 750px
                const pointSpacing =
                  labels.length <= 7
                    ? 100
                    : labels.length <= 12
                    ? 70
                    : labels.length <= 31
                    ? 35
                    : 25;
                const minWidth = 400;
                const calculatedWidth = labels.length * pointSpacing;
                const w = Math.max(minWidth, calculatedWidth);

                const h = 150;
                const paddingLeft = 80;
                const paddingRight = 20;
                const paddingTop = 20;
                const paddingBottom = 30;

                const xs = labels.map(
                  (_, i) =>
                    paddingLeft +
                    (i * (w - paddingLeft - paddingRight)) /
                      Math.max(1, labels.length - 1)
                );
                // Permitir valores negativos no gráfico
                const min = Math.min(
                  0,
                  ...values.map((v) => (isFinite(v) ? v : 0))
                );
                const max = Math.max(
                  1,
                  ...values.map((v) => (isFinite(v) ? v : 0))
                );
                // Ajustar altura do gráfico se necessário
                const yRange = max - min || 1;
                const ys = values.map(
                  (v) =>
                    h -
                    paddingBottom -
                    ((isFinite(v) ? v - min : 0) / yRange) *
                      (h - paddingTop - paddingBottom)
                );
                // Calcular valores de referência para o eixo Y (5 marcadores)
                const yAxisSteps = 5;
                const yAxisValues = Array.from(
                  { length: yAxisSteps },
                  (_, i) => max - (i * (max - min)) / (yAxisSteps - 1)
                );
                const yAxisPositions = yAxisValues.map(
                  (val) =>
                    h -
                    paddingBottom -
                    ((val - min) / yRange) * (h - paddingTop - paddingBottom)
                );

                // Build path with proper commands
                let pathData = "";
                if (xs.length > 0) {
                  pathData = `M ${xs[0]},${ys[0]}`;
                  for (let i = 1; i < xs.length; i++) {
                    pathData += ` L ${xs[i]},${ys[i]}`;
                  }
                }
                return (
                  <div className="relative" style={{ minWidth: `${w}px` }}>
                    <svg width={w} height={h} className="block">
                      {/* Grid lines horizontais */}
                      {yAxisPositions.map((y, i) => (
                        <line
                          key={`grid-${i}`}
                          x1={paddingLeft}
                          y1={y}
                          x2={w - paddingRight}
                          y2={y}
                          stroke="#e5e7eb"
                          strokeWidth="1"
                          strokeDasharray="3,3"
                        />
                      ))}

                      {/* Linha do gráfico */}
                      {pathData && (
                        <path
                          d={pathData}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2"
                        />
                      )}

                      {/* Bolinhas com hover */}
                      {xs.map((x, i) => (
                        <circle
                          key={i}
                          cx={x}
                          cy={ys[i]}
                          r={5}
                          fill="#10b981"
                          className="cursor-pointer hover:r-6 transition-all"
                          onMouseEnter={(e) => {
                            const rect =
                              e.currentTarget.getBoundingClientRect();
                            handlePointHover(
                              rect.left + rect.width / 2,
                              rect.top,
                              labels[i],
                              i
                            );
                          }}
                          onMouseLeave={handlePointLeave}
                        />
                      ))}

                      {/* Eixo Y - valores de referência */}
                      {yAxisValues.map((val, i) => (
                        <text
                          key={`y-${i}`}
                          x={paddingLeft - 10}
                          y={yAxisPositions[i] + 4}
                          fontSize="11"
                          textAnchor="end"
                          fill="#64748b"
                        >
                          {formatCurrency(val)}
                        </text>
                      ))}

                      {/* x-axis labels */}
                      {xs.map((x, i) => (
                        <text
                          key={`t${i}`}
                          x={x}
                          y={h - 10}
                          fontSize="10"
                          textAnchor="middle"
                          fill="#64748b"
                        >
                          {labels[i]}
                        </text>
                      ))}
                    </svg>

                    {/* Tooltip */}
                    {tooltip && (
                      <div
                        className="fixed z-50 bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-sm pointer-events-none"
                        style={{
                          left: `${tooltip.x}px`,
                          top: `${tooltip.y - 70}px`,
                          transform: "translateX(-50%)",
                        }}
                      >
                        <div className="font-medium">{tooltip.date}</div>
                        {tooltip.loading ? (
                          <div className="text-xs text-gray-300">
                            Carregando...
                          </div>
                        ) : (
                          <div className="text-xs">
                            {tooltip.value !== null
                              ? formatCurrency(tooltip.value)
                              : "--"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* KPIs de Vendas */}
      <h3 className="text-2xl font-bold mb-2 mt-8">Indicadores de Vendas</h3>
      <p className="text-sm text-gray-600 mb-4">
        Dados essenciais sobre vendas e desempenho.
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Vendas Totais</h4>
          <p className="mt-2 text-3xl font-bold">
            {formatCurrency(summary?.vendasTotais || 0)}
          </p>
        </div>
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Pedidos Pendentes</h4>
          <p className="mt-2 text-3xl font-bold">
            {summary?.pedidosPendentes ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Clientes Ativos</h4>
          <p className="mt-2 text-3xl font-bold">
            {summary?.clientesAtivos ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Ticket Médio</h4>
          <p className="mt-2 text-3xl font-bold">
            {formatCurrency(summary?.ticketMedio || 0)}
          </p>
          <p className="mt-1 text-xs text-gray-500">Valor médio por pedido</p>
        </div>
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Taxa de Conversão</h4>
          <p className="mt-2 text-3xl font-bold">
            {summary?.visitantes && summary.visitantes > 0
              ? formatPercent((summary.totalPedidos / summary.visitantes) * 100)
              : "--"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {summary?.visitantes ? "Últimos 7 dias" : "Aguardando dados"}
          </p>
        </div>
        <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
          <h4 className="text-base font-medium">Visitantes/Sessões</h4>
          <p className="mt-2 text-3xl font-bold">
            {summary?.visitantes && summary?.sessoes
              ? `${summary.visitantes.toLocaleString()} / ${summary.sessoes.toLocaleString()}`
              : "--"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {summary?.visitantes ? "Últimos 7 dias" : "Aguardando dados"}
          </p>
        </div>
      </div>

      {/* Behavior Analytics Section */}
      <div className="mt-8">
        <h3 className="text-2xl font-bold mb-2">Comportamento do Cliente</h3>
        <p className="text-sm text-gray-600 mb-4">
          Interação dos usuarios com a loja.
        </p>

        {/* Historical Analytics (30 days) */}
        <h4 className="text-lg font-semibold mb-3 text-primary">
          📊 Dados Históricos (Últimos 30 dias)
        </h4>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600">
              Taxa de Abandono de Carrinho
            </h4>
            <p className="mt-2 text-2xl font-bold">
              {behaviorData
                ? formatPercent(behaviorData.cartAbandonmentRate)
                : "--"}
            </p>
            <p className="mt-1 text-xs text-gray-500">Últimos 30 dias</p>
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600">
              Taxa de Rejeição
            </h4>
            <p className="mt-2 text-2xl font-bold">
              {behaviorData && typeof behaviorData.bounceRate === "number"
                ? formatPercent(behaviorData.bounceRate)
                : "--"}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {behaviorData && typeof behaviorData.bounceRate === "number"
                ? "Últimos 30 dias"
                : "Aguardando dados"}
            </p>
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600">
              LTV (Lifetime Value)
            </h4>
            <p className="mt-2 text-2xl font-bold">
              {behaviorData ? formatCurrency(behaviorData.customerLTV) : "--"}
            </p>
            <p className="mt-1 text-xs text-gray-500">Média por cliente</p>
          </div>
        </div>

        {/* Historical Top Pages and Products */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-6">
          {/* Top Produtos */}
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-600">
                🏆 Produtos Mais Vistos (Últimos 30 dias)
              </h4>
            </div>
            {behaviorData &&
            Array.isArray(behaviorData.mostViewedProductsHistorical) &&
            behaviorData.mostViewedProductsHistorical.length > 0 ? (
              <>
                <div
                  className={`space-y-2 ${
                    expandedProductsHistorical
                      ? "max-h-96 overflow-y-auto pr-2"
                      : ""
                  }`}
                >
                  {behaviorData.mostViewedProductsHistorical
                    .slice(0, expandedProductsHistorical ? 15 : 5)
                    .map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent/20 text-accent font-bold text-sm">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">
                              {p.productName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {p.views} visualizações
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                {behaviorData.mostViewedProductsHistorical.length > 5 && (
                  <button
                    onClick={() =>
                      setExpandedProductsHistorical(!expandedProductsHistorical)
                    }
                    className="w-full mt-3 text-xs text-accent hover:text-accent/80 font-medium transition-colors"
                  >
                    {expandedProductsHistorical
                      ? "← Ver menos"
                      : `Ver mais (${
                          behaviorData.mostViewedProductsHistorical.length - 5
                        }+) →`}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl font-bold text-gray-300">--</p>
                <p className="mt-1 text-xs text-gray-500">Aguardando dados</p>
              </div>
            )}
          </div>
          {/* Top Páginas */}
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-600">
                📊 Páginas Mais Acessadas (Últimos 30 dias)
              </h4>
            </div>
            {behaviorData &&
            Array.isArray(behaviorData.mostAccessedPagesHistorical) &&
            behaviorData.mostAccessedPagesHistorical.length > 0 ? (
              <>
                <div
                  className={`space-y-2 ${
                    expandedPagesHistorical
                      ? "max-h-96 overflow-y-auto pr-2"
                      : ""
                  }`}
                >
                  {behaviorData.mostAccessedPagesHistorical
                    .slice(0, expandedPagesHistorical ? 15 : 5)
                    .map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">
                              {p.pageTitle || p.pagePath}
                            </div>
                            <Link
                              href={`${getFrontendURL()}${p.pagePath}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                            >
                              {p.pagePath}
                            </Link>
                            <div className="text-xs text-gray-500 mt-1">
                              {p.views} visualizações
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                {behaviorData.mostAccessedPagesHistorical.length > 5 && (
                  <button
                    onClick={() =>
                      setExpandedPagesHistorical(!expandedPagesHistorical)
                    }
                    className="w-full mt-3 text-xs text-accent hover:text-accent/80 font-medium transition-colors"
                  >
                    {expandedPagesHistorical
                      ? "← Ver menos"
                      : `Ver mais (${
                          behaviorData.mostAccessedPagesHistorical.length - 5
                        }+) →`}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl font-bold text-gray-300">--</p>
                <p className="mt-1 text-xs text-gray-500">Aguardando dados</p>
              </div>
            )}
          </div>
        </div>

        {/* Realtime Analytics (30 minutes) */}
        <h4 className="text-lg font-semibold mb-3 text-accent">
          ⚡ Dados em Tempo Real (Últimos 30 minutos)
        </h4>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Top Produtos Realtime */}
          <div className="rounded-xl border border-accent/20 bg-accent/5 p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-600">
                🔥 Produtos Mais Vistos Agora
              </h4>
            </div>
            {behaviorData &&
            Array.isArray(behaviorData.mostViewedProductsRealtime) &&
            behaviorData.mostViewedProductsRealtime.length > 0 ? (
              <>
                <div
                  className={`space-y-2 ${
                    expandedProductsRealtime
                      ? "max-h-96 overflow-y-auto pr-2"
                      : ""
                  }`}
                >
                  {behaviorData.mostViewedProductsRealtime
                    .slice(0, expandedProductsRealtime ? 15 : 5)
                    .map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-white hover:bg-accent/10 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent text-white font-bold text-sm">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">
                              {p.productName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {p.views} visualizações
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                {behaviorData.mostViewedProductsRealtime.length > 5 && (
                  <button
                    onClick={() =>
                      setExpandedProductsRealtime(!expandedProductsRealtime)
                    }
                    className="w-full mt-3 text-xs text-accent hover:text-accent/80 font-medium transition-colors"
                  >
                    {expandedProductsRealtime
                      ? "← Ver menos"
                      : `Ver mais (${
                          behaviorData.mostViewedProductsRealtime.length - 5
                        }+) →`}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl font-bold text-gray-300">--</p>
                <p className="mt-1 text-xs text-gray-500">
                  Nenhum produto sendo visualizado
                </p>
              </div>
            )}
          </div>
          {/* Top Páginas Realtime */}
          <div className="rounded-xl border border-accent/20 bg-accent/5 p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-600">
                🌐 Páginas Mais Acessadas Agora
              </h4>
            </div>
            {behaviorData &&
            Array.isArray(behaviorData.mostAccessedPagesRealtime) &&
            behaviorData.mostAccessedPagesRealtime.length > 0 ? (
              <>
                <div
                  className={`space-y-2 ${
                    expandedPagesRealtime ? "max-h-96 overflow-y-auto pr-2" : ""
                  }`}
                >
                  {behaviorData.mostAccessedPagesRealtime
                    .slice(0, expandedPagesRealtime ? 15 : 5)
                    .map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-white hover:bg-accent/10 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 font-bold text-sm">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">
                              {p.pageTitle || p.pagePath}
                            </div>
                            <Link
                              href={`${getFrontendURL()}${p.pagePath}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-green-600 hover:text-green-800 hover:underline"
                            >
                              {p.pagePath}
                            </Link>
                            <div className="text-xs text-gray-500 mt-1">
                              {p.views} visualizações
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                {behaviorData.mostAccessedPagesRealtime.length > 5 && (
                  <button
                    onClick={() =>
                      setExpandedPagesRealtime(!expandedPagesRealtime)
                    }
                    className="w-full mt-3 text-xs text-accent hover:text-accent/80 font-medium transition-colors"
                  >
                    {expandedPagesRealtime
                      ? "← Ver menos"
                      : `Ver mais (${
                          behaviorData.mostAccessedPagesRealtime.length - 5
                        }+) →`}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl font-bold text-gray-300">--</p>
                <p className="mt-1 text-xs text-gray-500">
                  Nenhuma página sendo acessada
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Performance Section */}
      <div className="mt-8">
        <h3 className="text-2xl font-bold mb-2">Desempenho de Produtos</h3>
        <p className="text-sm text-gray-600 mb-4">
          Análise detalhada de produtos e categorias.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">
              Produtos Mais Vendidos
            </h4>
            {productData && productData.topProducts.length > 0 ? (
              <div className="space-y-1">
                {productData.topProducts.slice(0, 3).map((p, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-medium">
                      {i + 1}. {p.name}
                    </span>
                    <div className="text-gray-500">
                      {p.quantity} un. • {formatCurrency(p.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="mt-2 text-xl font-bold">--</p>
                <p className="mt-1 text-xs text-gray-500">Sem dados</p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">
              Produtos com Baixa Performance
            </h4>
            {productData && productData.lowPerformingProducts.length > 0 ? (
              <div className="space-y-1">
                {productData.lowPerformingProducts.slice(0, 3).map((p, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-medium">{p.name}</span>
                    <div className="text-gray-500">
                      {p.quantity} vendas (30d)
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="mt-2 text-xl font-bold">--</p>
                <p className="mt-1 text-xs text-gray-500">Sem dados</p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">
              Vendas por Categoria
            </h4>
            {productData && productData.salesByCategory.length > 0 ? (
              <div className="space-y-1">
                {productData.salesByCategory.slice(0, 3).map((c, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-medium">{c.category}</span>
                    <div className="text-gray-500">
                      {formatCurrency(c.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="mt-2 text-xl font-bold">--</p>
                <p className="mt-1 text-xs text-gray-500">Sem dados</p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600">
              Taxa de Devolução
            </h4>
            <p className="mt-2 text-2xl font-bold">
              {productData ? formatPercent(productData.returnRate) : "--"}
            </p>
            <p className="mt-1 text-xs text-gray-500">Últimos 30 dias</p>
          </div>
          <div className="rounded-xl border border-primary/10 dark:border-secondary/10 bg-white p-6">
            <h4 className="text-sm font-medium text-gray-600">Uso de Cupons</h4>
            {productData && productData.couponUsage.totalUsed > 0 ? (
              <>
                <p className="mt-2 text-2xl font-bold">
                  {productData.couponUsage.totalUsed}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {formatCurrency(productData.couponUsage.totalDiscount)} em
                  descontos (30d)
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-xl font-bold">0</p>
                <p className="mt-1 text-xs text-gray-500">Últimos 30 dias</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="mt-8">
        <h3 className="text-2xl font-bold mb-4">Vendas Recentes</h3>
        <div className="mt-4 overflow-x-auto rounded-xl border border-primary/10">
          <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Pedido ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                    #{order.id}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {order.clienteNome}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {new Date(order.dataPedido).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <span className="inline-flex items-center rounded-full bg-accent/20 px-3 py-1 text-xs font-medium">
                      {statusLabels[Number(order.status)] ??
                        String(order.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {formatCurrency(order.totalPedido)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
