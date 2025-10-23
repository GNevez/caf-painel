import { z } from "zod";

export const imageFieldSchema = z
  .object({
    file: z.any().optional(),
  })
  .optional()
  .refine((data) => {
    if (!data) return true; 
    return data.file;
  }, {
    message: "Adicione uma imagem via upload",
  });

export const requiredImageFieldSchema = z
  .object({
    file: z.any(),
  })
  .refine((data) => {
    return data.file;
  }, {
    message: "Adicione uma imagem via upload",
  });

export const colorCombinationSchema = z.object({
  nome: z.string().optional(),
  hex1: z.string()
    .min(1, "Selecione uma cor principal")
    .refine((val) => val && val.trim() !== "", "Selecione uma cor principal"),
  hex2: z.string().optional(),
  estoque: z.string()
    .min(1, "Estoque é obrigatório")
    .refine((val) => val && val.trim() !== "", "Estoque é obrigatório")
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
      message: "Estoque deve ser um número não negativo"
    }),
});

// Schema para criar novo produto
export const newProductSchema = z.object({
  nome: z
    .string()
    .min(1, "Nome é obrigatório")
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres"),
  sku: z
    .string()
    .min(1, "SKU é obrigatório")
    .max(20, "SKU deve ter no máximo 20 caracteres"),
  codigoExterno: z.string().optional(),
  fabricante: z.string().optional(),
  categoriaId: z.string().min(1, "Selecione uma categoria"),
  preco: z
    .string()
    .min(1, "Preço é obrigatório")
    .refine(
      (val) => {
        const cleanVal = val.replace(/[^\d,]/g, "").replace(",", ".");
        return !isNaN(Number(cleanVal)) && Number(cleanVal) > 0;
      },
      {
        message: "Preço deve ser um número positivo",
      }
    ),
  precoOriginal: z.string().optional(),
  isSale: z.boolean().optional(),
  isNew: z.boolean().optional(),
  descricao: z.string().optional(),
  maxParcelas: z
    .string()
    .min(1, "Quantidade de parcelas é obrigatória")
    .refine(
      (val) => {
        const num = Number(val);
        return !isNaN(num) && num >= 1 && num <= 24;
      },
      {
        message: "Quantidade de parcelas deve ser entre 1 e 24",
      }
    ),
  taxaJuros: z
    .string()
    .min(1, "Taxa de juros é obrigatória")
    .refine(
      (val) => {
        const cleanVal = val.replace(/[^\d,]/g, "").replace(",", ".");
        const num = Number(cleanVal);
        return !isNaN(num) && num >= 0 && num <= 100;
      },
      {
        message: "Taxa de juros deve ser entre 0 e 100%",
      }
    ),
  imagemPrincipal: requiredImageFieldSchema,
  imagemHover: requiredImageFieldSchema,
  cores: z.any().optional(),
});

// Schema para adicionar cor a produto existente
export const addColorSchema = z.object({
  produtoExistenteId: z.string().min(1, "Selecione um produto existente"),
  cores: z.any().optional(),
});

// Schema para edição de produto (imagens opcionais)
export const editProductSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  sku: z.string().min(1, "SKU é obrigatório"),
  codigoExterno: z.string().optional(),
  fabricante: z.string().optional(),
  categoriaId: z.string().min(1, "Categoria é obrigatória"),
  preco: z.string().min(1, "Preço é obrigatório"),
  precoOriginal: z.string().optional(),
  isSale: z.boolean().optional(),
  isNew: z.boolean().optional(),
  descricao: z.string().optional(),
  maxParcelas: z
    .string()
    .min(1, "Quantidade de parcelas é obrigatória")
    .refine(
      (val) => {
        const num = Number(val);
        return !isNaN(num) && num >= 1 && num <= 24;
      },
      {
        message: "Quantidade de parcelas deve ser entre 1 e 24",
      }
    ),
  taxaJuros: z
    .string()
    .min(1, "Taxa de juros é obrigatória")
    .refine(
      (val) => {
        const cleanVal = val.replace(/[^\d,]/g, "").replace(",", ".");
        const num = Number(cleanVal);
        return !isNaN(num) && num >= 0 && num <= 100;
      },
      {
        message: "Taxa de juros deve ser entre 0 e 100%",
      }
    ),
  imagemPrincipal: requiredImageFieldSchema.optional(),
  imagemHover: requiredImageFieldSchema.optional(),
  cores: z.any().optional(),
});

