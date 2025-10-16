"use client";
import { useState, useCallback } from "react";
import { apiRequest } from "@/lib/api";

interface ValidationResult {
  exists: boolean;
  message: string;
  produtoNome?: string;
  isActive?: boolean; // 🔹 Novo campo para indicar se o produto está ativo
}

export function useProductValidation() {
  const [isValidating, setIsValidating] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    sku?: string;
    codigoExterno?: string;
  }>({});

  const validateSKU = useCallback(async (sku: string): Promise<ValidationResult> => {
    if (!sku || sku.trim().length < 2) {
      return { exists: false, message: "SKU muito curto" };
    }

    try {
      setIsValidating(true);
      const response = await apiRequest.get(`/api/Produto/validate/sku/${encodeURIComponent(sku)}`);
      console.log("🔍 useProductValidation - Resposta da API para SKU:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Erro ao validar SKU:", error);
      return { exists: false, message: "Erro ao validar SKU" };
    } finally {
      setIsValidating(false);
    }
  }, []);

  const validateCodigoExterno = useCallback(async (codigoExterno: string): Promise<ValidationResult> => {
    if (!codigoExterno || codigoExterno.trim().length < 2) {
      return { exists: false, message: "Código externo muito curto" };
    }

    try {
      setIsValidating(true);
      const response = await apiRequest.get(`/api/Produto/validate/codigo-externo/${encodeURIComponent(codigoExterno)}`);
      console.log("🔍 useProductValidation - Resposta da API para Código Externo:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Erro ao validar código externo:", error);
      return { exists: false, message: "Erro ao validar código externo" };
    } finally {
      setIsValidating(false);
    }
  }, []);

  const validateBoth = useCallback(async (sku: string, codigoExterno?: string) => {
    const errors: { sku?: string; codigoExterno?: string } = {};

    // Validar SKU
    const skuResult = await validateSKU(sku);
    if (skuResult.exists) {
      errors.sku = skuResult.message;
    }

    // Validar código externo apenas se fornecido
    if (codigoExterno && codigoExterno.trim()) {
      const codigoResult = await validateCodigoExterno(codigoExterno);
      if (codigoResult.exists) {
        errors.codigoExterno = codigoResult.message;
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [validateSKU, validateCodigoExterno]);

  const clearValidationErrors = useCallback(() => {
    setValidationErrors({});
  }, []);

  return {
    validateSKU,
    validateCodigoExterno,
    validateBoth,
    clearValidationErrors,
    isValidating,
    validationErrors,
  };
}
