const products = [
  {
    id: "AV-001",
    name: "Óculos de Sol Aviador",
    category: "Sol",
    price: 350.0,
    stock: 50,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBmLDf4sLx5wgw51LKt9FeX8FJchFijdMetLv7qI3NPCiZdVWWw12GuqBPh1Rt7FKXeMs_oQP5Y8GRnzq5an_WbB__8535IjfYXwAza6Z3eLO4sEcVTWv0sMM2jEdlrsEWKUeRWUa59LuJLrgTFlzI5lofqxaxmVnJ17FUs6C7I654vfV7rdSqsCPAAizzLb5LiisdrntQCMmImk5cE7on8uUkesWPsGxuy7eNFSz5VdvlfpypzoxiDebwa5cIdWDjRivfkSQtRe68",
  },
  {
    id: "WG-002",
    name: "Armação de Grau Wayfarer",
    category: "Grau",
    price: 280.0,
    stock: 35,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA-9HIQPRy7O1OcE5AMBeSqQQSbb4GbUgNwMSZVPkrOyYDMyikbibP6Wk_sBcQ-Ty8w_Dqi70t58fEhLlXKV261Xc_iU9gVe8ZoRudcH1bE8qgK_5yCTkc_qanhY5lGuN1lHHrdi-kb6yD4JJkmrDKlaLql0XcNpAFq-dkSeWPpBBgqobVmPvgtAHRBChHN_SCICjDzmoLrqLUSFuG0pZ67F7t2zehx1oE6XIxZHSDWh4C3Z52FG2u5VbrzgPBA8QuWt9AFzBxpBwA",
  },
  {
    id: "EC-003",
    name: "Óculos Esportivo Ciclismo",
    category: "Esportivo",
    price: 420.0,
    stock: 20,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCY-OxV9wnz_hnDrT6LtwLRyW5fbtaUtCwT2JmZFEIQEdYQ6_ujPADK0x7sBc7jyHKAh8-uBl2ReGpQOzide7rvmyFcYa86n950LBdkC_0RxGldU29crdvVGt3oDaaFBzzT11zKwtH6xFDx9Qce-oXlHDTxgr7ql_Bn8xt7qvk4DtTYbf_A4goXK7ryp3zgRaYpnniiFxlC2uSUj-yrJHcvvw5H_J1flUNPJD_mMqom8cTYv5KuY82-68YSY2Vm291aNCmtMdoAchk",
  },
  {
    id: "SR-004",
    name: "Óculos de Sol Redondo",
    category: "Sol",
    price: 310.0,
    stock: 60,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQHKEXvHIbOhcqQoZrh6n7oM7ZO9e22ZfQMrxklfcfb2ADbe1jINWWlj5MB8DtNhd5Ddvwot-YOrN4j6L9e0nhnv24XDt5b_PbK-6gDzG10oFWKNkZWMZEGx0uc2RHelUWGVXgdaVeCqZSqB6xAWA8NAcavhQ0RAGOdzQinwb49ajbGvQJGAM2vsSesMMKcjlKq9IzxBdxmJt_q3DbGeF1uq1SHqEH1Dcf76fJxlXG5cjdSqE9glDJN5a7hQyvywbH2ZOcpIvMp0A",
  },
  {
    id: "GG-005",
    name: "Armação Gatinho",
    category: "Grau",
    price: 295.0,
    stock: 42,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCrVmdlDPtp8Es8reV10wG_4eEUScx7YP_8LpUh7-2KpRguAtpjY_22v-UcBoyhPMcY7BBgskIouB9Z4v__yDkm6ELIfmyZCtGvz1_jVEunmUfWjZap36Jgv50P4zP-t8K-h8OvxdOJLrG30pJZRmAZjLZQ4MRxbNb_2eSLjIP2vqcKdPgQUMFmjx3S7z5susesXPrumIRpgoZjpf0Ca9NekjhRSIcakFlTKTYny1sdkXaGrjZk5DiNksT8fQmx87L7v7QZO8Jo--s",
  },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

const ProductsPage = () => {
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Gestão de Produtos</h2>
        {/* Botão de ação principal usando a cor de destaque 'accent' */}
        <button className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-medium text-primary hover:bg-accent/90">
          <span className="material-symbols-outlined">add</span>
          Adicionar Novo Produto
        </button>
      </header>

      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 dark:text-secondary/50">
            search
          </span>
          <input
            className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 pl-10 pr-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Pesquisar por nome ou SKU..."
            type="text"
          />
        </div>
        <select className="rounded-lg border border-primary/10 bg-white dark:bg-primary py-2 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent">
          <option>Filtrar por categoria</option>
          <option>Grau</option>
          <option>Sol</option>
          <option>Esportivo</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-primary/10 dark:border-secondary/10">
        <table className="min-w-full divide-y divide-primary/10 dark:divide-secondary/10">
          {/* Fundo do cabeçalho definido como branco, conforme solicitado */}
          <thead className="bg-white dark:bg-primary/80">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Produto
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                SKU
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Categoria
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Preço
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Estoque
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
              >
                Ações
              </th>
            </tr>
          </thead>
          {/* Fundo do corpo da tabela definido como branco, conforme solicitado */}
          <tbody className="divide-y divide-primary/10 dark:divide-secondary/10 bg-white dark:bg-primary">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <img
                      alt={product.name}
                      className="h-10 w-10 rounded-lg object-cover"
                      src={product.imageUrl}
                    />
                    <div>{product.name}</div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {product.id}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {product.category}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {formatCurrency(product.price)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {product.stock}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <button className="mr-2 p-1 text-primary/70 hover:text-accent dark:text-secondary/70 dark:hover:text-accent">
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                  <button className="p-1 text-primary/70 hover:text-red-500 dark:text-secondary/70 dark:hover:text-red-500">
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ProductsPage;
