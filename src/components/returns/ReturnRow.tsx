import { Return, ReturnStatus } from "@/hooks/useReturns";

interface ReturnRowProps {
  returnItem: Return;
  onUpdateStatus: (returnItem: Return) => void;
}

const getStatusLabel = (status: ReturnStatus): string => {
  switch (status) {
    case ReturnStatus.Solicitado:
      return "Solicitado";
    case ReturnStatus.SolicitacaoEnviada:
      return "Solicitação Enviada";
    case ReturnStatus.Enviado:
      return "Enviado";
    case ReturnStatus.EmAnalise:
      return "Em Análise";
    case ReturnStatus.ReembolsoEmitido:
      return "Reembolso Emitido";
    case ReturnStatus.Rejeitado:
      return "Rejeitado";
    case ReturnStatus.Reembolsado:
      return "Reembolsado";
    default:
      return "Desconhecido";
  }
};

const getStatusColor = (status: ReturnStatus): string => {
  switch (status) {
    case ReturnStatus.Solicitado:
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
    case ReturnStatus.SolicitacaoEnviada:
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
    case ReturnStatus.Enviado:
      return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
    case ReturnStatus.EmAnalise:
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
    case ReturnStatus.ReembolsoEmitido:
      return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-400";
    case ReturnStatus.Reembolsado:
      return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
    case ReturnStatus.Rejeitado:
      return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
  }
};

export const ReturnRow: React.FC<ReturnRowProps> = ({
  returnItem,
  onUpdateStatus,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCpf = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  return (
    <tr className="hover:bg-primary/5 dark:hover:bg-secondary/5 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        #{returnItem.id}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        #{returnItem.pedidoId}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium">{returnItem.nomeCliente}</div>
        <div className="text-xs text-primary/60 dark:text-secondary/60">
          {returnItem.email}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {formatCpf(returnItem.cpf)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {formatDate(returnItem.dataCriacao)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
            returnItem.status
          )}`}
        >
          {getStatusLabel(returnItem.status)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <div className="max-w-xs">
          {returnItem.itens.slice(0, 2).map((item, idx) => (
            <div key={item.id} className="text-xs text-primary/70 dark:text-secondary/70">
              {item.produtoNome} ({item.corNome}) x{item.quantidade}
            </div>
          ))}
          {returnItem.itens.length > 2 && (
            <div className="text-xs text-primary/60 dark:text-secondary/60 italic">
              +{returnItem.itens.length - 2} mais
            </div>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <button
          onClick={() => onUpdateStatus(returnItem)}
          className="text-accent hover:text-accent/80 font-medium transition-colors"
        >
          Atualizar Status
        </button>
      </td>
    </tr>
  );
};
