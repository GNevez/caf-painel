"use client";

import { useState } from "react";

interface CupomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

export function CupomModal({ isOpen, onClose, onSubmit }: CupomModalProps) {
  const [cupomCodigo, setCupomCodigo] = useState("");
  const [cupomTipo, setCupomTipo] = useState<"percentual" | "fixo">("percentual");
  const [cupomValor, setCupomValor] = useState<number>(10);
  const [cupomMinimo, setCupomMinimo] = useState<number | "">("");
  const [cupomMaxDesconto, setCupomMaxDesconto] = useState<number | "">("");
  const [cupomQtdMaxUsos, setCupomQtdMaxUsos] = useState<number | "">("");
  const [cupomUsosPorUsuario, setCupomUsosPorUsuario] = useState<number>(1);
  const [cupomInicio, setCupomInicio] = useState<string>(new Date().toISOString().slice(0, 16));
  const [cupomExpira, setCupomExpira] = useState<string>("");
  const [cupomAtivo, setCupomAtivo] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        codigo: cupomCodigo.toUpperCase(),
        descricao: "",
        tipoDesconto: cupomTipo,
        valorDesconto: Number(cupomValor),
        valorMinimoCompra: cupomMinimo === "" ? null : Number(cupomMinimo),
        valorMaximoDesconto: cupomTipo === "percentual" ? (cupomMaxDesconto === "" ? null : Number(cupomMaxDesconto)) : null,
        quantidadeMaximaUsos: cupomQtdMaxUsos === "" ? null : Number(cupomQtdMaxUsos),
        usosPorUsuario: Number(cupomUsosPorUsuario),
        dataInicio: new Date(cupomInicio).toISOString(),
        dataExpiracao: cupomExpira ? new Date(cupomExpira).toISOString() : null,
        ativo: cupomAtivo,
      });
      // Reset form
      setCupomCodigo("");
      setCupomTipo("percentual");
      setCupomValor(10);
      setCupomMinimo("");
      setCupomMaxDesconto("");
      setCupomQtdMaxUsos("");
      setCupomUsosPorUsuario(1);
      setCupomInicio(new Date().toISOString().slice(0, 16));
      setCupomExpira("");
      setCupomAtivo(true);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-primary/10 bg-white dark:bg-primary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-primary/10 bg-white dark:bg-primary px-6 py-4">
          <h3 className="text-xl font-semibold text-primary dark:text-secondary">
            Adicionar Novo Cupom
          </h3>
          <button
            onClick={handleClose}
            disabled={saving}
            className="rounded-lg p-1 flex text-primary/70 hover:bg-primary/10 hover:text-primary dark:text-secondary/70 dark:hover:bg-secondary/10 dark:hover:text-secondary disabled:opacity-50"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Seção: Informações do Cupom */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Informações do cupom
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4 items-end">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Código *
                </label>
                <input
                  value={cupomCodigo}
                  onChange={(e) => setCupomCodigo(e.target.value)}
                  required
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Tipo *
                </label>
                <select
                  value={cupomTipo}
                  onChange={(e) => setCupomTipo(e.target.value as any)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="percentual">Percentual (%)</option>
                  <option value="fixo">Valor fixo (R$)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Valor *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cupomValor}
                  onChange={(e) => setCupomValor(Number(e.target.value))}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>
          </div>

          {/* Seção: Regras de uso */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Regras de uso
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4 items-end">
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Valor mínimo (opcional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cupomMinimo as any}
                  onChange={(e) =>
                    setCupomMinimo(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
              {cupomTipo === "percentual" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                    Máximo de desconto (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={cupomMaxDesconto as any}
                    onChange={(e) =>
                      setCupomMaxDesconto(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Quantidade máxima de usos (opcional)
                </label>
                <input
                  type="number"
                  value={cupomQtdMaxUsos as any}
                  onChange={(e) =>
                    setCupomQtdMaxUsos(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Usos por usuário *
                </label>
                <input
                  type="number"
                  value={cupomUsosPorUsuario}
                  onChange={(e) =>
                    setCupomUsosPorUsuario(Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>
          </div>

          {/* Seção: Validade */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Validade
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Início *
                </label>
                <input
                  type="datetime-local"
                  value={cupomInicio}
                  onChange={(e) => setCupomInicio(e.target.value)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Expira (opcional)
                </label>
                <input
                  type="datetime-local"
                  value={cupomExpira}
                  onChange={(e) => setCupomExpira(e.target.value)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <input
                type="checkbox"
                id="cupomAtivo"
                checked={cupomAtivo}
                onChange={(e) => setCupomAtivo(e.target.checked)}
                className="h-4 w-4 rounded border-primary/10 text-accent focus:ring-accent"
              />
              <label
                htmlFor="cupomAtivo"
                className="text-sm font-medium text-primary dark:text-secondary"
              >
                Ativo
              </label>
            </div>
          </div>

          {/* Ações */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="rounded-lg border border-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 dark:text-secondary dark:hover:bg-secondary/5 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              disabled={saving}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-primary hover:bg-accent/90 disabled:opacity-50"
              type="submit"
            >
              {saving ? "Salvando..." : "Salvar Cupom"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
