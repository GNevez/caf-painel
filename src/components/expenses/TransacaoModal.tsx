"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { TipoTransacao, Transacao } from "@/hooks/useTransacoes";

interface TransacaoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  transacao?: Transacao | null;
}

export function TransacaoModal({ isOpen, onClose, onSubmit, transacao }: TransacaoModalProps) {
  const [tipo, setTipo] = useState<TipoTransacao>(TipoTransacao.Entrada);
  const [valorCents, setValorCents] = useState<number>(0);
  const [descricao, setDescricao] = useState("");
  const [metodoPagamento, setMetodoPagamento] = useState("pix");
  const [dataTransacao, setDataTransacao] = useState<string>(
    new Date().toISOString().slice(0, 16)
  );
  const [saving, setSaving] = useState(false);
  const [openPayment, setOpenPayment] = useState(false);
  const [openTipo, setOpenTipo] = useState(false);

  // Preencher form quando for edição
  useEffect(() => {
    if (transacao) {
      setTipo(transacao.tipo);
      setValorCents(Math.round(transacao.valor * 100));
      setDescricao(transacao.descricao);
      setMetodoPagamento(transacao.metodoPagamento);
      setDataTransacao(new Date(transacao.dataTransacao).toISOString().slice(0, 16));
    } else {
      // Reset para valores padrão quando não é edição
      setTipo(TipoTransacao.Entrada);
      setValorCents(0);
      setDescricao("");
      setMetodoPagamento("pix");
      setDataTransacao(new Date().toISOString().slice(0, 16));
    }
  }, [transacao, isOpen]);

  const paymentMethods = [
    { value: "venda", label: "Venda" },
    { value: "compra", label: "Compra" },
    { value: "pix", label: "PIX" },
    { value: "dinheiro", label: "Dinheiro" },
    { value: "cartao_de_credito", label: "Cartão de Crédito" },
    { value: "cartao_de_debito", label: "Cartão de Débito" },
    { value: "boleto", label: "Boleto" },
    { value: "transferencia", label: "Transferência" },
    { value: "outro", label: "Outro" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        id: transacao?.id,
        tipo,
        valor: valorCents / 100,
        descricao: descricao.trim(),
        metodoPagamento,
        dataTransacao: (() => {
          const d = new Date(dataTransacao);
          d.setHours(d.getHours() - (d.getTimezoneOffset() / 60) - 3);
          return d.toISOString();
        })(),
      });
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
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-primary/10 bg-white dark:bg-primary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-primary/10 bg-white dark:bg-primary px-6 py-4">
          <h3 className="text-xl font-semibold text-primary dark:text-secondary">
            {transacao ? "Editar Transação" : "Nova Transação"}
          </h3>
          <button
            onClick={handleClose}
            disabled={saving}
            className="rounded-lg flex p-1 text-primary/70 hover:bg-primary/10 hover:text-primary dark:text-secondary/70 dark:hover:bg-secondary/10 dark:hover:text-secondary disabled:opacity-50"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Seção: Tipo e Valor */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Informações básicas
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Tipo *
                </label>
                <Popover open={openTipo} onOpenChange={setOpenTipo}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-between rounded-lg border border-primary/10 bg-white dark:bg-primary/50 px-2 py-2 text-left text-primary dark:text-secondary hover:bg-accent hover:text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      <span>{tipo === TipoTransacao.Entrada ? "💰 Entrada" : "💸 Saída"}</span>
                      <span className="material-symbols-outlined text-base opacity-60">unfold_more</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" className="p-0 w-[--radix-popover-trigger-width]">
                    <Command>
                      <CommandList>
                        <CommandEmpty>Nenhuma opção.</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value="Entrada"
                            onSelect={() => {
                              setTipo(TipoTransacao.Entrada);
                              setOpenTipo(false);
                            }}
                          >
                            💰 Entrada
                          </CommandItem>
                          <CommandItem
                            value="Saída"
                            onSelect={() => {
                              setTipo(TipoTransacao.Saida);
                              setOpenTipo(false);
                            }}
                          >
                            💸 Saída
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Valor *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60 dark:text-secondary/60">
                    R$
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={(valorCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "");
                      const cents = digits ? parseInt(digits, 10) : 0;
                      setValorCents(cents);
                    }}
                    required
                    className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 pl-10 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Seção: Descrição */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Descrição
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                Descrição da transação *
              </label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                required
                rows={3}
                placeholder="Ex: Venda de produto, Pagamento de fornecedor, etc."
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent resize-none"
              />
            </div>
          </div>

          {/* Seção: Pagamento e Data */}
          <div className="rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-4">
            <div className="mb-4 text-sm font-semibold text-primary/80 dark:text-secondary/80">
              Detalhes da transação
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Método de pagamento *
                </label>
                <Popover open={openPayment} onOpenChange={setOpenPayment}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-between rounded-lg border border-primary/10 bg-white dark:bg-primary/50 px-2 py-2 text-left text-primary dark:text-secondary hover:bg-accent hover:text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      <span>{paymentMethods.find((m) => m.value === metodoPagamento)?.label || "Selecionar"}</span>
                      <span className="material-symbols-outlined text-base opacity-60">unfold_more</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" className="p-0 w-[--radix-popover-trigger-width]">
                    <Command>
                      <CommandList>
                        <CommandEmpty>Nenhum método encontrado.</CommandEmpty>
                        <CommandGroup>
                          {paymentMethods.map((m) => (
                            <CommandItem
                              key={m.value}
                              value={m.label}
                              onSelect={() => {
                                setMetodoPagamento(m.value);
                                setOpenPayment(false);
                              }}
                            >
                              {m.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-primary dark:text-secondary">
                  Data *
                </label>
                <input
                  type="datetime-local"
                  value={dataTransacao}
                  onChange={(e) => setDataTransacao(e.target.value)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary/50 p-2 text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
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
              {saving ? "Salvando..." : transacao ? "Atualizar Transação" : "Salvar Transação"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
