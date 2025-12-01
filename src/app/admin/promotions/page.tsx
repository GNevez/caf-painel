"use client";

import { useEffect, useMemo, useState } from "react";
import { usePromotions } from "@/hooks/usePromotions";
import { format } from "date-fns";
import { CupomModal } from "@/components/promotions/CupomModal";

function currency(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PromotionsPage() {
  const {
    loading,
    error,
    cupons,
    faixa2,
    faixa3,
    faixa4,
    fetchAll,
    createCupom,
    deleteCupom,
    toggleCupom,
    upsertFaixa,
  } = usePromotions();

  // Cupom form state
  const [showCupomModal, setShowCupomModal] = useState(false);

  // Descontos por quantidade
  const [preco2, setPreco2] = useState<string>(faixa2 ? String(faixa2.valorPromocional) : "199");
  const [preco3, setPreco3] = useState<string>(faixa3 ? String(faixa3.valorPromocional) : "299");
  const [preco4, setPreco4] = useState<string>(faixa4 ? String(faixa4.valorPromocional) : "399");
  const [savingFaixas, setSavingFaixas] = useState(false);

  useEffect(() => {
    if (faixa2) setPreco2(String(faixa2.valorPromocional));
    if (faixa3) setPreco3(String(faixa3.valorPromocional));
    if (faixa4) setPreco4(String(faixa4.valorPromocional));
  }, [faixa2, faixa3, faixa4]);

  const handleCupomSubmit = async (data: any) => {
    await createCupom(data);
  };

  const submitFaixas = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFaixas(true);
    try {
      const v2 = Number(String(preco2).replace(/\D/g, "").replace(/(\d{2})$/, ".$1"));
      const v3 = Number(String(preco3).replace(/\D/g, "").replace(/(\d{2})$/, ".$1"));
      const v4 = Number(String(preco4).replace(/\D/g, "").replace(/(\d{2})$/, ".$1"));
      await upsertFaixa(2, 2, isNaN(v2) ? Number(preco2) : v2, "2 por preço fixo");
      await upsertFaixa(3, 3, isNaN(v3) ? Number(preco3) : v3, "3 por preço fixo");
      await upsertFaixa(4, 999, isNaN(v4) ? Number(preco4) : v4, "4+ por preço fixo");
    } catch (err) {
      console.error(err);
    } finally {
      setSavingFaixas(false);
    }
  };

  return (
    <main>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Promoções</h2>
      </header>

      {error && (
        <div className="mb-4 rounded border border-primary/10 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      <CupomModal
        isOpen={showCupomModal}
        onClose={() => setShowCupomModal(false)}
        onSubmit={handleCupomSubmit}
      />

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-2xl font-semibold">Cupons de Desconto</h3>
          <button
            className="flex items-center gap-2 rounded-lg bg-yellow-300 px-5 py-2.5 text-sm font-medium text-black hover:bg-yellow-400"
            onClick={() => setShowCupomModal(true)}
          >
            Adicionar Novo Cupom
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-primary/10">
          <table className="min-w-full divide-y divide-primary/10">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Código
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Valor
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Usos
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Validade
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Status
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {cupons.map((c) => (
                <tr key={c.id} className={!c.ativo ? "opacity-60" : ""}>
                  <td className="px-4 py-2 text-sm font-medium">{c.codigo}</td>
                  <td className="px-4 py-2 text-sm">
                    {c.tipoDesconto === "percentual"
                      ? `${c.valorDesconto}%`
                      : currency(c.valorDesconto)}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    {c.quantidadeMaximaUsos
                      ? `${c.quantidadeMaximaUsos - c.quantidadeUsosAtual}/${
                          c.quantidadeMaximaUsos
                        }`
                      : "Ilimitado"}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    {c.dataExpiracao
                      ? format(new Date(c.dataExpiracao), "dd/MM/yyyy HH:mm")
                      : "—"}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        c.ativo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {c.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-sm space-x-2">
                    <button
                      onClick={() => toggleCupom(c.id)}
                      className="rounded border border-primary/10 px-3 py-1 text-xs hover:bg-gray-50"
                    >
                      {c.ativo ? "Desativar" : "Ativar"}
                    </button>
                    <button
                      onClick={() => deleteCupom(c.id)}
                      className="rounded border border-primary/10 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
              {cupons.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-sm text-gray-500" colSpan={6}>
                    Nenhum cupom cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-2xl font-semibold">Promoções por Quantidade</h3>
        </div>
        <div className="rounded-xl border border-primary/10 p-6">
          <form onSubmit={submitFaixas} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor="promo-2"
                >
                  2 óculos por
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    R$
                  </span>
                  <input
                    id="promo-2"
                    className="w-full rounded-lg border border-primary/10 py-2 pl-9 pr-4 text-sm"
                    value={preco2}
                    onChange={(e) => setPreco2(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor="promo-3"
                >
                  3 óculos por
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    R$
                  </span>
                  <input
                    id="promo-3"
                    className="w-full rounded-lg border border-primary/10 py-2 pl-9 pr-4 text-sm"
                    value={preco3}
                    onChange={(e) => setPreco3(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor="promo-4"
                >
                  4 óculos por
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    R$
                  </span>
                  <input
                    id="promo-4"
                    className="w-full rounded-lg border border-primary/10 py-2 pl-9 pr-4 text-sm"
                    value={preco4}
                    onChange={(e) => setPreco4(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                disabled={savingFaixas}
                className="rounded-lg bg-yellow-300 px-6 py-2.5 text-sm font-medium text-black hover:bg-yellow-400 disabled:opacity-50"
                type="submit"
              >
                {savingFaixas ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