// Schema unificado (mantido para compatibilidade)
export const productSchema = z
  .object({
    // Campos para modo de produto existente
    produtoExistenteId: z.string().optional(),
    modoAdicaoCor: z.boolean().optional(),

    // Campos para modo de edição
    editingProductId: z.string().optional(),
    isEditMode: z.boolean().optional(),

    // Campos básicos do produto (obrigatórios apenas se não for modo de adição de cor)
    nome: z
      .string()
      .min(1, "Nome é obrigatório")
      .min(2, "Nome deve ter pelo menos 2 caracteres")
      .max(100, "Nome deve ter no máximo 100 caracteres")
      .optional(),
    sku: z
      .string()
      .min(1, "SKU é obrigatório")
      .max(20, "SKU deve ter no máximo 20 caracteres")
      .regex(
        /^[A-Z0-9-]+$/,
        "SKU deve conter apenas letras maiúsculas, números e hífens"
      )
      .optional(),
    codigoExterno: z.string().optional(),
    fabricante: z.string().optional(),
    categoriaId: z.string().min(1, "Selecione uma categoria").optional(),
    preco: z
      .string()
      .min(1, "Preço é obrigatório")
      .refine(
        (val) => {
          const cleanVal = val.replace(/[^\d,]/g, "").replace(",", ".");
          return !isNaN(Number(cleanVal)) && Number(cleanVal) > 0;
        },
        {
          message: "Preço deve ser um número positivo",
        }
      )
      .optional(),
    precoOriginal: z.string().optional(),
    isSale: z.boolean().optional(),
    isNew: z.boolean().optional(),
    descricao: z.string().optional(),
    maxParcelas: z
      .string()
      .min(1, "Quantidade de parcelas é obrigatória")
      .refine(
        (val) => {
          const num = Number(val);
          return !isNaN(num) && num >= 1 && num <= 24;
        },
        {
          message: "Quantidade de parcelas deve ser entre 1 e 24",
        }
      )
      .optional(),
    taxaJuros: z
      .string()
      .min(1, "Taxa de juros é obrigatória")
      .refine(
        (val) => {
          const cleanVal = val.replace(/[^\d,]/g, "").replace(",", ".");
          const num = Number(cleanVal);
          return !isNaN(num) && num >= 0 && num <= 100;
        },
        {
          message: "Taxa de juros deve ser entre 0 e 100%",
        }
      )
      .optional(),
    imagemPrincipal: requiredImageFieldSchema.optional(),
    imagemHover: requiredImageFieldSchema.optional(),
    cores: z.any().optional(),
  })
  .refine(
    (data) => {
      // Se não for modo de adição de cor, campos básicos são obrigatórios
      if (!data.modoAdicaoCor) {
        return (
          data.nome &&
          data.sku &&
          data.categoriaId &&
          data.preco &&
          data.imagemPrincipal &&
          data.imagemHover
        );
      }
      // Se for modo de adição de cor, produtoExistenteId é obrigatório
      return data.modoAdicaoCor ? data.produtoExistenteId : true;
    },
    {
      message: "Selecione um produto existente para adicionar cor",
      path: ["produtoExistenteId"],
    }
  );

export type ProductSchema = z.infer<typeof productSchema>;
export type NewProductSchema = z.infer<typeof newProductSchema>;
export type AddColorSchema = z.infer<typeof addColorSchema>;