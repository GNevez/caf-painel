import { useState } from 'react';
import { InactiveProduct } from '@/hooks/useInactiveProductsList';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { apiRequest, getBaseURL } from "@/lib/api";
import { ChevronDown, ChevronRight } from "lucide-react";

interface InactiveProductRowProps {
  produto: InactiveProduct;
  onReactivate: () => void;
}

export const InactiveProductRow = ({
  produto,
  onReactivate,
}: InactiveProductRowProps) => {
  const [showReactivateConfirm, setShowReactivateConfirm] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleReactivateClick = () => {
    setShowReactivateConfirm(true);
  };

  const confirmReactivate = async () => {
    try {
      await apiRequest.post(`/api/produto/reactivate/${produto.id}`);
      setShowReactivateConfirm(false);
      onReactivate();
      console.log("Produto reativado com sucesso!");
    } catch (error) {
      console.error("Erro ao reativar produto:", error);
      alert("Erro ao reativar produto. Tente novamente.");
    }
  };

  const cancelReactivate = () => {
    setShowReactivateConfirm(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const totalEstoque =
    produto.coresDisponiveis?.reduce(
      (total, cor) => total + cor.quantidadeEstoque,
      0
    ) || 0;

  return (
    <>
      {/* Linha principal do produto */}
      <tr className="hover:bg-gray-50 dark:hover:bg-primary/50">
        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-primary/20 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-primary/70" />
              ) : (
                <ChevronRight className="h-4 w-4 text-primary/70" />
              )}
            </button>
            <img
              alt={produto.nome}
              className="h-10 w-10 rounded-lg object-cover"
              src={`${getBaseURL()}${produto.imagemPrincipal}`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
            <div className="hidden h-10 w-10 rounded-lg bg-gray-200 dark:bg-primary/20 items-center justify-center">
              <span className="material-symbols-outlined text-gray-400">
                image
              </span>
            </div>
            <div className="">
              <div className="font-medium text-primary dark:text-white">
                {produto.nome}
              </div>
              {produto.isNew && (
                <span className="inline-flex mt-2 mr-2 items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  Novo
                </span>
              )}
              {produto.isSale && (
                <span className="inline-flex mt-2 items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                  Promoção
                </span>
              )}
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <div>
            <div className="font-medium text-primary dark:text-white">
              {produto.sku}
            </div>
            {produto.codigoExterno && (
              <div className="text-xs text-primary/60 dark:text-white/60">
                Ext: {produto.codigoExterno}
              </div>
            )}
            {produto.fabricante && (
              <div className="text-xs text-primary/60 dark:text-white/60">
                Fab: {produto.fabricante}
              </div>
            )}
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          {produto.categoriaNome}
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <div>
            <div className="font-medium text-primary dark:text-white">
              {formatCurrency(produto.preco)}
            </div>
            {produto.precoOriginal && produto.precoOriginal > produto.preco && (
              <div className="text-xs text-primary/60 dark:text-white/60 line-through">
                {formatCurrency(produto.precoOriginal)}
              </div>
            )}
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <div className="font-medium text-primary dark:text-white">
            {totalEstoque} unidades
          </div>
          <div className="text-xs text-primary/60 dark:text-white/60">
            {produto.coresDisponiveis?.length || 0} cor
            {(produto.coresDisponiveis?.length || 0) !== 1 ? "es" : ""}
          </div>
        </td>
        <td className="whitespace-nowrap px-6 py-4 text-sm">
          <button
            onClick={handleReactivateClick}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">restore</span>
            Reativar
          </button>
        </td>
      </tr>

      {/* Linha expandida com detalhes das cores */}
      {isExpanded && (
        <tr className="bg-gray-50 dark:bg-primary/20">
          <td colSpan={6} className="px-6 py-4">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-primary dark:text-white mb-3">
                Cores e Estoque
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {produto.coresDisponiveis &&
                produto.coresDisponiveis.length > 0 ? (
                  produto.coresDisponiveis.map((cor) => (
                    <div
                      key={cor.id}
                      className="bg-white dark:bg-primary rounded-lg p-4 border border-primary/10 dark:border-white/10"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex gap-2">
                          {cor.hex1 && (
                            <div
                              className="w-6 h-6 rounded-full border-2 border-gray-300"
                              style={{
                                backgroundColor: cor.hex2
                                  ? `linear-gradient(90deg, #${cor.hex1} 50%, #${cor.hex2} 50%)`
                                  : `#${cor.hex1}`,
                                background: cor.hex2
                                  ? `linear-gradient(90deg, #${cor.hex1} 50%, #${cor.hex2} 50%)`
                                  : `#${cor.hex1}`,
                              }}
                              title={
                                cor.hex2
                                  ? `${cor.nome} - ${cor.hex1} / ${cor.hex2}`
                                  : `${cor.nome} - ${cor.hex1}`
                              }
                            />
                          )}
                          {!cor.hex1 && !cor.hex2 && (
                            <div
                              className="w-6 h-6 rounded-full border-2 border-gray-300 bg-gray-200"
                              title={cor.nome}
                            />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-sm text-primary dark:text-white">
                            {cor.nome}
                          </div>
                          <div className="text-xs text-primary/60 dark:text-white/60">
                            {cor.quantidadeEstoque} unidades
                          </div>
                        </div>
                      </div>

                      {/* Imagens da cor */}
                      {cor.imagens.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pb-3">
                          {cor.imagens.map((imagem) => (
                            <div key={imagem.id} className="relative">
                              <img
                                src={`${getBaseURL()}${imagem.url}`}
                                alt={cor.nome}
                                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextElementSibling?.classList.remove(
                                    "hidden"
                                  );
                                }}
                              />
                              <div className="hidden w-16 h-16 rounded-lg bg-gray-200 dark:bg-primary/20 items-center justify-center">
                                <span className="material-symbols-outlined text-gray-400 text-sm">
                                  image
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-8 text-primary/60 dark:text-white/60">
                    <span className="material-symbols-outlined text-4xl mb-2 block">
                      palette
                    </span>
                    <p>Nenhuma cor cadastrada para este produto</p>
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}

      {/* Dialog de confirmação para reativação */}
      <ConfirmDialog
        isOpen={showReactivateConfirm}
        onClose={cancelReactivate}
        onConfirm={confirmReactivate}
        title="Reativar Produto"
        message={`Tem certeza que deseja reativar o produto "${produto.nome}"?`}
        confirmText="Reativar"
        cancelText="Cancelar"
        variant="info"
      />
    </>
  );
};
